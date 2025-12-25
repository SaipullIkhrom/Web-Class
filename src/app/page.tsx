"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Plus,
  GraduationCap,
  Loader2,
  Trash2,
  User,
  Lock,
} from "lucide-react";
import AddStudentForm from "@/components/AddStudentForm";

export default function Home() {
  const [students, setStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Cek status admin saat pertama kali dimuat
  useEffect(() => {
    setMounted(true);
    const adminStatus = localStorage.getItem("isAdmin") === "true";
    setIsAdmin(adminStatus);
    fetchStudents();
  }, []);

  // Fungsi Login Admin
  const loginAsAdmin = () => {
    const password = prompt("Masukkan Password Admin:");
    if (password === "040919") {
      localStorage.setItem("isAdmin", "true");
      setIsAdmin(true);
      alert("Mode Admin Aktif!");
    } else {
      alert("Password Salah!");
    }
  };

  // Fungsi Logout Admin
  const logoutAdmin = () => {
    localStorage.removeItem("isAdmin");
    setIsAdmin(false);
    setShowForm(false);
    alert("Keluar dari Mode Admin.");
  };

  async function fetchStudents() {
    setLoading(true);
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("name", { ascending: true });

    if (!error) setStudents(data || []);
    setLoading(false);
  }

  if (!mounted) return null;

  const isDarkMode = resolvedTheme === "dark";

  async function deleteStudent(id: number, imageUrl: string) {
    const confirmDelete = confirm("Yakin mau hapus data teman ini?");
    if (!confirmDelete) return;

    try {
      if (imageUrl) {
        const path = imageUrl.split("/").pop();
        if (path) {
          await supabase.storage.from("student-photos").remove([path]);
        }
      }
      const { error } = await supabase.from("students").delete().eq("id", id);
      if (error) throw error;
      alert("Data berhasil dihapus!");
      fetchStudents();
    } catch (error: any) {
      alert("Gagal hapus: " + error.message);
    }
  }

  const filteredStudents = students.filter((s) => {
    const nameMatch = s.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const nimMatch = s.nim?.toLowerCase().includes(searchQuery.toLowerCase());
    return nameMatch || nimMatch;
  });

  return (
    <main className="min-h-screen bg-zinc-50 transition-colors duration-300 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl p-6 md:p-12">
        {/* Header Section */}
        <header className="mb-12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo dengan trigger Login Admin */}
            <div
              onClick={loginAsAdmin}
              className="rounded-xl bg-blue-600 p-2 text-white shadow-lg shadow-blue-500/20 cursor-pointer hover:scale-110 transition-transform active:scale-95"
              title="Klik untuk Login Admin"
            >
              <GraduationCap size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white md:text-4xl">
                ClassDirectory
              </h1>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Website Data Mahasiswa Kelas
              </p>
            </div>
          </div>

          <button
            aria-label="Toggle Theme"
            onClick={() => setTheme(isDarkMode ? "light" : "dark")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 shadow-sm transition-all hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {isDarkMode ? (
              <Sun size={20} className="text-yellow-400" />
            ) : (
              <Moon size={20} />
            )}
          </button>
        </header>

        {/* Search Bar Section */}
        <div className="mb-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <svg
                className="w-5 h-5 text-zinc-400 group-focus-within:text-blue-500 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Cari nama atau NIM temanmu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all shadow-sm dark:text-white"
            />
          </div>
        </div>

        {/* Action Section */}
        <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <h2 className="text-xl font-bold text-zinc-800 dark:text-zinc-200">
            Anggota Kelas ({students.length})
          </h2>
          {/* Tombol Tambah hanya muncul jika Admin */}
          {isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition-all hover:bg-blue-700 hover:scale-105 active:scale-95"
            >
              <Plus size={18} />
              {showForm ? "Tutup Form" : "Tambah Mahasiswa"}
            </button>
          )}
        </div>

        {/* Form Container */}
        {showForm && isAdmin && (
          <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="rounded-3xl border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              <AddStudentForm
                onRefresh={() => {
                  fetchStudents();
                  setShowForm(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Card Grid Section */}
        {loading ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-blue-600" size={40} />
            <p className="text-zinc-500 animate-pulse">Memuat data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredStudents.length === 0 && (
              <div className="col-span-full py-20 text-center animate-in fade-in zoom-in duration-500">
                <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 mb-4">
                  <User size={40} className="text-zinc-400" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Tidak ada hasil
                </h3>
                <p className="text-zinc-500">
                  Teman dengan nama atau NIM "{searchQuery}" tidak ditemukan.
                </p>
              </div>
            )}

            {filteredStudents.map((s) => (
              <div
                key={s.id}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                {/* Tombol Hapus hanya muncul jika Admin */}
                {isAdmin && (
                  <button
                    onClick={() => deleteStudent(s.id, s.image_url)}
                    className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-red-500/90 text-white opacity-0 transition-all hover:bg-red-600 group-hover:opacity-100 shadow-lg active:scale-90"
                    title="Hapus Data"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <div className="relative h-56 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                  {s.image_url ? (
                    <img
                      src={s.image_url}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      alt={s.name}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-blue-50 dark:bg-blue-950/30">
                      <span className="text-5xl font-black text-blue-600 dark:text-blue-400">
                        {s.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/20 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>

                <div className="p-5">
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {s.name}
                  </h3>
                  <p className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                    {s.nim}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Section */}
        <footer className="mt-20 border-t border-zinc-200 pt-8 pb-12 dark:border-zinc-800">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                ClassDirectory
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-zinc-500">
                  © 2025 Dibuat oleh Yreaaa.
                </p>
                {/* Tombol Logout*/}
                {isAdmin && (
                  <button
                    onClick={logoutAdmin}
                    className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-red-500 hover:bg-red-50"
                  >
                    Logout Admin
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-5">
              <a
                href="https://github.com/SaipullIkhrom"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/saipulikhromm?igsh=eW9tNzZkNnkxZmM2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-500 hover:text-pink-600 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a
                href="https://wa.me/+6289604210396"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-500 hover:text-green-500 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72 0.94 3.674 1.436 5.66 1.437h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
