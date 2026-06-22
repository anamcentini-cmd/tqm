import React, { useState } from "react";
import { HasilUjian } from "../types";
import { Calendar, Award, CheckCircle, XCircle, Search, FileText, Download, Printer, Trash2 } from "lucide-react";
import { downloadSingleReportWord, printSingleReportPDF } from "../utils/reportGenerator";

interface AdminLaporanProps {
  hasilList: HasilUjian[];
  hideTableAndDownloads?: boolean;
  onDeleteHasil?: (id: string) => void;
}

export default function AdminLaporan({ hasilList = [], hideTableAndDownloads = false, onDeleteHasil }: AdminLaporanProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHasil, setSelectedHasil] = useState<HasilUjian | null>(null);
  const [selectedKelas, setSelectedKelas] = useState("Semua");
  const [hasilIdToDelete, setHasilIdToDelete] = useState<string | null>(null);

  // Get distinct classes present in the database, sorted numerically
  const distinctClasses = Array.from(new Set(hasilList.map((h) => h.kelasSiswa)))
    .filter(Boolean)
    .sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true }));

  // Dynamic filter by selected class jenjang
  const classFiltered = selectedKelas === "Semua"
    ? hasilList
    : hasilList.filter((h) => h.kelasSiswa === selectedKelas);

  // Search filtering on top of class filtering
  const filteredHasil = classFiltered.filter((h) => {
    return (
      h.namaSiswa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.namaUjian.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // Calculate statistics dynamically for the classFiltered set
  const totalCompleted = classFiltered.length;
  const averageSubmits =
    totalCompleted === 0 ? 0 : Math.round(classFiltered.reduce((acc, curr) => acc + curr.nilai, 0) / totalCompleted);

  // Distribute Literasi & Numerasi stages
  let litUtuh = 0; // 80 - 100
  let litSebagian = 0; // 60 - 79
  let litStimulus = 0; // 0 - 59

  let numMahir = 0; // 80 - 100
  let numCakap = 0; // 60 - 79
  let numPendampingan = 0; // 0 - 59

  let litTotal = 0;
  let numTotal = 0;

  classFiltered.forEach((h) => {
    if (h.mapel === "Literasi") {
      litTotal++;
      if (h.nilai >= 80) litUtuh++;
      else if (h.nilai >= 60) litSebagian++;
      else litStimulus++;
    } else {
      numTotal++;
      if (h.nilai >= 80) numMahir++;
      else if (h.nilai >= 60) numCakap++;
      else numPendampingan++;
    }
  });

  const getPercent = (count: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  const downloadWord = (className: string, data: HasilUjian[], stats: any) => {
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><title>Laporan Hasil Asesmen Diagnotik</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.5; color: #333333; }
      h1 { color: #064e3b; text-align: center; margin-bottom: 5px; }
      h2 { color: #0f172a; border-bottom: 2px solid #064e3b; padding-bottom: 3px; font-size: 14px; margin-top: 25px; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 11px; }
      th { background-color: #f1f5f9; border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-weight: bold; }
      td { border: 1px solid #cbd5e1; padding: 8px; }
      .score-high { color: #16a34a; font-weight: bold; }
      .score-mid { color: #d97706; font-weight: bold; }
      .score-low { color: #dc2626; font-weight: bold; }
      .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px; margin-bottom: 10px; border-radius: 5px; }
    </style>
    </head>
    <body>`;
    
    const footer = `</body></html>`;
    
    let content = `
      <h1 style="color: #064e3b; text-align: center; font-size: 18px;">REKAPITULASI HASIL ASESMEN DIAGNOSTIK KOGNITIF</h1>
      <h3 style="text-align: center; margin-top: 0; color: #475569; font-size: 14px;">Madrasah Ibtidaiyah - Kelas: ${className}</h3>
      <p style="text-align: center; font-size: 10px; color: #64748b;">Diunduh pada: ${new Date().toLocaleString("id-ID")}</p>
      
      <h2>I. RINGKASAN STATISTIK AGREGAT</h2>
      <div class="stat-card">
        <p><strong>Total Sesi Diikuti:</strong> ${stats.totalCompleted} Siswa-Sesi</p>
        <p><strong>Rerata Skor Kelas:</strong> ${stats.averageSubmits}%</p>
      </div>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th style="width: 50%; border: 1px solid #cbd5e1; padding: 8px;">Kategori Kognitif - LITERASI</th>
            <th style="width: 50%; border: 1px solid #cbd5e1; padding: 8px;">Kategori Kognitif - NUMERASI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #cbd5e1; padding: 8px; vertical-align: top;">
              <ul>
                <li>Pemahaman Utuh: ${stats.litUtuh} Siswa (${stats.litUtuhPercent}%)</li>
                <li>Pemahaman Sebagian: ${stats.litSebagian} Siswa (${stats.litSebagianPercent}%)</li>
                <li>Perlu Stimulus Intensif: ${stats.litStimulus} Siswa (${stats.litStimulusPercent}%)</li>
              </ul>
            </td>
            <td style="border: 1px solid #cbd5e1; padding: 8px; vertical-align: top;">
              <ul>
                <li>Mahir: ${stats.numMahir} Siswa (${stats.numMahirPercent}%)</li>
                <li>Cakap: ${stats.numCakap} Siswa (${stats.numCakapPercent}%)</li>
                <li>Perlu Pendampingan Khusus: ${stats.numPendampingan} Siswa (${stats.numPendampinganPercent}%)</li>
              </ul>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>II. DAFTAR EVALUASI & SKOR DETAIL SISWA</h2>
      <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">No</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Nama Siswa</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Kelas</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Mata Pelajaran</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Materi / Nama Ujian</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Benar</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Salah</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Skor</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px; font-weight: bold;">Deskripsi Profil Kognitif</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    data.forEach((h, index) => {
      const isHigh = h.nilai >= 80;
      const isLow = h.nilai < 60;
      const scoreStyle = isHigh ? "color: #16a34a; font-weight: bold;" : isLow ? "color: #dc2626; font-weight: bold;" : "color: #d97706; font-weight: bold;";
      content += `
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">${index + 1}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px;"><strong>${h.namaSiswa}</strong></td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">Kelas ${h.kelasSiswa}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px;">${h.mapel}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px;">${h.namaUjian}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #16a34a;">${h.benar}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; color: #dc2626;">${h.salah}</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; ${scoreStyle}">${h.nilai} / 100</td>
          <td style="border: 1px solid #cbd5e1; padding: 8px; font-size: 10px; line-height: 1.3;">${h.deskripsiKompetensi}</td>
        </tr>
      `;
    });
    
    content += `
        </tbody>
      </table>
      
      <div style="margin-top: 40px; text-align: right; font-size: 12px;">
        <p>Mengetahui,</p>
        <br/><br/><br/>
        <p><strong>Ustadz / Wali Kelas ${className}</strong></p>
      </div>
    `;

    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(header + content + footer);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `Rekap_Nilai_Diagnostik_${className.replace(/\s+/g, "_")}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handlePrintPDF = () => {
    const className = selectedKelas === "Semua" ? "Semua Kelas" : `Kelas ${selectedKelas}`;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Rekap Hasil Asesmen Diagnotik - ${className}</title>
        <style>
          @page { size: A4; margin: 20mm; }
          body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            color: #1e293b; 
            line-height: 1.5; 
            font-size: 11px;
            margin: 0;
            padding: 0;
          }
          .header { 
            text-align: center; 
            border-bottom: 3px double #064e3b; 
            padding-bottom: 12px; 
            margin-bottom: 20px; 
          }
          .header h1 { 
            color: #064e3b; 
            font-size: 18px; 
            margin: 0 0 6px 0; 
            text-transform: uppercase; 
            letter-spacing: 0.5px;
          }
          .header p { margin: 2px 0; color: #475569; font-size: 11px; }
          .meta-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 20px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 12px 16px;
            border-radius: 8px;
          }
          .meta-item { font-size: 10px; }
          .meta-item strong { color: #0f172a; }
          .section-title { 
            font-size: 12px; 
            font-weight: bold; 
            color: #0f172a; 
            border-left: 4px solid #064e3b; 
            padding-left: 8px; 
            margin: 25px 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.3px;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 10px; 
            page-break-inside: auto;
          }
          tr { page-break-inside: avoid; page-break-after: auto; }
          th { 
            background-color: #f1f5f9; 
            border: 1px solid #cbd5e1; 
            color: #334155;
            font-weight: bold; 
            padding: 8px 10px; 
            text-align: left; 
          }
          td { 
            border: 1px solid #cbd5e1; 
            padding: 8px 10px; 
            vertical-align: top;
          }
          .score { font-weight: bold; text-align: right; }
          .score-high { color: #15803d; }
          .score-mid { color: #b45309; }
          .score-low { color: #b91c1c; }
          .footer-sig {
            margin-top: 50px;
            text-align: right;
            page-break-inside: avoid;
          }
          .footer-sig p { margin: 2px 0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Laporan Rekapitulasi Nilai & Analisis Diagnostik</h1>
          <p>Madrasah Ibtidaiyah - Kurikulum Merdeka KOSP Kemenag</p>
          <p style="font-weight: bold; color: #064e3b; margin-top: 4px;">REKAPITULASI DATA: KELAS ${selectedKelas.toUpperCase()}</p>
        </div>

        <div class="meta-info">
          <div class="meta-item">
            <p><strong>Jumlah Sesi Diikuti:</strong> ${totalCompleted} Sesi</p>
            <p><strong>Rerata Skor Akademis:</strong> ${averageSubmits} / 100</p>
          </div>
          <div class="meta-item" style="text-align: right;">
            <p><strong>Tanggal Unduh:</strong> ${new Date().toLocaleDateString("id-ID", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            <p><strong>Status Dokumen:</strong> Sah & Terarsip Otomatis</p>
          </div>
        </div>

        <div class="section-title">I. Pemetaan Distribusi Tingkat Kognitif</div>
        
        <div class="grid-stats" style="display: flex; width: 100%; gap: 20px;">
          <div class="stat-box" style="flex: 1; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px;">
            <h3 style="margin: 0 0 8px 0; font-size: 10px; color: #64748b; text-transform: uppercase;">Distribusi Aspek Literasi</h3>
            <ul class="stat-list" style="list-style: none; padding: 0; margin: 0;">
              <li style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed #f1f5f9; font-size: 10px;">
                <span>Pemahaman Utuh (80-100)</span> <strong>${litUtuh} Siswa (${getPercent(litUtuh, litTotal)}%)</strong>
              </li>
              <li style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed #f1f5f9; font-size: 10px;">
                <span>Pemahaman Sebagian (60-79)</span> <strong>${litSebagian} Siswa (${getPercent(litSebagian, litTotal)}%)</strong>
              </li>
              <li style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 10px;">
                <span>Perlu Stimulus Intensif (&lt;60)</span> <strong>${litStimulus} Siswa (${getPercent(litStimulus, litTotal)}%)</strong>
              </li>
            </ul>
          </div>

          <div class="stat-box" style="flex: 1; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px;">
            <h3 style="margin: 0 0 8px 0; font-size: 10px; color: #64748b; text-transform: uppercase;">Distribusi Aspek Numerasi</h3>
            <ul class="stat-list" style="list-style: none; padding: 0; margin: 0;">
              <li style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed #f1f5f9; font-size: 10px;">
                <span>Mahir (80-100)</span> <strong>${numMahir} Siswa (${getPercent(numMahir, numTotal)}%)</strong>
              </li>
              <li style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px dashed #f1f5f9; font-size: 10px;">
                <span>Cakap (60-79)</span> <strong>${numCakap} Siswa (${getPercent(numCakap, numTotal)}%)</strong>
              </li>
              <li style="display: flex; justify-content: space-between; padding: 4px 0; font-size: 10px;">
                <span>Perlu Pendampingan Khusus (&lt;60)</span> <strong>${numPendampingan} Siswa (${getPercent(numPendampingan, numTotal)}%)</strong>
              </li>
            </ul>
          </div>
        </div>

        <div class="section-title" style="margin-top: 30px;">II. Daftar Nilai & Profil Kognitif Siswa</div>
        <table>
          <thead>
            <tr>
              <th style="width: 5%; font-weight: bold;">No</th>
              <th style="width: 25%; font-weight: bold;">Nama Siswa</th>
              <th style="width: 10%; font-weight: bold;">Kelas</th>
              <th style="width: 15%; font-weight: bold;">Mata Pelajaran</th>
              <th style="width: 15%; font-weight: bold;">Nama Ujian</th>
              <th style="width: 10%; text-align: right; font-weight: bold;">Skor</th>
              <th style="width: 20%; font-weight: bold;">Profil & Analisis Kognitif</th>
            </tr>
          </thead>
          <tbody>
            ${classFiltered.length === 0 ? `
              <tr>
                <td colspan="7" style="text-align: center; color: #94a3b8; font-style: italic; padding: 20px;">
                  Belum ada data evaluasi untuk filter kelas ini.
                </td>
              </tr>
            ` : classFiltered.map((h, i) => {
              const isHigh = h.nilai >= 80;
              const isLow = h.nilai < 60;
              const scoreClass = isHigh ? "score-high" : isLow ? "score-low" : "score-mid";
              return `
                <tr>
                  <td style="text-align: center;">${i + 1}</td>
                  <td><strong>${h.namaSiswa}</strong></td>
                  <td style="text-align: center;">Kelas ${h.kelasSiswa}</td>
                  <td>${h.mapel}</td>
                  <td>${h.namaUjian}</td>
                  <td class="score ${scoreClass}">${h.nilai} / 100</td>
                  <td style="font-size: 9.5px; line-height: 1.3;">${h.deskripsiKompetensi}</td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>

        <div class="footer-sig">
          <p>Ditetapkan di: Madrasah Ibtidaiyah</p>
          <p>Pada Tanggal: ${new Date().toLocaleDateString("id-ID", { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <br/><br/><br/>
          <p><strong>Ustadz / Wali Kelas ${className}</strong></p>
          <p style="font-size: 9px; color: #64748b; margin-top: 4px;">NIP. ___________________________</p>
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
          
          const printContainer = document.createElement("div");
          printContainer.id = "temp-rekap-print";
          printContainer.innerHTML = htmlContent;
          
          const style = document.createElement("style");
          style.id = "temp-print-style-rekap";
          style.innerHTML = `
            @media print {
              body > *:not(#temp-rekap-print) {
                display: none !important;
              }
              #temp-rekap-print {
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

  return (
    <div className="space-y-8 text-slate-805">
      {/* CONTROL & DOWNLOAD PANEL */}
      {!hideTableAndDownloads && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center w-full md:w-auto">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Filter Per Kelas:</label>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value)}
              className="text-xs px-3 py-2 border border-slate-300 bg-white rounded-lg focus:outline-none focus:border-emerald-600 text-slate-700 font-semibold cursor-pointer w-full sm:w-48"
            >
              <option value="Semua">Semua Jenjang Kelas</option>
              {distinctClasses.map((kls) => (
                <option key={kls} value={kls}>
                  Kelas {kls}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={handlePrintPDF}
              disabled={classFiltered.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
            >
              <Printer className="w-3.5 h-3.5" /> Unduh Laporan PDF / Cetak
            </button>
            
            <button
              type="button"
              onClick={() => {
                const stats = {
                  totalCompleted,
                  averageSubmits,
                  litUtuh,
                  litUtuhPercent: getPercent(litUtuh, litTotal),
                  litSebagian,
                  litSebagianPercent: getPercent(litSebagian, litTotal),
                  litStimulus,
                  litStimulusPercent: getPercent(litStimulus, litTotal),
                  numMahir,
                  numMahirPercent: getPercent(numMahir, numTotal),
                  numCakap,
                  numCakapPercent: getPercent(numCakap, numTotal),
                  numPendampingan,
                  numPendampinganPercent: getPercent(numPendampingan, numTotal)
                };
                downloadWord(selectedKelas === "Semua" ? "Semua Kelas" : `Kelas ${selectedKelas}`, classFiltered, stats);
              }}
              disabled={classFiltered.length === 0}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Laporan Word (.doc)
            </button>
          </div>
        </div>
      )}
      {/* 4 Cards Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between h-28">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Total Sesi Diikuti</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-black text-slate-800 leading-none">{totalCompleted}</span>
            <span className="text-xs text-emerald-600 font-bold">Peserta Terdaftar</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between h-28">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Rata-rata Skor MI</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-black text-slate-800 leading-none">{averageSubmits}%</span>
            <span className="text-xs text-amber-600 font-bold">Kategori: Cakap</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between h-28">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Diagnostik Literasi</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-black text-slate-800 leading-none">
              {getPercent(litUtuh, litTotal)}%
            </span>
            <span className="text-[10px] text-teal-605 font-bold uppercase">Pemahaman Utuh</span>
          </div>
        </div>

        <div className="bg-emerald-800 p-6 rounded-xl shadow-sm flex flex-col justify-between h-28 text-white">
          <p className="text-[11px] font-bold text-emerald-100 uppercase tracking-widest">Diagnostik Numerasi</p>
          <div className="flex justify-between items-end">
            <span className="text-3xl font-black leading-none">
              {getPercent(numMahir, numTotal)}%
            </span>
            <span className="text-[10px] text-emerald-200 uppercase font-black">Fase Mahir</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid (Gauges) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Literasi Gauges */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-teal-600 rounded-full"></span> Sebaran Kategori Kognitif Literasi ({litTotal} Siswa)
          </h4>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Pemahaman Utuh (Skor 80-100)</span>
                <span>{litUtuh} Siswa ({getPercent(litUtuh, litTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-teal-600 h-full rounded-full" style={{ width: `${getPercent(litUtuh, litTotal)}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Pemahaman Sebagian (Skor 60-79)</span>
                <span>{litSebagian} Siswa ({getPercent(litSebagian, litTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${getPercent(litSebagian, litTotal)}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Perlu Stimulus Intensif (Skor &lt; 60)</span>
                <span>{litStimulus} Siswa ({getPercent(litStimulus, litTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: `${getPercent(litStimulus, litTotal)}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Numerasi Gauges */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></span> Sebaran Kategori Kognitif Numerasi ({numTotal} Siswa)
          </h4>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Mahir (Skor 80-100)</span>
                <span>{numMahir} Siswa ({getPercent(numMahir, numTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${getPercent(numMahir, numTotal)}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Cakap (Skor 60-79)</span>
                <span>{numCakap} Siswa ({getPercent(numCakap, numTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${getPercent(numCakap, numTotal)}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Perlu Pendampingan Khusus (Skor &lt; 60)</span>
                <span>{numPendampingan} Siswa ({getPercent(numPendampingan, numTotal)}%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: `${getPercent(numPendampingan, numTotal)}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Ledger Table and Search */}
      {!hideTableAndDownloads && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
          <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-slate-700">Tabel Evaluasi & Skor Diagnostik Siswa</h4>
              <p className="text-xs text-slate-400 mt-1">Daftar nilai tuntas yang diarsipkan otomatis setelah sesi selesai.</p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari siswa atau materi ujian..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 w-64 border border-slate-300 rounded-lg text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-6">Nama Siswa / Kelas</th>
                  <th className="py-3 px-4">Nama Ujian</th>
                  <th className="py-3 px-4">Benar / Salah</th>
                  <th className="py-3 px-4">Skor Angka</th>
                  <th className="py-3 px-4">Tanggal Diikuti</th>
                  <th className="py-3 px-4 text-center">Unduh Raport</th>
                  <th className="py-3 px-6 text-right">Laporan Kognitif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHasil.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 italic">
                      Belum ada rekaman nilai masuk dengan filter pencarian tersebut.
                    </td>
                  </tr>
                ) : (
                  filteredHasil.map((h) => {
                    const isHigh = h.nilai >= 80;
                    const isLow = h.nilai < 60;
                    return (
                      <tr key={h.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-800">{h.namaSiswa}</div>
                          <div className="text-[10px] text-slate-400 font-medium">Kelas {h.kelasSiswa}</div>
                        </td>
                        <td className="py-4 px-4 font-medium text-slate-600">{h.namaUjian}</td>
                        <td className="py-4 px-4 text-slate-700">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-0.5 text-emerald-805 font-semibold">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> {h.benar}
                            </span>
                            <span className="flex items-center gap-0.5 text-rose-805 font-semibold">
                              <XCircle className="w-3.5 h-3.5 text-rose-500" /> {h.salah}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-sm font-black ${
                              isHigh ? "text-emerald-600" : isLow ? "text-rose-600" : "text-amber-600"
                            }`}
                          >
                            {h.nilai} / 100
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-500 font-medium">{h.tanggalSelesai}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const m = localStorage.getItem("ais_madrasah_name") || "Madrasah Ibtidaiyah Negeri 1 Cemerlang";
                                const hdm = localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.";
                                printSingleReportPDF(h, m, hdm);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 font-bold uppercase tracking-wider rounded text-[9px] cursor-pointer transition-colors"
                              title="Unduh / Cetak Raport PDF"
                            >
                              <Printer className="w-2.5 h-2.5" /> PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const m = localStorage.getItem("ais_madrasah_name") || "Madrasah Ibtidaiyah Negeri 1 Cemerlang";
                                const hdm = localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.";
                                downloadSingleReportWord(h, m, hdm);
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 font-bold uppercase tracking-wider rounded text-[9px] cursor-pointer transition-colors"
                              title="Unduh Raport MS Word"
                            >
                              <Download className="w-2.5 h-2.5" /> WORD
                            </button>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedHasil(h)}
                              className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 font-bold uppercase tracking-wider rounded text-[10px] cursor-pointer whitespace-nowrap"
                            >
                              Lihat Narasi
                            </button>
                            {onDeleteHasil && (
                              <button
                                onClick={() => setHasilIdToDelete(h.id)}
                                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 font-bold uppercase tracking-wider rounded text-[10px] cursor-pointer transition-colors flex items-center gap-1"
                                title="Hapus Data Evaluasi"
                              >
                                <Trash2 className="w-3 h-3 text-rose-600" /> Hapus
                              </button>
                            )}
                          </div>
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

      {/* Narasi Modal Detail */}
      {selectedHasil && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-200 overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-emerald-950 p-6 text-white border-b border-emerald-900 flex justify-between items-center">
              <div>
                <span className="text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-emerald-850 text-emerald-300">
                  Narasi Diagnostik Otomatis
                </span>
                <h4 className="font-bold text-lg mt-1">{selectedHasil.namaSiswa}</h4>
              </div>
              <button
                onClick={() => setSelectedHasil(null)}
                className="text-white hover:text-slate-200 text-xl font-bold p-1 cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-6hover">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Peta Ujian</span>
                  <p className="font-bold text-slate-800 mt-1">{selectedHasil.namaUjian}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Komposisi Skor</span>
                  <p className="font-black text-emerald-750 text-base mt-1">{selectedHasil.nilai}% ({selectedHasil.benar} Benar)</p>
                </div>
              </div>

              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-405 mb-1.5 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Deskripsi Profil Kognitif
                </span>
                <p className="p-4 bg-emerald-50 text-emerald-900 font-medium text-xs leading-relaxed rounded-xl border border-emerald-100">
                  {selectedHasil.deskripsiKompetensi}
                </p>
              </div>

              {selectedHasil.essayGrades && (
                <div className="space-y-3 pt-2">
                  <span className="block text-[10px] uppercase font-bold text-slate-405 flex items-center gap-1">
                    <span>✍️</span> Hasil Koreksi Otomatis Esai Kognitif ({Object.keys(selectedHasil.essayGrades).length} Soal)
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {Object.entries(selectedHasil.essayGrades).map(([qId, rawGrade]) => {
                      const grade = rawGrade as any;
                      return (
                        <div key={qId} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                          <div className="font-extrabold text-slate-700 leading-snug">Soal: <span className="font-medium text-slate-600">{grade.questionText}</span></div>
                          <div className="grid grid-cols-2 gap-2 text-[10px] pb-1 border-b border-dashed border-slate-200">
                            <div>
                              <span className="text-slate-400 font-bold block">Jawaban Siswa:</span>
                              <span className="text-slate-700 font-bold italic">"{grade.studentAnswer || '(kosong)'}"</span>
                            </div>
                            <div>
                              <span className="text-slate-400 font-bold block">Kunci Pembanding:</span>
                              <span className="text-emerald-700 font-bold italic">"{grade.modelAnswer}"</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[10px] text-emerald-800 font-black">Nilai Esai: {grade.score}/100</span>
                            <span className="text-[10px] text-slate-600 leading-relaxed font-semibold">💡 Koreksi: {grade.feedback}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedHasil(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Tutup Dokumen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {hasilIdToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-200 overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">Konfirmasi Hapus Data</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Apakah Anda yakin ingin menghapus data evaluasi & skor diagnostik siswa ini? Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setHasilIdToDelete(null)}
                  className="flex-1 py-2 bg-slate-105 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onDeleteHasil) {
                      onDeleteHasil(hasilIdToDelete);
                    }
                    setHasilIdToDelete(null);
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
