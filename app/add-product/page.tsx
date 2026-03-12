"use client";

import { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AddProduct() {
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [name, setName] = useState("");
	const [price, setPrice] = useState("");
	const [description, setDescription] = useState("");
	const [seller, setSeller] = useState("");
	const [phone, setPhone] = useState("");
	const [image, setImage] = useState<File | null>(null);
	const [isSaving, setIsSaving] = useState(false);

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

		return data.secure_url;
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!name.trim()) {
			alert("Nama produk wajib diisi");
			return;
		}

		if (!price.trim()) {
			alert("Harga produk wajib diisi");
			return;
		}

		if (!image) {
			alert("Pilih foto dulu");
			return;
		}

		try {
			setIsSaving(true);

			if (!image) {
				alert("Pilih foto dulu");
				return;
			}

			const imageUrl = await uploadImage(image);

			const { error } = await supabase.from("products").insert({
				name: name,
				price: Number(price),
				image: imageUrl,
				description: description,
				seller: seller,
				phone: phone,
				created_at: new Date().toISOString(),
			});

			if (error) throw error;

			alert("Produk berhasil ditambahkan");

			setName("");
			setPrice("");
			setDescription("");
			setSeller("");
			setPhone("");
			setImage(null);
			if (fileInputRef.current) fileInputRef.current.value = "";
		} catch (err) {
			console.error(err);
			const e = err as any;
			const message =
				e?.message ||
				[e?.details, e?.hint, e?.code].filter(Boolean).join(" | ") ||
				String(err);
			alert(`Gagal simpan produk: ${message}`);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className="p-6">
			<h1 className="text-xl font-bold mb-4">
				Tambah Produk
			</h1>

			<form onSubmit={handleSubmit} className="space-y-4">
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
					onChange={(e) => setImage(e.target.files?.[0] ?? null)}
				/>

				<button
					className="w-full bg-green-500 text-white p-3 rounded disabled:opacity-60"
					disabled={isSaving}
				>
					{isSaving ? "Menyimpan..." : "Simpan Produk"}
				</button>
			</form>
		</div>
	);
}