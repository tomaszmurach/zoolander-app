import { HomeCatalog } from "@/components/home/home-catalog";
import { ZwierzakomatBanner } from "@/components/home/zwierzakomat-banner";

export default function HomePage() {
  return <HomeCatalog banner={<ZwierzakomatBanner />} />;
}
