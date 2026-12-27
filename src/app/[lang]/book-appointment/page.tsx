import { pageMetadata, readLocale, StructuredData } from "@/lib/seo";
import { AppointmentPage } from "@/views/AppointmentPage";

export const generateMetadata = pageMetadata("appointment");

export default async function Page(props: { params: Promise<{ lang: string }> }) {
  const locale = await readLocale(props);
  return (
    <>
      <StructuredData locale={locale} page="appointment" />
      <AppointmentPage locale={locale} />
    </>
  );
}
