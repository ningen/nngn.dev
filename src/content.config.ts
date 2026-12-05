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

export const collections = { blog };
