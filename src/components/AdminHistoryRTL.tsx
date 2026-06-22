import React, { useState } from "react";
import { HistoryRTL, RencanaTindakLanjut } from "../types";
import { Eye, Download, Trash2, Calendar, FileText, X, Printer, Shield } from "lucide-react";

interface AdminHistoryRTLProps {
  historyList: HistoryRTL[];
  onDeleteHistory: (id: string) => void;
  madrasahName: string;
  defaultHeadmasterName: string;
  defaultMadrasahLogo: string;
}

function getLogoUrl(logoKey: string): string {
  if (!logoKey) return "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png";
  if (logoKey === "kemenag") {
    return "https://upload.wikimedia.org/wikipedia/commons/b/b2/Logo_Kementerian_Agama.png";
  }
  if (logoKey === "crescent") {
    return "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Green_Crescent_and_Star.svg/120px-Green_Crescent_and_Star.svg.png";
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

export default function AdminHistoryRTL({
  historyList = [],
  onDeleteHistory,
  madrasahName,
  defaultHeadmasterName,
  defaultMadrasahLogo,
}: AdminHistoryRTLProps) {
  const [selectedRtl, setSelectedRtl] = useState<HistoryRTL | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(100);

  const handlePrint = (item: HistoryRTL) => {
    const rtl = item.recommendation;
    const dateStr = item.tanggal;
    const logoSrc = getLogoUrl(item.madrasahLogo || defaultMadrasahLogo);
    let headmaster = defaultHeadmasterName || item.headmasterName || "Khoirul Anam, S.Pd.I.";
    if (headmaster.includes("Zakaria") || headmaster.includes("Muhammad Zakaria") || headmaster === "Khoirul Anam, S.Pd.") {
      headmaster = "Khoirul Anam, S.Pd.I.";
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Cetak RTL - MI ${madrasahName.toUpperCase()}</title>
        <style>
          body {
            font-family: 'Times New Roman', Times, serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #000000;
            margin: 0;
            padding: 30px;
          }
          .header-table {
            width: 100%;
            border-bottom: 4px double #000000;
            padding-bottom: 12px;
            margin-bottom: 20px;
          }
          .logo-cell {
            width: 15%;
            text-align: center;
            vertical-align: middle;
          }
          .logo-img {
            max-width: 75px;
            max-height: 75px;
            object-fit: contain;
          }
          .text-cell {
            width: 85%;
            text-align: center;
            vertical-align: middle;
            font-family: Arial, Helvetica, sans-serif;
          }
          .text-cell h1 {
            font-size: 13pt;
            font-weight: 900;
            margin: 0 0 3px 0;
            text-transform: uppercase;
            color: #000000;
          }
          .text-cell h2 {
            font-size: 11.5pt;
            font-weight: bold;
            margin: 0 0 3px 0;
            color: #111111;
          }
          .text-cell p {
            font-size: 8.5pt;
            font-weight: bold;
            margin: 0;
            color: #444444;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .date-label {
            font-size: 8pt;
            color: #666666;
            margin-top: 3px !important;
            font-weight: normal !important;
            text-transform: none !important;
          }
          .meta-stats {
            background-color: #f4f6f8;
            padding: 10px 15px;
            border-left: 4px solid #0d5c3a;
            font-size: 9.5pt;
            margin-bottom: 20px;
            font-family: Arial, Helvetica, sans-serif;
            border-radius: 4px;
          }
          h3 {
            font-size: 11pt;
            font-weight: bold;
            color: #0d5c3a;
            border-bottom: 2px solid #0d5c3a;
            padding-bottom: 3px;
            margin-top: 22px;
            margin-bottom: 10px;
            text-transform: uppercase;
            font-family: Arial, Helvetica, sans-serif;
          }
          ul {
            margin-top: 5px;
            margin-bottom: 15px;
            padding-left: 20px;
          }
          li {
            margin-bottom: 6px;
            text-align: justify;
            font-size: 10pt;
          }
          .themes-container {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-top: 10px;
            margin-bottom: 15px;
          }
          .theme-card {
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 12px;
            background-color: #ffffff;
            page-break-inside: avoid;
          }
          .theme-category {
            font-size: 8pt;
            font-weight: bold;
            color: #0d5c3a;
            text-transform: uppercase;
            border: 1px solid #a7f3d0;
            background-color: #ecfdf5;
            padding: 2px 6px;
            border-radius: 4px;
            display: inline-block;
            margin-bottom: 6px;
            font-family: Arial, Helvetica, sans-serif;
          }
          .theme-category.numerasi {
            color: #4f46e5;
            border-color: #c7d2fe;
            background-color: #e0e7ff;
          }
          .theme-title {
            font-weight: bold;
            font-size: 9.5pt;
            color: #1e293b;
            margin-bottom: 4px;
            font-family: Arial, Helvetica, sans-serif;
          }
          .theme-description {
            font-size: 8.5pt;
            color: #475569;
            line-height: 1.4;
          }
          .policies-box {
            background-color: #f0fdf4;
            border: 1px solid #bbf7d0;
            border-radius: 6px;
            padding: 12px;
            margin-bottom: 20px;
          }
          .policies-title {
            color: #166534;
            font-weight: bold;
            font-size: 9.5pt;
            margin-bottom: 6px;
            text-transform: uppercase;
            font-family: Arial, Helvetica, sans-serif;
          }
          .signature-box {
            margin-top: 35px;
            width: 250px;
            float: right;
            text-align: right;
            font-family: Arial, Helvetica, sans-serif;
            page-break-inside: avoid;
          }
          .signature-box p {
            margin: 0 0 3px 0;
            font-size: 9.5pt;
          }
          .signature-space {
            height: 55px;
          }
          .signature-name {
            text-decoration: underline;
            font-weight: bold;
            color: #000000;
          }
          .signature-nip {
            font-size: 8pt !important;
            color: #555555;
          }
          @media print {
            body {
              padding: 0;
              background-color: #ffffff;
            }
            .theme-card {
              border: 1px solid #cbd5e1;
            }
          }
        </style>
      </head>
      <body>
        <table class="header-table" cellspacing="0" cellpadding="0">
          <tr>
            <td class="logo-cell">
              <img class="logo-img" src="${logoSrc}" referrerPolicy="no-referrer" />
            </td>
            <td class="text-cell">
              <h1>KEMENTERIAN AGAMA REPUBLIK INDONESIA</h1>
              <h2>MADRASAH IBTIDAIYAH (MI) ${madrasahName.toUpperCase()}</h2>
              <p>REKOMENDASI RENCANA TINDAK LANJUT (RTL) ASESMEN DIAGNOSTIK KOGNITIF AWAL SEMESTER</p>
              <p class="date-label">Dibuat pada: ${dateStr}</p>
            </td>
          </tr>
        </table>

        <div class="meta-stats">
          <strong>Metrik Analisis Agregat Siswa:</strong> Pembelajaran berdiferensiasi dirumuskan dari analisis kognitif ${item.summaryStats.totalStudents} siswa dengan nilai rerata kelas ${item.summaryStats.averageScore} / 100.
        </div>

        <h3>I. Program Strategis Kepala Madrasah</h3>
        <ul>
          ${rtl.kepalaMadrasahProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada program strategis kepala madrasah.</li>"}
        </ul>

        <h3>II. Strategi Mengajar Guru kelas</h3>
        <ul>
          ${rtl.guruKelasProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada strategi guru kelas.</li>"}
        </ul>

        <h3>III. Intervensi Kokurikuler Kreatif (Literasi & Numerasi)</h3>
        <div class="themes-container">
          ${rtl.coCurricularThemes?.map((t, idx) => {
            const isLit = t.category?.toLowerCase() === "literasi" || idx % 2 === 0;
            return `
              <div class="theme-card">
                <span class="theme-category ${isLit ? "literasi" : "numerasi"}">${isLit ? "Literasi" : "Numerasi"}</span>
                <div class="theme-title">${t.title}</div>
                <div class="theme-description">${t.description}</div>
              </div>
            `;
          }).join("") || "<div>Belum ada tema kegiatan kokurikuler.</div>"}
        </div>

        <h3>IV. Kebijakan Taktis Madrasah Pendukung</h3>
        <div class="policies-box">
          <div class="policies-title">Kebijakan Kepala Madrasah:</div>
          <ul style="margin: 0; padding-left: 15px;">
            ${rtl.tacticalPolicies?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada kebijakan madrasah pendukung.</li>"}
          </ul>
        </div>

        <div class="signature-box" style="float: right;">
          <p>Jakarta, ${dateStr.split(" ")[0] || "Awal Semester"}</p>
          <p>Kepala MI ${madrasahName},</p>
          <div class="signature-space"></div>
          <p class="signature-name">${headmaster}</p>
          <p class="signature-nip">NIP. 197806122005011002</p>
        </div>
      </body>
      </html>
    `;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.top = "0";
    iframe.style.left = "0";
    iframe.style.width = "1px";
    iframe.style.height = "1px";
    iframe.style.opacity = "0.01";
    iframe.style.pointerEvents = "none";
    iframe.style.border = "none";
    iframe.style.zIndex = "-9999";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch (e) {
          console.error("Print failed on iframe, initiating main document printing swap:", e);
          
          // Bulletproof Swap Fallback: Show only print container on main window print
          const printContainer = document.createElement("div");
          printContainer.id = "temp-print-container";
          printContainer.innerHTML = htmlContent;
          
          const style = document.createElement("style");
          style.id = "temp-print-style";
          style.innerHTML = `
            @media print {
              body > *:not(#temp-print-container) {
                display: none !important;
              }
              #temp-print-container {
                display: block !important;
              }
            }
          `;
          document.head.appendChild(style);
          document.body.appendChild(printContainer);
          
          window.print();
          
          setTimeout(() => {
            if (document.head.contains(style)) document.head.removeChild(style);
            if (document.body.contains(printContainer)) document.body.removeChild(printContainer);
          }, 1000);
        }
        
        setTimeout(() => {
          if (document.body.contains(iframe)) document.body.removeChild(iframe);
        }, 1200);
      }, 500);
    }
  };

  // Download RTL as a formatted MS Word .doc file using data URI
  const handleDownloadWord = (item: HistoryRTL) => {
    const rtl = item.recommendation;
    const dateStr = item.tanggal;
    let headmaster = defaultHeadmasterName || item.headmasterName || "Khoirul Anam, S.Pd.I.";
    if (headmaster.includes("Zakaria") || headmaster.includes("Muhammad Zakaria") || headmaster === "Khoirul Anam, S.Pd.") {
      headmaster = "Khoirul Anam, S.Pd.I.";
    }

    // Build the high-quality HTML designed to be fully compatible with MS Word (.doc) rendering
    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <title>Rencana Tindak Lanjut Asesmen Diagnotik MI</title>
        <style>
          body {
            font-family: 'Times New Roman', Times, serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #000000;
            padding: 20px;
          }
          .header {
            text-align: center;
            border-bottom: 4px double #000000;
            padding-bottom: 15px;
            margin-bottom: 25px;
          }
          .header h1 {
            font-size: 14pt;
            font-weight: bold;
            margin: 0 0 5px 0;
            text-transform: uppercase;
          }
          .header h2 {
            font-size: 12pt;
            font-weight: bold;
            margin: 0 0 5px 0;
          }
          .header p {
            font-size: 10pt;
            margin: 0;
            color: #555555;
          }
          h3 {
            font-size: 12pt;
            font-weight: bold;
            color: #0d5c3a;
            border-bottom: 1.5px solid #0d5c3a;
            padding-bottom: 3px;
            margin-top: 25px;
            margin-bottom: 10px;
          }
          ul {
            margin-top: 5px;
            margin-bottom: 15px;
            padding-left: 20px;
          }
          li {
            margin-bottom: 6px;
            text-align: justify;
          }
          .themes-grid {
            margin-top: 10px;
            margin-bottom: 15px;
          }
          .theme-card {
            border: 1px solid #cccccc;
            padding: 10px;
            margin-bottom: 10px;
            background-color: #fafafa;
          }
          .theme-title {
            font-weight: bold;
            font-size: 11pt;
            color: #111111;
          }
          .theme-category {
            font-size: 9pt;
            font-weight: bold;
            color: #0d5c3a;
            text-transform: uppercase;
          }
          .theme-description {
            font-size: 10pt;
            color: #444444;
            margin-top: 3px;
          }
          .meta-stats {
            background-color: #f3f4f6;
            padding: 8px 15px;
            border-left: 3px solid #000000;
            font-size: 10pt;
            margin-bottom: 20px;
          }
          .signature-box {
            margin-top: 40px;
            text-align: right;
            float: right;
            width: 280px;
          }
          .signature-box p {
            margin: 0 0 4px 0;
          }
          .signature-space {
            height: 60px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <table border="0" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td width="15%" align="center" style="vertical-align: middle; padding-right: 15px;">
                <img src="${getLogoUrl(item.madrasahLogo || defaultMadrasahLogo)}" width="60" height="60" style="display: block;" />
              </td>
              <td width="85%" align="left" style="vertical-align: middle;">
                <h1 style="font-size: 13pt; font-weight: bold; margin: 0 0 3px 0; font-family: 'Times New Roman';">KEMENTERIAN AGAMA REPUBLIK INDONESIA</h1>
                <h2 style="font-size: 11pt; font-weight: bold; margin: 0 0 3px 0; font-family: 'Times New Roman';">MADRASAH IBTIDAIYAH (MI) ${madrasahName.toUpperCase()}</h2>
                <p style="font-size: 9pt; margin: 0; font-family: 'Times New Roman';">REKOMENDASI RENCANA TINDAK LANJUT (RTL) ASESMEN DIAGNOSTIK KOGNITIF AWAL SEMESTER</p>
                <p style="font-size: 8pt; margin-top: 2px; color: #555555; font-family: 'Times New Roman';">Dibuat pada: ${dateStr}</p>
              </td>
            </tr>
          </table>
        </div>

        <div class="meta-stats">
          <strong>Metrik Analisis Agregat Siswa:</strong> Bagian dari analisis kognitif ${item.summaryStats.totalStudents} siswa dengan nilai rerata ${item.summaryStats.averageScore}/100.
        </div>

        <h3>I. PROGRAM STRATEGIS KEPALA MADRASAH</h3>
        <ul>
          ${rtl.kepalaMadrasahProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada program strategis kepala madrasah.</li>"}
        </ul>

        <h3>II. STRATEGI MENGAJAR GURU (PEMBELAJARAN TERDIFERENSIASI)</h3>
        <ul>
          ${rtl.guruKelasProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada strategi guru kelas.</li>"}
        </ul>

        <h3>III. INTERVENSI KOKURIKULER KREATIF (LITERASI & NUMERASI)</h3>
        <div class="themes-grid">
          ${rtl.coCurricularThemes?.map((t) => `
            <div class="theme-card">
              <span class="theme-category">[Fokus: ${t.category}]</span>
              <div class="theme-title">${t.title}</div>
              <div class="theme-description">${t.description}</div>
            </div>
          `).join("") || "<div>Belum ada tema kegiatan kokurikuler.</div>"}
        </div>

        <h3>IV. KEBIJAKAN TAKTIS MADRASAH PENDUKUNG</h3>
        <ul>
          ${rtl.tacticalPolicies?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada kebijakan madrasah pendukung.</li>"}
        </ul>

        <div class="signature-box">
          <p>Jakarta, ${dateStr.split(" ")[0] || "Awal Semester"}</p>
          <p>Kepala MI ${madrasahName},</p>
          <div class="signature-space"></div>
          <p style="text-decoration: underline; font-weight: bold;">${headmaster}</p>
          <p style="font-size: 9pt; color: #555555;">NIP. 197806122005011002</p>
        </div>
      </body>
      </html>
    `;

    // Convert to word binary or data uri blob
    const converted = htmlContent;
    const blob = new Blob(["\ufeff" + converted], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    
    // Trigger download Link
    const link = document.createElement("a");
    const sanitizedName = madrasahName.replace(/[^a-zA-Z0-9]/g, "_");
    link.href = url;
    link.download = `RTL_Madrasah_${sanitizedName}_${item.id}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const truncateText = (text: string, length: number = 40) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + "...";
  };

  const getRtlSummary = (rtl: RencanaTindakLanjut) => {
    if (rtl.kepalaMadrasahProgram && rtl.kepalaMadrasahProgram.length > 0) {
      return truncateText(rtl.kepalaMadrasahProgram[0]);
    }
    return "Dokumen RTL Kognitif MI";
  };

  return (
    <div className="space-y-6 text-slate-800">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-emerald-950 p-6 text-white border-b border-emerald-950 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2 text-white border-b-0 p-0 m-0">
              <span>📜</span> Log Riwayat Perumusan RTL AI
            </h3>
            <p className="text-xs text-emerald-300 mt-1">
              Catatan dokumentasi rekomendasi kurikulum, tindakan kepala madrasah, guru kelas, kokurikuler, dan kebijakan taktis madrasah.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-900/50 rounded-lg text-xs font-bold text-emerald-300 border border-emerald-800">
            <Shield className="w-3.5 h-3.5 text-teal-400" /> Total Arsip: {historyList.length} RTL
          </div>
        </div>

        <div className="p-6">
          {historyList.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3 max-w-xl mx-auto">
              <Calendar className="w-12 h-12 text-slate-350 mx-auto animate-pulse" />
              <p className="text-xs font-black text-slate-700">Belum Ada Riwayat Rekomendasi RTL</p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Setiap kali Anda menekan tombol <strong className="text-emerald-700">"Generate Program Kerja Strategis"</strong> di menu Rekomendasi RTL AI, dokumen dan statistik pencapaian madrasah akan diabadikan di sini secara otomatis.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs text-slate-600">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-black">ID Dokumen</th>
                    <th className="py-3.5 px-4 font-black">Tanggal Rilis</th>
                    <th className="py-3.5 px-4 font-black">Rekomendasi Utama (Kepras)</th>
                    <th className="py-3.5 px-4 font-black">Metrik Sampel</th>
                    <th className="py-3.5 px-4 text-center font-black">Aksi Dokumen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {historyList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 text-emerald-700 font-bold whitespace-nowrap font-mono text-[11px]">
                        RTL-{item.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-500">
                        {item.tanggal}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 font-semibold max-w-xs truncate">
                        {getRtlSummary(item.recommendation)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded font-bold text-[10px] mr-1.5">
                          {item.summaryStats.totalStudents} Siswa
                        </span>
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded font-bold text-[10px]">
                          Rerata {item.summaryStats.averageScore}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            id={`btn_see_${item.id}`}
                            onClick={() => setSelectedRtl(item)}
                            className="p-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 transition-colors cursor-pointer"
                            title="Buka Dokumen / Lihat"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            id={`btn_dl_${item.id}`}
                            onClick={() => handleDownloadWord(item)}
                            className="p-1.5 hover:bg-emerald-50 hover:border-emerald-200 border border-slate-200 rounded-lg text-emerald-600 transition-colors cursor-pointer"
                            title="Unduh (.doc / Word)"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            id={`btn_del_${item.id}`}
                            onClick={() => setShowDeleteConfirm(item.id)}
                            className="p-1.5 hover:bg-rose-50 hover:border-rose-200 border border-slate-200 rounded-lg text-rose-600 transition-colors cursor-pointer"
                            title="Hapus dari log"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* -------------------- DETAIL OVERLAY MODAL -------------------- */}
      {selectedRtl && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-4xl w-full border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 animate-in scale-in duration-150 my-4 md:my-12">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <div>
                  <h4 className="font-black text-slate-900 text-sm">Dokumen RTL Resmi (AIS-RTL-{selectedRtl.id})</h4>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{selectedRtl.tanggal}</p>
                </div>
              </div>
              <button
                id="btn_close_rtl_detail"
                onClick={() => setSelectedRtl(null)}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scale Adjuster & Helper bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-150">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                <span>🔍</span> Atur Ukuran Pratinjau Dokumen:
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomScale(prev => Math.max(50, prev - 10))}
                  disabled={zoomScale <= 50}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-750 font-bold text-xs rounded select-none cursor-pointer disabled:opacity-40 transition-all shadow-xs"
                  title="Perkecil"
                >
                  A-
                </button>
                <span className="text-xs font-mono font-black text-slate-600 min-w-[45px] text-center bg-slate-200/50 px-2 py-0.5 rounded">
                  {zoomScale}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomScale(prev => Math.min(150, prev + 10))}
                  disabled={zoomScale >= 150}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-750 font-bold text-xs rounded select-none cursor-pointer disabled:opacity-40 transition-all shadow-xs"
                  title="Perbesar"
                >
                  A+
                </button>
                <div className="h-4 w-[1px] bg-slate-200 mx-1"></div>
                <button
                  type="button"
                  onClick={() => setZoomScale(100)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-extrabold text-emerald-800 rounded select-none cursor-pointer transition-all shadow-xs"
                >
                  Reset (100%)
                </button>
              </div>
            </div>

            {/* Scrollable Container with responsive Zoom Effect */}
            <div className="overflow-auto max-h-[62vh] border border-slate-200 rounded-2xl bg-slate-100 p-2 sm:p-4 shadow-inner">
              <div 
                id="modal-print-area" 
                style={{ 
                  zoom: `${zoomScale}%`,
                  transformOrigin: "top center",
                  width: "100%",
                  transition: "all 0.15s ease-out"
                }}
                className="p-6 md:p-8 bg-white border border-slate-200 rounded-xl space-y-6 text-slate-800 leading-relaxed text-xs mx-auto shadow-xs"
              >
                <div className="border-b-4 border-double border-slate-800 pb-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                  <img
                    src={getLogoUrl(selectedRtl.madrasahLogo || defaultMadrasahLogo)}
                    alt="Logo Madrasah"
                    className="w-16 h-16 object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 text-center sm:text-left">
                    <h4 className="text-sm font-black uppercase tracking-wider text-slate-900 leading-normal">
                      KEMENTERIAN AGAMA REPUBLIK INDONESIA
                    </h4>
                    <p className="text-xs font-extrabold text-slate-700">MADRASAH IBTIDAIYAH (MI) {madrasahName.toUpperCase()}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider">
                      REKOMENDASI RENCANA TINDAK LANJUT (RTL) ASESMEN DIAGNOSTIK KOGNITIF AWAL SEMESTER
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Kepala Madrasah (Strategic) */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-teal-600 rounded-full"></span> Program Kepala Madrasah (Strategic)
                    </span>
                    <ul className="list-disc list-inside text-xs leading-relaxed text-slate-700 space-y-1.5">
                      {selectedRtl.recommendation.kepalaMadrasahProgram?.map((prog, idx) => (
                        <li key={idx} className="marker:text-teal-600">
                          <span className="font-medium">{prog}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Guru Kelas (Diferensiasi Proses) */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span> Strategi Mengajar Guru (Diferensiasi)
                    </span>
                    <ul className="list-disc list-inside text-xs leading-relaxed text-slate-700 space-y-1.5">
                      {selectedRtl.recommendation.guruKelasProgram?.map((prog, idx) => (
                        <li key={idx} className="marker:text-indigo-605">
                          <span className="font-medium">{prog}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 4 Tema Kokurikuler Interaktif */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <span>✨</span> Tepat 4 Tema Kegiatan Kokurikuler Kreatif Interaktif
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRtl.recommendation.coCurricularThemes?.map((theme, idx) => {
                      const isLit = theme.category?.toLowerCase() === "literasi" || idx % 2 === 0;
                      return (
                        <div key={idx} className="p-4 bg-white border border-slate-150 rounded-xl flex flex-col justify-between">
                          <div>
                            <span
                              className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                                isLit ? "bg-teal-50 text-teal-700 border border-teal-100" : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                              }`}
                            >
                              {isLit ? "Literasi" : "Numerasi"}
                            </span>
                            <h6 className="font-bold text-slate-900 mt-2 text-xs">{theme.title}</h6>
                            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                              {theme.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Kebijakan Taktis */}
                <div className="p-4 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-950 space-y-2">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-700 rounded-full"></span> Kebijakan Taktis Madrasah Pendukung
                  </span>
                  <ul className="list-disc list-inside text-xs leading-relaxed font-semibold space-y-1">
                    {selectedRtl.recommendation.tacticalPolicies?.map((pol, idx) => (
                      <li key={idx}>{pol}</li>
                    ))}
                  </ul>
                </div>

                {/* Sign ttd */}
                <div className="flex justify-end pt-4 font-bold text-slate-800 text-xs text-right pr-6">
                  <div>
                    <p>Kepala Madrasah MI {madrasahName},</p>
                    <div className="h-12"></div>
                    <p className="underline font-bold">
                      {(() => {
                        let hdm = defaultHeadmasterName || selectedRtl.headmasterName || "Khoirul Anam, S.Pd.I.";
                        if (hdm.includes("Zakaria") || hdm.includes("Muhammad Zakaria") || hdm === "Khoirul Anam, S.Pd.") {
                          return "Khoirul Anam, S.Pd.I.";
                        }
                        return hdm;
                      })()}
                    </p>
                    <p className="text-[10px] text-slate-450 font-medium">NIP. 197806122005011002</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                id="btn_print_selected_rtl"
                onClick={() => handlePrint(selectedRtl)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4.5 h-4.5" /> Cetak Langsung
              </button>
              <button
                id="btn_dl_selected_word"
                onClick={() => handleDownloadWord(selectedRtl)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4.5 h-4.5" /> Unduh Dokumen (.doc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------- DELETION CONFIRMATION DIALOG -------------------- */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-slate-200 p-6 md:p-8 space-y-6 text-center animate-in scale-in duration-150 shadow-2xl">
            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
              ⚠️
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-black text-slate-900">Hapus Riwayat RTL?</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tindakan ini tidak dapat dibatalkan. Catatan dan rekomendasi Rencana Tindak Lanjut ini akan dihapus permanen dari arsip madrasah.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn_cancel_delete_history"
                onClick={() => setShowDeleteConfirm(null)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                id="btn_confirm_delete_history"
                onClick={() => {
                  onDeleteHistory(showDeleteConfirm);
                  setShowDeleteConfirm(null);
                }}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
