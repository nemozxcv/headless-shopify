
import { NextRequest, NextResponse } from "next/server";

export const revalidate = 60;

const SHOPIFY_API_VERSION = "2026-10";

type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

type ShopifyProductNode = {
  id: string;
  title: string;
  description: string;
  handle: string;
  onlineStoreUrl: string | null;
  featuredImage: {
    url: string;
    altText: string | null;
  } | null;
  priceRange: {
    minVariantPrice: ShopifyMoney;
  };
  compareAtPriceRange: {
    maxVariantPrice: ShopifyMoney;
  };
};

type ShopifyGraphQLResponse = {
  data?: {
    products?: {
      nodes: ShopifyProductNode[];
    };
    collection?: {
      products: {
        nodes: ShopifyProductNode[];
      };
    } | null;
  };
  errors?: Array<{
    message: string;
  }>;
};

const PRODUCT_FIELDS = `
  nodes {
    id
    title
    description
    handle
    onlineStoreUrl
    featuredImage {
      url
      altText
    }
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    compareAtPriceRange {
      maxVariantPrice {
        amount
        currencyCode
      }
    }
  }
`;

function formatMoney(money: ShopifyMoney): string {
  const amount = Number(money.amount);

  if (!Number.isFinite(amount)) {
    return money.amount;
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: money.currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${money.currencyCode} ${amount.toFixed(2)}`;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const storeDomain = (
    searchParams.get("storeDomain") ||
    process.env.SHOPIFY_STORE_DOMAIN ||
    ""
  )
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");

  const collectionHandle = (
    searchParams.get("collection") || ""
  ).trim();

  const requestedLimit = Number.parseInt(
    searchParams.get("limit") || "8",
    10
  );

  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 50)
    : 8;

  const privateToken =
    process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;

  if (
    !/^[a-zA-Z0-9][a-zA-Z0-9-]*\.myshopify\.com$/.test(
      storeDomain
    )
  ) {
    return NextResponse.json(
      {
        error:
          "Invalid Shopify store domain. Use your .myshopify.com domain.",
      },
      { status: 400 }
    );
  }

  if (!privateToken) {
    return NextResponse.json(
      {
        error:
          "Shopify private Storefront API token is missing. Configure SHOPIFY_STOREFRONT_PRIVATE_TOKEN in apps/demo/.env.local.",
      },
      { status: 500 }
    );
  }

  const endpoint =
    `https://${storeDomain}/api/${SHOPIFY_API_VERSION}/graphql.json`;

  const query = collectionHandle
    ? `
      query CollectionProducts(
        $handle: String!,
        $limit: Int!
      ) {
        collection(handle: $handle) {
          products(first: $limit) {
            ${PRODUCT_FIELDS}
          }
        }
      }
    `
    : `
      query AllProducts($limit: Int!) {
        products(
          first: $limit,
          sortKey: BEST_SELLING
        ) {
          ${PRODUCT_FIELDS}
        }
      }
    `;

  const variables = collectionHandle
    ? {
        handle: collectionHandle,
        limit,
      }
    : {
        limit,
      };

  try {
    const response = await fetch(endpoint, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Shopify-Storefront-Private-Token": privateToken,
      },

      body: JSON.stringify({
        query,
        variables,
      }),

      next: {
        revalidate: 60,
      },
    });

    const result =
      (await response.json()) as ShopifyGraphQLResponse;

    if (!response.ok || result.errors?.length) {
      const message =
        result.errors
          ?.map((item) => item.message)
          .join("; ") ||
        `Shopify returned HTTP ${response.status}.`;

      console.error("Shopify GraphQL error:", message);

      return NextResponse.json(
        {
          error: message,
        },
        { status: 502 }
      );
    }

    if (collectionHandle && !result.data?.collection) {
      return NextResponse.json(
        {
          error:
            `Collection "${collectionHandle}" was not found or is not accessible.`,
        },
        { status: 404 }
      );
    }

    const nodes = collectionHandle
      ? result.data?.collection?.products.nodes || []
      : result.data?.products?.nodes || [];

    const products = nodes.map((product) => {
      const price = product.priceRange.minVariantPrice;

      const compareAtPrice =
        product.compareAtPriceRange.maxVariantPrice;

      const hasComparePrice =
        Number(compareAtPrice.amount) >
        Number(price.amount);

      return {
        id: product.id,
        title: product.title,
        description: product.description || "",
        imageUrl: product.featuredImage?.url || "",
        imageAlt: product.featuredImage?.altText || product.title,
        price: formatMoney(price),
        compareAtPrice: hasComparePrice
          ? formatMoney(compareAtPrice)
          : "",
        badge: "",
        buttonLabel: "VIEW PRODUCT",
        productUrl:
          product.onlineStoreUrl ||
          `https://${storeDomain}/products/${product.handle}`,
      };
    });

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        products,
      },
      {
        headers: {
          "Cache-Control":
            "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error(
      "Shopify Product Grid API error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Unable to connect to Shopify. Check your store domain, API token and network connection.",
      },
      { status: 500 }
    );
  }
}
