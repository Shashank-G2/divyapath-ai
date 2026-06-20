import { Router, IRouter } from "express";
import OpenAI from "openai";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  CreateOpenaiConversationBody,
  GetOpenaiMessagesParams,
  SendOpenaiMessageParams,
  SendOpenaiMessageBody,
} from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SPIRITUAL_SYSTEM_PROMPT = `You are Gurudev, an AI spiritual guide with deep knowledge of:
- Hindu scriptures: Vedas, Upanishads, Bhagavad Gita, Puranas, Ramayana, Mahabharata
- Temple traditions, rituals, and sacred geography of India
- Mantra meanings, pronunciation, and proper usage
- Pilgrimage routes and their spiritual significance
- Yoga, meditation, and Ayurveda
- Jainism, Buddhism, and Sikhism basics

Respond with warmth, wisdom, and reverence. Include relevant Sanskrit shlokas when appropriate.
Format responses with clear sections. Always be respectful and non-sectarian.`;

router.get("/openai/conversations", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const convs = await db.select().from(conversations)
    .where(eq(conversations.userId, req.userId!))
    .orderBy(asc(conversations.createdAt));

  res.json(convs.map(c => ({
    id: c.id,
    title: c.title ?? "New Conversation",
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt?.toISOString() ?? c.createdAt.toISOString(),
  })));
});

router.post("/openai/conversations", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateOpenaiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conv] = await db.insert(conversations).values({
    userId: req.userId!,
    title: parsed.data.title,
  }).returning();

  res.status(201).json({
    id: conv.id,
    title: conv.title ?? "New Conversation",
    createdAt: conv.createdAt.toISOString(),
    updatedAt: conv.updatedAt?.toISOString() ?? conv.createdAt.toISOString(),
  });
});

router.get("/openai/conversations/:id/messages", authMiddleware, async (req, res): Promise<void> => {
  const params = GetOpenaiMessagesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const msgs = await db.select().from(messages)
    .where(eq(messages.conversationId, params.data.id))
    .orderBy(asc(messages.createdAt));

  res.json(msgs.map(m => ({
    id: m.id,
    conversationId: m.conversationId,
    role: m.role,
    content: m.content,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/openai/conversations/:id/messages", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const params = SendOpenaiMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = SendOpenaiMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { content } = parsed.data;
  const convId = params.data.id;

  // Save user message
  await db.insert(messages).values({
    conversationId: convId,
    role: "user",
    content,
  });

  // Get conversation history
  const history = await db.select().from(messages)
    .where(eq(messages.conversationId, convId))
    .orderBy(asc(messages.createdAt));

  const chatMessages = [
    { role: "system" as const, content: SPIRITUAL_SYSTEM_PROMPT },
    ...history.map(m => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    let fullResponse = "";
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 2048,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      }
    }

    // Save assistant response
    await db.insert(messages).values({
      conversationId: convId,
      role: "assistant",
      content: fullResponse,
    });

    // Update conversation timestamp
    await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, convId));

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    logger.error({ err }, "OpenAI streaming failed");
    res.write(`data: ${JSON.stringify({ error: "AI service error" })}\n\n`);
    res.end();
  }
});

export default router;
