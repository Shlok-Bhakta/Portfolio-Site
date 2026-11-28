import { getCollection, type CollectionEntry } from "astro:content";

type Entry = CollectionEntry<"notes"> | CollectionEntry<"projects">;

const newestFirst = (a: Entry, b: Entry) => b.data.date.valueOf() - a.data.date.valueOf();
const published = ({ data }: Entry) => import.meta.env.DEV || !data.draft;

export async function getNotes() {
  return (await getCollection("notes", published)).sort(newestFirst);
}

export async function getProjects() {
  return (await getCollection("projects", published)).sort(newestFirst);
}

/** Frontmatter dates are plain calendar days, so format them without a timezone shift. */
export function formatDate(date: Date, month: "short" | "long" = "short") {
  return date
    .toLocaleDateString("en-US", { year: "numeric", month, day: "numeric", timeZone: "UTC" })
    .toLowerCase();
}
