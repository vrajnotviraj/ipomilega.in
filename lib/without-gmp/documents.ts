import { markdownWithoutGmp } from "@/lib/without-gmp/markdown";
import { mentionsGmp, titleWithoutGmp, withoutSentences } from "@/lib/without-gmp/sentences";

type BlogText = { title: string; content: string; excerpt: string; meta_description: string; tags: string[] };

/** An article with GMP out of every field a reader or a search engine sees. */
export function blogWithoutGmp<T extends BlogText>(blog: T): T {
  const title = titleWithoutGmp(blog.title);
  return {
    ...blog,
    title,
    content: markdownWithoutGmp(blog.content),
    excerpt: withoutSentences(blog.excerpt ?? "") || title,
    meta_description: withoutSentences(blog.meta_description ?? "") || title,
    tags: (blog.tags ?? []).filter((tag) => !mentionsGmp(tag)),
  };
}

/** A copy of plain-JSON `value` with the sentences about GMP dropped from every string inside it; a list item left empty goes too. */
export function textWithoutGmp<T>(value: T): T;
export function textWithoutGmp(value: unknown): unknown {
  if (typeof value === "string") return withoutSentences(value);
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      const cleaned = textWithoutGmp(item);
      return cleaned === "" && item !== "" ? [] : [cleaned];
    });
  }
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, textWithoutGmp(item)]));
  return value;
}
