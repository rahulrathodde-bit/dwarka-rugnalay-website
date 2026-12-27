import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { ContactPage } from "@/views/ContactPage";

export const generateMetadata = pageMetadata("contact");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="contact" />
      <ContactPage locale={locale} />
    </>
  );
}
