import React, { useState, useEffect } from "react";
import { 
  Award, 
  Sparkles, 
  Download, 
  Trash2, 
  Printer, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle,
  FileText,
  UserCheck,
  Briefcase,
  TrendingUp,
  Activity,
  ArrowRight,
  ShieldAlert
} from "lucide-react";
import { Guru, TeacherPKG, CompetencyScore } from "../types";

interface AdminPKGProps {
  guruList: Guru[];
  jadwalRefleksiList: any[];
}

export default function AdminPKG({ guruList = [], jadwalRefleksiList = [] }: AdminPKGProps) {
  // Persistence state
  const [pkgHistory, setPkgHistory] = useState<TeacherPKG[]>(() => {
    try {
      const saved = localStorage.getItem("ais_pkg_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("ais_pkg_history", JSON.stringify(pkgHistory));
    } catch (e) {}
  }, [pkgHistory]);

  // Form Inputs
  const [selectedGuruId, setSelectedGuruId] = useState("");
  const [pangkatGolongan, setPangkatGolongan] = useState("Penata Muda, III/a");
  const [jabatan, setJabatan] = useState("Guru Pertama");
  const [tahun, setTahun] = useState<number>(new Date().getFullYear());
  const [tanggalPenilaian, setTanggalPenilaian] = useState(() => new Date().toISOString().split("T")[0]);
  const [penilaiNama, setPenilaiNama] = useState(() => localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.");
  
  // 14 Kompetensi state
  const [scores, setScores] = useState<CompetencyScore[]>(() => {
    return Array.from({ length: 14 }, (_, i) => ({
      id: i + 1,
      score: 3, // Default score 3
      catatan: ""
    }));
  });

  const [expandedComp, setExpandedComp] = useState<number | null>(null);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiTip, setAiTip] = useState("");
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedPkgForPrint, setSelectedPkgForPrint] = useState<TeacherPKG | null>(null);

  // Sync Pangkat/Jabatan if guru is chosen
  const activeGuru = guruList.find(g => g.id === selectedGuruId);

  // 14 Competencies data
  const competentiesDetails = [
    { id: 1, domain: "PEDAGOGIK", name: "Menguasai karakteristik peserta didik", desc: "Mampu mengidentifikasi potensi, latar belakang, dan hambatan spiritual/fisik murid untuk mendiferensiasi pengajaran." },
    { id: 2, domain: "PEDAGOGIK", name: "Menguasai teori belajar & prinsip pembelajaran mendidik", desc: "Menerapkan metode aktif, interaktif, dan kreatif yang berpusat pada dinamika tumbuh kembang kognitif." },
    { id: 3, domain: "PEDAGOGIK", name: "Pengembangan kurikulum", desc: "Mampu memodifikasi silabus, tujuan belajar, dan materi ajar sesuai standar relevansi madrasah." },
    { id: 4, domain: "PEDAGOGIK", name: "Kegiatan pembelajaran yang mendidik", desc: "Mengelola kelas dengan aman, religius, beradab mulia, serta menginspirasi antusiasme belajar siswa." },
    { id: 5, domain: "PEDAGOGIK", name: "Memahami dan mengembangkan potensi", desc: "Aktif mengenali talenta unik anak serta membantu mengatasi keterlambatan melalui bimbingan klinis." },
    { id: 6, domain: "PEDAGOGIK", name: "Komunikasi dengan peserta didik", desc: "Menggunakan tutur kata yang santun, memotivasi, penuh kasih sayang Islami, serta memicu respon dua arah." },
    { id: 7, domain: "PEDAGOGIK", name: "Penyelenggaraan penilaian dan evaluasi", desc: "Merancang instrumen penilaian proses & akhir secara adil, transparan, dan terukur berdasarkan profil AKMI." },
    { id: 8, domain: "KEPRIBADIAN", name: "Bertindak sesuai norma agama, hukum, sosial, & budaya", desc: "Menghayati nilai keislaman, berkepribadian luhur, taah asas hukum, serta bangga berkebangsaan Indonesia." },
    { id: 9, domain: "KEPRIBADIAN", name: "Menunjukkan pribadi dewasa & teladan", desc: "Menjadi model perilaku (uswatun hasanah) bagi siswa, rekan kerja, dan di lingkungan masyarakat madrasah." },
    { id: 10, domain: "KEPRIBADIAN", name: "Etos kerja & tanggung jawab yang tinggi", desc: "Memiliki keandalan berkomitmen tinggi, rajin masuk, penuh perhatian kepada sekolah, dan bangkit membela profesi guru." },
    { id: 11, domain: "SOSIAL", name: "Bersikap inklusif, obyektif, & tidak diskriminatif", desc: "Memperlakukan semua murid setara tanpa memihak suku, agama, gender, ataupun status sosial ekonomi keluarga." },
    { id: 12, domain: "SOSIAL", name: "Komunikasi dengan sesama pendidik, walimurid, & publik", desc: "Membina kerja sama yang harmonis, toleran, produktif, dengan komite madrasah serta rekan sejawat." },
    { id: 13, domain: "PROFESIONAL", name: "Penguasaan materi & struktur konsep bidang keilmuan", desc: "Memahami teori dan struktur konseptual kurikuler secara mendalam serta mengaitkannya dengan kehidupan kontekstual anak." },
    { id: 14, domain: "PROFESIONAL", name: "Mengembangkan keprofesian melalui tindakan reflektif", desc: "Mengevaluasi diri sendiri secara berkala, terbuka terhadap saran, serta meningkatkan profesionalitas melalui diklat." }
  ];

  // Scoring Logic Helper
  const totalSkor = scores.reduce((sum, item) => sum + item.score, 0);
  const nilaiSkala100 = parseFloat(((totalSkor / 56) * 100).toFixed(2));

  // Determine Category based on Ditjen Pendis Kemenag Standard
  let kategori: "AMAT BAIK" | "BAIK" | "CUKUP" | "SEDANG" | "KURANG" = "CUKUP";
  let angkaKreditPersen = 75;

  if (nilaiSkala100 >= 91) {
    kategori = "AMAT BAIK";
    angkaKreditPersen = 125;
  } else if (nilaiSkala100 >= 76) {
    kategori = "BAIK";
    angkaKreditPersen = 100;
  } else if (nilaiSkala100 >= 61) {
    kategori = "CUKUP";
    angkaKreditPersen = 75;
  } else if (nilaiSkala100 >= 51) {
    kategori = "SEDANG";
    angkaKreditPersen = 50;
  } else {
    kategori = "KURANG";
    angkaKreditPersen = 25;
  }

  // Handle Score Pick
  const handleSetScore = (id: number, val: number) => {
    setScores(prev => prev.map(s => s.id === id ? { ...s, score: val } : s));
  };

  // Handle Note Input
  const handleSetNote = (id: number, text: string) => {
    setScores(prev => prev.map(s => s.id === id ? { ...s, catatan: text } : s));
  };

  // call server-side AI PKG evaluation
  const handleGenerateAI = async () => {
    if (!selectedGuruId) {
      alert("Silakan pilih guru terlebih dahulu sebelum memanggil AI.");
      return;
    }
    setIsLoadingAI(true);
    setAiTip("");

    const targetGuru = guruList.find(g => g.id === selectedGuruId);
    
    // gathering recent reflection answers
    const relatedReflections = jadwalRefleksiList.filter(
      r => (r.guruId === selectedGuruId || r.guruId === "Semua Guru") && r.status === "Selesai"
    );

    try {
      const response = await fetch("/api/gemini/generate-pkg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaGuru: targetGuru?.nama || "Guru Madrasah",
          mapelInduk: targetGuru?.mapelInduk || "Guru Kelas",
          nip: targetGuru?.nip || "-",
          reflections: relatedReflections
        })
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.scores)) {
        // map AI scores
        const incomingScores: CompetencyScore[] = data.scores.map((s: any) => ({
          id: Number(s.id),
          score: Math.min(4, Math.max(1, Number(s.score))),
          catatan: s.catatan || ""
        }));

        // sorting to match 1-14 template sequence
        const fullySorted = Array.from({ length: 14 }, (_, i) => {
          const matched = incomingScores.find(x => x.id === (i + 1));
          return matched || { id: i + 1, score: 3, catatan: "" };
        });

        setScores(fullySorted);
        setAiTip(data.fallback ? "Koneksi simulasi cerdas terpasang mandiri (Fallback Mode)." : "Saran penilaian PKG berhasil dihitung cerdas oleh Google Gemini.");
      } else {
        alert("Gagal memanggil layanan AI, dialihkan ke model statis.");
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || "";
      if (errMsg.includes("Unexpected token") || errMsg.includes("is not valid JSON") || errMsg.includes("JSON.parse") || errMsg.includes("Unexpected end of JSON")) {
        alert("Fitur AI PKG tidak dapat dijalankan karena aplikasi di-deploy di platform statis (seperti GitHub Pages) tanpa backend Node.js. Silakan deploy menggunakan tombol 'Deploy' atau 'Share' di dalam Google AI Studio Build untuk mengaktifkan AI Gemini.");
      } else {
        alert("Terjadi kegagalan komunikasi AI. Gunakan pengisian nilai manual.");
      }
    } finally {
      setIsLoadingAI(false);
    }
  };

  // Save Record
  const handleSavePKG = () => {
    if (!selectedGuruId) {
      alert("Harap pilih guru terlebih dahulu!");
      return;
    }

    const targetGuru = guruList.find(g => g.id === selectedGuruId);
    if (!targetGuru) return;

    const newPKG: TeacherPKG = {
      id: "PKG_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      guruId: selectedGuruId,
      namaGuru: targetGuru.nama,
      nipGuru: targetGuru.nip || "-",
      pangkatGolongan,
      jabatan,
      tahun,
      tanggalPenilaian,
      penilaiNama,
      scores,
      totalSkor,
      nilaiSkala100,
      kategori,
      angkaKreditPersen
    };

    setPkgHistory(prev => [newPKG, ...prev]);
    alert(`Hasil PKG untuk ${targetGuru.nama} tahun ${tahun} berhasil disimpan secara permanen ke pangkalan data!`);
  };

  const handleDeletePkg = (id: string) => {
    if (confirm("Apakah Anda yakin ingin menghapus data PKG ini secara permanen? Tindakan ini tidak dapat dibatalkan.")) {
      setPkgHistory(prev => prev.filter(p => p.id !== id));
      if (selectedPkgForPrint?.id === id) {
        setSelectedPkgForPrint(null);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200" id="admin-pkg-workspace">
      {/* Top Banner Overview */}
      <div className="bg-gradient-to-r from-teal-950 to-emerald-950 p-6 md:p-8 rounded-2xl text-white border border-teal-900 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1.5">
          <span className="px-2.5 py-0.5 bg-emerald-800 text-emerald-200 text-[10px] font-black rounded uppercase tracking-wider">
            Standard Ditjen Pendis Kemenag RI
          </span>
          <h3 className="text-xl md:text-2xl font-bold tracking-tight">
            Penilaian Kinerja Guru (PKG) Madrasah
          </h3>
          <p className="text-xs text-teal-200/80 leading-relaxed max-w-2xl">
            Lakukan penilaian kinerja berkala guru secara transparan dan berkeadilan. Modul ini terintegrasi dengan 14 kriteria Ditjen Pendidikan Islam - Kementerian Agama untuk menghitung angka kredit jabatan fungsional keguruan secara presisi didukung asisten AI.
          </p>
        </div>
        <div className="bg-teal-900/40 p-4 rounded-xl border border-teal-850/60 shrink-0 text-center md:text-left">
          <p className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wide">STATUS INFORMASI</p>
          <p className="text-xs font-semibold mt-1">● Database Terstruktur & Kokoh</p>
          <p className="text-[10px] text-teal-300/60 mt-0.5">Tersimpan Permanen di Workspace</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Assessment Form */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Section 1: Teacher Selection & Meta */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">1. Identitas Guru & Pejabat Penilai</h4>
                <p className="text-xs text-slate-400 mt-0.5">Pilih guru dan masukkan data pangkat/jabatan formal pelaporan.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nama Guru yang Dinilai</label>
                <select
                  id="pkg-select-guru"
                  value={selectedGuruId}
                  onChange={(e) => setSelectedGuruId(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all font-semibold text-slate-700"
                >
                  <option value="">-- Pilih Guru Madrasah --</option>
                  {guruList.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.nama} ({g.nip ? `NIP ${g.nip}` : "Belum ada NIP"}) - {g.mapelInduk}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Tahun Penilaian</label>
                <select
                  id="pkg-select-tahun"
                  value={tahun}
                  onChange={(e) => setTahun(Number(e.target.value))}
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all font-semibold text-slate-700"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pangkat / Golongan Ruang</label>
                <select
                  id="pkg-select-pangkat"
                  value={pangkatGolongan}
                  onChange={(e) => setPangkatGolongan(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all font-semibold text-slate-700"
                >
                  <option value="Penata Muda, III/a">Penata Muda, III/a</option>
                  <option value="Penata Muda Tingkat I, III/b">Penata Muda Tingkat I, III/b</option>
                  <option value="Penata, III/c">Penata, III/c</option>
                  <option value="Penata Tingkat I, III/d">Penata Tingkat I, III/d</option>
                  <option value="Pembina, IV/a">Pembina, IV/a</option>
                  <option value="Pembina Tingkat I, IV/b">Pembina Tingkat I, IV/b</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Jabatan Fungsional Guru</label>
                <select
                  id="pkg-select-jabatan"
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all font-semibold text-slate-700"
                >
                  <option value="Guru Pertama">Guru Pertama (Golongan III/a - III/b)</option>
                  <option value="Guru Muda">Guru Muda (Golongan III/c - III/d)</option>
                  <option value="Guru Madya">Guru Madya (Golongan IV/a - IV/b)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Tanggal Penilaian</label>
                <input
                  id="pkg-input-tanggal"
                  type="date"
                  value={tanggalPenilaian}
                  onChange={(e) => setTanggalPenilaian(e.target.value)}
                  className="w-full text-xs py-2 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all text-slate-700"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Kepala Madrasah / Penilai</label>
                <input
                  id="pkg-input-penilai"
                  type="text"
                  value={penilaiNama}
                  onChange={(e) => setPenilaiNama(e.target.value)}
                  placeholder="Nama Kepala Madrasah..."
                  className="w-full text-xs py-2 px-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all text-slate-700 font-medium"
                />
              </div>
            </div>

            {/* Smart Gemini Booster */}
            {selectedGuruId && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-800">
                    <Sparkles className="w-4 h-4 text-teal-600 animate-spin" />
                    <span>Asisten Penilaian Cerdas PKG</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Otomatisasi pengisian draf skor 14 kompetensi beserta narasinya berdasarkan portofolio & evaluasi diri {activeGuru?.nama} menggunakan AI.
                  </p>
                </div>
                
                <button
                  id="pkg-btn-ai"
                  onClick={handleGenerateAI}
                  disabled={isLoadingAI}
                  className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-[11px] rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isLoadingAI ? (
                    <>Menganalisis Data...</>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> Rekomendasikan via AI
                    </>
                  )}
                </button>
              </div>
            )}
            
            {aiTip && (
              <div className="p-3 bg-teal-50 border border-teal-100 text-teal-800 text-[11px] rounded-xl font-medium">
                {aiTip}
              </div>
            )}
          </div>

          {/* Section 2: 14 Competencies Grid Sheet */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">2. Lembar Nilai 14 Kompetensi Guru</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Berikan penilaian angka 1 (kurang) hingga 4 (amat baik) untuk masing-masing kriteria.</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-500 font-semibold bg-slate-50 py-1 px-3 rounded-full">
                Skor Saat Ini: <strong className="text-emerald-700 text-xs">{totalSkor}</strong> / 56
              </span>
            </div>

            {/* List of competencies grouped by Domain */}
            <div className="space-y-3">
              {competentiesDetails.map((comp) => {
                const itemScoreState = scores.find(s => s.id === comp.id) || { id: comp.id, score: 3, catatan: "" };
                const isExpanded = expandedComp === comp.id;

                let domainColors = "bg-sky-50 text-sky-800 border-sky-100";
                if (comp.domain === "KEPRIBADIAN") domainColors = "bg-amber-50 text-amber-800 border-amber-100";
                else if (comp.domain === "SOSIAL") domainColors = "bg-rose-50 text-rose-800 border-rose-100";
                else if (comp.domain === "PROFESIONAL") domainColors = "bg-violet-50 text-violet-800 border-violet-100";

                return (
                  <div 
                    key={comp.id} 
                    className={`border rounded-xl transition-all ${
                      isExpanded ? "border-emerald-500 shadow-sm bg-emerald-50/[0.04]" : "border-slate-100 hover:border-slate-200"
                    }`}
                  >
                    {/* Header trigger */}
                    <div 
                      onClick={() => setExpandedComp(isExpanded ? null : comp.id)}
                      className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer select-none"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                          {comp.id}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[9px] px-1.5 py-0.2 border rounded-md font-bold uppercase tracking-wide shrink-0 ${domainColors}`}>
                              {comp.domain}
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-800 tracking-tight mt-1">{comp.name}</h5>
                        </div>
                      </div>

                      {/* Right rating view */}
                      <div className="flex items-center gap-4 self-end sm:self-auto">
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSetScore(comp.id, num);
                              }}
                              className={`w-7 h-7 rounded-lg text-xs font-black flex items-center justify-center transition-all ${
                                itemScoreState.score === num 
                                  ? "bg-emerald-600 text-white shadow-sm scale-110" 
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                              }`}
                            >
                              {num}
                            </button>
                          ))}
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </div>
                    </div>

                    {/* Expandable note & criteria criteria details */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 border-t border-dashed border-slate-100 bg-slate-50/50 rounded-b-xl space-y-3 text-xs animate-in slide-in-from-top-1 duration-150">
                        <div className="p-3 bg-white border border-slate-100 rounded-lg text-slate-500 italic leading-relaxed text-[11px]">
                          <strong>Indikator Evaluasi Resmi:</strong> {comp.desc}
                        </div>
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Catatan & Fakta Hasil Pengamatan / Supervisi</label>
                          <textarea
                            id={`comp-catatan-${comp.id}`}
                            rows={2}
                            placeholder="Tuliskan bukti konkrit, tindak kerja, atau catatan kualitatif hasil supervisi kelas mendasar..."
                            value={itemScoreState.catatan}
                            onChange={(e) => handleSetNote(comp.id, e.target.value)}
                            className="w-full text-xs py-2 px-3 bg-white border border-slate-200 focus:border-emerald-600 rounded-lg focus:outline-none transition-all text-slate-700"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Action Trigger Save */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-[11px] text-slate-400 italic">
                Pastikan seluruh skor 14 kriteria telah divalidasi sesua fakta lapangan sebelum menyimpan dokumen.
              </p>
              <button
                id="pkg-btn-save"
                onClick={handleSavePKG}
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" /> Simpan Hasil PKG Permanen
              </button>
            </div>
          </div>

        </div>

        {/* Right Side: Resume, Conversion Table and History */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Section 3: Value Resume Cards */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-2xl text-white border border-slate-800 space-y-6 shadow-sm">
            <div className="border-b border-white/10 pb-4">
              <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest">Kalkulasi Konversi Hasil</span>
              <h4 className="text-sm font-semibold tracking-tight uppercase mt-0.5">Konversi & Angka Kredit PKG</h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-xl border border-white/[0.04]">
                <p className="text-[9px] text-slate-400 uppercase tracking-wider">Total Skor Resmi</p>
                <p className="text-2xl font-black text-emerald-400 mt-1">{totalSkor} / <span className="text-xs text-slate-500">56</span></p>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/[0.04]">
                <p className="text-[9px] text-slate-400 uppercase tracking-wider">Skor Skala 100</p>
                <p className="text-2xl font-black text-emerald-400 mt-1">{nilaiSkala100}</p>
              </div>
            </div>

            {/* Grade Category Callout */}
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-900/60 text-center">
              <p className="text-[9px] text-emerald-300 font-extrabold uppercase tracking-widest">NILAI SEBUTAN (MUTU KINERJA)</p>
              <p className="text-xl font-extrabold text-emerald-400 uppercase tracking-tight mt-1">{kategori}</p>
              <div className="h-px bg-emerald-900 my-2"></div>
              <p className="text-xs text-slate-300">
                Persentase Angka Kredit: <strong className="text-white font-bold">{angkaKreditPersen}% AK</strong>
              </p>
            </div>

            {/* Ditjen Pendis Reference Guidelines */}
            <div className="space-y-2 text-[10px] text-slate-400">
              <p className="font-bold text-slate-300 uppercase tracking-wider text-[9px] mb-1">Pedoman Konversi Angka Kredit Ditjen Pendis:</p>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span>Amat Baik (91 - 100)</span>
                <strong className="text-white font-semibold">125% AK</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span>Baik (76 - 90)</span>
                <strong className="text-white font-semibold">100% AK</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span>Cukup (61 - 75)</span>
                <strong className="text-white font-semibold">75% AK</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-white/5">
                <span>Sedang (51 - 60)</span>
                <strong className="text-white font-semibold">50% AK</strong>
              </div>
              <div className="flex justify-between py-1">
                <span>Kurang (&lt; 50)</span>
                <strong className="text-white font-semibold">25% AK</strong>
              </div>
            </div>
          </div>

          {/* Section 4: History list of saved PKG records */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-6">
            <div className="pb-4 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">3. Riwayat Hasil PKG Tersimpan</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Daftar arsip PKG terverifikasi di database lokal.</p>
              </div>
              <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-800 font-extrabold text-[10px] flex items-center justify-center">
                {pkgHistory.length}
              </span>
            </div>

            {pkgHistory.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-500 font-medium mt-2">Belum ada arsip penilaian kinerja guru.</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Selesaikan form di samping untuk menyimpan rekap.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {pkgHistory.map((historyItem) => {
                  const isPrinted = selectedPkgForPrint?.id === historyItem.id;
                  
                  return (
                    <div 
                      key={historyItem.id} 
                      className={`p-3.5 rounded-xl border text-xs transition-all ${
                        isPrinted ? "border-emerald-500 bg-emerald-50/20" : "border-slate-100 bg-white hover:border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="font-extrabold text-slate-800">{historyItem.namaGuru}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Tahun {historyItem.tahun} • Pangkat: {historyItem.pangkatGolongan}</p>
                          <p className="text-[9px] text-slate-400">Diuji pada {historyItem.tanggalPenilaian}</p>
                        </div>
                        <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase ${
                          historyItem.kategori === "AMAT BAIK" 
                            ? "bg-teal-50 text-teal-700 border border-teal-100" 
                            : historyItem.kategori === "BAIK" 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}>
                          {historyItem.totalSkor} ({historyItem.angkaKreditPersen}%)
                        </span>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-between items-center gap-2">
                        <button
                          id={`pkg-btn-print-${historyItem.id}`}
                          onClick={() => setSelectedPkgForPrint(isPrinted ? null : historyItem)}
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-lg cursor-pointer transition-colors flex items-center gap-1 ${
                            isPrinted 
                              ? "bg-slate-800 text-white" 
                              : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                          }`}
                        >
                          <Printer className="w-3 h-3" /> {isPrinted ? "Tutup Cetak" : "Cetak Laporan"}
                        </button>
                        
                        <button
                          id={`pkg-btn-delete-${historyItem.id}`}
                          onClick={() => handleDeletePkg(historyItem.id)}
                          className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded transition-all cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Printable Kemenag PKG Document Panel */}
      {selectedPkgForPrint && (
        <div className="bg-white p-6 md:p-10 rounded-2xl border-2 border-slate-300 shadow-lg space-y-8 animate-in zoom-in-95 duration-150">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200">
            <div>
              <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">📄 Dokumen Cetak Penilaian Kinerja Guru (Ditjen Pendis Kemenag)</h4>
              <p className="text-xs text-slate-400 mt-0.5">Gunakan tombol print browser untuk mencetak sertifikat resmi.</p>
            </div>
            <button
              id="pkg-trigger-print"
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs uppercase tracking-wider rounded-lg flex items-center gap-2 cursor-pointer shadow"
            >
              <Printer className="w-4 h-4" /> Cetak Sekarang
            </button>
          </div>

          {/* Official Sheet Format */}
          <div className="p-8 border border-slate-300 bg-white max-w-4xl mx-auto space-y-8 text-xs text-slate-800 font-sans leading-relaxed" id="official-pkg-printable">
            
            {/* Header Kemenag */}
            <div className="text-center space-y-1.5 border-b-2 border-double border-slate-500 pb-4">
              <p className="font-extrabold text-sm uppercase tracking-wide">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
              <p className="font-bold text-xs uppercase tracking-normal">KANTOR KEMENTERIAN AGAMA KABUPATEN SUMBA TIMUR</p>
              <p className="text-xs font-semibold uppercase">{localStorage.getItem("ais_madrasah_name") || "MADRASAH IBTIDAIYAH NEGERI 1 CEMERLANG"}</p>
              <p className="text-[10px] text-slate-500 italic mt-0.5">Alamat Jalan Lintas Melolo, Kaliuda, Sumba Timur, Nusa Tenggara Timur</p>
            </div>

            {/* Document Title */}
            <div className="text-center space-y-1">
              <h3 className="font-black text-xs uppercase tracking-wider border-b border-slate-300 inline-block pb-0.5">
                LAPORAN HASIL PENILAIAN KINERJA GURU (PKG)
              </h3>
              <p className="text-[10px] font-semibold text-slate-500">TAHUN ANGGARAN: {selectedPkgForPrint.tahun}</p>
            </div>

            {/* Metadata Tables */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Assessed Guru details */}
              <div className="space-y-2 border border-slate-200 p-4 rounded-xl">
                <p className="font-bold text-slate-900 border-b border-slate-100 pb-1 uppercase text-[10px]">A. GURU YANG DINILAI</p>
                <table className="w-full text-left">
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">1. Nama Lengkap</td>
                      <td className="py-1 font-bold text-slate-800">{selectedPkgForPrint.namaGuru}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">2. NIP / PegID</td>
                      <td className="py-1 font-bold text-slate-800">{selectedPkgForPrint.nipGuru}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">3. Pangkat, Gol. Ruang</td>
                      <td className="py-1 text-slate-700">{selectedPkgForPrint.pangkatGolongan}</td>
                    </tr>
                    <tr>
                      <td className="py-1 text-[10px] text-slate-500 font-medium">4. Jabatan Fungsional</td>
                      <td className="py-1 text-slate-700">{selectedPkgForPrint.jabatan}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Evaluator details */}
              <div className="space-y-2 border border-slate-200 p-4 rounded-xl">
                <p className="font-bold text-slate-900 border-b border-slate-100 pb-1 uppercase text-[10px]">B. PEJABAT PENILAI</p>
                <table className="w-full text-left">
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">1. Nama Lengkap</td>
                      <td className="py-1 font-bold text-slate-800">{selectedPkgForPrint.penilaiNama}</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">2. Jabatan/Pekerjaan</td>
                      <td className="py-1 text-slate-700">Kepala Madrasah</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="py-1 text-[10px] text-slate-500 font-medium">3. Tempat Tugas</td>
                      <td className="py-1 text-slate-700">{localStorage.getItem("ais_madrasah_name") || "MIS Al-Jihad Kaliuda"}</td>
                    </tr>
                    <tr>
                      <td className="py-1 text-[10px] text-slate-500 font-medium">4. Tanggal Penilaian</td>
                      <td className="py-1 text-slate-700">{selectedPkgForPrint.tanggalPenilaian}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Assessment Grid */}
            <div className="space-y-3">
              <p className="font-bold text-slate-900 uppercase text-[10px]">C. REKAPITULASI HASIL SKOR KOMPETENSI</p>
              
              <table className="w-full border-collapse border border-slate-300 text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300">
                    <th className="p-2 border-r border-slate-300 font-bold text-[10px] text-slate-700 w-12 text-center">NO</th>
                    <th className="p-2 border-r border-slate-300 font-bold text-[10px] text-slate-700">KOMPETENSI / INDIKATOR UTAMA</th>
                    <th className="p-2 border-r border-slate-300 font-bold text-[10px] text-slate-700 text-center w-24">NILAI (1-4)</th>
                    <th className="p-2 font-bold text-[10px] text-slate-700">DESKRIPSI CATATAN PENILAI</th>
                  </tr>
                </thead>
                <tbody>
                  {competentiesDetails.map((detailsItem) => {
                    const scoreObj = selectedPkgForPrint.scores.find(s => s.id === detailsItem.id) || { id: detailsItem.id, score: 3, catatan: "" };
                    return (
                      <tr key={detailsItem.id} className="border-b border-slate-200">
                        <td className="p-2 border-r border-slate-200 text-center text-slate-500 font-medium">{detailsItem.id}</td>
                        <td className="p-2 border-r border-slate-200">
                          <p className="font-semibold text-slate-800">{detailsItem.name}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5 uppercase tracking-wider font-bold">{detailsItem.domain}</p>
                        </td>
                        <td className="p-2 border-r border-slate-200 text-center font-extrabold text-slate-800 bg-slate-50">{scoreObj.score}</td>
                        <td className="p-2 text-slate-600 text-[10px] leading-relaxed italic">{scoreObj.catatan || "-"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Calculations and Official Conversion Scale */}
            <div className="border border-slate-300 p-5 rounded-xl space-y-4 bg-slate-50/60">
              <p className="font-bold text-slate-900 uppercase text-[10px] border-b border-slate-200 pb-1">D. PERHITUNGAN PRESTASI DAN ANGKA KREDIT</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Total Skor PKG</p>
                  <p className="text-xl font-extrabold text-slate-800 mt-1">{selectedPkgForPrint.totalSkor} / 56</p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Nilai Konversi (100)</p>
                  <p className="text-xl font-extrabold text-slate-800 mt-1">{selectedPkgForPrint.nilaiSkala100}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <p className="text-[9px] text-slate-400 font-bold uppercase">Predikat / Kinerja</p>
                  <p className="text-xl font-extrabold text-emerald-700 mt-1">{selectedPkgForPrint.kategori}</p>
                </div>
              </div>

              <div className="text-[10px] leading-relaxed text-slate-600 space-y-1">
                <p>● Sesuai dengan Peraturan Menteri Agama dan Petunjuk Teknis Ditjen Pendis Kementerian Agama RI.</p>
                <p>● Dengan Predikat Kinerja <strong className="text-slate-800 uppercase font-black">{selectedPkgForPrint.kategori}</strong>, maka persentase penyaluran angka kredit tahunan fungsional guru adalah sebesar <strong className="text-slate-800 font-extrabold">{selectedPkgForPrint.angkaKreditPersen}%</strong>.</p>
              </div>
            </div>

            {/* Signatures Footer */}
            <div className="pt-8">
              <div className="grid grid-cols-2 gap-8 text-center">
                <div className="space-y-16">
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Pegawai Guru yang Dinilai,</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-800 border-b border-slate-300 inline-block pb-0.5">{selectedPkgForPrint.namaGuru}</p>
                    <p className="text-[10px] text-slate-400">NIP / PegID. {selectedPkgForPrint.nipGuru}</p>
                  </div>
                </div>

                <div className="space-y-16">
                  <div>
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Pejabat / Kepala Madrasah Penilai,</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-800 border-b border-slate-300 inline-block pb-0.5">{selectedPkgForPrint.penilaiNama}</p>
                    <p className="text-[10px] text-slate-400">NIP / Jabatan. Kepala Madrasah</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
