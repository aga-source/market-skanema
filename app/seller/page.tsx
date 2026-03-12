"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuthUser } from "@/lib/useAuthUser";

type SellerProduct = {
  id: string;
  name?: string;
  price?: number | string;
  image?: string;
  seller_uid?: string;
};

type SellerOrder = {
  id: string;
  product_name?: string;
  product_image?: string;
  price?: number | string;
  status?: string;
  created_at?: string;
  confirmed_at?: string;
};

const idNumberFormat = new Intl.NumberFormat("id-ID");

export default function SellerDashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuthUser();

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  const title = useMemo(() => {
    if (loading) return "Dashboard Penjual";
    if (!user) return "Akun Penjual";
    return "Dashboard Penjual";
  }, [loading, user]);

  const fetchProducts = async (uid: string) => {
    setIsLoadingProducts(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("seller_uid", uid)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rows: SellerProduct[] = (data ?? []).map((row: any) => ({
        id: String(row.id),
        ...row,
      }));

      setProducts(rows);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const fetchOrders = async (uid: string) => {
    setIsLoadingOrders(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("seller_uid", uid)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rows: SellerOrder[] = (data ?? []).map((row: unknown) => {
        const r = row as SellerOrder & { id: unknown };
        return { ...r, id: String(r.id) };
      });

      setOrders(rows);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/seller/login");
      return;
    }

    fetchProducts(user.id);
    fetchOrders(user.id);
  }, [loading, user, router]);

  const handleDelete = async (productId: string) => {
    if (!confirm("Hapus produk ini?")) return;

    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) {
      const message =
        error.message ||
        [
          (error as any)?.details,
          (error as any)?.hint,
          (error as any)?.code,
        ]
          .filter(Boolean)
          .join(" | ");
      alert(`Gagal hapus produk: ${message}`);
      return;
    }

    if (user) await fetchProducts(user.id);
  };

  const handleConfirmOrder = async (orderId: string) => {
    if (!confirm("Konfirmasi pesanan ini?")) return;

    const { error } = await supabase
      .from("orders")
      .update({ status: "confirmed", confirmed_at: new Date().toISOString() })
      .eq("id", orderId);

    if (error) {
      alert(`Gagal konfirmasi pesanan: ${error.message}`);
      return;
    }

    if (user) await fetchOrders(user.id);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/seller/login");
  };

  return (
    <main className="min-h-screen bg-gray-100 text-black p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">{title}</h1>
          <div className="flex gap-2">
            <Link
              href="/seller/products/new"
              className="bg-green-500 text-white px-4 py-2 rounded-lg"
            >
              Tambah Produk
            </Link>
            <button
              onClick={handleLogout}
              className="border px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-500 mt-2">
          Kelola produk yang kamu jual (tambah, edit, hapus).
        </p>

        <div className="mt-4 space-y-3">
          {isLoadingProducts ? (
            <div className="bg-white rounded-xl shadow p-4">Loading produk...</div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-4">
              Belum ada produk.
            </div>
          ) : (
            products.map((p) => {
              const priceNumber =
                typeof p.price === "number"
                  ? p.price
                  : Number(String(p.price ?? "").replace(/[^\d]/g, ""));
              const formattedPrice = Number.isFinite(priceNumber)
                ? idNumberFormat.format(priceNumber)
                : String(p.price ?? "");

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-xl shadow p-4 flex items-center gap-4"
                >
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.name ?? "Produk"}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gray-200 rounded-lg" />
                  )}

                  <div className="flex-1">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-sm text-gray-500">Rp {formattedPrice}</div>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/seller/products/${p.id}/edit`}
                      className="border px-3 py-2 rounded-lg"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="border px-3 py-2 rounded-lg"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold">Pesanan</h2>
          <p className="text-sm text-gray-500 mt-1">
            Pesanan yang masuk dari pembeli (pending/confirmed).
          </p>

          <div className="mt-3 space-y-3">
            {isLoadingOrders ? (
              <div className="bg-white rounded-xl shadow p-4">Loading pesanan...</div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-4">Belum ada pesanan.</div>
            ) : (
              orders.map((o) => {
                const priceNumber =
                  typeof o.price === "number"
                    ? o.price
                    : Number(String(o.price ?? "").replace(/[^\d]/g, ""));
                const formattedPrice = Number.isFinite(priceNumber)
                  ? idNumberFormat.format(priceNumber)
                  : String(o.price ?? "");

                return (
                  <div
                    key={o.id}
                    className="bg-white rounded-xl shadow p-4 flex items-center gap-4"
                  >
                    {o.product_image ? (
                      <img
                        src={o.product_image}
                        alt={o.product_name ?? "Produk"}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 rounded-lg" />
                    )}

                    <div className="flex-1">
                      <div className="font-semibold">{o.product_name}</div>
                      <div className="text-sm text-gray-500">Rp {formattedPrice}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        Status: {o.status ?? "-"}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {o.status === "pending" ? (
                        <button
                          onClick={() => handleConfirmOrder(o.id)}
                          className="bg-green-500 text-white px-3 py-2 rounded-lg"
                        >
                          Konfirmasi
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
