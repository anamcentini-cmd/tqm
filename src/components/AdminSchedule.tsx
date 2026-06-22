import React, { useState, useMemo } from "react";
import { Jadwal, MapelType, Siswa, Guru, JadwalRefleksi, InstrumentConfig, JadwalSupervisi } from "../types";
import { Calendar, Clock, Plus, Trash2, Edit2, Check, X, AlertCircle, Printer, Download, CreditCard, RefreshCw, UserCheck, Sparkles, BookOpen, User } from "lucide-react";

interface AdminScheduleProps {
  jadwalList: Jadwal[];
  siswaList: Siswa[];
  guruList: Guru[];
  jadwalRefleksiList: JadwalRefleksi[];
  jadwalSupervisiList: JadwalSupervisi[];
  instrumentList?: InstrumentConfig[];
  onAddJadwal: (jadwal: Omit<Jadwal, "id">) => void;
  onUpdateJadwal: (jadwal: Jadwal) => void;
  onDeleteJadwal: (id: string) => void;
  onAddJadwalRefleksi: (refleksi: Omit<JadwalRefleksi, "id">) => void;
  onUpdateJadwalRefleksi?: (refleksi: JadwalRefleksi) => void;
  onDeleteJadwalRefleksi: (id: string) => void;
  onAddJadwalSupervisi: (supervisi: Omit<JadwalSupervisi, "id">) => void;
  onUpdateJadwalSupervisi: (supervisi: JadwalSupervisi) => void;
  onDeleteJadwalSupervisi: (id: string) => void;
  madrasahName?: string;
  headmasterName?: string;
  madrasahLogo?: string;
}

function getLogoUrl(logoKey: string): string {
  if (!logoKey) return "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png";
  if (logoKey === "kemenag") {
    return "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png";
  }
  if (logoKey === "crescent") {
    return "https://upload.wikimedia.org/wikipedia/thumb/c/cd/Green_Crescent_and_Star.svg/120px-Green_Crescent_and_Star.svg.png";
  }
  if (logoKey === "book") {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Book_icon_-_Gold.svg/120px-Book_icon_-_Gold.svg.png";
  }
  if (logoKey === "shield") {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Shield-Symbol.svg/120px-Shield-Symbol.svg.png";
  }
  if (logoKey.startsWith("http://") || logoKey.startsWith("https://") || logoKey.startsWith("data:image")) {
    return logoKey;
  }
  return "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png";
}

const chunkArray = <T,>(arr: T[], size: number): T[][] => {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
};

export default function AdminSchedule({
  jadwalList,
  siswaList,
  guruList = [],
  jadwalRefleksiList = [],
  jadwalSupervisiList = [],
  instrumentList = [],
  onAddJadwal,
  onUpdateJadwal,
  onDeleteJadwal,
  onAddJadwalRefleksi,
  onUpdateJadwalRefleksi,
  onDeleteJadwalRefleksi,
  onAddJadwalSupervisi,
  onUpdateJadwalSupervisi,
  onDeleteJadwalSupervisi,
  madrasahName: madrasahNameProp,
  headmasterName: headmasterNameProp,
  madrasahLogo: madrasahLogoProp,
}: AdminScheduleProps) {
  // Navigation internal mode
  const [scheduleMode, setScheduleMode] = useState<"ASESMEN" | "REFLEKSI" | "SUPERVISI">("ASESMEN");

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form states
  const [namaUjian, setNamaUjian] = useState("");
  const [mapel, setMapel] = useState<MapelType>("Literasi");
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [waktuMulai, setWaktuMulai] = useState("08:00");
  const [waktuSelesai, setWaktuSelesai] = useState("12:00");
  const [durasi, setDurasi] = useState(30);
  const [kelas, setKelas] = useState("3");
  const [sesi, setSesi] = useState<number>(1);

  // States for Teacher Reflection Schedule
  const [isAddingRefleksi, setIsAddingRefleksi] = useState(false);
  const [refleksiAgenda, setRefleksiAgenda] = useState("");
  const [customAgendaText, setCustomAgendaText] = useState("");
  const [refleksiGuruId, setRefleksiGuruId] = useState("Semua Guru");
  const [refleksiTanggal, setRefleksiTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [refleksiMulai, setRefleksiMulai] = useState("13:00");
  const [refleksiSelesai, setRefleksiSelesai] = useState("15:00");
  const [refleksiTopik, setRefleksiTopik] = useState("");
  const [deleteRefleksiConfirmId, setDeleteRefleksiConfirmId] = useState<string | null>(null);

  // States for Editing Teacher Reflection Schedule
  const [editingRefleksiId, setEditingRefleksiId] = useState<string | null>(null);
  const [editRefleksiAgenda, setEditRefleksiAgenda] = useState("");
  const [editCustomAgendaText, setEditCustomAgendaText] = useState("");
  const [editRefleksiGuruId, setEditRefleksiGuruId] = useState("");
  const [editRefleksiTanggal, setEditRefleksiTanggal] = useState("");
  const [editRefleksiMulai, setEditRefleksiMulai] = useState("");
  const [editRefleksiSelesai, setEditRefleksiSelesai] = useState("");
  const [editRefleksiTopik, setEditRefleksiTopik] = useState("");

  // States for Teacher Supervision Schedule
  const [isAddingSupervisi, setIsAddingSupervisi] = useState(false);
  const [supervisiGuruId, setSupervisiGuruId] = useState("");
  const [supervisiTanggal, setSupervisiTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [supervisiMulai, setSupervisiMulai] = useState("08:00");
  const [supervisiSelesai, setSupervisiSelesai] = useState("09:30");
  const [supervisiSupervisor, setSupervisiSupervisor] = useState("Khoirul Anam, S.Pd.I.");
  const [supervisiKelas, setSupervisiKelas] = useState("Kelas 3");
  const [supervisiMapel, setSupervisiMapel] = useState("Integrasi DPL & Panca Cinta");
  const [deleteSupervisiConfirmId, setDeleteSupervisiConfirmId] = useState<string | null>(null);

  // States for Editing Teacher Supervision Schedule
  const [editingSupervisiId, setEditingSupervisiId] = useState<string | null>(null);
  const [editSupervisiGuruId, setEditSupervisiGuruId] = useState("");
  const [editSupervisiTanggal, setEditSupervisiTanggal] = useState("");
  const [editSupervisiMulai, setEditSupervisiMulai] = useState("");
  const [editSupervisiSelesai, setEditSupervisiSelesai] = useState("");
  const [editSupervisiSupervisor, setEditSupervisiSupervisor] = useState("");
  const [editSupervisiKelas, setEditSupervisiKelas] = useState("");
  const [editSupervisiMapel, setEditSupervisiMapel] = useState("");

  const handleStartEditRefleksi = (ref: JadwalRefleksi) => {
    setEditingRefleksiId(ref.id);
    setIsAddingRefleksi(false); // Close add form if open
    
    const matched = instrumentList.some(i => i.judul === ref.namaAgenda);
    if (matched) {
      setEditRefleksiAgenda(ref.namaAgenda);
      setEditCustomAgendaText("");
    } else {
      setEditRefleksiAgenda("CUSTOM_MANUAL");
      setEditCustomAgendaText(ref.namaAgenda);
    }
    setEditRefleksiGuruId(ref.guruId);
    setEditRefleksiTanggal(ref.tanggal);
    setEditRefleksiMulai(ref.waktuMulai);
    setEditRefleksiSelesai(ref.waktuSelesai);
    setEditRefleksiTopik(ref.topik);
    setErrorMsg("");
  };

  const handleSaveEditRefleksi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRefleksiId) return;

    let finalAgenda = editRefleksiAgenda;
    if (editRefleksiAgenda === "CUSTOM_MANUAL") {
      finalAgenda = editCustomAgendaText.trim();
    }

    if (!finalAgenda.trim()) {
      setErrorMsg("Nama agenda refleksi tidak boleh kosong.");
      return;
    }

    const matchedInst = instrumentList.find(i => i.judul === finalAgenda);
    
    // Find original schedule to retain critical custom attributes
    const originalRef = jadwalRefleksiList.find(r => r.id === editingRefleksiId);
    if (!originalRef) return;

    const updatedRefleksi: JadwalRefleksi = {
      ...originalRef,
      namaAgenda: finalAgenda,
      guruId: editRefleksiGuruId,
      tanggal: editRefleksiTanggal,
      waktuMulai: editRefleksiMulai,
      waktuSelesai: editRefleksiSelesai,
      topik: editRefleksiTopik.trim() || (matchedInst ? matchedInst.deskripsi : `Refleksi menggunakan instrumen: ${finalAgenda}`),
      instrumentId: matchedInst?.id || originalRef.instrumentId,
      instrumentType: matchedInst?.type || originalRef.instrumentType
    };

    if (onUpdateJadwalRefleksi) {
      onUpdateJadwalRefleksi(updatedRefleksi);
    }
    setEditingRefleksiId(null);
  };

  const handleStartEditSupervisi = (sv: JadwalSupervisi) => {
    setEditingSupervisiId(sv.id);
    setIsAddingSupervisi(false);
    setEditSupervisiGuruId(sv.guruId);
    setEditSupervisiTanggal(sv.tanggal);
    setEditSupervisiMulai(sv.waktuMulai);
    setEditSupervisiSelesai(sv.waktuSelesai);
    setEditSupervisiSupervisor(sv.supervisor);
    setEditSupervisiKelas(sv.kelas);
    setEditSupervisiMapel(sv.mapel);
    setErrorMsg("");
  };

  const handleSaveEditSupervisi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupervisiId) return;

    if (!editSupervisiGuruId) {
      setErrorMsg("Guru sasaran supervisi harus dipilih.");
      return;
    }

    const updatedSupervisi: JadwalSupervisi = {
      id: editingSupervisiId,
      guruId: editSupervisiGuruId,
      tanggal: editSupervisiTanggal,
      waktuMulai: editSupervisiMulai,
      waktuSelesai: editSupervisiSelesai,
      supervisor: editSupervisiSupervisor.trim() || "Kepala Madrasah",
      kelas: editSupervisiKelas.trim() || "Kelas 3",
      mapel: editSupervisiMapel.trim() || "Integrasi DPL & Panca Cinta",
      status: (jadwalSupervisiList.find(s => s.id === editingSupervisiId)?.status) || "Belum Mulai",
    };

    onUpdateJadwalSupervisi(updatedSupervisi);
    setEditingSupervisiId(null);
  };

  const [errorMsg, setErrorMsg] = useState("");

  // School profile resolved reactively
  const resolvedMadrasahName = madrasahNameProp || localStorage.getItem("ais_madrasah_name") || "Madrasah Ibtidaiyah Negeri Cemerlang";
  const resolvedHeadmasterName = headmasterNameProp || localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.";
  const resolvedMadrasahLogo = madrasahLogoProp || localStorage.getItem("ais_madrasah_logo") || "kemenag";

  // Card Generator States
  const [showCardGenerator, setShowCardGenerator] = useState(false);
  const [filterKelas, setFilterKelas] = useState("Semua");
  const [stampSesi, setStampSesi] = useState<number | "Semua">("Semua");
  const [cardsPerPage, setCardsPerPage] = useState<number>(6); // 4, 6, or 8

  // Filter students based on filterKelas
  const filteredStudents = useMemo(() => {
    return siswaList.filter((s) => {
      if (filterKelas === "Semua") return true;
      const sK = (s.kelas || "").toLowerCase().trim();
      const fK = filterKelas.toLowerCase().trim();
      return (
        sK === fK ||
        sK.startsWith(fK) ||
        sK.includes(fK) ||
        sK.replace(/[^0-9]/g, "") === fK.replace(/[^0-9]/g, "")
      );
    });
  }, [siswaList, filterKelas]);

  const handlePrintPDF = (filtered: Siswa[]) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Popup blocker menghalangi pembukaan jendela cetak. Silakan ijinkan popup untuk situs ini.");
      return;
    }
    
    // Convert stampSesi to label
    const sesLabel = (s: Siswa) => {
      if (stampSesi === "Semua") {
        return "Sesi 1";
      }
      return `Sesi ${stampSesi}`;
    };

    const logoUrl = getLogoUrl(resolvedMadrasahLogo);

    // Group cards into pages based on selected layout (4, 6, or 8 cards)
    const studentChunks = chunkArray(filtered, cardsPerPage);

    const pagesContent = studentChunks.map((chunk, pageIndex) => {
      const cardsHtml = chunk.map((s) => {
        const pwd = s.password || s.nisn;
        const sSesi = sesLabel(s);
        return `
          <div class="card-box">
            <div class="card-inner">
              <div class="card-header">
                <div class="card-logo-container">
                  <img src="${logoUrl}" class="card-logo-img" alt="logo" />
                </div>
                <div class="card-title-group">
                  <div class="card-meta">${resolvedMadrasahName.toUpperCase()}</div>
                  <div class="card-title">KARTU PESERTA ASESMEN</div>
                </div>
              </div>
              
              <div class="card-body">
                <div class="photo-frame">
                  <div>PAS FOTO</div>
                  <div style="font-size: 8px; margin-top: 2px;">2 x 3</div>
                </div>
                
                <div class="info-group">
                  <div class="info-row">
                    <div class="info-lbl">NAMA PESERTA</div>
                    <div class="info-val font-bold text-dark">${s.nama}</div>
                  </div>
                  
                  <div class="info-row-flex">
                    <div style="flex: 1;">
                      <div class="info-lbl">NISN / USERNAME</div>
                      <div class="info-val font-mono">${s.nisn}</div>
                    </div>
                    <div style="flex: 1;">
                      <div class="info-lbl">KELAS / SESI</div>
                      <div class="info-val" style="color: #064e3b; font-weight: bold;">Kelas ${s.kelas} / ${sSesi}</div>
                    </div>
                  </div>

                  <div class="info-row" style="margin-top: 4px; border-top: 1px dashed #e2e8f0; padding-top: 4px;">
                    <div class="info-lbl text-rose">PASSWORD LOGIN</div>
                    <div class="info-val font-mono" style="color: #e11d48; font-weight: 800; letter-spacing: 0.5px;">${pwd}</div>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div>Asesmen Mandiri Madrasah</div>
                <div style="font-weight: bold; color: #047857;">VALID / RESMI</div>
              </div>
            </div>
          </div>
        `;
      }).join("");

      return `
        <div class="a4-page">
          <div class="cards-grid grid-size-${cardsPerPage}">
            ${cardsHtml}
          </div>
        </div>
      `;
    }).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Kartu Ujian Masal - ${resolvedMadrasahName}</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background-color: #f1f5f9;
              margin: 0;
              padding: 20px;
              color: #1e293b;
            }
            .no-print-bar {
              background-color: #ffffff;
              border: 1px solid #e2e8f0;
              border-radius: 12px;
              padding: 15px 20px;
              max-width: 850px;
              margin: 0 auto 30px auto;
              display: flex;
              justify-content: space-between;
              align-items: center;
              box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
            }
            .btn-print {
              background-color: #059669;
              color: #ffffff;
              border: none;
              padding: 10px 20px;
              font-size: 13px;
              font-weight: bold;
              border-radius: 8px;
              cursor: pointer;
              transition: background-color 0.2s;
            }
            .btn-print:hover {
              background-color: #047857;
            }
            
            /* Screen view styles resembling A4 pages */
            .a4-page {
              background-color: #ffffff;
              border: 1px solid #e2e8f0;
              border-radius: 8px;
              width: 210mm;
              height: 297mm;
              margin: 25px auto;
              padding: 12mm 10mm;
              box-sizing: border-box;
              box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
              display: flex;
              flex-direction: column;
              justify-content: start;
              overflow: hidden;
            }

            .cards-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              width: 100%;
              height: 100%;
              box-sizing: border-box;
            }

            /* Responsive layouts heights optimization for 4, 6, 8 cards */
            .grid-size-4 {
              grid-template-rows: repeat(2, 1fr);
              gap: 30mm 15mm;
              align-content: center;
            }
            .grid-size-6 {
              grid-template-rows: repeat(3, 1fr);
              gap: 15mm 15mm;
              align-content: start;
            }
            .grid-size-8 {
              grid-template-rows: repeat(4, 1fr);
              gap: 4mm 15mm;
              align-content: start;
            }

            .card-box {
              width: 90mm;
              height: 58mm;
              background-color: #ffffff;
              border: 2px solid #064e3b;
              border-radius: 10px;
              box-sizing: border-box;
              overflow: hidden;
              box-shadow: 0 2px 4px rgb(0 0 0 / 0.05);
              margin: 0 auto;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .card-inner {
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              height: 100%;
            }
            .card-header {
              background-color: #022c22;
              border-bottom: 2px solid #064e3b;
              padding: 6px 10px;
              display: flex;
              align-items: center;
              gap: 8px;
              color: #ffffff;
            }
            .card-logo-container {
              width: 26px;
              height: 26px;
              background-color: #ffffff;
              border-radius: 50%;
              padding: 2px;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.1);
              flex-shrink: 0;
              overflow: hidden;
            }
            .card-logo-img {
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
            }
            .card-title-group {
              display: flex;
              flex-direction: column;
              text-align: left;
            }
            .card-meta {
              font-size: 8px;
              font-weight: 800;
              letter-spacing: 0.5px;
              color: #34d399;
              line-height: 1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              width: 210px;
            }
            .card-title {
              font-size: 10px;
              font-weight: bold;
              letter-spacing: 0.5px;
              margin-top: 2px;
              color: #ffffff;
              line-height: 1;
            }
            .card-body {
              padding: 8px 12px;
              display: flex;
              gap: 12px;
              flex: 1;
              align-items: center;
              background-color: #fafbfb;
            }
            .photo-frame {
              width: 50px;
              height: 65px;
              border: 1.5px dashed #cbd5e1;
              border-radius: 5px;
              background-color: #f8fafc;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              font-size: 6px;
              font-weight: 800;
              color: #94a3b8;
              flex-shrink: 0;
            }
            .info-group {
              flex: 1;
              display: flex;
              flex-direction: column;
              gap: 3px;
              min-width: 0;
              text-align: left;
            }
            .info-row {
              display: flex;
              flex-direction: column;
            }
            .info-row-flex {
              display: flex;
              gap: 8px;
            }
            .info-lbl {
              font-size: 6px;
              font-weight: 800;
              color: #94a3b8;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              line-height: 1;
            }
            .info-val {
              font-size: 9px;
              font-weight: 700;
              color: #334155;
              margin-top: 1px;
              line-height: 1.1;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .font-bold {
              font-weight: bold;
            }
            .font-mono {
              font-family: inherit;
              letter-spacing: 0.5px;
            }
            .text-dark {
              color: #0f172a;
              font-size: 10px;
            }
            .card-footer {
              background-color: #f1f5f9;
              border-top: 1px solid #e2e8f0;
              padding: 4px 10px;
              font-size: 7px;
              font-weight: bold;
              color: #64748b;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            
            @media print {
              @page {
                size: A4 portrait;
                margin: 0;
              }
              body {
                background-color: #ffffff;
                padding: 0;
                margin: 0;
              }
              .no-print-bar {
                display: none;
              }
              .a4-page {
                border: none;
                border-radius: 0;
                box-shadow: none;
                margin: 0;
                padding: 10mm;
                page-break-after: always;
                break-after: page;
                width: 210mm;
                height: 297mm;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                justify-content: start;
                overflow: hidden;
              }
              .cards-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                width: 100%;
                height: 100%;
              }
              .card-box {
                box-shadow: none;
                page-break-inside: avoid;
                break-inside: avoid;
              }
            }
          </style>
        </head>
        <body>
          <div class="no-print-bar">
            <div>
              <h3 style="margin: 0; font-size: 15px; font-weight: bold; color: #0f172a;">Cetak Masal Kartu Peserta Asesmen (${filtered.length} Siswa)</h3>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #64748b;">
                Telah diatur <b>${cardsPerPage} kartu per halaman A4</b>. Cetak langsung atau simpan sebagai PDF di browser Anda.
              </p>
            </div>
            <button class="btn-print" onclick="window.print()">🖨️ Mulai Cetak PDF</button>
          </div>
          
          <div class="pages-container">
            ${pagesContent}
          </div>
          
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 600);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadWord = (filtered: Siswa[]) => {
    const sesLabel = (s: Siswa) => {
      if (stampSesi === "Semua") {
        return "Sesi 1";
      }
      return `Sesi ${stampSesi}`;
    };

    const logoUrl = getLogoUrl(resolvedMadrasahLogo);

    // Group cards into pages based on selected layout (4, 6, or 8 cards)
    const studentChunks = chunkArray(filtered, cardsPerPage);

    const docPagesHtml = studentChunks.map((chunk, pageIndex) => {
      // Chunk that chunk into rows of 2 columns
      const rows = chunkArray(chunk, 2);
      
      const rowsHtml = rows.map((rowPair) => {
        const firstCardHtml = rowPair[0] ? getWordCardHtml(rowPair[0]) : "";
        const secondCardHtml = rowPair[1] ? getWordCardHtml(rowPair[1]) : "";
        return `
          <tr>
            <td style="padding: 10px; width: 50%; vertical-align: top; align: center;">
              ${firstCardHtml}
            </td>
            <td style="padding: 10px; width: 50%; vertical-align: top; align: center;">
              ${secondCardHtml}
            </td>
          </tr>
        `;
      }).join("");

      return `
        <!-- PAGE START -->
        <div class="word-page" style="margin: 0 auto; text-align: center;">
          <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; max-width: 680px; margin: 0 auto; border-collapse: collapse;">
            ${rowsHtml}
          </table>
        </div>
        <!-- mso break page if not last -->
        ${pageIndex < studentChunks.length - 1 ? '<div style="page-break-after: always; clear: both; height: 1px; mso-break-type: section-break;"></div>' : ''}
      `;
    }).join("");

    function getWordCardHtml(s: Siswa) {
      const pwd = s.password || s.nisn;
      const sSesi = sesLabel(s);
      return `
        <table border="1" cellspacing="0" cellpadding="0" style="border-collapse: collapse; border: 2px solid #064e3b; width: 330px; font-family: 'Arial', sans-serif; background-color: #ffffff; margin: 0 auto; border-radius: 8px;">
          <tr style="background-color: #022c22;">
            <td colspan="2" style="padding: 8px 12px; border-bottom: 2px solid #064e3b; color: #ffffff;">
              <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="width: 25px; text-align: left; vertical-align: middle;">
                    <img src="${logoUrl}" width="20" height="20" style="border-radius: 10px; display: block;" />
                  </td>
                  <td style="text-align: left; vertical-align: middle; padding-left: 5px;">
                    <div style="font-weight: bold; font-size: 8px; text-transform: uppercase; color: #34d399; line-height: 1;">${resolvedMadrasahName.toUpperCase()}</div>
                    <div style="font-size: 8px; color: #ffffff; font-weight: bold; margin-top: 1px; line-height: 1;">KARTU PESERTA ASESMEN</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px; width: 75px; text-align: center; vertical-align: middle; background-color: #f8fafc; border: none;">
              <div style="border: 2px dashed #cbd5e1; width: 50px; height: 65px; line-height: 65px; font-size: 8px; color: #94a3b8; font-weight: bold; background-color: #f1f5f9; text-align: center; margin: 0 auto;">
                FOTO 2x3
              </div>
            </td>
            <td style="padding: 10px; vertical-align: middle; background-color: #fcfdfd; border: none; text-align: left;">
              <div style="font-size: 7px; color: #64748b; font-weight: bold;">NAMA PESERTA:</div>
              <div style="font-size: 9px; font-weight: bold; color: #1e293b; margin-bottom: 4px; border-bottom: 1px solid #f1f5f9; padding-bottom: 2px;">${s.nama}</div>
              
              <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; margin-bottom: 4px; border-collapse: collapse;">
                <tr>
                  <td style="width: 50%; text-align: left;">
                    <div style="font-size: 7px; color: #64748b; font-weight: bold;">NISN:</div>
                    <div style="font-size: 9px; font-weight: bold; color: #334155;">${s.nisn}</div>
                  </td>
                  <td style="width: 50%; text-align: left;">
                    <div style="font-size: 7px; color: #64748b; font-weight: bold;">KELAS / SESI:</div>
                    <div style="font-size: 9px; font-weight: bold; color: #064e3b;">Kelas ${s.kelas} / ${sSesi}</div>
                  </td>
                </tr>
              </table>
              
              <div style="border-top: 1px solid #e2e8f0; padding-top: 3px;">
                <div style="font-size: 7px; color: #64748b; font-weight: bold;">PASSWORD LOGIN:</div>
                <div style="font-size: 10px; font-weight: 900; color: #e11d48;">${pwd}</div>
              </div>
            </td>
          </tr>
          <tr style="background-color: #f1f5f9;">
            <td colspan="2" style="padding: 4px 10px; font-size: 7px; color: #64748b; border-top: 1px solid #cbd5e1;">
              <table border="0" cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="text-align: left; font-size: 7px;">Asesmen Mandiri Madrasah</td>
                  <td style="text-align: right; color: #064e3b; font-weight: bold; font-size: 7px;">VALID</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      `;
    }

    const fileContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Kartu Peserta Asesmen - ${resolvedMadrasahName}</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Arial, sans-serif; text-align: center; }
        </style>
      </head>
      <body style="padding: 20px;">
        <h2 style="text-align: center; color: #022c22; font-family: Arial, sans-serif; font-size: 16px;">KARTU PESERTA ASESMEN</h2>
        <p style="text-align: center; font-size: 11px; color: #64748b; font-family: Arial, sans-serif; margin-bottom: 20px;">
          ${resolvedMadrasahName} • LAYOUT TATA LETAK ${cardsPerPage} KARTU PER LEMBAR
        </p>
        <div style="text-align: center;">
          ${docPagesHtml}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + fileContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Kartu_Peserta_${filterKelas.replace(/\s+/g, '_')}_Layout_${cardsPerPage}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetForm = () => {
    setNamaUjian("");
    setMapel("Literasi");
    setTanggal(new Date().toISOString().split("T")[0]);
    setWaktuMulai("08:00");
    setWaktuSelesai("12:00");
    setDurasi(30);
    setKelas("3");
    setSesi(1);
    setErrorMsg("");
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaUjian.trim()) {
      setErrorMsg("Nama ujian tidak boleh kosong.");
      return;
    }
    onAddJadwal({
      namaUjian,
      mapel,
      tanggal,
      waktuMulai,
      waktuSelesai,
      durasi: Number(durasi),
      kelas,
      sesi,
    });
    setIsAdding(false);
    resetForm();
  };

  const handleStartEdit = (j: Jadwal) => {
    setEditingId(j.id);
    setNamaUjian(j.namaUjian);
    setMapel(j.mapel);
    setTanggal(j.tanggal);
    setWaktuMulai(j.waktuMulai);
    setWaktuSelesai(j.waktuSelesai);
    setDurasi(j.durasi);
    setKelas(j.kelas);
    setSesi(j.sesi || 1);
  };

  const handleSaveEdit = (id: string) => {
    if (!namaUjian.trim()) {
      setErrorMsg("Nama ujian tidak boleh kosong.");
      return;
    }
    onUpdateJadwal({
      id,
      namaUjian,
      mapel,
      tanggal,
      waktuMulai,
      waktuSelesai,
      durasi: Number(durasi),
      kelas,
      sesi,
    });
    setEditingId(null);
    resetForm();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-emerald-950 p-6 text-white border-b border-emerald-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span>📅</span> {scheduleMode === "ASESMEN" ? "Pengaturan Jadwal Asesmen" : scheduleMode === "REFLEKSI" ? "Jadwal Refleksi Guru" : "Jadwal Supervisi Guru"}
          </h3>
          <p className="text-xs text-emerald-300 mt-1">
            {scheduleMode === "ASESMEN" 
              ? "Kelola sesi diagnostik awal semester, tengah semester, atau asesmen mandiri MI."
              : scheduleMode === "REFLEKSI"
                ? "Buat dan kelola jadwal refleksi untuk dewan guru pengajar agar mendapatkan notifikasi aktif."
                : "Buat jadwal supervisi pengajaran / kelas untuk dipantau secara langsung oleh Kepala Madrasah/Supervisor."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {scheduleMode === "ASESMEN" && (
            <>
              <button
                id="btn-cetak-kartu-toggle"
                type="button"
                onClick={() => {
                  setShowCardGenerator(!showCardGenerator);
                  setIsAdding(false);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider select-none cursor-pointer transition-all shadow-md ${
                  showCardGenerator 
                    ? "bg-amber-655 hover:bg-amber-600 bg-amber-600 text-white" 
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                }`}
              >
                <CreditCard className="w-4 h-4 text-amber-400" />
                {showCardGenerator ? "Tutup Cetak Kartu" : "Cetak Kartu Peserta"}
              </button>
              {!isAdding && !editingId && (
                <button
                  id="btn-tambah-jadwal"
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsAdding(true);
                    setShowCardGenerator(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-xs font-bold uppercase tracking-wider select-none cursor-pointer text-white transition-all shadow-md"
                >
                  <Plus className="w-4 h-4" /> Tambah Jadwal
                </button>
              )}
            </>
          )}

          {scheduleMode === "REFLEKSI" && (
            <>
              {!isAddingRefleksi && !editingRefleksiId && (
                <button
                  id="btn-tambah-refleksi"
                  type="button"
                  onClick={() => {
                    setIsAddingRefleksi(true);
                    setErrorMsg("");
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-650 hover:bg-teal-600 bg-teal-600 rounded-lg text-xs font-bold uppercase tracking-wider select-none cursor-pointer text-white transition-all shadow-md"
                >
                  <Plus className="w-4 h-4" /> Tambah Agenda Refleksi
                </button>
              )}
            </>
          )}

          {scheduleMode === "SUPERVISI" && (
            <>
              {!isAddingSupervisi && !editingSupervisiId && (
                <button
                  id="btn-tambah-supervisi"
                  type="button"
                  onClick={() => {
                    setIsAddingSupervisi(true);
                    setSupervisiGuruId(guruList[0]?.id || "");
                    setSupervisiTanggal(new Date().toISOString().split("T")[0]);
                    setSupervisiMulai("08:00");
                    setSupervisiSelesai("09:30");
                    setSupervisiSupervisor("Khoirul Anam, S.Pd.I.");
                    setSupervisiKelas("Kelas 3");
                    setSupervisiMapel("Integrasi DPL & Panca Cinta");
                    setErrorMsg("");
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-650 hover:bg-teal-600 bg-teal-600 rounded-lg text-xs font-bold uppercase tracking-wider select-none cursor-pointer text-white transition-all shadow-md"
                >
                  <Plus className="w-4 h-4" /> Tambah Jadwal Supervisi
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Dual Mode Switcher Tab Bar */}
        <div className="flex border-b border-slate-200 mb-6 gap-6">
          <button
            type="button"
            onClick={() => {
              setScheduleMode("ASESMEN");
              setErrorMsg("");
            }}
            className={`pb-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
              scheduleMode === "ASESMEN"
                ? "border-emerald-600 text-emerald-950 font-black animate-pulse"
                : "border-transparent text-slate-400 hover:text-slate-600 font-medium"
            }`}
          >
            <span>🎒</span> Jadwal Asesmen Siswa
          </button>
          <button
            type="button"
            onClick={() => {
              setScheduleMode("REFLEKSI");
              setErrorMsg("");
              setIsAddingRefleksi(false);
            }}
            className={`pb-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
              scheduleMode === "REFLEKSI"
                ? "border-emerald-600 text-emerald-950 font-black"
                : "border-transparent text-slate-400 hover:text-slate-600 font-medium"
            }`}
          >
            <span>🧘</span> Jadwal Refleksi Guru
          </button>
          <button
            type="button"
            onClick={() => {
              setScheduleMode("SUPERVISI");
              setErrorMsg("");
              setIsAddingSupervisi(false);
            }}
            className={`pb-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer border-b-2 flex items-center gap-2 ${
              scheduleMode === "SUPERVISI"
                ? "border-emerald-600 text-emerald-950 font-black"
                : "border-transparent text-slate-400 hover:text-slate-600 font-medium"
            }`}
          >
            <span>🕵️‍♂️</span> Jadwal Supervisi Guru
          </button>
        </div>

        {scheduleMode === "ASESMEN" ? (
          <>
            {/* Error notification */}
        {errorMsg && (
          <div className="p-4 mb-4 bg-rose-50 rounded-xl border border-rose-100 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <p className="font-semibold">{errorMsg}</p>
          </div>
        )}

        {/* Card Generator Section */}
        {showCardGenerator && (
          <div className="mb-6 p-5 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 rounded-xl border border-emerald-100/90 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-emerald-100/80">
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                  <span className="animate-bounce">🪪</span> Penjana & Cetak Kartu Peserta Ujian
                </h4>
                <p className="text-[11px] text-emerald-700 font-medium">Bentuk pratinjau kartu untuk didownload atau diprint langsung berstandar ID Card.</p>
              </div>
              <span className="text-xs bg-emerald-100 font-extrabold text-emerald-800 px-3 py-1 rounded-full border border-emerald-250 select-none">
                {filteredStudents.length} Peserta Terpilih
              </span>
            </div>

            {siswaList.length === 0 ? (
              <div className="py-6 text-center text-slate-500 italic text-xs">
                Belum ada data siswa terdaftar. Silakan tambahkan data siswa di menu "Siswa" terlebih dahulu.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Controls */}
                <div className="lg:col-span-5 space-y-4">
                  <h5 className="text-xs font-bold text-slate-650 uppercase tracking-widest pb-1 border-b border-slate-100/80">1. Atur Filter & Informasi Kartu</h5>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Filter Kelas Sasaran</label>
                    <select
                      value={filterKelas}
                      onChange={(e) => setFilterKelas(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-600 text-slate-705 font-semibold cursor-pointer"
                    >
                      <option value="Semua">Semua Kelas</option>
                      <option value="Kelas 1">Kelas 1</option>
                      <option value="Kelas 2">Kelas 2</option>
                      <option value="Kelas 3">Kelas 3</option>
                      <option value="Kelas 4">Kelas 4</option>
                      <option value="Kelas 5">Kelas 5</option>
                      <option value="Kelas 6">Kelas 6</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Sesi Ujian di Kartu</label>
                      <select
                        value={stampSesi}
                        onChange={(e) => setStampSesi(e.target.value === "Semua" ? "Semua" : Number(e.target.value))}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-600 text-slate-705 font-semibold cursor-pointer"
                      >
                        <option value="Semua">Semua Sesi</option>
                        <option value={1}>Sesi 1 (Pagi)</option>
                        <option value={2}>Sesi 2 (Siang)</option>
                        <option value={3}>Sesi 3 (Sore)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">Tata Letak (Kartu / Lembar)</label>
                      <select
                        value={cardsPerPage}
                        onChange={(e) => setCardsPerPage(Number(e.target.value))}
                        className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-emerald-600 text-slate-705 font-semibold cursor-pointer"
                      >
                        <option value={4}>4 Kartu per Halaman A4</option>
                        <option value={6}>6 Kartu per Halaman A4</option>
                        <option value={8}>8 Kartu per Halaman A4</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                    <div className="text-[10px] font-black text-slate-500 uppercase">Profil Madrasah Terintegrasi</div>
                    <div className="text-xs font-semibold text-slate-700 truncate">{resolvedMadrasahName}</div>
                    <div className="text-[10px] text-slate-500">
                      Nama Madrasah & Logo akan otomatis diambil dari menu <b>Profil Madrasah</b> di pojok kanan atas aplikasi.
                    </div>
                  </div>

                  {/* PDF/WORD Download Action Buttons combo */}
                  <div className="pt-3 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (filteredStudents.length === 0) {
                          alert("Tidak ada siswa terpilih untuk dicetak.");
                          return;
                        }
                        handlePrintPDF(filteredStudents);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl select-none cursor-pointer transition-all shadow-md active:scale-[0.98]"
                    >
                      <Printer className="w-4 h-4" /> Cetak Kartu Peserta (PDF / Print)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (filteredStudents.length === 0) {
                          alert("Tidak ada siswa terpilih untuk didownload.");
                          return;
                        }
                        handleDownloadWord(filteredStudents);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-650 hover:bg-sky-600 bg-sky-600 text-white font-bold text-xs rounded-xl select-none cursor-pointer transition-all shadow-md border border-sky-500/10 active:scale-[0.98]"
                    >
                      <Download className="w-4 h-4" /> Unduh Dokumen Word (.doc asli)
                    </button>
                  </div>
                </div>

                {/* Live Card Preview */}
                <div className="lg:col-span-7 flex flex-col justify-between items-center bg-slate-100/50 rounded-2xl p-4 border border-slate-200/80">
                  <div className="w-full self-start mb-2">
                    <h5 className="text-xs font-bold text-slate-600 uppercase tracking-widest pb-1 border-b border-slate-100">2. Pratinjau Desain Kartu (ID Card Standar)</h5>
                  </div>
                  
                  {filteredStudents.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 italic text-xs">
                      Tidak ada data siswa yang cocok dengan filter kelas.
                    </div>
                  ) : (
                    <div className="space-y-4 my-auto py-4 flex flex-col items-center">
                      {/* Stylized ID Card Container */}
                      <div className="w-[340px] h-[215px] border-2 border-emerald-800 rounded-2xl overflow-hidden bg-white flex flex-col justify-between shadow-2xl relative select-none">
                        <div className="absolute right-3 bottom-8 text-[70px] font-bold text-slate-100 font-serif opacity-20 select-none pointer-events-none">
                          🕌
                        </div>

                        {/* Card Header banner with deep green */}
                        <div className="bg-emerald-950 p-2.5 px-3 text-white flex items-center gap-2 border-b-2 border-emerald-800 relative z-10">
                          <div className="w-7 h-7 rounded-full bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                            <img 
                              src={getLogoUrl(resolvedMadrasahLogo)} 
                              alt="Logo" 
                              className="max-w-full max-h-full object-contain"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <h6 className="text-[9px] font-black uppercase tracking-wider leading-none text-emerald-400 truncate">
                              {resolvedMadrasahName.toUpperCase()}
                            </h6>
                            <p className="text-[8px] font-extrabold text-white tracking-wider uppercase mt-1 leading-none">
                              KARTU PESERTA ASESMEN
                            </p>
                          </div>
                        </div>

                        {/* Card Body content */}
                        <div className="p-3.5 flex gap-3 flex-1 items-center relative z-10 bg-gradient-to-r from-white to-slate-50/20">
                          {/* Left Photo box placeholder */}
                          <div className="w-14 h-18 border border-dashed border-slate-300 rounded-lg bg-slate-50 flex flex-col items-center justify-center text-slate-400 shrink-0">
                            <span className="text-[6px] font-black tracking-widest uppercase leading-none">FOTO</span>
                            <span className="text-[7px] font-extrabold mt-1">2 x 3</span>
                          </div>

                          {/* Right student properties */}
                          <div className="flex-1 text-left min-w-0 space-y-1">
                            <div>
                              <span className="text-[6px] font-black text-slate-400 tracking-widest block leading-none">NAMA LENGKAP PESERTA</span>
                              <span className="text-[11px] font-extrabold text-slate-800 block truncate mt-0.5 leading-tight">
                                {filteredStudents[0].nama}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[6px] font-black text-slate-400 tracking-widest block leading-none">NISN / USERNAME</span>
                                <span className="text-[10px] font-mono font-bold text-slate-700 block mt-0.5">
                                  {filteredStudents[0].nisn}
                                </span>
                              </div>
                              <div>
                                <span className="text-[6px] font-black text-slate-400 tracking-widest block leading-none">KELAS / SESI</span>
                                <span className="text-[10px] font-bold text-emerald-800 block mt-0.5">
                                  {filteredStudents[0].kelas} / Sesi {stampSesi === "Semua" ? "1" : stampSesi}
                                </span>
                              </div>
                            </div>

                            <div className="pt-1 border-t border-slate-100">
                              <span className="text-[6px] font-black text-slate-400 tracking-widest block leading-none">PASSWORD LOGIN</span>
                              <span className="text-[11px] font-mono font-black text-rose-600 block mt-0.5 tracking-wider">
                                {filteredStudents[0].password || filteredStudents[0].nisn}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Footer card brand bar */}
                        <div className="bg-slate-100 border-t border-slate-200/60 px-3 py-1.5 flex justify-between items-center text-[7px] font-extrabold text-slate-500 relative z-10 tracking-wide uppercase">
                          <span>Asesmen Mandiri Madrasah</span>
                          <span className="text-emerald-700 font-extrabold tracking-wider">VALID / AKTIF</span>
                        </div>
                      </div>

                      {/* Display small hint about pagination / list */}
                      <p className="text-[9px] text-slate-400 text-center font-bold italic mt-2">
                        Menampilkan siswa ke-1 dari {filteredStudents.length} siswa yang sesuai filter.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add Class / Target Scheduler Form */}
        {isAdding && (
          <form onSubmit={handleCreate} className="mb-6 p-5 bg-emerald-50/50 rounded-xl border border-emerald-100/80 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
              Buat Sesi Jadwal Baru
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">NAMA ASESMEN / UJIAN</label>
                <input
                  type="text"
                  placeholder="Contoh: Diagnostik Komprehensif Semester Ganjil"
                  value={namaUjian}
                  onChange={(e) => setNamaUjian(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">MATA PELAJARAN (ASPEK)</label>
                <select
                  value={mapel}
                  onChange={(e) => setMapel(e.target.value as MapelType)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="Literasi">Literasi (Membaca & Pemaknaan)</option>
                  <option value="Numerasi">Numerasi (Logika Hitung & Kuantitatif)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">TANGGAL PELAKSANAAN</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">WAKTU MULAI</label>
                  <input
                    type="text"
                    placeholder="08:00"
                    value={waktuMulai}
                    onChange={(e) => setWaktuMulai(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">WAKTU SELESAI</label>
                  <input
                    type="text"
                    placeholder="12:00"
                    value={waktuSelesai}
                    onChange={(e) => setWaktuSelesai(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">DURASI (MENIT)</label>
                  <input
                    type="number"
                    value={durasi}
                    onChange={(e) => setDurasi(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">KELAS SASARAN (MI JENJANG)</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="1">Kelas 1 MI</option>
                    <option value="2">Kelas 2 MI</option>
                    <option value="3">Kelas 3 MI</option>
                    <option value="4">Kelas 4 MI</option>
                    <option value="5">Kelas 5 MI</option>
                    <option value="6">Kelas 6 MI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">SESI UJIAN (MAKS. 3 SESI SEHARI)</label>
                  <select
                    value={sesi}
                    onChange={(e) => setSesi(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value={1}>Sesi 1 (Utama - Pagi)</option>
                    <option value={2}>Sesi 2 (Siang)</option>
                    <option value={3}>Sesi 3 (Sore)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  resetForm();
                }}
                className="px-4 py-2 bg-slate-100 border border-slate-300 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold select-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-750 text-white rounded-lg text-xs font-bold"
              >
                Simpan Jadwal Ujian
              </button>
            </div>
          </form>
        )}

        {/* Editing Inline Schedule and Form */}
        {editingId && (
          <div className="mb-6 p-5 bg-amber-50/50 rounded-xl border border-amber-200 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Edit Batasan Sesi Jadwal
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">NAMA ASESMEN</label>
                <input
                  id="edit-nama-ujian"
                  type="text"
                  value={namaUjian}
                  onChange={(e) => setNamaUjian(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">ASPEK</label>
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
                <label className="block text-xs font-bold text-slate-500 mb-1">TANGGAL</label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">MULAI</label>
                  <input
                    type="text"
                    value={waktuMulai}
                    onChange={(e) => setWaktuMulai(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">SELESAI</label>
                  <input
                    type="text"
                    value={waktuSelesai}
                    onChange={(e) => setWaktuSelesai(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">DURASI</label>
                  <input
                    type="number"
                    value={durasi}
                    onChange={(e) => setDurasi(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg text-center"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">KELAS TARGET</label>
                  <select
                    value={kelas}
                    onChange={(e) => setKelas(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-amber-600"
                  >
                    <option value="1">Kelas 1 MI</option>
                    <option value="2">Kelas 2 MI</option>
                    <option value="3">Kelas 3 MI</option>
                    <option value="4">Kelas 4 MI</option>
                    <option value="5">Kelas 5 MI</option>
                    <option value="6">Kelas 6 MI</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">SESI UJIAN (MAKS. 3 SESI SEHARI)</label>
                  <select
                    value={sesi}
                    onChange={(e) => setSesi(Number(e.target.value))}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-amber-600"
                  >
                    <option value={1}>Sesi 1 (Utama - Pagi)</option>
                    <option value={2}>Sesi 2 (Siang)</option>
                    <option value={3}>Sesi 3 (Sore)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-705 border border-slate-320 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleSaveEdit(editingId)}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold"
              >
                Simpan Perubahan
              </button>
            </div>
          </div>
        )}

        {/* Schedule Grid */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Nama Ujian</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Aspek Mapel</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Target MI</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Sesi</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Pelaksanaan</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Waktu & Durasi</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {jadwalList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                    Belum ada jadwal asesmen aktif terdaftar.
                  </td>
                </tr>
              ) : (
                jadwalList.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800">{j.namaUjian}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 text-[10px] font-bold uppercase rounded-full ${
                          j.mapel === "Literasi"
                            ? "bg-teal-50 text-teal-700 border border-teal-100"
                            : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                        }`}
                      >
                        {j.mapel}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-semibold text-slate-600">Kelas {j.kelas} MI</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                        j.sesi === 1 
                          ? "bg-emerald-50 text-emerald-800 border-emerald-100" 
                          : j.sesi === 2 
                            ? "bg-amber-50 text-amber-800 border-amber-100" 
                            : "bg-purple-50 text-purple-800 border-purple-100"
                      }`}>
                        Sesi {j.sesi || 1}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {j.tanggal}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1 font-semibold text-slate-805">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {j.waktuMulai} - {j.waktuSelesai}
                        </div>
                        <span className="text-[10px] text-slate-405 font-medium">{j.durasi} Menit pengerjaan</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {deleteConfirmId === j.id ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-rose-600 font-extrabold animate-pulse">Yakin hapus?</span>
                            <button
                              onClick={() => {
                                onDeleteJadwal(j.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md font-extrabold text-[10px] cursor-pointer transition-all active:scale-95"
                            >
                              Ya
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 bg-slate-200 hover:bg-slate-350 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md font-bold text-[10px] cursor-pointer transition-all"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                handleStartEdit(j);
                                setDeleteConfirmId(null);
                              }}
                              className="p-1 px-2 text-slate-500 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 rounded-md transition-all flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(j.id)}
                              className="p-1 px-2 text-slate-500 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 rounded-md transition-all flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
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
          </>
        ) : scheduleMode === "REFLEKSI" ? (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Create Reflection Agenda Form */}
            {isAddingRefleksi && (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  let finalAgenda = refleksiAgenda;
                  if (refleksiAgenda === "CUSTOM_MANUAL") {
                    finalAgenda = customAgendaText.trim();
                  }

                  if (!finalAgenda.trim()) {
                    setErrorMsg("Nama agenda refleksi tidak boleh kosong.");
                    return;
                  }

                  // Find matched instrument if any to save instrumentId & type
                  const matchedInst = instrumentList.find(i => i.judul === finalAgenda);

                  onAddJadwalRefleksi({
                    namaAgenda: finalAgenda,
                    guruId: refleksiGuruId,
                    tanggal: refleksiTanggal,
                    waktuMulai: refleksiMulai,
                    waktuSelesai: refleksiSelesai,
                    topik: refleksiTopik.trim() || (matchedInst ? matchedInst.deskripsi : `Refleksi menggunakan instrumen: ${finalAgenda}`),
                    status: "Belum Mulai",
                    instrumentId: matchedInst?.id,
                    instrumentType: matchedInst?.type
                  });
                  setIsAddingRefleksi(false);
                  setRefleksiAgenda("");
                  setCustomAgendaText("");
                  setRefleksiTopik("");
                }} 
                className="p-5 bg-teal-50/40 rounded-xl border border-teal-100/95 space-y-4 shadow-sm animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center pb-2 border-b border-teal-100/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-teal-950 flex items-center gap-1.5">
                    <span>🧘</span> Formulir Agenda Refleksi Baru
                  </h4>
                  <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-full select-none animate-pulse">
                    Otomasi Notifikasi Guru
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Nama Agenda Refleksi Guru (Pilih dari Instrumen Penilaian yang di-input Admin)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <select
                          required
                          value={refleksiAgenda}
                          onChange={(e) => {
                            setRefleksiAgenda(e.target.value);
                            const matched = instrumentList.find(i => i.judul === e.target.value);
                            if (matched) {
                              setRefleksiTopik(matched.deskripsi);
                            } else if (e.target.value === "CUSTOM_MANUAL") {
                              setRefleksiTopik("");
                            }
                          }}
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 font-semibold cursor-pointer"
                        >
                          <option value="">-- Pilih Judul Penilaian dari Menu Instrumen --</option>
                          {instrumentList.map((inst) => (
                            <option key={inst.id} value={inst.judul}>
                              {inst.judul} ({inst.type === "LIKERT" ? "Skala Likert (1-5)" : inst.type === "RATING" ? "Skala Rating (1-4)" : "Isian Esai"} - {inst.items.length} butir)
                            </option>
                          ))}
                          <option value="CUSTOM_MANUAL">-- Tulis Agenda Penilaian Kustom / Manual --</option>
                        </select>
                      </div>

                      {(refleksiAgenda === "CUSTOM_MANUAL" || (refleksiAgenda && !instrumentList.some(i => i.judul === refleksiAgenda))) && (
                        <div>
                          <input
                            type="text"
                            placeholder="Ketik nama agenda/penilaian kustom di sini..."
                            value={customAgendaText}
                            onChange={(e) => setCustomAgendaText(e.target.value)}
                            className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 font-semibold"
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Guru Sasaran (Notifikasi Tujuan)
                    </label>
                    <select
                      value={refleksiGuruId}
                      onChange={(e) => setRefleksiGuruId(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 cursor-pointer text-slate-705 font-semibold"
                    >
                      <option value="Semua Guru">Semua Guru Pengajar (Madrasah General)</option>
                      {guruList.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nama} ({g.mapelInduk})
                        </option>
                      ))}
                    </select>
                    {refleksiGuruId === "Semua Guru" && (
                      <em className="block text-[10px] text-teal-700 font-extrabold mt-1.5 leading-tight bg-teal-500/10 p-2 rounded-lg border border-teal-500/20">
                        ✨ Sistem akan secara otomatis menduplikasi & membuat jadwal mandiri terpisah untuk semua guru terdaftar ({guruList.length} guru).
                      </em>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Tanggal Pelaksanaan
                    </label>
                    <input
                      type="date"
                      value={refleksiTanggal}
                      onChange={(e) => setRefleksiTanggal(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Waktu Mulai
                    </label>
                    <input
                      type="text"
                      placeholder="13:00"
                      value={refleksiMulai}
                      onChange={(e) => setRefleksiMulai(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-center focus:outline-none focus:border-teal-600 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Waktu Selesai
                    </label>
                    <input
                      type="text"
                      placeholder="15:00"
                      value={refleksiSelesai}
                      onChange={(e) => setRefleksiSelesai(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-center focus:outline-none focus:border-teal-600 font-semibold"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Topik Refleksi / Instruksi Pertanyaan Pemicu
                    </label>
                    <textarea
                      placeholder="Tuliskan topik kajian atau pertanyaan yang memicu proses refleksi pembelajaran..."
                      value={refleksiTopik}
                      onChange={(e) => setRefleksiTopik(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-600 h-20 font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingRefleksi(false);
                      setRefleksiAgenda("");
                      setRefleksiTopik("");
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-black cursor-pointer shadow-md"
                  >
                    🚀 Posting Jadwal Refleksi
                  </button>
                </div>
              </form>
            )}

            {/* Edit Reflection Agenda Form */}
            {editingRefleksiId && (
              <form 
                onSubmit={handleSaveEditRefleksi} 
                className="p-5 bg-amber-50/40 rounded-xl border border-amber-100/95 space-y-4 shadow-sm animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center pb-2 border-b border-amber-100/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                    <span>✏️</span> Edit Agenda Refleksi Guru
                  </h4>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full select-none">
                    Mode Pengeditan Jadwal
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2 space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Nama Agenda Refleksi Guru (Pilih dari Instrumen atau Kustom)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <select
                          required
                          value={editRefleksiAgenda}
                          onChange={(e) => {
                            setEditRefleksiAgenda(e.target.value);
                            const matched = instrumentList.find(i => i.judul === e.target.value);
                            if (matched) {
                              setEditRefleksiTopik(matched.deskripsi);
                            } else if (e.target.value === "CUSTOM_MANUAL") {
                              setEditRefleksiTopik("");
                            }
                          }}
                          className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-600 font-semibold cursor-pointer"
                        >
                          <option value="">-- Pilih Judul Penilaian dari Menu Instrumen --</option>
                          {instrumentList.map((inst) => (
                            <option key={inst.id} value={inst.judul}>
                              {inst.judul} ({inst.type === "LIKERT" ? "Skala Likert (1-5)" : inst.type === "RATING" ? "Skala Rating (1-4)" : "Isian Esai"} - {inst.items.length} butir)
                            </option>
                          ))}
                          <option value="CUSTOM_MANUAL">-- Tulis Agenda Penilaian Kustom / Manual --</option>
                        </select>
                      </div>

                      {(editRefleksiAgenda === "CUSTOM_MANUAL" || (editRefleksiAgenda && !instrumentList.some(i => i.judul === editRefleksiAgenda))) && (
                        <div>
                          <input
                            type="text"
                            placeholder="Ketik nama agenda/penilaian kustom di sini..."
                            value={editCustomAgendaText}
                            onChange={(e) => setEditCustomAgendaText(e.target.value)}
                            className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-600 font-semibold"
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Guru Sasaran (Notifikasi Tujuan)
                    </label>
                    <select
                      value={editRefleksiGuruId}
                      onChange={(e) => setEditRefleksiGuruId(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-600 cursor-pointer text-slate-705 font-semibold"
                    >
                      <option value="Semua Guru">Semua Guru Pengajar (Madrasah General)</option>
                      {guruList.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nama} ({g.mapelInduk})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Tanggal Pelaksanaan
                    </label>
                    <input
                      type="date"
                      value={editRefleksiTanggal}
                      onChange={(e) => setEditRefleksiTanggal(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-600 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Waktu Mulai
                    </label>
                    <input
                      type="text"
                      placeholder="13:00"
                      value={editRefleksiMulai}
                      onChange={(e) => setEditRefleksiMulai(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-center focus:outline-none focus:border-amber-600 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Waktu Selesai
                    </label>
                    <input
                      type="text"
                      placeholder="15:00"
                      value={editRefleksiSelesai}
                      onChange={(e) => setEditRefleksiSelesai(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg text-center focus:outline-none focus:border-amber-600 font-semibold"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
                      Topik Refleksi / Instruksi Pertanyaan Pemicu
                    </label>
                    <textarea
                      placeholder="Tuliskan topik kajian atau pertanyaan yang memicu proses refleksi pembelajaran..."
                      value={editRefleksiTopik}
                      onChange={(e) => setEditRefleksiTopik(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-600 h-20 font-medium"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRefleksiId(null);
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-705 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-black cursor-pointer shadow-md"
                  >
                    💾 Simpan Perubahan
                  </button>
                </div>
              </form>
            )}

            {/* List Table of Scheduled Reflections */}
            <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Nama Agenda Refleksi</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Tipe Respons</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Guru Sasaran</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Jadwal Pelaksanaan</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {jadwalRefleksiList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400 italic">
                        Belum ada jadwal agenda refleksi guru terdaftar.
                      </td>
                    </tr>
                  ) : (
                    jadwalRefleksiList.map((ref) => {
                      const matchedGuru = guruList.find((g) => g.id === ref.guruId);
                      const targetGuruName = ref.guruId === "Semua Guru" 
                        ? "Semua Guru Pengajar" 
                        : (matchedGuru ? matchedGuru.nama : "Guru Pengajar");
                      
                      const resolvedType = ref.instrumentType || instrumentList.find(i => i.judul === ref.namaAgenda || i.id === ref.instrumentId)?.type || "ESAI";

                      return (
                        <tr key={ref.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-4 font-bold text-teal-900">
                            <div className="flex flex-col gap-1">
                              <span className="font-extrabold text-[12px] text-slate-900 leading-tight">{ref.namaAgenda}</span>
                              <div className="flex items-center gap-1.5 mt-1">
                                <span className={`inline-block text-[9px] font-black px-2.5 py-0.5 rounded-full border ${
                                  ref.status === "Selesai" 
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                                    : "bg-amber-50 text-amber-700 border-amber-100 animate-pulse"
                                }`}>
                                  {ref.status === "Selesai" ? "✓ Sudah Direfleksi" : "● Menunggu Refleksi"}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-600 max-w-xs">
                            <div>
                              {resolvedType === "LIKERT" ? (
                                <span className="inline-block px-2.5 py-0.5 bg-blue-50 border border-blue-200 text-blue-800 text-[9px] font-extrabold rounded-md uppercase tracking-wider shadow-xs animate-in fade-in">
                                  📊 Skala Likert (1-5)
                                </span>
                              ) : resolvedType === "RATING" ? (
                                <span className="inline-block px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-extrabold rounded-md uppercase tracking-wider shadow-xs animate-in fade-in">
                                  ⭐ Skala Rating (1-4)
                                </span>
                              ) : (
                                <span className="inline-block px-2.5 py-0.5 bg-purple-50 border border-purple-200 text-purple-800 text-[9px] font-extrabold rounded-md uppercase tracking-wider shadow-xs animate-in fade-in">
                                  📝 Uraian Esai
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-bold text-slate-700 block">{targetGuruName}</span>
                            {ref.guruId !== "Semua Guru" && matchedGuru && (
                              <span className="text-[10px] text-slate-450 font-medium bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded mt-0.5 inline-block">{matchedGuru.mapelInduk}</span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-slate-600">
                            <div className="flex flex-col gap-1.5">
                              <div className="flex items-center gap-1 font-bold text-slate-800">
                                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                {ref.tanggal}
                              </div>
                              <div className="flex items-center gap-1 text-[10px] text-slate-450 font-semibold font-mono">
                                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                {ref.waktuMulai} - {ref.waktuSelesai}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right col-span-1">
                            {deleteRefleksiConfirmId === ref.id ? (
                              <div className="flex items-center justify-end gap-1.55">
                                <span className="text-[10px] text-rose-600 font-black animate-pulse">Yakin hapus?</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteJadwalRefleksi(ref.id);
                                    setDeleteRefleksiConfirmId(null);
                                  }}
                                  className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-extrabold text-[10px] cursor-pointer"
                                >
                                  Ya
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteRefleksiConfirmId(null)}
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-250 text-slate-705 rounded border border-slate-200 font-semibold text-[10px] cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleStartEditRefleksi(ref);
                                    setDeleteRefleksiConfirmId(null);
                                  }}
                                  className="p-1 px-2 text-slate-500 hover:text-amber-705 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 rounded-md transition-all flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteRefleksiConfirmId(ref.id)}
                                  className="p-1 px-2 text-slate-500 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded-md transition-all flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" /> Hapus
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Create Supervision Agenda Form */}
            {isAddingSupervisi && (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!supervisiGuruId) {
                    setErrorMsg("Guru sasaran supervisi harus dipilih.");
                    return;
                  }

                  onAddJadwalSupervisi({
                    guruId: supervisiGuruId,
                    tanggal: supervisiTanggal,
                    waktuMulai: supervisiMulai,
                    waktuSelesai: supervisiSelesai,
                    supervisor: supervisiSupervisor.trim() || "Kepala Madrasah",
                    kelas: supervisiKelas.trim() || "Kelas 3",
                    mapel: supervisiMapel.trim() || "Integrasi DPL & Panca Cinta",
                    status: "Belum Mulai"
                  });
                  setIsAddingSupervisi(false);
                  setSupervisiGuruId("");
                }} 
                className="p-5 bg-teal-50/40 rounded-xl border border-teal-100/95 space-y-4 shadow-sm animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center pb-2 border-b border-teal-100/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-teal-950 flex items-center gap-1.5">
                    <span>🕵️‍♂️</span> Formulir Jadwal Supervisi Baru
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingSupervisi(false)}
                    className="p-1 px-2.5 rounded hover:bg-slate-200 text-slate-500 font-bold text-[10px] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Destination Teacher */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Guru Sasaran Supervisi</label>
                    <select
                      required
                      value={supervisiGuruId}
                      onChange={(e) => setSupervisiGuruId(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    >
                      <option value="" disabled>-- Pilih Guru --</option>
                      {guruList.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nama} ({g.mapelInduk})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Supervisor */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Supervisor / Pemantau</label>
                    <input
                      type="text"
                      required
                      value={supervisiSupervisor}
                      onChange={(e) => setSupervisiSupervisor(e.target.value)}
                      placeholder="e.g. Khoirul Anam, S.Pd.I."
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  {/* Tanggal */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Tanggal Kegiatan</label>
                    <input
                      type="date"
                      required
                      value={supervisiTanggal}
                      onChange={(e) => setSupervisiTanggal(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  {/* Time controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Mulai</label>
                      <input
                        type="time"
                        required
                        value={supervisiMulai}
                        onChange={(e) => setSupervisiMulai(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Selesai</label>
                      <input
                        type="time"
                        required
                        value={supervisiSelesai}
                        onChange={(e) => setSupervisiSelesai(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  {/* Kelas */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Kelas Sasaran</label>
                    <input
                      type="text"
                      required
                      value={supervisiKelas}
                      onChange={(e) => setSupervisiKelas(e.target.value)}
                      placeholder="e.g. Kelas 3"
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  {/* Mapel / Instrumen */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-350 text-slate-450 mb-1">Fokus Pelajaran (Integrasi)</label>
                    <input
                      type="text"
                      required
                      value={supervisiMapel}
                      onChange={(e) => setSupervisiMapel(e.target.value)}
                      placeholder="e.g. Integrasi DPL & Panca Cinta"
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 text-xs pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingSupervisi(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-black rounded-lg transition-all shadow-md cursor-pointer"
                  >
                    Simpan Jadwal Supervisi
                  </button>
                </div>
              </form>
            )}

            {/* Edit Supervision Agenda Form */}
            {editingSupervisiId && (
              <form 
                onSubmit={handleSaveEditSupervisi} 
                className="p-5 bg-amber-50/50 rounded-xl border border-amber-100/90 space-y-4 shadow-sm animate-in zoom-in-95 duration-200"
              >
                <div className="flex justify-between items-center pb-2 border-b border-amber-100/60">
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                    <span>✏️</span> Edit Jadwal Supervisi Guru
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingSupervisiId(null)}
                    className="p-1 px-2.5 rounded hover:bg-slate-200 text-slate-500 font-bold text-[10px] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Destination Teacher */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Guru Sasaran Supervisi</label>
                    <select
                      required
                      value={editSupervisiGuruId}
                      onChange={(e) => setEditSupervisiGuruId(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    >
                      <option value="" disabled>-- Pilih Guru --</option>
                      {guruList.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nama} ({g.mapelInduk})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Supervisor */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Supervisor / Pemantau</label>
                    <input
                      type="text"
                      required
                      value={editSupervisiSupervisor}
                      onChange={(e) => setEditSupervisiSupervisor(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  {/* Tanggal */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Tanggal Kegiatan</label>
                    <input
                      type="date"
                      required
                      value={editSupervisiTanggal}
                      onChange={(e) => setEditSupervisiTanggal(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  {/* Time controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Mulai</label>
                      <input
                        type="time"
                        required
                        value={editSupervisiMulai}
                        onChange={(e) => setEditSupervisiMulai(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Selesai</label>
                      <input
                        type="time"
                        required
                        value={editSupervisiSelesai}
                        onChange={(e) => setEditSupervisiSelesai(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                      />
                    </div>
                  </div>

                  {/* Kelas */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Kelas Sasaran</label>
                    <input
                      type="text"
                      required
                      value={editSupervisiKelas}
                      onChange={(e) => setEditSupervisiKelas(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  {/* Mapel / Instrumen */}
                  <div>
                    <label className="block text-[10px] uppercase font-black tracking-wider text-slate-450 mb-1">Fokus Pelajaran (Integrasi)</label>
                    <input
                      type="text"
                      required
                      value={editSupervisiMapel}
                      onChange={(e) => setEditSupervisiMapel(e.target.value)}
                      className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 text-xs pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingSupervisiId(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-550 text-white font-black rounded-lg transition-all shadow-md cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            )}

            {/* Error notifications */}
            {errorMsg && (
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <p className="font-semibold">{errorMsg}</p>
              </div>
            )}

            {/* Supervision Schedules Table */}
            <div className="bg-white rounded-xl border border-slate-150/90 overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-150 text-slate-500 select-none">
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Pendidik Sasaran</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Fokus Pembelajaran & Kelas</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Supervisor / Pemantau</th>
                    <th className="py-3.5 px-4 text-xs font-bold text-slate-450 uppercase tracking-wider">Waktu & Tanggal</th>
                    <th className="py-3.5 px-4 text-center text-xs font-bold text-slate-450 uppercase tracking-wider w-40">Status</th>
                    <th className="py-3.5 px-4 text-right text-xs font-bold text-slate-450 uppercase tracking-wider w-36">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {jadwalSupervisiList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 bg-white text-center text-xs text-slate-400 italic font-medium">
                        Belum ada jadwal supervisi terdaftar. Klik "+ Tambah Jadwal Supervisi" di pojok kanan atas untuk merancang yang baru.
                      </td>
                    </tr>
                  ) : (
                    jadwalSupervisiList.map((sv) => {
                      const matGuru = guruList.find((g) => g.id === sv.guruId);
                      return (
                        <tr key={sv.id} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold">
                          <td className="py-4 px-4 text-slate-900">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center font-bold text-xs text-teal-700">
                                {matGuru?.nama?.charAt(0) || "G"}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 leading-snug">{matGuru?.nama || "Guru Terhapus"}</p>
                                <p className="text-[10px] text-slate-450 font-normal mt-0.5 font-mono">NIP: {matGuru?.nip || "-"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-600">
                            <div>
                              <p className="text-slate-800 font-extrabold">{sv.mapel}</p>
                              <p className="text-[10px] text-slate-450 font-bold mt-0.5">Kelas: {sv.kelas}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-slate-700">
                            {sv.supervisor}
                          </td>
                          <td className="py-4 px-4 text-slate-600">
                            <div className="flex flex-col gap-1">
                              <span className="flex items-center gap-1 font-bold text-slate-800">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                {sv.tanggal}
                              </span>
                              <span className="flex items-center gap-1 text-[10px] text-slate-450 font-mono">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                {sv.waktuMulai} - {sv.waktuSelesai}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              sv.status === "Selesai"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-150"
                                : "bg-amber-50 text-amber-700 border-amber-150 animate-pulse"
                            }`}>
                              {sv.status === "Selesai" ? "✓ Selesai" : "● Belum Mulai"}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            {deleteSupervisiConfirmId === sv.id ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <span className="text-[10px] text-rose-605 text-rose-600 font-black animate-pulse">Hapus?</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteJadwalSupervisi(sv.id);
                                    setDeleteSupervisiConfirmId(null);
                                  }}
                                  className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-extrabold text-[10px] cursor-pointer"
                                >
                                  Ya
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteSupervisiConfirmId(null)}
                                  className="px-2 py-1 bg-slate-100 hover:bg-slate-250 text-slate-705 rounded border border-slate-200 font-semibold text-[10px] cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditSupervisi(sv)}
                                  className="p-1 px-2 text-slate-500 hover:text-amber-700 bg-slate-100 hover:bg-amber-50 rounded bg-slate-100 transition-all flex items-center gap-1 font-bold text-[11px] cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteSupervisiConfirmId(sv.id)}
                                  className="p-1 px-2 text-slate-500 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 rounded bg-slate-100 transition-all flex items-center gap-1 font-bold text-[11px] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
