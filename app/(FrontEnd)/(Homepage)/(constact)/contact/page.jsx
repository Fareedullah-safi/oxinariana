import { getSite, getSection } from "@/Lib/admin/site";
import SiteProvider from "@/app/components/site/SiteProvider";
import Footer from "@/app/(FrontEnd)/(Homepage)/Home/Footer";
import ContactPage from "./ContactPage";

export const revalidate = 60;
export const metadata = { title: "Contact Us | Oxin Ariana Group" };

export default async function Page() {
  const [site, about, footer] = await Promise.all([
    getSite(),
    getSection("about"),
    getSection("footer"),
  ]);

  return (
    <SiteProvider site={site}>
      {/* same banner as About: change it once in /admin/content/about */}
      <ContactPage hero={about?.content?.hero || ""} footer={footer?.content || {}} />
      <Footer />
    </SiteProvider>
  );
}
