import { getSite, getSection } from "@/Lib/admin/site";
import SiteProvider from "@/app/components/site/SiteProvider";
import Navbar from "@/app/(FrontEnd)/(Homepage)/Home/Navbar";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";
import HomeVideoShow from "./Home/HomeVideoShow";

export const revalidate = 60;

export default async function HomePage() {
  const [site, home] = await Promise.all([getSite(), getSection("home")]);

  return (
    <SiteProvider site={site}>
      <Navbar />
      <main>
        <HomeVideoShow src={home.content.video} />
        {/* next blocks: Businesses, Latest Project, Clients, Numbers, Latest Media */}
      </main>
      <Footer />
    </SiteProvider>
  );
}
