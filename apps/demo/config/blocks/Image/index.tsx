import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
export type ImageProps = WithLayout<{ src: string; alt: string; caption: string; href: string; objectFit: "cover" | "contain" | "fill" | "none"; aspectRatio: "auto" | "1/1" | "4/3" | "16/9" | "4/5"; loading: "lazy" | "eager" }>;
const ImageInternal: ComponentConfig<ImageProps> = {
  label: "Image",
  fields: {
    src: { type: "text", label: "Image URL" },
    alt: { type: "text", label: "Alternative text" },
    caption: { type: "text", label: "Caption" },
    href: { type: "text", label: "Link URL (optional)" },
    objectFit: { type: "select", label: "Image fit", options: [{ label: "Cover", value: "cover" }, { label: "Contain", value: "contain" }, { label: "Fill", value: "fill" }, { label: "None", value: "none" }] },
    aspectRatio: { type: "select", label: "Aspect ratio", options: [{ label: "Auto", value: "auto" }, { label: "Square", value: "1/1" }, { label: "4:3", value: "4/3" }, { label: "16:9", value: "16/9" }, { label: "Portrait 4:5", value: "4/5" }] },
    loading: { type: "radio", label: "Loading", options: [{ label: "Lazy", value: "lazy" }, { label: "Eager", value: "eager" }] },
  },
  defaultProps: { src: "", alt: "", caption: "", href: "", objectFit: "cover", aspectRatio: "auto", loading: "lazy" },
  render: ({ src, alt, caption, href, objectFit, aspectRatio, loading }) => !src ? <div className={styles.widgetStatus}>Choose an image URL in the Content inspector.</div> : <figure style={{ margin: 0 }}>
    {href ? <a href={href}><img className={styles.widgetImage} src={src} alt={alt} loading={loading} style={{ objectFit, aspectRatio: aspectRatio === "auto" ? undefined : aspectRatio }} /></a> : <img className={styles.widgetImage} src={src} alt={alt} loading={loading} style={{ objectFit, aspectRatio: aspectRatio === "auto" ? undefined : aspectRatio }} />}
    {caption && <figcaption style={{ marginTop: 8, color: "var(--vos-color-text-muted,#667085)", fontSize: 13 }}>{caption}</figcaption>}
  </figure>,
};
export const ImageWidget = withLayout(ImageInternal);
