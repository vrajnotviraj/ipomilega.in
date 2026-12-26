import type { Blog } from "@/types/ipo";
import { publishedAtOf } from "@/lib/seo/news-sitemap";

const REVIEW_COUNT = 4;

/** The analysis articles of other IPOs published around `blog`, half newer and half older where both exist. `blogs` run newest first. */
export function closestReviews(blogs: Blog[], blog: Blog): Blog[] {
  const reviews = blogs.filter((other) => other.article_type === "analysis" && other.ipo_id !== blog.ipo_id);
  const newer = reviews.filter((other) => publishedAtOf(other) > publishedAtOf(blog)).length;
  const start = Math.max(0, Math.min(newer - REVIEW_COUNT / 2, reviews.length - REVIEW_COUNT));
  return reviews.slice(start, start + REVIEW_COUNT);
}
