import React, { useState } from "react";
import { TagihanUkg, PengumpulanUkg } from "../types";
import { 
  FileCheck, 
  Trash2, 
  Eye, 
  ArrowLeft, 
  Plus, 
  ExternalLink, 
  Youtube, 
  CheckCircle2, 
  AlertCircle,
  FileText
} from "lucide-react";

interface AdminUkgProps {
  tagihanList: TagihanUkg[];
  pengumpulanList: PengumpulanUkg[];
  onAddTagihan: (namaTagihan: string, bulan: string) => void;
  onDeleteTagihan: (id: string) => void;
  onApprovePengumpulan: (id: string) => void;
}

export default function AdminUkg({
  tagihanList = [],
  pengumpulanList = [],
  onAddTagihan,
  onDeleteTagihan,
  onApprovePengumpulan,
}: AdminUkgProps) {
  const [selectedTagihan, setSelectedTagihan] = useState<TagihanUkg | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [namaTagihan, setNamaTagihan] = useState("Bukti Kinerja Guru");
  const [bulan, setBulan] = useState("");
  const [tagihanToDelete, setTagihanToDelete] = useState<string | null>(null);

  // Month options for Tagihan Creator
  const months = [
    "Januari 2026", "Februari 2026", "Maret 2026", "April 2026", 
    "Mei 2026", "Juni 2026", "Juli 2026", "Agustus 2026", 
    "September 2026", "Oktober 2026", "November 2026", "Desember 2026"
  ];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaTagihan.trim() || !bulan) return;
    onAddTagihan(namaTagihan.trim(), bulan);
    setIsAdding(false);
    // Reset values
    setNamaTagihan("Bukti Kinerja Guru");
    setBulan("");
  };

  // Submissions associated with the selected bill
  const selectedSubmissions = selectedTagihan 
    ? pengumpulanList.filter((p) => p.tagihanId === selectedTagihan.id) 
    : [];

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-600" />
            Manajemen Bukti Kinerja Guru (UKG)
          </h2>
          <p className="text-xs text-slate-500">
            Terbitkan tagihan laporan bulanan dan setujui bukti fisik kelengkapan mengajar guru.
          </p>
        </div>

        {!selectedTagihan && !isAdding && (
          <button
            id="admin-ukg-btn-tambah"
            onClick={() => {
              setIsAdding(true);
              const curMonthIndex = new Date().getMonth();
              setBulan(months[curMonthIndex]);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" /> Bikin Tagihan Baru
          </button>
        )}
      </div>

      {/* VIEW 1: DETAILED VIEW (LIHAT TAGIHAN) */}
      {selectedTagihan ? (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                id="admin-ukg-btn-back"
                onClick={() => setSelectedTagihan(null)}
                className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-705 cursor-pointer transition-colors"
                title="Kembali ke Daftar"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <span className="text-[10px] font-bold text-emerald-605 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 uppercase">
                  Bulan {selectedTagihan.bulan}
                </span>
                <h3 className="font-black text-slate-800 text-sm mt-0.5">{selectedTagihan.namaTagihan}</h3>
              </div>
            </div>

            <div className="text-xs text-slate-500">
              Diserahkan: <span className="font-extrabold text-slate-700">{selectedSubmissions.length} Guru</span>
            </div>
          </div>

          {/* TABLE OF SUBMISSIONS BY TEACHERS */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="border-b border-slate-100 p-4 bg-slate-50 text-xs font-black text-slate-700">
              Daftar Penyerahan Bukti Kinerja Guru
            </div>

            {selectedSubmissions.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-slate-350 mx-auto" />
                <p className="text-xs font-semibold text-slate-500">Belum ada guru yang menyerahkan bukti kinerja untuk tagihan ini.</p>
                <p className="text-[11px] text-slate-400">Guru akan melihat tagihan di dashboard mereka dan mengirim tautan dokumen pendukung.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-wider">
                      <th className="py-3 px-6">Nama Guru</th>
                      <th className="py-3 px-6">Tanggal Pengumpulan</th>
                      <th className="py-3 px-6">Dokumen Pembelajaran</th>
                      <th className="py-3 px-6">Video Pembelajaran</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {selectedSubmissions.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-6">
                          <span className="font-black text-slate-800 block text-xs">{p.namaGuru}</span>
                          <span className="text-[10px] text-slate-400">Pengiriman Bukti</span>
                        </td>
                        <td className="py-4 px-6 text-slate-600 font-medium">
                          {p.tanggalPengumpulan}
                        </td>
                        <td className="py-4 px-6">
                          <a
                            href={p.dokumenLink}
                            target="_blank"
                            referrerPolicy="no-referrer"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100 rounded-lg text-[11px] font-bold transition-all"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-600" />
                            <span>Buka G-Drive</span>
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        </td>
                        <td className="py-4 px-6">
                          {p.videoLink ? (
                            <a
                              href={p.videoLink}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 border border-red-100 rounded-lg text-[11px] font-bold transition-all"
                            >
                              <Youtube className="w-3.5 h-3.5 text-red-600" />
                              <span>Buka Youtube</span>
                              <ExternalLink className="w-3 h-3 opacity-60" />
                            </a>
                          ) : (
                            <span className="text-slate-400 font-medium italic text-[11px]">Tidak disertakan</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          {p.status === "Sudah Disetujui" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[10px] font-black uppercase">
                              <CheckCircle2 className="w-3 h-3" /> Setuju
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded text-[10px] font-black uppercase">
                              Status Pending
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right">
                          {p.status !== "Sudah Disetujui" ? (
                            <button
                              id={`admin-ukg-approve-${p.id}`}
                              onClick={() => onApprovePengumpulan(p.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg shadow-xs cursor-pointer transition-colors"
                            >
                              Setujui
                            </button>
                          ) : (
                            <span className="text-emerald-600 font-bold text-xs">✓ Approved</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : isAdding ? (
        /* CREATE TAGIHAN FORM VIEW */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm animate-in fade-in zoom-in-95 duration-150 max-w-xl">
          <div className="border-b border-slate-100 p-4 bg-slate-50 text-xs font-black text-slate-705 flex justify-between items-center">
            <span>Form Tagihan Bukti Kinerja Baru</span>
            <button
              id="admin-ukg-add-cancel"
              onClick={() => setIsAdding(false)}
              className="text-[10px] text-slate-400 hover:text-slate-650 cursor-pointer"
            >
              Batal
            </button>
          </div>

          <form onSubmit={handleCreate} className="p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700">Nama Tagihan</label>
              <input
                id="add-ukg-nama"
                type="text"
                value={namaTagihan}
                onChange={(e) => setNamaTagihan(e.target.value)}
                required
                placeholder="Misal: Bukti Kinerja Guru"
                className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-xl px-3 py-2 text-xs font-bold outline-emerald-600 focus:border-emerald-600 transition-all shadow-sm"
              />
              <p className="text-[10px] text-slate-400">Titel tagihan yang terpampang pada dashboard guru.</p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700">Guna Bulan</label>
              <select
                id="add-ukg-bulan"
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
                required
                className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-xl px-3 py-2 text-xs font-bold outline-emerald-600 focus:border-emerald-600 transition-all shadow-sm cursor-pointer"
              >
                <option value="">-- Pilih Bulan --</option>
                {months.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <p className="text-[10px] text-slate-400">Bukti kinerja disiapkan secara berkkala bergilir bulanan.</p>
            </div>

            <div className="flex gap-3 pt-3">
              <button
                type="button"
                id="admin-new-ukg-batal"
                onClick={() => setIsAdding(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-xl cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                id="admin-new-ukg-submit"
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl cursor-pointer transition-colors shadow-sm"
              >
                Terbitkan Tagihan Sekarang
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* MAIN LIST TABLE OF BILLS (TAGIHAN) */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="border-b border-slate-100 p-4 bg-slate-50 text-xs font-black text-slate-700">
            Daftar Tagihan Berjalan Aktif
          </div>

          {tagihanList.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <FileCheck className="w-10 h-10 text-slate-300 mx-auto" style={{ strokeWidth: 1.5 }} />
              <div>
                <p className="text-xs font-extrabold text-slate-700">Belum ada Tagihan Bukti Kinerja</p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
                  Silakan buat tagihan bulanan baru agar guru dapat mengumpulkan link portofolio (Modul Ajar, YouTube) mereka ke sistem ini.
                </p>
              </div>
              <button
                id="admin-ukg-btn-empty-add"
                onClick={() => {
                  setIsAdding(true);
                  const curMonthIndex = new Date().getMonth();
                  setBulan(months[curMonthIndex]);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm mx-auto flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" /> Bikin Tagihan Pertama
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-wider">
                    <th className="py-3 px-6">Nama Tagihan</th>
                    <th className="py-3 px-6">Bulan Laporan</th>
                    <th className="py-3 px-6">Jumlah Pengumpul</th>
                    <th className="py-3 px-6">Ditambahkan Pada</th>
                    <th className="py-3 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {tagihanList.map((t) => {
                    const submissionsCount = pengumpulanList.filter((p) => p.tagihanId === t.id).length;
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-6 font-black text-slate-800">
                          {t.namaTagihan}
                        </td>
                        <td className="py-4 px-6 font-bold text-slate-600">
                          {t.bulan}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-150 rounded text-[11px] font-bold">
                            {submissionsCount} Guru
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-400 font-medium text-[11px]">
                          {t.createdAt}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              id={`admin-ukg-view-${t.id}`}
                              onClick={() => setSelectedTagihan(t)}
                              className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 font-black uppercase rounded text-[10px] cursor-pointer inline-flex items-center gap-1 transition-colors"
                              title="Lihat Detail Pengumpulan"
                            >
                              <Eye className="w-3 h-3 text-emerald-600" /> Lihat Tagihan
                            </button>
                            <button
                              id={`admin-ukg-delete-${t.id}`}
                              onClick={() => setTagihanToDelete(t.id)}
                              className="p-1 px-1.5 bg-rose-50 hover:bg-rose-105 border border-rose-100 text-rose-700 rounded text-[10px] cursor-pointer inline-flex items-center transition-colors"
                              title="Hapus Tagihan"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CONFIRMATION TYPE DELETE MODAL */}
      {tagihanToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl animate-in face-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center animate-bounce">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">Hapus Tagihan UKG?</h4>
                <p className="text-xs text-slate-405 leading-relaxed">
                  Apakah Anda yakin ingin menghapus tagihan bukti kinerja ini? Seluruh data laporan pengumpulan guru yang terkait juga akan dihapus.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTagihanToDelete(null)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (tagihanToDelete) {
                      onDeleteTagihan(tagihanToDelete);
                    }
                    setTagihanToDelete(null);
                  }}
                  className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
