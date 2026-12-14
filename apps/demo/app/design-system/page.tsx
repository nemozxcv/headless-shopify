import type { Metadata } from "next";
import { DesignSystemClient } from "../../components/design-system/DesignSystemClient";

export const metadata: Metadata = {
  title: "Global Design System | Shopify Visual OS",
  description: "Manage global brand colors, typography, buttons and design tokens.",
};

export default function DesignSystemPage() {
  return <DesignSystemClient />;
}
