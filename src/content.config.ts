import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Every note and project is a folder: src/content/<collection>/<slug>/index.mdx
// with its thumbnail next to it. The folder name is the URL slug.
const entry = ({ image }: { image: () => z.ZodType<ImageMetadata> }) =>
  z.object({
    title: z.string(),
    date: z.coerce.date(),
    thumbnail: image(),
    tags: z.array(z.string()).default([]),
    /** Border colour of the entry's card. */
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    draft: z.boolean().default(false),
    /** PocketBase record id from before the migration; keeps old links alive. */
    legacyId: z.string().optional(),
  });

const notes = defineCollection({
  loader: glob({ pattern: "*/index.{md,mdx}", base: "./src/content/notes" }),
  schema: (context) => entry(context),
});

const projects = defineCollection({
  loader: glob({ pattern: "*/index.{md,mdx}", base: "./src/content/projects" }),
  schema: (context) =>
    entry(context).extend({
      /** Notes carrying this tag are listed under the project as related. */
      postTag: z.string().optional(),
    }),
});

export const collections = { notes, projects };
