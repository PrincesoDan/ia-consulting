import type { Metadata } from "next";
import { Discovery } from "./Discovery";

export const metadata: Metadata = { title: "Discovery · DSAMM" };

export default function DiscoveryPage() {
  return <Discovery />;
}
