"use client";
import { useMemo, useState, useId, type CSSProperties } from "react";
import { buildResponsiveLayoutRules } from "../../../lib/responsive";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import styles from "../../widgets/widgets.module.css";
export type TestimonialItem = { quote: string; name: string; role: string; avatar: string; rating: number };
export default function TestimonialsCarouselView({ items, slidesToShow, showRating, responsive }: { items: TestimonialItem[]; slidesToShow: number; showRating: boolean; responsive?: { tablet?: object; mobile?: object } }) {
  const responsiveId = `vos-testimonials-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "grid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "grid");
  const [index, setIndex] = useState(0);
  const safeItems = useMemo(() => items || [], [items]);
  const maxIndex = Math.max(0, safeItems.length - Math.max(1, slidesToShow));
  const visible = safeItems.slice(index, index + Math.max(1, slidesToShow));
  return <section className={`${styles.productCarousel} ${responsiveId}`}>
    {(tabletRules || mobileRules) && <style>{`${tabletRules ? `@media(max-width:1024px){.${responsiveId} .${styles.testimonialGrid}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}${mobileRules ? `@media(max-width:767px){.${responsiveId} .${styles.testimonialGrid}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}`}</style>}
    <div className={styles.carouselHeader}><strong>Customer stories</strong><div className={styles.carouselControls}><button type="button" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0} aria-label="Previous testimonials"><ChevronLeft size={17}/></button><button type="button" onClick={() => setIndex((value) => Math.min(maxIndex, value + 1))} disabled={index >= maxIndex} aria-label="Next testimonials"><ChevronRight size={17}/></button></div></div>
    <div className={styles.testimonialGrid} style={{ "--columns": Math.max(1, slidesToShow) } as CSSProperties}>
      {visible.map((item, itemIndex) => <article className={styles.testimonial} key={`${item.name}-${index + itemIndex}`}>
        {showRating && item.rating > 0 && <div className={styles.stars} aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: Math.min(5, item.rating) }, (_, star) => <Star key={star} size={13} fill="currentColor" />)}</div>}
        <p className={styles.testimonialQuote}>“{item.quote}”</p><div className={styles.testimonialAuthor}>{item.avatar && <img className={styles.testimonialAvatar} src={item.avatar} alt="" loading="lazy"/>}<div><span className={styles.testimonialName}>{item.name}</span><span className={styles.testimonialRole}>{item.role}</span></div></div>
      </article>)}
    </div>
    {!safeItems.length && <p className={styles.widgetStatus}>Add testimonial items in the Content inspector.</p>}
  </section>;
}
