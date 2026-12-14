import type { ComponentConfig } from "@/core/types";
import { WithLayout, withLayout } from "../../components/Layout";
import TestimonialsCarouselView, { type TestimonialItem } from "./view";
export type TestimonialsCarouselProps = WithLayout<{ items: TestimonialItem[]; slidesToShow: number; showRating: boolean }>;
const Internal: ComponentConfig<TestimonialsCarouselProps> = {
  label: "Testimonials Carousel",
  fields: {
    items: { type: "array", label: "Testimonials", arrayFields: { quote: { type: "textarea", label: "Quote" }, name: { type: "text", label: "Name" }, role: { type: "text", label: "Role" }, avatar: { type: "text", label: "Avatar URL" }, rating: { type: "number", label: "Rating", min: 0, max: 5 } }, defaultItemProps: { quote: "Great service and a beautiful experience.", name: "Customer name", role: "Customer", avatar: "", rating: 5 } },
    slidesToShow: { type: "number", label: "Cards per view", min: 1, max: 4 },
    showRating: { type: "radio", label: "Show rating", options: [{ label: "Yes", value: true }, { label: "No", value: false }] },
  },
  defaultProps: { items: [{ quote: "Beautiful quality and fast delivery.", name: "Jamie", role: "Verified buyer", avatar: "", rating: 5 }, { quote: "The details exceeded my expectations.", name: "Taylor", role: "Customer", avatar: "", rating: 5 }, { quote: "A smooth shopping experience.", name: "Jordan", role: "Customer", avatar: "", rating: 4 }], slidesToShow: 3, showRating: true },
  render: (props) => <TestimonialsCarouselView {...props} />,
};
export const TestimonialsCarousel = withLayout(Internal);
