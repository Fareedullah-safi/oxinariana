import { getSite, getSection } from "@/Lib/admin/site";
import SiteProvider from "@/app/components/site/SiteProvider";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";
import AboutPage from "./AboutPage";

export const revalidate = 60;
export const metadata = { title: "About Us | Oxin Ariana Group" };

export default async function Page() {
  const [site, about] = await Promise.all([getSite(), getSection("about")]);

  return (
    <SiteProvider site={site}>
      <AboutPage content={about?.content || {}} />
      <Footer />
    </SiteProvider>
  );
}
