"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuthUser } from "@/lib/useAuthUser";

type Product = {
  name?: string;
  price?: number | string;
  image?: string;
  description?: string;
  seller?: string;
  phone?: string;
  seller_uid?: string;
};

export default function SellerEditProductPage() {
  const router = useRouter();
  const params = useParams<{ id?: string | string[] }>();
  const idParam = params?.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;

  const { user, loading } = useAuthUser();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [product, setProduct] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [seller, setSeller] = useState("");
  const [phone, setPhone] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/seller/login");
      return;
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user || !id) return;

    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error || !data) {
        alert("Produk tidak ditemukan");
        router.replace("/seller");
        return;
      }

      const productRow = data as Product;

      if (productRow.seller_uid && productRow.seller_uid !== user.id) {
        alert("Kamu tidak punya akses untuk edit produk ini");
        router.replace("/seller");
        return;
      }

      setProduct(productRow);
      setName(productRow.name ?? "");
      setPrice(String(productRow.price ?? ""));
      setDescription(productRow.description ?? "");
      setSeller(productRow.seller ?? "");
      setPhone(productRow.phone ?? "");
    };

    fetchProduct();
  }, [user, id, router]);

  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "market_skanema");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dg87ckvs6/image/upload",
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await res.json();
    if (!res.ok) {
      const message =
        data?.error?.message || `Upload Cloudinary gagal (HTTP ${res.status})`;
      throw new Error(message);
    }

    return data.secure_url as string;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user) {
      router.replace("/seller/login");
      return;
    }

    if (!id) {
      alert("ID produk tidak valid");
      return;
    }

    if (!name.trim()) {
      alert("Nama produk wajib diisi");
      return;
    }

    if (!price.trim()) {
      alert("Harga produk wajib diisi");
      return;
    }

    try {
      setIsSaving(true);

      const patch: Product & { updated_at: string } = {
        name: name,
        price: Number(price),
        description: description,
        seller: seller,
        phone: phone,
        seller_uid: user.id,
        updated_at: new Date().toISOString(),
      };

      if (newImage) {
        patch.image = await uploadImage(newImage);
      } else if (product?.image) {
        patch.image = product.image;
      }

      const { error } = await supabase.from("products").update(patch).eq("id", id);
      if (error) throw error;

      alert("Produk berhasil diupdate");
      router.replace("/seller");

      setNewImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      console.error(err);
      const e = err as any;
      const message =
        e?.message ||
        [e?.details, e?.hint, e?.code].filter(Boolean).join(" | ") ||
        String(err);
      alert(`Gagal update produk: ${message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (!product) {
    return (
      <main className="min-h-screen bg-gray-100 text-black p-6">
        <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
          Loading...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 text-black p-6">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Edit Produk</h1>
          <button onClick={() => router.back()} className="border px-3 py-2 rounded-lg">
            Kembali
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <input
            type="text"
            placeholder="Nama Produk"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <input
            type="number"
            placeholder="Harga Produk"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Nama Penjual"
            value={seller}
            onChange={(e) => setSeller(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Nomor WhatsApp Penjual"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <textarea
            placeholder="Deskripsi Produk"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={(e) => setNewImage(e.target.files?.[0] ?? null)}
          />

          <button
            disabled={isSaving}
            className="w-full bg-green-500 text-white p-3 rounded disabled:opacity-60"
          >
            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </form>
      </div>
    </main>
  );
}
