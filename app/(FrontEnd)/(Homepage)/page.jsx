import { getSite, getSection } from "@/Lib/admin/site";
import SiteProvider from "@/app/components/site/SiteProvider";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";
import HomeVideoShow from "./Home/HomeVideoShow";
import Businesses from "./Home/Businesses";
import Accomplishment from "./Home/Accomplishment";
import Clients from "./Home/Clients";
import Numbers from "./Home/Numbers";
import LatestMedia from "./Home/LatestMedia";

export const revalidate = 60;

export default async function HomePage() {
  const [site, home, businesses, accomplishment, clients, stats, blog] = await Promise.all([
    getSite(),
    getSection("home"),
    getSection("businesses"),
    getSection("accomplishment"),
    getSection("clients"),
    getSection("stats"),
    getSection("blog"),
  ]);

  await new Promise((r) => setTimeout(r, 3_000));

  // newest 3 posts, without the long article text
  const posts = [...blog.cards]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 6)
    .map(({ body, ...post }) => post);

  return (
    <SiteProvider site={site}>
      <Navbar />
      <main>
        <HomeVideoShow src={home.content.video} />
        <Businesses cards={businesses.cards} />
        <Accomplishment content={accomplishment.content} />
        <Clients content={clients.content} cards={clients.cards} />
        <Numbers content={stats.content} cards={stats.cards} />
        <LatestMedia content={blog.content} posts={posts} />
      </main>
      <Footer />
    </SiteProvider>
  );
}
