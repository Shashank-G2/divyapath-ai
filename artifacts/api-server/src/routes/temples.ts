import { Router, IRouter } from "express";
import { db, templesTable, templeReviewsTable, usersTable } from "@workspace/db";
import { eq, ilike, and, or, sql, count, desc } from "drizzle-orm";
import {
  ListTemplesQueryParams,
  CreateTempleBody,
  GetTempleParams,
  AddTempleReviewParams,
  AddTempleReviewBody,
} from "@workspace/api-zod";
import { authMiddleware, optionalAuth, requireAdmin, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/temples/featured", async (_req, res): Promise<void> => {
  const featured = await db.select().from(templesTable)
    .where(eq(templesTable.isFeatured, true))
    .limit(8);

  res.json(featured.map(formatTemple));
});

router.get("/temples", async (req, res): Promise<void> => {
  const parsed = ListTemplesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { search, state, deity, category, page = 1, limit = 12 } = parsed.data;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (search) {
    conditions.push(or(
      ilike(templesTable.name, `%${search}%`),
      ilike(templesTable.city, `%${search}%`),
      ilike(templesTable.deity, `%${search}%`)
    ));
  }
  if (state) conditions.push(ilike(templesTable.state, `%${state}%`));
  if (deity) conditions.push(ilike(templesTable.deity, `%${deity}%`));
  if (category) conditions.push(eq(templesTable.category, category));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [temples, [totalResult]] = await Promise.all([
    db.select().from(templesTable).where(where).orderBy(desc(templesTable.isFeatured), desc(templesTable.reviewCount)).limit(limit).offset(offset),
    db.select({ count: count() }).from(templesTable).where(where),
  ]);

  res.json({
    temples: temples.map(formatTemple),
    total: Number(totalResult.count),
    page,
    limit,
  });
});

router.post("/temples", authMiddleware, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateTempleBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [temple] = await db.insert(templesTable).values(parsed.data).returning();
  res.status(201).json(formatTemple(temple));
});

router.get("/temples/:id", async (req, res): Promise<void> => {
  const params = GetTempleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [temple] = await db.select().from(templesTable).where(eq(templesTable.id, params.data.id));
  if (!temple) {
    res.status(404).json({ error: "Temple not found" });
    return;
  }

  res.json(formatTemple(temple));
});

router.get("/temples/:id/reviews", async (req, res): Promise<void> => {
  const params = AddTempleReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const reviews = await db
    .select({
      id: templeReviewsTable.id,
      templeId: templeReviewsTable.templeId,
      userId: templeReviewsTable.userId,
      userName: usersTable.name,
      rating: templeReviewsTable.rating,
      comment: templeReviewsTable.comment,
      createdAt: templeReviewsTable.createdAt,
    })
    .from(templeReviewsTable)
    .leftJoin(usersTable, eq(templeReviewsTable.userId, usersTable.id))
    .where(eq(templeReviewsTable.templeId, params.data.id))
    .orderBy(desc(templeReviewsTable.createdAt));

  res.json(reviews.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
});

router.post("/temples/:id/reviews", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = AddTempleReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = AddTempleReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [review] = await db.insert(templeReviewsTable).values({
    templeId: params.data.id,
    userId: req.userId!,
    rating: parsed.data.rating,
    comment: parsed.data.comment ?? null,
  }).returning();

  // Update avg rating
  const [avg] = await db.select({ avg: sql<number>`AVG(rating)`, cnt: count() })
    .from(templeReviewsTable).where(eq(templeReviewsTable.templeId, params.data.id));

  await db.update(templesTable)
    .set({ avgRating: Number(avg.avg), reviewCount: Number(avg.cnt) })
    .where(eq(templesTable.id, params.data.id));

  res.status(201).json({ ...review, userName: null, createdAt: review.createdAt.toISOString() });
});

function formatTemple(t: typeof templesTable.$inferSelect) {
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    deity: t.deity,
    category: t.category,
    address: t.address,
    city: t.city,
    state: t.state,
    pincode: t.pincode,
    latitude: t.latitude,
    longitude: t.longitude,
    timings: t.timings,
    entryFee: t.entryFee,
    website: t.website,
    phone: t.phone,
    imageUrl: t.imageUrl,
    avgRating: t.avgRating,
    reviewCount: t.reviewCount,
    isFeatured: t.isFeatured,
    createdAt: t.createdAt.toISOString(),
  };
}

export default router;
