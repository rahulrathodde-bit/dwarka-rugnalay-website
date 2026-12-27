import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { TreatmentsPage } from "@/views/TreatmentsPage";

export const generateMetadata = pageMetadata("treatments");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="treatments" />
      <TreatmentsPage locale={locale} />
    </>
  );
}
