import { z } from "zod";
import { MAX_BOOK_CHARS } from "./plans";

export const registerSchema = z.object({
  name: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8).max(200),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

const chapterSchema = z.object({
  title: z.string().max(200),
  sentences: z.array(z.string().max(2000)).min(1).max(20000),
});

export const createBookSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    author: z.string().trim().max(200).optional(),
    format: z.enum(["txt", "epub", "pdf"]),
    chapters: z.array(chapterSchema).min(1).max(2000),
  })
  .refine(
    (book) =>
      book.chapters.reduce(
        (sum, c) => sum + c.sentences.reduce((n, s) => n + s.length, 0),
        0,
      ) <= MAX_BOOK_CHARS,
    { message: "Book exceeds maximum size." },
  );

export const progressSchema = z.object({
  currentChapter: z.number().int().min(0).max(5000),
  currentSentence: z.number().int().min(0).max(100000),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
