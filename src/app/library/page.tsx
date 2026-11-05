import type { Metadata } from "next";
import { LibraryBrowser } from "./LibraryBrowser";

export const metadata: Metadata = { title: "Question library · DSAMM" };

export default function LibraryPage() {
  return <LibraryBrowser />;
}
