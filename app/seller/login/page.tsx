"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuthUser } from "@/lib/useAuthUser";

function getAuthErrorMessage(err: unknown) {
  const message =
    typeof err === "object" && err !== null && "message" in err
      ? String((err as { message: unknown }).message)
      : err instanceof Error
        ? err.message
        : String(err);

  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email atau password salah.";
  }
  if (normalized.includes("user already registered")) {
    return "Email sudah terdaftar. Silakan Masuk atau pakai email lain.";
  }
  if (normalized.includes("password should be at least")) {
    return "Password terlalu lemah. Gunakan minimal 6 karakter.";
  }
  if (normalized.includes("invalid email")) {
    return "Format email tidak valid.";
  }

  return message;
}

export default function SellerLoginPage() {
  const router = useRouter();
  const { user, loading } = useAuthUser();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/seller");
  }, [loading, user, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Email dan password wajib diisi");
      return;
    }

    try {
      setIsSubmitting(true);

      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        // If email confirmations are enabled, session can be null.
        if (!data.session) {
          alert("Pendaftaran berhasil. Silakan cek email untuk verifikasi lalu login.");
          setMode("login");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }

      router.replace("/seller");
    } catch (err) {
      const message = getAuthErrorMessage(err);
      alert(`Gagal ${mode === "register" ? "daftar" : "masuk"}: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 text-black p-6">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-xl font-bold">Akun Penjual</h1>
        <p className="text-sm text-gray-500 mt-1">
          {mode === "login" ? "Masuk untuk mengelola produk" : "Daftar akun penjual"}
        </p>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`border rounded-lg py-2 ${
              mode === "login" ? "bg-black text-white" : "bg-white"
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`border rounded-lg py-2 ${
              mode === "register" ? "bg-black text-white" : "bg-white"
            }`}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 mt-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-3 rounded"
            autoComplete="email"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-3 rounded"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />

          <button
            disabled={isSubmitting}
            className="w-full bg-green-500 text-white py-3 rounded-lg disabled:opacity-60"
          >
            {isSubmitting
              ? "Memproses..."
              : mode === "register"
                ? "Daftar"
                : "Masuk"}
          </button>
        </form>

        {loading ? (
          <div className="text-sm text-gray-500 mt-4">Mengecek sesi...</div>
        ) : null}
      </div>
    </main>
  );
}
