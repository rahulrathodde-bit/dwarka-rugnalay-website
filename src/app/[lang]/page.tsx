import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { HomePage } from "@/views/HomePage";

export const generateMetadata = pageMetadata("home");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="home" />
      <HomePage locale={locale} />
    </>
  );
}
