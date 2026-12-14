import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import TabsView from "./view";
type TabItem = { label: string; content: string };
export type TabsProps = WithLayout<{ items: TabItem[]; orientation: "horizontal" | "vertical" }>;
const Internal: ComponentConfig<TabsProps> = {
  label: "Tabs",
  fields: { items: { type: "array", label: "Tabs", arrayFields: { label: { type: "text", label: "Tab label" }, content: { type: "textarea", label: "Tab content" } }, defaultItemProps: { label: "Tab", content: "Tab content goes here." } }, orientation: { type: "radio", label: "Orientation", options: [{ label: "Horizontal", value: "horizontal" }, { label: "Vertical", value: "vertical" }] } },
  defaultProps: { items: [{ label: "Overview", content: "Add the overview content here." }, { label: "Details", content: "Add additional details here." }, { label: "Shipping", content: "Add shipping details here." }], orientation: "horizontal" },
  render: ({ items, orientation }) => <TabsView items={items} orientation={orientation} />,
};
export const Tabs = withLayout(Internal);
