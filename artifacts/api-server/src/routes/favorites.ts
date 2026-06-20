import { Router, IRouter } from "express";
import { db, userFavoritesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { AddFavoriteBody, RemoveFavoriteParams } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/favorites", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const favs = await db.select().from(userFavoritesTable)
    .where(eq(userFavoritesTable.userId, req.userId!));

  res.json(favs.map(f => ({
    id: f.id,
    userId: f.userId,
    itemType: f.itemType,
    itemId: f.itemId,
    createdAt: f.createdAt.toISOString(),
  })));
});

router.post("/favorites", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const parsed = AddFavoriteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [fav] = await db.insert(userFavoritesTable).values({
    userId: req.userId!,
    itemType: parsed.data.itemType,
    itemId: parsed.data.itemId,
  }).onConflictDoNothing().returning();

  if (!fav) {
    res.status(409).json({ error: "Already favorited" });
    return;
  }

  res.status(201).json({
    id: fav.id,
    userId: fav.userId,
    itemType: fav.itemType,
    itemId: fav.itemId,
    createdAt: fav.createdAt.toISOString(),
  });
});

router.delete("/favorites/:id", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = RemoveFavoriteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(userFavoritesTable)
    .where(and(eq(userFavoritesTable.id, params.data.id), eq(userFavoritesTable.userId, req.userId!)));

  res.sendStatus(204);
});

export default router;
