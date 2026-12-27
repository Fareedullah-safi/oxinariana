import { cache } from "react";
import { notFound } from "next/navigation";
import { getSite, getSection } from "@/Lib/admin/site";
import { SECTIONS, tr } from "@/Lib/admin/sections";
import SiteProvider from "@/app/components/site/SiteProvider";
import NewsPage from "./NewsPage";

export const revalidate = 60;

const plain = (v) =>
  String(v ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
const plainL = (v) =>
  typeof v === "string"
    ? plain(v)
    : Object.fromEntries(Object.entries(v || {}).map(([l, x]) => [l, plain(x)]));
const slugOf = (s) =>
  plain(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const filled = (v) =>
  typeof v === "string" ? !!plain(v) : Object.values(v || {}).some((x) => plain(x));

// defaults live in sections.js: labels, and article text matched by English title
const DEF = SECTIONS.blog.defaults;
const DEFAULT_BODY = Object.fromEntries(DEF.cards.map((c) => [slugOf(tr(c.title, "en")), c.body]));

const load = cache(async () => {
  const [site, news, about] = await Promise.all([
    getSite(),
    getSection("blog"),
    getSection("about"),
  ]);

  const content = { ...DEF.content };
  for (const [k, v] of Object.entries(news?.content || {})) if (filled(v)) content[k] = v;

  const seen = {};
  const items = (news?.cards || [])
    .map((c) => {
      const key = slugOf(tr(c.title, "en"));
      const base = plain(c.slug) || key;
      seen[base] = (seen[base] || 0) + 1;
      return {
        slug: seen[base] > 1 ? `${base}-${seen[base]}` : base,
        title: plainL(c.title),
        category: plainL(c.category),
        excerpt: plainL(c.excerpt),
        date: String(c.date?.toISOString?.() ?? c.date ?? ""),
        readTime: c.readTime ?? "",
        image: c.image || "",
        body: filled(c.body) ? c.body : DEFAULT_BODY[key] || "",
      };
    })
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));

  return {
    site,
    content,
    items,
    bannerTitle: plainL(content.pageTitle),
    banner: about?.content?.hero || "",
  };
});

export async function generateMetadata({ params }) {
  const { slug = [] } = await params;
  const { site, items, bannerTitle } = await load();
  const brand = plain(tr(site.brand?.name, "en"));
  const item = items.find((i) => i.slug === slug[0]);
  const title = item ? tr(item.title, "en") : bannerTitle.en;
  const text = item ? tr(item.excerpt, "en") || plain(tr(item.body, "en")) : "";
  return {
    title: brand && title ? `${title} | ${brand}` : title || undefined,
    description: text.slice(0, 160) || undefined,
  };
}

export default async function Page({ params }) {
  const { slug = [] } = await params;
  const { site, content, items, bannerTitle, banner } = await load();
  const current = slug[0] || "";
  if (slug.length > 1 || (current && !items.some((i) => i.slug === current))) notFound();

  // send the long text only for the open article
  const list = items.map(({ body, ...i }) => (i.slug === current ? { ...i, body } : i));

  return (
    <SiteProvider site={site}>
      <NewsPage
        content={content}
        items={list}
        current={current}
        banner={banner}
        bannerTitle={bannerTitle}
      />
    </SiteProvider>
  );
}
