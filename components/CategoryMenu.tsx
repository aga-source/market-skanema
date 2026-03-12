export default function CategoryMenu() {
  const categories = [
    { name: "Guru", icon: "👩‍🏫" },
    { name: "Produk Siswa", icon: "🎓" },
    { name: "Jasa Jurusan", icon: "🛠️" },
    { name: "Kuliner", icon: "🍜" },
  ];

  return (
    <div className="sticky top-16 z-40 bg-gray-100">
      <div className="flex gap-3 overflow-x-auto p-4">
        {categories.map((cat, index) => (
          <button
            key={index}
            className="bg-white shadow px-4 py-3 rounded-xl text-sm flex flex-col items-center min-w-[90px]"
          >
            <span className="text-xl">{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  );
}