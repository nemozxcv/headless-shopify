import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import MegaMenuView from "./view";
import type { MegaMenuLink } from "./types";
export type MegaMenuProps = WithLayout<{ label: string; intro: string; links: MegaMenuLink[] }>;
const Internal: ComponentConfig<MegaMenuProps> = { label: "Mega Menu", fields: { label: { type: "text", label: "Menu label" }, intro: { type: "text", label: "Intro text" }, links: { type: "array", label: "Menu links", arrayFields: { label: { type: "text", label: "Label" }, url: { type: "text", label: "URL" } }, defaultItemProps: { label: "Menu link", url: "/" } } }, defaultProps: { label: "Explore", intro: "Discover more", links: [{ label: "New arrivals", url: "/collections/new" }, { label: "Best sellers", url: "/collections/best-sellers" }] }, render: (props) => <MegaMenuView {...props}/> };
export const MegaMenu = withLayout(Internal);
