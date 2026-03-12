"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Product = {
  id?: string;
  name?: string;
  price?: number | string;
  image?: string;
  imageURL?: string;
  description?: string;
  seller?: string;
  phone?: string;
  seller_uid?: string | null;
};

const idNumberFormat = new Intl.NumberFormat("id-ID");

export default function ProductDetailClient() {
  const params = useParams<{ id?: string | string[] }>();
  const idParam = params?.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;

  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        console.error(error);
        return;
      }

      const row = data as unknown as Product;
      setProduct({ ...row, id });
    };

    fetchProduct();
  }, [id]);

  if (!product) {
    return <div className="p-4">Loading...</div>;
  }

  const imageSrc = product.image ?? product.imageURL;
  const priceNumber =
    typeof product.price === "number"
      ? product.price
      : Number(String(product.price ?? "").replace(/[^\d]/g, ""));
  const formattedPrice = Number.isFinite(priceNumber)
    ? idNumberFormat.format(priceNumber)
    : String(product.price ?? "");

  const normalizePhone = (phone: string) => phone.replace(/[^\d]/g, "");

  const handleCreateOrder = async () => {
    if (!product.id) {
      alert("Produk tidak valid");
      return;
    }
    if (!product.seller_uid) {
      alert("Penjual belum tersedia untuk produk ini");
      return;
    }

    const imageSrc = product.image ?? product.imageURL;

    const { error } = await supabase.from("orders").insert({
      product_id: product.id,
      product_name: product.name ?? "(Tanpa nama)",
      product_image: imageSrc ?? null,
      price: Number.isFinite(priceNumber) ? priceNumber : null,
      seller_uid: product.seller_uid,
      status: "pending",
    });

    if (error) {
      console.error(error);
      alert(`Gagal membuat pesanan: ${error.message}`);
      return;
    }

    alert("Pesanan berhasil dibuat. Menunggu konfirmasi penjual.");
  };

  return (
    <div className="p-4">
      {imageSrc ? (
        <img
          src={imageSrc}
          className="w-full h-60 object-cover rounded-lg"
          alt={product.name ?? "Produk"}
        />
      ) : (
        <div className="w-full h-60 bg-gray-200 rounded-lg" />
      )}

      <h1 className="text-xl font-bold mt-4">{product.name}</h1>

      <p className="text-gray-600 mt-2">Rp {formattedPrice}</p>

      <p className="mt-3">{product.description}</p>

      <div className="mt-4 text-sm text-gray-500">Penjual: {product.seller}</div>

      <button
        onClick={() => {
          if (!product.phone) return;
          window.open(`https://wa.me/${normalizePhone(product.phone)}`);
        }}
        className="mt-4 w-full border py-3 rounded-lg"
      >
        Hubungi Penjual
      </button>

      <button
        onClick={handleCreateOrder}
        className="mt-2 w-full bg-green-500 text-white py-3 rounded-lg"
      >
        Pesan Produk
      </button>
    </div>
  );
}
