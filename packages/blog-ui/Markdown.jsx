import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { blogCopy } from "@portfolio/blog-content/locale";
import { articleSections } from "@portfolio/blog-content/references";
import styles from "./article.module.css";
import GifImage from "./GifImage.jsx";

export function safeLink(value) {
  // Do not allow protocol-relative URLs, encoded control characters or executables.
  if (!value || /[\u0000-\u0020\u007f\\]/.test(value) || /%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(value)) return "";
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (value.startsWith("#") || /^\/(?!\/)/.test(value)) return value;
  return "";
}

export default function Markdown({ body, media = {}, locale = "en", sections = articleSections(body) }) {
  const copy = blogCopy(locale);
  function Heading({ node, children }) {
    const { id, level } = sections.get(node.position.start.offset);
    const Tag = `h${level}`;
    return <Tag id={id} tabIndex={-1}>{children}</Tag>;
  }
  return <div className={styles.body}>
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeHighlight, { detect: false }]]}
      skipHtml
      urlTransform={(value, key) => key === "src" ? (Object.hasOwn(media, value) ? value : "") : safeLink(value)}
      components={{
        h1: Heading, h2: Heading, h3: Heading, h4: Heading, h5: Heading, h6: Heading,
        p: ({ node, children }) => {
          const only = node.children.length === 1 && node.children[0];
          const image = only?.tagName === "img" && media[only.properties.src];
          if (!image || image.posterUrl || image.width < 480) return <p>{children}</p>;
          const description = only.properties.alt || image.alt;
          const zoom = locale === "pt-BR" ? "Ampliar imagem" : "View full size";
          return <figure className={styles.illustration}>
            <a href={image.url} aria-label={`${zoom} · ${description}`}>{children}</a>
            <figcaption>{description} · <a href={image.url}>{zoom}</a></figcaption>
          </figure>;
        },
        a: ({ href, children }) => href ? <a href={href}>{children}</a> : <span>{children}</span>,
        table: ({ children }) => <div className={styles.tableScroll} role="region" aria-label={copy.articleTable} tabIndex={0}><table>{children}</table></div>,
        img: ({ src, alt }) => {
          const image = media[src];
          if (!image) return null;
          if (image.posterUrl) return <GifImage image={image} alt={alt} locale={locale} />;
          // Trusted build/preview manifest supplies the URL and intrinsic dimensions.
          // eslint-disable-next-line @next/next/no-img-element
          return <img className={styles.image} src={image.url} alt={alt || image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />;
        },
      }}
    >{body}</ReactMarkdown>
  </div>;
}
