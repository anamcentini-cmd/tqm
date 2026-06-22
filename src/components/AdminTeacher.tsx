import React, { useState, useRef } from "react";
import { Guru } from "../types";
import { UserPlus, FileSpreadsheet, Trash2, Check, AlertCircle, FileUp, Edit2, Download, Search, Copy, Key } from "lucide-react";

interface AdminTeacherProps {
  guruList: Guru[];
  onAddGuru: (guru: Omit<Guru, "id">) => void;
  onMassAddGuru: (guruArray: Guru[]) => void;
  onDeleteGuru: (id: string) => void;
  onEditGuru: (guru: Guru) => void;
}

export default function AdminTeacher({
  guruList,
  onAddGuru,
  onMassAddGuru,
  onDeleteGuru,
  onEditGuru,
}: AdminTeacherProps) {
  const generateRandomPassword = (): string => {
    return String(Math.floor(100000 + Math.random() * 900000));
  };

  const handleCopyPassword = (id: string, pwd: string) => {
    navigator.clipboard.writeText(pwd || "");
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const [nama, setNama] = useState("");
  const [nip, setNip] = useState("");
  const [mapelInduk, setMapelInduk] = useState("Guru Kelas 1");
  const [password, setPassword] = useState(() => generateRandomPassword());
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Refs for focusing and scrolling
  const formContainerRef = useRef<HTMLDivElement>(null);
  const namaInputRef = useRef<HTMLInputElement>(null);

  // CSV States
  const [csvPreview, setCsvPreview] = useState<Omit<Guru, "id">[]>([]);
  const [isCsvUploaded, setIsCsvUploaded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleIndividualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!nama.trim()) return setErrorMsg("Nama guru wajib diisi.");
    if (!nip.trim()) return setErrorMsg("NIP/NUPTK wajib diisi.");

    const finalNip = nip.trim();
    const finalPassword = password.trim() ? password.trim() : generateRandomPassword();

    if (editingGuru) {
      if (guruList.some((g) => g.nip === finalNip && g.id !== editingGuru.id)) {
        return setErrorMsg("NIP/NUPTK sudah terpakai oleh guru lain.");
      }

      onEditGuru({
        id: editingGuru.id,
        nama: nama.trim(),
        nip: finalNip,
        mapelInduk: mapelInduk.trim(),
        password: finalPassword,
      });

      setSuccessMsg(`Berhasil memperbarui data guru: ${nama.trim()}!`);
      setEditingGuru(null);
    } else {
      if (guruList.some((g) => g.nip === finalNip)) {
        return setErrorMsg("NIP/NUPTK sudah terpakai oleh guru lain.");
      }

      onAddGuru({
        nama: nama.trim(),
        nip: finalNip,
        mapelInduk: mapelInduk.trim(),
        password: finalPassword,
      });
      setSuccessMsg(`Berhasil mendaftarkan guru baru: ${nama.trim()}!`);
    }

    setNama("");
    setNip("");
    setMapelInduk("Guru Kelas 1");
    setPassword(generateRandomPassword());
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const startEditGuru = (guru: Guru) => {
    setEditingGuru(guru);
    setNama(guru.nama);
    setNip(guru.nip);
    
    // Normalize mapelInduk for dropdown compatibility
    const validDropdownOptions = [
      "Guru Kelas 1",
      "Guru Kelas 2",
      "Guru Kelas 3",
      "Guru Kelas 4",
      "Guru Kelas 5",
      "Guru Kelas 6",
      "Guru Mapel",
    ];
    let selectedTugas = guru.mapelInduk;
    if (!validDropdownOptions.includes(selectedTugas)) {
      const lower = selectedTugas.toLowerCase();
      if (lower.includes("kelas 1") || lower.includes("kls 1") || lower.includes("kelas i") || lower.endsWith("1") || lower.endsWith("i")) {
        selectedTugas = "Guru Kelas 1";
      } else if (lower.includes("kelas 2") || lower.includes("kls 2") || lower.includes("kelas ii") || lower.endsWith("2") || lower.endsWith("ii")) {
        selectedTugas = "Guru Kelas 2";
      } else if (lower.includes("kelas 3") || lower.includes("kls 3") || lower.includes("kelas iii") || lower.endsWith("3") || lower.endsWith("iii")) {
        selectedTugas = "Guru Kelas 3";
      } else if (lower.includes("kelas 4") || lower.includes("kls 4") || lower.includes("kelas iv") || lower.endsWith("4") || lower.endsWith("iv")) {
        selectedTugas = "Guru Kelas 4";
      } else if (lower.includes("kelas 5") || lower.includes("kls 5") || lower.includes("kelas v") || lower.endsWith("5") || lower.endsWith("v")) {
        selectedTugas = "Guru Kelas 5";
      } else if (lower.includes("kelas 6") || lower.includes("kls 6") || lower.includes("kelas vi") || lower.endsWith("6") || lower.endsWith("vi")) {
        selectedTugas = "Guru Kelas 6";
      } else {
        selectedTugas = "Guru Mapel";
      }
    }
    
    setMapelInduk(selectedTugas);
    setPassword(guru.password || generateRandomPassword());
    setErrorMsg("");
    setSuccessMsg("");

    // Scroll to form and focus name input fields for premium User Experience
    setTimeout(() => {
      formContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      namaInputRef.current?.focus();
    }, 120);
  };

  const cancelEditGuru = () => {
    setEditingGuru(null);
    setNama("");
    setNip("");
    setMapelInduk("Guru Kelas 1");
    setPassword(generateRandomPassword());
    setErrorMsg("");
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) {
          setErrorMsg("Gagal membaca berkas atau berkas kosong.");
          return;
        }

        const lines = text.split(/\r?\n/);
        if (lines.length <= 1) {
          setErrorMsg("Berkas tidak memiliki data yang valid atau baris kosong.");
          return;
        }

        const parsedTeachers: Omit<Guru, "id">[] = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          // Support semicolon delimiter (EU/ID Excel defaults) or standard comma delimiter
          const delimiter = line.includes(";") ? ";" : ",";
          const columns = line.split(delimiter).map(col => col.replace(/^["']|["']$/g, "").trim());

          if (columns.length >= 3) {
            const [namaGuru, nipGuru, mapelG] = columns;
            if (namaGuru && nipGuru && mapelG) {
              const lowerTask = mapelG.toLowerCase();
              let normalizedTugas = "Guru Mapel";
              if (lowerTask.includes("kelas 1") || lowerTask.includes("kls 1") || lowerTask.includes("kelas i") || lowerTask.endsWith(" 1") || lowerTask.endsWith(" i")) {
                normalizedTugas = "Guru Kelas 1";
              } else if (lowerTask.includes("kelas 2") || lowerTask.includes("kls 2") || lowerTask.includes("kelas ii") || lowerTask.endsWith(" 2") || lowerTask.endsWith(" ii")) {
                normalizedTugas = "Guru Kelas 2";
              } else if (lowerTask.includes("kelas 3") || lowerTask.includes("kls 3") || lowerTask.includes("kelas iii") || lowerTask.endsWith(" 3") || lowerTask.endsWith(" iii")) {
                normalizedTugas = "Guru Kelas 3";
              } else if (lowerTask.includes("kelas 4") || lowerTask.includes("kls 4") || lowerTask.includes("kelas iv") || lowerTask.endsWith(" 4") || lowerTask.endsWith(" iv")) {
                normalizedTugas = "Guru Kelas 4";
              } else if (lowerTask.includes("kelas 5") || lowerTask.includes("kls 5") || lowerTask.includes("kelas v") || lowerTask.endsWith(" 5") || lowerTask.endsWith(" v")) {
                normalizedTugas = "Guru Kelas 5";
              } else if (lowerTask.includes("kelas 6") || lowerTask.includes("kls 6") || lowerTask.includes("kelas vi") || lowerTask.endsWith(" 6") || lowerTask.endsWith(" vi")) {
                normalizedTugas = "Guru Kelas 6";
              } else if (lowerTask.includes("kelas") || lowerTask.includes("kls") || lowerTask.includes("guru kelas")) {
                normalizedTugas = "Guru Kelas 1";
              }
              parsedTeachers.push({
                nama: namaGuru,
                nip: nipGuru,
                mapelInduk: normalizedTugas,
              });
            }
          }
        }

        if (parsedTeachers.length === 0) {
          setErrorMsg("Format kolom tidak cocok. Sediakan minimal 3 kolom dengan format (Nama Guru;NIP;Tugas Pokok).");
          return;
        }

        setCsvPreview(parsedTeachers);
        setIsCsvUploaded(true);
        setErrorMsg("");
        setSuccessMsg(`Alhamdulillah! Berhasil memuat ${parsedTeachers.length} calon guru dari berkas.`);
      } catch (err: any) {
        setErrorMsg("Terjadi kesalahan saat mengurai berkas: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // Reset file selection
  };

  const downloadCsvTemplate = () => {
    const headers = "Nama Guru;NIP / Kode Guru;Tugas Pokok\n";
    const rows = [
      "Ustadz Abdul Somad, M.A;1977051801;Guru Mapel",
      "Siti Aminah, S.Pd;1988102402;Guru Kelas 3",
      "Akhmad Fauzi, M.Sc;1992031503;Guru Mapel",
      "Ustadzah Khadijah;1982051204;Guru Kelas 4",
    ].join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Template_Database_Guru.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const commitMassUpload = () => {
    const toInsert: Guru[] = csvPreview.map((item, index) => ({
      ...item,
      id: `guru-imp-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 5)}`,
      password: generateRandomPassword(),
    }));

    onMassAddGuru(toInsert);
    setSuccessMsg(`Alhamdulillah! Berhasil mengimpor ${toInsert.length} guru baru ke sistem.`);
    setCsvPreview([]);
    setIsCsvUploaded(false);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  const clearCsvPreview = () => {
    setCsvPreview([]);
    setIsCsvUploaded(false);
    setErrorMsg("");
  };

  // Searching
  const filteredGuru = guruList.filter((g) => {
    const term = searchTerm.toLowerCase();
    return (
      g.nama.toLowerCase().includes(term) ||
      g.nip.toLowerCase().includes(term) ||
      g.mapelInduk.toLowerCase().includes(term)
    );
  });

  return (
    <div id="admin-teacher-panel" className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 id="teacher-database-title" className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <span className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <UserPlus className="w-5 h-5" />
            </span>
            Manajemen Database Guru
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Urus data pengajar madrasah, input data manual atau integrasi massal via berkas Excel/CSV.
          </p>
        </div>

        <button
          onClick={downloadCsvTemplate}
          className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer select-none"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          Unduh Template Unggulan (.csv)
        </button>
      </div>

      {successMsg && (
        <div id="teacher-success-banner" className="p-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 flex items-start gap-2.5 animate-in fade-in duration-300">
          <Check className="w-5 h-5 text-emerald-650 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-xs">{successMsg}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div id="teacher-error-banner" className="p-4 bg-rose-50 text-rose-800 rounded-xl border border-rose-100 flex items-start gap-2.5 animate-in fade-in duration-300">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-xs">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Inputs Layout: Left panel manual, Right panel template upload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MANUAL FORM COLUMN */}
        <div 
          ref={formContainerRef}
          className={`lg:col-span-5 bg-white border rounded-2xl p-5 shadow-sm space-y-4 transition-all duration-300 ${
            editingGuru 
              ? "border-amber-500 ring-4 ring-amber-50 bg-amber-50/10" 
              : "border-slate-150"
          }`}
        >
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              {editingGuru ? "📝 Edit Informasi Guru" : "➕ Formulir Guru Baru"}
            </h3>
            {editingGuru && (
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full animate-bounce">
                Mode Ubah Aktif
              </span>
            )}
          </div>

          <form onSubmit={handleIndividualSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Nama Lengkap Guru</label>
              <input
                ref={namaInputRef}
                type="text"
                placeholder="misal: Siti Aminah, S.Pd"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 rounded-xl outline-none transition-all font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">NIP / Kode Guru</label>
                <input
                  type="text"
                  placeholder="misal: 198810232"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 rounded-xl outline-none transition-all font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">Tugas Pokok</label>
                <select
                  value={mapelInduk}
                  onChange={(e) => setMapelInduk(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 rounded-xl outline-none transition-all font-semibold cursor-pointer"
                >
                  <option value="Guru Kelas 1">Guru Kelas 1</option>
                  <option value="Guru Kelas 2">Guru Kelas 2</option>
                  <option value="Guru Kelas 3">Guru Kelas 3</option>
                  <option value="Guru Kelas 4">Guru Kelas 4</option>
                  <option value="Guru Kelas 5">Guru Kelas 5</option>
                  <option value="Guru Kelas 6">Guru Kelas 6</option>
                  <option value="Guru Mapel">Guru Mapel</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Kata Sandi Masuk (Bisa Diacak)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Password akses masuk"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 rounded-xl outline-none transition-all font-mono font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setPassword(generateRandomPassword())}
                  className="px-3 text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-all shrink-0 cursor-pointer"
                >
                  Acak
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow active:scale-98 cursor-pointer"
              >
                {editingGuru ? "Simpan Perubahan" : "Simpan Guru"}
              </button>
              {editingGuru && (
                <button
                  type="button"
                  onClick={cancelEditGuru}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-705 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* MASS UPLOAD COLUMN */}
        <div className="lg:col-span-7 bg-white border border-slate-150 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-3 block">
              🚀 Integrasi Database Guru Massal
            </h3>

            {!isCsvUploaded ? (
              <div
                onClick={handleTriggerUpload}
                className="border-2 border-dashed border-slate-350 border-slate-200 rounded-2xl p-8 text-center hover:border-emerald-500 hover:bg-emerald-50/20 transition-all cursor-pointer select-none relative"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".csv, .txt"
                  className="hidden"
                />
                <FileUp className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-extrabold text-slate-700">
                  Tarik berkas CSV guru Anda di sini, atau Klik untuk Mengunggah
                </p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                  Gunakan format CSV terpisah titik koma (;) atau koma (,) agar sistem dapat mengurus sandi masuk setiap guru terpilih secara otomatis.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-150">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-xs font-extrabold text-slate-755 text-slate-800">
                        Pratinjau Data Impor Guru
                      </p>
                      <p className="text-[10px] text-slate-550 text-slate-500">
                        Terdapat {csvPreview.length} data guru yang siap dimasukkan.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={clearCsvPreview}
                    className="p-1.5 hover:bg-rose-50 rounded-lg text-rose-500 transition-all cursor-pointer"
                    title="Batalkan unggahan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview list */}
                <div className="max-h-[140px] overflow-y-auto border border-slate-100 rounded-xl divide-y divide-slate-100">
                  {csvPreview.map((item, idx) => (
                    <div key={idx} className="p-2.5 px-3 flex justify-between items-center text-xs bg-white">
                      <div>
                        <p className="font-bold text-slate-805 text-slate-850">{item.nama}</p>
                        <p className="text-[9px] text-slate-400 font-semibold">Tugas: {item.mapelInduk}</p>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500 bg-slate-55 bg-slate-100 px-2 py-0.5 rounded font-bold">
                        NIP: {item.nip}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={commitMassUpload}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Masukkan Semua Guru Sekarang
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4 text-[10px] text-slate-450 leading-relaxed max-w-md">
            💡 <strong>Sistem Otomasi Sandi:</strong> Semua list guru baru yang diimpor akan mendapatkan acakan nomor password sebanyak 6 karakter unik untuk mengamankan data aslinya.
          </div>
        </div>

      </div>

      {/* FILTER & DATABASE LIST */}
      <div className="bg-white border border-slate-150 rounded-2xl shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-bold text-sm text-slate-850">
              Daftar Aktif Pengajar ({filteredGuru.length} Utama)
            </h3>
            <p className="text-[11px] text-slate-400">Total guru saat ini: {guruList.length} orang</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari guru, NIP atau mapel..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs p-2.5 pl-9 bg-slate-50 focus:bg-white border border-slate-200 outline-none rounded-xl transition-all font-semibold"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-500">
                <th className="py-3 px-4">Nama Lengkap</th>
                <th className="py-3 px-4">NIP / Kode</th>
                <th className="py-3 px-4">Tugas Pokok</th>
                <th className="py-3 px-4">Kata Sandi</th>
                <th className="py-3 px-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredGuru.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-xs font-semibold text-slate-400">
                    Belum ada data guru yang cocok.
                  </td>
                </tr>
              ) : (
                filteredGuru.map((g) => (
                  <tr key={g.id} className="text-xs hover:bg-slate-50/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-800">{g.nama}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">{g.nip}</td>
                    <td className="py-3 px-4 font-semibold text-slate-600">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        g.mapelInduk.startsWith("Guru Kelas") 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100/40" 
                          : "bg-indigo-50 text-indigo-700 border border-indigo-100/40"
                      }`}>
                        {g.mapelInduk}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-750 bg-slate-100/80 px-2 py-1 rounded border border-slate-200/50 font-bold text-[11px]">
                          {g.password || "-"}
                        </span>
                        {g.password && (
                          <button
                            type="button"
                            onClick={() => handleCopyPassword(g.id, g.password)}
                            className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all cursor-pointer flex items-center justify-center shrink-0"
                            title="Salin Kata Sandi"
                          >
                            {copiedId === g.id ? (
                              <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-150 animate-pulse">
                                Disalin
                              </span>
                            ) : (
                              <Copy className="w-3" style={{ height: "12px" }} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {deletingId === g.id ? (
                          <div className="flex items-center gap-1.5 animate-in fade-in duration-205">
                            <span className="text-[10px] text-rose-600 font-extrabold animate-pulse">Yakin?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteGuru(g.id);
                                setSuccessMsg(`Alhamdulillah! Berhasil menghapus data guru: ${g.nama}`);
                                setDeletingId(null);
                                setTimeout(() => setSuccessMsg(""), 4000);
                              }}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md font-extrabold text-[10px] cursor-pointer transition-all"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md font-bold text-[10px] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEditGuru(g)}
                              className="p-1 px-1.5 text-slate-550 hover:text-amber-700 bg-slate-50 hover:bg-amber-50 rounded-md transition-all flex items-center gap-1 font-bold text-[10px] border border-slate-150 border-slate-200/50 cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(g.id)}
                              className="p-1 px-1.5 text-slate-550 hover:text-rose-700 bg-slate-50 hover:bg-rose-50 rounded-md transition-all flex items-center gap-1 font-bold text-[10px] border border-slate-150 border-slate-200/50 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
