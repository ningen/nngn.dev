import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * ブログ記事(Markdown)
 * ファイルは src/content/blog/*.md。ファイル名がスラッグになる。
 */
const blog = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/blog",
    generateId: ({ entry }) => entry.replace(/\.md$/i, "").normalize("NFC"),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
  }),
});

/**
 * 日記(Markdown)
 * ファイルは src/content/diary/*.md。スマホから気軽に書けるよう date のみ必須。
 */
const diary = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/diary",
    generateId: ({ entry }) => entry.replace(/\.md$/i, "").normalize("NFC"),
  }),
  schema: z.object({
    date: z.coerce.date(),
    title: z.string().optional(),
    description: z.string().optional(),
  }),
});

export const collections = { blog, diary };
