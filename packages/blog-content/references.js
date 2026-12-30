import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { ContentError, mediaRepositoryPath } from "./model.js";

export function referencedImages(post) {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(post.body);
  const definitions = new Map();
  visit(tree, "definition", (node) => definitions.set(node.identifier.toLowerCase(), node.url));
  const refs = [];
  if (post.cover) refs.push(post.cover);
  visit(tree, (node) => {
    if (node.type === "image") refs.push({ src: node.url, alt: node.alt });
    if (node.type === "imageReference") refs.push({ src: definitions.get(node.identifier.toLowerCase()), alt: node.alt });
  });
  const declared = new Map([...(post.cover ? [post.cover] : []), ...post.images].map((image) => [image.src, image]));
  for (const reference of refs) {
    const field = `${post.slug}:${post.locale === "pt-BR" ? "pt.body" : "body"}.image`;
    try { mediaRepositoryPath(reference.src); } catch (error) { throw new ContentError([{ path: field, message: error.message }]); }
    if (!reference.alt?.trim()) throw new ContentError([{ path: field, message: `Add descriptive alt text for ${reference.src}.` }]);
    if (!declared.has(reference.src)) throw new ContentError([{ path: field, message: `Add ${reference.src} to the Images field before using it in Markdown.` }]);
  }
  return refs;
}

// Keep navigation in sync with parsed headings, including formatted titles and
// duplicate headings, without mistaking examples in fenced code for sections.
export function articleSections(body) {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(body);
  const sections = new Map();
  const ids = new Set();
  let previousLevel = 1;
  visit(tree, "heading", (node) => {
    let label = "";
    visit(node, (part) => {
      if (part.type === "text" || part.type === "inlineCode") label += part.value;
      if (part.type === "image") label += part.alt ?? "";
    });
    const slug = label.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "section";
    const base = `section-${slug}`;
    let id = base;
    for (let i = 2; ids.has(id); i++) id = `${base}-${i}`;
    ids.add(id);
    const level = Math.max(2, Math.min(previousLevel + 1, node.depth));
    sections.set(node.position.start.offset, { id, level, label });
    previousLevel = level;
  });
  return sections;
}
