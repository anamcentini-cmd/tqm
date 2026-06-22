import React, { useState } from "react";
import { Soal, MapelType, DifficultyType } from "../types";
import { Sparkles, Plus, Trash2, HelpCircle, Check, AlertCircle, Loader, ArrowRight } from "lucide-react";

interface AdminQuestionProps {
  soalList: Soal[];
  onAddSoal: (soal: Omit<Soal, "id">) => void;
  onDeleteSoal: (id: string) => void;
  onMassAddSoal: (soalArray: Soal[]) => void;
}

export default function AdminQuestion({
  soalList,
  onAddSoal,
  onDeleteSoal,
  onMassAddSoal,
}: AdminQuestionProps) {
  const [activeMode, setActiveMode] = useState<"MANUAL" | "AI">("MANUAL");

  // Manual Form State
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState<string>("A");
  const [questionType, setQuestionType] = useState<"PG" | "ESAI">("PG");
  const [essayModelAnswer, setEssayModelAnswer] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyType>("LOTS");
  const [indicator, setIndicator] = useState("");
  const [mapel, setMapel] = useState<MapelType>("Literasi");
  const [kelas, setKelas] = useState("3");
  const [manualError, setManualError] = useState("");
  const [manualSuccess, setManualSuccess] = useState("");

  // Manual Form - Image addition states
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [imageUploadType, setImageUploadType] = useState<"URL" | "FILE" | "PRESET">("PRESET");
  const [presetImage, setPresetImage] = useState("");

  // AI Generator Form State
  const [aiKelas, setAiKelas] = useState("3");
  const [aiAspek, setAiAspek] = useState<MapelType>("Literasi");
  const [aiKompetensi, setAiKompetensi] = useState("");
  const [aiJumlah, setAiJumlah] = useState(5);
  const [aiDifficulty, setAiDifficulty] = useState<"LOTS" | "HOTS" | "CAMPURAN">("CAMPURAN");
  const [aiIncludeImages, setAiIncludeImages] = useState(true);
  const [aiQuestionType, setAiQuestionType] = useState<"PG" | "ESAI">("PG");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDrafts, setGeneratedDrafts] = useState<any[]>([]);
  const [selectedDraftIndices, setSelectedDraftIndices] = useState<number[]>([]);
  const [aiError, setAiError] = useState("");
  const [aiSuccess, setAiSuccess] = useState("");

  // Kompetensi Presets for Madrasah Teachers (Super useful!)
  const presets = {
    Literasi: [
      "Baru mengenal huruf dan suku kata pendek",
      "Membaca kata benda harian di madrasah, rumah, dan alam",
      "Membaca paragraf pendek bertema budi pekerti Islam",
      "Membaca pemahaman lanjut isi dongeng fabel moral",
      "Ejaan tata bahasa, menulis nama dan kapitalisasi yang tepat",
    ],
    Numerasi: [
      "Pengenalan angka dasar 1 sampai 100",
      "Penjumlahan & Pengurangan dasar bilangan cacah",
      "Perkalian & Pembagian dengan studi kasus pembagian makanan berkah",
      "Aritmatika pecahan dasar sederhana",
      "Analisis soal cerita transaksi jual beli toko madrasah",
    ],
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError("");
    setManualSuccess("");

    if (!questionText.trim()) return setManualError("Teks soal tidak boleh kosong.");
    if (questionType === "PG") {
      if (!optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim()) {
        return setManualError("Semua 4 pilihan jawaban (A, B, C, D) wajib diisi.");
      }
    } else {
      if (!essayModelAnswer.trim()) {
        return setManualError("Model jawaban terbaik / kata kunci koreksi wajib diisi.");
      }
    }
    if (!indicator.trim()) return setManualError("Indikator kognitif kemampuan wajib diisi.");

    const activeImageUrl = imageUploadType === "PRESET" ? presetImage : manualImageUrl;

    onAddSoal({
      questionText,
      options: questionType === "PG" ? [
        `A. ${optionA.replace(/^A\.\s*/i, "")}`,
        `B. ${optionB.replace(/^B\.\s*/i, "")}`,
        `C. ${optionC.replace(/^C\.\s*/i, "")}`,
        `D. ${optionD.replace(/^D\.\s*/i, "")}`,
      ] : [],
      correctAnswer: questionType === "PG" ? correctAnswer : essayModelAnswer,
      difficulty,
      indicator,
      mapel,
      kelas,
      imageUrl: activeImageUrl || undefined,
      questionType,
    });

    setManualSuccess("Soal kreasi manual Anda berhasil disimpan masuk ke Bank Soal!");
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setEssayModelAnswer("");
    setIndicator("");
    setManualImageUrl("");
    setPresetImage("");
    setTimeout(() => setManualSuccess(""), 4000);
  };

  const triggerAIGenerator = async () => {
    if (!aiKompetensi.trim()) {
      setAiError("Harap masukkan atau pilih kompetensi spesifik yang ingin diuji.");
      return;
    }

    setIsGenerating(true);
    setAiError("");
    setAiSuccess("");
    setGeneratedDrafts([]);

    try {
      const response = await fetch("/api/gemini/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kelas: aiKelas,
          aspek: aiAspek,
          kompetensi: aiKompetensi,
          jumlah: aiJumlah,
          difficulty: aiDifficulty === "CAMPURAN" ? undefined : aiDifficulty,
          includeImages: aiIncludeImages,
          questionType: aiQuestionType,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Gagal menghubungi modul kognitif Gemini.");
      }

      if (data.questions && Array.isArray(data.questions)) {
        setGeneratedDrafts(data.questions);
        // Select all by default
        setSelectedDraftIndices(data.questions.map((_, idx) => idx));
        if (data.fallback) {
          setAiSuccess(`Berhasil memformulasikan ${data.questions.length} draf soal berkualitas kurikulum Madrasah (kognitif offline-engine)! Silakan divalidasi kognitifnya di bawah.`);
        } else {
          setAiSuccess(`Berhasil men-generate ${data.questions.length} draf soal berbasis AI Gemini! Silakan divalidasi kognitifnya di bawah.`);
        }
      } else {
        throw new Error("Format draf soal dari Gemini tidak terstruktur dengan baik.");
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || "Gagal menghasilkan draf soal berteknologi AI kognitif.";
      if (errMsg.includes("Unexpected token") || errMsg.includes("is not valid JSON") || errMsg.includes("JSON.parse") || errMsg.includes("Unexpected end of JSON")) {
        errMsg = "Fitur AI tidak dapat dijalankan karena aplikasi saat ini di-deploy di GitHub Pages atau platform statis sejenis. Platform ini hanya mendukung file statis (HTML/JS/CSS) dan tidak bisa menjalankan backend server Node.js/Express (server.ts) yang mengelola AI Gemini dan database permanen. Solusi: Harap gunakan tombol 'Deploy' atau 'Share' langsung di Google AI Studio Build untuk menjalankan aplikasi dengan server backend utuh.";
      }
      setAiError(errMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleDraftSelection = (index: number) => {
    if (selectedDraftIndices.includes(index)) {
      setSelectedDraftIndices(selectedDraftIndices.filter((idx) => idx !== index));
    } else {
      setSelectedDraftIndices([...selectedDraftIndices, index]);
    }
  };

  const handleCommitAIDrafts = () => {
    if (selectedDraftIndices.length === 0) {
      setAiError("Pilih minimal satu draf soal untuk disimpan.");
      return;
    }

    const savedQuestions: Soal[] = selectedDraftIndices.map((idx) => {
      const draft = generatedDrafts[idx];
      return {
        id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
        questionText: draft.questionText,
        options: draft.options || [],
        correctAnswer: draft.correctAnswer,
        difficulty: draft.difficulty as DifficultyType,
        indicator: draft.indicator,
        mapel: aiAspek,
        kelas: aiKelas,
        imageUrl: draft.imageUrl || undefined,
        questionType: draft.questionType || (draft.options && draft.options.length > 0 ? "PG" : "ESAI"),
      };
    });

    onMassAddSoal(savedQuestions);
    setGeneratedDrafts([]);
    setSelectedDraftIndices([]);
    setAiSuccess(`Alhamdulillah! ${savedQuestions.length} Soal pilihan kognitif AI berhasil dimasukkan ke dalam Bank Soal.`);
    setTimeout(() => setAiSuccess(""), 4000);
  };

  // Filter local bank soal
  const [filterKelas, setFilterKelas] = useState("SEMUA");
  const [filterMapel, setFilterMapel] = useState("SEMUA");

  const filteredSoal = soalList.filter((s) => {
    const matchKelas = filterKelas === "SEMUA" || s.kelas === filterKelas;
    const matchMapel = filterMapel === "SEMUA" || s.mapel === filterMapel;
    return matchKelas && matchMapel;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Question Form Panel (Left/Top) */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
        <div className="bg-emerald-950 p-6 text-white border-b border-emerald-900">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span>📚</span> Manajemen & Konstruksi Instrumen Soal
          </h3>
          <p className="text-xs text-emerald-300 mt-1">
            Pilih metode input manual presisi tinggi, atau otomatisasi kecerdasan bantuan kognitif AI Gemini.
          </p>

          {/* Tab switches */}
          <div className="flex gap-2 mt-5">
            <button
              onClick={() => setActiveMode("MANUAL")}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all border cursor-pointer select-none ${
                activeMode === "MANUAL"
                  ? "bg-emerald-600 text-white border-emerald-500 shadow"
                  : "bg-emerald-800/30 text-emerald-300 border-transparent hover:bg-emerald-800/50"
              }`}
            >
              ✍️ Input Manual Individu
            </button>
            <button
              onClick={() => setActiveMode("AI")}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all border cursor-pointer select-none ${
                activeMode === "AI"
                  ? "bg-emerald-600 text-white border-emerald-500 shadow"
                  : "bg-emerald-800/30 text-emerald-300 border-transparent hover:bg-emerald-800/50"
              }`}
            >
              ✨ AI Generator (Gemini 3.5-Flash)
            </button>
          </div>
        </div>

        <div className="p-6 flex-1">
          {/* MANUAL INTAKE */}
          {activeMode === "MANUAL" && (
            <form onSubmit={handleManualAdd} className="space-y-4">
              {manualError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <p className="font-semibold">{manualError}</p>
                </div>
              )}
              {manualSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p className="font-semibold">{manualSuccess}</p>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Mata Pelajaran (Aspek)</label>
                  <select
                    value={mapel}
                    onChange={(e) => setMapel(e.target.value as MapelType)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="Literasi">Literasi</option>
                    <option value="Numerasi">Numerasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Jenjang Kelas MI</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="1">Kelas 1</option>
                    <option value="2">Kelas 2</option>
                    <option value="3">Kelas 3</option>
                    <option value="4">Kelas 4</option>
                    <option value="5">Kelas 5</option>
                    <option value="6">Kelas 6</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Tipe Format Soal</label>
                  <select
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value as "PG" | "ESAI")}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white font-bold text-emerald-800"
                  >
                    <option value="PG">📊 Pilihan Ganda (PG)</option>
                    <option value="ESAI">📝 Isian Esai Bebas</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Teks Pertanyaan Soal</label>
                <textarea
                  placeholder="Ketik soal diagnostik kognitif di sini..."
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  rows={3}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              {questionType === "PG" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">PILIHAN A</label>
                    <input
                      type="text"
                      placeholder="Kosa kata pilihan A"
                      value={optionA}
                      onChange={(e) => setOptionA(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">PILIHAN B</label>
                    <input
                      type="text"
                      placeholder="Kosa kata pilihan B"
                      value={optionB}
                      onChange={(e) => setOptionB(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">PILIHAN C</label>
                    <input
                      type="text"
                      placeholder="Kosa kata pilihan C"
                      value={optionC}
                      onChange={(e) => setOptionC(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">PILIHAN D</label>
                    <input
                      type="text"
                      placeholder="Kosa kata pilihan D"
                      value={optionD}
                      onChange={(e) => setOptionD(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {questionType === "PG" ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Kunci Jawaban Benar</label>
                    <select
                      value={correctAnswer}
                      onChange={(e) => setCorrectAnswer(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none bg-white"
                    >
                      <option value="A">Pilihan A</option>
                      <option value="B">Pilihan B</option>
                      <option value="C">Pilihan C</option>
                      <option value="D">Pilihan D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Tingkat Kesulitan</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyType)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none bg-white"
                    >
                      <option value="LOTS">LOTS (Kognitif Menengah Bawah)</option>
                      <option value="HOTS">HOTS (Analisis Logika Lebih Tinggi)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-emerald-800 uppercase tracking-wide mb-1">Model Jawaban Terbaik / Kata Kunci Hasil Koreksi Otomatis</label>
                    <textarea
                      placeholder="Masukkan model jawaban ideal atau kata kunci pencocokan otomatis di sini (misal: 'Dua buah kurma', 'Ahmad rajin beribadah', dll)..."
                      value={essayModelAnswer}
                      onChange={(e) => setEssayModelAnswer(e.target.value)}
                      rows={3}
                      className="w-full text-xs px-3 py-2 border border-emerald-300 rounded-lg focus:outline-none focus:border-emerald-600 font-medium text-slate-800 bg-emerald-50/20"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block h-auto leading-relaxed">
                      💡 <strong>Koreksi Otomatis AI</strong>: Sistem akan mencocokkan kelengkapan konseptual dari jawaban siswa dengan model jawaban ini menggunakan model Generative AI Gemini secara real-time saat siswa mengumpulkan ujian.
                    </span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Tingkat Kesulitan</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as DifficultyType)}
                      className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none bg-white font-medium"
                    >
                      <option value="LOTS">LOTS (Kognitif Menengah Bawah)</option>
                      <option value="HOTS">HOTS (Analisis Logika Lebih Tinggi)</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Indikator Kognitif Pemahaman</label>
                <input
                  type="text"
                  placeholder="Contoh: Mengidentifikasi hubungan sebab akibat dongeng"
                  value={indicator}
                  onChange={(e) => setIndicator(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              {/* Media Upload and Preset Options */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-3">
                <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                  🖼️ Ilustrasi Gambar Soal (Opsional - Anti Bosan)
                </span>
                
                <div className="flex gap-2 p-1 bg-slate-200/60 rounded-lg text-[10px] font-bold text-slate-600">
                  <button
                    type="button"
                    onClick={() => { setImageUploadType("PRESET"); setManualImageUrl(""); }}
                    className={`flex-1 py-1 px-2 rounded-md transition-all cursor-pointer ${
                      imageUploadType === "PRESET" ? "bg-white text-emerald-950 shadow-sm" : "hover:text-slate-900"
                    }`}
                  >
                    🎨 Preset Ceria
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImageUploadType("FILE"); setPresetImage(""); }}
                    className={`flex-1 py-1 px-2 rounded-md transition-all cursor-pointer ${
                      imageUploadType === "FILE" ? "bg-white text-emerald-950 shadow-sm" : "hover:text-slate-900"
                    }`}
                  >
                    📤 Unggah File
                  </button>
                  <button
                    type="button"
                    onClick={() => { setImageUploadType("URL"); setPresetImage(""); }}
                    className={`flex-1 py-1 px-2 rounded-md transition-all cursor-pointer ${
                      imageUploadType === "URL" ? "bg-white text-emerald-950 shadow-sm" : "hover:text-slate-900"
                    }`}
                  >
                    🔗 Tempel Link
                  </button>
                </div>

                {imageUploadType === "PRESET" && (
                  <div className="space-y-2">
                    <label className="block text-[10px] text-slate-400 font-bold">Pilih Satu Gambar Kartun Sederhana:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { name: "Membaca Ceria", url: "https://picsum.photos/seed/reading-book/400/250", icon: "📖" },
                        { name: "Hitung Apel", url: "https://picsum.photos/seed/math-apples/400/250", icon: "🍎" },
                        { name: "Kalkulator Anak", url: "https://picsum.photos/seed/calculator/400/250", icon: "🧮" },
                        { name: "Kelas Madani", url: "https://picsum.photos/seed/clean-board/400/250", icon: "🏫" },
                        { name: "Buah Kurma", url: "https://picsum.photos/seed/dates-fruit/400/250", icon: "🌴" },
                        { name: "Alat Sekolah", url: "https://picsum.photos/seed/pencil-box/400/250", icon: "🎒" }
                      ].map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPresetImage(p.url)}
                          className={`p-2 rounded-lg border text-[10px] flex flex-col items-center justify-center gap-1 transition-all bg-white font-semibold cursor-pointer ${
                            presetImage === p.url
                              ? "border-emerald-600 bg-emerald-50/40 text-emerald-900 ring-2 ring-emerald-500/20"
                              : "border-slate-200 text-slate-600 hover:border-slate-300"
                          }`}
                        >
                          <span className="text-lg">{p.icon}</span>
                          <span>{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {imageUploadType === "FILE" && (
                  <div className="space-y-2">
                    <label className="block text-[10px] text-slate-400 font-bold">Pilih File Gambar Dari Perangkat Anda:</label>
                    <div className="border-2 border-dashed border-slate-250 hover:border-emerald-500 transition-colors p-3 rounded-lg flex flex-col items-center justify-center bg-white">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="manual-file-input"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              alert("Ukuran gambar maksimal adalah 2MB agar loading siswa lancar.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              if (ev.target?.result) {
                                setManualImageUrl(ev.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <label htmlFor="manual-file-input" className="cursor-pointer text-center space-y-1 block w-full py-1">
                        <span className="text-xs font-bold text-emerald-700 block hover:underline">📁 Cari File Gambar</span>
                        <span className="text-[9px] text-slate-400 block font-medium">JPEG, PNG atau WebP (Maks 2MB)</span>
                      </label>
                    </div>
                  </div>
                )}

                {imageUploadType === "URL" && (
                  <div className="space-y-2">
                    <label className="block text-[10px] text-slate-500 font-extrabold font-bold">Alamat URL Gambar (Mulai dari http/https):</label>
                    <input
                      type="url"
                      placeholder="Contoh: https://example.com/logo-madrasah.png"
                      value={manualImageUrl}
                      onChange={(e) => setManualImageUrl(e.target.value)}
                      className="w-full text-xs px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-650 bg-white"
                    />
                  </div>
                )}

                {/* Show Preview if any image is loaded/preset */}
                {(presetImage || manualImageUrl) && (
                  <div className="mt-2 p-2 bg-white rounded-lg border border-slate-100 flex items-center gap-3">
                    <img
                      src={imageUploadType === "PRESET" ? presetImage : manualImageUrl}
                      alt="Pratinjau Ilustrasi"
                      className="w-14 h-14 object-cover rounded-md border border-slate-205 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-extrabold text-emerald-800 uppercase block tracking-wider">Pratinjau Aktif</span>
                      <p className="text-[10px] text-slate-450 truncate">Gambar berhasil dipautkan ke soal.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setPresetImage(""); setManualImageUrl(""); }}
                      className="text-[9px] font-bold text-rose-600 hover:underline px-2 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Tambahkan ke Bank Soal
                </button>
              </div>
            </form>
          )}

          {/* AI GENERATOR */}
          {activeMode === "AI" && (
            <div className="space-y-4">
              {aiError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <p className="font-semibold">{aiError}</p>
                </div>
              )}
              {aiSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p className="font-semibold">{aiSuccess}</p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">KELAS MI</label>
                  <select
                    value={aiKelas}
                    onChange={(e) => setAiKelas(e.target.value)}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="1">Kelas 1</option>
                    <option value="2">Kelas 2</option>
                    <option value="3">Kelas 3</option>
                    <option value="4">Kelas 4</option>
                    <option value="5">Kelas 5</option>
                    <option value="6">Kelas 6</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">ASPEK DIAGNOSTIK</label>
                  <select
                    value={aiAspek}
                    onChange={(e) => setAiAspek(e.target.value as MapelType)}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value="Literasi">Literasi</option>
                    <option value="Numerasi">Numerasi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">TIPE FORMAT SOAL</label>
                  <select
                    value={aiQuestionType}
                    onChange={(e) => setAiQuestionType(e.target.value as "PG" | "ESAI")}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded bg-white font-semibold text-slate-700"
                  >
                    <option value="PG">Pilihan Ganda (PG)</option>
                    <option value="ESAI">Esai / Uraian</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">JUMLAH SOAL</label>
                  <select
                    value={aiJumlah}
                    onChange={(e) => setAiJumlah(Number(e.target.value))}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded bg-white"
                  >
                    <option value={3}>3 Soal</option>
                    <option value={5}>5 Soal</option>
                    <option value={8}>8 Soal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">TINGKAT KESULITAN</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value as "LOTS" | "HOTS" | "CAMPURAN")}
                    className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded bg-white font-medium text-slate-700"
                  >
                    <option value="CAMPURAN">Campuran (LOTS & HOTS)</option>
                    <option value="LOTS">LOT (Low Order Thinking)</option>
                    <option value="HOTS">HOT (High Order Thinking)</option>
                  </select>
                </div>
              </div>

              {/* Presets picker */}
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Template Fokus Kompetensi MI (Klik Pilihan)
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1 border border-slate-200 rounded-lg">
                  {presets[aiAspek].map((presetText, idx) => (
                    <button
                      key={idx}
                      onClick={() => setAiKompetensi(presetText)}
                      className={`text-[10px] px-2.5 py-1 text-left rounded-md border font-medium ${
                        aiKompetensi === presetText
                          ? "bg-emerald-600 text-white border-emerald-500"
                          : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      {presetText}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                  Atau Deskripsikan Fokus Kompetensi Secara Mandiri
                </label>
                <input
                  type="text"
                  placeholder="Ketik detail kognitifnya, misal: Membaca teks hikayat sejarah wali..."
                  value={aiKompetensi}
                  onChange={(e) => setAiKompetensi(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                />
              </div>

              {/* Opsi Soal Bergambar */}
              <div className="flex items-center justify-between p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-100/60 my-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🎨</span>
                  <div>
                    <label className="text-xs font-bold text-emerald-950 block">Opsi Soal Dengan Gambar Ilustratif</label>
                    <span className="text-[9px] text-emerald-700 block font-medium">Hasilkan soal ceria dengan link visual Picsum otomatis agar anak-anak tidak jenuh.</span>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={aiIncludeImages}
                    onChange={(e) => setAiIncludeImages(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-650"></div>
                </label>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-slate-400">Powered by Gemini 3.5-Flash model</span>
                <button
                  id="btn-trigger-ai"
                  type="button"
                  onClick={triggerAIGenerator}
                  disabled={isGenerating}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-450 text-white font-bold rounded-lg text-xs flex items-center gap-2 cursor-pointer shadow"
                >
                  {isGenerating ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" /> Sedang Mengarang...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-emerald-250 animate-pulse" /> Generate Kisi-Kisi AI
                    </>
                  )}
                </button>
              </div>

              {/* Show Draf Soal AI */}
              {generatedDrafts.length > 0 && (
                <div className="mt-6 border-t border-slate-200 pt-6 space-y-4">
                  <div className="flex justify-between items-center bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                    <span className="text-xs font-bold text-emerald-900">
                      DRAF SOAL HASIL GOOGLE GEMINI ({selectedDraftIndices.length}/{generatedDrafts.length} terpilih)
                    </span>
                    <button
                      onClick={handleCommitAIDrafts}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider rounded-lg shadow-sm"
                    >
                      Simpan Semua Soal Terpilih
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[340px] overflow-y-auto p-2 border border-slate-100 rounded-xl space-y-4">
                    {generatedDrafts.map((d, index) => {
                      const isSelected = selectedDraftIndices.includes(index);
                      return (
                        <div
                          key={index}
                          className={`p-4 rounded-xl border transition-all ${
                            isSelected ? "border-emerald-600 bg-emerald-50/20" : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleDraftSelection(index)}
                              className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 mt-0.5 cursor-pointer"
                            />
                            <div className="flex-1 text-xs">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded">
                                  {d.difficulty}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">Indikator: {d.indicator}</span>
                              </div>
                              <p className="font-bold text-slate-800 leading-relaxed mb-3">{d.questionText}</p>
                              {d.imageUrl && (
                                <div className="w-full max-w-sm rounded-lg overflow-hidden border border-slate-200 mb-3 shadow-xs bg-slate-50 flex items-center justify-center p-1">
                                  <img
                                    src={d.imageUrl}
                                    alt="Ilustrasi draf"
                                    className="max-h-32 object-contain rounded"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                              )}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {d.options.map((opt: string, optIdx: number) => {
                                  const letter = opt.trim().charAt(0);
                                  const isCorrect = letter === d.correctAnswer;
                                  return (
                                    <div
                                      key={optIdx}
                                      className={`p-2 rounded border text-[11px] font-medium ${
                                        isCorrect
                                          ? "bg-emerald-50 text-emerald-800 border-emerald-250 font-bold"
                                          : "bg-white text-slate-600"
                                      }`}
                                    >
                                      {opt}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Local Questions List (Right Content) */}
      <div className="lg:col-span-5 flex flex-col h-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 p-6 border-b border-slate-200">
          <h3 className="font-bold text-slate-700 flex items-center gap-2">
            <span>🗂️</span> Bank Soal ({filteredSoal.length} Soal)
          </h3>
          <p className="text-xs text-slate-400 mt-1">Saring kisi-kisi atau hapus dari database ujian.</p>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded px-2 py-1 focus:outline-none"
            >
              <option value="SEMUA">Semua Kelas</option>
              <option value="1">Kelas 1</option>
              <option value="2">Kelas 2</option>
              <option value="3">Kelas 3</option>
              <option value="4">Kelas 4</option>
              <option value="5">Kelas 5</option>
              <option value="6">Kelas 6</option>
            </select>
            <select
              value={filterMapel}
              onChange={(e) => setFilterMapel(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded px-2 py-1 focus:outline-none"
            >
              <option value="SEMUA">Semua Mapel</option>
              <option value="Literasi">Literasi</option>
              <option value="Numerasi">Numerasi</option>
            </select>
          </div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto max-h-[580px] space-y-4 divide-y divide-slate-100">
          {filteredSoal.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-10">Belum ada soal dengan filter terpilih.</p>
          ) : (
            filteredSoal.map((s, idx) => (
              <div key={s.id} className="pt-4 first:pt-0">
                <div className="flex justify-between items-start gap-2 mb-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded uppercase">
                      Kelas {s.kelas}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase ${
                        s.mapel === "Literasi" ? "bg-teal-50 text-teal-700" : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {s.mapel}
                    </span>
                    <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 text-[9px] font-bold rounded uppercase">
                      {s.difficulty}
                    </span>
                    <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded uppercase border ${
                      s.questionType === "ESAI" ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-sky-50 text-sky-850 border-sky-150"
                    }`}>
                      {s.questionType === "ESAI" ? "📝 ESAI" : "📊 pilihan ganda"}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteSoal(s.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Hapus soal ini"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs font-bold text-slate-800 mb-2 leading-relaxed">{s.questionText}</p>
                {s.imageUrl && (
                  <div className="my-2 rounded-lg overflow-hidden border border-slate-100 max-w-xs flex items-center justify-center p-0.5 bg-slate-50">
                    <img
                      src={s.imageUrl}
                      alt="Ilustrasi soal"
                      className="max-h-24 object-contain rounded"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                {s.questionType === "ESAI" || !s.options || s.options.length === 0 ? (
                  <div className="bg-amber-50/20 border border-amber-150 p-2.5 rounded-lg mb-2 text-[10px] leading-relaxed">
                    <span className="font-extrabold text-amber-800 block mb-0.5">🔑 Model Jawaban Terbaik:</span>
                    <p className="text-slate-700 font-medium italic">{s.correctAnswer}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-1.5 mb-2">
                    {s.options.map((opt, oIdx) => {
                      const isCorrect = opt.trim().startsWith(s.correctAnswer);
                      return (
                        <div
                          key={oIdx}
                          className={`text-[10px] px-2 py-1 rounded border ${
                            isCorrect ? "bg-emerald-50 font-semibold border-emerald-150 text-emerald-800" : "bg-slate-50/50 text-slate-500"
                          }`}
                        >
                          {opt}
                        </div>
                      );
                    })}
                  </div>
                )}
                <p className="text-[10px] text-slate-400 italic font-medium">Indikator: {s.indicator}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
