"use client";

import { motion } from "framer-motion";
import ChatIcon from "@/components/icons/ChatIcon";
import ShareIcon from "@/components/icons/ShareIcon";
import { supabase } from "@/lib/supabase";

type Product = {
  id?: string | number;
  name: string;
  price: string | number;
  image: string;
  phone?: string | null;
  seller?: string | null;
  seller_uid?: string | null;
};

function normalizePhone(phone: string) {
  // wa.me expects digits only with country code (e.g. 62812xxxx)
  return phone.replace(/[^\d]/g, "");
}

export default function ProductCard({ product }: { product: Product }) {
  const getProductUrl = () => {
    if (typeof window === "undefined") return "";
    if (!product.id) return window.location.href;
    return `${window.location.origin}/product/${product.id}`;
  };

  const openWhatsApp = (message?: string) => {
    if (!product.phone) {
      alert("Nomor WhatsApp penjual belum tersedia");
      return;
    }

    const phone = normalizePhone(String(product.phone));
    if (!phone) {
      alert("Nomor WhatsApp penjual tidak valid");
      return;
    }

    const base = `https://wa.me/${phone}`;
    const url = message ? `${base}?text=${encodeURIComponent(message)}` : base;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleShare = async () => {
    const url = getProductUrl();
    const title = product.name;
    const text = `Cek produk: ${product.name}`;

    try {
      type SharePayload = { title?: string; text?: string; url?: string };
      type MaybeWebShare = { share?: (data: SharePayload) => Promise<void> };
      type MaybeClipboard = { clipboard?: { writeText?: (text: string) => Promise<void> } };

      const nav =
        typeof globalThis !== "undefined"
          ? (globalThis.navigator as Navigator & MaybeWebShare & MaybeClipboard)
          : undefined;

      if (nav?.share) {
        await nav.share({ title, text, url });
        return;
      }

      if (nav?.clipboard?.writeText) {
        await nav.clipboard.writeText(url);
        alert("Link produk disalin");
        return;
      }

      window.prompt("Salin link produk:", url);
    } catch (err) {
      console.error(err);
      alert("Gagal membagikan link");
    }
  };

  const handleCreateOrder = async () => {
    if (!product.id) {
      alert("Produk tidak valid");
      return;
    }
    if (!product.seller_uid) {
      alert("Penjual belum tersedia untuk produk ini");
      return;
    }

    const priceNumber =
      typeof product.price === "number"
        ? product.price
        : Number(String(product.price ?? "").replace(/[^\d]/g, ""));

    const { error } = await supabase.from("orders").insert({
      product_id: String(product.id),
      product_name: product.name,
      product_image: product.image,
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
    <motion.div
      className="bg-white rounded-xl shadow p-4"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <img
        src={product.image}
        className="w-full h-32 object-cover rounded mb-3"
        alt={product.name}
      />

      <h2 className="font-semibold">{product.name}</h2>

      <p>Rp {product.price}</p>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => openWhatsApp()}
          className="border rounded-lg py-2 text-xs flex items-center justify-center gap-1"
        >
          <ChatIcon size={16} />
          Hubungi
        </button>

        <button
          type="button"
          onClick={handleCreateOrder}
          className="bg-green-500 text-white rounded-lg py-2 text-xs flex items-center justify-center gap-1"
        >
          <ChatIcon size={16} className="text-white" />
          Pesan
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="border rounded-lg py-2 text-xs flex items-center justify-center gap-1"
        >
          <ShareIcon size={16} />
          Share
        </button>
      </div>
    </motion.div>
  );
}
