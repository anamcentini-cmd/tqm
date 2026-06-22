import React, { useState, useRef } from "react";
import { Siswa } from "../types";
import { UserPlus, FileSpreadsheet, Trash2, Check, AlertCircle, FileUp, DatabaseZap, Edit2, Download } from "lucide-react";

interface AdminStudentProps {
  siswaList: Siswa[];
  onAddSiswa: (siswa: Omit<Siswa, "id">) => void;
  onMassAddSiswa: (siswaArray: Siswa[]) => void;
  onDeleteSiswa: (id: string) => void;
  onEditSiswa: (siswa: Siswa) => void;
}

export default function AdminStudent({
  siswaList,
  onAddSiswa,
  onMassAddSiswa,
  onDeleteSiswa,
  onEditSiswa,
}: AdminStudentProps) {
  // Input individunya
  const generateRandomPassword = (): string => {
    return String(Math.floor(100000 + Math.random() * 900000));
  };

  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("Kelas 3");
  const [nisn, setNisn] = useState("");
  const [password, setPassword] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [editingStudent, setEditingStudent] = useState<Siswa | null>(null);
  
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Excel simulation
  const [excelPreview, setExcelPreview] = useState<Omit<Siswa, "id">[]>([]);
  const [isSpreadsheetUploaded, setIsSpreadsheetUploaded] = useState(false);

  const handleIndividualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!nama.trim()) return setErrorMsg("Nama siswa wajib diisi.");
    if (!nisn.trim()) return setErrorMsg("NISN siswa wajib diisi.");

    const finalNisn = nisn.trim();
    const finalPassword = password.trim() ? password.trim() : generateRandomPassword();

    if (editingStudent) {
      // Check duplicate NISN, excluding editing student
      if (siswaList.some((s) => s.nisn === finalNisn && s.id !== editingStudent.id)) {
        return setErrorMsg("NISN sudah terpakai oleh siswa lain.");
      }

      onEditSiswa({
        id: editingStudent.id,
        nama: nama.trim(),
        kelas,
        nisn: finalNisn,
        password: finalPassword,
      });

      setSuccessMsg(`Berhasil memperbarui data siswa: ${nama.trim()}!`);
      setEditingStudent(null);
    } else {
      // Check duplicate NISN
      if (siswaList.some((s) => s.nisn === finalNisn)) {
        return setErrorMsg("NISN sudah terpakai oleh siswa lain.");
      }

      onAddSiswa({
        nama: nama.trim(),
        kelas,
        nisn: finalNisn,
        password: finalPassword,
      });
      setSuccessMsg(`Berhasil mendaftarkan siswa baru: ${nama.trim()}!`);
    }

    setNama("");
    setKelas("Kelas 3");
    setNisn("");
    setPassword(generateRandomPassword());
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const startEditStudent = (student: Siswa) => {
    setEditingStudent(student);
    setNama(student.nama);
    setKelas(student.kelas);
    setNisn(student.nisn);
    setPassword(student.password || student.nisn || generateRandomPassword());
    setErrorMsg("");
    setSuccessMsg("");
  };

  const cancelEditStudent = () => {
    setEditingStudent(null);
    setNama("");
    setKelas("Kelas 3");
    setNisn("");
    setPassword(generateRandomPassword());
    setErrorMsg("");
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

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

        const parsedStudents: Omit<Siswa, "id">[] = [];
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          // Support semicolon delimiter (EU/ID Excel defaults) or standard comma delimiter
          const delimiter = line.includes(";") ? ";" : ",";
          const columns = line.split(delimiter).map(col => col.replace(/^["']|["']$/g, "").trim());

          if (columns.length >= 3) {
            const [namaSiswa, kelasSiswa, nisnSiswa] = columns;
            if (namaSiswa && kelasSiswa && nisnSiswa) {
              parsedStudents.push({
                nama: namaSiswa,
                kelas: kelasSiswa,
                nisn: nisnSiswa,
              });
            }
          }
        }

        if (parsedStudents.length === 0) {
          setErrorMsg("Format kolom tidak cocok. Sediakan minimal 3 kolom (Nama Siswa;Kelas;NISN).");
          return;
        }

        setExcelPreview(parsedStudents);
        setIsSpreadsheetUploaded(true);
        setErrorMsg("");
        setSuccessMsg(`Alhamdulillah! Berhasil memuat ${parsedStudents.length} calon siswa dari berkas lokal.`);
      } catch (err: any) {
        setErrorMsg("Terjadi kesalahan saat mengurai berkas: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // reset source
  };

  const handleDownloadTemplate = () => {
    // Standard template headers for importing student data
    const headers = ["Nama Siswa", "Kelas", "NISN"];
    const rows = [
      ["Habiburrahman El-Shirazy", "Kelas 3", "234567"],
      ["Siti Masitoh", "Kelas 3", "345678"],
      ["Umar Mukhtar Al-Faruq", "Kelas 4", "456789"],
      ["Utsman bin Affan", "Kelas 3", "987654"],
      ["Aisyah Zahra Khairunnisa", "Kelas 4", "876543"],
    ];

    // Building CSV content using semicolon delimiter which is standard for Excel in ID/EU locales,
    // prepending a UTF-8 BOM so Excel opens it with perfect encoding.
    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map(e => e.join(";"))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "template_import_siswa_mis_al_jihad.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCommitExcelImport = () => {
    if (excelPreview.length === 0) return;

    // Map to student list with unique ids
    const imported: Siswa[] = excelPreview.map((item, idx) => ({
      id: `imported-${Date.now()}-${idx}-${Math.random().toString(36).substring(7)}`,
      nama: item.nama,
      kelas: item.kelas,
      nisn: item.nisn,
      password: generateRandomPassword(),
    }));

    onMassAddSiswa(imported);
    setExcelPreview([]);
    setIsSpreadsheetUploaded(false);
    setSuccessMsg(`Alhamdulillah! Masal Impor excel sukses mengimpor ${imported.length} siswa baru sekaligus.`);
    setTimeout(() => setSuccessMsg(""), 5000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-slate-800">
      {/* Input Methods Section (Left) */}
      <div className="lg:col-span-6 space-y-6">
        {/* MANUAL CREATOR */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className={`${editingStudent ? "bg-amber-950 border-amber-900" : "bg-emerald-950 border-emerald-900"} p-5 text-white border-b transition-colors duration-300`}>
            <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
              {editingStudent ? (
                <>
                  <span>✏️</span> Edit Data Siswa: {editingStudent.nama}
                </>
              ) : (
                <>
                  <span>👤</span> Input Data Siswa Per Individu
                </>
              )}
            </h3>
            <p className="text-[11px] text-emerald-300">
              {editingStudent ? "Lakukan pembaharuan atau koreksi parameter kesiswaan aktif." : "Daftarkan peserta didik madrasah untuk mengikuti evaluasi."}
            </p>
          </div>

          <div className="p-6">
            {errorMsg && (
              <div className="p-3 mb-4 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <p className="font-semibold">{errorMsg}</p>
              </div>
            )}
            {successMsg && (
              <div className="p-3 mb-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <p className="font-semibold">{successMsg}</p>
              </div>
            )}

            <form onSubmit={handleIndividualSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">NAMA LENGKAP SISWA</label>
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Al-Ghazali"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">NISN (NOMOR INDUK)</label>
                  <input
                    type="text"
                    placeholder="Contoh: 123456"
                    value={nisn}
                    onChange={(e) => setNisn(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">KELAS</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none bg-white font-medium focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Kelas 1">Kelas 1</option>
                    <option value="Kelas 2">Kelas 2</option>
                    <option value="Kelas 3">Kelas 3</option>
                    <option value="Kelas 4">Kelas 4</option>
                    <option value="Kelas 5">Kelas 5</option>
                    <option value="Kelas 6">Kelas 6</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  PASSWORD LOGIN SISWA (DIHASILKAN OTOMATIS)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    placeholder="Membuat password..."
                    value={password}
                    className="flex-1 bg-slate-100/80 border border-slate-200 text-slate-600 font-bold tracking-wider text-center text-xs px-3 py-2 rounded-lg cursor-not-allowed font-mono outline-none"
                    title="Password ini dibuat otomatis demi keamanan peserta didik"
                  />
                  <button
                    type="button"
                    onClick={() => setPassword(generateRandomPassword())}
                    className="px-3 py-2 border border-slate-300 bg-slate-50 text-slate-700 text-[11px] font-bold rounded-lg cursor-pointer hover:bg-slate-100 hover:border-slate-400 select-none flex items-center gap-1 transition-all"
                  >
                    🎲 Acak Baru
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 mt-1 italic leading-tight">
                  Password di atas dirancang otomatis oleh aplikasi untuk login siswa. Anda dapat menekan tombol "Acak Baru" jika ingin mendapatkan kombinasi angka acak alternatif sebelum menyimpan.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className={`flex-1 py-2.5 font-bold text-xs uppercase text-white rounded-lg cursor-pointer flex items-center justify-center gap-2 transition-colors ${
                    editingStudent ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-750"
                  }`}
                >
                  {editingStudent ? (
                    <>
                      <Edit2 className="w-4 h-4" /> Simpan Perubahan
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" /> Daftarkan Siswa
                    </>
                  )}
                </button>

                {editingStudent && (
                  <button
                    type="button"
                    onClick={cancelEditStudent}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 font-bold text-xs uppercase text-slate-600 rounded-lg cursor-pointer transition-colors"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* MASS IMPORT EXCEL */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-900 p-5 text-white border-b border-slate-800">
            <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
              <span>📊</span> Metode Import Berkas Excel Massal
            </h3>
            <p className="text-[11px] text-slate-400">Unggah file template massal guna mempercepat sinkronisasi kesiswaan.</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Download Template Section */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 bg-emerald-50/40 border border-emerald-100 rounded-xl gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Dapatkan Format Pengisian</h4>
                  <p className="text-[10px] text-slate-500">Unduh berkas template Excel/CSV resmi untuk diisi.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs uppercase tracking-wide rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer select-none"
              >
                <Download className="w-4 h-4" /> Unduh Template CSV
              </button>
            </div>

            {!isSpreadsheetUploaded ? (
              <div
                onClick={handleTriggerUpload}
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-emerald-500 hover:bg-emerald-50/20 transition-all cursor-pointer select-none relative"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".csv, .txt"
                  className="hidden"
                />
                <FileUp className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Tarik berkas CSV di sini, atau Klik untuk Mengunggah</p>
                <p className="text-[10px] text-slate-400 mt-1">Gunakan template resmi sekolah dalam format .csv atau .txt</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-600">TEMPLATE SPREADSHEET DETEKSI SISWA</span>
                  <button
                    onClick={() => setExcelPreview([])}
                    className="text-[10px] font-semibold text-rose-600 hover:underline"
                  >
                    Batal Impor
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left font-mono text-[10px] border-collapse">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="p-2 border-b">Nama Siswa</th>
                        <th className="p-2 border-b">Kelas</th>
                        <th className="p-2 border-b">NISN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {excelPreview.map((item, idx) => (
                        <tr key={idx} className="border-b">
                          <td className="p-2 font-bold text-slate-700">{item.nama}</td>
                          <td className="p-2">{item.kelas}</td>
                          <td className="p-2">{item.nisn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  onClick={handleCommitExcelImport}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase rounded-lg flex items-center justify-center gap-2"
                >
                  <DatabaseZap className="w-4 h-4" /> Masukkan {excelPreview.length} Siswa ke Database
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Student List Section (Right) */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="bg-slate-50 p-5 border-b border-slate-200">
          <h3 className="font-bold text-slate-700 flex items-center gap-2 text-sm uppercase tracking-wider">
            <span>📋</span> Hub Database Siswa Terdaftar ({siswaList.length} Siswa)
          </h3>
          <p className="text-[11px] text-slate-400">Seluruh siswa aktif Madrasah Ibtidaiyah yang dapat diuji.</p>
        </div>

        <div className="flex-1 p-6 overflow-y-auto max-h-[500px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="pb-3">Siswa (Nama & Kelas)</th>
                <th className="pb-3">NISN</th>
                <th className="pb-3">Password</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {siswaList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                    Belum ada siswa terdaftar. Tambahkan manual atau impor spreadsheet.
                  </td>
                </tr>
              ) : (
                siswaList.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 font-bold text-slate-800">
                      <div className="flex flex-col">
                        <span>{student.nama}</span>
                        <span className="text-[10px] text-slate-400">{student.kelas}</span>
                      </div>
                    </td>
                    <td className="py-3 font-mono font-medium text-slate-600">{student.nisn}</td>
                    <td className="py-3 font-mono font-semibold text-slate-500">{student.password || student.nisn}</td>
                    <td className="py-3 text-right">
                      {deletingId === student.id ? (
                        <div className="flex items-center justify-end gap-1.5 animate-in fade-in zoom-in-95 duration-200">
                          <span className="text-[10px] font-bold text-rose-600 mr-1">Hapus?</span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteSiswa(student.id);
                              setDeletingId(null);
                            }}
                            className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-[9px] uppercase rounded cursor-pointer transition-colors"
                          >
                            Ya
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingId(null)}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold text-[9px] uppercase rounded cursor-pointer transition-colors"
                          >
                            Tidak
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => startEditStudent(student)}
                            className={`p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50/50 cursor-pointer transition-colors ${
                              editingStudent?.id === student.id ? "text-amber-600 bg-amber-50" : ""
                            }`}
                            title="Edit Data Siswa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeletingId(student.id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-md hover:bg-rose-50/50 cursor-pointer"
                            title="Hapus Siswa"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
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
