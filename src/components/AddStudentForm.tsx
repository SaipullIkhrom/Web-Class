"use client"
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { ImagePlus, User, Hash, CheckCircle2, X, Loader2 } from "lucide-react";

export default function AddStudentForm({ onRefresh }: { onRefresh: () => void }) {
  const [name, setName] = useState("");
  const [nim, setNim] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Fungsi untuk membuat preview gambar saat file dipilih
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Bersihkan memori saat komponen di-unmount atau file diganti
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = "";

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('student-photos')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('student-photos')
          .getPublicUrl(filePath);
        
        imageUrl = urlData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from('students')
        .insert([{ name, nim, image_url: imageUrl }]);

      if (insertError) throw insertError;

      // Reset Form
      setName("");
      setNim("");
      setFile(null);
      onRefresh();
      alert("🎉 Data berhasil ditambahkan!");
    } catch (error: any) {
      alert("Waduh, gagal: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleUpload} className="space-y-6 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900/80 backdrop-blur-sm">
      <div className="space-y-4">
        {/* Input Nama */}
        <div className="relative">
          <User className="absolute left-3 top-3.5 h-5 w-5 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Nama Lengkap" 
            value={name}
            onChange={(e) => setName(e.target.value)} 
            required
            className="w-full rounded-xl border border-zinc-200 pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800 transition-all text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Input NIM */}
        <div className="relative">
          <Hash className="absolute left-3 top-3.5 h-5 w-5 text-zinc-400" />
          <input 
            type="text" 
            placeholder="NIM" 
            value={nim}
            onChange={(e) => setNim(e.target.value)} 
            required
            className="w-full rounded-xl border border-zinc-200 pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-800 transition-all text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* Preview & Upload Foto */}
        <div className="flex flex-col items-center gap-4 py-2">
          {previewUrl ? (
            <div className="relative h-32 w-32 overflow-hidden rounded-2xl ring-4 ring-blue-500/10 shadow-lg group">
              <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
              <button 
                type="button" 
                onClick={() => setFile(null)}
                className="absolute right-1 top-1 rounded-full bg-red-500 p-1.5 text-white shadow-md hover:bg-red-600 transition-colors"
                title="Hapus Foto"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/50 hover:dark:bg-zinc-800 transition-all group">
              <ImagePlus className="h-8 w-8 text-zinc-400 group-hover:text-blue-500 transition-colors" />
              <span className="mt-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tambah Foto</span>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={uploading}
        className="group relative w-full overflow-hidden rounded-xl bg-blue-600 py-4 font-bold text-white transition-all hover:bg-blue-700 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="relative flex items-center justify-center gap-2">
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Memproses Data...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-5 w-5" />
              <span>Daftarkan Mahasiswa</span>
            </>
          )}
        </div>
      </button>
    </form>
  );
}