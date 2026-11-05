import type { Metadata } from "next";
import { DeepDive } from "./DeepDive";

export const metadata: Metadata = { title: "Deep-dive · DSAMM" };

export default function DeepDivePage() {
  return <DeepDive />;
}
