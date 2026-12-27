import {
  Accessibility, Activity, Bed, BedDouble, Brain, CalendarCheck, ClipboardList, DoorOpen, Droplet, Droplets, FlaskConical,
  Gauge, HandHeart, HeartPulse, Hospital, MonitorCheck, ShieldCheck, Stethoscope, Users, Wind, Zap, type LucideIcon,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { FacilityId, ServiceId, TreatmentId, whyIds } from "@/lib/site";

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export type Icon = LucideIcon | ComponentType<IconProps>;

/** Drawn in the same 24px, 2px-stroke style as Lucide, for shapes that Lucide does not have. */
const drawn = (paths: string[]) =>
  function DrawnIcon({ size = 24, strokeWidth = 2, ...props }: IconProps) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
        {paths.map((d) => <path key={d} d={d} />)}
      </svg>
    );
  };

const Snake = drawn([
  "M4 20h11a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h5",
  "M14 3.5h2.5a3 3 0 0 1 0 5H14z",
  "M19.4 6H21m0 0 1-1m-1 1 1 1",
  "M16.5 5.8v.01",
]);
const Kidneys = drawn([
  "M8.2 4C4.8 4 3 7 3 10.500S4.800 17 7.200 17c2 0 2.800-1.400 2.300-3-.4-1.300-1.200-1.700-1.200-3s.9-1.700 1.400-3C10.400 6 10.200 4 8.200 4Z",
  "M15.800 4C19.200 4 21 7 21 10.500S19.200 17 16.800 17c-2 0-2.800-1.400-2.300-3 .4-1.300 1.200-1.700 1.200-3s-.9-1.700-1.400-3C13.600 6 13.800 4 15.800 4Z",
  "M8.300 11H10c1.300 0 1.500 1 1.500 2.500V21",
  "M15.700 11H14c-1.300 0-1.500 1-1.500 2.500V21",
]);
const Liver = drawn([
  "M3 9.500C3 6.500 5.500 5 9 5h9c2.200 0 3.500 1.200 3 3-.7 2.600-4.200 3.200-6.500 4.800C12 14.500 11.500 19 7.500 19 4.200 19 3 14.500 3 9.500Z",
  "M12 5c0 3-.5 5-1.500 7",
]);

export const facilityIcons: Record<FacilityId, Icon> = {
  icu: BedDouble, special: DoorOpen, sharing: Users, monitor: MonitorCheck, defibrillator: Zap,
  glucometer: Droplet, ecg: Activity, nebulizer: Wind, oximeter: Gauge,
};
export const treatmentIcons: Record<TreatmentId, Icon> = {
  heart: HeartPulse, diabetes: Droplets, paralysis: Accessibility, bp: Gauge, poisoning: FlaskConical,
  snake: Snake, asthma: Wind, kidney: Kidneys, liver: Liver, meningitis: Brain,
};
export const serviceIcons: Record<ServiceId, Icon> = {
  consult: Stethoscope, icu: BedDouble, heart: HeartPulse, admission: Bed, monitoring: Activity,
};
export const whyIcons: Record<(typeof whyIds)[number], Icon> = {
  care: HandHeart, consult: ClipboardList, facilities: Hospital, access: CalendarCheck, professional: ShieldCheck,
};

/** WhatsApp glyph, used only to label the WhatsApp contact option. */
export function WhatsAppIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.800-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 2.900 2.900 0 0 0-.9 2.200 5 5 0 0 0 1.100 2.700 11.500 11.500 0 0 0 4.400 3.900c1.600.7 2.300.8 3.100.6a2.600 2.600 0 0 0 1.700-1.200 2.100 2.100 0 0 0 .2-1.200c-.1-.2-.3-.2-.5-.3Z" />
    </svg>
  );
}
