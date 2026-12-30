import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import { getPublicContent } from "@/lib/public-content";
import { articleCardName } from "@/lib/site-metadata";
import ShareCard from "@/components/ShareCard";

export const dynamic = "force-static";
export const dynamicParams = false;

async function cards() {
  const { posts, ptPosts } = await getPublicContent();
  const entries = new Map([
    ["portfolio.png", "Application Security Engineer"],
    ["blog.png", "Posts on security and technology"],
    ["blog-pt.png", "Artigos sobre segurança e tecnologia"],
  ]);
  for (const post of [...posts, ...ptPosts]) entries.set(articleCardName(post), post.title);
  return entries;
}

export async function generateStaticParams() {
  return Array.from((await cards()).keys(), (filename) => ({ filename }));
}

export async function GET(_request, { params }) {
  const { filename } = await params;
  const title = (await cards()).get(filename);
  if (!title) return new Response(null, { status: 404 });
  const portrait = await readFile("public/lucas-reis-profile.jpeg");
  return new ImageResponse(ShareCard({ title, portrait }), { width: 1200, height: 630 });
}
