import { Router, IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { authMiddleware, generateToken, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, password, phone } = parsed.data;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    phone: phone ?? null,
    role: "USER",
  }).returning();

  const accessToken = generateToken(user.id, user.role);

  res.status(201).json({
    accessToken,
    refreshToken: null,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || !user.passwordHash) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const accessToken = generateToken(user.id, user.role);

  res.json({
    accessToken,
    refreshToken: null,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.get("/auth/me", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/auth/me/stats", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const { userFavoritesTable, storiesTable, artGenerationsTable, pilgrimagePlansTable } = await import("@workspace/db");
  const { count } = await import("drizzle-orm");

  const [pilgrimages] = await db.select({ count: count() }).from(pilgrimagePlansTable)
    .where(eq(pilgrimagePlansTable.userId, req.userId!));

  const [stories] = await db.select({ count: count() }).from(storiesTable)
    .where(eq(storiesTable.userId, req.userId!));

  const [artworks] = await db.select({ count: count() }).from(artGenerationsTable)
    .where(eq(artGenerationsTable.userId, req.userId!));

  const templeFavs = await db.select().from(userFavoritesTable)
    .where(eq(userFavoritesTable.userId, req.userId!));

  const mantraFavs = templeFavs.filter(f => f.itemType === "mantra");
  const templeFavsCount = templeFavs.filter(f => f.itemType === "temple").length;

  res.json({
    templesVisited: templeFavsCount,
    mantrasLearned: mantraFavs.length,
    storiesRead: Number(stories.count),
    pilgrimages: Number(pilgrimages.count),
    artworkCreated: Number(artworks.count),
  });
});

export default router;
