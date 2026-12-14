import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import AnnouncementBarView from "./view";
export type AnnouncementBarProps = WithLayout<{ message: string; href: string; linkLabel: string; dismissible: boolean; background: string; color: string }>;
const Internal: ComponentConfig<AnnouncementBarProps> = { label: "Announcement Bar", fields: { message: { type: "text", label: "Message" }, href: { type: "text", label: "Link URL" }, linkLabel: { type: "text", label: "Link label" }, dismissible: { type: "radio", label: "Dismissible", options: [{ label: "Yes", value: true }, { label: "No", value: false }] }, background: { type: "text", label: "Background color" }, color: { type: "text", label: "Text color" } }, defaultProps: { message: "Free shipping on orders over ₹1,999", href: "/collections/all", linkLabel: "Shop now", dismissible: true, background: "#111827", color: "#ffffff" }, render: (props) => <AnnouncementBarView {...props}/> };
export const AnnouncementBar = withLayout(Internal);
