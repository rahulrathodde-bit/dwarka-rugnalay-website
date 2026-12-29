import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { DoctorPage } from "@/views/DoctorPage";

export const generateMetadata = pageMetadata("doctor");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="doctor" />
      <DoctorPage locale={locale} />
    </>
  );
}
