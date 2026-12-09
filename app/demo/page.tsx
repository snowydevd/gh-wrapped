import type { Metadata } from "next";
import { mockWrapped } from "../_wrapped/data";
import { Story } from "../_wrapped/Story";

export const metadata: Metadata = {
  title: "GitHub Wrapped 2026 · Demo",
};

/** The full Wrapped story with sample data, no sign-in needed. */
export default function DemoPage() {
  return <Story data={mockWrapped} />;
}
