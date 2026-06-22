import React, { useState } from "react";
import { Guru, JadwalRefleksi, JadwalSupervisi, Siswa, HasilUjian, InstrumentConfig, HistoryRTL, TeacherSupervisi, TeacherPKG, TagihanUkg, PengumpulanUkg } from "../types";
import { 
  LogOut, 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  BookOpen, 
  Users, 
  ArrowRight, 
  MessageSquare,
  Award,
  Sparkles,
  ChevronDown,
  UserCheck,
  User,
  ClipboardList,
  Map,
  ShieldAlert,
  UserCheck2,
  FileCheck2,
  Bookmark,
  TrendingUp,
  School,
  Heart,
  Download,
  Upload,
  ExternalLink,
  Youtube
} from "lucide-react";
import AdminLaporan from "./AdminLaporan";
import { 
  downloadGuruRekomendasiWord, 
  printGuruRekomendasiPDF, 
  downloadRtlKamadWord, 
  printRtlKamadPDF 
} from "../utils/reportGenerator";

interface GuruDashboardProps {
  activeGuru: Guru;
  jadwalRefleksiList: JadwalRefleksi[];
  jadwalSupervisiList: JadwalSupervisi[];
  siswaList: Siswa[];
  hasilList: HasilUjian[];
  onCompleteRefleksi: (
    id: string, 
    catatan: string, 
    instrumentType?: "LIKERT" | "ESAI" | "RATING", 
    jawabanInstrument?: Record<string, string | number>
  ) => void;
  onLogout: () => void;
  activeInstrument?: InstrumentConfig;
  instrumentList?: InstrumentConfig[];
  historyList?: HistoryRTL[];
  onDeleteHasil?: (id: string) => void;
  tagihanUkgList?: TagihanUkg[];
  pengumpulanUkgList?: PengumpulanUkg[];
  onKirimPengumpulanUkg?: (tagihanId: string, docLink: string, ytLink: string, gId: string, gNama: string) => void;
}

const isScheduleStarted = (tanggal: string, waktuMulai: string): boolean => {
  try {
    const dateParts = tanggal.split("-").map(Number);
    if (dateParts.length !== 3) return true; // fallback
    
    const timeParts = waktuMulai.split(":").map(Number);
    if (timeParts.length < 2) return true; // fallback
    
    const now = new Date();
    const startDate = new Date(
      dateParts[0],
      dateParts[1] - 1,
      dateParts[2],
      timeParts[0],
      timeParts[1] || 0,
      0
    );
    
    return now >= startDate;
  } catch (e) {
    return true; // fallback
  }
};

export default function GuruDashboard({
  activeGuru,
  jadwalRefleksiList = [],
  jadwalSupervisiList = [],
  siswaList = [],
  hasilList = [],
  onCompleteRefleksi,
  onLogout,
  activeInstrument,
  instrumentList = [],
  historyList = [],
  onDeleteHasil,
  tagihanUkgList = [],
  pengumpulanUkgList = [],
  onKirimPengumpulanUkg
}: GuruDashboardProps) {
  // Navigation Tab State
  const [activeTab, setActiveTab ] = useState<"AGENDA" | "PETA_SISWA" | "REKOMENDASI" | "PROFIL" | "HASIL_SUPERVISI" | "HASIL_PKG" | "UKG">("AGENDA");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const pendingUkgCount = tagihanUkgList.filter(
    (t) => !pengumpulanUkgList.some((p) => p.tagihanId === t.id && p.guruId === activeGuru.id)
  ).length;

  // Load history lists from localStorage and filter for this teacher
  const [supervisiHistory, setSupervisiHistory] = useState<TeacherSupervisi[]>(() => {
    try {
      const saved = localStorage.getItem("ais_supervisi_history");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [pkgHistory, setPkgHistory] = useState<TeacherPKG[]>(() => {
    try {
      const saved = localStorage.getItem("ais_pkg_history");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Highlight detail view states
  const [selectedSupervisiDetail, setSelectedSupervisiDetail] = useState<TeacherSupervisi | null>(null);
  const [selectedPkgDetail, setSelectedPkgDetail] = useState<TeacherPKG | null>(null);

  // Form state for ukg submissions: tagihanId -> { dokumenLink, videoLink, isOpen }
  const [ukgFormState, setUkgFormState] = useState<Record<string, { dokumenLink: string; videoLink: string; isOpen: boolean }>>({});

  // Auto-reload histories upon changing tabs to pull latest updates
  React.useEffect(() => {
    try {
      const savedSv = localStorage.getItem("ais_supervisi_history");
      if (savedSv) setSupervisiHistory(JSON.parse(savedSv));
      
      const savedPkg = localStorage.getItem("ais_pkg_history");
      if (savedPkg) setPkgHistory(JSON.parse(savedPkg));
    } catch (e) {
      console.error("Critical dashboard reload fail:", e);
    }
  }, [activeTab]);

  // States for reflection form
  const [selectedRefleksiId, setSelectedRefleksiId] = useState<string | null>(null);
  const [catatanInput, setCatatanInput] = useState("");
  const [jawabanInst, setJawabanInst] = useState<Record<string, string | number>>({});
  const [filterKelas, setFilterKelas] = useState(() => {
    // Attempt auto-guessing the class number the teacher is responsible for (e.g. "Guru Kelas 2" -> "2")
    const match = (activeGuru?.mapelInduk || "").match(/\d+/);
    return match ? match[0] : "Semua Kelas";
  });

  // Filter reflection agendas targeted to this teacher
  const reflectionAgendas = jadwalRefleksiList.filter(
    (ref) => ref.guruId === "Semua Guru" || ref.guruId === activeGuru.id
  );

  const mySupervisionSchedules = jadwalSupervisiList.filter(
    (sv) => sv.guruId === activeGuru.id
  );

  const pendingReflectionsCount = reflectionAgendas.filter((r) => r.status !== "Selesai").length;

  // Filter students based on teacher responsibility
  const relevantStudents = siswaList.filter((s) => {
    if (filterKelas === "Semua Kelas") return true;
    return s.kelas.charAt(0) === filterKelas || s.kelas.includes(filterKelas);
  });

  const handleOpenReflectionForm = (ref: JadwalRefleksi) => {
    const started = isScheduleStarted(ref.tanggal, ref.waktuMulai);
    if (!started && ref.status !== "Selesai") {
      return;
    }
    setSelectedRefleksiId(ref.id);
    setCatatanInput(ref.catatanRefleksi || "");
    setJawabanInst(ref.jawabanInstrument || {});
  };

  const handleSubmitReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRefleksiId) return;

    const currentItem = reflectionAgendas.find((r) => r.id === selectedRefleksiId);
    const resolvedInstrument = (currentItem && currentItem.instrumentId && instrumentList.length > 0)
      ? instrumentList.find(i => i.id === currentItem.instrumentId)
      : (currentItem ? (instrumentList.find(i => i.judul === currentItem.namaAgenda) || activeInstrument) : activeInstrument);

    onCompleteRefleksi(
      selectedRefleksiId, 
      catatanInput, 
      resolvedInstrument?.type, 
      jawabanInst
    );
    setSelectedRefleksiId(null);
    setCatatanInput("");
    setJawabanInst({});
  };

  // --- ANALISIS EVALUASI DIRI GURU SECARA OTOMATIS ---
  const completedReflections = reflectionAgendas.filter((r) => r.status === "Selesai");

  let scorePedagogik = 4.2;
  let scoreBudayaKerja = 4.0;
  let scoreSosial = 4.5;

  const customTriggers: string[] = [];

  if (completedReflections.length > 0) {
    let pedSum = 0, pedCount = 0;
    let budSum = 0, budCount = 0;
    let sosSum = 0, sosCount = 0;

    completedReflections.forEach((ref) => {
      const inst = (ref.instrumentId && instrumentList.length > 0)
        ? instrumentList.find(i => i.id === ref.instrumentId)
        : (instrumentList.find(i => i.judul === ref.namaAgenda) || activeInstrument);

      if (ref.jawabanInstrument) {
        Object.entries(ref.jawabanInstrument).forEach(([itemId, val]) => {
          const score = Number(val);
          if (!isNaN(score) && score > 0) {
            const itemText = inst?.items.find(it => it.id === itemId)?.text.toLowerCase() || "";
            
            if (itemText.includes("pedagogik") || itemText.includes("belajar") || itemText.includes("metode") || itemText.includes("literasi") || itemText.includes("numerasi") || itemText.includes("asesmen") || itemText.includes("murid") || itemText.includes("siswa")) {
              pedSum += score;
              pedCount++;
            } else if (itemText.includes("budaya") || itemText.includes("disiplin") || itemText.includes("waktu") || itemText.includes("kerja") || itemText.includes("madrasah") || itemText.includes("tugas") || itemText.includes("nip")) {
              budSum += score;
              budCount++;
            } else {
              sosSum += score;
              sosCount++;
            }
          }
        });
      }

      if (ref.catatanRefleksi) {
        const textLower = ref.catatanRefleksi.toLowerCase();
        if (textLower.includes("metode") || textLower.includes("pedagogik") || textLower.includes("materi") || textLower.includes("sulit") || textLower.includes("kurang paham")) {
          if (!customTriggers.includes("PEDAGOGIK")) customTriggers.push("PEDAGOGIK");
        }
        if (textLower.includes("disiplin") || textLower.includes("waktu") || textLower.includes("lambat") || textLower.includes("lelah") || textLower.includes("budaya") || textLower.includes("tertib") || textLower.includes("kosp")) {
          if (!customTriggers.includes("BUDAYA_KERJA")) customTriggers.push("BUDAYA_KERJA");
        }
        if (textLower.includes("ortu") || textLower.includes("orang tua") || textLower.includes("komunikasi") || textLower.includes("ribut") || textLower.includes("marah") || textLower.includes("emosi")) {
          if (!customTriggers.includes("SOSIAL")) customTriggers.push("SOSIAL");
        }
      }
    });

    if (pedCount > 0) {
      scorePedagogik = Number((pedSum / pedCount).toFixed(1));
    } else if (customTriggers.includes("PEDAGOGIK")) {
      scorePedagogik = 3.2; 
    }
    
    if (budCount > 0) {
      scoreBudayaKerja = Number((budSum / budCount).toFixed(1));
    } else if (customTriggers.includes("BUDAYA_KERJA")) {
      scoreBudayaKerja = 3.2; 
    }

    if (sosCount > 0) {
      scoreSosial = Number((sosSum / sosCount).toFixed(1));
    } else if (customTriggers.includes("SOSIAL")) {
      scoreSosial = 3.2; 
    }
  }

  // Pre-calculate averageScoreVal for display and download
  let totalSumVal = 0, totalCountVal = 0;
  completedReflections.forEach(ref => {
    if (ref.jawabanInstrument) {
      Object.values(ref.jawabanInstrument).forEach(val => {
        const num = Number(val);
        if (!isNaN(num) && num > 0) {
          totalSumVal += num;
          totalCountVal++;
        }
      });
    }
  });
  const averageScoreVal = totalCountVal > 0 ? (totalSumVal / totalCountVal).toFixed(1) : "Nilai Kualitatif";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Mobile Sidebar backdrop */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-xs transition-opacity md:hidden"
        />
      )}

      {/* LEFT SIDEBAR PANEL */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-emerald-950 text-emerald-50 flex flex-col justify-between border-r border-emerald-950 transform transition-transform duration-300 md:translate-x-0 md:relative md:flex shrink-0 select-none ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand/Profile Head */}
          <div className="p-6 border-b border-emerald-900/40 bg-emerald-1000/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-800/80 rounded-xl flex items-center justify-center font-bold text-white text-xl shadow-inner select-none">
                👨‍🏫
              </div>
              <div>
                <h1 className="text-xs font-black tracking-tight uppercase leading-tight text-white">
                  Portal Guru MI
                </h1>
                <p className="text-[9px] text-emerald-400 mt-0.5 uppercase tracking-[1.5px] font-bold">
                  DIAGNOSTIK CLOUD
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1">
            <span className="block text-[9px] uppercase tracking-widest text-emerald-500 font-black mb-3 px-2">
              MENU UTAMA
            </span>

            <button
              id="guru-sidebar-agenda"
              onClick={() => {
                setActiveTab("AGENDA");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "AGENDA"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-250"
              }`}
            >
              <div className="flex items-center gap-3">
                <ClipboardList className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Agenda Refleksi</span>
              </div>
              {pendingReflectionsCount > 0 && (
                <span className="bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full text-[9px] scale-90">
                  {pendingReflectionsCount}
                </span>
              )}
            </button>

            <button
              id="guru-sidebar-peta"
              onClick={() => {
                setActiveTab("PETA_SISWA");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "PETA_SISWA"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <Map className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Peta Kemampuan</span>
              </div>
            </button>

            <a
              id="guru-sidebar-asisten"
              href="https://bit.ly/asistengurumis"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-black rounded-xl transition-all hover:bg-emerald-905 hover:bg-emerald-900/40 text-emerald-255 group border border-dashed border-teal-850/40"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="text-emerald-100 font-bold">Asisten Guru</span>
              </div>
              <span className="text-[9px] bg-amber-500/20 text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider scale-90">
                Pintar
              </span>
            </a>

            <button
              id="guru-sidebar-hasil-supervisi"
              onClick={() => {
                setActiveTab("HASIL_SUPERVISI");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "HASIL_SUPERVISI"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hasil Supervisi</span>
              </div>
              {supervisiHistory.filter(sv => sv.guruId === activeGuru.id && sv.isCompleted).length > 0 && (
                <span className="bg-teal-500 text-slate-950 font-black px-1.5 py-0.5 rounded-full text-[9px] scale-90">
                  {supervisiHistory.filter(sv => sv.guruId === activeGuru.id && sv.isCompleted).length}
                </span>
              )}
            </button>

            <button
              id="guru-sidebar-hasil-pkg"
              onClick={() => {
                setActiveTab("HASIL_PKG");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "HASIL_PKG"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <FileCheck2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Hasil PKG</span>
              </div>
              {pkgHistory.filter(pkg => pkg.guruId === activeGuru.id).length > 0 && (
                <span className="bg-emerald-500 text-white font-black px-1.5 py-0.5 rounded-full text-[9px] scale-90">
                  {pkgHistory.filter(pkg => pkg.guruId === activeGuru.id).length}
                </span>
              )}
            </button>

            <button
              id="guru-sidebar-ukg"
              onClick={() => {
                setActiveTab("UKG");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "UKG"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-950/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <Upload className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Bukti Kinerja (UKG)</span>
              </div>
              {pendingUkgCount > 0 && (
                <span className="bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded-full text-[9px] animate-pulse">
                  {pendingUkgCount}
                </span>
              )}
            </button>

            <button
              id="guru-sidebar-rekomendasi"
              onClick={() => {
                setActiveTab("REKOMENDASI");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "REKOMENDASI"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Rekomendasi Kamad</span>
              </div>
            </button>

            <button
              id="guru-sidebar-profil"
              onClick={() => {
                setActiveTab("PROFIL");
                setIsMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                activeTab === "PROFIL"
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "hover:bg-emerald-900/40 text-emerald-255"
              }`}
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Profil Guru</span>
              </div>
            </button>
          </nav>

          {/* Bottom logout and user profile summary */}
          <div className="p-4 border-t border-emerald-900/40 bg-emerald-1000/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-emerald-855 border border-emerald-700 font-extrabold text-xs flex items-center justify-center text-emerald-200 uppercase">
                {activeGuru.nama.charAt(0)}
              </div>
              <div className="truncate flex-1">
                <p className="text-xs font-bold text-white truncate leading-none">{activeGuru.nama}</p>
                <p className="text-[9px] text-emerald-400 mt-1 truncate leading-none">{activeGuru.mapelInduk}</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="w-full py-2 bg-rose-950/45 hover:bg-rose-900/45 text-rose-300 hover:text-white text-[10px] font-black uppercase rounded-xl flex items-center justify-center gap-1.5 select-none cursor-pointer border border-rose-900/30 transition-all duration-150"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar Sesi
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT CONTENT PANEL container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Slim Page Header instead of giant banner */}
        <header className="bg-gradient-to-r from-teal-950 to-emerald-950 py-4.5 px-6 text-white border-b border-teal-800 flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            {/* Toggle Burger on Mobile */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 text-teal-100 hover:bg-teal-900/50 rounded-xl transition-all cursor-pointer"
            >
              <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div>
              <h2 className="text-sm md:text-sm font-black tracking-tight flex items-center gap-2">
                <span>{activeGuru.nama}</span>
                <span className="hidden leading-none sm:inline-block px-1.5 py-0.5 bg-emerald-900/60 border border-emerald-800/40 text-[9px] font-black rounded uppercase tracking-wider text-emerald-300">
                  {activeGuru.mapelInduk}
                </span>
              </h2>
              <p className="text-[10px] text-teal-200 font-medium font-mono">NIP/ID: {activeGuru.nip || "-"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden leading-none text-right md:flex flex-col gap-1 pr-3 border-r border-teal-800/60">
              <span className="text-[9px] uppercase font-black text-emerald-400 tracking-widest leading-none">Antarmuka Pendidik</span>
              <span className="text-[10px] text-teal-200 font-medium leading-none">MIS Al-Jihad Kaliuda</span>
            </span>
            <span className="text-[10px] bg-teal-900/50 font-black px-2.5 py-1.5 rounded-lg border border-teal-850 text-emerald-300">
              {activeTab === "AGENDA" && "AGENDA REFLEKSI"}
              {activeTab === "PETA_SISWA" && "PETA SISWA"}
              {activeTab === "REKOMENDASI" && "REKOMENDASI KAMAD"}
              {activeTab === "HASIL_SUPERVISI" && "HASIL SUPERVISI"}
              {activeTab === "HASIL_PKG" && "HASIL PKG"}
              {activeTab === "UKG" && "BUKTI KINERJA (UKG)"}
              {activeTab === "PROFIL" && "PROFIL GURU"}
            </span>
          </div>
        </header>

        {/* Scrollable Dashboard Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 text-slate-800">
          
          {/* TAB 1: AGENDA REFLEKSI */}
          {activeTab === "AGENDA" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* IMPORTANT NOTIFICATION OR SYSTEM SUMMARY BANNER */}
              {pendingReflectionsCount > 0 ? (
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-5 rounded-2xl border border-amber-500/20 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex gap-3 items-start">
                    <div className="p-2.5 bg-amber-500/15 text-amber-800 rounded-xl mt-0.5 shrink-0">
                      <AlertCircle className="w-5 h-5 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Agenda Refleksi Menunggu Tindak Lanjut!</h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-xl">
                        Anda memiliki <span className="font-black text-amber-800">{pendingReflectionsCount} jadwal aktivitas refleksi guru</span> yang menanti ulasan evaluasi umpan balik Anda untuk perbaikan mutu pengajaran madrasah.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                        const firstRef = reflectionAgendas.find(r => r.status !== "Selesai");
                        if (firstRef) handleOpenReflectionForm(firstRef);
                    }}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl flex items-center gap-1 shrink-0 shadow-sm transition-all cursor-pointer"
                  >
                    Ulas Sekarang <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-emerald-500/10 to-transparent p-5 rounded-2xl border border-emerald-500/20 shadow-xs flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/15 text-emerald-800 rounded-xl shrink-0">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900">Kinerja Guru Luar Biasa!</h4>
                    <p className="text-xs text-slate-500">Seluruh agenda jadwal refleksi pembelajaran pemicu telah selesai Anda instrospeksi diri secara tuntas.</p>
                  </div>
                </div>
              )}

              {/* LIST OF REFLECTIONS */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-emerald-600" /> Agenda Refleksi & Notifikasi Evaluasi Anda
                  </h3>
                  <span className="text-xs text-slate-500 font-medium font-mono bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200/60 shrink-0 self-start">
                    Total Diplot: {reflectionAgendas.length} Agenda
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {reflectionAgendas.length === 0 ? (
                    <div className="col-span-full py-12 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-400 italic p-6">
                      Belum ada agenda jadwal refleksi yang diplotkan oleh administrator untuk Anda saat ini.
                    </div>
                  ) : (
                    reflectionAgendas.map((ref) => {
                      const isCompleted = ref.status === "Selesai";
                      const started = isScheduleStarted(ref.tanggal, ref.waktuMulai);
                      return (
                        <div 
                          key={ref.id}
                          className={`bg-white rounded-2xl border transition-all shadow-xs p-6 flex flex-col justify-between space-y-4 ${
                            isCompleted 
                              ? "border-slate-200 bg-slate-50/20 opacity-90" 
                              : (!started 
                                  ? "border-slate-200 bg-slate-50/45 opacity-80" 
                                  : "border-teal-200 shadow-sm bg-gradient-to-b from-white to-teal-500/5 hover:-translate-y-0.5 duration-150")
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded border ${
                                isCompleted 
                                  ? "bg-slate-100 text-slate-600 border-slate-200" 
                                  : "bg-teal-50 text-teal-805 border-teal-100"
                              }`}>
                                {ref.guruId === "Semua Guru" ? "Umum (Madrasah)" : "Personal Guru"}
                              </span>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                isCompleted
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : (started
                                      ? "bg-amber-50 text-amber-700 border border-amber-100"
                                      : "bg-slate-150 text-slate-550 border border-slate-200")
                              }`}>
                                {isCompleted ? "✓ Sudah Direfleksi" : (started ? "● Belum Mengisi" : "⏳ Belum Mulai")}
                              </span>
                            </div>

                            <h4 className="font-extrabold text-slate-900 mt-3 text-sm leading-snug">{ref.namaAgenda}</h4>
                            <p className="text-xs text-slate-500 font-medium mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-wrap italic">
                              "{ref.topik}"
                            </p>

                            {isCompleted && ref.catatanRefleksi && (
                              <div className="mt-3 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10">
                                <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-700 block">Komentar & Ide Tindak Lanjut Terkirim:</span>
                                <p className="text-xs text-slate-750 italic mt-1 font-medium bg-white/50 p-2 rounded-lg">
                                  "{ref.catatanRefleksi}"
                                </p>
                                {ref.tanggalSelesai && (
                                  <span className="text-[9px] text-slate-400 font-mono mt-1.5 block">Diserahkan pada: {ref.tanggalSelesai}</span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
                            <div className="flex flex-col text-[10px]">
                              <span className="font-bold flex items-center gap-1">📅 {ref.tanggal}</span>
                              <span className="text-slate-400 font-mono mt-0.5">⏱ {ref.waktuMulai} - {ref.waktuSelesai} WIB</span>
                            </div>

                            {!started && !isCompleted ? (
                              <button
                                disabled
                                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed select-none"
                                title="Tanggal atau waktu pengerjaan refleksi belum tiba"
                              >
                                ⏳ Belum Mulai
                              </button>
                            ) : (
                              <button
                                onClick={() => handleOpenReflectionForm(ref)}
                                className={`px-4 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer ${
                                  isCompleted 
                                    ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200" 
                                    : "bg-teal-600 hover:bg-teal-500 text-white"
                                }`}
                              >
                                {isCompleted ? "Re-visi Catatan" : "Isi Catatan Refleksi"}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* LIST OF SUPERVISION SCHEDULES (JADWAL SUPERVISI GURU) */}
              <div className="space-y-4 pt-6 mt-6 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <span>🕵️‍♂️</span> Jadwal Pengawasan / Supervisi Kelas Anda
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-1">
                      Dipantau oleh Kepala Madrasah / Supervisor untuk memvalidasi Integrasi DPL & Panca Cinta pada proses KBM.
                    </p>
                  </div>
                  <span className="text-xs text-teal-800 font-black font-mono bg-teal-50 px-2.5 py-1 rounded-full border border-teal-150 self-start">
                    {mySupervisionSchedules.length} Sesi Terjadwal
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mySupervisionSchedules.length === 0 ? (
                    <div className="col-span-full py-10 bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed text-center text-xs text-slate-400 italic p-6">
                      Belum ada jadwal pelaksanaan supervisi guru yang direncanakan untuk Anda saat ini.
                    </div>
                  ) : (
                    mySupervisionSchedules.map((sv) => (
                      <div 
                        key={sv.id}
                        className="bg-white rounded-2xl border border-slate-200/90 hover:border-teal-300 shadow-xs hover:shadow-sm p-6 flex flex-col justify-between space-y-4 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-black uppercase tracking-wider px-2 py-0.5 rounded-full border border-indigo-150">
                              {sv.kelas}
                            </span>
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              sv.status === "Selesai"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-150"
                                : "bg-amber-50 text-amber-700 border-amber-150"
                            }`}>
                              {sv.status === "Selesai" ? "✓ Selesai" : "● Menunggu Tindak Lanjut"}
                            </span>
                          </div>

                          <div>
                            <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                              {sv.mapel}
                            </h4>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium mt-1">
                              <span>Supervisor:</span>
                              <span className="font-bold text-slate-700">{sv.supervisor}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100/70 text-[11px] text-slate-500 font-medium">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>{sv.tanggal}</span>
                          </div>
                          <div className="flex items-center gap-1 font-mono text-[10px] bg-slate-50 px-2 py-0.5 rounded border border-slate-150">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{sv.waktuMulai} - {sv.waktuSelesai} WIB</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* ACTIVE INLINE REFLECTION FORM DRAWER/MODAL IF SELECTED */}
              {selectedRefleksiId && (() => {
                const currentItem = reflectionAgendas.find((r) => r.id === selectedRefleksiId);
                if (!currentItem) return null;

                const matchedInstrumentId = currentItem.instrumentId;
                const resolvedInstrument = (matchedInstrumentId && instrumentList.length > 0)
                  ? instrumentList.find(i => i.id === matchedInstrumentId)
                  : (instrumentList.find(i => i.judul === currentItem.namaAgenda) || activeInstrument);

                return (
                  <div className="bg-gradient-to-br from-teal-900 to-emerald-950 text-white rounded-3xl p-6 md:p-8 space-y-6 shadow-xl border border-emerald-800 animate-in zoom-in-95 duration-200 mt-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] text-teal-300 font-black uppercase tracking-wider">Lembar Evaluasi Mandiri Guru</span>
                        <h3 className="text-lg font-black tracking-tight mt-0.5">{currentItem.namaAgenda}</h3>
                        <p className="text-xs text-emerald-200">Umpan balik yang Anda kirimkan tersinkronisasi otomatis dengan Dashboard Administrator.</p>
                      </div>
                      <button 
                        onClick={() => setSelectedRefleksiId(null)}
                        className="p-1 px-2.5 rounded-lg bg-teal-850 hover:bg-teal-800 cursor-pointer text-xs font-bold mt-1 text-teal-200 shadow-xs border border-teal-800"
                      >
                        Batal
                      </button>
                    </div>

                    <div className="bg-teal-950/60 p-4 rounded-xl border border-teal-800/80 text-xs">
                      <span className="font-extrabold text-teal-400">Pertanyaan Pemicu Refleksi:</span>
                      <p className="italic mt-1 text-slate-100 text-sm leading-relaxed">
                        "{currentItem.topik}"
                      </p>
                    </div>

                    <form onSubmit={handleSubmitReflection} className="space-y-5">
                      
                      {resolvedInstrument && (
                        <div className="bg-teal-950/40 p-5 rounded-2xl border border-teal-850 space-y-4">
                          <div>
                            <span className="text-[10px] text-teal-400 font-extrabold uppercase tracking-wider">Format Instrumen Aktif: {resolvedInstrument.type === "LIKERT" ? "Skala Likert (1-5)" : resolvedInstrument.type === "RATING" ? "Skala Rating (1-4)" : "Uraian Esai"}</span>
                            <h4 className="text-xs font-black text-white mt-0.5">{resolvedInstrument.judul}</h4>
                            <p className="text-[10px] text-teal-300 leading-normal mt-0.5">{resolvedInstrument.deskripsi}</p>
                          </div>

                          <div className="space-y-4">
                            {resolvedInstrument.items.map((item, idx) => (
                              <div key={item.id} className="p-3.5 bg-teal-900/40 rounded-xl border border-teal-855 text-xs">
                                <p className="font-extrabold text-slate-100 leading-relaxed">
                                  {idx + 1}. {item.text}
                                </p>

                                {resolvedInstrument.type === "LIKERT" ? (
                                  <div className="grid grid-cols-5 gap-1 md:gap-2 mt-2.5">
                                    {[1, 2, 3, 4, 5].map((score) => {
                                      const textMap: Record<number, string> = {
                                        1: "1 (STS)",
                                        2: "2 (TS)",
                                        3: "3 (N)",
                                        4: "4 (S)",
                                        5: "5 (SS)"
                                      };
                                      const labelMap: Record<number, string> = {
                                        1: "Sangat Tidak Setuju",
                                        2: "Tidak Setuju",
                                        3: "Netral / Ragu-Ragu",
                                        4: "Setuju",
                                        5: "Sangat Setuju"
                                      };
                                      const isSelected = jawabanInst[item.id] === score;
                                      return (
                                        <button
                                          type="button"
                                          key={score}
                                          onClick={() => setJawabanInst(prev => ({ ...prev, [item.id]: score }))}
                                          className={`py-2 px-1 rounded-lg text-[9px] font-black uppercase text-center transition-all cursor-pointer ${
                                            isSelected 
                                              ? "bg-teal-400 text-slate-950 font-black shadow-sm scale-[1.02]" 
                                              : "bg-teal-950 hover:bg-teal-900/60 text-teal-300 border border-teal-850"
                                          }`}
                                          title={labelMap[score]}
                                        >
                                          {textMap[score]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : resolvedInstrument.type === "RATING" ? (
                                  <div className="grid grid-cols-4 gap-1 md:gap-2 mt-2.5">
                                    {[1, 2, 3, 4].map((score) => {
                                      const textMap: Record<number, string> = {
                                        1: "1 (K)",
                                        2: "2 (C)",
                                        3: "3 (B)",
                                        4: "4 (SB)"
                                      };
                                      const labelMap: Record<number, string> = {
                                        1: "Kurang / Tidak Memuaskan",
                                        2: "Cukup",
                                        3: "Baik / Sesuai",
                                        4: "Sangat Baik / Sangat Memuaskan"
                                      };
                                      const isSelected = jawabanInst[item.id] === score;
                                      return (
                                        <button
                                          type="button"
                                          key={score}
                                          onClick={() => setJawabanInst(prev => ({ ...prev, [item.id]: score }))}
                                          className={`py-2 px-1 rounded-lg text-[9px] font-black uppercase text-center transition-all cursor-pointer ${
                                            isSelected 
                                              ? "bg-blue-450 text-slate-950 font-black shadow-sm scale-[1.02]" 
                                              : "bg-teal-950 hover:bg-teal-900/60 text-teal-300 border border-teal-850"
                                          }`}
                                          title={labelMap[score]}
                                        >
                                          {textMap[score]}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <textarea
                                    required
                                    value={(jawabanInst[item.id] as string) || ""}
                                    onChange={(e) => setJawabanInst(prev => ({ ...prev, [item.id]: e.target.value }))}
                                    placeholder="Ketikan tanggapan deskriptif Anda secara lengkap..."
                                    className="w-full mt-2 text-xs font-semibold p-2.5 bg-teal-950 border border-teal-850 rounded-lg text-white focus:outline-none focus:border-teal-400 placeholder-teal-700"
                                    rows={2}
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-[10px] font-black text-teal-300 uppercase tracking-wider mb-1.5">
                          Catatan Deskripsi & Komitmen Tambahan Guru
                        </label>
                        <textarea
                          value={catatanInput}
                          onChange={(e) => setCatatanInput(e.target.value)}
                          placeholder="Contoh: Kami berkomitmen mengalokasikan slot waktu intervensi 15 menit setiap pagi..."
                          className="w-full text-xs px-4 py-3 bg-teal-950 border border-teal-850 rounded-xl focus:outline-none focus:border-teal-400 text-white placeholder-teal-600/70 font-semibold h-24"
                          required={!resolvedInstrument}
                        />
                      </div>

                      <div className="flex justify-end gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setSelectedRefleksiId(null)}
                          className="px-4 py-2 bg-teal-800/40 hover:bg-teal-800/80 rounded-xl text-teal-200 font-bold transition-all cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 bg-emerald-500 hover:bg-emerald-450 text-emerald-955 font-black rounded-xl transition-all shadow-md cursor-pointer flex items-center gap-1 text-slate-950"
                        >
                          <UserCheck className="w-4 h-4 text-slate-950" /> Kirim Jawaban Refleksi
                        </button>
                      </div>
                    </form>
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 2: PETA KEMAMPUAN SISWA */}
          {activeTab === "PETA_SISWA" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-teal-50 text-teal-800 rounded-2xl">
                    <Users className="w-6 h-6 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Peta Kemampuan Kognitif & Diagnostik Siswa</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Grafik sebaran kemampuan literasi & numerasi agregat, diimbangi tabel evaluasi detail serta skor diagnostik per jenjang kelas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm">
                <AdminLaporan hasilList={hasilList} onDeleteHasil={onDeleteHasil} />
              </div>
            </div>
          )}

          {/* TAB 3: REKOMENDASI KAMAD */}
          {activeTab === "REKOMENDASI" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl">
                    <Award className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Rekomendasi Rencana Tindak Lanjut Kepala Madrasah (KAMAD)</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Daftar arahan program intervensi spesifik, tindak lanjut taktis, dan bimbingan guru yang dirumuskan Kepala Madrasah berdasarkan rekap tanggal pengumpulan refleksi.
                    </p>
                  </div>
                </div>
              </div>

              {/* REKOMENDASI KOMPETENSI & PENGEMBANGAN DIRIPERSONAL GURU (OTOMATIS BERDASARKAN HASIL EVALUASI DIRI) */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden border-teal-100 bg-gradient-to-br from-white to-teal-500/5">
                <div className="bg-gradient-to-r from-teal-900 to-emerald-950 text-white p-5 md:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-teal-850">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-800/80 flex items-center justify-center font-bold text-emerald-300 shadow-inner">
                      🎯
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider block">Hasil Evaluasi Diri Terintegrasi</span>
                      <h4 className="text-sm font-black text-white flex items-center gap-2">
                        Rekomendasi & Rencana Pengembangan Personal Guru
                      </h4>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {completedReflections.length > 0 && (
                      <>
                        <button
                          onClick={() => downloadGuruRekomendasiWord(
                            activeGuru,
                            { pedagogik: scorePedagogik, budayaKerja: scoreBudayaKerja, sosial: scoreSosial },
                            customTriggers,
                            completedReflections.length,
                            averageScoreVal,
                            "MIS Al-Jihad Kaliuda",
                            "Khoirul Anam, S.Pd.I."
                          )}
                          className="flex items-center gap-1.5 text-[11px] font-black bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl border border-blue-500 shadow-xs transition-colors cursor-pointer select-none"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Unduh Word
                        </button>
                        <button
                          onClick={() => printGuruRekomendasiPDF(
                            activeGuru,
                            { pedagogik: scorePedagogik, budayaKerja: scoreBudayaKerja, sosial: scoreSosial },
                            customTriggers,
                            completedReflections.length,
                            averageScoreVal,
                            "MIS Al-Jihad Kaliuda",
                            "Khoirul Anam, S.Pd.I."
                          )}
                          className="flex items-center gap-1.5 text-[11px] font-black bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-xl border border-rose-500 shadow-xs transition-colors cursor-pointer select-none"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Cetak PDF
                        </button>
                      </>
                    )}
                    <span className="text-xs bg-teal-950 font-mono font-bold px-3 py-1.5 rounded-xl border border-teal-800/80 text-emerald-300">
                      Sistem Panduan Mutu Pendidik
                    </span>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  {completedReflections.length === 0 ? (
                    <div className="space-y-4">
                      <div className="bg-amber-500/5 p-4.5 rounded-xl border border-amber-500/20 text-xs flex gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-extrabold text-amber-900">Menunggu Pengisian Evaluasi Mandiri</p>
                          <p className="text-slate-500 mt-1 leading-relaxed font-semibold">
                            Sistem belum dapat mendeteksi kondisi personal Anda secara spesifik karena belum ada Agenda Refleksi yang Anda selesaikan. Silakan isi lembar evaluasi pada menu <span className="text-teal-800 hover:underline cursor-pointer font-bold" onClick={() => setActiveTab("AGENDA")}>Agenda Refleksi</span>. Berikut adalah panduan kompetensi umum untuk mengawali karir pengajaran Anda:
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
                        <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center gap-2 text-teal-800">
                            <BookOpen className="w-4 h-4 text-teal-600" />
                            <h5 className="font-black text-xs uppercase tracking-wider">Kompetensi Pedagogik</h5>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                            Fokus: Mematangkan rancangan modul ajar berbasis kurikulum madrasah, menyediakan aktivitas ice-breaking pemicu minat, serta variasi metode pengajaran kognitif.
                          </p>
                        </div>

                        <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <UserCheck className="w-4 h-4 text-emerald-600" />
                            <h5 className="font-black text-xs uppercase tracking-wider">Budaya Kerja & Etos</h5>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                            Fokus: Menjaga kedisiplinan mengajar tepat waktu, merapikan dokumen administrasi (RPP, silabus), serta proaktif mengikuti forum bimbingan sejawat (KKG).
                          </p>
                        </div>

                        <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200 space-y-2">
                          <div className="flex items-center gap-2 text-rose-800">
                            <Heart className="w-4 h-4 text-rose-500" />
                            <h5 className="font-black text-xs uppercase tracking-wider">Interaksi Sosial & Emosi</h5>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                            Fokus: Penerapan Pembelajaran Sosial Emosional (PSE), memperkokoh nilai moral anak didik, dan menjaga sinergi komunikasi yang aktif-harmonistis dengan wali murid.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Sub-header inside */}
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-emerald-500/5 p-4.5 rounded-2xl border border-emerald-500/15">
                        <div className="space-y-1">
                          <span className="text-[9px] bg-emerald-100 border border-emerald-200 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full uppercase">Kondisi Saat Ini Teranalisis</span>
                          <h5 className="text-slate-800 text-xs font-black">Analisis Sistem Keadaan Personal Berdasarkan {completedReflections.length} Refleksi Selesai</h5>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] bg-white border border-emerald-200 px-3 py-1.5 rounded-xl shadow-xs">
                          <span className="text-slate-500 font-bold">Rerata Skor Refleksi:</span>
                          <span className="font-black text-emerald-800 text-xs text-amber-600">
                            {averageScoreVal}  / 5.0
                          </span>
                        </div>
                      </div>

                      {/* Domain bento columns */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* 1. PEDAGOGIK */}
                        {(() => {
                          const isLow = scorePedagogik <= 3.5 || customTriggers.includes("PEDAGOGIK");
                          const scoreColor = isLow ? "text-amber-700 bg-amber-50 border-amber-200" : "text-emerald-700 bg-emerald-50 border-emerald-200";
                          const badgeText = isLow ? "⚠️ Perlu Peningkatan" : "✓ Sangat Optimal";
                          return (
                            <div className="bg-slate-50/50 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-3xs">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-1.5 text-teal-900 font-black">
                                    <BookOpen className="w-4.5 h-4.5 text-teal-600" />
                                    <span className="text-xs font-black uppercase tracking-wider">Metode & Pedagogik</span>
                                  </div>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${scoreColor}`}>
                                    {badgeText}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                                  {isLow 
                                    ? "Anda harus terus meningkatkan pemahaman pedagogik dan inovasi modul ajar berdiferensiasi. Disarankan untuk memprioritaskan pemetaan keragaman kognitif awal siswa MIS AL-JIHAD agar materi ramah bagi seluruh tingkatan anak didik."
                                    : "Kualitas pedagogis dan penguasaan teknik pengajaran Anda sangat mumpuni. Pertahankan konsistensi mengajar aktif."
                                  }
                                </p>
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-[10.5px]">
                                <span className="font-extrabold text-teal-800 block mb-1">Panduan Tindak Lanjut:</span>
                                <ul className="space-y-1.5 text-slate-500 list-disc list-inside">
                                  {isLow ? (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Berdiferensiasi: Sediakan buku bacaan 3 tingkat pemahaman ditiap bab kelas.</li>
                                      <li className="leading-snug text-slate-600 font-medium">Aktif: Menyisipkan minimal 1 alat peraga visual di tiap mata pelajaran dasar.</li>
                                    </>
                                  ) : (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Menjadi mentor sejawat untuk penulisan praktik belajar interaktif.</li>
                                      <li className="leading-snug text-slate-600 font-medium">Memperluas kuesioner asesmen diagnostik di kelas asuhan.</li>
                                    </>
                                  )}
                                </ul>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 2. BUDAYA KERJA */}
                        {(() => {
                          const isLow = scoreBudayaKerja <= 3.5 || customTriggers.includes("BUDAYA_KERJA");
                          const scoreColor = isLow ? "text-rose-700 bg-rose-50 border-rose-200" : "text-emerald-700 bg-emerald-50 border-emerald-200";
                          const badgeText = isLow ? "⚠️ Perlu Peningkatan" : "✓ Budaya Unggul";
                          return (
                            <div className="bg-slate-50/50 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-3xs">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-1.5 text-teal-900 font-bold">
                                    <UserCheck className="w-4.5 h-4.5 text-emerald-600" />
                                    <span className="text-xs font-black uppercase tracking-wider">Budaya Kerja & Etos</span>
                                  </div>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${scoreColor}`}>
                                    {badgeText}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                                  {isLow 
                                    ? "Anda disarankan memantapkan komitmen budaya kerja pendidik meliputi disiplin waktu, tertib administrasi mengajar murni, dan tidak menunda penyusunan modul kelas sebelum jadwal KBM madrasah berlangsung."
                                    : "Etika pelayanan, integritas, dan ketertiban administrasi mengajar Anda termasuk sangat disiplin, teliti, serta tertata dengan baik."
                                  }
                                </p>
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-[10.5px]">
                                <span className="font-extrabold text-emerald-800 block mb-1">Panduan Tindak Lanjut:</span>
                                <ul className="space-y-1.5 text-slate-500 list-disc list-inside">
                                  {isLow ? (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Batas RPP: Selesaikan perangkat ajar minimal 3 hari sebelum tatap muka.</li>
                                      <li className="leading-snug text-slate-600 font-medium">Integritas: Sisihkan waktu 15 menit pagi hari untuk check-in sarana dhuha & kelas.</li>
                                    </>
                                  ) : (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Mengantar ketertiban administrasi kurikulum madrasah bersama tim jajaran Kamad.</li>
                                      <li className="leading-snug text-slate-600 font-medium">Pertahankan catatan disiplin serta memodernisasi presensi mandiri.</li>
                                    </>
                                  )}
                                </ul>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 3. INTERAKSI SOSIAL EMOSIONAL */}
                        {(() => {
                          const isLow = scoreSosial <= 3.5 || customTriggers.includes("SOSIAL");
                          const scoreColor = isLow ? "text-amber-700 bg-amber-50 border-amber-200" : "text-emerald-700 bg-emerald-50 border-emerald-200";
                          const badgeText = isLow ? "⚠️ Perlu Bimbingan" : "✓ Sangat Harmonis";
                          return (
                            <div className="bg-slate-50/50 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-4 shadow-3xs">
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-1.5 text-teal-900 font-bold">
                                    <Heart className="w-4.5 h-4.5 text-rose-500" />
                                    <span className="text-xs font-black uppercase tracking-wider">Interaksi Sosial & Emosi</span>
                                  </div>
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${scoreColor}`}>
                                    {badgeText}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-650 leading-relaxed font-semibold">
                                  {isLow 
                                    ? "Disarankan untuk meningkatkan jembatan relasi yang Islami dengan siswa serta wali murid. Upayakan menghindari reaksi emosional spontan ketika menjumpai kedisiplinan murid yang kurang sesuai."
                                    : "Bimbingan rohani yang lembut, inklusi Islami, serta keakraban interaksi sosial Anda kepada guru sebaya dan wali asuh teladan berjalan istimewa."
                                  }
                                </p>
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 text-[10.5px]">
                                <span className="font-extrabold text-rose-800 block mb-1">Panduan Tindak Lanjut:</span>
                                <ul className="space-y-1.5 text-slate-500 list-disc list-inside">
                                  {isLow ? (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Relasi: Buka sesi coaching ringan 10 menit ditiap akhir pekan berasas kasih spiritual,</li>
                                      <li className="leading-snug text-slate-600 font-medium">Sinergi: Adakan grup komunikasi transparan & sopan bersama orang tua asuh mingguan.</li>
                                    </>
                                  ) : (
                                    <>
                                      <li className="leading-snug text-slate-600 font-medium">Menginisiasi Parenting Day madrasah guna sosialisasi kurikulum ramah emosi.</li>
                                      <li className="leading-snug text-slate-600 font-medium">Membagikan model ice-breaking spiritual terfavorit bagi guru junior.</li>
                                    </>
                                  )}
                                </ul>
                              </div>
                            </div>
                          );
                        })()}

                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* AUTOMATIC RECOMMENDATION INTEGRATING PKG AND SUPERVISION RESULTS */}
              {(() => {
                const activeSupervisiList = supervisiHistory.filter(sv => sv.guruId === activeGuru.id);
                const latestSupervisi = activeSupervisiList.length > 0 
                  ? [...activeSupervisiList].sort((a, b) => b.tanggalSupervisi.localeCompare(a.tanggalSupervisi))[0] 
                  : null;

                const activePkgList = pkgHistory.filter(pkg => pkg.guruId === activeGuru.id);
                const latestPkg = activePkgList.length > 0 
                  ? [...activePkgList].sort((a, b) => (b.tahun - a.tahun) || b.tanggalPenilaian.localeCompare(a.tanggalPenilaian))[0]
                  : null;

                return (
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden border-indigo-150 bg-gradient-to-br from-white to-indigo-50/10">
                    <div className="bg-gradient-to-r from-indigo-950 to-slate-900 text-white p-5 md:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-indigo-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-800 flex items-center justify-center font-bold text-indigo-300 shadow-inner">
                          📊
                        </div>
                        <div>
                          <span className="text-[10px] text-indigo-300 font-extrabold uppercase tracking-wider block">Integrasi Penilaian Kinerja & Supervisi Akademik</span>
                          <h4 className="text-sm font-black text-white flex items-center gap-2">
                            Analisis Cerdas Hasil Supervisi & PKG Terbaru
                          </h4>
                        </div>
                      </div>
                      <span className="text-xs bg-indigo-950 font-mono font-bold px-3 py-1.5 rounded-xl border border-indigo-800 text-indigo-300">
                        Rekomendasi Otomatis
                      </span>
                    </div>

                    <div className="p-6 md:p-8 space-y-6">
                      {!latestSupervisi && !latestPkg ? (
                        <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 text-center space-y-3">
                          <div className="text-3xl">📭</div>
                          <h5 className="text-sm font-black text-slate-800">Menunggu Sinkronisasi Data Evaluasi Resmi</h5>
                          <p className="text-xs text-slate-500 leading-relaxed font-semibold max-w-md mx-auto">
                            Kepala Madrasah belum merekam hasil Supervisi Akademik maupun Penilaian Kinerja Guru (PKG) tahunan Anda ke dalam sistem. Setelah data tersebut diisikan oleh Kamad, rekomendasi penguasaan kompetensi riil Anda akan dikalkulasikan secara otomatis di sini.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {/* Ringkasan Profil Kinerja */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Box Capaian Supervisi */}
                            {latestSupervisi ? (
                              <div className="bg-teal-50/40 p-5 rounded-2xl border border-teal-100 flex justify-between items-center gap-4 shadow-3xs">
                                <div className="space-y-1">
                                  <span className="text-[9px] bg-teal-100 border border-teal-200 text-teal-800 font-black tracking-wider uppercase px-2 py-0.5 rounded">
                                    Laporan Supervisi Terbaru
                                  </span>
                                  <h5 className="text-xs font-black text-slate-800 mt-1">Capaian Supervisi Kelas</h5>
                                  <p className="text-[11px] text-slate-500 font-semibold">{latestSupervisi.tanggalSupervisi} • Mapel: {latestSupervisi.mapelInduk || activeGuru.mapelInduk}</p>
                                </div>
                                <div className="text-right font-mono shrink-0">
                                  <span className="text-xl font-black text-teal-700 block">
                                    {latestSupervisi.nilaiSkala100?.toFixed(1) || 0}
                                  </span>
                                  <span className="text-[9px] text-teal-650 font-bold border border-teal-200 bg-teal-50 px-1.5 py-0.5 rounded uppercase">
                                    {latestSupervisi.kategori}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-center text-center text-xs text-slate-400 italic font-semibold">
                                Belum Ada Data Supervisi Akademik Resmi
                              </div>
                            )}

                            {/* Box Capaian PKG */}
                            {latestPkg ? (
                              <div className="bg-indigo-50/40 p-5 rounded-2xl border border-indigo-100 flex justify-between items-center gap-4 shadow-3xs">
                                <div className="space-y-1">
                                  <span className="text-[9px] bg-indigo-150 border border-indigo-200 text-indigo-800 font-black tracking-wider uppercase px-2 py-0.5 rounded">
                                    Hasil PKG Tahun {latestPkg.tahun}
                                  </span>
                                  <h5 className="text-xs font-black text-slate-800 mt-1">Evaluasi Kinerja Tahunan</h5>
                                  <p className="text-[11px] text-slate-500 font-semibold">Dinilai oleh: {latestPkg.penilaiNama || "Kepala Madrasah"}</p>
                                </div>
                                <div className="text-right font-mono shrink-0">
                                  <span className="text-xl font-black text-indigo-700 block">
                                    {latestPkg.nilaiSkala100?.toFixed(1) || 0}
                                  </span>
                                  <span className="text-[9px] text-indigo-650 font-bold border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 rounded uppercase">
                                    {latestPkg.kategori}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-center justify-center text-center text-xs text-slate-400 italic font-semibold">
                                Belum Ada Laporan PKG Tahunan Resmi
                              </div>
                            )}
                          </div>

                          {/* Detail Analisis & Masukan Maslahat */}
                          <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-200 space-y-5">
                            <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200/60 pb-2">
                              <CheckCircle className="w-4 h-4 text-indigo-600" /> Executive Diagnostic & Arahan Tindak Lanjut Cerdas
                            </h5>

                            <div className="space-y-5 text-xs">
                              {/* Low Supervision Indicators */}
                              {latestSupervisi && (
                                <div className="space-y-2">
                                  <span className="font-extrabold text-slate-700 block">1. Hasil Diagnosis Supervisi Akademik</span>
                                  {(() => {
                                    const lowSv: { id: string; name: string; score: number; category: string }[] = [];
                                    (latestSupervisi.perencanaanScores || []).forEach(sc => {
                                      if (sc.score <= 2) {
                                        const meta = supervisiIndicatorMeta[sc.id] || { name: sc.name || sc.id, desc: "" };
                                        lowSv.push({ id: sc.id, name: meta.name, score: sc.score, category: "Perencanaan RPP" });
                                      }
                                    });
                                    (latestSupervisi.pelaksanaanScores || []).forEach(sc => {
                                      if (sc.score <= 2) {
                                        const meta = supervisiIndicatorMeta[sc.id] || { name: sc.name || sc.id, desc: "" };
                                        lowSv.push({ id: sc.id, name: meta.name, score: sc.score, category: "Pelaksanaan KBM" });
                                      }
                                    });
                                    (latestSupervisi.penilaianScores || []).forEach(sc => {
                                      if (sc.score <= 2) {
                                        const meta = supervisiIndicatorMeta[sc.id] || { name: sc.name || sc.id, desc: "" };
                                        lowSv.push({ id: sc.id, name: meta.name, score: sc.score, category: "Penilaian Belajar" });
                                      }
                                    });

                                    if (lowSv.length === 0) {
                                      return (
                                        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-150 rounded-xl leading-relaxed font-semibold">
                                          ✨ <span className="font-bold">Sangat Luar Biasa!</span> Seluruh indikator dalam instrumen pengawasan supervisi akademik berada pada skor optimal (skor 3 & 4). Kepala Madrasah menganjurkan Anda untuk terus mempertahankan konsistensi ini dan membagikan inovasi pengajaran kelas Anda kepada guru-guru lainnya di MIS Al-Jihad Kaliuda.
                                        </div>
                                      );
                                    }

                                    return (
                                      <div className="space-y-2.5">
                                        <p className="text-slate-500 font-semibold leading-relaxed">
                                          Beberapa indikator dalam supervisi kelas bernilai <span className="text-rose-600 font-bold">Cukup/Kurang (Skor ≤ 2)</span> yang memerlukan perhatian segera:
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                          {lowSv.map((item) => {
                                            return (
                                              <div key={item.id} className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between items-start gap-2 text-[11px] shadow-3xs">
                                                <div className="space-y-0.5">
                                                  <span className="text-[8px] bg-slate-100 border border-slate-200 text-slate-500 px-1.5 font-mono font-bold rounded">
                                                    {item.id} • {item.category}
                                                  </span>
                                                  <div className="font-extrabold text-slate-800 leading-snug">{item.name}</div>
                                                </div>
                                                <span className="font-mono text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded font-black shrink-0">
                                                  Skor {item.score}
                                                </span>
                                              </div>
                                            );
                                          })}
                                        </div>
                                        <div className="p-4 bg-amber-50 text-amber-900 border border-amber-150 rounded-xl leading-relaxed font-medium">
                                          <span className="font-black block text-amber-950 mb-1 flex items-center gap-1">
                                            💡 Panduan Rencana Aksi Kelas (Rekomendasi Mutu):
                                          </span>
                                          <ul className="list-disc list-inside space-y-1.5 text-slate-700/90 font-semibold">
                                            {lowSv.some(i => i.id === "P3" || i.id === "L5") && (
                                              <li>Siapkan draf asesmen awal kognitif berbasis literasi dasar atau numerasi sederhana untuk memetakan level belajar anak (Pembelajaran Berdiferensiasi).</li>
                                            )}
                                            {lowSv.some(i => i.id === "P7" || i.id === "L7") && (
                                              <li>Ubah sapaan dan sisipkan pengajaran nilai kepemimpinan, ketaqwaan, kemandirian sesuai pilar pendis madrasah (Pedoman Panca Cinta Kemenag).</li>
                                            )}
                                            {lowSv.some(i => i.id === "P9" || i.id === "A2" || i.id === "A5") && (
                                              <li>Lengkapi kisi-kisi penulisan naskah evaluasi dan sediakan lembar sosiometrik/jurnal adab asuhan harian siswa.</li>
                                            )}
                                            {lowSv.some(i => i.id === "P10" || i.id === "L6") && (
                                              <li>Manfaatkan media video literasi interaktif, atau buat media konkret dari bahan daur ulang lokal jika proyektor madrasah sedang dipakai guru lain.</li>
                                            )}
                                            <li>Diskusikan bersama guru senior asuhan KKG MI terkait taktik penyampaian materi agar tidak terjadi miskonsepsi dalam KBM.</li>
                                          </ul>
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              {/* Low PKG Competencies */}
                              {latestPkg && (
                                <div className="space-y-2 pt-4 border-t border-slate-200">
                                  <span className="font-extrabold text-slate-700 block">2. Hasil Diagnosis Kompetensi PKG</span>
                                  {(() => {
                                    const lowPkg: { id: number; name: string; score: number; domain: string }[] = [];
                                    (latestPkg.scores || []).forEach(sc => {
                                      if (sc.score <= 2) {
                                        const meta = pkgCompetenciesMeta.find(m => m.id === sc.id);
                                        lowPkg.push({ id: sc.id, name: meta ? meta.name : `Kompetensi ${sc.id}`, score: sc.score, domain: meta ? meta.domain : "PROFESIONAL" });
                                      }
                                    });

                                    if (lowPkg.length === 0) {
                                      return (
                                        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-150 rounded-xl leading-relaxed font-semibold">
                                          ✨ <span className="font-bold">Kinerja Profesional Paripurna!</span> Seluruh 14 Kompetensi Penilaian Kinerja Guru (PKG) di bawah standar Ditjen Pendis dinilai bernilai sangat memuaskan (skor 3 atau 4). Anda dinyatakan sangat siap untuk memimpin program jaminan mutu akademik di madrasah.
                                        </div>
                                      );
                                    }

                                    return (
                                      <div className="space-y-2.5">
                                        <p className="text-slate-500 font-semibold leading-relaxed">
                                          Hasil PKG mendeteksi adanya <span className="text-rose-600 font-bold">{lowPkg.length} Kompetensi Penting</span> yang berada di bawah ekspektasi (Skor ≤ 2):
                                        </p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                          {lowPkg.map((comp) => {
                                            return (
                                              <div key={comp.id} className="bg-white p-3 rounded-xl border border-slate-200 flex justify-between items-start gap-2 text-[11px] shadow-3xs">
                                                <div className="space-y-0.5">
                                                  <span className="text-[8px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 font-mono font-bold rounded uppercase">
                                                    {comp.domain}
                                                  </span>
                                                  <div className="font-extrabold text-slate-800 leading-snug">{comp.id}. {comp.name}</div>
                                                </div>
                                                <span className="font-mono text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded font-black shrink-0">
                                                  Skor {comp.score}
                                                </span>
                                              </div>
                                            );
                                          })}
                                        </div>
                                        <div className="p-4 bg-indigo-50/70 text-indigo-900 border border-indigo-150 rounded-xl leading-relaxed font-medium">
                                          <span className="font-black block text-indigo-950 mb-1">
                                            🛡️ Rekomendasi Program Pengembangan Karir (PKG):
                                          </span>
                                          <ul className="list-disc list-inside space-y-1.5 text-slate-700/90 font-semibold">
                                            {lowPkg.some(c => c.domain === "PEDAGOGIK") && (
                                              <li>Ikuti diklat luring atau bimbingan mandiri di Pintar Kemenag yang fokus pada "Asesmen Pembelajaran" and "Metodologi Pengajaran Berdiferensiasi".</li>
                                            )}
                                            {lowPkg.some(c => c.domain === "KEPRIBADIAN") && (
                                              <li>Lakukan refleksi diri berkala, tingkatkan performa kedisiplinan administratif rutin, dan jaga konsistensi uswatun hasanah.</li>
                                            )}
                                            {lowPkg.some(c => c.domain === "SOSIAL") && (
                                              <li>Tingkatkan komunikasi bermaslahat dengan komite madrasah, dan bangun forum dialog bersama wali murid via grup formal mingguan.</li>
                                            )}
                                            {lowPkg.some(c => c.domain === "PROFESIONAL") && (
                                              <li>Pelajari kembali konsep keilmuan literasi dasar-menengah, kaji modul HOTS terkini, serta aktif menyusun karya tulis ilmiah/studi kasus pembelajaran asuhan.</li>
                                            )}
                                            <li>Fasilitasi koordinasi langsung dengan Kepala Madrasah selaku penanggung jawab mutu pendidik di MIS Al-Jihad Kaliuda.</li>
                                          </ul>
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* REKOMENDASI RTL KHUSUS DARI KAMAD (TIMELINE SEJARAH) */}
              <div className="border-t border-slate-200/60 pt-4 pb-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-emerald-600" /> Dokumen Rencana Tindak Lanjut Resmi Kepala Madrasah (RTL Kamad)
                </h4>
              </div>

              {historyList && historyList.length > 0 ? (
                <div className="space-y-6">
                  {historyList
                    .slice()
                    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
                    .map((item, idx) => {
                      const hasKamadProg = item.recommendation?.kepalaMadrasahProgram?.length > 0;
                      const hasGuruProg = item.recommendation?.guruKelasProgram?.length > 0;
                      const hasTactProg = item.recommendation?.tacticalPolicies?.length > 0;
                      const hasCoProg = item.recommendation?.coCurricularThemes?.length > 0;

                      let resolvedHdmName = item.headmasterName || "Khoirul Anam, S.Pd.I.";
                      if (resolvedHdmName.includes("Zakaria") || resolvedHdmName.includes("Muhammad Zakaria") || resolvedHdmName === "Khoirul Anam, S.Pd.") {
                        resolvedHdmName = "Khoirul Anam, S.Pd.I.";
                      }

                      return (
                        <div 
                          key={item.id} 
                          className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:border-slate-350 transition-all duration-250 animate-in slide-in-from-bottom-2"
                        >
                          {/* Card Header Timeline style */}
                          <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 md:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                              <div>
                                <span className="text-[10px] text-teal-350 font-black uppercase tracking-wider block">Rencana Tindak Lanjut Resmi</span>
                                <h4 className="text-sm font-black text-white flex items-center gap-2">
                                  📅 Rekomendasi Berdasarkan Refleksi: {item.tanggal}
                                </h4>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                onClick={() => downloadRtlKamadWord(
                                  item,
                                  "MIS Al-Jihad Kaliuda",
                                  resolvedHdmName
                                )}
                                className="flex items-center gap-1.5 text-[11px] font-black bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-xl border border-blue-500 shadow-xs transition-colors cursor-pointer select-none"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Unduh Word
                              </button>
                              <button
                                onClick={() => printRtlKamadPDF(
                                  item,
                                  "MIS Al-Jihad Kaliuda",
                                  resolvedHdmName
                                )}
                                className="flex items-center gap-1.5 text-[11px] font-black bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-xl border border-rose-500 shadow-xs transition-colors cursor-pointer select-none"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Cetak PDF
                              </button>
                              <span className="text-xs bg-slate-820 font-bold px-3 py-1.5 rounded-xl border border-slate-700/80 bg-slate-800 text-teal-200">
                                Otoritas: {resolvedHdmName}
                              </span>
                            </div>
                          </div>

                          <div className="p-6 md:p-8 space-y-6">
                            {/* Summary conditions indicator */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-xs">
                              <div className="space-y-1">
                                <span className="text-slate-400 text-[10px] font-bold block uppercase">Kondisi Siswa</span>
                                <span className="font-extrabold text-slate-800">{item.summaryStats?.totalStudents || 0} Murid Diases</span>
                              </div>
                              <div className="space-y-1 border-l border-slate-200/60 pl-3">
                                <span className="text-slate-400 text-[10px] font-bold block uppercase">Rerata Skor</span>
                                <span className="font-extrabold text-slate-800">{item.summaryStats?.averageScore || 0}%</span>
                              </div>
                              <div className="space-y-1 border-l border-slate-200/60 pl-3 col-span-2">
                                <span className="text-slate-400 text-[10px] font-bold block uppercase">Batas Skor Tertinggi/Rendah</span>
                                <span className="font-semibold text-slate-700 font-mono">Max {item.summaryStats?.maxScore || 100}% • Min {item.summaryStats?.minScore || 0}%</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                              
                              {/* Kamad Programs */}
                              <div className="bg-amber-50/30 p-5 rounded-2xl border border-amber-100 space-y-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">🏛️</span>
                                  <h5 className="text-xs font-black text-amber-900 uppercase tracking-wider">
                                    Program Unggulan Kepala Madrasah (KAMAD)
                                  </h5>
                                </div>
                                {hasKamadProg ? (
                                  <ul className="space-y-2 text-xs text-slate-700 font-medium">
                                    {item.recommendation.kepalaMadrasahProgram.map((prog, pIdx) => (
                                      <li key={pIdx} className="flex gap-2 items-start leading-relaxed bg-white/70 p-2.5 rounded-lg border border-amber-200/40">
                                        <span className="text-emerald-700 font-bold shrink-0">{pIdx + 1}.</span>
                                        <span>{prog}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-slate-400 italic">Belum ada rincian program unggulan Kamad untuk sesi ini.</p>
                                )}
                              </div>

                              {/* Guru Kelas Programs */}
                              <div className="bg-teal-50/20 p-5 rounded-2xl border border-teal-100 space-y-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">👩‍🏫</span>
                                  <h5 className="text-xs font-black text-teal-900 uppercase tracking-wider">
                                    Instruksi / Arahan Teknis Guru Kelas dan Guru Mapel
                                  </h5>
                                </div>
                                {hasGuruProg ? (
                                  <ul className="space-y-2 text-xs text-slate-700 font-medium">
                                    {item.recommendation.guruKelasProgram.map((prog, pIdx) => (
                                      <li key={pIdx} className="flex gap-2 items-start leading-relaxed bg-white/70 p-2.5 rounded-lg border border-teal-200/40">
                                        <span className="text-teal-700 font-bold shrink-0">{pIdx + 1}.</span>
                                        <span>{prog}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-slate-400 italic">Belum ada instruksi guru kelas baru.</p>
                                )}
                              </div>

                              {/* Policy Tactic policies */}
                              <div className="bg-rose-50/15 p-5 rounded-2xl border border-rose-100 space-y-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">🎯</span>
                                  <h5 className="text-xs font-black text-rose-900 uppercase tracking-wider">
                                    Kebijakan Taktis Madrasah (Kurikulum)
                                  </h5>
                                </div>
                                {hasTactProg ? (
                                  <ul className="space-y-2 text-xs text-slate-700 font-medium">
                                    {item.recommendation.tacticalPolicies.map((prog, pIdx) => (
                                      <li key={pIdx} className="flex gap-2 items-start leading-relaxed bg-white/70 p-2 rounded-lg border border-rose-200/30">
                                        <span className="text-rose-600 font-bold shrink-0">●</span>
                                        <span>{prog}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-slate-400 italic">Belum ada kebijakan taktis formal.</p>
                                )}
                              </div>

                              {/* Co-Curricular Themes */}
                              <div className="bg-indigo-50/20 p-5 rounded-2xl border border-indigo-150 space-y-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-lg">📚</span>
                                  <h5 className="text-xs font-black text-indigo-900 uppercase tracking-wider">
                                    Tema Proyek Kokurikuler Terpilih
                                  </h5>
                                </div>
                                {hasCoProg ? (
                                  <div className="space-y-2.5">
                                    {item.recommendation.coCurricularThemes.map((theme, tIdx) => (
                                      <div key={tIdx} className="bg-white/80 p-3 rounded-xl border border-indigo-100 space-y-1">
                                        <div className="flex justify-between items-center">
                                          <span className="text-xs font-extrabold text-indigo-950">{theme.title}</span>
                                          <span className="text-[9px] bg-indigo-100 text-indigo-805 px-2 py-0.5 rounded font-black uppercase text-indigo-800">
                                            {theme.category}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 leading-normal">{theme.description}</p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-400 italic">Belum ada pemetaan tema kokurikuler baru.</p>
                                )}
                              </div>

                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-4 max-w-lg mx-auto">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 mx-auto text-2xl border border-slate-100">
                    📭
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-slate-800">Rekomendasi Kamad Masih Kosong</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Belum ada rencana tindak lanjut (RTL) tertulis dari Kepala Madrasah yang diarsipkan saat ini. 
                    </p>
                    <p className="text-[11.5px] text-teal-650 bg-teal-50/60 p-3 rounded-xl border border-teal-100/50 mt-3 italic font-medium">
                      💡 Tip: Rekomendasi program ini akan secara otomatis terlampir di sini setelah Kepala Madrasah membuat dan merumuskan program Tindak Lanjut pada menu "Tindak Lanjut & Rekomendasi" di Dashboard Administrator.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB UKG: BUKTI KINERJA GURU */}
          {activeTab === "UKG" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-emerald-600" />
                    Penyerahan Laporan Bukti Kinerja Guru (UKG)
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Silakan lengkapi tagihan administrasi berkas pembelajaran (Modul, RPP) dan rekaman audio-visual video praktik mengajar Anda setiap bulannya.
                  </p>
                </div>
              </div>

              {/* SECTION 1: TAGIHAN AKTIF BULAN INI */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-705 uppercase tracking-wider">
                  Notifikasi & Daftar Tagihan Aktif
                </h4>

                {tagihanUkgList.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-700">Tidak ada tagihan aktif berjalan!</p>
                    <p className="text-[11px] text-slate-400">Seluruh tugas administrasi kinerja guru Anda telah tuntas atau belum diterbitkan oleh Admin.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {tagihanUkgList.map((tagihan) => {
                      // Find if this teacher has already submitted for this bill
                      const existingSubmission = pengumpulanUkgList.find(
                        (p) => p.tagihanId === tagihan.id && p.guruId === activeGuru.id
                      );

                      return (
                        <div 
                          key={tagihan.id} 
                          className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
                        >
                          <div className="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 border-b border-slate-100">
                            <div className="space-y-1">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-850 text-[10px] font-black rounded uppercase tracking-wider">
                                Bulan {tagihan.bulan}
                              </span>
                              <h5 className="font-extrabold text-slate-800 text-sm">{tagihan.namaTagihan}</h5>
                              <p className="text-[10px] text-slate-400">Dibuat pada: {tagihan.createdAt}</p>
                            </div>

                            <div>
                              {existingSubmission ? (
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black uppercase border ${
                                  existingSubmission.status === "Sudah Disetujui" 
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                                    : "bg-amber-50 text-amber-700 border-amber-100"
                                }`}>
                                  {existingSubmission.status === "Sudah Disetujui" ? (
                                    <>✓ Disetujui Admin</>
                                  ) : (
                                    <>⌛ Menunggu Persetujuan</>
                                  )}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 border border-rose-100 rounded-xl text-xs font-black uppercase animate-pulse">
                                  ⚠️ Belum Dikirim
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-5">
                            {/* IF ALREADY SUBMITTED, SHOW INFO */}
                            {existingSubmission ? (
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Link Dokumen Pembelajaran (G-Drive)</span>
                                    <a 
                                      href={existingSubmission.dokumenLink} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      referrerPolicy="no-referrer"
                                      className="inline-flex items-center gap-1 font-extrabold text-blue-650 hover:underline text-xs break-all"
                                    >
                                      <span>{existingSubmission.dokumenLink}</span>
                                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                    </a>
                                  </div>
                                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1">
                                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Link Video Pembelajaran (YouTube)</span>
                                    {existingSubmission.videoLink ? (
                                      <a 
                                        href={existingSubmission.videoLink} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        referrerPolicy="no-referrer"
                                        className="inline-flex items-center gap-1 font-extrabold text-red-650 hover:underline text-xs break-all"
                                      >
                                        <span>{existingSubmission.videoLink}</span>
                                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                      </a>
                                    ) : (
                                      <span className="text-slate-400 italic text-xs">Tidak disertakan</span>
                                    )}
                                  </div>
                                </div>

                                {existingSubmission.status !== "Sudah Disetujui" && (
                                  <div className="pt-2 border-t border-slate-100">
                                    <p className="text-[11px] text-slate-400 italic mb-2">Ingin memperbarui / mengedit link bukti kinerja?</p>
                                    <button
                                      id={`edit-ukg-btn-${tagihan.id}`}
                                      onClick={() => {
                                        // Show inline submission form by clearing submission link cache or open form
                                        const formsCopy = { ...ukgFormState };
                                        formsCopy[tagihan.id] = {
                                          dokumenLink: existingSubmission.dokumenLink,
                                          videoLink: existingSubmission.videoLink,
                                          isOpen: true
                                        };
                                        setUkgFormState(formsCopy);
                                      }}
                                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all"
                                    >
                                      Edit / Kirim Ulang Bukti Kinerja
                                    </button>
                                  </div>
                                )}
                              </div>
                            ) : (
                              /* NOT SUBMITTED YET: SHOW ACTION OR INLINE FORM */
                              <div className="space-y-4">
                                <p className="text-xs text-slate-505">
                                  Anda belum menyampaikan bukti video maupun dokumen berkas mengajar bulan ini. Silakan tekan tombol di bawah untuk melengkapi berkas.
                                </p>
                                {!ukgFormState[tagihan.id]?.isOpen ? (
                                  <button
                                    id={`open-form-ukg-${tagihan.id}`}
                                    onClick={() => {
                                      setUkgFormState(prev => ({
                                        ...prev,
                                        [tagihan.id]: { dokumenLink: "", videoLink: "", isOpen: true }
                                      }));
                                    }}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Upload className="w-3.5 h-3.5" /> Kirim Bukti Kinerja
                                  </button>
                                ) : null}
                              </div>
                            )}

                            {/* SUBMISSION FORM PANEL */}
                            {ukgFormState[tagihan.id]?.isOpen && (
                              <div className="mt-4 p-5 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-4 animate-in fade-in zoom-in-95 duration-100 max-w-xl">
                                <div className="flex items-center justify-between border-b border-slate-150 pb-2">
                                  <span className="text-xs font-black text-slate-700">Penyerahan Berkas Bukti</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setUkgFormState(prev => ({
                                        ...prev,
                                        [tagihan.id]: { ...prev[tagihan.id], isOpen: false }
                                      }));
                                    }}
                                    className="text-[11px] text-slate-400 hover:text-slate-650"
                                  >
                                    Tutup Form
                                  </button>
                                </div>

                                <div className="space-y-3">
                                  <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-700 block">Link Dokumen Pembelajaran (Google Drive) <span className="text-rose-500">*</span></label>
                                    <input 
                                      type="url"
                                      value={ukgFormState[tagihan.id]?.dokumenLink || ""}
                                      onChange={(e) => {
                                        setUkgFormState(prev => ({
                                          ...prev,
                                          [tagihan.id]: { ...prev[tagihan.id], dokumenLink: e.target.value }
                                        }));
                                      }}
                                      placeholder="https://drive.google.com/drive/folders/xxxx"
                                      required
                                      className="w-full text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2 outline-emerald-600 tracking-wide shadow-sm"
                                    />
                                    <p className="text-[10px] text-slate-400">Harap pastikan akses link Google Drive diatur ke "Siapa saja yang memiliki link" agar dapat diverifikasi Kepala Madrasah.</p>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-700 block">Link Video Praktik Mengajar (YouTube / G-Drive)</label>
                                    <input 
                                      type="url"
                                      value={ukgFormState[tagihan.id]?.videoLink || ""}
                                      onChange={(e) => {
                                        setUkgFormState(prev => ({
                                          ...prev,
                                          [tagihan.id]: { ...prev[tagihan.id], videoLink: e.target.value }
                                        }));
                                      }}
                                      placeholder="https://www.youtube.com/watch?v=xxxx"
                                      className="w-full text-xs font-bold bg-white border border-slate-200 rounded-xl px-3 py-2 outline-emerald-600 tracking-wide shadow-sm"
                                    />
                                    <p className="text-[10px] text-slate-400">Unggah video mengajar Anda ke Youtube atau Drive, lalu lampirkan tautannya di mari.</p>
                                  </div>

                                  <div className="flex gap-3 pt-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setUkgFormState(prev => ({
                                          ...prev,
                                          [tagihan.id]: { ...prev[tagihan.id], isOpen: false }
                                        }));
                                      }}
                                      className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                                    >
                                      Batal
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const doc = ukgFormState[tagihan.id]?.dokumenLink?.trim();
                                        const yt = ukgFormState[tagihan.id]?.videoLink?.trim() || "";
                                        if (!doc) {
                                          alert("Dokumen pembelajaran berupa link Google Drive wajib diisi.");
                                          return;
                                        }
                                        if (onKirimPengumpulanUkg) {
                                          onKirimPengumpulanUkg(tagihan.id, doc, yt, activeGuru.id, activeGuru.nama);
                                        }
                                        // Close form state
                                        setUkgFormState(prev => ({
                                          ...prev,
                                          [tagihan.id]: { ...prev[tagihan.id], isOpen: false }
                                        }));
                                      }}
                                      className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors"
                                    >
                                      Kirim Bukti Kinerja
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SECTION 2: TABEL RIWAYAT PENGUMPULAN */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-705 uppercase tracking-wider">
                  Riwayat Pengumpulan Bukti Kinerja Anda
                </h4>

                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  {pengumpulanUkgList.filter((p) => p.guruId === activeGuru.id).length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                      Belum ada riwayat pengumpulan berkas terdaftar atas nama Anda.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-widest leading-none">
                            <th className="py-3 px-6">Bulan Laporan</th>
                            <th className="py-3 px-6">Nama Tagihan</th>
                            <th className="py-3 px-6">Tanggal Kirim</th>
                            <th className="py-3 px-6">Berkas Dokumen</th>
                            <th className="py-3 px-6">Video Praktik</th>
                            <th className="py-3 px-6">Status Verifikasi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {pengumpulanUkgList
                            .filter((p) => p.guruId === activeGuru.id)
                            .map((p) => (
                              <tr key={p.id} className="hover:bg-slate-50/40 transition-colors">
                                <td className="py-4 px-6 font-black text-slate-850">{p.bulan}</td>
                                <td className="py-4 px-6 font-medium text-slate-700">{p.namaTagihan}</td>
                                <td className="py-4 px-6 text-slate-450 font-mono font-bold text-[11px]">{p.tanggalPengumpulan}</td>
                                <td className="py-4 px-6">
                                  <a 
                                    href={p.dokumenLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    referrerPolicy="no-referrer"
                                    className="inline-flex items-center gap-1 text-blue-600 hover:underline font-bold text-[11px]"
                                  >
                                    <span>Buka G-Drive</span>
                                    <ExternalLink className="w-3 h-3 text-blue-500" />
                                  </a>
                                </td>
                                <td className="py-4 px-6">
                                  {p.videoLink ? (
                                    <a 
                                      href={p.videoLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      referrerPolicy="no-referrer"
                                      className="inline-flex items-center gap-1 text-red-650 hover:underline font-bold text-[11px]"
                                    >
                                      <span>Buka Youtube</span>
                                      <ExternalLink className="w-3 h-3 text-red-500" />
                                    </a>
                                  ) : (
                                    <span className="text-slate-405 italic font-medium">Tidak ada</span>
                                  )}
                                </td>
                                <td className="py-4 px-6">
                                  {p.status === "Sudah Disetujui" ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 px-2.5 py-0.5 bg-emerald-50 border border-emerald-100 rounded text-[10px] font-black uppercase">
                                      Sudah Disetujui
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-amber-700 px-2.5 py-0.5 bg-amber-50 border border-amber-100 rounded text-[10px] font-black uppercase">
                                      Belum Disetujui
                                    </span>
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
            </div>
          )}

          {/* TAB 4: PROFIL GURU */}
          {activeTab === "PROFIL" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-sky-50 text-sky-800 rounded-2xl">
                    <User className="w-6 h-6 text-sky-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Profil & Biodata Pendidik MI</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Informasi resmi keanggotaan pendidik madrasah dan rangkuman aktivitas pelayanan pembelajaran serta refleksi guru sekelas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Left card: Bio */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                  <div className="text-center space-y-3">
                    <div className="w-24 h-24 bg-gradient-to-tr from-teal-800 to-emerald-600 rounded-full flex items-center justify-center text-4xl text-white mx-auto shadow-inner select-none font-bold">
                      {activeGuru.nama.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base">{activeGuru.nama}</h4>
                      <p className="text-xs text-slate-420 font-medium text-slate-500 mt-0.5">{activeGuru.mapelInduk}</p>
                    </div>
                    <span className="inline-block text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-3 py-1 rounded-full border border-emerald-100 uppercase tracking-widest select-none">
                      STATUS: AKTIF MENGAJAR
                    </span>
                  </div>

                  <div className="border-t border-slate-100 pt-4 space-y-3.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-bold">NIP / Kode Guru</span>
                      <span className="font-mono font-bold text-slate-700">{activeGuru.nip}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-bold">Asuhan Kelas</span>
                      <span className="font-bold text-slate-700 bg-slate-50 px-2.5 py-0.5 rounded border border-slate-100">{filterKelas === "Semua Kelas" ? "Wali Kelas Umum" : `Kelas ${filterKelas}`}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-bold">Kurikulum Acuan</span>
                      <span className="font-bold text-slate-700">KOSP Merdeka Kemenag</span>
                    </div>
                  </div>
                </div>

                {/* Right card: Stats & Dedication */}
                <div className="md:col-span-2 space-y-6">
                  {/* Grid stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-28">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Siswa Asuhan Terpantau</span>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-black text-slate-800">{relevantStudents.length}</span>
                        <span className="text-xs font-bold text-teal-650 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-150 text-teal-700">Madrasah</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-28">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Total Agenda Refleksi Anda</span>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-black text-slate-800">{reflectionAgendas.length}</span>
                        <span className="text-[10px] font-bold text-teal-650 bg-teal-50 px-1.5 py-0.5 rounded-md text-teal-700">Total Plot</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-28">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Refleksi Selesai Diserahkan</span>
                      <div className="flex justify-between items-end">
                        <span className="text-3xl font-black text-emerald-700">{reflectionAgendas.filter(r => r.status === "Selesai").length}</span>
                        <span className="text-[10px] font-extrabold text-emerald-805 bg-emerald-50 px-1.5 py-0.5 rounded text-emerald-700">Tuntas</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-28">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Refleksi Menanti Tindak Lanjut</span>
                      <div className="flex justify-between items-end">
                        <span className={`text-3xl font-black ${pendingReflectionsCount > 0 ? "text-amber-600 animate-pulse" : "text-slate-400"}`}>{pendingReflectionsCount}</span>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">Pending</span>
                      </div>
                    </div>
                  </div>

                  {/* Kemenag dedication text */}
                  <div className="bg-gradient-to-r from-teal-900 to-teal-950 p-6 rounded-2xl text-white space-y-3.5 shadow-sm border border-teal-850">
                    <div className="flex items-center gap-2 text-sm font-black text-emerald-400">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <span>Madrasah Ramah Anak & Berprestasi</span>
                    </div>
                    <p className="text-xs leading-relaxed text-teal-100">
                      Sebagai seorang pendidik di lingkungan Madrasah Ibtidaiyah, kompetensi kognitif yang Anda ulas melalui asesmen diagnostik berk berkala membantu menyusun peta jalan spiritual, moral, dan akademis yang berpihak kepada talenta unik setiap anak didik Madrasah.
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] text-teal-300 font-bold italic pt-1">
                      <span>“Pendidik Hebat, Madrasah Bermartabat.”</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: HASIL SUPERVISI */}
          {activeTab === "HASIL_SUPERVISI" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-teal-50 text-teal-800 rounded-2xl">
                    <UserCheck className="w-6 h-6 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Arsip Hasil Supervisi Akademik</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Kumpulan laporan hasil pemantauan proses belajar mengajar (KBM) yang divalidasi langsung oleh Kepala Madrasah selaku Supervisor.
                    </p>
                  </div>
                </div>
              </div>

              {supervisiHistory.filter(sv => sv.guruId === activeGuru.id).length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="text-4xl">🔎</div>
                    <h4 className="text-sm font-black text-slate-800">Belum Ada Riwayat Supervisi</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Kepala Madrasah belum menyimpan berkas hasil pengawasan supervisi di akun mereka untuk profil Anda saat ini.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          <th className="py-4.5 px-6 font-mono">Kode Supervisi</th>
                          <th className="py-4.5 px-6">Tanggal & Waktu</th>
                          <th className="py-4.5 px-6">Mata Pelajaran (Kelas)</th>
                          <th className="py-4.5 px-6">Supervisor</th>
                          <th className="py-4.5 px-6 text-center">Skor Akhir</th>
                          <th className="py-4.5 px-6 text-center">Predikat</th>
                          <th className="py-4.5 px-6 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {supervisiHistory
                          .filter(sv => sv.guruId === activeGuru.id)
                          .map((sv) => (
                            <tr key={sv.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-6 font-mono text-[10px] text-slate-400">
                                {sv.id}
                              </td>
                              <td className="py-4 px-6">
                                <div className="font-bold text-slate-900">{sv.tanggalSupervisi}</div>
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5">Waktu Kerja Rapor</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="font-bold text-slate-900 text-[13px]">{sv.mapelInduk || "Umum"}</div>
                                <span className="inline-block mt-1 text-[9px] bg-slate-100 text-slate-650 font-bold px-1.5 py-0.5 rounded border border-slate-200/50">
                                  Kelas {(activeGuru?.mapelInduk || "").match(/\d+/) ? (activeGuru?.mapelInduk || "").match(/\d+/)?.[0] : "MI"}
                                </span>
                              </td>
                              <td className="py-4 px-6 font-bold text-slate-800">
                                {sv.observerNama || "Kepala Madrasah"}
                              </td>
                              <td className="py-4 px-6 text-center">
                                <span className="text-sm font-black text-teal-700 font-mono">
                                  {sv.nilaiSkala100?.toFixed(1) || sv.totalSkor || 0}
                                </span>
                                <span className="text-[10px] text-slate-400"> / 100</span>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                                  sv.nilaiSkala100 >= 85
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-150"
                                    : sv.nilaiSkala100 >= 70
                                    ? "bg-teal-50 text-teal-800 border-teal-150"
                                    : "bg-amber-50 text-amber-800 border-amber-150"
                                }`}>
                                  {sv.kategori || "Cukup"}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right whitespace-nowrap">
                                <button
                                  onClick={() => setSelectedSupervisiDetail(sv)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-teal-800 font-black text-[11px] rounded-lg transition-all cursor-pointer border border-emerald-200"
                                >
                                  <span>🔎 Detail Laporan</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: HASIL PKG */}
          {activeTab === "HASIL_PKG" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-50 text-indigo-800 rounded-2xl">
                    <FileCheck2 className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Hasil Penilaian Kinerja Guru (PKG)</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Rekapitulasi Angka Kredit tahunan serta korelasi 14 Kompetensi Penilaian Kinerja resmi Kemenag & Ditjen Pendis.
                    </p>
                  </div>
                </div>
              </div>

              {pkgHistory.filter(pkg => pkg.guruId === activeGuru.id).length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="text-4xl">📝</div>
                    <h4 className="text-sm font-black text-slate-800">Belum Ada Hasil PKG</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Laporan akumulasi nilai Penilaian Kinerja Guru (PKG) belum dirampungkan oleh Tim Penilai atau Kepala Madrasah saat ini.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                          <th className="py-4.5 px-6">Tahun Anggaran</th>
                          <th className="py-4.5 px-6">Tanggal Penilaian</th>
                          <th className="py-4.5 px-6">Tim Penilai (Kamad)</th>
                          <th className="py-4.5 px-6 text-center">Total Skor (14-56)</th>
                          <th className="py-4.5 px-6 text-center">Konversi Skala 100</th>
                          <th className="py-4.5 px-6 text-center">Kategori Hasil</th>
                          <th className="py-4.5 px-6 text-center">Kredit Tahunan</th>
                          <th className="py-4.5 px-6 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {pkgHistory
                          .filter(pkg => pkg.guruId === activeGuru.id)
                          .map((pkg) => (
                            <tr key={pkg.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-4 px-6">
                                <span className="font-mono text-xs font-black text-slate-900 bg-indigo-50 border border-indigo-150 px-2.5 py-1 rounded">
                                  {pkg.tahun}
                                </span>
                              </td>
                              <td className="py-4 px-6 font-bold text-slate-800">
                                {pkg.tanggalPenilaian}
                              </td>
                              <td className="py-4 px-6 text-slate-800 font-semibold">
                                {pkg.penilaiNama || "Khoirul Anam, S.Pd.I."}
                              </td>
                              <td className="py-4 px-6 text-center font-mono font-bold">
                                {pkg.totalSkor || pkg.scores?.reduce((s: number, x: any) => s + (x.score || 0), 0) || 0} / 56
                              </td>
                              <td className="py-4 px-6 text-center font-mono font-black">
                                <span className="text-sm font-indigo font-black text-indigo-700">
                                  {pkg.nilaiSkala100?.toFixed(2) || "0.00"}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-center">
                                <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                                  pkg.kategori === "AMAT BAIK"
                                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                    : pkg.kategori === "BAIK"
                                    ? "bg-teal-50 text-teal-800 border-teal-200"
                                    : "bg-amber-50 text-amber-805 border-amber-200"
                                }`}>
                                  {pkg.kategori || "CUKUP"}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-center text-slate-900 font-extrabold font-mono text-[13px]">
                                {pkg.angkaKreditPersen || 100}%
                              </td>
                              <td className="py-4 px-6 text-right whitespace-nowrap">
                                <button
                                  onClick={() => setSelectedPkgDetail(pkg)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-805 border border-indigo-200 font-black text-[11px] rounded-lg transition-all cursor-pointer text-indigo-800"
                                >
                                  <span>📖 Lihat Rapor Kerja</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* DETIL SUPERVISI MODAL */}
          {selectedSupervisiDetail && (() => {
            const sv = selectedSupervisiDetail;
            const scoreSum = (arr: any[]) => arr ? arr.reduce((s: number, i: any) => s + (i.score || 0), 0) : 0;
            const totalPlanned = scoreSum(sv.perencanaanScores);
            const totalExec = scoreSum(sv.pelaksanaanScores);
            const totalAssess = scoreSum(sv.penilaianScores);
            return (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
                  <div className="bg-gradient-to-r from-teal-950 to-emerald-950 text-white p-6 rounded-t-3xl flex justify-between items-center shrink-0">
                    <div>
                      <span className="text-[10px] bg-emerald-900/60 text-emerald-300 font-black tracking-widest uppercase px-2.5 py-1 rounded border border-emerald-800/40">
                        {sv.id}
                      </span>
                      <h3 className="text-base font-black text-white mt-2">Laporan Komparatif Hasil Supervisi Kelas</h3>
                    </div>
                    <button
                      onClick={() => setSelectedSupervisiDetail(null)}
                      className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white select-none transition-all cursor-pointer font-black text-xs px-3 py-1.5"
                    >
                      ✕ Tutup
                    </button>
                  </div>

                  <div className="overflow-y-auto p-6 md:p-8 space-y-6 flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                      <div>
                        <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider select-none">Mata Pelajaran</div>
                        <div className="text-xs font-extrabold text-slate-900 mt-0.5">{sv.mapelInduk || activeGuru.mapelInduk}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider select-none">Supervisor</div>
                        <div className="text-xs font-extrabold text-slate-900 mt-0.5">{sv.observerNama || "Kepala Madrasah"}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider select-none">Tanggal Pelaksanaan</div>
                        <div className="text-xs font-extrabold text-slate-900 mt-0.5">{sv.tanggalSupervisi}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-400 font-black uppercase tracking-wider select-none">Nilai / Kategori</div>
                        <div className="text-xs font-extrabold text-slate-900 mt-0.5 flex gap-2 items-center">
                          <span className="font-mono text-sm font-black text-teal-700">{sv.nilaiSkala100?.toFixed(1) || 0}</span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-250 uppercase">{sv.kategori || "Baik"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex justify-between items-center">
                          <h4 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider">A. Tahap Perencanaan Persiapan KBM (10 Indikator)</h4>
                          <span className="text-xs font-bold text-slate-500 font-mono">Skor: {totalPlanned} / 40</span>
                        </div>
                        <div className="divide-y divide-slate-100 bg-white">
                          {sv.perencanaanScores?.map((scoreItem) => {
                            const meta = supervisiIndicatorMeta[scoreItem.id] || { name: scoreItem.name || scoreItem.id, desc: "" };
                            return (
                              <div key={scoreItem.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-sans">
                                <div className="flex-1 space-y-1">
                                  <div className="font-extrabold text-slate-800 flex items-center gap-2">
                                    <span className="font-mono text-[10px] bg-slate-100 text-slate-550 px-1.5 py-0.5 rounded border border-slate-200">{scoreItem.id}</span>
                                    <span>{meta.name}</span>
                                  </div>
                                  {meta.desc && <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">{meta.desc}</p>}
                                  {scoreItem.catatan && (
                                    <div className="text-[10px] bg-emerald-50/50 text-slate-650 border border-emerald-100 rounded p-2 italic font-mono mt-1 leading-snug">
                                      💬 Note: {scoreItem.catatan}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                                  <span className="text-slate-400 font-bold">Skor:</span>
                                  <span className={`px-2 py-1 rounded font-black ${
                                    scoreItem.score === 4
                                      ? "bg-emerald-50 text-emerald-800"
                                      : scoreItem.score === 3
                                      ? "bg-teal-50 text-teal-800"
                                      : "bg-amber-50 text-amber-800"
                                  }`}>
                                    {scoreItem.score} / 4
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex justify-between items-center">
                          <h4 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider">B. Tahap Pelaksanaan Pembelajaran (10 Indikator)</h4>
                          <span className="text-xs font-bold text-slate-500 font-mono">Skor: {totalExec} / 40</span>
                        </div>
                        <div className="divide-y divide-slate-100 bg-white">
                          {sv.pelaksanaanScores?.map((scoreItem) => {
                            const meta = supervisiIndicatorMeta[scoreItem.id] || { name: scoreItem.name || scoreItem.id, desc: "" };
                            return (
                              <div key={scoreItem.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-sans">
                                <div className="flex-1 space-y-1">
                                  <div className="font-extrabold text-slate-800 flex items-center gap-2">
                                    <span className="font-mono text-[10px] bg-slate-100 text-slate-550 px-1.5 py-0.5 rounded border border-slate-200">{scoreItem.id}</span>
                                    <span>{meta.name}</span>
                                  </div>
                                  {meta.desc && <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">{meta.desc}</p>}
                                  {scoreItem.catatan && (
                                    <div className="text-[10px] bg-sky-50/50 text-slate-650 border border-sky-100 rounded p-2 italic font-mono mt-1 leading-snug">
                                      💬 Note: {scoreItem.catatan}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                                  <span className="text-slate-400 font-bold">Skor:</span>
                                  <span className={`px-2 py-1 rounded font-black ${
                                    scoreItem.score === 4
                                      ? "bg-emerald-50 text-emerald-800"
                                      : scoreItem.score === 3
                                      ? "bg-teal-50 text-teal-800"
                                      : "bg-amber-50 text-amber-800"
                                  }`}>
                                    {scoreItem.score} / 4
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex justify-between items-center">
                          <h4 className="text-xs font-extrabold uppercase text-slate-900 tracking-wider">C. Tahap Penilaian Hasil Belajar (5-6 Indikator)</h4>
                          <span className="text-xs font-bold text-slate-500 font-mono">Skor: {totalAssess} / 24</span>
                        </div>
                        <div className="divide-y divide-slate-100 bg-white">
                          {sv.penilaianScores?.map((scoreItem) => {
                            const meta = supervisiIndicatorMeta[scoreItem.id] || { name: scoreItem.name || scoreItem.id, desc: "" };
                            return (
                              <div key={scoreItem.id} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs font-sans">
                                <div className="flex-1 space-y-1">
                                  <div className="font-extrabold text-slate-800 flex items-center gap-2">
                                    <span className="font-mono text-[10px] bg-slate-100 text-slate-550 px-1.5 py-0.5 rounded border border-slate-200">{scoreItem.id}</span>
                                    <span>{meta.name}</span>
                                  </div>
                                  {meta.desc && <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">{meta.desc}</p>}
                                  {scoreItem.catatan && (
                                    <div className="text-[10px] bg-amber-50/50 text-slate-650 border border-amber-100 rounded p-2 italic font-mono mt-1 leading-snug">
                                      💬 Note: {scoreItem.catatan}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 shrink-0 font-mono text-xs">
                                  <span className="text-slate-400 font-bold">Skor:</span>
                                  <span className={`px-2 py-1 rounded font-black ${
                                    scoreItem.score === 4
                                      ? "bg-emerald-50 text-emerald-800"
                                      : scoreItem.score === 3
                                      ? "bg-teal-50 text-teal-800"
                                      : "bg-amber-50 text-amber-800"
                                  }`}>
                                    {scoreItem.score} / 4
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {sv.rencanaTindakLanjut && (
                      <div className="bg-amber-50/70 border border-amber-150 rounded-2xl p-6.5 space-y-2.5">
                        <h4 className="text-xs font-black text-amber-900 uppercase tracking-widest flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-600 animate-pulse animate-duration-1000" /> Rekomendasi Rencana Tindak Lanjut Hasil Supervisi (Analisis AI)
                        </h4>
                        <div className="text-xs leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                          {sv.rencanaTindakLanjut}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-50 px-6 py-4.5 rounded-b-3xl border-t border-slate-200 flex justify-end shrink-0">
                    <button
                      onClick={() => setSelectedSupervisiDetail(null)}
                      className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl cursor-pointer select-none shadow-xs transition-colors"
                    >
                      Mengerti & Konfirmasi
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* DETIL PKG MODAL */}
          {selectedPkgDetail && (() => {
            const pkg = selectedPkgDetail;
            return (
              <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
                  <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 text-white p-6 rounded-t-3xl flex justify-between items-center shrink-0">
                    <div>
                      <span className="text-[10px] bg-indigo-900/60 text-indigo-300 font-black tracking-widest uppercase px-2.5 py-1 rounded border border-indigo-800/40">
                        Arsip PKG Kemenag ({pkg.tahun})
                      </span>
                      <h3 className="text-base font-black text-white mt-1.5">Penilaian Kinerja Guru (PKG) Tahunan</h3>
                    </div>
                    <button
                      onClick={() => setSelectedPkgDetail(null)}
                      className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white select-none transition-all cursor-pointer font-black text-xs px-3 py-1.5"
                    >
                      ✕ Tutup
                    </button>
                  </div>

                  <div className="overflow-y-auto p-6 md:p-8 space-y-6 flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-200 text-xs">
                      <div className="space-y-2">
                        <h4 className="font-extrabold child:pb-1 pb-1 uppercase text-slate-400 tracking-wider text-[9px] border-b border-slate-200">Biodata Guru Yang Dinilai</h4>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Nama Guru</span>
                          <span className="col-span-2 font-extrabold text-slate-800">{pkg.namaGuru}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">NIP / NUPTK</span>
                          <span className="col-span-2 font-mono font-bold text-slate-700">{pkg.nipGuru || "-"}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Pangkat/Gol.</span>
                          <span className="col-span-2 font-bold text-slate-700">{pkg.pangkatGolongan || "Penata / III/c"}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Jabatan Guru</span>
                          <span className="col-span-2 font-bold text-slate-700">{pkg.jabatan || "Guru Muda"}</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-extrabold uppercase text-slate-400 tracking-wider text-[9px] border-b border-slate-200 pb-1">Keterangan Tim Penilai (Supervisor)</h4>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Penilai</span>
                          <span className="col-span-2 font-extrabold text-slate-800">{pkg.penilaiNama || "Khoirul Anam, S.Pd.I."}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Jabatan Penilai</span>
                          <span className="col-span-2 font-bold text-slate-700">Kepala Madrasah</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Periode Kerja</span>
                          <span className="col-span-2 font-bold text-slate-700 font-mono text-[11px]">1 Januari - 31 Desember {pkg.tahun}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 py-0.5">
                          <span className="text-slate-400 font-bold">Tanggal Ulas</span>
                          <span className="col-span-2 font-bold text-slate-700">{pkg.tanggalPenilaian}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-150 text-center">
                        <span className="text-[10px] text-emerald-800 uppercase font-black tracking-widest block">Total Skor PKG</span>
                        <span className="text-2xl font-black text-emerald-950 block mt-1">{pkg.totalSkor || 0}</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Batas Maksimum 56</span>
                      </div>

                      <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-150 text-center">
                        <span className="text-[10px] text-indigo-800 uppercase font-black tracking-widest block">Skala Konversi (100)</span>
                        <span className="text-2xl font-black text-indigo-950 block mt-1">{pkg.nilaiSkala100?.toFixed(2) || "0.00"}</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Persentase Kinerja</span>
                      </div>

                      <div className="bg-sky-50/50 p-4 rounded-xl border border-sky-150 text-center">
                        <span className="text-[10px] text-sky-800 uppercase font-black tracking-widest block">Kategori Prestasi</span>
                        <span className="text-slate-900 text-xs font-black block mt-2 border border-sky-200 bg-white rounded-full px-2 py-0.5 w-fit mx-auto">
                          {pkg.kategori || "BAIK"}
                        </span>
                        <span className="text-[9px] text-slate-400 block mt-1">Ditjen Pendis Stan</span>
                      </div>

                      <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-150 text-center">
                        <span className="text-[10px] text-amber-800 uppercase font-black tracking-widest block">Akumulasi Kredit</span>
                        <span className="text-2xl font-black text-amber-950 block mt-1">{pkg.angkaKreditPersen || 100}%</span>
                        <span className="text-[9px] text-slate-400 block mt-0.5">Penetapan Angka Kredit</span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Breakdown 14 Indikator Evaluasi Utama PKG</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pkgCompetenciesMeta.map((comp) => {
                          const assignedScoreObj = pkg.scores?.find(s => s.id === comp.id) || { score: 3, catatan: "" };
                          return (
                            <div key={comp.id} className="bg-white p-4.5 rounded-2xl border border-slate-200/95 flex flex-col justify-between space-y-3 shadow-xs hover:border-indigo-300 transition-all text-xs font-sans">
                              <div className="space-y-1.5">
                                <div className="flex justify-between items-start gap-2">
                                  <span className="text-[9px] font-black uppercase text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-md">
                                    {comp.domain}
                                  </span>
                                  <span className={`text-[10px] font-black font-mono border px-2 py-0.5 rounded ${
                                    assignedScoreObj.score === 4
                                      ? "bg-emerald-50 text-emerald-800 border-emerald-150"
                                      : assignedScoreObj.score === 3
                                      ? "bg-teal-50 text-teal-800 border-teal-150"
                                      : "bg-amber-50 text-amber-808 border-amber-150"
                                  }`}>
                                    Skor: {assignedScoreObj.score} / 4
                                  </span>
                                </div>
                                <h5 className="font-extrabold text-[12px] text-slate-900 leading-snug">
                                  {comp.id}. {comp.name}
                                </h5>
                                <p className="text-[10.5px] text-slate-400 leading-normal font-semibold">
                                  {comp.desc}
                                </p>
                              </div>

                              {assignedScoreObj.catatan ? (
                                <div className="text-[10px] bg-slate-50 text-slate-650 border border-slate-200 rounded p-2.5 font-semibold leading-normal italic">
                                  💬 Ulasan Penilai: {assignedScoreObj.catatan}
                                </div>
                              ) : (
                                <div className="text-[9.5px] text-slate-400 italic">
                                  *Tidak ada catatan khusus untuk indikator ini.
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 px-6 py-4.5 rounded-b-3xl border-t border-slate-200 flex justify-end shrink-0">
                    <button
                      onClick={() => setSelectedPkgDetail(null)}
                      className="px-5 py-2.5 bg-indigo-950 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl cursor-pointer select-none shadow-xs transition-colors"
                    >
                      Konfirmasi Persetujuan Laporan PKG
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

        </main>

        {/* Footer information bar */}
        <footer className="bg-white border-t border-slate-200 py-5 text-center text-slate-400 text-[11px] font-medium font-sans shrink-0">
          <div className="max-w-5xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>&copy; {new Date().getFullYear()} Aplikasi Pintar Diagnostik Evaluasi MI.</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Platform Penilaian Berbasis Analisis Umpan Balik Mutu Guru
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// METADATA LOOKUPS FOR THE GURU DETAILS DISCOVERY PREVIEWS
// -------------------------------------------------------------

const supervisiIndicatorMeta: Record<string, { name: string; desc: string }> = {
  P1: { name: "Kelengkapan Identitas", desc: "Kesesuaian identitas modul ajar/RPP yang memuat Satuan Pendidikan, Mata Pelajaran, Kelas/Semester, Alokasi Waktu, dll." },
  P2: { name: "Tujuan Pembelajaran (TP)", desc: "TP dirumuskan secara operasional berbasis kompetensi, lingkup materi, serta mengarah pada sasaran capaian." },
  P3: { name: "Asesmen Awal", desc: "Memuat strategi asesmen diagnostik numerasi/literasi awal untuk mendeteksi tingkat kesiapan belajar siswa." },
  P4: { name: "Pemahaman Bermakna", desc: "Adanya skenario pertanyaan pemantik konsep utama yang relevan dengan kehidupan nyata peserta didik." },
  P5: { name: "Kegiatan Pendahuluan", desc: "Meliputi skenario pembacaan doa, apersepsi keterkaitan materi, penyampaian target, dan skenario motivasi diri." },
  P6: { name: "Kegiatan Inti (Diferensiasi)", desc: "Urutan aktivitas memfasilitasi keragaman gaya belajar siswa (Diferensiasi Proses, Konten, atau Produk)." },
  P7: { name: "Integrasi DPL & Panca Cinta", desc: "Memasukkan pedoman DPL (Desain Pembelajaran Luar-biasa) serta 5 pilar karakter Panca Cinta (ketaqwaan, kemandirian, ukhuwah, kebangsaan, dan keluhuran adab)." },
  P8: { name: "Kegiatan Penutup", desc: "Skenario refleksi kelas dua arah, penarikan kesimpulan sosiologis, evaluasi kilat, dan doa penutup." },
  P9: { name: "Instrumen Asesmen", desc: "Kelengkapan kisi-kisi atau lembar penilaian proses beserta rubrik ketercapaian kriteria ketuntasan (KKTP)." },
  P10: { name: "Media & Bahan Ajar", desc: "Pemilihan rujukan literasi, LKS, buku panduan, atau media manipulatif digital interaktif yang relevan." },
  
  L1: { name: "Kesiapan Belajar", desc: "Mempersiapkan fisik, mental, kebersihan kelas, kesiapan emosi dan kerapihan adab berpakaian peserta didik." },
  L2: { name: "Apersepsi & Motivasi", desc: "Efektif mengaitkan materi prasyarat terdahulu dan menyuntikkan motivasi maslahat harian materi di masa depan." },
  L3: { name: "Penguasaan Materi", desc: "Kejelasan ilmiah penyampaian konsep studi, kelancaran uraian, kedalaman ilustrasi, tanpa miskonsepsi." },
  L4: { name: "Pendekatan/Model", desc: "Penerapan strategi berpusat pada siswa (Discovery, Project/Problem-Based Learning, atau Inkuiri Terbimbing)." },
  L5: { name: "Pembelajaran Berdiferensiasi", desc: "Melayani keragaman siswa lewat bimbingan terfokus ke kelompok lamban dan pengayaan ke kelompok cepat." },
  L6: { name: "Penggunaan Media/IT", desc: "Pemanfaatan media IT (Laptop, LCD Projector, Video animasi) atau alat peraga fisik interaktif buatan mandiri." },
  L7: { name: "Integrasi DPL & Panca Cinta", desc: "Membiasakan perilaku luhur, toleransi, cinta tanah air, kemandirian belajar, dan keadaban mulia sesuai pilar Panca Cinta selama KBM." },
  L8: { name: "Pengelolaan Kelas", desc: "Kecakapan guru melerai kegaduhan di kelas, membagi tim, mengatur mobilitas fisik, menjaga atensi aktif siswa." },
  L9: { name: "Asesmen Formatif", desc: "Eksplorasi pemahaman langsung di tengah pembelajaran melalui kuis lisan, lembar silang, atau isyarat jempol." },
  L10: { name: "Refleksi & Simpulan", desc: "Membimbing siswa merangkum benang merah materi ajar dan memberikan penguatan nilai afektif spiritual." },

  A1: { name: "Kisi-Kisi Penilaian", desc: "Memiliki tabel kisi-kisi penulisan soal yang menjabarkan kompetensi dasar, stimulus, dan level kognitif anak." },
  A2: { name: "Asesmen Kognitif", desc: "Instrumen pengujian ranah pengetahuan (PG, Isian, Esai Terbuka) dengan kunci jawaban yang andal." },
  A3: { name: "Asesmen Keterampilan", desc: "Lembar penilaian praktik unjuk kerja murid, portofolio tugas kreatif, proyek eksperimental, atau demonstrasi." },
  A4: { name: "Asesmen Sikap", desc: "Jurnal observasi harian mencatat perkembangan spiritualitas (shalat, doa) dan sosial (disiplin, toleransi)." },
  A5: { name: "Analisis Hasil Evaluasi", desc: "Tabel rekapitulasi nilai untuk mengetahui ketuntasan belajar perorangan maupun klasikal berdasarkan KKTP." },
  A6: { name: "Seksi Umpan Balik", desc: "Tindak lanjut remediasi / pengayaan serta pelaporan berkala hasil studi siswa pada walimurid." }
};

const pkgCompetenciesMeta = [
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
