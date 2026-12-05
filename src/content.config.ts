import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/data/projects" }),
  schema: z.object({
    title: z.string().min(1),
  summary: z.string().min(1).max(200), // for project card description
    order: z.number().int(), // lower numbers appear first
    role: z.string().min(1),
    timeFrame: z.string().min(1),
    teamSize: z.number().int().positive().optional(), 
    tools: z.array(z.string()).min(1),
    image: z.string().startsWith("/"), // "/assets/images/x.png"
    imageAlt: z.string().min(1),
    video: z.string().startsWith("/").optional(),
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, "use owner/name").optional(),
    links: z
      .array(z.object({ label: z.string().min(1), url: z.url() }))
      .default([]),
  }),
});

export const collections = { projects };