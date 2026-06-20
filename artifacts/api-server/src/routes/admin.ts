import { Router, IRouter } from "express";
import { db, usersTable, templesTable, mantrasTable, storiesTable, artGenerationsTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { ListUsersQueryParams } from "@workspace/api-zod";
import { authMiddleware, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/stats", authMiddleware, requireAdmin, async (_req, res): Promise<void> => {
  const [[users], [temples], [mantras], [stories], [artworks]] = await Promise.all([
    db.select({ count: count() }).from(usersTable),
    db.select({ count: count() }).from(templesTable),
    db.select({ count: count() }).from(mantrasTable),
    db.select({ count: count() }).from(storiesTable),
    db.select({ count: count() }).from(artGenerationsTable),
  ]);

  res.json({
    totalUsers: Number(users.count),
    totalTemples: Number(temples.count),
    totalMantras: Number(mantras.count),
    totalStories: Number(stories.count),
    totalArtworks: Number(artworks.count),
    activeToday: Number(users.count),
  });
});

router.get("/admin/users", authMiddleware, requireAdmin, async (req: AuthRequest, res): Promise<void> => {
  const parsed = ListUsersQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20 } = parsed.data;
  const offset = (page - 1) * limit;

  const users = await db.select().from(usersTable).limit(limit).offset(offset).orderBy(usersTable.createdAt);

  res.json(users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    avatarUrl: u.avatarUrl,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
  })));
});

export default router;
