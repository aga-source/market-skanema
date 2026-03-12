"use client";

import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";
import CategoryMenu from "@/components/CategoryMenu";
import ProductCard from "@/components/ProductCard";
import BottomNav from "@/components/BottomNav";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const getProducts = async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.log("Error:", error);
      } else {
        setProducts(data ?? []);
      }
    };

    getProducts();
  }, []);

  return (
    <main className="bg-gray-100 min-h-screen pb-24 text-black">

      <Navbar />

      <SearchBar />

      <CategoryMenu />

      <h2 className="px-4 text-lg font-semibold">
        🔥 Open PO Hari Ini
      </h2>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <BottomNav />

    </main>
  );
}