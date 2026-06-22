import React, { useState } from "react";
import { RencanaTindakLanjut, HasilUjian } from "../types";
import { Sparkles, Loader, FileText, CheckCircle2, Award, ClipboardList, RefreshCw, Printer, AlertCircle } from "lucide-react";

interface AdminRTLProps {
  hasilList: HasilUjian[];
  onSaveRTL?: (
    rtl: RencanaTindakLanjut,
    summaryStats: {
      totalStudents: number;
      averageScore: number;
      maxScore: number;
      minScore: number;
    }
  ) => void;
  headmasterName: string;
  madrasahLogo: string;
  madrasahName: string;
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

export default function AdminRTL({ hasilList, onSaveRTL, headmasterName, madrasahLogo, madrasahName }: AdminRTLProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [rtlData, setRtlData] = useState<RencanaTindakLanjut | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const aggregateMadrasahStats = () => {
    const totalStudents = hasilList.length;
    if (totalStudents === 0) {
      return {
        totalStudents: 0,
        averageScore: 0,
        maxScore: 0,
        minScore: 0,
        literasi: { utuh: 0, sebagian: 0, stimulus: 0 },
        numerasi: { mahir: 0, cakap: 0, pendampingan: 0 },
      };
    }

    const scores = hasilList.map((h) => h.nilai);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / totalStudents);
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);

    let litUtuh = 0, litSebagian = 0, litStimulus = 0;
    let numMahir = 0, numCakap = 0, numPendampingan = 0;

    hasilList.forEach((h) => {
      if (h.mapel === "Literasi") {
        if (h.nilai >= 80) litUtuh++;
        else if (h.nilai >= 60) litSebagian++;
        else litStimulus++;
      } else {
        if (h.nilai >= 80) numMahir++;
        else if (h.nilai >= 60) numCakap++;
        else numPendampingan++;
      }
    });

    return {
      totalStudents,
      averageScore,
      maxScore,
      minScore,
      literasi: { utuh: litUtuh, sebagian: litSebagian, stimulus: litStimulus },
      numerasi: { mahir: numMahir, cakap: numCakap, pendampingan: numPendampingan },
    };
  };

  const handleGenerateRTL = async () => {
    setIsGenerating(true);
    setErrorMsg("");
    setInfoMsg("");
    const stats = aggregateMadrasahStats();

    try {
      const response = await fetch("/api/gemini/generate-rtl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summaryStats: {
            totalStudents: stats.totalStudents,
            averageScore: stats.averageScore,
            maxScore: stats.maxScore,
            minScore: stats.minScore,
          },
          studentLevels: {
            literasi: stats.literasi,
            numerasi: stats.numerasi,
          },
        }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Gagal menghubungi AI kognitif Gemini.");
      }

      setRtlData(data.recommendation);
      if (data.fallback) {
        setInfoMsg("Rencana Tindak Lanjut berhasil dirumuskan menggunakan Mesin Kurikulum Terintegrasi Madrasah (offline-engine) karena API Key Gemini sedang dikonfiguratif.");
      } else {
        setInfoMsg("Rekomendasi Rencana Tindak Lanjut berhasil dirumuskan secara dinamis menggunakan AI kognitif Gemini!");
      }

      if (onSaveRTL) {
        onSaveRTL(data.recommendation, {
          totalStudents: stats.totalStudents,
          averageScore: stats.averageScore,
          maxScore: stats.maxScore,
          minScore: stats.minScore,
        });
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message || "Gagal menghasilkan Program Kerja Strategis bermutu.";
      if (errMsg.includes("Unexpected token") || errMsg.includes("is not valid JSON") || errMsg.includes("JSON.parse") || errMsg.includes("Unexpected end of JSON")) {
        errMsg = "Fitur AI RTL tidak dapat dijalankan karena aplikasi saat ini di-deploy di GitHub Pages atau platform statis sejenis. Platform ini hanya mendukung file statis (HTML/JS/CSS) dan tidak bisa menjalankan backend server Node.js/Express (server.ts) yang mengelola AI Gemini dan database permanen. Solusi: Harap gunakan tombol 'Deploy' atau 'Share' langsung di Google AI Studio Build untuk menjalankan aplikasi dengan server backend utuh.";
      }
      setErrorMsg(errMsg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    if (!rtlData) return;
    const dateStr = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }) + " (Baru Dibuat)";
    
    const logoSrc = getLogoUrl(madrasahLogo);
    const statsDetail = aggregateMadrasahStats();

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
          <strong>Metrik Analisis Agregat Siswa:</strong> Pembelajaran berdiferensiasi dirumuskan dari analisis kognitif ${statsDetail.totalStudents} siswa dengan nilai rerata kelas ${statsDetail.averageScore} / 100.
        </div>

        <h3>I. Program Strategis Kepala Madrasah</h3>
        <ul>
          ${rtlData.kepalaMadrasahProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada program strategis kepala madrasah.</li>"}
        </ul>

        <h3>II. Strategi Mengajar Guru kelas</h3>
        <ul>
          ${rtlData.guruKelasProgram?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada strategi guru kelas.</li>"}
        </ul>

        <h3>III. Intervensi Kokurikuler Kreatif (Literasi & Numerasi)</h3>
        <div class="themes-container">
          ${rtlData.coCurricularThemes?.map((t, idx) => {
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
            ${rtlData.tacticalPolicies?.map((p) => `<li>${p}</li>`).join("") || "<li>Belum ada kebijakan madrasah pendukung.</li>"}
          </ul>
        </div>

        <div class="signature-box" style="float: right;">
          <p>Jakarta, ${dateStr.split(" ")[0] || "Awal Semester"}</p>
          <p>Kepala MI ${madrasahName},</p>
          <div class="signature-space"></div>
          <p class="signature-name">${headmasterName}</p>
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

  const stats = aggregateMadrasahStats();

  return (
    <div className="space-y-6 text-slate-800">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-emerald-950 p-6 text-white border-b border-emerald-950 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <span>🧠</span> Rekomendasi Program Kerja & RTL AI
            </h3>
            <p className="text-xs text-emerald-300 mt-1">
              Otomatisasi pengolahan RTL (Rencana Tindak Lanjut) kurikulum MI hasil sinergi data kognitif agregat dengan Gemini AI.
            </p>
          </div>
          {hasilList.length > 0 && (
            <button
              id="btn-generate-rtl-ai"
              onClick={handleGenerateRTL}
              disabled={isGenerating}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-450 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-md flex items-center gap-2 cursor-pointer transition-all"
            >
              {isGenerating ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" /> Merumus Dokumen RTL...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200 animate-pulse" /> {rtlData ? "Reregenerate Program" : "Generate Program Kerja Strategis"}
                </>
              )}
            </button>
          )}
        </div>

        <div className="p-6">
          {errorMsg && (
            <div className="p-4 mb-6 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <p className="font-semibold">{errorMsg}</p>
            </div>
          )}

          {infoMsg && (
            <div className="p-4 mb-6 bg-emerald-50 border border-emerald-100 text-slate-800 text-xs rounded-xl flex items-center gap-2.5 animate-in fade-in duration-200">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 animate-pulse" />
              <p className="font-medium text-slate-700">{infoMsg}</p>
            </div>
          )}

          {hasilList.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-xl space-y-3">
              <ClipboardList className="w-10 h-10 text-slate-350 mx-auto" />
              <p className="text-xs font-bold text-slate-600">Belum Ada Data Hasil Ujian Siswa</p>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                Rekomendasi Rencana Tindak Lanjut kognitif AI baru dapat dirumuskan setelah minimal ada satu siswa yang menyelesaikan ujian diagnostic secara tuntas.
              </p>
            </div>
          ) : !rtlData ? (
            <div className="p-8 bg-slate-50 border border-slate-200 rounded-xl max-w-4xl mx-auto space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                DATA MATRIKS AGREGAT SISWA SIAP KIRIM:
              </h4>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-semibold text-slate-700">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase">Sampel Peserta</span>
                  <p className="font-bold text-slate-800 text-base mt-0.5">{stats.totalStudents} Siswa MI</p>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase">Target Nilai Rerata</span>
                  <p className="font-bold text-slate-800 text-base mt-0.5">{stats.averageScore} / 100</p>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase">Tahap Literasi Rendah</span>
                  <p className="font-bold text-rose-600 text-base mt-0.5">{stats.literasi.stimulus} Siswa</p>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase">Tahap Numerasi Pemula</span>
                  <p className="font-bold text-rose-600 text-base mt-0.5">{stats.numerasi.pendampingan} Siswa</p>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  onClick={handleGenerateRTL}
                  disabled={isGenerating}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  {isGenerating ? <Loader className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Analisis & Rumuskan Tindak Lanjut via AI
                </button>
              </div>
            </div>
          ) : (
            /* Document Output */
            <div className="space-y-8 animate-in fade-in duration-300">
              {/* Header Surat RTL */}
              <div id="print-rtl-area" className="p-6 md:p-8 bg-slate-50 border border-slate-200 rounded-2xl max-w-4xl mx-auto space-y-6">
                <div className="border-b-4 border-double border-slate-800 pb-4 flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
                  <img
                    src={getLogoUrl(madrasahLogo)}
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
                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-2">
                    <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-teal-600 rounded-full"></span> Program Kepala Madrasah (Strategic)
                    </span>
                    <ul className="list-disc list-inside text-xs leading-relaxed text-slate-700 space-y-1.5">
                      {rtlData.kepalaMadrasahProgram?.map((prog, idx) => (
                        <li key={idx} className="marker:text-teal-605">
                          <span className="font-medium">{prog}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Guru Kelas (Diferensiasi Proses) */}
                  <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs space-y-2">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span> Strategi Mengajar Guru (Diferensiasi)
                    </span>
                    <ul className="list-disc list-inside text-xs leading-relaxed text-slate-700 space-y-1.5">
                      {rtlData.guruKelasProgram?.map((prog, idx) => (
                        <li key={idx} className="marker:text-indigo-605">
                          <span className="font-medium">{prog}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 4 Tema Kokurikuler Interaktif (Fitur Wajib!) */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <span>✨</span> Tepat 4 Tema Kegiatan Kokurikuler Kreatif Interaktif
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rtlData.coCurricularThemes?.map((theme, idx) => {
                      const isLit = theme.category?.toLowerCase() === "literasi" || idx % 2 === 0;
                      return (
                        <div key={idx} className="p-4 bg-white border border-slate-150 rounded-xl shadow-xs flex flex-col justify-between">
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
                    <CheckCircle2 className="w-4 h-4 text-emerald-650" /> Kebijakan Taktis Madrasah Pendukung
                  </span>
                  <ul className="list-disc list-inside text-xs leading-relaxed font-semibold space-y-1">
                    {rtlData.tacticalPolicies?.map((pol, idx) => (
                      <li key={idx}>{pol}</li>
                    ))}
                  </ul>
                </div>

                {/* Sign ttd */}
                <div className="flex justify-end pt-4 font-bold text-slate-800 text-xs text-right pr-6">
                  <div>
                    <p>Kepala Madrasah Ibtidaiyah,</p>
                    <div className="h-12"></div>
                    <p className="underline font-bold">{headmasterName}</p>
                    <p className="text-[10px] text-slate-450 font-medium">NIP. 197806122005011002</p>
                  </div>
                </div>
              </div>

              {/* Action utilities */}
              <div className="flex justify-center gap-2">
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-2 select-none cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak Dokumen RTL
                </button>
                <button
                  onClick={handleGenerateRTL}
                  disabled={isGenerating}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-2 select-none cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" /> Muat Ulang Analisis AI
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
