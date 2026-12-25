import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const blogSchema = z.object({
  title: z.string(),
  description: z.string(),
  heroImage: z
    .object({
      src: z.string(),
      alt: z.string().optional(),
    })
    .optional(),
  date: z.coerce.date(),
  author: z.string().default("Thaiminh2022"),
  tags: z.array(z.string()).nonempty().default(["untag"]),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: blogSchema,
});

export const collections = {
  blog,
};
