import type { Config, Data } from "@/core";
import type { ButtonProps } from "./blocks/Button";
import type { CardProps } from "./blocks/Card";
import type { GridProps } from "./blocks/Grid";
import type { HeroProps } from "./blocks/Hero";
import type { HeadingProps } from "./blocks/Heading";
import type { FlexProps } from "./blocks/Flex";
import type { LogosProps } from "./blocks/Logos";
import type { StatsProps } from "./blocks/Stats";
import type { FeatureGridProps } from "./blocks/FeatureGrid";
import type { CTAProps } from "./blocks/CTA";
import type { FAQProps } from "./blocks/FAQ";
import type { StepsProps } from "./blocks/Steps";
import type { FeatureSplitProps } from "./blocks/FeatureSplit";
import type { BentoProps } from "./blocks/Bento";
import type { TemplateProps } from "./blocks/Template";
import type { TextProps } from "./blocks/Text";
import type { SpaceProps } from "./blocks/Space";
import type { RichTextProps } from "./blocks/RichText";
import type { ContainerProps } from "./blocks/Container";
import type { ColumnsProps } from "./blocks/Columns";
import type { DividerProps } from "./blocks/Divider";
import type { ImageProps } from "./blocks/Image";
import type { VideoProps } from "./blocks/Video";
import type { IconBoxProps } from "./blocks/IconBox";
import type { IconProps } from "./blocks/Icon";
import type { TestimonialProps } from "./blocks/Testimonial";
import type { TestimonialsCarouselProps } from "./blocks/TestimonialsCarousel";
import type { AccordionProps } from "./blocks/Accordion";
import type { TabsProps } from "./blocks/Tabs";
import type { CountdownProps } from "./blocks/Countdown";
import type { ProductCardProps } from "./shopify/components/ProductCard";
import type { ProductGridProps } from "./shopify/components/ProductGrid";
import type { ProductCarouselProps } from "./shopify/components/ProductCarousel";
import type { ProductGalleryProps } from "./shopify/components/ProductGallery";
import type { VariantSelectorProps } from "./shopify/components/VariantSelector";
import type { AddToCartProps } from "./shopify/components/AddToCart";
import type { CollectionGridProps } from "./shopify/collections/CollectionGrid";
import type { CollectionBannerProps } from "./shopify/collections/CollectionBanner";
import type { CollectionProductsProps } from "./shopify/collections/CollectionProducts";
import type { CollectionFiltersProps } from "./shopify/collections/CollectionFilters";
import type { CollectionSortProps } from "./shopify/collections/CollectionSort";
import type { HeaderProps } from "./theme/Header";
import type { FooterProps } from "./theme/Footer";
import type { MegaMenuProps } from "./theme/MegaMenu";
import type { AnnouncementBarProps } from "./theme/AnnouncementBar";
import type { CartIconProps } from "./theme/CartIcon";
import type { CartDrawerProps } from "./theme/CartDrawer";
import type { RootProps } from "./root";

export type { RootProps } from "./root";

export type Components = {
  Button: ButtonProps;
  Card: CardProps;
  Grid: GridProps;
  Hero: HeroProps;
  Heading: HeadingProps;
  Flex: FlexProps;
  Logos: LogosProps;
  Stats: StatsProps;
  FeatureGrid: FeatureGridProps;
  CTA: CTAProps;
  FAQ: FAQProps;
  Steps: StepsProps;
  FeatureSplit: FeatureSplitProps;
  Bento: BentoProps;
  Template: TemplateProps;
  Text: TextProps;
  Space: SpaceProps;
  RichText: RichTextProps;
  Container: ContainerProps;
  Columns: ColumnsProps;
  Divider: DividerProps;
  Image: ImageProps;
  Video: VideoProps;
  IconBox: IconBoxProps;
  Icon: IconProps;
  Testimonial: TestimonialProps;
  TestimonialsCarousel: TestimonialsCarouselProps;
  Accordion: AccordionProps;
  Tabs: TabsProps;
  Countdown: CountdownProps;
  ProductCard: ProductCardProps;
  ProductGrid: ProductGridProps;
  ProductCarousel: ProductCarouselProps;
  ProductGallery: ProductGalleryProps;
  VariantSelector: VariantSelectorProps;
  AddToCart: AddToCartProps;
  CollectionGrid: CollectionGridProps;
  CollectionBanner: CollectionBannerProps;
  CollectionProducts: CollectionProductsProps;
  CollectionFilters: CollectionFiltersProps;
  CollectionSort: CollectionSortProps;
  Header: HeaderProps;
  Footer: FooterProps;
  MegaMenu: MegaMenuProps;
  AnnouncementBar: AnnouncementBarProps;
  CartIcon: CartIconProps;
  CartDrawer: CartDrawerProps;
};

export type UserConfig = Config<{
  components: Components;
  root: RootProps;
  categories: [
    "layout",
    "typography",
    "interactive",
    "introduction",
    "content",
    "socialProof",
    "shopify",
    "marketing",
    "collections",
    "theme",
    "other"
  ];
  fields: { userField: { type: "userField"; option: boolean } };
}>;
export type UserData = Data<Components, RootProps>;
