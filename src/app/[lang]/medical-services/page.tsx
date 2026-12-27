import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { ServicesPage } from "@/views/ServicesPage";

export const generateMetadata = pageMetadata("services");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="services" />
      <ServicesPage locale={locale} />
    </>
  );
}
