import type { Metadata } from "next";
import { SelfCheck } from "./SelfCheck";

export const metadata: Metadata = { title: "Self-check · DSAMM" };

export default function CheckPage() {
  return <SelfCheck />;
}
