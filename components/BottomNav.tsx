"use client";

import { useRouter } from "next/navigation";

import { useAuthUser } from "@/lib/useAuthUser";

export default function BottomNav() {
  const router = useRouter();
  const { user } = useAuthUser();

  return (
    <div className="fixed bottom-0 w-full bg-white border-t flex justify-around p-3 md:hidden shadow">

      <button className="flex flex-col items-center text-sm">
        🏠
        Home
      </button>

      <button className="flex flex-col items-center text-sm">
        🛒
        Pesanan
      </button>

      <button className="flex flex-col items-center text-sm">
        💬
        Chat
      </button>

      <button
        onClick={() => router.push(user ? "/seller" : "/seller/login")}
        className="flex flex-col items-center text-sm"
      >
        👤
        Akun
      </button>

    </div>
  );
}