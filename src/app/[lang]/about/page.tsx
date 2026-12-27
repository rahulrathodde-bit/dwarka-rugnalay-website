import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { AboutPage } from "@/views/AboutPage";

export const generateMetadata = pageMetadata("about");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="about" />
      <AboutPage locale={locale} />
    </>
  );
}
