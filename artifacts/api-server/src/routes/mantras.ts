import { Router, IRouter } from "express";
import { db, mantrasTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import { ListMantrasQueryParams, GetMantraParams } from "@workspace/api-zod";

const router: IRouter = Router();

function formatMantra(m: typeof mantrasTable.$inferSelect) {
  return {
    id: m.id,
    title: m.title,
    deity: m.deity,
    category: m.category,
    sanskritText: m.sanskritText,
    transliteration: m.transliteration,
    meaning: m.meaning,
    benefits: m.benefits,
    audioUrl: m.audioUrl,
    isDaily: m.isDaily,
    createdAt: m.createdAt.toISOString(),
  };
}

router.get("/mantras/daily", async (_req, res): Promise<void> => {
  // Rotate daily mantra by day of year
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const mantras = await db.select().from(mantrasTable).where(eq(mantrasTable.isDaily, true));
  if (mantras.length === 0) {
    const [any] = await db.select().from(mantrasTable).limit(1);
    if (any) {
      res.json(formatMantra(any));
    } else {
      res.status(404).json({ error: "No mantras found" });
    }
    return;
  }
  const mantra = mantras[dayOfYear % mantras.length];
  res.json(formatMantra(mantra));
});

router.get("/mantras", async (req, res): Promise<void> => {
  const parsed = ListMantrasQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, deity, search } = parsed.data;
  const conditions = [];
  if (category) conditions.push(eq(mantrasTable.category, category));
  if (deity) conditions.push(ilike(mantrasTable.deity, `%${deity}%`));
  if (search) conditions.push(ilike(mantrasTable.title, `%${search}%`));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const mantras = await db.select().from(mantrasTable).where(where).orderBy(mantrasTable.title);
  res.json(mantras.map(formatMantra));
});

router.get("/mantras/:id", async (req, res): Promise<void> => {
  const params = GetMantraParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [mantra] = await db.select().from(mantrasTable).where(eq(mantrasTable.id, params.data.id));
  if (!mantra) {
    res.status(404).json({ error: "Mantra not found" });
    return;
  }

  res.json(formatMantra(mantra));
});

export default router;
