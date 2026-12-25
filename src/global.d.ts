import type { CollectionEntry } from "astro:content";

export {};

declare global {
  type BlogData = CollectionEntry<"blog">["data"];
}
