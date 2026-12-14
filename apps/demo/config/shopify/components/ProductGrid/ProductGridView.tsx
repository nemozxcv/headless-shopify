"use client";

import { useEffect, useId, useState } from "react";
import type { CSSProperties } from "react";
import type { ProductGridProps, ProductGridItem } from "./index";
import styles from "./styles.module.css";
import { buildResponsiveLayoutRules } from "../../../../lib/responsive";
import { getStoredCartId, notifyCartUpdated, openCartDrawer, shopifyCartRequest, storeCartId } from "../../../../lib/shopify-cart-client";

type ShopifyProduct = ProductGridItem & {
  id: string;
  productUrl: string;
  imageAlt?: string;
  variantId?: string;
  variantAvailable?: boolean;
};

type DisplayProduct = ProductGridItem | ShopifyProduct;

type ApiResponse = { products?: ShopifyProduct[]; error?: string };

function isShopifyProduct(product: DisplayProduct): product is ShopifyProduct {
  return (
    typeof (product as ShopifyProduct).id === "string" &&
    typeof (product as ShopifyProduct).productUrl === "string"
  );
}

type CartMutationResponse = { cart?: { id: string }; error?: string };

function ProductGridAction({ variantId, available, productUrl, label }: { variantId?: string; available?: boolean; productUrl?: string; label: string }) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const addToCart = async () => {
    if (!variantId || available === false || loading) return;
    setLoading(true);
    setError("");
    setAdded(false);
    try {
      const existingCartId = getStoredCartId();
      const payload = existingCartId
        ? { action: "add", cartId: existingCartId, merchandiseId: variantId, quantity: 1 }
        : { action: "create", merchandiseId: variantId, quantity: 1 };
      const result = await shopifyCartRequest<CartMutationResponse>(payload);
      if (!result.cart?.id) throw new Error(result.error || "Shopify did not return a cart.");
      storeCartId(result.cart.id);
      notifyCartUpdated();
      openCartDrawer();
      setAdded(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to add this product to cart.");
    } finally {
      setLoading(false);
    }
  };

  if (variantId && available !== false) {
    return <div>
      <button type="button" className={styles.addToCart} onClick={() => void addToCart()} disabled={loading}>
        {loading ? "ADDING…" : added ? "ADDED TO CART" : label || "ADD TO CART"}
      </button>
      {error && <p className={styles.errorMessage} role="alert">{error}</p>}
    </div>;
  }

  if (productUrl) {
    return <a href={productUrl} className={`${styles.addToCart} ${styles.productLink}`} target="_blank" rel="noreferrer">
      {label && label !== "ADD TO CART" ? label : "VIEW PRODUCT"}
    </a>;
  }

  return <button type="button" className={styles.addToCart} disabled title={variantId ? "This variant is unavailable." : "Add a Shopify variant ID or product URL in the product settings."}>
    {available === false ? "SOLD OUT" : label || "ADD TO CART"}
  </button>;
}

export default function ProductGridView(props: ProductGridProps) {
  const {
    responsive,
    source = "manual",
    storeDomain = "",
    collectionHandle = "",
    productLimit = "8",
    heading,
    subheading,
    columns = "4",
    gap = "medium",
    imageAspectRatio = "1/1",
    showDescription = "yes",
    showBadge = "yes",
    showButton = "yes",
    products = [],
  } = props;

  const responsiveId = `vos-product-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const tabletRules = buildResponsiveLayoutRules(responsive?.tablet, "productGrid");
  const mobileRules = buildResponsiveLayoutRules(responsive?.mobile, "productGrid");
  const [shopifyProducts, setShopifyProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (source !== "shopify") {
      setShopifyProducts([]);
      setError("");
      setLoading(false);
      return;
    }

    const domain = storeDomain.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
    if (!domain) {
      setError("Enter your Shopify store domain in the component settings.");
      setShopifyProducts([]);
      return;
    }

    const controller = new AbortController();
    const loadProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ storeDomain: domain, limit: String(productLimit || "8") });
        if (collectionHandle.trim()) params.set("collection", collectionHandle.trim());
        const response = await fetch(`/api/shopify/products?${params.toString()}`, { signal: controller.signal });
        const data: ApiResponse = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load Shopify products.");
        setShopifyProducts(data.products || []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Something went wrong while loading products.");
        setShopifyProducts([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadProducts();
    return () => controller.abort();
  }, [source, storeDomain, collectionHandle, productLimit]);

  const visibleProducts: DisplayProduct[] = source === "shopify" ? shopifyProducts : products;
  const gridStyle = { "--grid-columns": columns } as CSSProperties;

  return (
    <section className={`${styles.productSection} ${responsiveId}`}>
      {(tabletRules || mobileRules) && (
        <style>{`
          ${tabletRules ? `@media(max-width:1024px){.${responsiveId} .${styles.productGrid}{${tabletRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
          ${mobileRules ? `@media(max-width:767px){.${responsiveId} .${styles.productGrid}{${mobileRules.split(";").map((rule) => `${rule}!important`).join(";")}}}` : ""}
        `}</style>
      )}
      {(heading || subheading) && (
        <header className={styles.sectionHeader}>
          {heading && <h2 className={styles.sectionTitle}>{heading}</h2>}
          {subheading && <p className={styles.sectionDescription}>{subheading}</p>}
        </header>
      )}

      {source === "shopify" && loading && <p className={styles.statusMessage}>Loading Shopify products...</p>}
      {source === "shopify" && error && <p className={styles.errorMessage}>{error}</p>}
      {source === "shopify" && !loading && !error && visibleProducts.length === 0 && (
        <p className={styles.statusMessage}>No products found. Check product publication and the collection handle.</p>
      )}

      {visibleProducts.length > 0 && (
        <div className={`${styles.productGrid} ${styles[`gap_${gap}`]}`} style={gridStyle}>
          {visibleProducts.map((product, index) => {
            const shopifyProduct = isShopifyProduct(product) ? product : null;
            return (
              <article className={styles.productCard} key={shopifyProduct?.id ?? index}>
                <div className={styles.imageWrapper} style={{ aspectRatio: imageAspectRatio }}>
                  {showBadge === "yes" && product.badge && <span className={styles.badge}>{product.badge}</span>}
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.imageUrl} alt={shopifyProduct?.imageAlt || product.title || "Product"} className={styles.productImage} loading="lazy" />
                  ) : (
                    <div className={styles.imagePlaceholder}>Product Image</div>
                  )}
                </div>
                <div className={styles.productInfo}>
                  <h3 className={styles.productTitle}>{product.title}</h3>
                  {showDescription === "yes" && product.description && <p className={styles.productDescription}>{product.description}</p>}
                  <div className={styles.priceWrapper}>
                    <span className={styles.price}>{product.price}</span>
                    {product.compareAtPrice && <span className={styles.comparePrice}>{product.compareAtPrice}</span>}
                  </div>
                  {showButton === "yes" && (
                    <ProductGridAction
                      variantId={product.variantId}
                      available={shopifyProduct ? shopifyProduct.variantAvailable : true}
                      productUrl={product.productUrl || shopifyProduct?.productUrl}
                      label={product.buttonLabel || shopifyProduct?.buttonLabel || "ADD TO CART"}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
