"use client";

import { useMemo, useState, type ComponentType } from "react";
import {
  Blocks,
  Box,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Columns3,
  Grid3X3,
  Heading1,
  Image,
  LayoutGrid,
  MousePointer2,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Type,
  WandSparkles,
  Zap,
} from "lucide-react";
import { createUsePuck } from "@/core";
import { Drawer } from "@/core/components/Drawer";
import type { UserConfig } from "../../config/types";
import config from "../../config";
import styles from "./editor-panels.module.css";

const usePuck = createUsePuck<UserConfig>();

type IconType = ComponentType<{ size?: number; strokeWidth?: number }>;
type WidgetMeta = { title: string; description: string; category: string; icon: IconType };

const widgetMeta: Record<string, WidgetMeta> = {
  Container: { title: "Container", description: "Nest and organize page elements.", category: "Layout", icon: Box },
  Grid: { title: "Grid", description: "Arrange content in columns and rows.", category: "Layout", icon: Grid3X3 },
  Flex: { title: "Flex", description: "Create flexible aligned layouts.", category: "Layout", icon: Columns3 },
  Space: { title: "Spacer", description: "Add precise vertical spacing.", category: "Layout", icon: Box },
  Heading: { title: "Heading", description: "Add a structured page heading.", category: "Basic", icon: Heading1 },
  Text: { title: "Text", description: "Add a paragraph or supporting copy.", category: "Basic", icon: Type },
  RichText: { title: "Rich Text", description: "Format text with rich content.", category: "Basic", icon: WandSparkles },
  Button: { title: "Button", description: "Add a call-to-action link.", category: "Basic", icon: MousePointer2 },
  Hero: { title: "Hero", description: "Create a prominent page introduction.", category: "Content", icon: Sparkles },
  Card: { title: "Card", description: "Group related content in a card.", category: "Content", icon: Package },
  CTA: { title: "Call to Action", description: "Encourage visitors to take action.", category: "Content", icon: Zap },
  FAQ: { title: "FAQ", description: "Answer frequently asked questions.", category: "Marketing", icon: CircleHelp },
  Steps: { title: "Steps", description: "Explain a process in sequence.", category: "Content", icon: Columns3 },
  FeatureGrid: { title: "Feature Grid", description: "Showcase features in a grid.", category: "Content", icon: LayoutGrid },
  FeatureSplit: { title: "Feature Split", description: "Pair a visual with supporting copy.", category: "Content", icon: Image },
  Bento: { title: "Bento Grid", description: "Build an editorial bento layout.", category: "Content", icon: Grid3X3 },
  Logos: { title: "Logo Cloud", description: "Display partner and customer logos.", category: "Social Proof", icon: Star },
  Stats: { title: "Statistics", description: "Highlight metrics and results.", category: "Social Proof", icon: Blocks },
  Template: { title: "Template", description: "Insert a reusable page template.", category: "Content", icon: LayoutGrid },
  ProductCard: { title: "Product Card", description: "Display an individual Shopify product.", category: "Shopify", icon: ShoppingBag },
  ProductGrid: { title: "Product Grid", description: "Show live or manually selected products.", category: "Shopify", icon: Grid3X3 },
  Columns: { title: "Columns", description: "Build responsive multi-column layouts.", category: "Layout", icon: Columns3 },
  Divider: { title: "Divider", description: "Separate sections with a styled line.", category: "Layout", icon: Box },
  Image: { title: "Image", description: "Add an image with fit, ratio and link controls.", category: "Basic", icon: Image },
  Video: { title: "Video", description: "Embed a responsive video.", category: "Basic", icon: Sparkles },
  Icon: { title: "Icon", description: "Add a standalone vector icon with size, color and alignment controls.", category: "Basic", icon: Sparkles },
  IconBox: { title: "Icon Box", description: "Combine an icon, heading and description.", category: "Basic", icon: Star },
  Testimonial: { title: "Testimonial", description: "Show a customer quote and rating.", category: "Social Proof", icon: Star },
  TestimonialsCarousel: { title: "Testimonials Carousel", description: "Browse multiple customer stories.", category: "Social Proof", icon: Star },
  Accordion: { title: "Accordion", description: "Create expandable content groups.", category: "Marketing", icon: CircleHelp },
  Tabs: { title: "Tabs", description: "Organize content into switchable panels.", category: "Marketing", icon: Blocks },
  Countdown: { title: "Countdown", description: "Show a live campaign countdown.", category: "Marketing", icon: Zap },
  ProductCarousel: { title: "Product Carousel", description: "Browse live Shopify products in a carousel.", category: "Shopify", icon: ShoppingBag },
  ProductGallery: { title: "Product Gallery", description: "Show product images with selectable thumbnails.", category: "Shopify", icon: Image },
  VariantSelector: { title: "Variant Selector", description: "Select available Shopify product variants.", category: "Shopify", icon: Package },
  AddToCart: { title: "Add to Cart", description: "Add a selected product variant to the Shopify cart.", category: "Shopify", icon: ShoppingBag },
  CollectionGrid: { title: "Collection Grid", description: "Display published Shopify collections.", category: "Collections", icon: Grid3X3 },
  CollectionBanner: { title: "Collection Banner", description: "Feature a Shopify collection with its image.", category: "Collections", icon: Image },
  CollectionProducts: { title: "Collection Products", description: "Display products from a selected collection.", category: "Collections", icon: Package },
  CollectionFilters: { title: "Collection Filters", description: "Search loaded products and filter availability.", category: "Collections", icon: Search },
  CollectionSort: { title: "Collection Sorting", description: "Sort products by featured, title, price or date.", category: "Collections", icon: ChevronDown },
  Header: { title: "Store Header", description: "Build a responsive storefront header.", category: "Theme", icon: LayoutGrid },
  Footer: { title: "Store Footer", description: "Build a multi-column storefront footer.", category: "Theme", icon: Blocks },
  MegaMenu: { title: "Mega Menu", description: "Create a dropdown menu with grouped links.", category: "Theme", icon: ChevronDown },
  AnnouncementBar: { title: "Announcement Bar", description: "Promote shipping, sales and store updates.", category: "Theme", icon: Zap },
  CartIcon: { title: "Cart Icon", description: "Open the shared Shopify cart drawer.", category: "Theme", icon: ShoppingBag },
  CartDrawer: { title: "Cart Drawer", description: "Show Shopify cart lines and checkout.", category: "Theme", icon: ShoppingBag },
};

const categoryOrder = ["All", "Layout", "Basic", "Content", "Marketing", "Social Proof", "Shopify", "Collections", "Theme"];

function resolveMeta(name: string): WidgetMeta {
  return widgetMeta[name] || {
    title: name.replace(/([a-z])([A-Z])/g, "$1 $2"),
    description: "Add this component to your page.",
    category: "Other",
    icon: Blocks,
  };
}

export function WidgetLibrary() {
  const getPermissions = usePuck((state) => state.getPermissions);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [collapsed, setCollapsed] = useState(false);

  const widgets = useMemo(() => {
    return Object.keys(config.components)
      .map((name) => ({ name, meta: resolveMeta(name) }))
      .filter(({ name, meta }) => {
        const matchesCategory = activeCategory === "All" || meta.category === activeCategory;
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || `${name} ${meta.title} ${meta.description} ${meta.category}`.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      });
  }, [activeCategory, search]);

  const counts = useMemo<Record<string, number>>(() => {
    const all = Object.keys(config.components).length;
    return {
      All: all,
      ...categoryOrder.slice(1).reduce<Record<string, number>>((result, category) => {
        result[category] = Object.keys(config.components).filter((name) => resolveMeta(name).category === category).length;
        return result;
      }, {}),
    };
  }, []);

  return (
    <div className={styles.widgetLibrary}>
      <div className={styles.panelHeading}>
        <div>
          <span className={styles.panelEyebrow}>BUILD</span>
          <h2>Elements</h2>
        </div>
        <button
          className={styles.subtleIconButton}
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand widget library" : "Collapse widget library"}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {!collapsed && (
        <>
          <label className={styles.widgetSearch}>
            <Search size={15} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search elements" />
            <kbd>/</kbd>
          </label>

          <div className={styles.categoryScroller} aria-label="Widget categories">
            {categoryOrder.map((category) => (
              <button
                key={category}
                type="button"
                className={`${styles.categoryChip} ${activeCategory === category ? styles.categoryChipActive : ""}`}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
                <span>{counts[category] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className={styles.widgetListHeader}>
            <span>{activeCategory === "All" ? "ALL ELEMENTS" : activeCategory.toUpperCase()}</span>
            <span>{widgets.length} items</span>
          </div>

          <Drawer>
            <div className={styles.widgetGrid}>
              {widgets.map(({ name, meta }) => {
                const Icon = meta.icon;
                const canInsert = getPermissions({ type: name as keyof UserConfig["components"] }).insert;

                return (
                  <Drawer.Item
                    key={name}
                    name={name}
                    label={meta.title}
                    isDragDisabled={!canInsert}
                    children={() => (
                      <div className={`${styles.widgetCard} ${!canInsert ? styles.widgetCardDisabled : ""}`} title={`${meta.title}: ${meta.description}`}>
                        <span className={styles.widgetIcon}><Icon size={17} strokeWidth={1.8} /></span>
                        <span className={styles.widgetText}>
                          <strong>{meta.title}</strong>
                          <small>{meta.description}</small>
                        </span>
                        <span className={styles.dragHint} aria-hidden="true">⠿</span>
                      </div>
                    )}
                  />
                );
              })}
            </div>
          </Drawer>

          {widgets.length === 0 && (
            <div className={styles.widgetEmpty}>
              <Search size={18} />
              <strong>No elements found</strong>
              <span>Try another search or category.</span>
            </div>
          )}

          <div className={styles.widgetFooter}>
            <span><Blocks size={13} /> Drag an element onto the canvas</span>
          </div>
        </>
      )}
    </div>
  );
}
