import React, { useState } from "react";
import { InstrumentConfig, InstrumentItem } from "../types";
import { 
  ClipboardList, 
  Plus, 
  Trash2, 
  Sparkles, 
  Upload, 
  FileText, 
  Check, 
  AlertCircle, 
  Edit3, 
  Sliders, 
  FileDown,
  Info 
} from "lucide-react";

interface AdminInstrumentProps {
  instrumentList: InstrumentConfig[];
  setInstrumentList: React.Dispatch<React.SetStateAction<InstrumentConfig[]>>;
}

export default function AdminInstrument({
  instrumentList,
  setInstrumentList
}: AdminInstrumentProps) {
  // Navigation inside panel: "LIST" or "CREATE" or "VIEW" or "EDIT"
  const [activePanel, setActivePanel] = useState<"LIST" | "CREATE" | "VIEW" | "EDIT">("LIST");
  const [selectedInstId, setSelectedInstId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingInstId, setEditingInstId] = useState<string | null>(null);

  // Form states for creating a new instrument
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [type, setType] = useState<"LIKERT" | "ESAI" | "RATING">("LIKERT");
  const [items, setItems] = useState<InstrumentItem[]>([]);

  const handleStartEdit = (inst: InstrumentConfig) => {
    setEditingInstId(inst.id);
    setJudul(inst.judul);
    setDeskripsi(inst.deskripsi);
    setType(inst.type);
    setItems(inst.items);
    setManualItemText("");
    setAiTopic("");
    setAiCount(5);
    setAiError("");
    setAiSuccess("");
    setUploadError("");
    setUploadSuccess("");
    setActivePanel("EDIT");
  };

  const handleUpdateInstrument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInstId) return;

    if (!judul.trim()) {
      alert("Judul instrumen wajib diisi!");
      return;
    }
    if (items.length === 0) {
      alert("Butir instrumen minimal harus berjumlah 1 butir!");
      return;
    }

    setInstrumentList((prev) =>
      prev.map((inst) => {
        if (inst.id === editingInstId) {
          return {
            ...inst,
            judul: judul.trim(),
            deskripsi: deskripsi.trim() || "Tidak ada deskripsi.",
            type: type,
            items: items
          };
        }
        return inst;
      })
    );

    handleResetForm();
    setEditingInstId(null);
    setActivePanel("LIST");
    setStatusMsg("Berhasil mengedit & memperbarui instrumen refleksi!");
    setTimeout(() => setStatusMsg(""), 3000);
  };
  
  // Single manual item insertion
  const [manualItemText, setManualItemText] = useState("");

  // AI Generation states
  const [aiTopic, setAiTopic] = useState("");
  const [aiCount, setAiCount] = useState(5);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuccess, setAiSuccess] = useState("");

  // File upload states
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");

  // Alert/Status
  const [statusMsg, setStatusMsg] = useState("");

  // Reset formulation form
  const handleResetForm = () => {
    setJudul("");
    setDeskripsi("");
    setType("LIKERT");
    setItems([]);
    setManualItemText("");
    setAiTopic("");
    setAiCount(5);
    setAiError("");
    setAiSuccess("");
    setUploadError("");
    setUploadSuccess("");
  };

  // Add a manual statement/prompt
  const handleAddManualItem = () => {
    if (!manualItemText.trim()) return;
    const newItem: InstrumentItem = {
      id: "item_man_" + Math.random().toString(36).substring(2, 6),
      text: manualItemText.trim()
    };
    setItems((prev) => [...prev, newItem]);
    setManualItemText("");
  };

  // Remove an item from draft
  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  // Set active instrument (Toggle)
  const handleSetActive = (id: string) => {
    setInstrumentList((prev) =>
      prev.map((inst) => {
        if (inst.id === id) {
          return { ...inst, isActive: !inst.isActive };
        }
        return inst;
      })
    );
    setStatusMsg("Berhasil memperbarui status keaktifan instrumen!");
    setTimeout(() => setStatusMsg(""), 3000);
  };

  // Delete an instrument completely
  const handleDeleteInstrument = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus instrumen refleksi ini secara permanen?")) {
      setInstrumentList((prev) => prev.filter((inst) => inst.id !== id));
      setStatusMsg("Instrumen berhasil dihapus!");
      setTimeout(() => setStatusMsg(""), 3000);
    }
  };

  // Generate Items using Gemini AI
  const handleGenerateAI = async () => {
    setIsAiLoading(true);
    setAiError("");
    setAiSuccess("");
    try {
      const response = await fetch("/api/gemini/generate-instrument", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: type,
          topik: aiTopic,
          jumlah: aiCount
        })
      });

      const data = await response.json();
      if (data.success && data.items) {
        setItems((prev) => [...prev, ...data.items]);
        setAiSuccess(`Berhasil men-generate ${data.items.length} draf butir instrumen menggunakan AI Kognitif Gemini!`);
      } else {
        throw new Error(data.error || "Gagal memperoleh data dari modul kecerdasan buatan.");
      }
    } catch (err: any) {
      let errMsg = err.message || "Gagal terhubung dengan server pengolah instrumen.";
      if (errMsg.includes("Unexpected token") || errMsg.includes("is not valid JSON") || errMsg.includes("JSON.parse") || errMsg.includes("Unexpected end of JSON")) {
        errMsg = "Fitur AI Instrumen tidak dapat dijalankan karena aplikasi saat ini di-deploy di GitHub Pages atau platform statis sejenis. Platform ini hanya mendukung file statis (HTML/JS/CSS) dan tidak bisa menjalankan backend server Node.js/Express (server.ts) yang mengelola AI Gemini dan database permanen. Solusi: Harap gunakan tombol 'Deploy' atau 'Share' langsung di Google AI Studio Build untuk menjalankan aplikasi dengan server backend utuh.";
      }
      setAiError(errMsg);
    } finally {
      setIsAiLoading(false);
    }
  };

  // File Upload Handlers (Template Parsing)
  const handleFileUpload = (file: File) => {
    setUploadError("");
    setUploadSuccess("");
    
    if (!file.name.endsWith(".txt") && !file.name.endsWith(".csv")) {
      setUploadError("Kesalahan format: Sistem hanya menerima template file berekstensi .txt atau .csv");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) {
        setUploadError("File kosong atau tidak dapat terbaca.");
        return;
      }

      // Splitting lines
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
      const parsedItems: InstrumentItem[] = [];

      lines.forEach((line) => {
        // Simple parsing: if it's CSV, remove quotes or split by first comma if structured
        let cleanedText = line;
        if (file.name.endsWith(".csv")) {
          // crude check for quoted comma
          if (line.startsWith('"') && line.endsWith('"')) {
            cleanedText = line.substring(1, line.length - 1);
          } else {
            const parts = line.split(/,(.*)/s);
            if (parts.length > 1 && parts[1].trim()) {
              cleanedText = parts[1].trim();
            }
          }
        }

        if (cleanedText.length > 2) {
          parsedItems.push({
            id: "item_up_" + Math.random().toString(36).substring(2, 6) + "_" + Math.random().toString(36).substring(2, 5),
            text: cleanedText
          });
        }
      });

      if (parsedItems.length === 0) {
        setUploadError("Gagal mendeteksi baris pertanyaan yang valid di dalam file.");
      } else {
        setItems((prev) => [...prev, ...parsedItems]);
        setUploadSuccess(`Berhasil mengimpor ${parsedItems.length} butir instrumen dari file template!`);
      }
    };
    reader.onerror = () => setUploadError("Gagal membaca file.");
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Submit complete compilation
  const handleSaveInstrument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim()) {
      alert("Judul instrumen wajib diisi!");
      return;
    }
    if (items.length === 0) {
      alert("Butir instrumen minimal harus berjumlah 1 butir!");
      return;
    }

    const newInst: InstrumentConfig = {
      id: "inst_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      judul: judul.trim(),
      deskripsi: deskripsi.trim() || "Tidak ada deskripsi.",
      type: type,
      items: items,
      isActive: instrumentList.length === 0 // Make active if it's the first
    };

    setInstrumentList((prev) => [...prev, newInst]);
    handleResetForm();
    setActivePanel("LIST");
    setStatusMsg("Berhasil merilis & mengarsipkan instrumen refleksi baru!");
    setTimeout(() => setStatusMsg(""), 3000);
  };

  // Selected Instrument Detail view
  const selectedInstrument = instrumentList.find((inst) => inst.id === selectedInstId);

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
      
      {/* HEADER STRIP STATUS */}
      {statusMsg && (
        <div className="mb-6 p-4 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-250">
          <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-black">{statusMsg}</span>
        </div>
      )}

      {/* DASHBOARD SWITCH PANELS */}
      {activePanel === "LIST" && (
        <div className="space-y-6">
          
          {/* TOP EXPLAINER & ACTION COMPACT HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Katalog Instrumen Evaluasi Guru</h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
                Tentukan format instrumen/kuesioner penilaian mandiri yang wajib diisi oleh pihak guru madrasah MI pada saat hari pelaksanaan refleksi terjadwal. Anda dapat beralih jenis instrumen sewaktu-waktu secara real-time.
              </p>
            </div>
            
            <button
              onClick={() => {
                handleResetForm();
                setActivePanel("CREATE");
              }}
              className="px-4 py-2 bg-emerald-600 font-extrabold text-xs text-white hover:bg-emerald-700 transition-all rounded-xl shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" /> Formulasikan Baru
            </button>
          </div>

          {/* ACTIVE INSTRUMENT SPOTLIGHT */}
          {(() => {
            const activeInstruments = instrumentList.filter((i) => i.isActive);
            if (activeInstruments.length === 0) {
              return (
                <div className="p-6 bg-rose-50 text-rose-800 rounded-2xl border border-rose-100 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <div className="text-xs">
                    <p className="font-extrabold uppercase">⚠️ TIDAK ADA INSTRUMEN AKTIF</p>
                    <p className="mt-0.5 text-rose-600">Buat instrumen, atau aktifkan beberapa instrumen di bawah agar guru dapat mengisi hasil refleksi dengan format kuesioner.</p>
                  </div>
                </div>
              );
            }

            return (
              <div className="bg-gradient-to-r from-emerald-950 to-slate-900 text-white rounded-2xl p-6 border border-emerald-900 shadow-md relative overflow-hidden space-y-4 animate-in fade-in duration-200">
                <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-5 scale-150 pointer-events-none">
                  <ClipboardList className="w-64 h-64 text-white" />
                </div>

                <div>
                  <span className="inline-block text-[10px] font-black tracking-widest uppercase bg-teal-500 text-slate-950 px-2.5 py-0.5 rounded-full select-none">
                    🔥 DAFTAR INSTRUMEN PENILAIAN AKTIF ({activeInstruments.length})
                  </span>
                  <p className="text-[11px] text-slate-350 mt-1">Seluruh instrumen di bawah siap digunakan dan dipetakan ke dalam jadwal refleksi mandiri guru.</p>
                </div>

                <div className="space-y-3 relative z-10 max-h-64 overflow-y-auto pr-1">
                  {activeInstruments.map((inst) => (
                    <div key={inst.id} className="flex flex-col sm:flex-row justify-between sm:items-center p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            inst.type === "LIKERT" 
                              ? "bg-blue-500/20 text-blue-300 border border-blue-500/30" 
                              : inst.type === "RATING"
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                          }`}>
                            {inst.type === "LIKERT" ? "Likert 1-5" : inst.type === "RATING" ? "Rating 1-4" : "Isian Esai"}
                          </span>
                          <span className="font-extrabold text-xs text-white">{inst.judul}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 line-clamp-1 leading-normal">{inst.deskripsi}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedInstId(inst.id);
                          setActivePanel("VIEW");
                        }}
                        className="px-3 py-1 bg-white/15 hover:bg-white/25 border border-white/20 rounded-lg font-extrabold text-[10px] text-white transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
                      >
                        Pratinjau Butir ({inst.items.length})
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* LIST OF ARCHIVED INSTRUMENTS */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Arsip Katalog Instrumen</h4>
            
            {instrumentList.length === 0 ? (
              <div className="bg-white p-12 text-center border border-slate-200 rounded-2xl">
                <ClipboardList className="w-12 h-12 text-slate-350 mx-auto mb-3" />
                <p className="text-xs text-slate-500 uppercase tracking-wider font-extrabold">Belum ada arsip instrumen</p>
                <p className="text-[11px] text-slate-400 mt-1">Silakan klik "Formulasikan Baru" untuk mulai mendesain kuesioner.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {instrumentList.map((inst) => (
                  <div 
                    key={inst.id} 
                    className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 ${
                      inst.isActive ? "border-emerald-500/80 ring-2 ring-emerald-50" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                          inst.type === "LIKERT" 
                            ? "bg-blue-50 text-blue-700 border border-blue-100" 
                            : inst.type === "RATING"
                              ? "bg-amber-50 text-amber-700 border border-amber-100"
                              : "bg-purple-50 text-purple-700 border border-purple-100"
                        }`}>
                          {inst.type === "LIKERT" ? "Likert 1-5" : inst.type === "RATING" ? "Rating 1-4" : "Isian Esai"}
                        </span>

                        {inst.isActive && (
                          <span className="flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                            <Check className="w-3 h-3" /> Aktif
                          </span>
                        )}
                      </div>

                      <h5 className="font-extrabold text-xs text-slate-800 line-clamp-1">{inst.judul}</h5>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{inst.deskripsi}</p>
                      
                      <p className="text-[10px] text-slate-400 font-bold pt-1">
                        Jumlah: <span className="text-slate-700">{inst.items.length} butir</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1.5 shrink-0">
                      <button
                        onClick={() => {
                          setSelectedInstId(inst.id);
                          setActivePanel("VIEW");
                        }}
                        className="text-[11px] font-bold text-teal-600 hover:text-teal-700 cursor-pointer"
                      >
                        Detail ({inst.items.length})
                      </button>

                      <div className="flex items-center gap-2">
                        {deletingId === inst.id ? (
                          <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 p-1 rounded-lg">
                            <span className="text-[9px] font-black uppercase text-rose-700 px-1 select-none animate-pulse">Yakin Hapus?</span>
                            <button
                              type="button"
                              onClick={() => {
                                setInstrumentList((prev) => prev.filter((i) => i.id !== inst.id));
                                setStatusMsg("Instrumen berhasil dihapus!");
                                setDeletingId(null);
                                setTimeout(() => setStatusMsg(""), 3000);
                              }}
                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[9px] font-black uppercase cursor-pointer"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(null)}
                              className="px-2 py-0.5 bg-slate-200 hover:bg-slate-305 text-slate-700 rounded text-[9px] font-black uppercase cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <>
                            {inst.isActive ? (
                              <button
                                type="button"
                                onClick={() => handleSetActive(inst.id)}
                                className="px-2.5 py-1 text-[10px] font-black text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-all cursor-pointer"
                              >
                                Nonaktifkan
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetActive(inst.id)}
                                className="px-2.5 py-1 text-[10px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-all cursor-pointer"
                              >
                                Aktifkan
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleStartEdit(inst)}
                              className="p-1 px-1.5 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded transition-all cursor-pointer"
                              title="Edit Soal & Format"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingId(inst.id)}
                              className="p-1 px-1.5 text-rose-600 hover:text-white hover:bg-rose-500/10 rounded transition-all cursor-pointer"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* DETAIL PREVIEW PANEL */}
      {activePanel === "VIEW" && selectedInstrument && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActivePanel("LIST")}
              className="text-xs font-black text-slate-500 hover:text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              ← Kembali ke katalog list
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  handleStartEdit(selectedInstrument);
                }}
                className="px-3 py-1.5 bg-amber-600 font-extrabold text-xs text-white hover:bg-amber-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Instrumen Ini
              </button>

              {selectedInstrument.isActive ? (
                <button
                  onClick={() => {
                    handleSetActive(selectedInstrument.id);
                    setActivePanel("LIST");
                  }}
                  className="px-3 py-1.5 bg-rose-600 font-extrabold text-xs text-white hover:bg-rose-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1"
                >
                  Nonaktifkan Instrumen Ini
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleSetActive(selectedInstrument.id);
                    setActivePanel("LIST");
                  }}
                  className="px-3 py-1.5 bg-emerald-600 font-extrabold text-xs text-white hover:bg-emerald-700 rounded-lg shadow-xs cursor-pointer flex items-center gap-1"
                >
                  Aktifkan Instrumen Ini
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="space-y-1.5">
              <span className={`inline-block text-[10px] font-black uppercase px-2.5 py-0.5 rounded ${
                selectedInstrument.type === "LIKERT" 
                  ? "bg-blue-50 text-blue-700 border border-blue-100" 
                  : selectedInstrument.type === "RATING"
                    ? "bg-amber-50 text-amber-700 border border-amber-100"
                    : "bg-purple-50 text-purple-700 border border-purple-100"
              }`}>
                {selectedInstrument.type === "LIKERT" 
                  ? "MODEL SKALA LIKERT 1 s/d 5 (SANGAT TIDAK SETUJU s/d SANGAT SETUJU)" 
                  : selectedInstrument.type === "RATING"
                    ? "MODEL SKALA RATING 1 s/d 4 (KURANG s/d SANGAT BAIK)"
                    : "MODEL ISIAN ESAI/URAIAN BEBAS"}
              </span>
              <h3 className="text-base font-black text-slate-800">{selectedInstrument.judul}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{selectedInstrument.deskripsi}</p>
            </div>

            <hr className="border-slate-150" />

            <div className="space-y-3.5">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Butir Soal & Kuesioner Evaluasi ({selectedInstrument.items.length})</h4>
              
              <div className="space-y-3">
                {selectedInstrument.items.map((item, index) => (
                  <div key={item.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs flex gap-3.5 items-start">
                    <span className="w-6 h-6 shrink-0 rounded-full bg-slate-200 font-black text-[10px] text-slate-650 flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="space-y-3 flex-1">
                      <p className="font-extrabold text-slate-850 leading-relaxed pt-0.5">{item.text}</p>
                      
                      {selectedInstrument.type === "LIKERT" ? (
                        <div className="grid grid-cols-5 gap-2 text-[10px] uppercase font-bold text-slate-450 pt-1 text-center select-none">
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">1. Sangat Tidak Setuju</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">2. Tidak Setuju</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">3. Netral / Ragu</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">4. Setuju</div>
                          <div className="p-1.5 border border-slate-200 rounded-lg bg-white bg-opacity-60">5. Sangat Setuju</div>
                        </div>
                      ) : selectedInstrument.type === "RATING" ? (
                        <div className="grid grid-cols-4 gap-2 text-[10px] uppercase font-bold text-slate-450 pt-1 text-center select-none">
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">1. Kurang</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">2. Cukup</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">3. Baik</div>
                          <div className="p-2 border border-slate-200 rounded-lg bg-white bg-opacity-60">4. Sangat Baik</div>
                        </div>
                      ) : (
                        <div className="p-4 border border-dashed border-slate-200 rounded-xl bg-white text-slate-400 italic text-[10px] min-h-[50px] leading-relaxed select-none">
                          Area respon uraian bebas guru...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* FORMULA CREATOR / EDIT WORKSPACE */}
      {(activePanel === "CREATE" || activePanel === "EDIT") && (
        <form onSubmit={activePanel === "EDIT" ? handleUpdateInstrument : handleSaveInstrument} className="space-y-6 animate-in fade-in duration-200">
          
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                handleResetForm();
                setEditingInstId(null);
                setActivePanel("LIST");
              }}
              className="text-xs font-black text-slate-500 hover:text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              ← Kembali ke katalog list
            </button>
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">
              {activePanel === "EDIT" ? "Edit Konfigurasi Instrumen Refleksi" : "Arsitektur Perumusan Instrumen Baru"}
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            
            {/* COLUMN 1: METADATA & MODEL TYPE SELECTION */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xs">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 pb-1.5 border-b border-slate-100 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-600" /> Profil Instrumen
              </h4>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400">Judul Kuesioner/Penilaian</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Asesmen Mandiri Guru Kelas v1"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full text-xs font-bold px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-750 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-400">Deskripsi/Instruksi Pengerjaan</label>
                <textarea
                  placeholder="Uraikan instruksi atau tujuan evaluasi dengan santun..."
                  rows={4}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-650 focus:outline-none focus:border-emerald-600 leading-relaxed"
                />
              </div>

              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] font-black uppercase text-slate-400 block pb-1">Tipe Respon/Model Jawaban</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setType("LIKERT");
                      setItems([]); // reset drafts as templates differ
                    }}
                    className={`p-3 text-left border rounded-xl transition-all cursor-pointer ${
                      type === "LIKERT" 
                        ? "border-blue-500 bg-blue-50/50" 
                        : "border-slate-250 hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-black text-slate-800">Skala Likert</p>
                    <p className="text-[9px] text-slate-450 mt-1 leading-normal">Pilihan rating 1 s/d 5 (Sangat Tidak Setuju - Sangat Setuju).</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType("RATING");
                      setItems([]); // reset drafts
                    }}
                    className={`p-3 text-left border rounded-xl transition-all cursor-pointer ${
                      type === "RATING" 
                        ? "border-amber-500 bg-amber-50/50" 
                        : "border-slate-250 hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-black text-slate-800">Skala Rating</p>
                    <p className="text-[9px] text-slate-450 mt-1 leading-normal">Skala rating 1 s/d 4 (Kurang, Cukup, Baik, Sangat Baik).</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setType("ESAI");
                      setItems([]); // reset drafts
                    }}
                    className={`p-3 text-left border rounded-xl transition-all cursor-pointer ${
                      type === "ESAI" 
                        ? "border-purple-500 bg-purple-50/50" 
                        : "border-slate-255 hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-black text-slate-805">Isian Esai</p>
                    <p className="text-[9px] text-slate-450 mt-1 leading-normal">Jawaban deskriptif tertulis (narasi kualitatif).</p>
                  </button>
                </div>
              </div>
            </div>

            {/* COLUMN 2 & 3: FORMULATING QUESTIONS/STATEMENTS */}
            <div className="lg:col-span-2 space-y-6">

              {/* THREE-WAY METODE INPUT PANEL */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                  <span>METODE PEMBUATAN SOAL (PILIKH SALAH SATU)</span>
                  <span className="text-[10px] font-extrabold text-slate-500 tracking-normal px-2.5 py-0.5 bg-slate-100 rounded">
                    Tipe: {type}
                  </span>
                </h4>

                {/* OPTION A: MANUAL INPUT */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-black text-slate-750">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-[10px] flex items-center justify-center text-slate-600">A</span>
                    <span>Input Butir Pertanyaan Secara Manual</span>
                  </div>
                  
                  <div className="flex gap-2.5">
                    <input
                      type="text"
                      placeholder={
                        type === "LIKERT" 
                          ? "Tulis kalimat pernyataan, contoh: Saya mengajarkan membaca pojok buku merdeka..." 
                          : "Tulis butir pertanyaan esai, contoh: Bagaimana ustadz mensiasati siswa jenuh..."
                      }
                      value={manualItemText}
                      onChange={(e) => setManualItemText(e.target.value)}
                      className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualItem}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-lg cursor-pointer flex items-center gap-1"
                    >
                      Sisipkan
                    </button>
                  </div>
                </div>

                {/* OPTION B: GOOGLE GEMINI AI ACCELERATION */}
                <div className="border-t border-slate-100 pt-4 space-y-3.5 bg-gradient-to-r from-emerald-50/50 to-teal-50/30 p-4 rounded-xl border border-emerald-100/40">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-750">
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black flex items-center justify-center">B</span>
                      <span className="flex items-center gap-1 text-emerald-850">
                        <Sparkles className="w-4 h-4 text-emerald-600 fill-emerald-100" /> Kecerdasan Buatan AI Gemini
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Powered by Gemini 3.5-Flash</span>
                  </div>

                  {aiError && (
                    <div className="p-3 bg-rose-50 text-rose-800 text-[11px] font-bold rounded-lg border border-rose-100 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>{aiError}</span>
                    </div>
                  )}

                  {aiSuccess && (
                     <div className="p-3 bg-emerald-100 text-emerald-850 text-[11px] font-bold rounded-lg border border-emerald-200 flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>{aiSuccess}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="e.g. Literasi Kritis, Hambatan Numerasi..."
                      value={aiTopic}
                      onChange={(e) => setAiTopic(e.target.value)}
                      className="sm:col-span-2 text-xs font-medium px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-750 focus:outline-none focus:border-emerald-600"
                    />

                    <select
                      value={aiCount}
                      onChange={(e) => setAiCount(Number(e.target.value))}
                      className="text-xs font-black px-3 py-2 border border-slate-200 rounded-lg bg-white text-slate-700 cursor-pointer"
                    >
                      <option value={3}>3 Butir Draft</option>
                      <option value={5}>5 Butir Draft</option>
                      <option value={8}>8 Butir Draft</option>
                      <option value={10}>10 Butir Draft</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={isAiLoading}
                    onClick={handleGenerateAI}
                    className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs rounded-lg hover:shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isAiLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Asisten Gemini Sedang Merumuskan Butir...
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 shrink-0" /> Formulasikan Butir Otomatis dengan AI Gemini
                      </span>
                    )}
                  </button>
                </div>

                {/* OPTION C: FILE IMPORT THROUGH EXCEL/CSV TEMPLATE */}
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-black text-slate-750">
                      <span className="w-5 h-5 rounded-full bg-slate-100 text-[10px] flex items-center justify-center text-slate-600">C</span>
                      <span className="flex items-center gap-1 text-slate-750">
                        <Upload className="w-4 h-4 text-blue-600" /> Unggah File Instrumen (.TXT/.CSV)
                      </span>
                    </div>
                  </div>

                  {uploadError && (
                    <div className="p-2 bg-rose-50 text-rose-800 text-[10px] font-bold rounded-lg border border-rose-100">
                      {uploadError}
                    </div>
                  )}

                  {uploadSuccess && (
                     <div className="p-2 bg-emerald-50 text-emerald-850 text-[10px] font-bold rounded-lg border border-emerald-100">
                      {uploadSuccess}
                    </div>
                  )}

                  <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                      dragOver 
                        ? "border-emerald-500 bg-emerald-50/25" 
                        : "border-slate-250 bg-slate-50/50 hover:bg-slate-50"
                    }`}
                    onClick={() => {
                      const input = document.createElement("input");
                      input.type = "file";
                      input.accept = ".txt,.csv";
                      input.onchange = (e: any) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileUpload(e.target.files[0]);
                        }
                      };
                      input.click();
                    }}
                  >
                    <FileText className="w-7 h-7 text-slate-400 mx-auto mb-1.5" />
                    <p className="text-xs font-black text-slate-700">Tarik & lepas file Anda di sini, atau klik untuk memilih</p>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal">Sistem medeteksi file .txt atau .csv sederhana di mana satu pernyataan per baris.</p>
                  </div>

                  <div className="flex items-center gap-2 bg-blue-50/50 p-3 rounded-lg text-[10px] text-blue-800 leading-normal border border-blue-105">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="font-extrabold uppercase">📘 FORMAT PETUNJUK TEMPLATE BARIS FILE:</p>
                      <p className="font-medium text-blue-700 mt-0.5">Baris 1: Kalimat pertanyaan pertama</p>
                      <p className="font-medium text-blue-700">Baris 2: Kalimat pertanyaan kedua (dan seterusnya...)</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* CURRENT COMPILED ITEMS ON THE WORKSPACE */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Butir Soal Dalam Draft Rancangan ({items.length})</h4>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setItems([])}
                      className="text-[10px] text-rose-600 hover:text-rose-700 font-bold cursor-pointer"
                    >
                      Bersihkan Draft
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic text-xs">
                    Rancangan muatan butir instrumen pengisian masih kosong. Silakan gunakan metode input manual, AI Gemini, atau upload di atas.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {items.map((item, idx) => (
                      <div key={item.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-start gap-3 text-xs justify-between">
                        <div className="flex gap-2">
                          <span className="w-5 h-5 shrink-0 rounded-full bg-slate-200 text-slate-650 font-black text-[9px] flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="font-extrabold text-slate-800 leading-relaxed pt-0.5">{item.text}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                          title="Hapus butir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* SAVE BUTTONS */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      handleResetForm();
                      setEditingInstId(null);
                      setActivePanel("LIST");
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-extrabold text-xs text-slate-700 rounded-xl transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 font-black text-xs text-white rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    {activePanel === "EDIT" ? "💾 Simpan Perubahan" : "Rilis & Simpan Dokumen Baru"}
                  </button>
                </div>

              </div>

            </div>

          </div>

        </form>
      )}

    </div>
  );
}
