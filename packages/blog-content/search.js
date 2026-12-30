import { articlePath, blogPath } from "./locale.js";
import { POSTS_PER_PAGE } from "./pagination.js";

export const MAX_SEARCH_LENGTH = 120;
export const MAX_SEARCH_TERMS = 8;
const WORDS = /[\p{L}\p{N}]+/gu;

export function normalizeSearchQuery(value) {
  if (typeof value !== "string") return "";
  return [...value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().replace(/\s+/g, " ")]
    .slice(0, MAX_SEARCH_LENGTH).join("");
}

export function searchTerms(value) {
  if (typeof value !== "string") return [];
  return allDocumentTerms(value).slice(0, MAX_SEARCH_TERMS);
}

export function previewSummary(summary) {
  return summary.length <= 155 ? summary : summary.split(/(?<=[.!?])\s+(?=\p{Lu})/u, 1)[0];
}

export function buildSearchIndex(posts, locale) {
  const terms = new Map();
  const entries = posts.map((post, index) => {
    // Keep link labels and image descriptions in snippets, without their URLs.
    const text = post.body.replace(/!?\[([^\]]*)\]\([^)]*\)/gu, "$1")
      .replace(/^#{1,6}\s+/gmu, "").replace(/\*\*|~~|`/gu, "")
      .split(/\n\s*\n/u).map((block) => block.replace(/\s+/gu, " ").trim()).filter(Boolean).join("\n");
    for (const term of allDocumentTerms([post.title, post.summary, ...post.tags, text].join(" "))) {
      if (!terms.has(term)) terms.set(term, []);
      terms.get(term).push(index);
    }
    return {
      slug: post.slug,
      // Only the on-demand locale index contains searchable text, never the archive HTML.
      text,
      title: post.title,
      summary: post.summary,
      tags: post.tags,
      publishedAt: post.publishedAt,
      readingTime: post.readingTime,
      locale,
    };
  });
  return { schema: 1, locale, posts: entries,
    terms: Object.fromEntries([...terms].sort(([left], [right]) => left.localeCompare(right, "en"))) };
}

function allDocumentTerms(value) {
  return [...new Set((value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(WORDS) ?? [])
    .filter((term) => term.length <= 64))];
}

function matchingExcerpt(post, terms) {
  const summary = previewSummary(post.summary);
  const preview = allDocumentTerms([post.title, summary, ...post.tags].join(" "));
  const missing = terms.filter((term) => !preview.some((word) => word === term || (term.length >= 3 && word.startsWith(term))));
  if (!missing.length) return;
  const paragraphs = [post.summary.slice(summary.length).trim(), ...(post.text ?? "").split("\n")];
  for (const text of paragraphs) {
    for (const match of text.matchAll(WORDS)) {
      const [word] = searchTerms(match[0]);
      if (!missing.some((term) => word === term || (term.length >= 3 && word?.startsWith(term)))) continue;
      if (text.length <= 200) return text;
      const start = text.lastIndexOf(" ", Math.max(0, match.index - 65)) + 1;
      const end = text.indexOf(" ", match.index + match[0].length + 95);
      return (start ? "…" : "") + text.slice(start, end < 0 ? undefined : end) + (end < 0 ? "" : "…");
    }
  }
}

export function searchPosts(index, query) {
  if (index?.schema !== 1 || !["en", "pt-BR"].includes(index.locale) || !Array.isArray(index.posts) ||
      !index.terms || typeof index.terms !== "object" || Array.isArray(index.terms)) {
    throw new Error("Invalid public search index");
  }
  const requested = searchTerms(normalizeSearchQuery(query));
  if (requested.length === 0) return [];
  const vocabulary = Object.keys(index.terms);
  let matches = null;
  for (const token of requested) {
    const hits = new Set();
    for (const term of vocabulary) {
      if (term === token || (token.length >= 3 && term.startsWith(token))) {
        if (!Array.isArray(index.terms[term])) throw new Error("Invalid public search index");
        for (const postIndex of index.terms[term]) {
          if (Number.isSafeInteger(postIndex) && postIndex >= 0 && postIndex < index.posts.length) hits.add(postIndex);
        }
      }
    }
    matches = matches === null ? hits : new Set([...matches].filter((postIndex) => hits.has(postIndex)));
    if (matches.size === 0) break;
  }
  return [...matches].sort((a, b) => a - b).map((postIndex) => index.posts[postIndex])
    .filter((post) => post && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug) &&
      articlePath(post, index.locale).startsWith(blogPath(index.locale)))
    .map((post) => ({ ...post, excerpt: matchingExcerpt(post, requested) }));
}

export function searchPage(value, totalMatches) {
  const parsed = typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
  return Math.min(parsed, Math.max(1, Math.ceil(totalMatches / POSTS_PER_PAGE)));
}

export function searchHref(locale, query, page = 1) {
  const parameters = new URLSearchParams({ q: normalizeSearchQuery(query) });
  if (page > 1) parameters.set("page", String(page));
  return `${blogPath(locale)}?${parameters}`;
}
