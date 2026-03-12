import type { Metadata } from "next";

import ProductDetailClient from "./ProductDetailClient";

const PROJECT_ID = "market-skanema-eb69f";
const API_KEY = "AIzaSyBCsN1QZvwzg_a6N2AB_-aPL-RT_ES1ltM";

function decodeFirestoreValue(value: any): unknown {
  if (!value || typeof value !== "object") return undefined;

  if ("stringValue" in value) return value.stringValue as string;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return Number(value.doubleValue);
  if ("booleanValue" in value) return Boolean(value.booleanValue);

  return undefined;
}

async function fetchProductForMeta(id: string) {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/products/${encodeURIComponent(
    id,
  )}?key=${API_KEY}`;

  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) return null;

  const json = (await res.json()) as any;
  const fields = json?.fields ?? {};

  const name = decodeFirestoreValue(fields.name) as string | undefined;
  const description = decodeFirestoreValue(fields.description) as string | undefined;
  const image = decodeFirestoreValue(fields.image) as string | undefined;

  return { name, description, image };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductForMeta(id);

  const title = product?.name ? `${product.name}` : "Detail Produk";
  const description = product?.description ?? "";

  const base = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined;

  const url = base ? new URL(`/product/${id}`, base).toString() : undefined;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      images: product?.image ? [{ url: product.image }] : undefined,
      type: "article",
    },
    twitter: {
      card: product?.image ? "summary_large_image" : "summary",
      title,
      description,
      images: product?.image ? [product.image] : undefined,
    },
  };
}

export default function ProductDetailPage() {
  return <ProductDetailClient />;
}
