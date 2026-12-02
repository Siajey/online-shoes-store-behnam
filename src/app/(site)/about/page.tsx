import type { Metadata } from "next";
import { AboutView } from "@/features/about/components/about-view";
import { aboutCopy } from "@/features/about/copy";

export const metadata: Metadata = { title: aboutCopy.title, description: aboutCopy.description };

export default function AboutPage() {
  return <AboutView />;
}
