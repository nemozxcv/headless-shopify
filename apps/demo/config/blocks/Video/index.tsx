import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
export type VideoProps = WithLayout<{ url: string; poster: string; aspectRatio: "16/9" | "4/3" | "1/1"; autoplay: boolean; muted: boolean; loop: boolean; controls: boolean }>;
function resolveEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed/${url.pathname.slice(1)}`;
    if (url.hostname.endsWith("youtube.com")) {
      if (url.pathname === "/watch") return `https://www.youtube-nocookie.com/embed/${url.searchParams.get("v") || ""}`;
      if (url.pathname.startsWith("/embed/")) return `https://www.youtube-nocookie.com${url.pathname}`;
    }
    if (url.hostname === "vimeo.com") return `https://player.vimeo.com/video/${url.pathname.split("/").filter(Boolean).pop()}`;
    if (url.hostname === "player.vimeo.com") return value;
    return null;
  } catch { return null; }
}
const VideoInternal: ComponentConfig<VideoProps> = {
  label: "Video",
  fields: {
    url: { type: "text", label: "Video URL (MP4, YouTube or Vimeo)" },
    poster: { type: "text", label: "Poster image URL (MP4 only)" },
    aspectRatio: { type: "radio", label: "Aspect ratio", options: [{ label: "16:9", value: "16/9" }, { label: "4:3", value: "4/3" }, { label: "1:1", value: "1/1" }] },
    autoplay: { type: "radio", label: "Autoplay", options: [{ label: "Off", value: false }, { label: "On", value: true }] },
    muted: { type: "radio", label: "Muted", options: [{ label: "Yes", value: true }, { label: "No", value: false }] },
    loop: { type: "radio", label: "Loop", options: [{ label: "Off", value: false }, { label: "On", value: true }] },
    controls: { type: "radio", label: "Controls", options: [{ label: "Show", value: true }, { label: "Hide", value: false }] },
  },
  defaultProps: { url: "", poster: "", aspectRatio: "16/9", autoplay: false, muted: true, loop: false, controls: true },
  render: ({ url, poster, aspectRatio, autoplay, muted, loop, controls }) => {
    if (!url) return <div className={styles.widgetStatus}>Add an MP4, YouTube or Vimeo URL.</div>;
    const embed = resolveEmbedUrl(url);
    return <div className={styles.widgetVideo} style={{ aspectRatio }}>
      {embed ? <iframe src={embed} title="Embedded video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <video src={url} poster={poster || undefined} autoPlay={autoplay} muted={muted} loop={loop} controls={controls} playsInline />}
    </div>;
  },
};
export const Video = withLayout(VideoInternal);
