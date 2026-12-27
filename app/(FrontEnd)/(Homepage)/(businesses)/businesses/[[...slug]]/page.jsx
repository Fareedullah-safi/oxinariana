import { notFound } from "next/navigation";
import { getSite, getSection } from "@/Lib/admin/site";
import { SECTIONS, tr } from "@/Lib/admin/sections";
import SiteProvider from "@/app/components/site/SiteProvider";
import BusinessesPage from "./BusinessesPage";

export const revalidate = 60;

// plain English text of a (possibly rich, multi-language) value
const plain = (v) =>
  String(typeof v === "string" ? v : tr(v ?? {}, "en") || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const slugOf = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// true when a {en, ps, fa} value has any text
const filled = (v) =>
  v && typeof v === "object" ? Object.values(v).some((x) => plain(x)) : !!plain(v);

// default descriptions from sections.js, found by business name (e.g. "real-estate")
const DEFAULT_DESC = Object.fromEntries(
  (SECTIONS.businesses.defaults?.cards || []).map((c) => [slugOf(plain(c.title)), c.description])
);

async function load() {
  const [site, biz, about] = await Promise.all([
    getSite(),
    getSection("businesses"),
    getSection("about"),
  ]);

  const used = new Set();
  const items = (biz.cards || []).map((c, i) => {
    const name = c.name ?? c.title ?? "";
    const base = slugOf(plain(name)) || `business-${i + 1}`;
    let slug = base;
    if (used.has(slug)) slug = `${base}-${i + 1}`;
    used.add(slug);

    const own = c.description ?? c.desc ?? c.text ?? "";
    return {
      slug,
      name,
      image: c.image || c.photo || "",
      // your own text wins; if it is empty, the default text is shown
      description: filled(own) ? own : DEFAULT_DESC[base] || "",
    };
  });

  const { eyebrow, heading, intro } = biz.content || {};
  return {
    site,
    items,
    head: { eyebrow, heading, intro },
    banner: about.content?.hero || "", // same banner as the About page
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { items } = await load();
  const item = slug && items.find((x) => x.slug === slug[0]);
  return { title: `${item ? plain(item.name) : "Our Businesses"} | Oxin Ariana Group` };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const { site, items, head, banner } = await load();

  if (slug && slug.length > 1) notFound();
  const current = slug ? items.find((x) => x.slug === slug[0]) : null;
  if (slug && !current) notFound();

  return (
    <SiteProvider site={site}>
      <BusinessesPage items={items} current={current || null} head={head} banner={banner} />
    </SiteProvider>
  );
}
