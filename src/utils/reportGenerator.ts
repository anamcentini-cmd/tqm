import { HasilUjian, Guru, HistoryRTL } from "../types";

export function getKategoriKognitif(mapel: string, nilai: number): { teks: string; warna: string; deskripsi: string } {
  if (mapel === "Literasi") {
    if (nilai >= 80) {
      return {
        teks: "Pemahaman Utuh",
        warna: "#10b981", // Emerald
        deskripsi: "Siswa telah mencapai pemahaman utuh pada seluruh aspek literasi kognitif dasar sekolah dasar.",
      };
    } else if (nilai >= 60) {
      return {
        teks: "Pemahaman Sebagian",
        warna: "#f59e0b", // Amber
        deskripsi: "Siswa mengenali pesan dasar teks namun masih memerlukan bimbingan mendeduksi informasi implisit.",
      };
    } else {
      return {
        teks: "Perlu Stimulus Intensif",
        warna: "#ef4444", // Red
        deskripsi: "Siswa memerlukan bimbingan klinis terstruktur intensif untuk mengenal penggabungan suku kata.",
      };
    }
  } else {
    // Numerasi
    if (nilai >= 80) {
      return {
        teks: "Mahir",
        warna: "#10b981",
        deskripsi: "Siswa menunjukkan kelancaran penuh dalam berpikir kritis logis matematika kuantitatif.",
      };
    } else if (nilai >= 60) {
      return {
        teks: "Cakap",
        warna: "#f59e0b",
        deskripsi: "Siswa mampu mengaplikasikan operasi hitung aritmatika dasar namun berjuang di pemecahan soal cerita.",
      };
    } else {
      return {
        teks: "Perlu Pendampingan Khusus",
        warna: "#ef4444",
        deskripsi: "Siswa memerlukan instruksi pendampingan khusus berbasis media konkret harian.",
      };
    }
  }
}

export function downloadSingleReportWord(h: HasilUjian, madrasahName: string, headmasterName: string) {
  const kat = getKategoriKognitif(h.mapel, h.nilai);
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
  <head>
    <title>Raport Hasil Asesmen Diagnotik - ${h.namaSiswa}</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #1e293b; }
      .kop-table { width: 100%; border-collapse: collapse; border-bottom: 3px double #064e3b; margin-bottom: 20px; }
      .kop-text { text-align: center; }
      .kop-title { font-size: 14px; font-weight: bold; color: #064e3b; letter-spacing: 0.5px; }
      .kop-sub { font-size: 11px; color: #475569; }
      .document-title { text-align: center; font-size: 14px; font-weight: bold; margin-top: 15px; margin-bottom: 20px; text-transform: uppercase; color: #0f172a; }
      
      .info-table { width: 100%; margin-bottom: 20px; border-collapse: collapse; }
      .info-table td { padding: 4px; font-size: 11px; vertical-align: top; }
      .info-label { font-weight: bold; width: 160px; color: #334155; }
      
      .sub-title { font-size: 12px; font-weight: bold; border-left: 3px solid #064e3b; padding-left: 8px; color: #0f172a; margin-top: 20px; margin-bottom: 10px; text-transform: uppercase; }
      
      .score-box { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; margin-bottom: 15px; border-radius: 6px; }
      .score-grid { width: 100%; border-collapse: collapse; }
      .score-cell-val { font-size: 24px; font-weight: bold; color: #064e3b; text-align: center; width: 33%; }
      .score-cell-kat { text-align: center; width: 33%; }
      .score-badge { font-weight: bold; padding: 4px 8px; border-radius: 4px; color: #ffffff; }
      .score-cell-comp { font-size: 11px; text-align: center; width: 33%; color: #475569; }
      
      .narasi-box { background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 15px; border-radius: 6px; font-size: 11px; color: #064e3b; line-height: 1.5; text-align: justify; }
      
      .sig-table { width: 100%; margin-top: 40px; border-collapse: collapse; }
      .sig-table td { font-size: 11px; width: 50%; }
    </style>
  </head>
  <body>
    <table class="kop-table">
      <tr>
        <td class="kop-text">
          <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
          <p class="kop-title" style="font-size: 12px; margin-top: 2px;">KANTOR KEMENTERIAN AGAMA KABUPATEN / KOTA</p>
          <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 2px;">${madrasahName.toUpperCase()}</p>
          <p class="kop-sub" style="margin-top: 4px;">Penyelenggara Kurikulum Merdeka Pendidikan Madrasah Dasar Ibtidaiyah Digital</p>
        </td>
      </tr>
    </table>

    <div class="document-title">
      RAPORT HASIL KEGIATAN ASESMEN DIAGNOSTIK KOGNITIF AWAL<br/>
      <span style="font-size: 11px; font-weight: normal; text-transform: capitalize; color: #475569;">Tahun Ajaran: 2025/2026 • Semester Ganjil</span>
    </div>

    <table class="info-table">
      <tr>
        <td class="info-label">Nama Lengkap Siswa</td>
        <td style="width: 10px;">:</td>
        <td style="font-weight: bold; color: #0f172a;">${h.namaSiswa}</td>
        <td class="info-label" style="padding-left: 40px;">Mata Pelajaran</td>
        <td style="width: 10px;">:</td>
        <td><strong>${h.mapel}</strong></td>
      </tr>
      <tr>
        <td class="info-label">Jenjang Sekolah / Kelas</td>
        <td>:</td>
        <td>Madrasah Ibtidaiyah / Kelas ${h.kelasSiswa}</td>
        <td class="info-label" style="padding-left: 40px;">Nama Asesmen</td>
        <td>:</td>
        <td>${h.namaUjian}</td>
      </tr>
      <tr>
        <td class="info-label">Status Kelulusan / Sesi</td>
        <td>:</td>
        <td><span style="color: #16a34a; font-weight: bold;">Tuntas Dinilai</span></td>
        <td class="info-label" style="padding-left: 40px;">Tanggal Pengerjaan</td>
        <td>:</td>
        <td>${h.tanggalSelesai}</td>
      </tr>
    </table>

    <div class="sub-title">I. HASIL PENILAIAN SKOR & TINGKAT KOGNITIF SISWA</div>
    <div class="score-box">
      <table class="score-grid">
        <tr>
          <td class="score-cell-val">
            <span style="font-size: 11px; font-weight: normal; color: #64748b; display: block; margin-bottom: 2px;">Skor Capaian Akademik</span><br/>
            <strong>${h.nilai} / 100</strong>
          </td>
          <td class="score-cell-kat">
            <span style="font-size: 11px; font-weight: normal; color: #64748b; display: block; margin-bottom: 2px;">Kategori Fase Kognitif</span><br/>
            <span style="background-color: ${kat.warna}; color: #ffffff; padding: 6px 12px; font-weight: bold; border-radius: 4px; font-size: 11px;">
              ${kat.teks.toUpperCase()}
            </span>
          </td>
          <td class="score-cell-comp">
            <span style="font-size: 11px; font-weight: normal; color: #64748b; display: block; margin-bottom: 2px;">Komposisi Lembar Kerja</span><br/>
            <b>${h.benar} Jawaban Benar</b><br/>
            <span style="color: #94a3b8; font-size: 10px;">dari total soal terdistribusi</span>
          </td>
        </tr>
      </table>
    </div>

    <div class="sub-title">II. ANATOMI DIAGNOSIS & REKOMENDASI PROFIL GURU</div>
    <div class="narasi-box">
      <p style="margin-top: 0; font-weight: bold; color: #14532d; font-size: 11.5px; border-bottom: 1px dashed #bbf7d0; padding-bottom: 4px; margin-bottom: 8px;">Deskripsi Narasi Kompetensi (Hasil Olah Analisis Kecerdasan AI Kemenag):</p>
      ${h.deskripsiKompetensi}
    </div>

    <div class="sub-title">III. PEDOMAN TINDAK LANJUT LEVEL kognitif</div>
    <table style="width: 100%; border-collapse: collapse; font-size: 10px; margin-top: 10px;">
      <thead>
        <tr style="background-color: #f1f5f9;">
          <th style="border: 1px solid #cbd5e1; padding: 6px; width: 40%; text-align: left;">Kategori Fase</th>
          <th style="border: 1px solid #cbd5e1; padding: 6px; width: 60%; text-align: left;">Rekomendasi Strategi Pendekatan Guru MI</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            <strong>Pemahaman Utuh / Mahir (80 - 100)</strong>
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            Pembelajaran diferensiasi pengayaan. Siswa diperbantukan sebagai tutor sebaya kelas untuk menerangkan pendeduksian logis di hadapan kawan-kawan.
          </td>
        </tr>
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            <strong>Pemahaman Sebagian / Cakap (60 - 79)</strong>
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            Pembelajaran inti reguler madrasah dengan penambahan fokus pendalaman kosa kata majemuk dan pembiasaan literasi matematika dalam game visual harian.
          </td>
        </tr>
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            <strong>Stimulus Intensif / Pendampingan Khusus (&lt; 60)</strong>
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 6px;">
            Klinik privat prapembelajaran. Siswa didampingi secara taktis menggunakan kartu suku kata bergambar (Flashcards) atau alat peraga numerik semi konkret.
          </td>
        </tr>
      </tbody>
    </table>

    <table class="sig-table">
      <tr>
        <td style="vertical-align: top;">
          <p style="margin-bottom: 40px;">Mengetahui Orang Tua / Wali Siswa,</p>
          <p style="font-weight: bold; text-decoration: underline;">____________________________</p>
          <p style="color: #64748b; font-size: 9px;">Tandatangan Orangtua Wali</p>
        </td>
        <td style="text-align: right; vertical-align: top;">
          <p style="margin-bottom: 4px;">Ditetapkan di: Madrasah Dasar</p>
          <p style="margin-bottom: 40px;">Pada Tanggal: ${dateFormatted}</p>
          <p style="font-weight: bold; text-decoration: underline; color: #0f172a;">${headmasterName}</p>
          <p style="color: #64748b; font-size: 9px;">NIP / Kepala Madrasah Ibtidaiyah</p>
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  const blob = new Blob(['\ufeff' + header], {
    type: 'application/msword'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  document.body.appendChild(a);
  a.href = url;
  a.download = `Raport_Diag_Siswa_${h.namaSiswa.replace(/\s+/g, "_")}.doc`;
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printSingleReportPDF(h: HasilUjian, madrasahName: string, headmasterName: string) {
  const kat = getKategoriKognitif(h.mapel, h.nilai);
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak Raport Hasil Diagnostik Kognitif - ${h.namaSiswa}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { 
          font-family: 'Segoe UI', Arial, sans-serif; 
          color: #1e293b; 
          line-height: 1.5; 
          font-size: 11px;
          margin: 0;
          padding: 0;
        }
        .kop-table { 
          width: 100%; 
          border-bottom: 4px double #064e3b; 
          padding-bottom: 15px; 
          margin-bottom: 25px; 
          border-collapse: collapse;
        }
        .kop-text { text-align: center; }
        .kop-title { font-size: 16px; font-weight: 800; color: #064e3b; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }
        .kop-sub { font-size: 10px; color: #475569; margin: 3px 0 0 0; font-weight: 500; }
        
        .document-title { 
          text-align: center; 
          font-size: 13px; 
          font-weight: 800; 
          margin: 20px 0; 
          text-transform: uppercase; 
          color: #0f172a;
          letter-spacing: 0.3px;
        }
        .document-title span {
          font-size: 11px;
          font-weight: normal;
          text-transform: none;
          color: #64748b;
          display: block;
          margin-top: 4px;
        }

        .info-table { 
          width: 100%; 
          margin-bottom: 25px; 
          border-collapse: collapse;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }
        .info-table td { 
          padding: 8px 12px; 
          font-size: 10.5px; 
          vertical-align: top;
          border-bottom: 1px solid #f1f5f9;
        }
        .info-label { font-weight: 700; width: 140px; color: #475569; }
        
        .section-title { 
          font-size: 11.5px; 
          font-weight: 800; 
          color: #0f172a; 
          border-left: 4px solid #064e3b; 
          padding-left: 8px; 
          margin: 25px 0 12px 0;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        .score-box { 
          background-color: #ffffff; 
          border: 1px solid #cbd5e1; 
          padding: 18px; 
          margin-bottom: 20px; 
          border-radius: 8px;
        }
        .score-grid { width: 100%; border-collapse: collapse; }
        .score-cell { vertical-align: middle; }
        .score-val { font-size: 28px; font-weight: 900; color: #064e3b; }
        .score-badge { 
          background-color: ${kat.warna}; 
          color: #ffffff; 
          padding: 6px 14px; 
          font-weight: 850; 
          border-radius: 6px; 
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: inline-block;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .score-comp { font-size: 10.5px; color: #475569; line-height: 1.4; }
        
        .narasi-box { 
          background-color: #f0fdf4; 
          border: 1px solid #bbf7d0; 
          padding: 16px; 
          border-radius: 8px; 
          font-size: 11px; 
          color: #14532d; 
          line-height: 1.6; 
          text-align: justify;
          box-shadow: inset 0 1px 0 rgba(255,255,255,0.5);
        }
        
        .recom-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          font-size: 10px;
        }
        .recom-table th {
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          padding: 8px;
          text-align: left;
          font-weight: 700;
          color: #334155;
        }
        .recom-table td {
          border: 1px solid #cbd5e1;
          padding: 8px;
          vertical-align: top;
          line-height: 1.4;
        }

        .sig-table { 
          width: 100%; 
          margin-top: 40px; 
          border-collapse: collapse; 
          page-break-inside: avoid;
        }
        .sig-table td { font-size: 11px; width: 50%; vertical-align: top; }
      </style>
    </head>
    <body>
      <table class="kop-table">
        <tr>
          <td class="kop-text">
            <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
            <p class="kop-title" style="font-size: 11px; margin-top: 3px; font-weight: 700;">DIREKTORAT JENDERAL PENDIDIKAN ISLAM / KANWIL KEMENAG</p>
            <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 3px;">${madrasahName.toUpperCase()}</p>
            <p class="kop-sub">Sistem Pendataan & Evaluasi Diagnostik Digital Terakreditasi Kementerian Agama</p>
          </td>
        </tr>
      </table>

      <div class="document-title">
        RAPORT LAPORAN HASIL ASESMEN DIAGNOSTIK KOGNITIF AWAL
        <span>Tahun Pelajaran: 2025/2026 • Semester Ganjil</span>
      </div>

      <table class="info-table">
        <tr>
          <td class="info-label">Nama Lengkap Siswa</td>
          <td style="width: 10px;">:</td>
          <td><strong style="color: #0f172a; font-size: 11px;">${h.namaSiswa}</strong></td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Mata Pelajaran</td>
          <td style="width: 10px;">:</td>
          <td><strong>${h.mapel}</strong></td>
        </tr>
        <tr>
          <td class="info-label">Jenjang Pendidikan / Kelas</td>
          <td>:</td>
          <td>Madrasah Ibtidaiyah / Kelas ${h.kelasSiswa}</td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Materi Asesmen</td>
          <td>:</td>
          <td>${h.namaUjian}</td>
        </tr>
        <tr>
          <td class="info-label">Status Penilaian</td>
          <td>:</td>
          <td><span style="color: #15803d; font-weight: 700;">✓ Tuntas Tersertifikasi AI</span></td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Tanggal Pelaksanaan</td>
          <td>:</td>
          <td>${h.tanggalSelesai}</td>
        </tr>
      </table>

      <div class="section-title">I. Hasil Penilaian Capaian & Kategori tingkat Kognitif</div>
      <div class="score-box">
        <table class="score-grid">
          <tr>
            <td class="score-cell" style="width: 35%;">
              <span style="font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; display: block; margin-bottom: 3px;">Skor Capaian Akademis</span>
              <strong class="score-val">${h.nilai}</strong> <span style="font-size: 14px; font-weight: 700; color: #94a3b8;">/ 100</span>
            </td>
            <td class="score-cell" style="width: 35%; text-align: center;">
              <span style="font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; display: block; margin-bottom: 6px;">Kategori Penguasaan</span>
              <span class="score-badge">${kat.teks}</span>
            </td>
            <td class="score-cell" style="width: 30%; font-size: 10.5px; line-height: 1.4; color: #475569; padding-left: 15px; border-left: 1px solid #cbd5e1;">
              <span style="font-size: 9.5px; text-transform: uppercase; font-weight: 700; color: #64748b; display: block; margin-bottom: 3px;">Lembar Jawaban</span>
              <strong>${h.benar}</strong> Jawaban Benar<br/>
              <strong>${h.salah}</strong> Jawaban Salah
            </td>
          </tr>
        </table>
      </div>

      <div class="section-title">II. Diagnosis Narasi Profil Kompetensi Siswa</div>
      <div class="narasi-box">
        <strong style="font-size: 11px; display: block; border-bottom: 1px dashed #bbf7d0; padding-bottom: 5px; margin-bottom: 8px;">Uraian Kompetensi Khusus Siswa:</strong>
        ${h.deskripsiKompetensi}
      </div>

      <div class="section-title">III. Panduan Tindak Lanjut Pasca Evaluasi (Kelas Berbantuan)</div>
      <table class="recom-table">
        <thead>
          <tr>
            <th style="width: 35%;">Kategori Kognitif</th>
            <th style="width: 65%;">Strategi Rekomendasi Guru & Orangtua Wali</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Pemahaman Utuh / Mahir (80-100)</strong></td>
            <td>Melakukan diferensiasi pengayaan soal yang menantang (HOTS). Menugaskan siswa sebagai tutor sebaya bagi temannya di pojok baca/kelompok berhitung.</td>
          </tr>
          <tr>
            <td><strong>Pemahaman Sebagian / Cakap (60-79)</strong></td>
            <td>Belajar reguler disertai latihan penguatan mingguan. Guru merancang sesi tanya jawab interaktif matematika riil atau rangkuman cerita 10 menit sesudah madrasah.</td>
          </tr>
          <tr>
            <td><strong>Stimulus Intensif / Pendampingan Khusus (&lt;60)</strong></td>
            <td>Pemberian pengulangan konsep prapembelajaran dengan visualisasi konkret. Membagi kelompok kecil atau menuntun kata demi kata di program inkubator literasi dasar.</td>
          </tr>
        </tbody>
      </table>

      <table class="sig-table">
        <tr>
          <td>
            <p>Mengetahui,</p>
            <p style="margin-bottom: 55px;">Orang Tua / Wali Siswa</p>
            <p style="font-weight: 700; text-decoration: underline;">____________________________</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">Tanda Tangan & Nama Terang</p>
          </td>
          <td style="text-align: right;">
            <p>Ditetapkan di: Madrasah Dasar</p>
            <p style="margin-bottom: 55px;">Pada tanggal: ${dateFormatted}</p>
            <p style="font-weight: 700; text-decoration: underline; color: #0f172a;">${headmasterName}</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">Kepala Madrasah / Guru Pembina</p>
          </td>
        </tr>
      </table>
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
        
        // Custom printing fallback swap
        const printContainer = document.createElement("div");
        printContainer.id = "temp-single-raport-print";
        printContainer.innerHTML = htmlContent;
        
        const style = document.createElement("style");
        style.id = "temp-print-style-single";
        style.innerHTML = `
          @media print {
            body > *:not(#temp-single-raport-print) {
              display: none !important;
            }
            #temp-single-raport-print {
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
}

// ==========================================
// 1. GURU PERSONAL RECOMMENDATION EXPORTS
// ==========================================

export function downloadGuruRekomendasiWord(
  guru: Guru,
  scores: { pedagogik: number; budayaKerja: number; sosial: number },
  triggers: string[],
  completedCount: number,
  averageScore: string,
  madrasahName: string,
  headmasterName: string
) {
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isPedLow = scores.pedagogik <= 3.5 || triggers.includes("PEDAGOGIK");
  const isBudLow = scores.budayaKerja <= 3.5 || triggers.includes("BUDAYA_KERJA");
  const isSosLow = scores.sosial <= 3.5 || triggers.includes("SOSIAL");

  const pedBadge = isPedLow ? "PERLU PENINGKATAN" : "SANGAT OPTIMAL";
  const budBadge = isBudLow ? "PERLU PENINGKATAN" : "BUDAYA UNGGUL";
  const sosBadge = isSosLow ? "PERLU BIMBINGAN" : "SANGAT HARMONIS";

  const pedColor = isPedLow ? "#f59e0b" : "#10b981";
  const budColor = isBudLow ? "#ef4444" : "#10b981";
  const sosColor = isSosLow ? "#f59e0b" : "#10b981";

  const pedText = isPedLow
    ? "Anda harus terus meningkatkan pemahaman pedagogik dan inovasi modul ajar berdiferensiasi. Disarankan untuk memprioritaskan pemetaan keragaman kognitif awal siswa MIS AL-JIHAD agar materi ramah bagi seluruh tingkatan anak didik."
    : "Kualitas pedagogis dan penguasaan teknik pengajaran Anda sangat mumpuni. Pertahankan konsistensi mengajar aktif.";

  const budText = isBudLow
    ? "Anda disarankan memantapkan komitmen budaya kerja pendidik meliputi disiplin waktu, tertib administrasi mengajar murni, dan tidak menunda penyusunan modul kelas sebelum jadwal KBM madrasah berlangsung."
    : "Etika pelayanan, integritas, dan ketertiban administrasi mengajar Anda termasuk sangat disiplin, teliti, serta tertata dengan baik.";

  const sosText = isSosLow
    ? "Disarankan untuk meningkatkan jembatan relasi yang Islami dengan siswa serta wali murid. Upayakan menghindari reaksi emosional spontan ketika menjumpai kedisiplinan murid yang kurang sesuai."
    : "Bimbingan rohani yang lembut, inklusi Islami, serta keakraban interaksi sosial Anda kepada guru sebaya dan wali asuh teladan berjalan istimewa.";

  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
  <head>
    <title>Evaluasi Diri Pendidik - ${guru.nama}</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #1e293b; }
      .kop-table { width: 100%; border-collapse: collapse; border-bottom: 3px double #064e3b; margin-bottom: 20px; }
      .kop-text { text-align: center; }
      .kop-title { font-size: 14px; font-weight: bold; color: #064e3b; letter-spacing: 0.5px; }
      .kop-sub { font-size: 11px; color: #475569; }
      .document-title { text-align: center; font-size: 13px; font-weight: bold; margin-top: 15px; margin-bottom: 20px; text-transform: uppercase; color: #0f172a; }
      
      .info-table { width: 100%; margin-bottom: 20px; border-collapse: collapse; }
      .info-table td { padding: 4px; font-size: 11px; vertical-align: top; }
      .info-label { font-weight: bold; width: 160px; color: #334155; }
      
      .sub-title { font-size: 12px; font-weight: bold; border-left: 3px solid #064e3b; padding-left: 8px; color: #0f172a; margin-top: 20px; margin-bottom: 10px; text-transform: uppercase; }
      
      .domain-box { background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 12px; margin-bottom: 15px; border-radius: 6px; }
      .list-item { font-size: 11px; margin-bottom: 4px; }
      
      .sig-table { width: 100%; margin-top: 40px; border-collapse: collapse; }
      .sig-table td { font-size: 11px; width: 50%; }
    </style>
  </head>
  <body>
    <table class="kop-table">
      <tr>
        <td class="kop-text">
          <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
          <p class="kop-title" style="font-size: 12px; margin-top: 2px;">KANTOR KEMENTERIAN AGAMA KABUPATEN / KOTA</p>
          <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 2px;">${madrasahName.toUpperCase()}</p>
          <p class="kop-sub" style="margin-top: 4px;">Penyelenggara Penilaian & Sistem Evaluasi Mandiri Terintegrasi Mutu Pendidik</p>
        </td>
      </tr>
    </table>

    <div class="document-title">
      LAPORAN HASIL EVALUASI DIRI & REKOMENDASI PENGEMBANGAN PERSONAL GURU<br/>
      <span style="font-size: 11px; font-weight: normal; text-transform: none; color: #475569;">Berdasarkan Hasil Analisis Logika Asesmen Terintegrasi AI</span>
    </div>

    <table class="info-table">
      <tr>
        <td class="info-label">Nama Lengkap Guru</td>
        <td style="width: 10px;">:</td>
        <td style="font-weight: bold; color: #0f172a;">${guru.nama}</td>
        <td class="info-label" style="padding-left: 45px;">Penugasan Utama</td>
        <td style="width: 10px;">:</td>
        <td><strong>${guru.mapelInduk}</strong></td>
      </tr>
      <tr>
        <td class="info-label">NIP / ID Pendidik</td>
        <td>:</td>
        <td>${guru.nip}</td>
        <td class="info-label" style="padding-left: 45px;">Agenda Disisakan</td>
        <td>:</td>
        <td>${completedCount} Refleksi Selesai</td>
      </tr>
      <tr>
        <td class="info-label">Rencana Mutu Guru</td>
        <td>:</td>
        <td><span style="color: #15803d; font-weight: bold;">RTL Personal Terintegrasi</span></td>
        <td class="info-label" style="padding-left: 45px;">Rerata Skor Evaluasi</td>
        <td>:</td>
        <td><strong>${averageScore} / 5.0</strong></td>
      </tr>
    </table>

    <div class="sub-title">I. ANALISIS DOMAIN KOMPETENSI MANDIRI</div>

    <div class="domain-box">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="font-weight: bold; font-size: 11.5px; color: #0f172a; padding-bottom: 5px;">1. METODE & PEDAGOGIK</td>
          <td style="text-align: right; padding-bottom: 5px;">
            <span style="background-color: ${pedColor}; color: #ffffff; padding: 2px 8px; font-weight: bold; font-size: 10px; border-radius: 4px;">
              ${pedBadge} (Skor: ${scores.pedagogik}/5.0)
            </span>
          </td>
        </tr>
      </table>
      <p style="font-size: 11px; color: #334155; margin-top: 5px; text-align: justify;">${pedText}</p>
      <p style="font-[10.5px]; font-weight: bold; color: #0d9488; margin-top: 10px; margin-bottom: 4px;">Panduan Penanganan Tindak Lanjut:</p>
      <ul style="margin: 0; padding-left: 15px;">
        ${
          isPedLow
            ? '<li class="list-item"><b>Berdiferensiasi:</b> Sediakan buku bacaan 3 tingkat pemahaman ditiap bab kelas.</li><li class="list-item"><b>Aktif:</b> Menyisipkan minimal 1 alat peraga visual di tiap mata pelajaran dasar.</li>'
            : '<li class="list-item">Menjadi mentor sejawat untuk penulisan praktik belajar interaktif yang berdiferensiasi.</li><li class="list-item">Memperluas kuesioner asesmen diagnostik di kelas asuhan.</li>'
        }
      </ul>
    </div>

    <div class="domain-box">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="font-weight: bold; font-size: 11.5px; color: #0f172a; padding-bottom: 5px;">2. BUDAYA KERJA & ETOS</td>
          <td style="text-align: right; padding-bottom: 5px;">
            <span style="background-color: ${budColor}; color: #ffffff; padding: 2px 8px; font-weight: bold; font-size: 10px; border-radius: 4px;">
              ${budBadge} (Skor: ${scores.budayaKerja}/5.0)
            </span>
          </td>
        </tr>
      </table>
      <p style="font-size: 11px; color: #334155; margin-top: 5px; text-align: justify;">${budText}</p>
      <p style="font-[10.5px]; font-weight: bold; color: #059669; margin-top: 10px; margin-bottom: 4px;">Panduan Penanganan Tindak Lanjut:</p>
      <ul style="margin: 0; padding-left: 15px;">
        ${
          isBudLow
            ? '<li class="list-item"><b>Batas RPP:</b> Selesaikan perangkat ajar minimal 3 hari sebelum tatap muka KBM.</li><li class="list-item"><b>Integritas:</b> Sisihkan waktu 15 menit pagi hari untuk check-in sarana dhuha & kelas.</li>'
            : '<li class="list-item">Mengantar ketertiban administrasi kurikulum madrasah bersama tim jajaran Kamad.</li><li class="list-item">Pertahankan catatan disiplin serta memodernisasi presensi mandiri.</li>'
        }
      </ul>
    </div>

    <div class="domain-box">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="font-weight: bold; font-size: 11.5px; color: #0f172a; padding-bottom: 5px;">3. INTERAKSI SOSIAL EMOSIONAL</td>
          <td style="text-align: right; padding-bottom: 5px;">
            <span style="background-color: ${sosColor}; color: #ffffff; padding: 2px 8px; font-weight: bold; font-size: 10px; border-radius: 4px;">
              ${sosBadge} (Skor: ${scores.sosial}/5.0)
            </span>
          </td>
        </tr>
      </table>
      <p style="font-size: 11px; color: #334155; margin-top: 5px; text-align: justify;">${sosText}</p>
      <p style="font-[10.5px]; font-weight: bold; color: #db2777; margin-top: 10px; margin-bottom: 4px;">Panduan Penanganan Tindak Lanjut:</p>
      <ul style="margin: 0; padding-left: 15px;">
        ${
          isSosLow
            ? '<li class="list-item"><b>Relasi:</b> Buka sesi coaching ringan 10 menit ditiap akhir pekan berasas kasih spiritual.</li><li class="list-item"><b>Sinergi:</b> Adakan grup komunikasi transparan & sopansantun bersama orang tua asuh secara berkala.</li>'
            : '<li class="list-item">Menginisiasi Parenting Day madrasah guna sosialisasi kurikulum ramah emosi.</li><li class="list-item">Membagikan model ice-breaking spiritual terfavorit bagi guru junior.</li>'
        }
      </ul>
    </div>

    <table class="sig-table">
      <tr>
        <td style="vertical-align: top;">
          <p style="margin-bottom: 45px;">Diverifikasi oleh Guru Pendidik,</p>
          <p style="font-weight: bold; text-decoration: underline;">${guru.nama}</p>
          <p style="color: #64748b; font-size: 9px;">NIP/NUPTK: ${guru.nip || "-"}</p>
        </td>
        <td style="text-align: right; vertical-align: top;">
          <p style="margin-bottom: 4px;">Ditetapkan di: Kaliuda</p>
          <p style="margin-bottom: 45px;">Tanggal cetak: ${dateFormatted}</p>
          <p style="font-weight: bold; text-decoration: underline; color: #0f172a;">${headmasterName}</p>
          <p style="color: #64748b; font-size: 9px;">Kepala Madrasah MIS AL-JIHAD</p>
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  const blob = new Blob(['\ufeff' + header], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  document.body.appendChild(a);
  a.href = url;
  a.download = `Sistem_Evaluasi_Guru_${guru.nama.replace(/\s+/g, "_")}.doc`;
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printGuruRekomendasiPDF(
  guru: Guru,
  scores: { pedagogik: number; budayaKerja: number; sosial: number },
  triggers: string[],
  completedCount: number,
  averageScore: string,
  madrasahName: string,
  headmasterName: string
) {
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const isPedLow = scores.pedagogik <= 3.5 || triggers.includes("PEDAGOGIK");
  const isBudLow = scores.budayaKerja <= 3.5 || triggers.includes("BUDAYA_KERJA");
  const isSosLow = scores.sosial <= 3.5 || triggers.includes("SOSIAL");

  const pedBadge = isPedLow ? "PERLU PENINGKATAN" : "SANGAT OPTIMAL";
  const budBadge = isBudLow ? "PERLU PENINGKATAN" : "BUDAYA UNGGUL";
  const sosBadge = isSosLow ? "PERLU BIMBINGAN" : "SANGAT HARMONIS";

  const pedColor = isPedLow ? "#f59e0b" : "#10b981";
  const budColor = isBudLow ? "#ef4444" : "#10b981";
  const sosColor = isSosLow ? "#f59e0b" : "#10b981";

  const pedText = isPedLow
    ? "Anda harus terus meningkatkan pemahaman pedagogik dan inovasi modul ajar berdiferensiasi. Disarankan untuk memprioritaskan pemetaan keragaman kognitif awal siswa MIS AL-JIHAD agar materi ramah bagi seluruh tingkatan anak didik."
    : "Kualitas pedagogis dan penguasaan teknik pengajaran Anda sangat mumpuni. Pertahankan konsistensi mengajar aktif.";

  const budText = isBudLow
    ? "Anda disarankan memantapkan komitmen budaya kerja pendidik meliputi disiplin waktu, tertib administrasi mengajar murni, dan tidak menunda penyusunan modul kelas sebelum jadwal KBM madrasah berlangsung."
    : "Etika pelayanan, integritas, dan ketertiban administrasi mengajar Anda termasuk sangat disiplin, teliti, serta tertata dengan baik.";

  const sosText = isSosLow
    ? "Disarankan untuk meningkatkan jembatan relasi yang Islami dengan siswa serta wali murid. Upayakan menghindari reaksi emosional spontan ketika menjumpai kedisiplinan murid yang kurang sesuai."
    : "Bimbingan rohani yang lembut, inklusi Islami, serta keakraban interaksi sosial Anda kepada guru sebaya dan wali asuh teladan berjalan istimewa.";

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Hasil Evaluasi Mutu & Rekomendasi Guru - ${guru.nama}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { 
          font-family: 'Segoe UI', Arial, sans-serif; 
          color: #1e293b; 
          line-height: 1.5; 
          font-size: 11px;
          margin: 0;
          padding: 0;
        }
        .kop-table { 
          width: 100%; 
          border-bottom: 4px double #064e3b; 
          padding-bottom: 12px; 
          margin-bottom: 20px; 
          border-collapse: collapse;
        }
        .kop-text { text-align: center; }
        .kop-title { font-size: 15px; font-weight: 800; color: #064e3b; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }
        .kop-sub { font-size: 9.5px; color: #475569; margin: 3px 0 0 0; font-weight: 500; }
        
        .document-title { 
          text-align: center; 
          font-size: 12.5px; 
          font-weight: 800; 
          margin: 15px 0; 
          text-transform: uppercase; 
          color: #0f172a;
          letter-spacing: 0.3px;
        }
        .document-title span {
          font-size: 10.5px;
          font-weight: normal;
          text-transform: none;
          color: #64748b;
          display: block;
          margin-top: 4px;
        }

        .info-table { 
          width: 100%; 
          margin-bottom: 20px; 
          border-collapse: collapse;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }
        .info-table td { 
          padding: 8px 12px; 
          font-size: 10px; 
          vertical-align: top;
          border-bottom: 1px solid #f1f5f9;
        }
        .info-label { font-weight: 700; width: 140px; color: #475569; }
        
        .section-title { 
          font-size: 11px; 
          font-weight: 800; 
          color: #0f172a; 
          border-left: 4px solid #064e3b; 
          padding-left: 8px; 
          margin: 20px 0 10px 0;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        .domain-box { 
          background-color: #ffffff; 
          border: 1px solid #cbd5e1; 
          padding: 14px; 
          margin-bottom: 15px; 
          border-radius: 8px;
        }
        .domain-header { width: 100%; border-collapse: collapse; }
        .domain-title { font-size: 11px; font-weight: 700; color: #064e3b; }
        .domain-badge { 
          background-color: var(--badge-bg); 
          color: #ffffff; 
          padding: 4px 10px; 
          font-weight: 800; 
          border-radius: 4px; 
          font-size: 9.5px;
          text-transform: uppercase;
          display: inline-block;
        }
        .list-item { font-size: 10px; margin-bottom: 3.5px; }

        .sig-table { 
          width: 100%; 
          margin-top: 35px; 
          border-collapse: collapse; 
          page-break-inside: avoid;
        }
        .sig-table td { font-size: 11px; width: 50%; vertical-align: top; }
      </style>
    </head>
    <body>
      <table class="kop-table">
        <tr>
          <td class="kop-text">
            <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
            <p class="kop-title" style="font-size: 11px; margin-top: 3px; font-weight: 700;">DIREKTORAT JENDERAL PENDIDIKAN ISLAM / KANWIL KEMENAG</p>
            <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 3px;">${madrasahName.toUpperCase()}</p>
            <p class="kop-sub">Sistem Evaluasi Mandiri Terintegrasi & Pengawasan Kinerja Pendidik Profesional</p>
          </td>
        </tr>
      </table>

      <div class="document-title">
        LAPORAN HASIL EVALUASI DIRI GURU & DESKRIPSI REKOMENDASI PENGEMBANGAN MUTU
        <span>Sistem Pelaporan Mandiri Berbasis Pengolahan Algoritma & Model Mutu Terstruktur</span>
      </div>

      <table class="info-table">
        <tr>
          <td class="info-label">Nama Lengkap Guru</td>
          <td style="width: 10px;">:</td>
          <td><strong style="color: #0f172a; font-size: 10.5px;">${guru.nama}</strong></td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Mata Pelajaran Induk</td>
          <td style="width: 10px;">:</td>
          <td><strong>${guru.mapelInduk}</strong></td>
        </tr>
        <tr>
          <td class="info-label">NIP / KPP Pendidik</td>
          <td>:</td>
          <td>${guru.nip}</td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Refleksi Selesai</td>
          <td>:</td>
          <td>${completedCount} Agenda Refleksi</td>
        </tr>
        <tr>
          <td class="info-label">Status Analisis</td>
          <td>:</td>
          <td><span style="color: #15803d; font-weight: 700;">✓ Optimal Sesuai Kuesioner</span></td>
          <td class="info-label" style="border-left: 1px solid #e2e8f0; padding-left: 15px;">Rerata Skor Personal</td>
          <td>:</td>
          <td><strong>${averageScore} / 5.0</strong></td>
        </tr>
      </table>

      <div class="section-title">Hasil Analisis per Domain Kompetensi</div>

      <div class="domain-box">
        <table class="domain-header">
          <tr>
            <td class="domain-title" style="color: #0d9488;">1. METODE & PEDAGOGIK GURU</td>
            <td style="text-align: right;">
              <span class="domain-badge" style="background-color: ${pedColor};">${pedBadge} (Skor: ${scores.pedagogik}/5.0)</span>
            </td>
          </tr>
        </table>
        <p style="margin: 8px 0; text-align: justify; color: #475569;">${pedText}</p>
        <span style="font-weight: 700; color: #0d9488; display: block; margin-bottom: 4px;">Panduan Tindak Lanjut Nyata (Rencana Aksi):</span>
        <ul style="margin: 0; padding-left: 15px; color: #334155;">
          ${
            isPedLow
              ? '<li class="list-item"><b>Berdiferensiasi:</b> Sediakan buku bacaan 3 tingkat pemahaman ditiap bab kelas.</li><li class="list-item"><b>Aktif:</b> Menyisipkan minimal 1 alat peraga visual di tiap mata pelajaran dasar.</li>'
              : '<li class="list-item">Menjadi mentor sejawat untuk penulisan praktik belajar interaktif yang berdiferensiasi.</li><li class="list-item">Memperluas kuesioner asesmen diagnostik di kelas asuhan.</li>'
          }
        </ul>
      </div>

      <div class="domain-box">
        <table class="domain-header">
          <tr>
            <td class="domain-title" style="color: #059669;">2. BUDAYA KERJA & INTEGRITAS ETOS</td>
            <td style="text-align: right;">
              <span class="domain-badge" style="background-color: ${budColor};">${budBadge} (Skor: ${scores.budayaKerja}/5.0)</span>
            </td>
          </tr>
        </table>
        <p style="margin: 8px 0; text-align: justify; color: #475569;">${budText}</p>
        <span style="font-weight: 700; color: #059669; display: block; margin-bottom: 4px;">Panduan Tindak Lanjut Nyata (Rencana Aksi):</span>
        <ul style="margin: 0; padding-left: 15px; color: #334155;">
          ${
            isBudLow
              ? '<li class="list-item"><b>Batas RPP:</b> Selesaikan perangkat ajar minimal 3 hari sebelum tatap muka KBM.</li><li class="list-item"><b>Integritas:</b> Sisihkan waktu 15 menit pagi hari untuk check-in sarana dhuha & kelas.</li>'
              : '<li class="list-item">Mengantar ketertiban administrasi kurikulum madrasah bersama tim jajaran Kamad.</li><li class="list-item">Pertahankan catatan disiplin serta memodernisasi presensi mandiri.</li>'
          }
        </ul>
      </div>

      <div class="domain-box" style="page-break-inside: avoid;">
        <table class="domain-header">
          <tr>
            <td class="domain-title" style="color: #db2777;">3. INTERAKSI SOSIAL EMOSIONAL</td>
            <td style="text-align: right;">
              <span class="domain-badge" style="background-color: ${sosColor};">${sosBadge} (Skor: ${scores.sosial}/5.0)</span>
            </td>
          </tr>
        </table>
        <p style="margin: 8px 0; text-align: justify; color: #475569;">${sosText}</p>
        <span style="font-weight: 700; color: #db2777; display: block; margin-bottom: 4px;">Panduan Tindak Lanjut Nyata (Rencana Aksi):</span>
        <ul style="margin: 0; padding-left: 15px; color: #334155;">
          ${
            isSosLow
              ? '<li class="list-item"><b>Relasi:</b> Buka sesi coaching ringan 10 menit ditiap akhir pekan berasas kasih spiritual.</li><li class="list-item"><b>Sinergi:</b> Adakan grup komunikasi transparan & sopansantun bersama orang tua asuh secara berkala.</li>'
              : '<li class="list-item">Menginisiasi Parenting Day madrasah guna sosialisasi kurikulum ramah emosi.</li><li class="list-item">Membagikan model ice-breaking spiritual terfavorit bagi guru junior.</li>'
          }
        </ul>
      </div>

      <table class="sig-table">
        <tr>
          <td>
            <p>Mengetahui,</p>
            <p style="margin-bottom: 55px;">Guru yang Dievaluasi</p>
            <p style="font-weight: 700; text-decoration: underline;">${guru.nama}</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">NIP / ID Pendidik</p>
          </td>
          <td style="text-align: right;">
            <p>Ditetapkan di: Kaliuda</p>
            <p style="margin-bottom: 55px;">Pada tanggal: ${dateFormatted}</p>
            <p style="font-weight: 700; text-decoration: underline; color: #0f172a;">${headmasterName}</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">Kepala Madrasah MIS AL-JIHAD / Otoritas Pembina</p>
          </td>
        </tr>
      </table>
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
        console.error("Print failed on iframe fallback swap initiated:", e);
        const printContainer = document.createElement("div");
        printContainer.id = "temp-guru-recom-print";
        printContainer.innerHTML = htmlContent;
        
        const style = document.createElement("style");
        style.id = "temp-style-guru-recom";
        style.innerHTML = `
          @media print {
            body > *:not(#temp-guru-recom-print) { display: none !important; }
            #temp-guru-recom-print { display: block !important; }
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
}

// ==========================================
// 2. RTL KAMAD (RECOMMENDATION HISTORY) EXPORTS
// ==========================================

export function downloadRtlKamadWord(
  item: HistoryRTL,
  madrasahName: string,
  headmasterName: string
) {
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hasKamadProg = item.recommendation?.kepalaMadrasahProgram?.length > 0;
  const hasGuruProg = item.recommendation?.guruKelasProgram?.length > 0;
  const hasTactProg = item.recommendation?.tacticalPolicies?.length > 0;
  const hasCoProg = item.recommendation?.coCurricularThemes?.length > 0;

  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
  <head>
    <title>Rencana Tindak Lanjut Kamad - Sesi ${item.tanggal}</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #1e293b; }
      .kop-table { width: 100%; border-collapse: collapse; border-bottom: 3px double #064e3b; margin-bottom: 20px; }
      .kop-text { text-align: center; }
      .kop-title { font-size: 14px; font-weight: bold; color: #064e3b; letter-spacing: 0.5px; }
      .kop-sub { font-size: 11px; color: #475569; }
      .document-title { text-align: center; font-size: 13px; font-weight: bold; margin-top: 15px; margin-bottom: 20px; text-transform: uppercase; color: #0f172a; }
      
      .info-table { width: 100%; margin-bottom: 20px; border-collapse: collapse; }
      .info-table td { padding: 6px; font-size: 11px; vertical-align: top; border: 1px solid #cbd5e1; }
      .info-label { font-weight: bold; background-color: #f1f5f9; color: #334155; }
      
      .sub-title { font-size: 12px; font-weight: bold; border-left: 3px solid #064e3b; padding-left: 8px; color: #0f172a; margin-top: 20px; margin-bottom: 15px; text-transform: uppercase; }
      
      .prog-box { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; margin-bottom: 15px; border-radius: 6px; }
      .list-item { font-size: 11px; margin-bottom: 5px; text-align: justify; }
      .theme-box { background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px; border-radius: 4px; margin-bottom: 8px; }
      
      .sig-table { width: 100%; margin-top: 40px; border-collapse: collapse; }
      .sig-table td { font-size: 11px; width: 50%; }
    </style>
  </head>
  <body>
    <table class="kop-table">
      <tr>
        <td class="kop-text">
          <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
          <p class="kop-title" style="font-size: 12px; margin-top: 2px;">KANTOR KEMENTERIAN AGAMA KABUPATEN / KOTA</p>
          <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 2px;">${madrasahName.toUpperCase()}</p>
          <p class="kop-sub" style="margin-top: 4px;">Penyusun Rencana Mutu & Dokumen Hasil Penanganan Asesmen Diagnostik Digital</p>
        </td>
      </tr>
    </table>

    <div class="document-title">
      DOKUMEN RENCANA TINDAK LANJUT RESMI KEPALA MADRASAH (RTL KAMAD)<br/>
      <span style="font-size: 11px; font-weight: normal; text-transform: none; color: #475569;">Berdasarkan Hasil Analisis Evaluasi Mutu & Diagnostik Pembelajaran</span>
    </div>

    <table class="info-table">
      <tr>
        <td class="info-label" style="width: 180px;">Sesi / Tanggal Refleksi</td>
        <td><strong>${item.tanggal}</strong></td>
        <td class="info-label" style="width: 180px;">Madrasah / Lokasi</td>
        <td>${madrasahName}</td>
      </tr>
      <tr>
        <td class="info-label">Jumlah Murid Diases</td>
        <td><strong>${item.summaryStats?.totalStudents || 0} Murid</strong></td>
        <td class="info-label">Rata-rata Skor Capaian</td>
        <td><strong>${item.summaryStats?.averageScore || 0}%</strong></td>
      </tr>
      <tr>
        <td class="info-label">Rentang Nilai Tertinggi</td>
        <td><strong>${item.summaryStats?.maxScore || 100}%</strong></td>
        <td class="info-label">Rentang Nilai Terendah</td>
        <td><strong>${item.summaryStats?.minScore || 0}%</strong></td>
      </tr>
      <tr>
        <td class="info-label">Otoritas Penandatangan</td>
        <td>${item.headmasterName || headmasterName}</td>
        <td class="info-label">Status Penerbitan</td>
        <td><span style="color: #16a34a; font-weight: bold;">Resmi / Berkekuatan Instruksi</span></td>
      </tr>
    </table>

    <div class="sub-title">1. PROGRAM UNGGULAN KEPALA MADRASAH (KAMAD)</div>
    <div class="prog-box" style="border-left: 3px solid #d97706;">
      ${
        hasKamadProg
          ? `<ul style="margin: 0; padding-left: 15px;">
              ${item.recommendation.kepalaMadrasahProgram
                .map((p, idx) => `<li class="list-item"><b>${idx + 1}.</b> ${p}</li>`)
                .join("")}
             </ul>`
          : '<p style="font-size: 11px; color: #64748b; font-style: italic; margin: 0;">Belum ada program unggulan Kamad terdaftar.</p>'
      }
    </div>

    <div class="sub-title">2. INSTRUKSI / ARAHAN TEKNIS GURU KELAS DAN GURU MAPEL</div>
    <div class="prog-box" style="border-left: 3px solid #0d9488;">
      ${
        hasGuruProg
          ? `<ul style="margin: 0; padding-left: 15px;">
              ${item.recommendation.guruKelasProgram
                .map((p, idx) => `<li class="list-item"><b>${idx + 1}.</b> ${p}</li>`)
                .join("")}
             </ul>`
          : '<p style="font-size: 11px; color: #64748b; font-style: italic; margin: 0;">Belum ada instruksi guru kelas terdaftar.</p>'
      }
    </div>

    <div class="sub-title">3. KEBIJAKAN TAKTIS MADRASAH (KURIKULUM)</div>
    <div class="prog-box" style="border-left: 3px solid #dc2626;">
      ${
        hasTactProg
          ? `<ul style="margin: 0; padding-left: 15px;">
              ${item.recommendation.tacticalPolicies
                .map((p) => `<li class="list-item"><b>●</b> ${p}</li>`)
                .join("")}
             </ul>`
          : '<p style="font-size: 11px; color: #64748b; font-style: italic; margin: 0;">Belum ada kebijakan taktis formal.</p>'
      }
    </div>

    <div class="sub-title">4. TEMA PROYEK KOKURIKULER TERPILIH</div>
    ${
      hasCoProg
        ? item.recommendation.coCurricularThemes
            .map(
              (theme) => `
          <div class="theme-box">
            <span style="font-weight: bold; font-size: 11.5px; color: #1e3a8a;">${theme.title}</span> 
            <span style="font-size: 9px; background-color: #dbeafe; color: #1e40af; font-weight: bold; padding: 2px 5px; border-radius: 3px;">
              ${theme.category.toUpperCase()}
            </span>
            <p style="font-size: 10.5px; color: #475569; margin: 4px 0 0 0; text-align: justify;">${theme.description}</p>
          </div>
        `
            )
            .join("")
        : '<p style="font-size: 11px; color: #64748b; font-style: italic; margin: 0; padding-left: 10px;">Belum ada proyek kokurikuler terpakai.</p>'
    }

    <table class="sig-table" style="margin-top: 45px;">
      <tr>
        <td style="vertical-align: top;">
          <p style="margin-bottom: 45px;">Diterima & Disanggupi oleh Pendidik,</p>
          <p style="font-weight: bold; text-decoration: underline;">____________________________</p>
          <p style="color: #64748b; font-size: 9px;">Perwakilan Koordinator Guru Utama</p>
        </td>
        <td style="text-align: right; vertical-align: top;">
          <p style="margin-bottom: 4px;">Ditetapkan di: Kaliuda</p>
          <p style="margin-bottom: 45px;">Tanggal penetapan: ${item.tanggal}</p>
          <p style="font-weight: bold; text-decoration: underline; color: #0f172a;">${item.headmasterName || headmasterName}</p>
          <p style="color: #64748b; font-size: 9px;">Kepala Madrasah MIS AL-JIHAD / NIP Resmi</p>
        </td>
      </tr>
    </table>
  </body>
  </html>`;

  const blob = new Blob(['\ufeff' + header], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  document.body.appendChild(a);
  a.href = url;
  a.download = `Dokumen_RTL_Kamad_${item.tanggal.replace(/\s+/g, "_")}.doc`;
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printRtlKamadPDF(
  item: HistoryRTL,
  madrasahName: string,
  headmasterName: string
) {
  const dateFormatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hasKamadProg = item.recommendation?.kepalaMadrasahProgram?.length > 0;
  const hasGuruProg = item.recommendation?.guruKelasProgram?.length > 0;
  const hasTactProg = item.recommendation?.tacticalPolicies?.length > 0;
  const hasCoProg = item.recommendation?.coCurricularThemes?.length > 0;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Cetak RTL Kepala Madrasah - Sesi ${item.tanggal}</title>
      <style>
        @page { size: A4; margin: 15mm; }
        body { 
          font-family: 'Segoe UI', Arial, sans-serif; 
          color: #1e293b; 
          line-height: 1.5; 
          font-size: 11px;
          margin: 0;
          padding: 0;
        }
        .kop-table { 
          width: 100%; 
          border-bottom: 4px double #064e3b; 
          padding-bottom: 12px; 
          margin-bottom: 20px; 
          border-collapse: collapse;
        }
        .kop-text { text-align: center; }
        .kop-title { font-size: 15px; font-weight: 800; color: #064e3b; margin: 0; text-transform: uppercase; letter-spacing: 0.5px; }
        .kop-sub { font-size: 9.5px; color: #475569; margin: 3px 0 0 0; font-weight: 500; }
        
        .document-title { 
          text-align: center; 
          font-size: 12.5px; 
          font-weight: 800; 
          margin: 15px 0; 
          text-transform: uppercase; 
          color: #0f172a;
          letter-spacing: 0.3px;
        }
        .document-title span {
          font-size: 10.5px;
          font-weight: normal;
          text-transform: none;
          color: #64748b;
          display: block;
          margin-top: 4px;
        }

        .info-table { 
          width: 100%; 
          margin-bottom: 20px; 
          border-collapse: collapse;
          border: 1px solid #cbd5e1;
        }
        .info-table td { 
          padding: 8px 12px; 
          font-size: 10px; 
          vertical-align: top;
          border: 1px solid #cbd5e1;
        }
        .info-label { font-weight: 700; background-color: #f8fafc; color: #475569; }
        
        .section-title { 
          font-size: 11px; 
          font-weight: 800; 
          color: #0f172a; 
          border-left: 4px solid #064e3b; 
          padding-left: 8px; 
          margin: 20px 0 10px 0;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        .prog-box { 
          background-color: #ffffff; 
          border: 1px solid #cbd5e1; 
          padding: 12px; 
          margin-bottom: 12px; 
          border-radius: 6px;
        }
        .list-item { font-size: 10px; margin-bottom: 3.5px; text-align: justify; }

        .theme-box {
          background-color: #f0fdf4;
          border: 1px solid #bbf7d0;
          padding: 10px;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .sig-table { 
          width: 100%; 
          margin-top: 35px; 
          border-collapse: collapse; 
          page-break-inside: avoid;
        }
        .sig-table td { font-size: 11px; width: 50%; vertical-align: top; }
      </style>
    </head>
    <body>
      <table class="kop-table">
        <tr>
          <td class="kop-text">
            <p class="kop-title">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
            <p class="kop-title" style="font-size: 11px; margin-top: 3px; font-weight: 700;">DIREKTORAT JENDERAL PENDIDIKAN ISLAM / KANWIL KEMENAG</p>
            <p class="kop-title" style="font-size: 13px; color: #15803d; margin-top: 3px;">${madrasahName.toUpperCase()}</p>
            <p class="kop-sub">Kepengurusan Mutu Pembelajaran Kurikulum Berdiferensiasi & Hasil Analisis Mandiri Pembina</p>
          </td>
        </tr>
      </table>

      <div class="document-title">
        DOKUMEN RENCANA TINDAK LANJUT RESMI KEPALA MADRASAH (RTL KAMAD)
        <span>Keputusan Resmi Otoritas Berdasarkan Sesi Evaluasi Capaian Akhir</span>
      </div>

      <table class="info-table">
        <tr>
          <td class="info-label" style="width: 25%;">Tanggal Terbit Dokumen</td>
          <td style="width: 25%;"><strong>${item.tanggal}</strong></td>
          <td class="info-label" style="width: 25%;">Tempat & Penyelenggara</td>
          <td style="width: 25%;">${madrasahName}</td>
        </tr>
        <tr>
          <td class="info-label">Jumlah Siswa Diases</td>
          <td><strong>${item.summaryStats?.totalStudents || 0} Murid</strong></td>
          <td class="info-label">Rata-rata Skor Capaian</td>
          <td><strong>${item.summaryStats?.averageScore || 0}%</strong></td>
        </tr>
        <tr>
          <td class="info-label">Batas Skor Tertinggi</td>
          <td><strong>${item.summaryStats?.maxScore || 100}%</strong></td>
          <td class="info-label">Batas Skor Terendah</td>
          <td><strong>${item.summaryStats?.minScore || 0}%</strong></td>
        </tr>
        <tr>
          <td class="info-label">Kepala Madrasah (Otoritas)</td>
          <td>${item.headmasterName || headmasterName}</td>
          <td class="info-label">Status Otoritatif</td>
          <td><span style="color: #15803d; font-weight: 700;">RESMI / WAJIB DIJALANKAN</span></td>
        </tr>
      </table>

      <div class="section-title">1. Program Unggulan Kepala Madrasah (KAMAD)</div>
      <div class="prog-box" style="border-left: 3px solid #d97706;">
        ${
          hasKamadProg
            ? `<ul style="margin: 0; padding-left: 15px; color: #334155;">
                ${item.recommendation.kepalaMadrasahProgram
                  .map((p, idx) => `<li class="list-item"><b>${idx + 1}.</b> ${p}</li>`)
                  .join("")}
               </ul>`
            : '<p style="font-size: 10px; color: #64748b; font-style: italic; margin: 0;">Belum ada program KAMAD terdaftar.</p>'
        }
      </div>

      <div class="section-title">2. Instruksi / Arahan Teknis Guru Kelas dan Guru Mapel</div>
      <div class="prog-box" style="border-left: 3px solid #0d9488;">
        ${
          hasGuruProg
            ? `<ul style="margin: 0; padding-left: 15px; color: #334155;">
                ${item.recommendation.guruKelasProgram
                  .map((p, idx) => `<li class="list-item"><b>${idx + 1}.</b> ${p}</li>`)
                  .join("")}
               </ul>`
            : '<p style="font-size: 10px; color: #64748b; font-style: italic; margin: 0;">Belum ada instruksi guru kelas terdaftar.</p>'
        }
      </div>

      <div class="section-title">3. Kebijakan Taktis Madrasah (Kurikulum)</div>
      <div class="prog-box" style="border-left: 3px solid #dc2626;">
        ${
          hasTactProg
            ? `<ul style="margin: 0; padding-left: 15px; color: #334155;">
                ${item.recommendation.tacticalPolicies
                  .map((p) => `<li class="list-item"><b>●</b> ${p}</li>`)
                  .join("")}
               </ul>`
            : '<p style="font-size: 10px; color: #64748b; font-style: italic; margin: 0;">Belum ada kebijakan taktis terdaftar.</p>'
        }
      </div>

      <div class="section-title" style="page-break-before: auto;">4. Tema Proyek Kokurikuler Terpilih</div>
      ${
        hasCoProg
          ? item.recommendation.coCurricularThemes
              .map(
                (theme) => `
            <div class="theme-box" style="page-break-inside: avoid;">
              <strong style="color: #1e3a8a; font-size: 10.5px;">${theme.title}</strong> 
              <span style="font-size: 8.5px; background-color: #dbeafe; color: #1e40af; font-weight: 700; padding: 1.5px 4px; border-radius: 3px; text-transform: uppercase;">
                ${theme.category}
              </span>
              <p style="margin: 4px 0 0 0; color: #475569; font-size: 10px; text-align: justify;">${theme.description}</p>
            </div>
          `
              )
              .join("")
          : '<p style="font-size: 10px; color: #64748b; font-style: italic; margin: 0; padding-left: 10px;">Belum ada proyek kokurikuler terpakai.</p>'
      }

      <table class="sig-table">
        <tr>
          <td>
            <p>Mengetahui,</p>
            <p style="margin-bottom: 55px;">Guru Penerima Dokumen</p>
            <p style="font-weight: 700; text-decoration: underline;">____________________________</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">Tanda Tangan & Perwakilan Guru</p>
          </td>
          <td style="text-align: right;">
            <p>Ditetapkan di: Kaliuda</p>
            <p style="margin-bottom: 55px;">Pada tanggal: ${item.tanggal}</p>
            <p style="font-weight: 700; text-decoration: underline; color: #0f172a;">${item.headmasterName || headmasterName}</p>
            <p style="font-size: 9px; color: #64748b; margin-top: 3px;">Kepala Madrasah MIS AL-JIHAD / Otoritas Pembina</p>
          </td>
        </tr>
      </table>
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
        console.error("Print failed on iframe fallback swap initiated:", e);
        const printContainer = document.createElement("div");
        printContainer.id = "temp-rtl-kamad-print";
        printContainer.innerHTML = htmlContent;
        
        const style = document.createElement("style");
        style.id = "temp-style-rtl-kamad";
        style.innerHTML = `
          @media print {
            body > *:not(#temp-rtl-kamad-print) { display: none !important; }
            #temp-rtl-kamad-print { display: block !important; }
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
}

