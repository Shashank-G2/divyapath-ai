import { Router, IRouter } from "express";
import { db, storiesTable, artGenerationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import OpenAI from "openai";
import { GenerateStoryBody, GenerateArtBody } from "@workspace/api-zod";
import { authMiddleware, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Stories
router.get("/ai/stories", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const stories = await db.select().from(storiesTable)
    .where(eq(storiesTable.userId, req.userId!))
    .orderBy(storiesTable.createdAt);

  res.json(stories.map(formatStory));
});

router.post("/ai/stories", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const parsed = GenerateStoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { deity, theme, length } = parsed.data;
  const wordCount = length === "short" ? 300 : length === "long" ? 800 : 500;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 1500,
      messages: [
        {
          role: "system",
          content: "You are a master storyteller of Indian devotional literature. Generate beautiful, spiritually uplifting stories in the tradition of the Puranas and Panchatantra. Always include a title on the first line, followed by the story.",
        },
        {
          role: "user",
          content: `Write a beautiful devotional story about ${deity} with the theme of "${theme}". Length: approximately ${wordCount} words. Include an engaging title on the first line. Style: Traditional Indian storytelling with modern clarity. Include a moral lesson.`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const lines = content.split("\n");
    const title = lines[0]?.replace(/^#+\s*/, "").replace(/\*\*/g, "").trim() ?? `${deity} - A Devotional Story`;
    const storyContent = lines.slice(1).join("\n").trim();

    const [story] = await db.insert(storiesTable).values({
      userId: req.userId!,
      title,
      deity,
      theme,
      content: storyContent,
      coverImageUrl: null,
      isPublic: true,
    }).returning();

    res.status(201).json(formatStory(story));
  } catch (err) {
    logger.error({ err }, "Story generation failed");
    res.status(500).json({ error: "Story generation failed" });
  }
});

// Art
router.get("/ai/art", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const artworks = await db.select().from(artGenerationsTable)
    .where(eq(artGenerationsTable.userId, req.userId!))
    .orderBy(artGenerationsTable.createdAt);

  res.json(artworks.map(formatArt));
});

router.post("/ai/art", authMiddleware, async (req: AuthRequest, res): Promise<void> => {
  const parsed = GenerateArtBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt, style } = parsed.data;
  const styleDesc = style ? `${style} art style, traditional Indian religious artwork` : "traditional Indian religious artwork";
  const fullPrompt = `${prompt}, ${styleDesc}, vibrant colors, intricate details, sacred symbolism, masterpiece quality, no text, no watermarks`;

  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: fullPrompt,
      size: "1024x1024",
      quality: "standard",
      n: 1,
    });

    const imageUrl = (response.data ?? [])[0]?.url ?? null;

    const [art] = await db.insert(artGenerationsTable).values({
      userId: req.userId!,
      prompt,
      style: style ?? null,
      imageUrl,
      isPublic: true,
    }).returning();

    res.status(201).json(formatArt(art));
  } catch (err) {
    logger.error({ err }, "Art generation failed");
    res.status(500).json({ error: "Art generation failed" });
  }
});

function formatStory(s: typeof storiesTable.$inferSelect) {
  return {
    id: s.id,
    userId: s.userId,
    title: s.title,
    deity: s.deity,
    theme: s.theme,
    content: s.content,
    coverImageUrl: s.coverImageUrl,
    isPublic: s.isPublic,
    createdAt: s.createdAt.toISOString(),
  };
}

function formatArt(a: typeof artGenerationsTable.$inferSelect) {
  return {
    id: a.id,
    userId: a.userId,
    prompt: a.prompt,
    style: a.style,
    imageUrl: a.imageUrl,
    isPublic: a.isPublic,
    createdAt: a.createdAt.toISOString(),
  };
}

export default router;
