import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import AccordionView from "./view";
type AccordionItem = { title: string; content: string };
export type AccordionProps = WithLayout<{ items: AccordionItem[]; allowMultiple: boolean }>;
const Internal: ComponentConfig<AccordionProps> = {
  label: "Accordion",
  fields: { items: { type: "array", label: "Accordion items", arrayFields: { title: { type: "text", label: "Question or title" }, content: { type: "textarea", label: "Content" } }, defaultItemProps: { title: "Accordion title", content: "Add the answer or content here." } }, allowMultiple: { type: "radio", label: "Allow multiple open items", options: [{ label: "No", value: false }, { label: "Yes", value: true }] } },
  defaultProps: { items: [{ title: "How does it work?", content: "Add the answer to this frequently asked question." }, { title: "What is the delivery time?", content: "Add your delivery information here." }], allowMultiple: false },
  render: ({ items, allowMultiple }) => <AccordionView items={items} allowMultiple={allowMultiple} />,
};
export const Accordion = withLayout(Internal);
