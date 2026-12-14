import { Button } from "./blocks/Button";
import { Card } from "./blocks/Card";
import { Grid } from "./blocks/Grid";
import { Hero } from "./blocks/Hero";
import { Heading } from "./blocks/Heading";
import { Flex } from "./blocks/Flex";
import { Logos } from "./blocks/Logos";
import { Stats } from "./blocks/Stats";
import { FeatureGrid } from "./blocks/FeatureGrid";
import { CTA } from "./blocks/CTA";
import { FAQ } from "./blocks/FAQ";
import { Steps } from "./blocks/Steps";
import { FeatureSplit } from "./blocks/FeatureSplit";
import { Bento } from "./blocks/Bento";
import { Template } from "./blocks/Template";
import { Text } from "./blocks/Text";
import { Space } from "./blocks/Space";
import { RichText } from "./blocks/RichText";
import { Container } from "./blocks/Container";
import { Columns } from "./blocks/Columns";
import { Divider } from "./blocks/Divider";
import { ImageWidget as Image } from "./blocks/Image";
import { Video } from "./blocks/Video";
import { IconBox } from "./blocks/IconBox";
import { IconWidget as Icon } from "./blocks/Icon";
import { Testimonial } from "./blocks/Testimonial";
import { TestimonialsCarousel } from "./blocks/TestimonialsCarousel";
import { Accordion } from "./blocks/Accordion";
import { Tabs } from "./blocks/Tabs";
import { Countdown } from "./blocks/Countdown";
import { ProductCard } from "./shopify/components/ProductCard";
import { ProductGrid } from "./shopify/components/ProductGrid";
import { ProductCarousel } from "./shopify/components/ProductCarousel";
import { ProductGallery } from "./shopify/components/ProductGallery";
import { VariantSelector } from "./shopify/components/VariantSelector";
import { AddToCart } from "./shopify/components/AddToCart";
import { CollectionGrid } from "./shopify/collections/CollectionGrid";
import { CollectionBanner } from "./shopify/collections/CollectionBanner";
import { CollectionProducts } from "./shopify/collections/CollectionProducts";
import { CollectionFilters } from "./shopify/collections/CollectionFilters";
import { CollectionSort } from "./shopify/collections/CollectionSort";
import { Header } from "./theme/Header";
import { Footer } from "./theme/Footer";
import { MegaMenu } from "./theme/MegaMenu";
import { AnnouncementBar } from "./theme/AnnouncementBar";
import { CartIcon } from "./theme/CartIcon";
import { CartDrawer } from "./theme/CartDrawer";
import Root from "./root";
import type { UserConfig } from "./types";
import { initialData } from "./initial-data";

export const conf: UserConfig = {
  root: Root,
  categories: {
    introduction: { title: "Introduction", components: ["Hero"] },
    layout: { title: "Layout", components: ["Container", "Columns", "Grid", "Flex", "Space", "Divider"] },
    typography: { title: "Typography", components: ["Heading", "Text", "RichText"] },
    interactive: { title: "Interactive", components: ["Button"] },
    content: { title: "Content", components: ["Card", "FeatureGrid", "CTA", "Steps", "FeatureSplit", "Bento", "Image", "Video", "Icon", "IconBox"] },
    socialProof: { title: "Social Proof", components: ["Logos", "Stats", "Testimonial", "TestimonialsCarousel"] },
    marketing: { title: "Marketing", components: ["FAQ", "Accordion", "Tabs", "Countdown"] },
    shopify: { title: "Shopify Products", components: ["ProductCard", "ProductGrid", "ProductCarousel", "ProductGallery", "VariantSelector", "AddToCart"] },
    collections: { title: "Collections", components: ["CollectionGrid", "CollectionBanner", "CollectionProducts", "CollectionFilters", "CollectionSort"] },
    theme: { title: "Theme", components: ["Header", "Footer", "MegaMenu", "AnnouncementBar", "CartIcon", "CartDrawer"] },
    other: { title: "Other", components: ["Template"] },
  },
  components: {
    Button, Card, Grid, Hero, Heading, Flex, Logos, Stats, FeatureGrid, CTA, FAQ, Steps, FeatureSplit, Bento, Template, Text, Space, RichText, Container,
    Columns, Divider, Image, Video, Icon, IconBox, Testimonial, TestimonialsCarousel, Accordion, Tabs, Countdown,
    ProductCard, ProductGrid, ProductCarousel, ProductGallery, VariantSelector, AddToCart,
    CollectionGrid, CollectionBanner, CollectionProducts, CollectionFilters, CollectionSort,
    Header, Footer, MegaMenu, AnnouncementBar, CartIcon, CartDrawer,
  },
};

// The draft key used immediately before Phase 6. Retain it so existing editor drafts migrate.
const prePhase6ComponentNames = ["Button", "Card", "Grid", "Hero", "Heading", "Flex", "Logos", "Stats", "FeatureGrid", "CTA", "FAQ", "Steps", "FeatureSplit", "Bento", "Template", "Text", "Space", "RichText", "Container", "ProductCard", "ProductGrid"];
export const previousComponentKey = Buffer.from(`${prePhase6ComponentNames.join("-")}-${JSON.stringify({ initialData })}`).toString("base64");
export const componentKey = Buffer.from(`${Object.keys(conf.components).join("-")}-${JSON.stringify({ initialData })}`).toString("base64");
export const legacyComponentKey = Buffer.from(`${prePhase6ComponentNames.filter((key) => key !== "Container").join("-")}-${JSON.stringify({ initialData })}`).toString("base64");
export default conf;
