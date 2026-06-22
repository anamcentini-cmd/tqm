import React, { useState, useEffect } from "react";
import { JadwalRefleksi, Guru, InstrumentConfig } from "../types";
import { 
  ClipboardList, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Search, 
  FileText, 
  Sparkles, 
  User, 
  BookOpen, 
  Activity, 
  TrendingUp, 
  Lightbulb, 
  Zap, 
  X, 
  ChevronRight, 
  Printer,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminEDGAnalysisProps {
  jadwalRefleksiList: JadwalRefleksi[];
  guruList: Guru[];
  instrumentList: InstrumentConfig[];
}

interface EDGAnalysis {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: Array<{
    topic: string;
    targetRole: string;
    description: string;
  }>;
  actionPoints: string[];
}

export default function AdminEDGAnalysis({
  jadwalRefleksiList = [],
  guruList = [],
  instrumentList = []
}: AdminEDGAnalysisProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "LIKERT" | "RATING" | "ESAI">("ALL");
  const [filterDate, setFilterDate] = useState<string>("");
  const [selectedRefId, setSelectedRefId] = useState<string | null>(null);
  const [activeSubmenu, setActiveSubmenu] = useState<"ANALYSIS" | "REKAP_LAPORAN">("ANALYSIS");
  const [selectedReportKey, setSelectedReportKey] = useState<string | null>(null);
  
  // AI States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<EDGAnalysis | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [useCache, setUseCache] = useState(true);

  // Cached analysis
  useEffect(() => {
    const cached = localStorage.getItem("ais_edg_analysis_cache");
    if (cached) {
      try {
        setAnalysisResult(JSON.parse(cached));
      } catch (e) {
        console.error("Failed to parse cached EDG analysis", e);
      }
    }
  }, []);

  // Filter completed and scheduled reflections
  const reflections = jadwalRefleksiList.map((ref) => {
    const matchedGuru = guruList.find((g) => g.id === ref.guruId);
    const matchedInstrument = instrumentList.find(
      (inst) => inst.id === ref.instrumentId || inst.judul === ref.namaAgenda
    );
    return {
      ...ref,
      guru: matchedGuru,
      instrument: matchedInstrument
    };
  });

  const completedReflections = reflections.filter((r) => r.status === "Selesai");
  const pendingReflections = reflections.filter((r) => r.status !== "Selesai");

  const filteredCompleted = completedReflections.filter((ref) => {
    const guruNama = ref.guru?.nama || "Umum / Semua Guru";
    const guruNip = ref.guru?.nip || "";
    const mapel = ref.guru?.mapelInduk || "";
    const agenda = ref.namaAgenda || "";
    const topik = ref.topik || "";
    
    const query = searchTerm.toLowerCase();
    const matchesText = (
      guruNama.toLowerCase().includes(query) ||
      guruNip.toLowerCase().includes(query) ||
      mapel.toLowerCase().includes(query) ||
      agenda.toLowerCase().includes(query) ||
      topik.toLowerCase().includes(query)
    );

    // 2. Type Filter (Likert vs Rating vs Esai)
    const matchesType = 
      filterType === "ALL" || 
      (filterType === "LIKERT" && ref.instrumentType === "LIKERT") ||
      (filterType === "RATING" && ref.instrumentType === "RATING") ||
      (filterType === "ESAI" && ref.instrumentType !== "LIKERT" && ref.instrumentType !== "RATING");

    // 3. Date Filter (tanggal)
    const matchesDate = !filterDate || ref.tanggal === filterDate;

    return matchesText && matchesType && matchesDate;
  });

  // Calculate quantitative (Likert / Rating) average
  let totalLikertScore = 0;
  let likertCount = 0;
  completedReflections.forEach((ref) => {
    if (ref.jawabanInstrument && (ref.instrumentType === "LIKERT" || ref.instrumentType === "RATING")) {
      Object.values(ref.jawabanInstrument).forEach((val) => {
        const num = Number(val);
        if (!isNaN(num)) {
          totalLikertScore += num;
          likertCount++;
        }
      });
    }
  });
  const avgLikert = likertCount > 0 ? (totalLikertScore / likertCount).toFixed(2) : "0.00";

  // Simulate loading steps for AI
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAnalyzing) {
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
      }, 1500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  // Request AI Analysis
  const handleAnalyzeEDG = async () => {
    setIsAnalyzing(true);
    setErrorMsg("");
    setLoadingStep(0);

    const payload = completedReflections.map((ref) => ({
      id: ref.id,
      agenda: ref.namaAgenda,
      guruName: ref.guru?.nama || "Guru Pengajar",
      mapel: ref.guru?.mapelInduk || "Umum",
      kelas: "N/A",
      type: ref.instrumentType || "ESAI",
      answers: ref.jawabanInstrument || {},
      essayNotes: ref.catatanRefleksi || "",
      questions: ref.instrument?.items || []
    }));

    try {
      const response = await fetch("/api/gemini/analyze-edg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evaluations: payload })
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setAnalysisResult(data.analysis);
        localStorage.setItem("ais_edg_analysis_cache", JSON.stringify(data.analysis));
      } else {
        throw new Error(data.error || "Gagal mendapatkan analisis AI");
      }
    } catch (e: any) {
      console.error(e);
      let errMsg = e.message || "Gagal tersambung dengan asisten kecerdasan buatan.";
      if (errMsg.includes("Unexpected token") || errMsg.includes("is not valid JSON") || errMsg.includes("JSON.parse") || errMsg.includes("Unexpected end of JSON")) {
        errMsg = "Fitur AI tidak dapat dijalankan karena aplikasi saat ini di-deploy di GitHub Pages atau platform statis sejenis. Platform ini hanya mendukung file statis (HTML/JS/CSS) dan tidak bisa menjalankan backend server Node.js/Express (server.ts) yang mengelola AI Gemini dan database permanen. Solusi: Harap gunakan tombol 'Deploy' atau 'Share' langsung di Google AI Studio Build untuk menjalankan aplikasi dengan server backend utuh.";
      }
      setErrorMsg(errMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper helper to format Markdown bold text properly without complex full react-markdown parser
  const renderFormattedText = (text: string) => {
    if (!text) return "";
    
    // Split by double asterisks
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, index) => {
      // Every odd element was enclosed in **
      if (index % 2 === 1) {
        return <strong key={index} className="font-exrabold text-emerald-950 bg-emerald-50 px-1 rounded">{part}</strong>;
      }
      return part;
    });
  };

  const selectedRef = reflections.find((r) => r.id === selectedRefId);

  // Group completed reflections by (namaAgenda + tanggal) to make comprehensive report rows
  const agendaReportsMap: Record<string, {
    agendaKey: string;
    namaAgenda: string;
    tanggal: string;
    instrumentType: "LIKERT" | "ESAI" | "RATING";
    instrumentId?: string;
    questions: Array<{ id: string, text: string }>;
    submissions: Array<typeof completedReflections[0]>;
  }> = {};

  completedReflections.forEach((ref) => {
    const key = `${ref.namaAgenda || "General"}_${ref.tanggal || "TanpaTanggal"}`;
    if (!agendaReportsMap[key]) {
      agendaReportsMap[key] = {
        agendaKey: key,
        namaAgenda: ref.namaAgenda || "Sesi Evaluasi",
        tanggal: ref.tanggal || "Belum ditentukan",
        instrumentType: ref.instrumentType || "ESAI",
        instrumentId: ref.instrumentId,
        questions: ref.instrument?.items || [],
        submissions: []
      };
    }
    agendaReportsMap[key].submissions.push(ref);

    // Populate questions if missing and exists in reflection
    if (agendaReportsMap[key].questions.length === 0 && ref.instrument?.items) {
      agendaReportsMap[key].questions = ref.instrument.items;
    }
  });

  const agendaReports = Object.values(agendaReportsMap);

  // Generate beautiful descriptive analysis for the report
  const generateDynamicDescription = (report: typeof agendaReports[0]) => {
    const totalGuru = report.submissions.length;
    const isLikert = report.instrumentType === "LIKERT";
    const isRating = report.instrumentType === "RATING";
    if (isLikert || isRating) {
      const maxScore = isLikert ? 5 : 4;
      const qAverages = report.questions.map(q => {
        let sum = 0;
        let count = 0;
        report.submissions.forEach(s => {
          const val = Number(s.jawabanInstrument?.[q.id]);
          if (!isNaN(val) && val > 0) {
            sum += val;
            count++;
          }
        });
        return {
          id: q.id,
          text: q.text,
          avg: count > 0 ? sum / count : 0,
          count
        };
      }).filter(qa => qa.count > 0);

      let highest = qAverages[0];
      let lowest = qAverages[0];
      let totalScore = 0;
      let totalItems = 0;

      qAverages.forEach(qa => {
        totalScore += qa.avg;
        totalItems++;
        if (highest && qa.avg > highest.avg) highest = qa;
        if (lowest && qa.avg < lowest.avg) lowest = qa;
      });

      const finalAvg = totalItems > 0 ? (totalScore / totalItems) : 0;
      
      let kesimpulan = "";
      let predikat = "";
      const percentageScore = finalAvg / maxScore;
      if (percentageScore >= 0.85) {
        predikat = "SANGAT BAIK";
        kesimpulan = "seluruh guru pengajar telah menunjukkan pemahaman pedagogis yang sangat matang serta implementasi pembelajaran yang sangat inklusif dan interaktif di kelas.";
      } else if (percentageScore >= 0.70) {
        predikat = "BAIK";
        kesimpulan = "pelaksanaan proses pembelajaran dan kompetensi evaluatif rekan guru sudah berjalan optimal dan sesuai dengan standar sasaran madrasah, namun masih terdapat aspek minor yang dapat diimprovisasi.";
      } else if (percentageScore >= 0.50) {
        predikat = "CUKUP";
        kesimpulan = "kompetensi mengajar dan pencapaian instrumen berada dalam taraf cukup layak, membutuhkan pendampingan teknis intensif dari guru senior atau kepala madrasah.";
      } else {
        predikat = "PERLU PENINGKATAN SEGERA";
        kesimpulan = "terdapat kendala administratif atau teknis mendasar dalam implementasi pembelajaran yang membutuhkan intervensi kurikulum dan pelatihan formatif mendalam.";
      }

      return {
        finalAvg: finalAvg.toFixed(2),
        predikat,
        explanation: `Berdasarkan rekapitulasi data evaluasi diri guru (EDG) yang dilaksanakan pada tanggal ${report.tanggal} untuk agenda "${report.namaAgenda}", diperoleh indeks mutu rata-rata sebesar ${finalAvg.toFixed(2)} dari skala ${maxScore}.00, dengan predikat kualitas "${predikat}". Hal ini mengindikasikan bahwa ${kesimpulan}`,
        strengthText: highest ? `Aspek tertinggi yang dicapai guru terletak pada butir instrumen: "${highest.text}" dengan skor rata-rata ${highest.avg.toFixed(2)}. Hal ini menjadi keunggulan kolektif yang perlu dipertahankan.` : "Tidak ada data kekuatan spesifik.",
        weaknessText: lowest ? `Di sisi lain, area yang memerlukan prioritas perhatian terdapat pada butir: "${lowest.text}" dengan skor rata-rata terendah ${lowest.avg.toFixed(2)}. Aspek ini direkomendasikan menjadi topik peninjauan supervisi.` : "Tidak ada data kelemahan spesifik.",
        recommendationsList: [
          `Mengadakan kegiatan diseminasi praktik baik (Sharing Session) dari guru berkinerja unggul terkait aspek: "${highest?.text || 'metodologi'}"`,
          `Fokus pengembangan workshop pendampingan khusus kurikulum untuk meningkatkan pemahaman guru pada indikator: "${lowest?.text || 'evaluasi diri'}"`,
          `Evaluasi berkala terhadap sarana prasarana penunjang aktivitas refleksi tatap muka maupun digital.`
        ]
      };
    } else {
      return {
        finalAvg: "Kualitatif",
        predikat: "TERPENUHI",
        explanation: `Laporan kegiatan berbasis instrumen Isian Esai Bebas untuk agenda "${report.namaAgenda}" pada tanggal ${report.tanggal}. Sebanyak ${totalGuru} orang guru sasaran telah menyampaikan lembar refleksi kualitatif. Secara makro, umpan balik menunjukkan antusiasme yang tinggi serta dedikasi pendidik dalam mengidentifikasi tantangan harian di kelas.`,
        strengthText: "Rekan guru secara aktif mengutarakan solusi kreatif terkait kendala interaksi dengan peserta didik dan pengelolaan suasana belajar.",
        weaknessText: "Tantangan dominan yang diungkapkan meliputi keterbatasan durasi waktu pengisian jurnal harian serta integrasi media ajar berbasis multimedia digital.",
        recommendationsList: [
          "Menyediakan bank contoh rancangan pembelajaran inovatif berbasis digital di perpustakaan madrasah.",
          "Mendokumentasikan masukan esai guru ini sebagai dasar penyusunan program kerja madrasah tahun ajaran baru.",
          "Memberikan apresiasi atas kejujuran umpan balik yang disampaikan pendidik dalam forum refleksi terpandu."
        ]
      };
    }
  };

  const handleDownloadWordReport = (report: typeof agendaReports[0], stats: any) => {
    const totalPendidik = report.submissions.length;
    const isLikert = report.instrumentType === "LIKERT";
    const isRating = report.instrumentType === "RATING";
    
    let questionRows = "";
    report.questions.forEach((q, idx) => {
      let rowDetail = "";
      if (isLikert) {
        const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let sum = 0;
        let cnt = 0;
        report.submissions.forEach(sub => {
          const ans = Number(sub.jawabanInstrument?.[q.id]);
          if (!isNaN(ans) && ans >= 1 && ans <= 5) {
            counts[ans]++;
            sum += ans;
            cnt++;
          }
        });
        const avg = cnt > 0 ? (sum / cnt).toFixed(2) : "0.00";
        rowDetail = `
          <strong>Rata-rata Skor: ${avg} / 5.00 </strong><br/>
          Sangat Setuju (5): ${counts[5]} guru (${cnt > 0 ? Math.round((counts[5]/cnt)*100) : 0}%) | 
          Setuju (4): ${counts[4]} guru (${cnt > 0 ? Math.round((counts[4]/cnt)*100) : 0}%) | 
          Netral / Ragu-Ragu (3): ${counts[3]} guru (${cnt > 0 ? Math.round((counts[3]/cnt)*100) : 0}%) | 
          Tidak Setuju (2): ${counts[2]} guru (${cnt > 0 ? Math.round((counts[2]/cnt)*100) : 0}%) | 
          Sangat Tidak Setuju (1): ${counts[1]} guru (${cnt > 0 ? Math.round((counts[1]/cnt)*100) : 0}%)
        `;
      } else if (isRating) {
        const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
        let sum = 0;
        let cnt = 0;
        report.submissions.forEach(sub => {
          const ans = Number(sub.jawabanInstrument?.[q.id]);
          if (!isNaN(ans) && ans >= 1 && ans <= 4) {
            counts[ans]++;
            sum += ans;
            cnt++;
          }
        });
        const avg = cnt > 0 ? (sum / cnt).toFixed(2) : "0.00";
        rowDetail = `
          <strong>Rata-rata Skor: ${avg} / 4.00 </strong><br/>
          Sangat Baik (4): ${counts[4]} guru (${cnt > 0 ? Math.round((counts[4]/cnt)*100) : 0}%) | 
          Baik (3): ${counts[3]} guru (${cnt > 0 ? Math.round((counts[3]/cnt)*100) : 0}%) | 
          Cukup (2): ${counts[2]} guru (${cnt > 0 ? Math.round((counts[2]/cnt)*100) : 0}%) | 
          Kurang (1): ${counts[1]} guru (${cnt > 0 ? Math.round((counts[1]/cnt)*100) : 0}%)
        `;
      } else {
        const essays: string[] = [];
        report.submissions.forEach(sub => {
          const ans = sub.jawabanInstrument?.[q.id];
          const ansStr = ans !== undefined && ans !== null ? String(ans) : "";
          if (ansStr.trim()) {
            essays.push(`<li><strong>${sub.guru?.nama || "Guru"}:</strong> "${ansStr.trim()}"</li>`);
          }
        });
        rowDetail = essays.length > 0 
          ? `<ul style="margin: 0; padding-left: 15px;">${essays.join("")}</ul>`
          : "<em>Belum ada respon</em>";
      }

      questionRows += `
        <tr>
          <td style="border: 1px solid #cccccc; padding: 10px; font-weight: bold; text-align: center;">${idx + 1}</td>
          <td style="border: 1px solid #cccccc; padding: 10px;">${q.text}</td>
          <td style="border: 1px solid #cccccc; padding: 10px;">${rowDetail}</td>
        </tr>
      `;
    });

    let qualitativeRows = "";
    report.submissions.forEach((sub, sIdx) => {
      qualitativeRows += `
        <div style="margin-bottom: 12px; padding: 12px; border-left: 3px solid #10b981; background-color: #f0fdf4; font-style: italic;">
          <strong>${sub.guru?.nama || "Guru Pengajar"} (${sub.guru?.mapelInduk || "Umum"}) :</strong><br/>
          "${sub.catatanRefleksi || 'Tidak ada catatan khusus tambahan.'}"
        </div>
      `;
    });

    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>Laporan Komprehensif EDG</title>
        <style>
          body { font-family: 'Arial', 'Helvetica', sans-serif; line-height: 1.6; color: #333333; margin: 40px; }
          .kop-madrasah { text-align: center; border-bottom: 4px double #1e293b; padding-bottom: 8px; margin-bottom: 25px; }
          .kop-h1 { font-size: 16pt; font-weight: bold; text-transform: uppercase; margin: 0; color: #1e293b; }
          .kop-h2 { font-size: 12pt; font-weight: bold; margin: 2px 0; text-transform: uppercase; }
          .kop-p { font-size: 9pt; margin: 3px 0; color: #64748b; font-style: italic; }
          .doc-title { font-size: 14pt; font-weight: bold; text-align: center; text-transform: uppercase; color: #064e3b; margin: 30px 0 20px 0; }
          .section-title { font-size: 11pt; font-weight: bold; text-transform: uppercase; color: #064e3b; border-bottom: 1px solid #064e3b; padding-bottom: 4px; margin-top: 30px; margin-bottom: 12px; }
          .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10pt; }
          .meta-table td { padding: 6px; border: 1px solid #dddddd; }
          .meta-table td.label { font-weight: bold; background-color: #f8fafc; width: 30%; color: #334155; }
          .data-table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 9pt; }
          .data-table th { background-color: #064e3b; color: #ffffff; padding: 10px; font-weight: bold; text-align: left; border: 1px solid #dddddd; }
          .data-table td { padding: 8px; border: 1px solid #dddddd; vertical-align: top; }
          .narrative-box { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 6px; font-size: 10pt; text-align: justify; margin-bottom: 15px; }
          .rec-list { margin: 10px 0; padding-left: 20px; font-size: 10pt; }
          .rec-list li { margin-bottom: 6px; }
          .footer-section { margin-top: 50px; font-size: 10pt; text-align: right; }
          .signature-space { height: 70px; }
        </style>
      </head>
      <body>
        <div class="kop-madrasah">
          <div class="kop-h1">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
          <div class="kop-h2">MADRASAH IBTIDAIYAH NEGERI SEJAHTERA INDONESIA</div>
          <div class="kop-p">Sistem Evaluasi Diri Guru (EDG) & Penjaminan Mutu Internal Madrasah</div>
          <div style="font-size: 8pt; color: #94a3b8; font-style: normal; margin-top: 2px;">Jl. Raya Pendidikan No. 74 - Telp (021) 777-5555 - Email: minsejahtera@kemenag.go.id</div>
        </div>

        <div class="doc-title">LAPORAN REKAPITULASI KOMPREHENSIF<br/>EVALUASI DIRI GURU (EDG) GABUNGAN</div>

        <div class="section-title">I. INFORMASI KEGIATAN EVALUASI</div>
        <table class="meta-table">
          <tr>
            <td class="label">Nama Agenda Refleksi</td>
            <td>${report.namaAgenda}</td>
          </tr>
          <tr>
            <td class="label">Tanggal Pelaksanaan</td>
            <td>${report.tanggal}</td>
          </tr>
          <tr>
            <td class="label">Tipe Instrumen Soal</td>
            <td>${isLikert ? "Skala Likert (Pilihan Kualitatif 1-5)" : "Isian Uraian Bebas Esai"}</td>
          </tr>
          <tr>
            <td class="label">Rata-Rata Indeks Mutu</td>
            <td><strong>${stats.finalAvg} / 5.00 (Predikat: ${stats.predikat})</strong></td>
          </tr>
          <tr>
            <td class="label">Jumlah Partisipasi Pendidik</td>
            <td>${totalPendidik} Guru Pengajar MI</td>
          </tr>
        </table>

        <div class="section-title">II. ANALISIS DESKRIPTIF & PENYELARASAN MUTU</div>
        <div class="narrative-box">
          ${stats.explanation}<br/><br/>
          <strong>Analisis Kekuatan:</strong> ${stats.strengthText}<br/><br/>
          <strong>Analisis Hambatan:</strong> ${stats.weaknessText}
        </div>

        <div class="section-title">III. REKOMENDASI TINDAK LANJUT SUPERVISI KLINIS</div>
        <ol class="rec-list">
          ${stats.recommendationsList.map((rec: string) => `<li>${rec}</li>`).join("")}
        </ol>

        <div class="section-title">IV. REKAPITULASI RESPONS DETAIL PER BUTIR SOAL</div>
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 40px; text-align: center;">No.</th>
              <th style="width: 250px;">Butir Instrumen Kuesioner</th>
              <th>Rekapitulasi Tanggapan Dan Rincian Pilihan Jawaban Guru</th>
            </tr>
          </thead>
          <tbody>
            ${questionRows}
          </tbody>
        </table>

        <div class="section-title">V. CATATAN REFLEKTIF KUALITATIF & KOMITMEN GURU SASARAN</div>
        <div style="font-size: 10pt; line-height: 1.5; margin-top: 10px;">
          ${qualitativeRows || "<em>Pendidik tidak melampirkan catatan kualitatif tambahan.</em>"}
        </div>

        <div class="footer-section">
          <p>Jakarta, ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p><strong>Kepala Madrasah Ibtidaiyah Negeri</strong></p>
          <div class="signature-space"></div>
          <p><u>....................................................</u><br/>NIP. ................................................</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Komprehensif_EDG_${report.namaAgenda.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAIAnalysisWord = () => {
    if (!analysisResult) return;

    const formatTextForWord = (text: string) => {
      if (!text) return "";
      return text.replace(/\*\*([\s\S]*?)\*\*/g, '<strong>$1</strong>');
    };

    let strengthsLi = "";
    analysisResult.strengths.forEach((str) => {
      strengthsLi += `<li style="margin-bottom: 8px;">${formatTextForWord(str)}</li>`;
    });

    let weaknessesLi = "";
    analysisResult.weaknesses.forEach((weak) => {
      weaknessesLi += `<li style="margin-bottom: 8px;">${formatTextForWord(weak)}</li>`;
    });

    let recommendationsDivs = "";
    analysisResult.recommendations.forEach((rec) => {
      recommendationsDivs += `
        <div style="margin-bottom: 15px; padding: 12px; border: 1px solid #e2e8f0; border-left: 4px solid #4f46e5; background-color: #f8fafc; border-radius: 6px;">
          <div style="font-weight: bold; font-size: 11pt; color: #1e1b4b; display: flex; justify-content: space-between;">
            <span>Topik: ${formatTextForWord(rec.topic)}</span>
            <span style="font-size: 9pt; background-color: #e0e7ff; color: #3730a3; padding: 2px 6px; border-radius: 4px; font-weight: bold;">Sasaran: ${rec.targetRole}</span>
          </div>
          <div style="font-size: 10pt; color: #475569; margin-top: 5px; line-height: 1.5;">
            ${formatTextForWord(rec.description)}
          </div>
        </div>
      `;
    });

    let actionPointsLi = "";
    analysisResult.actionPoints.forEach((point, idx) => {
      actionPointsLi += `
        <tr style="vertical-align: top;">
          <td style="width: 30px; font-weight: bold; color: #b45309; padding: 6px 0;">${idx + 1}.</td>
          <td style="padding: 6px 0; line-height: 1.5;">${formatTextForWord(point)}</td>
        </tr>
      `;
    });

    const docHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <title>Laporan Ringkasan Eksekutif & Analisis Otomatis AI EDG</title>
        <style>
          body { font-family: 'Arial', 'Helvetica', sans-serif; line-height: 1.6; color: #333333; margin: 40px; }
          .kop-madrasah { text-align: center; border-bottom: 4px double #1e293b; padding-bottom: 8px; margin-bottom: 25px; }
          .kop-h1 { font-size: 16pt; font-weight: bold; text-transform: uppercase; margin: 0; color: #1e293b; }
          .kop-h2 { font-size: 12pt; font-weight: bold; margin: 2px 0; text-transform: uppercase; }
          .kop-p { font-size: 9pt; margin: 3px 0; color: #64748b; font-style: italic; }
          .doc-title { font-size: 14pt; font-weight: bold; text-align: center; text-transform: uppercase; color: #0d9488; margin: 30px 0 20px 0; }
          .section-title { font-size: 11pt; font-weight: bold; text-transform: uppercase; color: #0d9488; border-bottom: 1px solid #0d9488; padding-bottom: 4px; margin-top: 30px; margin-bottom: 12px; }
          .narrative-box { background-color: #f0fdfa; border: 1px solid #ccfbf1; padding: 15px; border-radius: 8px; font-size: 10.5pt; text-align: justify; margin-bottom: 20px; line-height: 1.6; }
          .rec-list { margin: 10px 0; padding-left: 20px; font-size: 10pt; }
          .footer-section { margin-top: 50px; font-size: 10pt; text-align: right; }
          .signature-space { height: 70px; }
        </style>
      </head>
      <body>
        <div class="kop-madrasah">
          <div class="kop-h1">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
          <div class="kop-h2">MADRASAH IBTIDAIYAH NEGERI SEJAHTERA INDONESIA</div>
          <div class="kop-p">Sistem Evaluasi Diri Guru (EDG) & Penjaminan Mutu Internal Madrasah</div>
          <div style="font-size: 8pt; color: #94a3b8; font-style: normal; margin-top: 2px;">Jl. Raya Pendidikan No. 74 - Telp (021) 777-5555 - Email: minsejahtera@kemenag.go.id</div>
        </div>

        <div class="doc-title">REKOMENDASI & LAPORAN RINGKASAN EKSEKUTIF GABUNGAN<br/>HASIL ANALISIS OTOMATIS KECERDASAN BUATAN (AI KOGNITIF) EDG GURU</div>

        <div class="section-title">I. RINGKASAN EKSEKUTIF SINTESIS AI</div>
        <div class="narrative-box">
          ${formatTextForWord(analysisResult.summary)}
        </div>

        <div class="section-title">II. ASPEK KEKUATAN & KEUNGGULAN UTAMA REKAN GURU</div>
        <ul class="rec-list" style="color: #065f46;">
          ${strengthsLi || "<li>Belum ada data kekuatan spesifik terdeteksi.</li>"}
        </ul>

        <div class="section-title">III. HAMBATAN, KENDALA, & PRECEDENT KELEMAHAN DOMINAN</div>
        <ul class="rec-list" style="color: #991b1b;">
          ${weaknessesLi || "<li>Belum ada data kelemahan spesifik terdeteksi.</li>"}
        </ul>

        <div class="section-title">IV. REKOMENDASI TOPIK PELATIHAN DAN PENINGKATAN GURU</div>
        <div style="margin-top: 10px;">
          ${recommendationsDivs || "<p><em>Belum ada usulan topik pelatihan spesifik.</em></p>"}
        </div>

        <div class="section-title">V. AGENDA & RENCANA AKSI KEPALA MADRASAH (ACTION POINTS)</div>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10pt;">
          <tbody>
            ${actionPointsLi || "<tr><td>Belum ada agenda rencana aksi tersusun.</td></tr>"}
          </tbody>
        </table>

        <div class="footer-section">
          <p>Jakarta, ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p><strong>Kepala Madrasah Ibtidaiyah Negeri (Pimpinan Penjaminan Mutu)</strong></p>
          <div class="signature-space"></div>
          <p><u>....................................................</u><br/>NIP. ................................................</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + docHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Analisis_AI_Kognitif_Kemenag_EDG_${new Date().toISOString().substring(0, 10)}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* HEADER SECTION */}
      <div className="bg-emerald-950 p-6 md:p-8 rounded-2xl text-white border border-emerald-900 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-5 scale-150 pointer-events-none">
          <Compass className="w-64 h-64 text-white" />
        </div>
        <div className="space-y-2 relative z-10">
          <span className="inline-block text-[10px] font-black tracking-widest uppercase bg-teal-500 text-slate-950 px-2.5 py-0.5 rounded-full select-none">
            📊 MODUL ANALISIS EDG GURU
          </span>
          <h2 className="text-xl md:text-2xl font-black tracking-tight flex items-center gap-2">
            Hasil Evaluasi Diri Guru (EDG) & Analisis Kognitif AI
          </h2>
          <p className="text-xs text-emerald-205 leading-relaxed max-w-3xl">
            Modul pemetaan kapasitas pedagogik guru MI berdasarkan kuesioner dan catatan refleksi terstruktur harian. 
            Sistem dilengkapi generator kecerdasan kognitif buatan Kemenag RI untuk menyusun arah rekomendasi peningkatan pelayanan mutu mengajar Madrasah.
          </p>
        </div>
        <div className="flex shrink-0 relative z-10">
          <button
            onClick={handleAnalyzeEDG}
            disabled={isAnalyzing}
            className={`px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Sparkles className="w-4 h-4 text-emerald-900 animate-pulse" />
            {isAnalyzing ? "Menganalisis..." : "✨ Regenerasi Hasil Analisis AI"}
          </button>
        </div>
      </div>

      {/* SUBMENU NAVIGATION TABS */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => {
            setActiveSubmenu("ANALYSIS");
            setSelectedReportKey(null);
          }}
          className={`py-3 px-5 text-xs font-black uppercase tracking-wider border-b-2 cursor-pointer transition-all flex items-center gap-1.5 ${
            activeSubmenu === "ANALYSIS"
              ? "border-emerald-600 text-emerald-800 bg-emerald-50/10"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Activity className="w-4 h-4" /> Masukan & Analisis AI
        </button>
        <button
          onClick={() => {
            setActiveSubmenu("REKAP_LAPORAN");
            setSelectedReportKey(null);
          }}
          className={`py-3 px-5 text-xs font-black uppercase tracking-wider border-b-2 cursor-pointer transition-all flex items-center gap-1.5 ${
            activeSubmenu === "REKAP_LAPORAN"
              ? "border-emerald-600 text-emerald-800 bg-emerald-50/10"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <ClipboardList className="w-4 h-4" /> Laporan Rekapitulasi Komprehensif
        </button>
      </div>

      {activeSubmenu === "ANALYSIS" && (
        <>
          {/* DASHBOARD STATS CARD GRID */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-center shrink-0">
            <ClipboardList className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Total Agenda</span>
            <span className="text-xl font-black text-slate-800 leading-none mt-1">{reflections.length} Sesi</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-50 rounded-xl border border-teal-100 flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6 text-teal-600" />
          </div>
          <div>
            <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Telah Refleksi</span>
            <span className="text-xl font-black text-emerald-700 leading-none mt-1">{completedReflections.length} Guru</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl border border-amber-100 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Belum Mengisi</span>
            <span className="text-xl font-black text-amber-600 leading-none mt-1">{pendingReflections.length} Sesi</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Kompetensi Likert</span>
            <span className="text-xl font-black text-indigo-700 leading-none mt-1">{avgLikert} <span className="text-xs text-slate-450 font-bold">/ 5.0</span></span>
          </div>
        </div>
      </div>

      {/* TWO COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: LIST OF COMPLETED EVALUATIONS */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden h-fit flex flex-col">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-teal-600" /> Dokumen Masukan Evaluasi Diri Guru (EDG)
                </h3>
                <p className="text-[10px] text-slate-400">Total {filteredCompleted.length} data masukan terbit</p>
              </div>
              
              {/* Reset button if any filter is active */}
              {(searchTerm || filterType !== "ALL" || filterDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setFilterType("ALL");
                    setFilterDate("");
                  }}
                  className="text-[10px] text-rose-600 hover:text-rose-700 font-extrabold flex items-center gap-1 cursor-pointer transition-colors bg-rose-50 px-2 py-1 rounded border border-rose-100 select-none"
                >
                  Bersihkan Filter ×
                </button>
              )}
            </div>

            {/* Filter Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 1. Text Search Input */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cari guru, mapel, agenda..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-250 rounded-xl focus:outline-none focus:border-teal-500 text-slate-700 font-medium"
                />
              </div>

              {/* 2. Response Type Filter */}
              <div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as "ALL" | "LIKERT" | "RATING" | "ESAI")}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-250 rounded-xl focus:outline-none focus:border-teal-500 text-slate-755 font-bold cursor-pointer"
                >
                  <option value="ALL">Semua Jenis Respons</option>
                  <option value="LIKERT">📊 Kuesioner Likert (Skala 1-5)</option>
                  <option value="RATING">⭐ Skala Rating (Skala 1-4)</option>
                  <option value="ESAI">📝 Isian Esai Bebas</option>
                </select>
              </div>

              {/* 3. Reflection Date Filter */}
              <div className="relative">
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-205 border-slate-250 rounded-xl focus:outline-none focus:border-teal-500 text-slate-755 font-bold cursor-pointer"
                  title="Filter Tanggal Refleksi"
                />
                {filterDate && (
                  <button
                    onClick={() => setFilterDate("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 text-sm font-black"
                    type="button"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {filteredCompleted.length === 0 ? (
              <div className="py-16 text-center text-xs text-slate-400 italic">
                {completedReflections.length === 0 
                  ? "Belum ada guru yang mengisi kuesioner evaluasi diri saat ini." 
                  : "Data guru pencarian Anda tidak ditemukan."
                }
              </div>
            ) : (
              filteredCompleted.map((ref) => {
                const isLikert = ref.instrumentType === "LIKERT";
                const isRating = ref.instrumentType === "RATING";
                return (
                  <div key={ref.id} className="p-4 hover:bg-slate-50/50 transition-colors flex justify-between items-center gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-xs text-teal-950 truncate">
                          {ref.guru?.nama || "Guru Pengajar"}
                        </span>
                        <span className="text-[9px] text-slate-400 font-semibold">•</span>
                        <span className="text-[10px] text-slate-550 font-bold bg-slate-50 px-1.5 py-0.5 border border-slate-200/50 rounded">
                          {ref.guru?.mapelInduk || "Umum"}
                        </span>
                      </div>

                      <div className="text-[10px] font-medium text-slate-500 space-y-0.5">
                        <p><span className="font-extrabold text-slate-650">Agenda:</span> {ref.namaAgenda}</p>
                        <p className="italic text-slate-400">"{ref.topik}"</p>
                      </div>

                      <div className="flex gap-2 items-center flex-wrap">
                        <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border border-indigo-200/50 ${
                          isLikert ? "bg-indigo-50 text-indigo-700" : isRating ? "bg-amber-50 border-amber-200 text-amber-700 border-amber-200/50" : "bg-purple-50 text-purple-700"
                        }`}>
                          {isLikert ? "📊 Kuesioner Likert" : isRating ? "⭐ Skala Rating" : "📝 Isian Esai"}
                        </span>

                        {ref.tanggalSelesai && (
                          <span className="text-[9px] font-mono text-slate-400">
                            Disubmit: {ref.tanggalSelesai}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRefId(ref.id)}
                      className="px-3 py-1.5 border border-slate-250 hover:bg-slate-100 hover:border-slate-350 bg-white font-extrabold text-[10px] text-slate-700 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0 select-none"
                    >
                      Buka Masukan <ChevronRight className="w-3 h-3 text-slate-400" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: AI ANALYSIS HIGHLIGHT PANEL */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden p-6 space-y-6">
            
            {/* AI CARD TOP */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-650 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">Hasil Analisis Otomatis AI</h3>
                  <p className="text-[10px] text-slate-400 leading-normal">Diperbaharui secara real-time dengan sintesis kognitif</p>
                </div>
              </div>

              {analysisResult && !isAnalyzing && (
                <button
                  type="button"
                  onClick={handleDownloadAIAnalysisWord}
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[9px] uppercase tracking-wider rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer select-none shrink-0"
                  title="Unduh Analisis AI Ringkasan Eksekutif (.doc)"
                >
                  💾 Unduh Analisis AI
                </button>
              )}
            </div>

            {/* ERROR DISPLAY */}
            {errorMsg && (
              <div className="p-4 bg-rose-50 border border-rose-150 text-rose-800 text-xs rounded-xl flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Gagal Menganalisis</p>
                  <p className="text-[11px] leading-relaxed select-text">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* LOADING STATE */}
            {isAnalyzing ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-in fade-in duration-200">
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin"></div>
                  <Sparkles className="w-5 h-5 text-teal-500 absolute animate-pulse" />
                </div>
                <div className="space-y-1.5 max-w-xs mx-auto">
                  <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Memproses Analisis AI</p>
                  <div className="h-5 overflow-hidden">
                    <p className="text-[11px] text-slate-450 font-bold transition-transform duration-350 animate-bounce">
                      {[
                        "Menyiapkan data respon kuesioner guru...",
                        "Mengunggah ke AI Kognitif Kemenag...",
                        "Menganalisis kekuatan & kelemahan...",
                        "Merumuskan program saran tindak lanjut..."
                      ][loadingStep]}
                    </p>
                  </div>
                </div>
              </div>
            ) : analysisResult ? (
              
              /* RENDER AI RESULTS */
              <div className="space-y-6 animate-in fade-in duration-300">
                
                {/* 1. EXECUTIVE SUMMARY */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-teal-50 border border-teal-200 text-teal-800 text-[9px] font-black uppercase rounded-md tracking-wider">
                    <BookOpen className="w-3 h-3 text-teal-600" /> Ringkasan Eksekutif
                  </span>
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-700 leading-relaxed font-medium text-justify">
                    {renderFormattedText(analysisResult.summary)}
                  </div>
                </div>

                {/* 2. STRENGTHS */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] font-black uppercase rounded-md tracking-wider">
                    <Zap className="w-3 h-3 text-emerald-600" /> Kekuatan Utama Guru
                  </span>
                  <ul className="space-y-1.5">
                    {analysisResult.strengths.map((str, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-650 font-medium">
                        <span className="text-emerald-500 mt-0.5 select-none shrink-0">✓</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 3. WEAKNESSES */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 border border-rose-200 text-rose-800 text-[9px] font-black uppercase rounded-md tracking-wider">
                    <AlertCircle className="w-3 h-3 text-rose-600" /> Hambatan & Kelemahan Dominan
                  </span>
                  <ul className="space-y-1.5">
                    {analysisResult.weaknesses.map((weak, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-650 font-medium">
                        <span className="text-rose-500 mt-0.5 select-none shrink-0">⚠️</span>
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 4. RECOMMENDATIONS */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-800 text-[9px] font-black uppercase rounded-md tracking-wider">
                    <Compass className="w-3 h-3 text-indigo-600" /> Rekomendasi Program Pelatihan
                  </span>
                  <div className="space-y-3 pt-1">
                    {analysisResult.recommendations.map((rec, idx) => (
                      <div key={idx} className="p-3 bg-indigo-505 border border-indigo-200/10 rounded-xl space-y-1 bg-slate-50/40">
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <h4 className="text-xs font-black text-slate-800">{rec.topic}</h4>
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[8px] font-extrabold rounded uppercase tracking-wider">
                            {rec.targetRole}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{rec.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. ROADMAP ACTION POINTS */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 text-[9px] font-black uppercase rounded-md tracking-wider">
                    <Lightbulb className="w-3 h-3 text-amber-600" /> Agenda Rencana Aksi Kepala Madrasah
                  </span>
                  <ul className="space-y-2">
                    {analysisResult.actionPoints.map((point, idx) => (
                      <li key={idx} className="flex gap-3 text-xs text-slate-650 bg-amber-50/20 border border-amber-200/20 p-2.5 rounded-xl font-medium">
                        <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CACHE INDICATION / PRINT */}
                <div className="flex justify-between items-center pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
                  <span>ℹ️ Laporan analisis berbasis AI Kognitif Kemenag</span>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-1 bg-slate-50 hover:bg-slate-100 p-1 px-2 rounded border border-slate-200 cursor-pointer text-slate-600 select-none font-bold"
                  >
                    <Printer className="w-3 h-3" /> Cetak Hasil Laporan
                  </button>
                </div>

              </div>
            ) : (
              /* EMPTY CHATBOARD */
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-650 flex items-center justify-center mx-auto text-xl">
                  ✨
                </div>
                <div className="space-y-1 max-w-xs mx-auto">
                  <p className="text-xs font-black text-slate-800 uppercase tracking-wider">Belum Ada Analisis AI</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Data masukan belum dianalisis. Tekan tombol di bawah untuk meminta AI menyusun analisis komparasi komprehensif atas pengisian evaluasi diri semua guru.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAnalyzeEDG}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow border-2 border-emerald-550 select-none"
                >
                  Analisis Menggunakan AI Kognitif
                </button>
              </div>
            )}

          </div>
        </div>

      </div>
      </>
      )}


      {activeSubmenu === "REKAP_LAPORAN" && (
        <div className="space-y-6">
          {!selectedReportKey ? (
            /* PART A: DAFTAR LAPORAN REKAPITULASI */
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden animate-in fade-in duration-200">
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                    <ClipboardList className="w-4 h-4 text-emerald-600" /> Laporan Rekapitulasi Komprehensif EDG
                  </h3>
                  <p className="text-[10px] text-slate-400">Pilih agenda evaluasi mandiri guru untuk melihat kompilasi laporan lengkap di madrasah</p>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-150 px-2.5 py-1 rounded-full font-bold">
                  Total {agendaReports.length} Laporan Gabungan
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-400 uppercase font-black text-[9px] tracking-wider">
                      <th className="py-3.5 px-5">Tanggal Pelaksanaan</th>
                      <th className="py-3.5 px-5">Nama Sesi / Agenda Refleksi</th>
                      <th className="py-3.5 px-5">Tipe Instrumen</th>
                      <th className="py-3.5 px-5">Partisipan Guru</th>
                      <th className="py-3.5 px-5 text-right">Langkah Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600 font-semibold">
                    {agendaReports.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-16 text-center text-slate-400 italic font-medium">
                          Belum terdapat berkas data guru pengajar yang terisi lengkap untuk dikompilasi ke laporan.
                        </td>
                      </tr>
                    ) : (
                      agendaReports.map((report) => {
                        const isLikert = report.instrumentType === "LIKERT";
                        const isRating = report.instrumentType === "RATING";
                        return (
                          <tr key={report.agendaKey} className="hover:bg-slate-50/45 transition-colors">
                            <td className="py-4 px-5 font-mono font-bold text-slate-500">{report.tanggal}</td>
                            <td className="py-4 px-5 font-black text-slate-800 text-sm">{report.namaAgenda}</td>
                            <td className="py-4 px-5">
                              <span className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase border tracking-wider shadow-2xs ${
                                isLikert ? "bg-indigo-50 border-indigo-200 text-indigo-700" : isRating ? "bg-amber-50 border-amber-200 text-amber-700" : "bg-purple-50 border-purple-200 text-purple-700"
                              }`}>
                                {isLikert ? "📈 Likert (1-5)" : isRating ? "⭐ Rating (1-4)" : "📝 Esai Kualitatif"}
                              </span>
                            </td>
                            <td className="py-4 px-5">
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-800 font-extrabold text-[10px] rounded-full border border-emerald-100">
                                👥 {report.submissions.length} Pengajar
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <button
                                onClick={() => setSelectedReportKey(report.agendaKey)}
                                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[10px] uppercase tracking-wider rounded-lg shadow-sm transition-all cursor-pointer inline-flex items-center gap-1 shrink-0 select-none"
                              >
                                Lihat Laporan
                              </button>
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
            /* PART B: DETAILED COMPREHENSIVE REPORT FOR SELECTED AGENDA */
            (() => {
              const report = agendaReports.find(r => r.agendaKey === selectedReportKey);
              if (!report) return null;
              const stats = generateDynamicDescription(report);
              const isLikert = report.instrumentType === "LIKERT";
              const isRating = report.instrumentType === "RATING";

              return (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* NAVIGATION HEADER FOR DETAILED REPORT */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-3xs">
                    <button
                      onClick={() => setSelectedReportKey(null)}
                      className="text-xs font-black text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer select-none transition-colors"
                    >
                      ← Kembali ke Daftar Laporan
                    </button>
                    
                    <button
                      onClick={() => handleDownloadWordReport(report, stats)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer select-none"
                    >
                      💾 Unduh Laporan (Word)
                    </button>
                  </div>

                  {/* SUMMARY REPORT PROFILE */}
                  <div className="bg-emerald-950 p-6 md:p-8 rounded-3xl text-white border border-emerald-900 shadow-sm relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2 relative z-10">
                      <span className="inline-block text-[10px] font-black tracking-widest uppercase bg-teal-400 text-slate-950 px-3 py-0.5 rounded-full select-none">
                        LAPORAN REKAPITULASI RESMI EDG
                      </span>
                      <h2 className="text-xl md:text-2xl font-black tracking-tight">{report.namaAgenda}</h2>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-emerald-200 font-semibold pt-1">
                        <p>🗓 Pelaksanaan: <span className="font-bold text-white">{report.tanggal}</span></p>
                        <p>•</p>
                        <p>👥 Total Pengisi: <span className="font-bold text-white">{report.submissions.length} Guru</span></p>
                        <p>•</p>
                        <p>📊 Format Jurnal: <span className="font-bold text-white uppercase">{report.instrumentType === "LIKERT" ? "Likert (Skor 1-5)" : report.instrumentType === "RATING" ? "Rating (Skor 1-4)" : "Uraian Bebas"}</span></p>
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 rounded-2xl shrink-0 text-center min-w-[160px] self-stretch flex flex-col justify-center gap-1">
                      <span className="block text-[9px] text-emerald-200 font-black uppercase tracking-wider leading-none">ID Mutu Rata-Rata</span>
                      <span className="text-2xl font-black text-teal-300 tracking-tight leading-none my-0.5">{stats.finalAvg}</span>
                      <span className="text-[10px] bg-teal-500 text-slate-950 font-black px-2 py-0.5 rounded uppercase tracking-wider">{stats.predikat}</span>
                    </div>
                  </div>

                  {/* DESKRIPSI PENJELASAN & REKOMENDASI BOX */}
                  <div className="bg-gradient-to-br from-emerald-50/40 via-teal-50/10 to-transparent p-6 rounded-3xl border border-emerald-150 shadow-2xs space-y-6 bg-white">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-emerald-800" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest">Deskripsi Penjelasan & Kajian Makro</h3>
                        <p className="text-[9px] text-slate-400 font-semibold leading-none">Sintesis deskriptif formal mutu pengajaran madrasah</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-750 font-medium leading-relaxed text-justify space-y-4 max-w-full">
                      <p>{stats.explanation}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="p-4 bg-emerald-50/50 border border-emerald-150/40 rounded-2xl space-y-2">
                        <span className="text-[9px] font-black uppercase text-emerald-800 tracking-widest flex items-center gap-1">
                          🟢 Analisis Kekuatan Utama Group
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed font-semibold">{stats.strengthText}</p>
                      </div>

                      <div className="p-4 bg-rose-50/50 border border-rose-150/40 rounded-2xl space-y-2">
                        <span className="text-[9px] font-black uppercase text-rose-800 tracking-widest flex items-center gap-1">
                          🔴 Kelemahan & Area Prioritas
                        </span>
                        <p className="text-xs text-slate-700 leading-relaxed font-semibold">{stats.weaknessText}</p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block">
                        Rekomendasi Tindak Lanjut Kepala Madrasah:
                      </span>
                      <ul className="space-y-2">
                        {stats.recommendationsList.map((rec, rIdx) => (
                          <li key={rIdx} className="flex gap-2.5 text-xs text-slate-700 bg-slate-50/70 p-2.5 rounded-xl border border-slate-150/50 font-medium leading-relaxed">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-950 flex items-center justify-center font-black text-[10px] shrink-0 mt-0.5">
                              {rIdx + 1}
                            </span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* RESPONS DETIL PER PERTANYAAN */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-5xs space-y-6">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <div>
                        <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest">
                          📊 Tabulasi Distribusi Jawaban Guru Per Butir Soal
                        </h3>
                        <p className="text-[10px] text-slate-400">Menampilkan sebaran pemilih opsi/tanggapan tertulis pendidik secara komprehensif</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      {report.questions.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Butir pertanyaan untuk instrumen ini tidak terdefinisi.</p>
                      ) : (
                        report.questions.map((item, idx) => {
                          const ansCounts: Record<number, number> = isLikert ? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } : { 1: 0, 2: 0, 3: 0, 4: 0 };
                          let ansSum = 0;
                          let ansCount = 0;
                          const essayResponses: Array<{ guruName: string; answer: string }> = [];

                          report.submissions.forEach(sub => {
                            const ans = sub.jawabanInstrument?.[item.id];
                            if (isLikert || isRating) {
                              const num = Number(ans);
                              const max = isLikert ? 5 : 4;
                              if (!isNaN(num) && num >= 1 && num <= max) {
                                ansCounts[num] = (ansCounts[num] || 0) + 1;
                                ansSum += num;
                                ansCount++;
                              }
                            } else {
                              const ansStr = ans !== undefined && ans !== null ? String(ans) : "";
                              if (ansStr.trim()) {
                                essayResponses.push({
                                  guruName: sub.guru?.nama || "Guru Pengajar",
                                  answer: ansStr.trim()
                                });
                              }
                            }
                          });

                          const questionAvg = ansCount > 0 ? (ansSum / ansCount).toFixed(2) : "0.00";

                          return (
                            <div key={item.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-300 space-y-4">
                              <div className="flex justify-between items-start gap-3 flex-wrap">
                                <div className="flex gap-2">
                                  <span className="font-mono font-black text-xs text-slate-455 mt-0.5">{idx + 1}.</span>
                                  <p className="text-xs font-black text-slate-800 leading-normal max-w-xl">{item.text}</p>
                                </div>
                                {(isLikert || isRating) && (
                                  <span className="text-[10px] bg-indigo-50 text-indigo-800 font-extrabold px-2.5 py-0.5 rounded-full border border-indigo-150 shadow-3xs">
                                    Rata-rata: {questionAvg} / {isLikert ? 5 : 4}.0
                                  </span>
                                )}
                              </div>

                              {isLikert || isRating ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 pt-1">
                                  {(isLikert ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((score) => {
                                    const count = ansCounts[score] || 0;
                                    const pct = ansCount > 0 ? Math.round((count / ansCount) * 100) : 0;
                                    const scoreLabels: Record<number, string> = isLikert ? {
                                      1: "Sangat Tidak Setuju (1)",
                                      2: "Tidak Setuju (2)",
                                      3: "Netral / Ragu-Ragu (3)",
                                      4: "Setuju (4)",
                                      5: "Sangat Setuju (5)"
                                    } : {
                                      1: "Kurang (1)",
                                      2: "Cukup (2)",
                                      3: "Baik (3)",
                                      4: "Sangat Baik (4)"
                                    };
                                    const scoreColors: Record<number, string> = {
                                      1: "bg-rose-500",
                                      2: "bg-amber-500",
                                      3: "bg-sky-400",
                                      4: "bg-teal-500",
                                      5: "bg-emerald-500"
                                    };
 
                                    return (
                                      <div key={score} className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5 flex flex-col justify-between shadow-4xs">
                                        <div className="flex justify-between items-center text-[9px] font-bold text-slate-400">
                                          <span className="truncate">{scoreLabels[score]}</span>
                                          <span className="text-slate-800 font-black shrink-0">{count} Guru</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                            <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${scoreColors[score]}`}></div>
                                          </div>
                                          <span className="text-[9px] font-black text-slate-700 shrink-0">{pct}%</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="space-y-2 pt-1">
                                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Daftar Tanggapan Rekan Kerja ({essayResponses.length} Jawaban):</span>
                                  {essayResponses.length === 0 ? (
                                    <p className="text-[10px] italic text-slate-400 pl-4 py-1">Belum ada tanggapan tertulis untuk butir soal ini.</p>
                                  ) : (
                                    <div className="divide-y divide-slate-150 border border-slate-200 rounded-xl bg-white overflow-hidden max-h-44 overflow-y-auto">
                                      {essayResponses.map((res, rIdx) => (
                                        <div key={rIdx} className="p-3 text-[11px] leading-relaxed">
                                          <div className="flex justify-between items-center mb-1">
                                            <span className="font-extrabold text-slate-755 text-[10px]">{res.guruName}</span>
                                            <span className="text-[8px] bg-purple-50 text-purple-700 font-extrabold px-1.5 py-0.5 rounded">Tanggapan #{rIdx + 1}</span>
                                          </div>
                                          <p className="text-slate-650 italic">"{res.answer}"</p>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* KUALITATIF CORNER */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-5xs space-y-4">
                    <div>
                      <h3 className="text-xs font-black uppercase text-slate-800 tracking-widest">
                        💬 Catatan Reflektif & Komitmen Guru Pengajar
                      </h3>
                      <p className="text-[10px] text-slate-400 font-medium">Umpan balik tertulis ekspresif guru-guru atas proses pembelajaran mandiri mereka</p>
                    </div>

                    <div className="space-y-3">
                      {report.submissions.filter(m => m.catatanRefleksi && m.catatanRefleksi.trim()).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Pendidik tidak melampirkan catatan kualitatif tambahan pada sesi pengisian ini.</p>
                      ) : (
                        report.submissions.filter(m => m.catatanRefleksi && m.catatanRefleksi.trim()).map((sub, sIdx) => (
                          <div key={sub.id} className="p-4 bg-emerald-50/20 border-l-4 border-emerald-500 rounded-r-2xl space-y-1.5 bg-slate-50/50">
                            <span className="block text-xs font-black text-emerald-950">{sub.guru?.nama || "Guru Pengajar"} • <span className="font-semibold text-slate-450">{sub.guru?.mapelInduk || "Umum"}</span></span>
                            <p className="text-xs text-slate-700 italic font-medium leading-relaxed">"{sub.catatanRefleksi}"</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              );
            })()
          )}
        </div>
      )}

      <AnimatePresence>
        {selectedRefId && selectedRef && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              
              {/* MODAL HEADER */}
              <div className="bg-emerald-950 p-6 text-white border-b border-emerald-900 flex justify-between items-start">
                <div className="space-y-1">
                  <span className="inline-block text-[9px] font-black uppercase tracking-wider bg-teal-500 text-slate-950 px-2.0 py-0.5 rounded px-2 select-none">
                    DOKUMEN JAWABAN EVALUASI
                  </span>
                  <h3 className="text-base font-black tracking-tight mt-1">{selectedRef.guru?.nama || "Guru Pengajar"}</h3>
                  <p className="text-[11px] text-slate-350">{selectedRef.guru?.nip ? `NIP/NUPTK: ${selectedRef.guru.nip}` : "NIP/NUPTK belum terdaftar"} | Mata Pelajaran Induk: {selectedRef.guru?.mapelInduk || "Umum"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRefId(null)}
                  className="p-1 px-2 hover:bg-white/10 rounded-lg text-white/80 hover:text-white cursor-pointer select-none"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* MODAL BODY */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto flex-1 h-full">
                
                {/* Agenda Info Block */}
                <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-150 p-4 rounded-2xl text-[11px] font-medium text-slate-650">
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-black tracking-wider">Nama Agenda Refleksi</span>
                    <span className="font-bold text-slate-800">{selectedRef.namaAgenda}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-black tracking-wider">Topik Kajian</span>
                    <span className="font-bold text-slate-800">{selectedRef.topik}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-black tracking-wider">Waktu Pengerjaan</span>
                    <span className="font-mono text-slate-700">🗓 {selectedRef.tanggal} {selectedRef.waktuMulai} WIB</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-black tracking-wider">Tipe Skema Soal</span>
                    <span className="font-bold text-slate-700 uppercase">{selectedRef.instrumentType === "LIKERT" ? "📊 Skala Likert (Pilihan 1-5)" : selectedRef.instrumentType === "RATING" ? "⭐ Skala Rating (Pilihan 1-4)" : "📝 Uraian Bebas Esai"}</span>
                  </div>
                </div>

                {/* Submissions Detail */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Rincian Butir Penilaian Kuesioner</h4>
                  
                  {selectedRef.instrument && selectedRef.instrument.items.length > 0 ? (
                    <div className="space-y-4">
                      {selectedRef.instrument.items.map((item, index) => {
                        const answerValue = selectedRef.jawabanInstrument?.[item.id];
                        return (
                          <div key={item.id} className="p-4 bg-slate-50/50 rounded-xl border border-slate-150 flex flex-col gap-3">
                            <div className="flex gap-2">
                              <span className="font-mono font-extrabold text-[11px] text-slate-400 mt-0.5">{index + 1}.</span>
                              <p className="text-xs text-slate-750 font-bold leading-normal">{item.text}</p>
                            </div>

                            {/* Answer representation */}
                            {selectedRef.instrumentType === "LIKERT" || selectedRef.instrumentType === "RATING" ? (
                              (() => {
                                const isRatingLocal = selectedRef.instrumentType === "RATING";
                                const maxLocal = isRatingLocal ? 4 : 5;
                                return (
                                  <div className="flex items-center gap-3">
                                    <span className="text-[10px] text-slate-400 font-bold shrink-0 select-none">Skor Kelayakan:</span>
                                    <div className="flex-1 max-w-xs bg-slate-100 rounded-full h-2 overflow-hidden flex">
                                      <div 
                                        style={{ width: `${(Number(answerValue || 1) / maxLocal) * 100}%` }}
                                        className={`h-full rounded-full ${
                                          Number(answerValue) >= (isRatingLocal ? 3 : 4) 
                                            ? "bg-emerald-500" 
                                            : Number(answerValue) >= 2 
                                              ? "bg-amber-400" 
                                              : "bg-rose-500"
                                        }`}
                                      ></div>
                                    </div>
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                                      Number(answerValue) === maxLocal 
                                        ? "bg-emerald-50 text-emerald-800 border border-emerald-100" 
                                        : Number(answerValue) === (maxLocal - 1) 
                                          ? "bg-teal-50 text-teal-800 border border-teal-100" 
                                          : Number(answerValue) === 2 
                                            ? "bg-amber-50 text-amber-800 border border-amber-100" 
                                            : "bg-rose-50 text-rose-800 border border-rose-100"
                                    }`}>
                                      SKOR {answerValue || "N/A"}
                                    </span>
                                  </div>
                                );
                              })()
                            ) : (
                              <div className="bg-white border border-slate-150 p-3 rounded-lg text-xs leading-relaxed font-semibold italic text-slate-700 min-h-12">
                                {answerValue ? `"${answerValue}"` : "Belum menulis jawaban."}
                              </div>
                            )}

                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 bg-yellow-50 text-yellow-800 text-[11px] rounded-xl border border-yellow-200">
                      ⚠️ Data instrumen butir soal tidak ditemukan di dalam sistem.
                    </div>
                  )}
                </div>

                {/* Paragraph/Text Feedback */}
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
                    💬 Catatan Evaluasi & Refleksi Tambahan Guru
                  </h4>
                  <div className="bg-emerald-50 text-emerald-950 p-4 rounded-xl border border-emerald-100/30 text-xs leading-relaxed font-semibold italic min-h-16 whitespace-pre-line text-justify">
                    {selectedRef.catatanRefleksi ? `"${selectedRef.catatanRefleksi}"` : "Guru tidak menambahkan catatan refleksi tertulis."}
                  </div>
                </div>

              </div>

              {/* MODAL FOOTER */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRefId(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer select-none"
                >
                  Tutup Dokumen
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
