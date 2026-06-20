import { Router, IRouter } from "express";
import { db, pilgrimagePlansTable, pilgrimageStopsTable, templesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreatePilgrimageBody,
  GetPilgrimageParams,
  UpdatePilgrimageParams,
  UpdatePilgrimageBody,
  DeletePilgrimageParams,
} from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

async function getPilgrimageWithStops(pilgrimageId: string) {
  const [pilgrimage] = await db.select().from(pilgrimagePlansTable).where(eq(pilgrimagePlansTable.id, pilgrimageId));
  if (!pilgrimage) return null;

  const stops = await db.select({
    id: pilgrimageStopsTable.id,
    pilgrimageId: pilgrimageStopsTable.pilgrimageId,
    templeId: pilgrimageStopsTable.templeId,
    templeName: templesTable.name,
    stopOrder: pilgrimageStopsTable.stopOrder,
    visitDate: pilgrimageStopsTable.visitDate,
    notes: pilgrimageStopsTable.notes,
    isVisited: pilgrimageStopsTable.isVisited,
  }).from(pilgrimageStopsTable)
    .leftJoin(templesTable, eq(pilgrimageStopsTable.templeId, templesTable.id))
    .where(eq(pilgrimageStopsTable.pilgrimageId, pilgrimageId))
    .orderBy(pilgrimageStopsTable.stopOrder);

  return {
    id: pilgrimage.id,
    userId: pilgrimage.userId,
    name: pilgrimage.name,
    description: pilgrimage.description,
    startDate: pilgrimage.startDate,
    endDate: pilgrimage.endDate,
    transportMode: pilgrimage.transportMode,
    status: pilgrimage.status,
    stops: stops.map(s => ({
      id: s.id,
      pilgrimageId: s.pilgrimageId,
      templeId: s.templeId,
      templeName: s.templeName,
      stopOrder: s.stopOrder,
      visitDate: s.visitDate,
      notes: s.notes,
      isVisited: s.isVisited,
    })),
    createdAt: pilgrimage.createdAt.toISOString(),
  };
}

router.get("/pilgrimages", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const pilgrimages = await db.select().from(pilgrimagePlansTable)
    .where(eq(pilgrimagePlansTable.userId, req.userId!))
    .orderBy(pilgrimagePlansTable.createdAt);

  const withStops = await Promise.all(pilgrimages.map(p => getPilgrimageWithStops(p.id)));
  res.json(withStops.filter(Boolean));
});

router.post("/pilgrimages", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreatePilgrimageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { templeIds, ...pilgrimageData } = parsed.data;

  const [pilgrimage] = await db.insert(pilgrimagePlansTable).values({
    ...pilgrimageData,
    userId: req.userId!,
  }).returning();

  if (templeIds && templeIds.length > 0) {
    await db.insert(pilgrimageStopsTable).values(
      templeIds.map((templeId, i) => ({
        pilgrimageId: pilgrimage.id,
        templeId,
        stopOrder: i + 1,
        isVisited: false,
      }))
    );
  }

  const result = await getPilgrimageWithStops(pilgrimage.id);
  res.status(201).json(result);
});

router.get("/pilgrimages/:id", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = GetPilgrimageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const result = await getPilgrimageWithStops(params.data.id);
  if (!result) {
    res.status(404).json({ error: "Pilgrimage not found" });
    return;
  }

  res.json(result);
});

router.patch("/pilgrimages/:id", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = UpdatePilgrimageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdatePilgrimageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name != null) updateData.name = parsed.data.name;
  if (parsed.data.description != null) updateData.description = parsed.data.description;
  if (parsed.data.status != null) updateData.status = parsed.data.status;
  if (parsed.data.startDate != null) updateData.startDate = parsed.data.startDate;
  if (parsed.data.endDate != null) updateData.endDate = parsed.data.endDate;
  if (parsed.data.transportMode != null) updateData.transportMode = parsed.data.transportMode;

  await db.update(pilgrimagePlansTable).set(updateData)
    .where(and(eq(pilgrimagePlansTable.id, params.data.id), eq(pilgrimagePlansTable.userId, req.userId!)));

  const result = await getPilgrimageWithStops(params.data.id);
  if (!result) {
    res.status(404).json({ error: "Pilgrimage not found" });
    return;
  }
  res.json(result);
});

router.delete("/pilgrimages/:id", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = DeletePilgrimageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(pilgrimagePlansTable)
    .where(and(eq(pilgrimagePlansTable.id, params.data.id), eq(pilgrimagePlansTable.userId, req.userId!)));

  res.sendStatus(204);
});

export default router;
