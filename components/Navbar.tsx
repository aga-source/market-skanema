export default function Navbar() {
  return (
   <div className="sticky top-0 z-50 w-full bg-blue-600 text-white p-4 shadow flex items-center justify-between">
      <h1 className="text-lg font-semibold">
        Digital Market SMKN 5
      </h1>
      <button className="text-xl" aria-label="Notifikasi">
        🔔
      </button>
    </div>
  );
}