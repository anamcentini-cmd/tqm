import React, { useState, useEffect, useRef } from "react";
import { Siswa, Jadwal, Soal, HasilUjian, HistoryRTL, AdminUser, Guru, JadwalRefleksi, InstrumentItem, InstrumentConfig, JadwalSupervisi, TagihanUkg, PengumpulanUkg } from "./types";
import {
  initialSiswaList,
  initialJadwalList,
  initialSoalList,
  initialHasilUjianList,
} from "./data/mockData";

// Subcomponents import
import AdminSchedule from "./components/AdminSchedule";
import AdminQuestion from "./components/AdminQuestion";
import AdminStudent from "./components/AdminStudent";
import AdminTeacher from "./components/AdminTeacher";
import AdminLaporan from "./components/AdminLaporan";
import AdminRTL from "./components/AdminRTL";
import AdminHistoryRTL from "./components/AdminHistoryRTL";
import AdminInstrument from "./components/AdminInstrument";
import AdminEDGAnalysis from "./components/AdminEDGAnalysis";
import GuruDashboard from "./components/GuruDashboard";
import AdminPKG from "./components/AdminPKG";
import AdminSupervisi from "./components/AdminSupervisi";
import AdminUkg from "./components/AdminUkg";
import { downloadSingleReportWord, printSingleReportPDF } from "./utils/reportGenerator";

// Icon imports
import {
  Lock,
  User,
  GraduationCap,
  Sparkles,
  ListTodo,
  Calendar,
  BookOpen,
  Users,
  BarChart3,
  Lightbulb,
  Settings,
  LogOut,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  HelpCircle,
  School,
  FileCheck,
  Award,
  History,
  ClipboardList,
  TrendingUp,
} from "lucide-react";

const saveToServer = async (key: string, data: any) => {
  try {
    await fetch(`/api/db/${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data })
    });
  } catch (e) {
    console.warn(`Error saving ${key} to server:`, e);
  }
};

const syncWithServer = async (key: string, localData: any, setter: (val: any) => void) => {
  try {
    const res = await fetch(`/api/db/${key}`);
    const result = await res.json();
    if (result.success) {
      if (result.data !== null) {
        setter(result.data);
        localStorage.setItem(`ais_${key}`, JSON.stringify(result.data));
      } else if (localData !== null && localData !== undefined) {
        await fetch(`/api/db/${key}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: localData })
        });
      }
    }
  } catch (e) {
    console.warn(`Sync warning for key ${key}:`, e);
  }
};

export default function App() {
  const [isInitiallySynced, setIsInitiallySynced] = useState(false);

  // Master Persisted States in localStorage
  const [siswaList, setSiswaList] = useState<Siswa[]>(() => {
    try {
      const saved = localStorage.getItem("ais_siswa_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return initialSiswaList;
  });

  const [jadwalList, setJadwalList] = useState<Jadwal[]>(() => {
    try {
      const saved = localStorage.getItem("ais_jadwal_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}

    // Dynamically set active exams dates to 'today' so student can always test immediately
    const todayStr = new Date().toISOString().split("T")[0];
    return initialJadwalList.map((j) => {
      if (j.id === "j1" || j.id === "j2") {
        return { ...j, tanggal: todayStr };
      }
      return j;
    });
  });

  const [soalList, setSoalList] = useState<Soal[]>(() => {
    try {
      const saved = localStorage.getItem("ais_soal_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return initialSoalList;
  });

  const [hasilList, setHasilList] = useState<HasilUjian[]>(() => {
    try {
      const saved = localStorage.getItem("ais_hasil_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return initialHasilUjianList;
  });

  const [guruList, setGuruList] = useState<Guru[]>(() => {
    const saved = localStorage.getItem("ais_guru_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // use default
      }
    }
    return [
      { id: "g1", nama: "Ust. H. Ahmad Dahlan, S.Pd.I", nip: "1978021401", mapelInduk: "Guru Mapel", password: "dahlan" },
      { id: "g2", nama: "Siti Rahmawati, S.Pd", nip: "1985062202", mapelInduk: "Guru Kelas 2", password: "rahma" },
      { id: "g3", nama: "Bambang Pamungkas, M.Pd", nip: "1990031103", mapelInduk: "Guru Mapel", password: "bambang" }
    ];
  });

  // Saving states to localStorage via useEffect
  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_siswa_list", JSON.stringify(siswaList));
      saveToServer("siswa_list", siswaList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [siswaList, isInitiallySynced]);

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_jadwal_list", JSON.stringify(jadwalList));
      saveToServer("jadwal_list", jadwalList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [jadwalList, isInitiallySynced]);

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_soal_list", JSON.stringify(soalList));
      saveToServer("soal_list", soalList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [soalList, isInitiallySynced]);

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_hasil_list", JSON.stringify(hasilList));
      saveToServer("hasil_list", hasilList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [hasilList, isInitiallySynced]);

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_guru_list", JSON.stringify(guruList));
      saveToServer("guru_list", guruList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [guruList, isInitiallySynced]);

  const [adminList, setAdminList] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem("ais_admin_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // use default
      }
    }
    return [
      { id: "adm1", username: "admin", nama: "Administrator Utama", password: "admin" },
      { id: "adm2", username: "guru", nama: "Ustadz Pengajar Kelas", password: "guru" },
      { id: "adm3", username: "ustadz", nama: "Khoirul Anam, S.Pd.I.", password: "ustadz" }
    ];
  });

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_admin_list", JSON.stringify(adminList));
      saveToServer("admin_list", adminList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [adminList, isInitiallySynced]);

  const [jadwalRefleksiList, setJadwalRefleksiList] = useState<JadwalRefleksi[]>(() => {
    const saved = localStorage.getItem("ais_jadwal_refleksi_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // use default
      }
    }
    const todayStr = new Date().toISOString().split("T")[0];
    return [
      {
        id: "rf1",
        namaAgenda: "Apresiasi & Refleksi Hasil Pembelajaran Kelas 2",
        guruId: "g2", // specifically target Siti Rahmawati
        tanggal: todayStr,
        waktuMulai: "12:30",
        waktuSelesai: "14:00",
        topik: "Bagaimana tanggapan ustadzah terkait siswa yang mengalami kesulitan dalam pengenalan suku kata terbuka pada evaluasi literasi awal? Tuliskan ide tindak lanjut praktis.",
        status: "Belum Mulai"
      },
      {
        id: "rf2",
        namaAgenda: "Refleksi Hasil Diagnostik Literasi-Numerasi General",
        guruId: "Semua Guru",
        tanggal: todayStr,
        waktuMulai: "13:00",
        waktuSelesai: "15:00",
        topik: "Lakukan analisis faktor penyebab utama siswa MI masih di level 'Perlu Intervensi Khusus' dalam operasi penjumlahan dasar. Tuliskan komitmen kelas.",
        status: "Belum Mulai"
      }
    ];
  });

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_jadwal_refleksi_list", JSON.stringify(jadwalRefleksiList));
      saveToServer("jadwal_refleksi_list", jadwalRefleksiList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [jadwalRefleksiList, isInitiallySynced]);

  const [jadwalSupervisiList, setJadwalSupervisiList] = useState<JadwalSupervisi[]>(() => {
    const saved = localStorage.getItem("ais_jadwal_supervisi_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // use default
      }
    }
    const todayStr = new Date().toISOString().split("T")[0];
    return [
      {
        id: "sv1",
        guruId: "g1", // Akhmad Fauzi
        tanggal: todayStr,
        waktuMulai: "08:15",
        waktuSelesai: "09:45",
        supervisor: "Khoirul Anam, S.Pd.I.",
        kelas: "Kelas 3",
        mapel: "Integrasi DPL & Panca Cinta",
        status: "Belum Mulai"
      },
      {
        id: "sv2",
        guruId: "g2", // Siti Rahmawati
        tanggal: todayStr,
        waktuMulai: "10:00",
        waktuSelesai: "11:30",
        supervisor: "Khoirul Anam, S.Pd.I.",
        kelas: "Kelas 2",
        mapel: "Integrasi DPL & Panca Cinta",
        status: "Belum Mulai"
      }
    ];
  });

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_jadwal_supervisi_list", JSON.stringify(jadwalSupervisiList));
      saveToServer("jadwal_supervisi_list", jadwalSupervisiList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [jadwalSupervisiList, isInitiallySynced]);

  const handleAddJadwalSupervisi = (fresh: Omit<JadwalSupervisi, "id">) => {
    const newSupervisi: JadwalSupervisi = {
      ...fresh,
      id: "sv_" + Math.random().toString(36).substring(2, 9).toUpperCase()
    };
    setJadwalSupervisiList((prev) => [newSupervisi, ...prev]);
  };

  const handleDeleteJadwalSupervisi = (id: string) => {
    setJadwalSupervisiList((prev) => prev.filter((r) => r.id !== id));
  };

  const handleUpdateJadwalSupervisi = (updated: JadwalSupervisi) => {
    setJadwalSupervisiList((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
  };

  const handleAddJadwalRefleksi = (fresh: Omit<JadwalRefleksi, "id">) => {
    if (fresh.guruId === "Semua Guru") {
      const generateds: JadwalRefleksi[] = guruList.map((g) => ({
        ...fresh,
        id: "rf_" + Math.random().toString(36).substring(2, 9).toUpperCase() + "_" + g.id,
        guruId: g.id,
        namaAgenda: fresh.namaAgenda
      }));
      setJadwalRefleksiList((prev) => [...generateds, ...prev]);
    } else {
      const newRefleksi: JadwalRefleksi = {
        ...fresh,
        id: "rf_" + Math.random().toString(36).substring(2, 9).toUpperCase()
      };
      setJadwalRefleksiList((prev) => [newRefleksi, ...prev]);
    }
  };

  const handleDeleteJadwalRefleksi = (id: string) => {
    setJadwalRefleksiList((prev) => prev.filter((r) => r.id !== id));
  };

  const handleUpdateJadwalRefleksi = (updated: JadwalRefleksi) => {
    setJadwalRefleksiList((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
  };

  const handleCompleteRefleksi = (
    id: string, 
    catatan: string, 
    instrumentType?: "LIKERT" | "ESAI" | "RATING", 
    jawabanInstrument?: Record<string, string | number>
  ) => {
    setJadwalRefleksiList((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Selesai",
              catatanRefleksi: catatan,
              tanggalSelesai: new Date().toLocaleString("id-ID") + " WIB",
              instrumentType,
              jawabanInstrument
            }
          : r
      )
    );
  };

  // Auth / Navigation states
  const [currentView, setCurrentView] = useState<
    "LOGIN" | "ADMIN_DASHBOARD" | "SISWA_DASHBOARD" | "SISWA_EXAM" | "SISWA_EXAM_SUCCESS" | "GURU_DASHBOARD"
  >("LOGIN");
  const [userRole, setUserRole] = useState<"ADMIN" | "SISWA" | "GURU" | null>(null);
  const [activeSiswa, setActiveSiswa] = useState<Siswa | null>(null);
  const [activeGuru, setActiveGuru] = useState<Guru | null>(null);
  const [isGradingEssays, setIsGradingEssays] = useState(false);

  // Admin Active Tab
  const [adminTab, setAdminTab] = useState<
    "BERANDA" | "JADWAL" | "SOAL" | "SISWA" | "GURU" | "REKAP" | "REKOMENDASI" | "RIWAYAT" | "PENGATURAN" | "INSTRUMEN" | "HASIL_EDG" | "PKG" | "SUPERVISI" | "UKG"
  >("BERANDA");

  // State UKG
  const [tagihanUkgList, setTagihanUkgList] = useState<TagihanUkg[]>(() => {
    try {
      const saved = localStorage.getItem("ais_tagihan_ukg_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [
      { id: "t1", namaTagihan: "Bukti Kinerja Guru Bulanan", bulan: "Juni 2026", createdAt: "2026-06-20 10:00" }
    ];
  });

  const [pengumpulanUkgList, setPengumpulanUkgList] = useState<PengumpulanUkg[]>(() => {
    try {
      const saved = localStorage.getItem("ais_pengumpulan_ukg_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [
      {
        id: "p1",
        tagihanId: "t1",
        namaTagihan: "Bukti Kinerja Guru Bulanan",
        bulan: "Juni 2026",
        guruId: "g2",
        namaGuru: "Siti Rahmawati, S.Pd",
        tanggalPengumpulan: "2026-06-21",
        dokumenLink: "https://drive.google.com/drive/folders/1abcSitiUkgSample",
        videoLink: "https://www.youtube.com/watch?v=sampleSitiUkg",
        status: "Belum Disetujui"
      }
    ];
  });

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_tagihan_ukg_list", JSON.stringify(tagihanUkgList));
      saveToServer("tagihan_ukg_list", tagihanUkgList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [tagihanUkgList, isInitiallySynced]);

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_pengumpulan_ukg_list", JSON.stringify(pengumpulanUkgList));
      saveToServer("pengumpulan_ukg_list", pengumpulanUkgList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [pengumpulanUkgList, isInitiallySynced]);

  const handleAddTagihanUkg = (namaTagihan: string, bulan: string) => {
    const newTagihan: TagihanUkg = {
      id: "t_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
      namaTagihan,
      bulan,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setTagihanUkgList((prev) => [newTagihan, ...prev]);
  };

  const handleDeleteTagihanUkg = (id: string) => {
    setTagihanUkgList((prev) => prev.filter((t) => t.id !== id));
    setPengumpulanUkgList((prev) => prev.filter((p) => p.tagihanId !== id));
  };

  const handleKirimPengumpulanUkg = (tagihanId: string, docLink: string, ytLink: string, gId: string, gNama: string) => {
    const tagihan = tagihanUkgList.find(t => t.id === tagihanId);
    if (!tagihan) return;

    setPengumpulanUkgList((prev) => {
      const existingIdx = prev.findIndex((p) => p.tagihanId === tagihanId && p.guruId === gId);
      const submissionData: PengumpulanUkg = {
        id: existingIdx >= 0 ? prev[existingIdx].id : "p_" + Math.random().toString(36).substring(2, 9).toUpperCase(),
        tagihanId,
        namaTagihan: tagihan.namaTagihan,
        bulan: tagihan.bulan,
        guruId: gId,
        namaGuru: gNama,
        tanggalPengumpulan: new Date().toISOString().split("T")[0],
        dokumenLink: docLink,
        videoLink: ytLink,
        status: "Belum Disetujui"
      };

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = submissionData;
        return copy;
      } else {
        return [submissionData, ...prev];
      }
    });
  };

  const handleSetujuiPengumpulanUkg = (pengumpulanId: string) => {
    setPengumpulanUkgList((prev) =>
      prev.map((p) => (p.id === pengumpulanId ? { ...p, status: "Sudah Disetujui" } : p))
    );
  };

  // Instrument states and persistence
  const [instrumentList, setInstrumentList] = useState<InstrumentConfig[]>(() => {
    try {
      const saved = localStorage.getItem("ais_instrument_refleksi_list");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}

    return [
      {
        id: "inst_default_likert",
        type: "LIKERT",
        judul: "Refleksi Mandiri Kesiapan Mengajar",
        deskripsi: "Form evaluasi diri guru madrasah dalam menyusun pengajaran berdiferensiasi serta dukungan literasi numerasi praktis.",
        items: [
          { id: "lik_1", text: "Saya mendasarkan perancangan materi pembelajaran pada hasil pemetaan kognitif dan hasil evaluasi diagnostik siswa." },
          { id: "lik_2", text: "Saya menggunakan media benda konkrit, digital, atau manipulatif secara intensif saat mendampingi siswa pada area operasional numerasi harian." },
          { id: "lik_3", text: "Saya memisahkan atau memvariasikan penugasan mandiri (tiered assignments) di kelas, membedakan antara tingkat LOTS dan tingkat HOTS." },
          { id: "lik_4", text: "Saya mengalokasikan waktu asistensi khusus atau bimbingan klinis terjadwal bagi kelompok siswa berstatus Perlu Intervensi." },
          { id: "lik_5", text: "Saya berkolaborasi dengan guru kelas paralel, kepala madrasah, dan wali murid dalam merumuskan solusi hambatan kognitif harian siswa." }
        ],
        isActive: true
      },
      {
        id: "inst_default_esai",
        type: "ESAI",
        judul: "Kuesioner Narasi Hambatan & Solusi Kelas",
        deskripsi: "Form isian narasi reflektif kualitatif berkala mengenai keberhasilan pengajaran berdiferensiasi dan perbaikan berkesinambungan.",
        items: [
          { id: "esa_1", text: "Bagaimana strategi pembelajaran terdiferensiasi (proses, konten, atau produk) yang paling efektif Anda lakukan di kelas?" },
          { id: "esa_2", text: "Tuliskan rintangan terbesar yang Anda hadapi sewaktu menyusun media ajar visual/manipulatif bagi siswa yang lambat belajar." },
          { id: "esa_3", text: "Bagaimana cara Anda membagi pendampingan perhatian harian agar siswa cakap (HOTS) tetap terdorong sementara siswa intervensi tetap terbimbing?" },
          { id: "esa_4", text: "Sebutkan poin kesepakatan konkrit atau tindak lanjut kolaboratif yang berhasil Anda kembangkan bersama wali murid paska uji diagnostik." }
        ],
        isActive: false
      }
    ];
  });

  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_instrument_refleksi_list", JSON.stringify(instrumentList));
      saveToServer("instrument_refleksi_list", instrumentList);
    } catch (e) {
      console.warn("Storage warning:", e);
    }
  }, [instrumentList, isInitiallySynced]);

  // RTL History states and persistence
  const [riwayatRtlList, setRiwayatRtlList] = useState<HistoryRTL[]>(() => {
    try {
      const saved = localStorage.getItem("ais_riwayat_rtl");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  // Save when modified
  useEffect(() => {
    if (!isInitiallySynced) return;
    try {
      localStorage.setItem("ais_riwayat_rtl", JSON.stringify(riwayatRtlList));
      saveToServer("riwayat_rtl", riwayatRtlList);
    } catch (e) {
      console.warn("Storage constraints in sandboxed environments:", e);
    }
  }, [riwayatRtlList, isInitiallySynced]);

  const handleSaveRTL = (
    rtl: any,
    summaryStats: {
      totalStudents: number;
      averageScore: number;
      maxScore: number;
      minScore: number;
    }
  ) => {
    const formattedDate = new Date().toLocaleString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB";
    
    const newEntry: HistoryRTL = {
      id: Math.random().toString(36).substring(2, 9).toUpperCase(),
      tanggal: formattedDate,
      recommendation: rtl,
      summaryStats,
      headmasterName,
      madrasahLogo,
    };
    
    setRiwayatRtlList((prev) => [newEntry, ...prev]);
  };

  const handleDeleteHistory = (id: string) => {
    setRiwayatRtlList((prev) => prev.filter((item) => item.id !== id));
  };

  // Operational states for School branding & configuration
  const [madrasahName, setMadrasahName] = useState(() => {
    return localStorage.getItem("ais_madrasah_name") || "Madrasah Ibtidaiyah Negeri 1 Cemerlang";
  });
  const [headmasterName, setHeadmasterName] = useState(() => {
    return localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.";
  });
  const [madrasahLogo, setMadrasahLogo] = useState(() => {
    return localStorage.getItem("ais_madrasah_logo") || "kemenag";
  });
  const [skorLOTS, setSkorLOTS] = useState(() => {
    const saved = localStorage.getItem("ais_skor_lots");
    return saved ? Number(saved) : 10;
  });
  const [skorHOTS, setSkorHOTS] = useState(() => {
    const saved = localStorage.getItem("ais_skor_hots");
    return saved ? Number(saved) : 20;
  });
  const [profilSaveSuccess, setProfilSaveSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFileBase64 = (file: File) => {
    setUploadError("");
    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Format berkas tidak valid. Gunakan format gambar PNG atau JPG/JPEG.");
      return;
    }
    if (file.size > 1.2 * 1024 * 1024) {
      setUploadError("Ukuran berkas terlalu besar! Gunakan berkas di bawah 1.2 MB agar dokumen dapat disimpan dengan lancar.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setMadrasahLogo(base64String);
    };
    reader.onerror = () => {
      setUploadError("Gagal membaca berkas gambar. Silakan coba berkas lain.");
    };
    reader.readAsDataURL(file);
  };

  // Synchronize dynamic lists with server at startup
  useEffect(() => {
    const initSync = async () => {
      await syncWithServer("siswa_list", siswaList, setSiswaList);
      await syncWithServer("guru_list", guruList, setGuruList);
      await syncWithServer("jadwal_list", jadwalList, setJadwalList);
      await syncWithServer("soal_list", soalList, setSoalList);
      await syncWithServer("hasil_list", hasilList, setHasilList);
      await syncWithServer("admin_list", adminList, setAdminList);
      await syncWithServer("jadwal_refleksi_list", jadwalRefleksiList, setJadwalRefleksiList);
      await syncWithServer("jadwal_supervisi_list", jadwalSupervisiList, setJadwalSupervisiList);
      await syncWithServer("tagihan_ukg_list", tagihanUkgList, setTagihanUkgList);
      await syncWithServer("pengumpulan_ukg_list", pengumpulanUkgList, setPengumpulanUkgList);
      await syncWithServer("instrument_refleksi_list", instrumentList, setInstrumentList);
      await syncWithServer("riwayat_rtl", riwayatRtlList, setRiwayatRtlList);
      
      // Configuration keys
      try {
        const res = await fetch("/api/db/madrasah_config");
        const result = await res.json();
        if (result.success && result.data) {
          const config = result.data;
          if (config.madrasahName) {
            setMadrasahName(config.madrasahName);
            localStorage.setItem("ais_madrasah_name", config.madrasahName);
          }
          if (config.headmasterName) {
            setHeadmasterName(config.headmasterName);
            localStorage.setItem("ais_headmaster_name", config.headmasterName);
          }
          if (config.madrasahLogo) {
            setMadrasahLogo(config.madrasahLogo);
            localStorage.setItem("ais_madrasah_logo", config.madrasahLogo);
          }
          if (config.skorLOTS !== undefined) {
            setSkorLOTS(Number(config.skorLOTS));
            localStorage.setItem("ais_skor_lots", String(config.skorLOTS));
          }
          if (config.skorHOTS !== undefined) {
            setSkorHOTS(Number(config.skorHOTS));
            localStorage.setItem("ais_skor_hots", String(config.skorHOTS));
          }
        } else {
          // Send initial config to server if not seeded
          const config = {
            madrasahName,
            headmasterName,
            madrasahLogo,
            skorLOTS,
            skorHOTS
          };
          await fetch("/api/db/madrasah_config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ data: config })
          });
        }
      } catch (e) {
        console.warn("Config sync error:", e);
      } finally {
        setIsInitiallySynced(true);
      }
    };
    initSync();
  }, []);

  // Login inputs
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Student active exam states
  const [activeJadwal, setActiveJadwal] = useState<Jadwal | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<Soal[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [studentAnswers, setStudentAnswers] = useState<Record<string, string>>({}); // { [soalId]: "A" / "B" / "C" / "D" }
  const [examTimeLeft, setExamTimeLeft] = useState(0); // in seconds
  const [lastExamResult, setLastExamResult] = useState<HasilUjian | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check interactive countdown
  useEffect(() => {
    if (currentView === "SISWA_EXAM" && examTimeLeft > 0) {
      countdownTimerRef.current = setInterval(() => {
        setExamTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(countdownTimerRef.current!);
            handleForceSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, [currentView, examTimeLeft]);

  // Auth Handling
  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoginError("");

    const term = loginUsername.trim().toLowerCase();
    const pw = loginPassword.trim();

    if (!term || !pw) {
      setLoginError("Harap lengkapi username/NISN/NIP dan password.");
      return;
    }

    // Role Admin entry from dynamic adminList
    const matchingAdmin = adminList.find(
      (adm) => adm.username.toLowerCase() === term && adm.password === pw
    );

    if (matchingAdmin) {
      setUserRole("ADMIN");
      setCurrentView("ADMIN_DASHBOARD");
      setAdminTab("BERANDA");
      return;
    }

    // Checking teacher/guru credentials
    const matchingGuru = guruList.find((g) => {
      const nipMatch = g.nip && g.nip.toLowerCase() === term;
      const nameMatch = g.nama.toLowerCase() === term || g.nama.toLowerCase().includes(term);
      const expectedPassword = g.password || g.nip;
      return (nipMatch || nameMatch) && expectedPassword === pw;
    });

    if (matchingGuru) {
      setUserRole("GURU");
      setActiveGuru(matchingGuru);
      setCurrentView("GURU_DASHBOARD");
      return;
    }

    // Checking student username/NISN match alongside password
    const matchingStudent = siswaList.find((s) => {
      const usernameMatch = s.nisn.toLowerCase() === term || s.nama.toLowerCase() === term || s.nama.toLowerCase().includes(term);
      const expectedPassword = s.password || s.nisn;
      return usernameMatch && expectedPassword === pw;
    });

    if (matchingStudent) {
      setUserRole("SISWA");
      setActiveSiswa(matchingStudent);
      setCurrentView("SISWA_DASHBOARD");
    } else {
      setLoginError("Kredensial salah. Gunakan Username & Password yang terdaftar (Admin/Guru/Siswa).");
    }
  };

  const handleQuickLogin = (role: "ADMIN" | "SISWA" | "GURU", uTargetId?: string) => {
    setLoginError("");
    if (role === "ADMIN") {
      setUserRole("ADMIN");
      setCurrentView("ADMIN_DASHBOARD");
      setAdminTab("BERANDA");
    } else if (role === "GURU") {
      const match = guruList.find((g) => g.id === (uTargetId || "g2"));
      if (match) {
        setUserRole("GURU");
        setActiveGuru(match);
        setCurrentView("GURU_DASHBOARD");
      }
    } else {
      const match = siswaList.find((s) => s.id === (uTargetId || "s1"));
      if (match) {
        setUserRole("SISWA");
        setActiveSiswa(match);
        setCurrentView("SISWA_DASHBOARD");
      }
    }
  };

  const handleLogout = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    setUserRole(null);
    setActiveSiswa(null);
    setActiveGuru(null);
    setActiveJadwal(null);
    setActiveQuestions([]);
    setStudentAnswers({});
    setCurrentView("LOGIN");
  };

  // Student Exam Handlers
  const handleStartExam = (j: Jadwal) => {
    // Gather matching questions for mapel and kelas
    // For test optimization, match standard class levels
    const subset = soalList.filter(
      (s) =>
        s.mapel === j.mapel && (s.kelas === j.kelas || s.kelas === activeSiswa?.kelas.charAt(0))
    );

    if (subset.length === 0) {
      alert(
        "Konstruksi soal ujian di Bank Soal belum lengkap untuk " +
          j.mapel +
          " kelas " +
          j.kelas +
          " MI. Hubungi Guru Kelas Anda."
      );
      return;
    }

    setActiveJadwal(j);
    setActiveQuestions(subset);
    setCurrentQuestionIdx(0);
    setStudentAnswers({});
    setExamTimeLeft(j.durasi * 60);
    setCurrentView("SISWA_EXAM");
  };

  const chooseAnswer = (soalId: string, value: string) => {
    setStudentAnswers((prev) => ({
      ...prev,
      [soalId]: value,
    }));
  };

  const handleManualSubmitExam = () => {
    setShowConfirmModal(true);
  };

  const handleForceSubmitExam = () => {
    submitAssessment();
  };

  const submitAssessment = async () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }

    if (!activeJadwal || !activeSiswa) return;

    let totalCorrect = 0;
    let totalIncorrect = 0;
    let totalPoints = 0;
    let maxPoints = 0;
    let essayGrades: HasilUjian["essayGrades"] = {};

    const essayQuestions = activeQuestions.filter((q) => q.questionType === "ESAI");

    if (essayQuestions.length > 0) {
      setIsGradingEssays(true);
      try {
        const payload = essayQuestions.map((q) => ({
          questionId: q.id,
          questionText: q.questionText,
          correctAnswer: q.correctAnswer,
          studentAnswer: studentAnswers[q.id] || "",
          mapel: q.mapel,
          difficulty: q.difficulty,
        }));

        const res = await fetch("/api/gemini/grade-essay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: payload }),
        });
        const data = await res.json();
        if (data.success && data.grades) {
          activeQuestions.forEach((q) => {
            const weight = q.difficulty === "LOTS" ? skorLOTS : skorHOTS;
            maxPoints += weight;

            if (q.questionType === "ESAI") {
              const gradeInfo = data.grades[q.id] || { score: 0, isCorrect: false, feedback: "Jawaban belum ternilai." };
              const earned = weight * (gradeInfo.score / 100);
              totalPoints += earned;

              if (gradeInfo.score >= 60) {
                totalCorrect++;
              } else {
                totalIncorrect++;
              }

              essayGrades![q.id] = {
                score: gradeInfo.score,
                feedback: gradeInfo.feedback,
                isCorrect: gradeInfo.score >= 60,
                questionText: q.questionText,
                modelAnswer: q.correctAnswer,
                studentAnswer: studentAnswers[q.id] || "",
              };
            } else {
              const answerVal = studentAnswers[q.id] || "";
              const isCorrect = answerVal === q.correctAnswer;
              if (isCorrect) {
                totalCorrect++;
                totalPoints += weight;
              } else {
                totalIncorrect++;
              }
            }
          });
        } else {
          throw new Error(data.error || "Gagal mengonfirmasi penilaian esai.");
        }
      } catch (err) {
        console.warn("Failing of essay grade via endpoint, running super fast local grading fallback:", err);
        const fallbackPayload = essayQuestions.map((q) => ({
          questionId: q.id,
          questionText: q.questionText,
          correctAnswer: q.correctAnswer,
          studentAnswer: studentAnswers[q.id] || "",
          mapel: q.mapel,
          difficulty: q.difficulty,
        }));
        
        const gradesResult: Record<string, any> = {};
        fallbackPayload.forEach((ans) => {
          const sAns = (ans.studentAnswer || "").trim().toLowerCase();
          const cAns = (ans.correctAnswer || "").trim().toLowerCase();
          if (!sAns) {
            gradesResult[ans.questionId] = { score: 0, isCorrect: false, feedback: "Jawaban kosong. Semangat terus belajar ya!" };
            return;
          }
          const sWords = sAns.split(/\s+/).filter(w => w.length > 2);
          const cWords = cAns.split(/\s+/).filter(w => w.length > 2);
          let matchCount = 0;
          cWords.forEach(w => {
            if (sAns.includes(w) || sWords.some(sw => sw.includes(w) || w.includes(sw))) {
              matchCount++;
            }
          });
          const overlapPercent = matchCount / Math.max(1, cWords.length);
          let score = 20;
          let feedback = "Sudah berani menjawab itu hebat! Baca buku referensi kembali ya.";
          if (overlapPercent >= 0.6) {
            score = 95;
            feedback = "Sangat pintar! Jawabanmu lengkap, jelas, dan benar.";
          } else if (overlapPercent >= 0.3) {
            score = 75;
            feedback = "Bagus sekali! Pokok materi jawaban sudah tampak, coba tingkatkan penjelasannya.";
          } else if (overlapPercent > 0) {
            score = 50;
            feedback = "Cukup baik, mari pelajari model jawaban rujukan agar nilaimu naik.";
          }
          gradesResult[ans.questionId] = { score, isCorrect: score >= 60, feedback };
        });

        activeQuestions.forEach((q) => {
          const weight = q.difficulty === "LOTS" ? skorLOTS : skorHOTS;
          maxPoints += weight;

          if (q.questionType === "ESAI") {
            const gradeInfo = gradesResult[q.id];
            const earned = weight * (gradeInfo.score / 100);
            totalPoints += earned;

            if (gradeInfo.score >= 60) {
              totalCorrect++;
            } else {
              totalIncorrect++;
            }

            essayGrades![q.id] = {
              score: gradeInfo.score,
              feedback: gradeInfo.feedback,
              isCorrect: gradeInfo.score >= 60,
              questionText: q.questionText,
              modelAnswer: q.correctAnswer,
              studentAnswer: studentAnswers[q.id] || "",
            };
          } else {
            const answerVal = studentAnswers[q.id] || "";
            const isCorrect = answerVal === q.correctAnswer;
            if (isCorrect) {
              totalCorrect++;
              totalPoints += weight;
            } else {
              totalIncorrect++;
            }
          }
        });
      } finally {
        setIsGradingEssays(false);
      }
    } else {
      activeQuestions.forEach((q) => {
        const answerVal = studentAnswers[q.id] || "";
        const isCorrect = answerVal === q.correctAnswer;
        const weight = q.difficulty === "LOTS" ? skorLOTS : skorHOTS;
        maxPoints += weight;

        if (isCorrect) {
          totalCorrect++;
          totalPoints += weight;
        } else {
          totalIncorrect++;
        }
      });
    }

    const parsedScore = maxPoints === 0 ? 0 : Math.round((totalPoints / maxPoints) * 100);

    let feedback = "";
    if (activeJadwal.mapel === "Literasi") {
      if (parsedScore >= 80) {
        feedback = `Alhamdulillah, ${activeSiswa.nama} sudah mencapai kompetensi Literasi tingkat Pemahaman Utuh! ${activeSiswa.nama} sudah menguasai bacaan fabel, amanat dongeng, dan ejaan kapitalisasi dengan luar biasa lancar. Teruskan kegemaran membacanya di lingkungan madrasah.`;
      } else if (parsedScore >= 60) {
        feedback = `Alhamdulillah, ${activeSiswa.nama} sudah memahami sebagian besar kosa kata harian dan informasi tersurat. Namun ${activeSiswa.nama} masih tergesa-gesa dalam mendeduksi pesan moral cerita fabel. Stimulasi membaca cerita pendek 10 menit di pojok baca akan sangat membantu.`;
      } else {
        feedback = `${activeSiswa.nama} masih berada di tahap perlu bimbingan intensif. ${activeSiswa.nama} memerlukan stimulus kognitif tambahan untuk meretas barisan suku kata menjadi kalimat efektif. Guru dan Orang Tua disarankan mendaftar program klinis membaca bersama guru pembimbing.`;
      }
    } else {
      if (parsedScore >= 80) {
        feedback = `Luar biasa! ${activeSiswa.nama} sudah berada di tahap Mahir berpikir kuantitatif kuantitas numerik. Operasi pembagian bilangan cacah dan pemecahan hitung campuran uang madrasah berhasil dianalisis sempurna. Pertahankan prestasi kognitif matematika ceria Anda!`;
      } else if (parsedScore >= 60) {
        feedback = `${activeSiswa.nama} terampil pada tingkat Cakap. Operasi penambahan, pengurangan, dan kelanjutan barisan aritmatika dikuasai dengan baik. Tetapi keliru mendeduksi soal cerita transaksi beli tepung terigu. Latihan berkelanjutan soal pemecahan masalah harian akan mempercepat kelancaran logika.`;
      } else {
        feedback = `${activeSiswa.nama} masih memerlukan pendampingan khusus dan bimbingan privat terstruktur pada operasi hitung aritmatika paling mendasar. Orang tua disarankan membekali media visual gambar/benda riil ketika membimbing materi penambahan di rumah.`;
      }
    }

    const newHasil: HasilUjian = {
      id: `hasil-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      siswaId: activeSiswa.id,
      namaSiswa: activeSiswa.nama,
      kelasSiswa: activeSiswa.kelas,
      jadwalId: activeJadwal.id,
      namaUjian: activeJadwal.namaUjian,
      mapel: activeJadwal.mapel,
      nilai: parsedScore,
      benar: totalCorrect,
      salah: totalIncorrect,
      tanggalSelesai: new Date().toISOString().split("T")[0],
      deskripsiKompetensi: feedback,
      answers: studentAnswers,
      essayGrades: Object.keys(essayGrades).length > 0 ? essayGrades : undefined,
    };

    setHasilList((prev) => [newHasil, ...prev]);
    setLastExamResult(newHasil);
    setCurrentView("SISWA_EXAM_SUCCESS");
  };

  // Schedule mutations
  const handleAddJadwal = (newJ: Omit<Jadwal, "id">) => {
    const id = `jadwal-${Date.now()}`;
    setJadwalList((prev) => [...prev, { ...newJ, id }]);
  };

  const handleUpdateJadwal = (updatedJ: Jadwal) => {
    setJadwalList((prev) => prev.map((j) => (j.id === updatedJ.id ? updatedJ : j)));
  };

  const handleDeleteJadwal = (id: string) => {
    setJadwalList((prev) => prev.filter((j) => j.id !== id));
  };

  // Soal mutations
  const handleAddSoal = (newS: Omit<Soal, "id">) => {
    const id = `soal-${Date.now()}`;
    setSoalList((prev) => [...prev, { ...newS, id }]);
  };

  const handleDeleteSoal = (id: string) => {
    setSoalList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleDeleteHasil = (id: string) => {
    setHasilList((prev) => prev.filter((h) => h.id !== id));
  };

  const handleMassAddSoal = (soalArray: Soal[]) => {
    setSoalList((prev) => [...soalArray, ...prev]);
  };

  // Siswa mutations
  const handleAddSiswa = (newS: Omit<Siswa, "id">) => {
    const id = `siswa-${Date.now()}`;
    setSiswaList((prev) => [...prev, { ...newS, id }]);
  };

  const handleMassAddSiswa = (siswaArray: Siswa[]) => {
    setSiswaList((prev) => [...siswaArray, ...prev]);
  };

  const handleDeleteSiswa = (id: string) => {
    setSiswaList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleEditSiswa = (updatedSiswa: Siswa) => {
    setSiswaList((prev) => prev.map((s) => s.id === updatedSiswa.id ? updatedSiswa : s));
  };

  // Guru mutations
  const handleAddGuru = (newG: Omit<Guru, "id">) => {
    const id = `guru-${Date.now()}`;
    setGuruList((prev) => [...prev, { ...newG, id }]);
  };

  const handleMassAddGuru = (guruArray: Guru[]) => {
    setGuruList((prev) => [...guruArray, ...prev]);
  };

  const handleDeleteGuru = (id: string) => {
    setGuruList((prev) => prev.filter((g) => g.id !== id));
  };

  const handleEditGuru = (updatedGuru: Guru) => {
    setGuruList((prev) => prev.map((g) => g.id === updatedGuru.id ? updatedGuru : g));
  };

  // Profile save
  const handleSaveProfileSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("ais_madrasah_name", madrasahName);
    localStorage.setItem("ais_headmaster_name", headmasterName);
    localStorage.setItem("ais_madrasah_logo", madrasahLogo);
    localStorage.setItem("ais_skor_lots", String(skorLOTS));
    localStorage.setItem("ais_skor_hots", String(skorHOTS));
    
    // Save to server-side config too
    const config = {
      madrasahName,
      headmasterName,
      madrasahLogo,
      skorLOTS,
      skorHOTS
    };
    saveToServer("madrasah_config", config);

    setProfilSaveSuccess(true);
    setTimeout(() => setProfilSaveSuccess(false), 3000);
  };

  // State & Handlers for dynamic Admin credentials management
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [showAddAdminForm, setShowAddAdminForm] = useState(false);
  const [adminFormName, setAdminFormName] = useState("");
  const [adminFormUsername, setAdminFormUsername] = useState("");
  const [adminFormPassword, setAdminFormPassword] = useState("");
  const [adminFormError, setAdminFormError] = useState("");

  // Stateful alternative alerts & confirms due to sandboxed iframe limitations
  const [adminToDelete, setAdminToDelete] = useState<AdminUser | null>(null);
  const [adminWarningText, setAdminWarningText] = useState("");

  const handleSaveAdminForm = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminFormError("");

    const usernameTrimmed = adminFormUsername.trim().toLowerCase();
    const nameTrimmed = adminFormName.trim();
    const pwTrimmed = adminFormPassword.trim();

    if (!usernameTrimmed || !nameTrimmed || !pwTrimmed) {
      setAdminFormError("Semua kolom harus diisi dengan lengkap.");
      return;
    }

    // Check unique username (excluding editingAdmin)
    const isDuplicate = adminList.some(
      (adm) => adm.username.toLowerCase() === usernameTrimmed && (editingAdmin ? adm.id !== editingAdmin.id : true)
    );

    if (isDuplicate) {
      setAdminFormError(`ID/Username "${usernameTrimmed}" sudah terdaftar. Silakan gunakan ID Admin lain.`);
      return;
    }

    let updatedList: AdminUser[];
    if (editingAdmin) {
      updatedList = adminList.map((adm) =>
        adm.id === editingAdmin.id
          ? { ...adm, username: usernameTrimmed, nama: nameTrimmed, password: pwTrimmed }
          : adm
      );
    } else {
      const newAdmin: AdminUser = {
        id: "adm_" + Date.now(),
        username: usernameTrimmed,
        nama: nameTrimmed,
        password: pwTrimmed,
      };
      updatedList = [...adminList, newAdmin];
    }

    setAdminList(updatedList);
    localStorage.setItem("ais_admin_list", JSON.stringify(updatedList));

    // Reset Form State
    setEditingAdmin(null);
    setShowAddAdminForm(false);
    setAdminFormName("");
    setAdminFormUsername("");
    setAdminFormPassword("");
  };

  const confirmDeleteAdmin = (id: string) => {
    const updated = adminList.filter((adm) => adm.id !== id);
    setAdminList(updated);
    localStorage.setItem("ais_admin_list", JSON.stringify(updated));
    setAdminToDelete(null);
  };

  const handleDeleteAdmin = (id: string) => {
    if (adminList.length <= 1) {
      setAdminWarningText("Harus ada minimal 1 akun administrator aktif di madrasah agar sistem tidak terkunci.");
      return;
    }
    const targetAdm = adminList.find((adm) => adm.id === id);
    if (targetAdm) {
      setAdminToDelete(targetAdm);
    }
  };

  const startEditAdmin = (adm: AdminUser) => {
    setEditingAdmin(adm);
    setAdminFormName(adm.nama);
    setAdminFormUsername(adm.username);
    setAdminFormPassword(adm.password);
    setShowAddAdminForm(true);
    setAdminFormError("");
  };

  const startAddAdmin = () => {
    setEditingAdmin(null);
    setAdminFormName("");
    setAdminFormUsername("");
    setAdminFormPassword("");
    setShowAddAdminForm(true);
    setAdminFormError("");
  };

  return (
    <div className="bg-[#F8FAF9] min-h-screen text-slate-800 antialiased font-sans">
      {/* -------------------- VIEW 1: AUTH LOGIN GATE -------------------- */}
      {currentView === "LOGIN" && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl animate-in fade-in duration-300">
            {/* Left Aesthetic Panel */}
            <div className="md:col-span-5 bg-emerald-950 p-8 text-white flex flex-col justify-between border-r border-emerald-900">
              <div className="space-y-4">
                <div className="w-12 h-12 bg-emerald-800 rounded-2xl flex items-center justify-center font-black text-xl text-emerald-100">
                  MIS
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight uppercase leading-tight">
                    Sistem Asesmen<br />Diagnostik MIS AL-JIHAD KALIUDA
                  </h1>
                  <p className="text-[10px] text-emerald-400 mt-1 uppercase tracking-[2px] font-black">
                    Kombinasi Kognitif & AI Cerdas
                  </p>
                </div>
              </div>

              <div className="space-y-4 py-8">
                <p className="text-xs text-emerald-300 leading-relaxed font-medium">
                  Selamat datang di sarana evaluasi diagnostik Madrasah Ibtidaiyah Swasta (MIS) Al-Jihad Kaliuda. Sistem mengintegrasikan pendeteksian dini fase penguasaan membaca dan berhitung kesiswaan secara tuntas demi mendukung pembelajaran kurikulum berdiferensiasi. selain itu sistem ini juga berfungsi sebagai bahan refleksi bagi guru dan tenaga kependidikan guna meningkatkan kualitas pendidikan di madrasah.
                </p>
                <div className="bg-emerald-900/40 p-4 rounded-xl border border-emerald-800/50">
                  <p className="text-xs font-semibold text-emerald-100 mt-0.5">MIS Al-Jihad Hebat Bermartabat</p>
                </div>
              </div>

              <p className="text-[10px] opacity-40">© 2026 TIM PENJAMIN MUTU MIS AL-JIHAD KALIUDA</p>
            </div>

            {/* Right Authentication Form */}
            <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center space-y-8">
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Gerbang Otentikasi</h2>
                <p className="text-xs text-slate-400 mt-1">Siswa maupun Ustadz/Guru silakan masukkan kredensial resmi di bawah.</p>
              </div>

              {loginError && (
                <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-600"></span> {loginError}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Username / NISN Siswa
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="input_username"
                      type="text"
                      placeholder="Masukkan 'admin' atau Nomor NISN Siswa..."
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Kata Sandi (Password)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="input_password"
                      type="password"
                      placeholder="Masukkan password Anda..."
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-600 rounded-xl focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  id="btn_login"
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow transition-all flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" /> Validasi & Masuk Sistem
                </button>
              </form>




            </div>
          </div>
        </div>
      )}

      {/* -------------------- VIEW 2: ADMIN DUST-BOARD (GURU & MI DIRECTORS) -------------------- */}
      {currentView === "ADMIN_DASHBOARD" && (
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className="w-64 bg-emerald-950 text-emerald-50 flex flex-col justify-between border-r border-emerald-900 shrink-0 select-none">
            <div className="flex flex-col flex-1 overflow-y-auto">
              {/* Profile Brand */}
              <div className="p-6 border-b border-emerald-900/80">
                <h1 className="text-base font-bold tracking-tight uppercase leading-tight">
                  MIS KALIUDA DIAGNOSTICS CLOUD
                </h1>
                <p className="text-[9px] text-emerald-400 mt-0.5 uppercase tracking-[1px] font-medium">
                  Sistem Asesmen Pintar Cerdas
                </p>
              </div>

              {/* Sidebar Tabs */}
              <nav className="p-4 space-y-1">
                <span className="block text-[9px] uppercase tracking-widest text-emerald-500 font-bold mb-3 px-2">
                  Executive Desk
                </span>
                <button
                  id="tab-beranda"
                  onClick={() => setAdminTab("BERANDA")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "BERANDA" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-emerald-400" /> Executive Dashboard
                </button>

                <button
                  id="tab-jadwal"
                  onClick={() => setAdminTab("JADWAL")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "JADWAL" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <Calendar className="w-4 h-4 text-emerald-400" /> Manajemen Jadwal
                </button>

                <button
                  id="tab-instrumen"
                  onClick={() => setAdminTab("INSTRUMEN")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "INSTRUMEN"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-950/40 hover:bg-emerald-900/60"
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-emerald-400" /> Instrumen Refleksi Guru
                </button>

                <button
                  id="tab-soal"
                  onClick={() => setAdminTab("SOAL")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "SOAL" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-emerald-400" /> Bank & AI Soal Generator
                </button>

                <button
                  id="tab-siswa"
                  onClick={() => setAdminTab("SISWA")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "SISWA" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <Users className="w-4 h-4 text-emerald-400" /> Database Kesiswaan
                </button>

                <button
                  id="tab-guru"
                  onClick={() => setAdminTab("GURU")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "GURU" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-emerald-400" /> Database Keguruan
                </button>

                <button
                  id="tab-rekap"
                  onClick={() => setAdminTab("REKAP")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "REKAP" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <FileCheck className="w-4 h-4 text-emerald-400" /> Rekap Nilai & Analisis
                </button>

                <span className="block text-[9px] uppercase tracking-widest text-emerald-500 font-bold pt-6 pb-3 px-2">
                  Fitur Unggulan AI & Desain
                </span>

                <button
                  id="tab-rtl"
                  onClick={() => setAdminTab("REKOMENDASI")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "REKOMENDASI"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-900/20 text-emerald-300 hover:bg-emerald-900"
                  }`}
                >
                  <Lightbulb className="w-4 h-4 text-teal-400 animate-pulse" /> Rekomendasi RTL AI
                </button>

                <button
                  id="tab-riwayat"
                  onClick={() => setAdminTab("RIWAYAT")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "RIWAYAT" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <History className="w-4 h-4 text-emerald-400" /> Riwayat Dokumen RTL
                </button>

                <button
                  id="tab-hasil-edg"
                  onClick={() => setAdminTab("HASIL_EDG")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "HASIL_EDG"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-950/40 hover:bg-emerald-900/60"
                  }`}
                >
                  <TrendingUp className="w-4 h-4 text-teal-400" /> Hasil EDG
                </button>

                <button
                  id="tab-pkg"
                  onClick={() => setAdminTab("PKG")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "PKG"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-950/40 hover:bg-emerald-900/60"
                  }`}
                >
                  <Award className="w-4 h-4 text-emerald-400" /> Penilaian PKG Kemenag
                </button>

                <button
                  id="tab-supervisi"
                  onClick={() => setAdminTab("SUPERVISI")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "SUPERVISI"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-950/40 hover:bg-emerald-900/60"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" /> Supervisi Guru
                </button>

                <button
                  id="tab-ukg"
                  onClick={() => setAdminTab("UKG")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer border border-emerald-800/40 ${
                    adminTab === "UKG"
                      ? "bg-emerald-800 text-teal-205 shadow-sm"
                      : "bg-emerald-950/40 hover:bg-emerald-900/60"
                  }`}
                >
                  <FileCheck className="w-4 h-4 text-emerald-400" /> Bukti Kinerja Guru (UKG)
                </button>

                <button
                  id="tab-settings"
                  onClick={() => setAdminTab("PENGATURAN")}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    adminTab === "PENGATURAN" ? "bg-emerald-800 text-white shadow-sm" : "hover:bg-emerald-900/60"
                  }`}
                >
                  <Settings className="w-4 h-4 text-emerald-400" /> Atur Profil Madrasah
                </button>
              </nav>
            </div>

            {/* Admin footer sign out */}
            <div className="p-4 border-t border-emerald-900/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-700 font-black text-xs text-white flex items-center justify-center">
                    KA
                  </div>
                  <div className="text-[11px]">
                    <p className="font-extrabold text-white leading-none">Khoirul Anam</p>
                    <p className="text-emerald-400 mt-0.5 leading-none">Administrator</p>
                  </div>
                </div>
                <button
                  id="btn_logout_admin"
                  onClick={handleLogout}
                  className="p-1 text-emerald-300 hover:text-white rounded transition-colors cursor-pointer"
                  title="Keluar Akun"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Workspace */}
          <main className="flex-1 flex flex-col h-full overflow-hidden">
            {/* Header */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-black text-slate-800 tracking-tight uppercase">
                  {adminTab === "BERANDA" && "Dashboard Beranda Eksekutif"}
                  {adminTab === "JADWAL" && "Sesi Kontrol Jadwal"}
                  {adminTab === "SOAL" && "Konstruksi Bank Soal & Gemini AI Generator"}
                  {adminTab === "SISWA" && "Pusat Pengelolaan Data Siswa"}
                  {adminTab === "GURU" && "Pusat Pengelolaan Database Guru"}
                  {adminTab === "REKAP" && "Penyajian Analisis Laporan"}
                  {adminTab === "REKOMENDASI" && "Perumusan Strategi Tindak Lanjut Berbasis AI"}
                  {adminTab === "RIWAYAT" && "Riwayat Dokumen RTL Madrasah"}
                  {adminTab === "PENGATURAN" && "Konfigurasi Penilaian & Branding Madrasah"}
                  {adminTab === "INSTRUMEN" && "Manajemen Instrumen Penilaian & Refleksi Guru"}
                  {adminTab === "PKG" && "Penilaian Kinerja Guru (PKG) Pendis Kemenag"}
                  {adminTab === "SUPERVISI" && "Supervisi Akademik & Kinerja Pembelajaran"}
                  {adminTab === "UKG" && "Manajemen UKG & Bukti Kinerja Guru"}
                </h2>
                <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded uppercase tracking-wider">
                  TA 2025/2026
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[9px] text-slate-400 uppercase tracking-widest font-extrabold leading-none">Institusi Terkunci</p>
                  <p className="text-xs font-extrabold text-slate-700 mt-1 leading-none">{madrasahName}</p>
                </div>
              </div>
            </header>

            {/* Scrollable inner workspace */}
            <div className="flex-1 p-8 overflow-y-auto">
              <div className="max-w-7xl mx-auto space-y-8">
                {/* A. SUB-VIEW: EXECUTIVE BERANDA STATS */}
                {adminTab === "BERANDA" && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    {/* Welcome banner custom fitted layout */}
                    <div className="bg-emerald-950 p-6 md:p-8 rounded-2xl text-white border border-emerald-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Beranda Eksekutif Madrasah</span>
                        <h3 className="text-xl md:text-2xl font-bold tracking-tight">Selamat bekerja kembali, Pak Anam.</h3>
                        <p className="text-xs text-emerald-250 leading-relaxed max-w-xl">
                          Sistem pemetaan fase kognitif mengidentifikasi {siswaList.length} siswa siap dinilai. Klik menu navigasi guna memulai mengotomatisasi instrumen evaluasi.
                        </p>
                      </div>
                      <div className="bg-emerald-900/50 p-4 rounded-xl border border-emerald-800">
                        <p className="text-[10px] text-emerald-400 font-bold">KONDISI SISTEM</p>
                        <p className="text-xs font-semibold mt-0.5">● Server Terkoneksi Lancar</p>
                      </div>
                    </div>

                    {/* Integrated dynamic report stats */}
                    <AdminLaporan hasilList={hasilList} hideTableAndDownloads={true} />
                  </div>
                )}

                {/* B. SUB-VIEW: JADWAL */}
                {adminTab === "JADWAL" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminSchedule
                      jadwalList={jadwalList}
                      siswaList={siswaList}
                      guruList={guruList}
                      jadwalRefleksiList={jadwalRefleksiList}
                      jadwalSupervisiList={jadwalSupervisiList}
                      instrumentList={instrumentList}
                      onAddJadwal={handleAddJadwal}
                      onUpdateJadwal={handleUpdateJadwal}
                      onDeleteJadwal={handleDeleteJadwal}
                      onAddJadwalRefleksi={handleAddJadwalRefleksi}
                      onUpdateJadwalRefleksi={handleUpdateJadwalRefleksi}
                      onDeleteJadwalRefleksi={handleDeleteJadwalRefleksi}
                      onAddJadwalSupervisi={handleAddJadwalSupervisi}
                      onUpdateJadwalSupervisi={handleUpdateJadwalSupervisi}
                      onDeleteJadwalSupervisi={handleDeleteJadwalSupervisi}
                      madrasahName={madrasahName}
                      headmasterName={headmasterName}
                      madrasahLogo={madrasahLogo}
                    />
                  </div>
                )}

                {/* C. SUB-VIEW: MANAJEMEN SOAL (MANUAL / AI) */}
                {adminTab === "SOAL" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminQuestion
                      soalList={soalList}
                      onAddSoal={handleAddSoal}
                      onDeleteSoal={handleDeleteSoal}
                      onMassAddSoal={handleMassAddSoal}
                    />
                  </div>
                )}

                {/* D. SUB-VIEW: SISWA */}
                {adminTab === "SISWA" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminStudent
                      siswaList={siswaList}
                      onAddSiswa={handleAddSiswa}
                      onMassAddSiswa={handleMassAddSiswa}
                      onDeleteSiswa={handleDeleteSiswa}
                      onEditSiswa={handleEditSiswa}
                    />
                  </div>
                )}

                {/* D.2 SUB-VIEW: GURU */}
                {adminTab === "GURU" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminTeacher
                      guruList={guruList}
                      onAddGuru={handleAddGuru}
                      onMassAddGuru={handleMassAddGuru}
                      onDeleteGuru={handleDeleteGuru}
                      onEditGuru={handleEditGuru}
                    />
                  </div>
                )}

                {/* E. SUB-VIEW: REKAP HASIL & LAPORAN */}
                {adminTab === "REKAP" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminLaporan hasilList={hasilList} onDeleteHasil={handleDeleteHasil} />
                  </div>
                )}

                {/* F. SUB-VIEW: REKOMENDASI RTL AI (Fitur Utama AI) */}
                {adminTab === "REKOMENDASI" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminRTL
                      hasilList={hasilList}
                      onSaveRTL={handleSaveRTL}
                      headmasterName={headmasterName}
                      madrasahLogo={madrasahLogo}
                      madrasahName={madrasahName}
                    />
                  </div>
                )}

                {/* G. SUB-VIEW: RIWAYAT DOKUMEN RTL */}
                {adminTab === "RIWAYAT" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminHistoryRTL
                      historyList={riwayatRtlList}
                      onDeleteHistory={handleDeleteHistory}
                      madrasahName={madrasahName}
                      defaultHeadmasterName={headmasterName}
                      defaultMadrasahLogo={madrasahLogo}
                    />
                  </div>
                )}

                {/* G.2 SUB-VIEW: ATUR INSTRUMEN REFLEKSI GURU */}
                {adminTab === "INSTRUMEN" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminInstrument
                      instrumentList={instrumentList}
                      setInstrumentList={setInstrumentList}
                    />
                  </div>
                )}

                {/* G.3 SUB-VIEW: HASIL EDG (Evaluasi Diri Guru) DENGAN ANALISIS AI */}
                {adminTab === "HASIL_EDG" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminEDGAnalysis
                      jadwalRefleksiList={jadwalRefleksiList}
                      guruList={guruList}
                      instrumentList={instrumentList}
                    />
                  </div>
                )}

                {/* G.4 SUB-VIEW: PENILAIAN KINERJA GURU (PKG) */}
                {adminTab === "PKG" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminPKG
                      guruList={guruList}
                      jadwalRefleksiList={jadwalRefleksiList}
                    />
                  </div>
                )}

                {/* G.5 SUB-VIEW: SUPERVISI GURU */}
                {adminTab === "SUPERVISI" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminSupervisi
                      guruList={guruList}
                      jadwalRefleksiList={jadwalRefleksiList}
                    />
                  </div>
                )}

                {/* G.6 SUB-VIEW: BUKTI KINERJA GURU (UKG) */}
                {adminTab === "UKG" && (
                  <div className="animate-in fade-in duration-200">
                    <AdminUkg
                      tagihanList={tagihanUkgList}
                      pengumpulanList={pengumpulanUkgList}
                      onAddTagihan={handleAddTagihanUkg}
                      onDeleteTagihan={handleDeleteTagihanUkg}
                      onApprovePengumpulan={handleSetujuiPengumpulanUkg}
                    />
                  </div>
                )}


                {/* H. SUB-VIEW: PENGATURAN LAINNYA */}
                {adminTab === "PENGATURAN" && (
                  <div className="space-y-6 max-w-3xl">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                    <div className="bg-emerald-950 p-6 text-white border-b border-emerald-900">
                      <h3 className="font-bold flex items-center gap-2">
                        <span>⚙️</span> Pengaturan Peta Bobot Nilai & Institusi
                      </h3>
                      <p className="text-xs text-emerald-300 mt-1">Konfigurasikan bobot penilaian soal per kategori kognitif.</p>
                    </div>

                    <form onSubmit={handleSaveProfileSettings} className="p-6 md:p-8 space-y-6">
                      {profilSaveSuccess && (
                        <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl font-semibold">
                          ✓ Pengaturan profil madrasah dan bobot skor kognitif berhasil diperbarui!
                        </div>
                      )}

                      <div className="space-y-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cetak Nama Madrasah Ibtidaiyah</label>
                          <input
                            type="text"
                            value={madrasahName}
                            onChange={(e) => setMadrasahName(e.target.value)}
                            className="w-full text-xs px-3 py-2 border border-slate-300 focus:border-emerald-600 rounded-lg focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nama Kepala Madrasah</label>
                            <input
                              type="text"
                              value={headmasterName}
                              onChange={(e) => setHeadmasterName(e.target.value)}
                              className="w-full text-xs px-3 py-2 border border-slate-300 focus:border-emerald-600 rounded-lg focus:outline-none font-semibold text-slate-700"
                              placeholder="Khoirul Anam, S.Pd.I."
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pilih Logo Kop Surat & Dokumen</label>
                            <select
                              value={
                                madrasahLogo === "kemenag" ||
                                madrasahLogo === "crescent" ||
                                madrasahLogo === "book" ||
                                madrasahLogo === "shield"
                                  ? madrasahLogo
                                  : "custom_upload"
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === "custom_upload") {
                                  // Keep current value if it's already a custom upload/URL, otherwise empty it for upload input focus
                                  if (!madrasahLogo.startsWith("data:image") && !madrasahLogo.startsWith("http")) {
                                    setMadrasahLogo("");
                                  }
                                } else {
                                  setMadrasahLogo(val);
                                  setUploadError("");
                                }
                              }}
                              className="w-full text-xs px-3 py-2 border border-slate-300 focus:border-emerald-600 rounded-lg focus:outline-none bg-white font-semibold text-slate-700"
                            >
                              <option value="kemenag">🟢 Lambang Kementerian Agama RI (Kemenag)</option>
                              <option value="crescent">🌙 Bulan Bintang Hijau Islami</option>
                              <option value="book">📖 Kitab Al-Qur'an & Obor Pendidikan</option>
                              <option value="shield">🛡️ Perisai Utama Madrasah Digital</option>
                              <option value="custom_upload">📤 Unggah Berkas JPG / PNG Kustom Madrasah</option>
                            </select>
                          </div>
                        </div>

                        {(madrasahLogo.startsWith("data:image") ||
                          madrasahLogo.startsWith("http") ||
                          madrasahLogo === "" ||
                          !(
                            madrasahLogo === "kemenag" ||
                            madrasahLogo === "crescent" ||
                            madrasahLogo === "book" ||
                            madrasahLogo === "shield"
                          )) && (
                          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 animate-in slide-in-from-top-2 duration-200">
                            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">Unggah Berkas Gambar (.png / .jpg / .jpeg)</label>
                            
                            {madrasahLogo.startsWith("data:image") || (madrasahLogo.startsWith("http") && madrasahLogo !== "https://") ? (
                              <div className="flex items-center gap-4 p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                                <div className="w-16 h-16 bg-slate-50 border border-slate-200 p-2 rounded-lg flex items-center justify-center overflow-hidden">
                                  <img
                                    src={madrasahLogo}
                                    alt="Logo Kustom"
                                    className="max-w-full max-h-full object-contain"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => { (e.target as any).src = "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png" }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold text-slate-800 truncate">Logo Kustom Berhasil Diunggah</p>
                                  <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">Berhasil dikonversi & disematkan ke dalam rekapitulasi, cetakan, dan dokumen ekspor Microsoft Word (.doc) secara otomatis.</p>
                                  <button
                                    type="button"
                                    onClick={() => setMadrasahLogo("")}
                                    className="mt-1.5 text-[10px] text-rose-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                                  >
                                    🗑️ Hapus & Ganti Gambar Logo
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div
                                onDragOver={(e) => {
                                  e.preventDefault();
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  const file = e.dataTransfer.files?.[0];
                                  if (file) {
                                    handleFileBase64(file);
                                  }
                                }}
                                className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-white rounded-xl p-6 text-center cursor-pointer relative transition-all"
                                onClick={() => {
                                  document.getElementById("logo-file-input")?.click();
                                }}
                              >
                                <input
                                  id="logo-file-input"
                                  type="file"
                                  accept="image/png, image/jpeg, image/jpg"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleFileBase64(file);
                                    }
                                  }}
                                />
                                <div className="space-y-2">
                                  <div className="text-2xl text-slate-400">📤</div>
                                  <p className="text-xs text-slate-700 font-semibold">Tarik & Lepas Logo, atau <span className="text-emerald-600 underline">Pilih Berkas</span></p>
                                  <p className="text-[10px] text-slate-400">Mendukung format PNG atau JPG (Maksimal ukuran berkas: 1.2 MB)</p>
                                </div>
                              </div>
                            )}
                            
                            {uploadError && (
                              <p className="text-[11px] text-rose-600 font-semibold">{uploadError}</p>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skor Soal LOTS (Menengah Bawah)</label>
                            <input
                              type="number"
                              value={skorLOTS}
                              onChange={(e) => setSkorLOTS(Number(e.target.value))}
                              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Skor Soal HOTS (Analisis Kompleks)</label>
                            <input
                              type="number"
                              value={skorHOTS}
                              onChange={(e) => setSkorHOTS(Number(e.target.value))}
                              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">GANTI KATA SANDI ADMINISTRATOR</label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            disabled
                            className="w-full text-xs px-3 py-2 border border-slate-200 bg-slate-105 rounded-lg text-slate-400 cursor-not-allowed"
                          />
                          <span className="text-[9px] text-slate-402 mt-1 block">Proteksi sandi diwariskan dari setelan akun induk sekolah digital.</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow cursor-pointer transition-all"
                      >
                        Terapkan Perubahan Parameter
                      </button>
                    </form>
                  </div>

                  {/* BARU: TABEL ADMIN APLIKASI */}
                  <div id="admin-user-card" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                    <div className="bg-slate-900 p-6 text-white border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="font-bold flex items-center gap-2 text-sm sm:text-base">
                          <span>🔒</span> Pengelolaan Akun Administrator Baru / Guru
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">Daftar operator & ustadz yang berwenang masuk ke dasbor admin.</p>
                      </div>
                      <button
                        type="button"
                        onClick={startAddAdmin}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer select-none"
                      >
                        <span>➕</span> Tambah Admin
                      </button>
                    </div>

                    <div className="p-6 md:p-8 space-y-6">
                      {/* Warning Alert if trying to delete sole admin */}
                      {adminWarningText && (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-slate-800 text-xs flex flex-col gap-3 animate-in fade-in duration-200">
                          <div className="flex items-start gap-2.5">
                            <span className="text-base">⚠️</span>
                            <div>
                              <p className="font-bold text-amber-900">Peringatan Keamanan Sistem</p>
                              <p className="text-amber-800 mt-0.5">{adminWarningText}</p>
                            </div>
                          </div>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => setAdminWarningText("")}
                              className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold text-[11px] rounded-lg cursor-pointer transition-all"
                            >
                              Mengerti & Tutup
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Deletion Confirmation Modal Dialog */}
                      {adminToDelete && (
                        <div className="p-5 bg-rose-50 border border-rose-200 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-rose-100 rounded-lg text-rose-700 text-lg">
                              🗑️
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-black text-rose-900 uppercase tracking-wider">
                                Konfirmasi Penghapusan Administrator
                              </h4>
                              <p className="text-xs text-rose-850">
                                Apakah Anda yakin benar-benar ingin menghapus akun administrator <strong className="text-rose-950">"{adminToDelete.nama}"</strong> (ID/Username: <code className="bg-rose-100 px-1 py-0.5 rounded font-mono text-rose-950 font-bold">{adminToDelete.username}</code>) dari database madrasah?
                              </p>
                              <p className="text-[10px] text-rose-700 italic">
                                Tindakan ini bersifat permanen dan tidak dapat dibatalkan.
                              </p>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setAdminToDelete(null)}
                              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg cursor-pointer transition-all"
                            >
                              Batal, Simpan Akun
                            </button>
                            <button
                              type="button"
                              onClick={() => confirmDeleteAdmin(adminToDelete.id)}
                              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-sm cursor-pointer transition-all flex items-center gap-1.5"
                            >
                              Ya, Tetap Hapus Permanen
                            </button>
                          </div>
                        </div>
                      )}

                      {showAddAdminForm && (
                        <form onSubmit={handleSaveAdminForm} className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-4 animate-in slide-in-from-top-2 duration-200">
                          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                            {editingAdmin ? "📝 Edit Akun Administrator" : "✨ Tambah Akun Administrator Baru"}
                          </h4>
                          
                          {adminFormError && (
                            <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-850 text-xs rounded-lg font-semibold">
                              ⚠ {adminFormError}
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nama Lengkap Admin</label>
                              <input
                                type="text"
                                placeholder="Contoh: Aminah, S.Pd"
                                value={adminFormName}
                                onChange={(e) => setAdminFormName(e.target.value)}
                                className="w-full text-xs px-3 py-2 border border-slate-300 bg-white rounded-lg focus:outline-none focus:border-slate-800 text-slate-800 font-medium"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Username / Nomor ID Admin</label>
                              <input
                                type="text"
                                placeholder="Contoh: admin_kelas3"
                                value={adminFormUsername}
                                onChange={(e) => setAdminFormUsername(e.target.value)}
                                className="w-full text-xs px-3 py-2 border border-slate-300 bg-white rounded-lg focus:outline-none focus:border-slate-800 font-mono text-slate-850 font-medium"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Kata Sandi / Password</label>
                              <input
                                type="text"
                                placeholder="Masukkan password admin..."
                                value={adminFormPassword}
                                onChange={(e) => setAdminFormPassword(e.target.value)}
                                className="w-full text-xs px-3 py-2 border border-slate-300 bg-white rounded-lg focus:outline-none focus:border-slate-800 text-slate-800 font-medium"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2 justify-end pt-2">
                            <button
                              type="button"
                              onClick={() => setShowAddAdminForm(false)}
                              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg cursor-pointer transition-all"
                            >
                              Batal
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg cursor-pointer shadow-sm transition-all"
                            >
                              {editingAdmin ? "Simpan Perubahan" : "Simpan Admin"}
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="overflow-x-auto border border-slate-200 rounded-xl">
                        <table className="w-full text-xs text-left text-slate-500">
                          <thead className="text-[10px] text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3.5 font-bold text-slate-600">Nama Lengkap Admin</th>
                              <th className="px-4 py-3.5 font-bold text-slate-600">Nomor ID / Username</th>
                              <th className="px-4 py-3.5 font-bold text-slate-600">Kata Sandi / Password</th>
                              <th className="px-4 py-3.5 text-center font-bold text-slate-600">Aksi Tindakan</th>
                            </tr>
                          </thead>
                          <tbody>
                            {adminList.map((adm) => (
                              <tr key={adm.id} className="border-b border-slate-150 hover:bg-slate-50/50 transition-colors">
                                <td className="px-4 py-4 font-bold text-slate-800">{adm.nama}</td>
                                <td className="px-4 py-4 font-mono font-bold text-emerald-800 bg-emerald-50/10">{adm.username}</td>
                                <td className="px-4 py-4 font-mono text-slate-600 font-semibold">{adm.password}</td>
                                <td className="px-4 py-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => startEditAdmin(adm)}
                                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                                      title="Ubah detail akun admin ini"
                                    >
                                      ✏️ Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteAdmin(adm.id)}
                                      className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[11px] font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
                                      title="Hapus akun admin ini"
                                    >
                                      🗑️ Hapus
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          </main>
        </div>
      )}

      {/* -------------------- VIEW 3: DISCOVERY DASHBOARD SISWA -------------------- */}
      {currentView === "SISWA_DASHBOARD" && activeSiswa && (
        <div className="min-h-screen flex flex-col justify-between">
          <div>
            {/* Header student info block */}
            <header className="bg-emerald-950 p-6 md:p-8 text-white border-b border-emerald-900 shadow-md">
              <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-emerald-800 rounded-2xl flex items-center justify-center font-black text-white text-xl">
                    🎒
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-black text-emerald-400 tracking-wider">Antarmuka Pintar Peserta Didik</span>
                    <h2 className="text-xl md:text-2xl font-extrabold tracking-tight mt-0.5">{activeSiswa.nama}</h2>
                    <div className="flex gap-4 mt-1 text-xs text-emerald-250 font-medium font-mono">
                      <span>NISN: {activeSiswa.nisn}</span>
                      <span>•</span>
                      <span>Kelas: {activeSiswa.kelas} MI</span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn_logout_student"
                  onClick={handleLogout}
                  className="px-4 py-2 bg-emerald-900 hover:bg-emerald-850 text-xs font-bold rounded-xl flex items-center gap-2 select-none cursor-pointer border border-emerald-800/40"
                >
                  <LogOut className="w-4 h-4 text-emerald-400" /> Selesai & Keluar Sesi
                </button>
              </div>
            </header>

            {/* Student Main Hub Body */}
            <main className="max-w-5xl mx-auto p-6 md:p-8 space-y-8 text-slate-800">
              {/* Active exam cards queue */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" /> Kartu Jadwal Diagnosa Anda Hari Ini
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Find schedules that match the student major class tier (e.g. "Kelas 3" or "3-A" matches "3") */}
                  {jadwalList
                    .filter((j) => activeSiswa.kelas.includes(j.kelas))
                    .map((j) => {
                      // Check if already completed
                      const hasCompleted = hasilList.some(
                        (h) => h.siswaId === activeSiswa.id && h.jadwalId === j.id
                      );

                      return (
                        <div
                          key={j.id}
                          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between space-y-4"
                        >
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <span
                                className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                                  j.mapel === "Literasi"
                                    ? "bg-teal-50 text-teal-700 border border-teal-100"
                                    : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                                }`}
                              >
                                {j.mapel}
                              </span>
                              {hasCompleted ? (
                                <span className="text-[10px] font-bold text-emerald-605 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" /> Sudah Tuntas dikerjakan
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-440 font-semibold italic">Ujian Aktif</span>
                              )}
                            </div>
                            <h4 className="font-bold text-slate-900 mt-3 text-sm leading-snug">{j.namaUjian}</h4>
                            <p className="text-[11px] text-slate-500 mt-1">Durasi: {j.durasi} Menit pengerjaan</p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600">
                            <span>Waktu Akses: {j.waktuMulai} - {j.waktuSelesai}</span>
                            {!hasCompleted && (
                              <button
                                onClick={() => handleStartExam(j)}
                                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer select-none transition-all flex items-center gap-1"
                              >
                                Mulai Kerjakan <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Individual Student Historic grading results panel */}
              <div className="space-y-4 pt-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-600" /> Lembar Evaluasi & Hasil Diagnosa Otomatis
                </h3>

                <div className="space-y-4">
                  {hasilList.filter((h) => h.siswaId === activeSiswa.id).length === 0 ? (
                    <p className="text-xs text-slate-450 italic p-6 text-center bg-white border border-slate-200 rounded-2xl">
                      Anda belum memiliki rekapitulasi ujian tuntas. Silakan klik "Mulai Kerjakan" di atas untuk dievaluasi.
                    </p>
                  ) : (
                    hasilList
                      .filter((h) => h.siswaId === activeSiswa.id)
                      .map((h) => (
                        <div key={h.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                          <div className="lg:col-span-3 text-center lg:text-left space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Skor Akhir Diagnosa</span>
                            <div className="text-4xl font-black text-emerald-650 tracking-tight leading-none">{h.nilai}%</div>
                            
                            {/* Action buttons to print/download */}
                            <div className="mt-3.5 mb-2.5 flex flex-col gap-1.5 max-w-[180px] mx-auto lg:mx-0">
                              <button
                                type="button"
                                onClick={() => {
                                  printSingleReportPDF(h, madrasahName, headmasterName);
                                }}
                                className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 hover:text-white hover:bg-rose-600 font-bold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer select-none"
                              >
                                🖨️ Cetak Raport (PDF)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  downloadSingleReportWord(h, madrasahName, headmasterName);
                                }}
                                className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 hover:text-white hover:bg-blue-600 font-bold text-[9px] uppercase tracking-wider rounded-xl transition-all cursor-pointer select-none"
                              >
                                📝 Unduh Word (.doc)
                              </button>
                            </div>
                            <span className="text-[11px] font-bold text-slate-500">
                              Benar {h.benar} / Salah {h.salah}
                            </span>
                          </div>

                          <div className="lg:col-span-9 space-y-2 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-6">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-indigo-750">{h.namaUjian}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${h.mapel === "Literasi" ? "bg-teal-50 text-teal-700" : "bg-indigo-50 text-indigo-700"}`}>
                                {h.mapel}
                              </span>
                            </div>
                            <p className="p-4 bg-emerald-50/50 text-emerald-950 font-medium text-xs leading-relaxed rounded-xl border border-emerald-100">
                              {h.deskripsiKompetensi}
                            </p>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </main>
          </div>

          {/* simple student page footer */}
          <footer className="py-6 text-center border-t border-slate-200 text-[10px] text-slate-400">
            Sistem Asesmen Diagnostik MIS AL-JIHAD KALIUDA ({madrasahName}) • Dikembangkan dengan Gemini 3.5-Flash
          </footer>
        </div>
      )}

      {/* -------------------- VIEW 3.5: GURU DASHBOARD -------------------- */}
      {currentView === "GURU_DASHBOARD" && activeGuru && (
        <GuruDashboard
          activeGuru={activeGuru}
          jadwalRefleksiList={jadwalRefleksiList}
          jadwalSupervisiList={jadwalSupervisiList}
          siswaList={siswaList}
          hasilList={hasilList}
          onCompleteRefleksi={handleCompleteRefleksi}
          onLogout={handleLogout}
          activeInstrument={instrumentList.find((i) => i.isActive)}
          instrumentList={instrumentList}
          historyList={riwayatRtlList}
          onDeleteHasil={handleDeleteHasil}
          tagihanUkgList={tagihanUkgList}
          pengumpulanUkgList={pengumpulanUkgList}
          onKirimPengumpulanUkg={handleKirimPengumpulanUkg}
        />
      )}

      {/* -------------------- VIEW 4: SISWA EXAM SCREEN WITH TIMER -------------------- */}
      {currentView === "SISWA_EXAM" && activeSiswa && activeJadwal && activeQuestions.length > 0 && (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-805">
          {/* Top layout */}
          <header className="bg-emerald-950 p-5 text-white border-b border-emerald-900 sticky top-0 z-10 flex justify-between items-center px-6 shadow-md">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-bold text-emerald-400">Asesmen Aktif Sedang Berlangsung</span>
              <h3 className="font-extrabold text-sm leading-snug">{activeJadwal.namaUjian}</h3>
            </div>

            {/* Countdown clocks */}
            <div className="flex items-center gap-2 bg-emerald-900/80 px-4 py-2 rounded-xl border border-emerald-800">
              <Clock className="w-4 h-4 text-emerald-405 animate-spin" style={{ animationDuration: '6s' }} />
              <div className="text-xs font-mono font-black tracking-wider text-emerald-100">
                {Math.floor(examTimeLeft / 60)}:{(examTimeLeft % 60).toString().padStart(2, "0")} Secs
              </div>
            </div>
          </header>

          {/* Exam core container */}
          <main className="max-w-3xl w-full mx-auto p-4 md:p-8 flex-1 flex flex-col justify-center">
            {/* Question Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 md:p-8 space-y-6">
              {/* Question metadata badge */}
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
                  Soal No. {currentQuestionIdx + 1} dari {activeQuestions.length}
                </span>

                <span className="px-2 py-0.5 bg-slate-100 text-slate-506 rounded text-[10px] font-bold">
                  Indikator: {activeQuestions[currentQuestionIdx].indicator}
                </span>
              </div>

              {/* Question core text */}
              <p className="text-sm md:text-base font-bold text-slate-800 leading-relaxed whitespace-pre-line">
                {activeQuestions[currentQuestionIdx].questionText}
              </p>

              {/* Question Image (Anti-Bosan) */}
              {activeQuestions[currentQuestionIdx].imageUrl && (
                <div className="w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50 flex items-center justify-center p-2 max-h-[300px]">
                  <img
                    src={activeQuestions[currentQuestionIdx].imageUrl}
                    alt="Ilustrasi Soal "
                    className="max-h-[284px] object-contain rounded-xl hover:scale-101 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              {/* Choices or Essay rendering */}
              {activeQuestions[currentQuestionIdx].questionType === "ESAI" ? (
                <div className="pt-2 space-y-3">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    ✍️ Tuliskan Jawabannya di bawah:
                  </label>
                  <textarea
                    placeholder="Ketuk di sini lalu ketik jawaban esai lengkapmu..."
                    value={studentAnswers[activeQuestions[currentQuestionIdx].id] || ""}
                    onChange={(e) => chooseAnswer(activeQuestions[currentQuestionIdx].id, e.target.value)}
                    rows={4}
                    className="w-full text-xs md:text-sm font-semibold p-4 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-250 select-text"
                  />
                  <div className="text-[10px] text-slate-400 font-medium h-auto leading-relaxed flex items-center gap-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1">
                    <span>💡 Tips:</span>
                    <span>Tuliskan jawaban dari pemikiran mandiri kamu ya. Gunakan Bahasa Indonesia harian yang sopan dan jelas.</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {activeQuestions[currentQuestionIdx].options.map((opt, optId) => {
                    const letter = opt.trim().charAt(0); // "A", "B", "C", "D"
                    const isSelected = studentAnswers[activeQuestions[currentQuestionIdx].id] === letter;

                    return (
                      <button
                        key={optId}
                        onClick={() => chooseAnswer(activeQuestions[currentQuestionIdx].id, letter)}
                        className={`w-full p-4 rounded-xl text-left text-xs md:text-sm font-medium transition-all flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? "bg-emerald-600 text-white font-bold border-2 border-emerald-600 shadow-md transform scale-[1.01]"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                            isSelected ? "bg-white text-emerald-700" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {letter}
                        </div>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-between items-center mt-6">
              <button
                disabled={currentQuestionIdx === 0}
                onClick={() => setCurrentQuestionIdx((prev) => prev - 1)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 disabled:bg-slate-105 disabled:text-slate-400 rounded-xl text-xs font-bold flex items-center gap-1 select-none cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Sebelumnya
              </button>

              {currentQuestionIdx < activeQuestions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIdx((prev) => prev + 1)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 select-none cursor-pointer"
                >
                  Selanjutnya <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="btn_submit_exam"
                  onClick={handleManualSubmitExam}
                  className="px-6 py-2.5 bg-emerald-650 hover:bg-emerald-750 text-white font-black rounded-xl text-xs uppercase tracking-wider shadow cursor-pointer select-none"
                >
                  Kumpulkan Jawaban
                </button>
              )}
              {/* Selesai dan Kumpulkan Jawaban Area */}
              <div className="mt-8 pt-6 border-t border-slate-205 flex flex-col items-center">
                <button
                  id="btn_kumpulkan_akhir"
                  onClick={() => setShowConfirmModal(true)}
                  className="w-full max-w-md py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs uppercase tracking-widest shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" /> Selesai dan Kumpulkan Jawaban
                </button>
                <p className="text-[10px] text-slate-450 mt-2 text-center leading-relaxed">
                  Harap periksa kembali seluruh jawaban Anda sebelum mengumpulkan ujian diagnostik.
                </p>
              </div>
            </div>
          </main>

          {/* Simple Exam footer info */}
          <footer className="py-4 text-center text-[10px] text-slate-400 border-t border-slate-200">
            Pastikan menjaga konsentrasi, jujur, tertib, dan akhlaqul karimah.
          </footer>
        </div>
      )}

      {/* -------------------- VIEW 5: DISK DIAGNOSA SUCCESS -------------------- */}
      {currentView === "SISWA_EXAM_SUCCESS" && activeSiswa && lastExamResult && (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl p-8 md:p-12 text-center space-y-6 animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-650 rounded-full flex items-center justify-center mx-auto text-3xl font-bold">
              ✓
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-600">Alhamdulillah!</span>
              <h2 className="text-2xl font-black text-slate-800">Ujian Diagnostik Anda Selesai</h2>
              <p className="text-xs text-slate-400">
                Terima kasih, {activeSiswa.nama}. Jawaban Anda telah terekam aman ke sistem kurikulum madrasah.
              </p>
            </div>

            {/* Score Showcase */}
            <div className="max-w-md mx-auto p-6 bg-slate-50 border border-slate-200 rounded-2xl grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase">Skor Nilai Kerja</p>
                <p className="text-3xl font-black text-emerald-600 mt-1">{lastExamResult.nilai}%</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase">Komposisi Soal</p>
                <p className="text-xs font-semibold text-slate-700 mt-2">
                  Benar: {lastExamResult.benar} | Salah: {lastExamResult.salah}
                </p>
              </div>
            </div>

            {/* Narasi feedback */}
            <div className="max-w-lg mx-auto space-y-1.5 text-left text-xs bg-emerald-50 rounded-xl p-4 border border-emerald-100 text-emerald-950">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Profil Kognitif Deskriptif</span>
              <p className="font-semibold leading-relaxed leading-normal">{lastExamResult.deskripsiKompetensi}</p>
            </div>

            {lastExamResult.essayGrades && (
              <div className="max-w-lg mx-auto text-left space-y-3">
                <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest flex items-center gap-1 pt-2">
                  <span>📝</span> Hasil Koreksi Otomatis Esai Kognitif
                </h4>
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {Object.entries(lastExamResult.essayGrades).map(([qId, rawGrade]) => {
                    const grade = rawGrade as any;
                    return (
                      <div key={qId} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                        <p className="font-extrabold text-slate-700">Soal: <span className="font-medium text-slate-600">{grade.questionText}</span></p>
                        <div className="grid grid-cols-2 gap-3 text-[10px] py-1 border-y border-slate-100/80">
                          <div>
                            <span className="text-slate-400 font-bold block">Jawaban Kamu:</span>
                            <span className="text-slate-700 font-bold italic">"{grade.studentAnswer || '(kosong)'}"</span>
                          </div>
                          <div>
                            <span className="text-slate-400 font-bold block">Kunci Pembanding Guru:</span>
                            <span className="text-emerald-700 font-bold italic">"{grade.modelAnswer}"</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 bg-amber-50/55 p-1.5 rounded-lg border border-amber-100 mt-1">
                          <span className="text-[10px] text-amber-900 font-black">Skor Nilai Esai: {grade.score}/100</span>
                          <span className="text-[10px] text-slate-600 font-semibold leading-relaxed">💡 Feedback AI: {grade.feedback}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <button
                onClick={() => setCurrentView("SISWA_DASHBOARD")}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Kembali ke Beranda Anda
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- DYNAMIC CONFIRMATION MODAL -------------------- */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 text-center animate-in scale-in duration-150">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto text-3xl font-black">
              ⚠️
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-black text-slate-900">Yakin Mengumpulkan Jawaban?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Apakah Anda yakin ingin menyelesaikan ujian dan mengumpulkan seluruh lembar jawaban? Jawaban Anda akan dianalisis secara kognitif.
              </p>
            </div>

            {/* Answered stats check */}
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-600 font-medium flex justify-around">
              <div>
                <span className="block text-slate-400 uppercase text-[9px] font-bold">Total</span>
                <span className="text-sm font-black text-slate-800">{activeQuestions.length}</span>
              </div>
              <div className="border-r border-slate-200"></div>
              <div>
                <span className="block text-slate-400 uppercase text-[9px] font-bold">Dijawab</span>
                <span className="text-sm font-black text-emerald-600">
                  {Object.keys(studentAnswers).filter(k => studentAnswers[k]).length}
                </span>
              </div>
              <div className="border-r border-slate-200"></div>
              <div>
                <span className="block text-slate-400 uppercase text-[9px] font-bold">Belum</span>
                <span className={`text-sm font-black ${
                  activeQuestions.length - Object.keys(studentAnswers).filter(k => studentAnswers[k]).length > 0 
                  ? "text-rose-600" : "text-slate-605"
                }`}>
                  {activeQuestions.length - Object.keys(studentAnswers).filter(k => studentAnswers[k]).length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn_confirm_batal"
                onClick={() => setShowConfirmModal(false)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                id="btn_confirm_yakin"
                onClick={() => {
                  setShowConfirmModal(false);
                  submitAssessment();
                }}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
              >
                Yakin
              </button>
            </div>
          </div>
        </div>
      )}

      {isGradingEssays && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 text-center text-white">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-md w-full space-y-6 shadow-2xl">
            <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Proses Koreksi Otomatis AI</span>
              <h3 className="text-base font-extrabold text-white">Menganalisis Jawaban Esaimu...</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Asisten kecerdasan buatan Gemini sedang membaca esaimu, menakar esensi logika kognitif, dan merumuskan skor apresiatif yang berpihak kepada anak-anak Madrasah. Silakan tunggu sebentar ya!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
