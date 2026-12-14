import type { ComponentConfig } from "@/core/types";
import { Star } from "lucide-react";
import { WithLayout, withLayout } from "../../components/Layout";
import styles from "../../widgets/widgets.module.css";
export type TestimonialProps = WithLayout<{ quote: string; name: string; role: string; avatar: string; rating: number }>;
const TestimonialInternal: ComponentConfig<TestimonialProps> = {
  label: "Testimonial",
  fields: {
    quote: { type: "textarea", label: "Testimonial" },
    name: { type: "text", label: "Customer name" },
    role: { type: "text", label: "Designation or company" },
    avatar: { type: "text", label: "Avatar image URL" },
    rating: { type: "number", label: "Rating (0–5)", min: 0, max: 5 },
  },
  defaultProps: { quote: "The experience was excellent from start to finish.", name: "Alex Morgan", role: "Verified customer", avatar: "", rating: 5 },
  render: ({ quote, name, role, avatar, rating }) => <article className={styles.testimonial}>
    {rating > 0 && <div className={styles.stars} aria-label={`${rating} out of 5 stars`}>{Array.from({ length: Math.min(5, Math.max(0, rating)) }, (_, index) => <Star key={index} size={13} fill="currentColor" strokeWidth={1.5} />)}</div>}
    <p className={styles.testimonialQuote}>“{quote}”</p>
    <div className={styles.testimonialAuthor}>{avatar && <img className={styles.testimonialAvatar} src={avatar} alt="" loading="lazy" />}<div><span className={styles.testimonialName}>{name}</span><span className={styles.testimonialRole}>{role}</span></div></div>
  </article>,
};
export const Testimonial = withLayout(TestimonialInternal);
