import React, { useState, useEffect } from "react";
import { 
  Award, 
  Sparkles, 
  Download, 
  Trash2, 
  Printer, 
  ChevronRight, 
  CheckCircle,
  FileText,
  UserCheck,
  TrendingUp,
  Activity,
  ArrowRight,
  ShieldAlert,
  Search,
  Plus,
  ArrowLeft,
  Loader2,
  Check,
  AlertTriangle,
  Info,
  Edit2
} from "lucide-react";
import { Guru, TeacherSupervisi, SupervisiIndicatorScore } from "../types";

interface AdminSupervisiProps {
  guruList: Guru[];
  jadwalRefleksiList: any[];
}

export default function AdminSupervisi({ guruList = [], jadwalRefleksiList = [] }: AdminSupervisiProps) {
  // Persistence state
  const [supervisiHistory, setSupervisiHistory] = useState<TeacherSupervisi[]>(() => {
    try {
      const saved = localStorage.getItem("ais_supervisi_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}

    // Pre-populate with realistic mock data to immediately look alive & professional
    return [
      {
        id: "sup-001",
        guruId: "g-001",
        namaGuru: "Siti Rahma, S.Pd.I.",
        nipGuru: "198804122015032001",
        mapelInduk: "Guru Kelas (MI Kelas 3)",
        tanggalSupervisi: "2026-04-10",
        observerNama: "Khoirul Anam, S.Pd.I.",
        perencanaanScores: [
          { id: "P1", name: "Kelengkapan Identitas", score: 4, catatan: "RPP dan modul sangat lengkap, nama dan jadwal presisi." },
          { id: "P2", name: "Tujuan Pembelajaran (TP)", score: 4, catatan: "TP berbasis ABCD terstruktur rapi." },
          { id: "P3", name: "Asesmen Awal", score: 3, catatan: "Asesmen awal ada di lampiran, cukup baik." },
          { id: "P4", name: "Pemahaman Bermakna", score: 3, catatan: "Memasukkan ulasan relasi kehidupan harian siswa." },
          { id: "P5", name: "Kegiatan Pendahuluan", score: 4, catatan: "Aseperpsi direncanakan sangat detail." },
          { id: "P6", name: "Kegiatan Inti (Diferensiasi)", score: 4, catatan: "Langkah berdiferensiasi proses tertulis rapi." },
          { id: "P7", name: "Integrasi DPL & Panca Cinta", score: 4, catatan: "Integrasi DPL dan karakter Panca Cinta ditekankan." },
          { id: "P8", name: "Kegiatan Penutup", score: 3, catatan: "Skenario refleksi sudah terarah." },
          { id: "P9", name: "Instrumen Asesmen", score: 4, catatan: "Rubrik KKTP dilampirkan sangat detail." },
          { id: "P10", name: "Media & Bahan Ajar", score: 4, catatan: "Alat peraga miniatur numerasi disiapkan." }
        ],
        pelaksanaanScores: [
          { id: "L1", name: "Kesiapan Belajar", score: 4, catatan: "Tadarus pagi berjalan khidmat sebelum mulai." },
          { id: "L2", name: "Apersepsi & Motivasi", score: 3, catatan: "Apersepsi baik, mengaitkan dengan PR kemarin." },
          { id: "L3", name: "Penguasaan Materi", score: 4, catatan: "Penjelasan lancar, guru sangat berwibawa." },
          { id: "L4", name: "Pendekatan/Model", score: 4, catatan: "Model Discovery Learning interaktif diaplikasikan." },
          { id: "L5", name: "Pembelajaran Berdiferensiasi", score: 3, catatan: "Guru berkeliling memfokuskan kelompok berkebutuhan khusus." },
          { id: "L6", name: "Penggunaan Media/IT", score: 3, catatan: "LCD menyala menampilkan presentasi slide canva." },
          { id: "L7", name: "Integrasi DPL & Panca Cinta", score: 4, catatan: "Menginternalisasi adab sopan santun dan nilai Panca Cinta." },
          { id: "L8", name: "Pengelolaan Kelas", score: 4, catatan: "Kelas kondusif, siswa antusias dan teratur." },
          { id: "L9", name: "Asesmen Formatif", score: 4, catatan: "Melakukan cross-check pemahaman dengan kuis lisan." },
          { id: "L10", name: "Refleksi & Simpulan", score: 3, catatan: "Siswa diajak merangkum bersama." }
        ],
        penilaianScores: [
          { id: "A1", name: "Kisi-Kisi Penilaian", score: 4, catatan: "Sangat lengkap membidik level kognitif HOTS." },
          { id: "A2", name: "Asesmen Kognitif", score: 4, catatan: "Lembar tes objektif disertakan." },
          { id: "A3", name: "Asesmen Keterampilan", score: 3, catatan: "Ada form rubrik praktik." },
          { id: "A4", name: "Asesmen Sikap", score: 4, catatan: "Ada buku jurnal adab murid." },
          { id: "A5", name: "Analisis Hasil Evaluasi", score: 3, catatan: "Terdapat rekap nilai rata-rata." },
          { id: "A6", name: "Remedial & Pengayaan", score: 3, catatan: "Program tindak lanjut pengayaan telah direncanakan." }
        ],
        totalSkor: 92,
        nilaiSkala100: 88.46,
        kategori: "Baik (B)",
        rencanaTindakLanjut: "### Rencana Tindak Lanjut (RTL) Hasil Supervisi\n\n**A. Analisis Kekuatan & Kelemahan:**\n- **Kekuatan:** Ibu Siti Rahma memiliki kehebatan tinggi dalam penyusunan RPP terstruktur dan penguasaan kelas yang religius.\n- **Kelemahan:** Perlu mengeksplorasi penggunaan media ajar interaktif berbasis IT agar visualisasi matematika lebih mendalam.\n\n**B. Program Pembinaan:**\n- Mengirimkan guru ke workshop pengadaan media digital pembelajaran di Kemenag Kabupaten.\n- Melakukan peer coaching pembuatan bahan ajar menggunakan GeoGebra.\n\n**C. Langkah Mandiri Guru:**\n- Mengikuti modul mandiri PMM bertajuk 'Pembelajaran Berbasis AI'.",
        isCompleted: true
      }
    ];
  });

  const [filterQuery, setFilterQuery] = useState("");
  const [selectedSupervisiForPrint, setSelectedSupervisiForPrint] = useState<TeacherSupervisi | null>(null);
  
  // View states: "LIST" | "FORM" | "DETAIL"
  const [viewMode, setViewMode] = useState<"LIST" | "FORM" | "DETAIL">("LIST");
  const [currentSupervisiId, setCurrentSupervisiId] = useState<string | null>(null);
  
  // Form Wizard states
  const [selectedGuruId, setSelectedGuruId] = useState("");
  const [tanggalSupervisi, setTanggalSupervisi] = useState(() => new Date().toISOString().split("T")[0]);
  const [observerNama, setObserverNama] = useState(() => localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.");
  
  // 3 tab steps: 1 = Perencanaan, 2 = Pelaksanaan, 3 = Penilaian
  const [formStep, setFormStep] = useState<1 | 2 | 3>(1);
  
  // Score inputs
  const [perencanaanAnswers, setPerencanaanAnswers] = useState<Record<string, { score: number, catatan: string }>>({});
  const [pelaksanaanAnswers, setPelaksanaanAnswers] = useState<Record<string, { score: number, catatan: string }>>({});
  const [penilaianAnswers, setPenilaianAnswers] = useState<Record<string, { score: number, catatan: string }>>({});

  // AI Logic state
  const [autoAIEnhance, setAutoAIEnhance] = useState(true);
  const [isGeneratingRTL, setIsGeneratingRTL] = useState(false);
  const [generatedRtlText, setGeneratedRtlText] = useState("");
  const [isSavedInCompleted, setIsSavedInCompleted] = useState(false);
  const [generatingNoteId, setGeneratingNoteId] = useState<string | null>(null);
  const [isGeneratingTabNotes, setIsGeneratingTabNotes] = useState(false);

  // Deep Local Smart Dictionary of Pedagogical Comments for Instant, Zero-Latency Automation (Score 1-4)
  const getSmartLocalNote = (id: string, score: number): string => {
    const suggestions: Record<string, Record<number, string>> = {
      P1: {
        4: "Identitas lengkap, logis, akurat, memuat seluruh rujukan Kurikulum Merdeka secara sempurna.",
        3: "Identitas komponen RPP lengkap dan memadai sesuai standar baku madrasah.",
        2: "Identitas dasar terpenuhi, namun beberapa bagian seperti durasi atau rincian kelas belum lengkap.",
        1: "Komponen identitas minimal tidak dicantumkan, perlu penyusunan ulang modul ajar."
      },
      P2: {
        4: "Tujuan Pembelajaran sangat spesifik, terukur (ABCD), dan selaras dengan instrumen penutup.",
        3: "Tujuan Pembelajaran terarah menuju target kompetensi kurikulum madrasah.",
        2: "Tujuan sudah tertulis namun belum menggambarkan capaian kompetensi siswa yang terukur.",
        1: "Tujuan Pembelajaran tidak termuat atau tidak relevan dengan esensi materi studi."
      },
      P3: {
        4: "Strategi diagnostik literasi/numerasi sangat kreatif dan melacak ranah kognitif & non-kognitif siswa.",
        3: "Memuat lembar asesmen kesiapan awal yang baik untuk memetakan kognitif siswa.",
        2: "Rencana asesmen awal masih terlalu umum atau belum diaplikasikan di awal materi.",
        1: "Tidak mencantumkan rancangan deteksi kesiapan belajar murid sama sekali."
      },
      P4: {
        4: "Pertanyaan pemantik sangat puitis, aktual, dan kontekstual dengan moralitas kehidupan sehari-hari.",
        3: "Memuat rumusan pemahaman bermakna yang relevan dengan pokok bahasan pembelajaran.",
        2: "Pertanyaan pemantik kurang merangsang tingkat berpikir kritis murid secara aktif.",
        1: "Belum mencantumkan rumusan pemahaman bermakna maupun pertanyaan pemantik."
      },
      P5: {
        4: "Skenario prapembelajaran, doa tadarus hikmat, apersepsi, dan visual pembakar motivasi sangat kuat.",
        3: "Aktivitas pendahuluan runtut memuat motivasi didik, apersepsi, dan info tujuan.",
        2: "Pendahuluan terkesan terburu-buru, skenario motivasi belum dimatangkan secara visual.",
        1: "Tidak direncanakan tahapan apersepsi pembacaan doa maupun ujud motivasi siswa."
      },
      P6: {
        4: "Langkah diferensiasi proses dan konten dijabarkan sangat rinci sesuai gaya belajar visual/auditori.",
        3: "Skenario inti memuat modifikasi proses belajar yang baik bagi berbagai level siswa.",
        2: "Diferensiasi baru sebatas nama kelompok, belum menyentuh aspek materi atau proses.",
        1: "Kegiatan inti monoton bersifat klasikal penuh tanpa pembagian diferensiasi."
      },
      P7: {
        4: "Integrasi DPL & Panca Cinta ditekankan sangat mendalam melalui pemupukan karakter luhur dan adab mulia.",
        3: "Mengintegrasikan aspek DPL serta 5 pilar cinta secara bervariasi dan kontekstual.",
        2: "Nilai DPL & Panca Cinta baru tertulis di dokumen dasar tanpa rancangan skenario integrasi aktif.",
        1: "Sama sekali tidak memuat nilai DPL & Panca Cinta dalam skenario prabelajar."
      },
      P8: {
        4: "Penutup dirancang interaktif melalui game evaluasi kilat dan ulasan hamdalah bersama.",
        3: "Skenario penutup terstruktur meliputi refleksi siswa, simpulan, dan ulasan tindak lanjut.",
        2: "Penutup terlalu singkat, kegiatan refleksi diri dua arah belum terlihat di skenario.",
        1: "Skenario tidak memuat evaluasi, refleksi penutup, maupun arahan tindak lanjut."
      },
      P9: {
        4: "Instrumen asesmen sangat komprehensif didukung kriteria ketuntasan (KKTP) yang sangat detail.",
        3: "Menyertakan rubrik penilaian sikap, pengetahuan, dan keterampilan dengan memadai.",
        2: "Rubrik ada namun terlalu umum dan kurang spesifik melacak kriteria capaian materi.",
        1: "Belum dilampiri instrumen asesmen proses maupun instrumen penilaian hasil belajar."
      },
      P10: {
        4: "Media manipulatif digital interaktif dan bahan kerja visual pendukung disiapkan secara luar biasa.",
        3: "Bahan ajar, modul bimbingan, dan lembar kerja siswa sudah disiapkan dengan baik.",
        2: "Bahan ajar minim, hanya berpatokan pada satu buku teks tanpa media pendukung.",
        1: "Bahan ajar dan media tidak dicantumkan/direncanakan dalam modul ajar."
      },
      L1: {
        4: "Kondisi fisik dan mental murid sangat matang didahului penyucian adab, tadarus, dan senyum ceria.",
        3: "Pengkondisian kelas rapi, bersih, khidmat, dan siap mengikuti pembelajaran.",
        2: "Kelas kurang kondusif saat prapembelajaran berjalan, perhatian murid belum terpusat utuh.",
        1: "Suasana kelas berantakan, kegiatan tadarus/persiapan diabaikan oleh guru."
      },
      L2: {
        4: "Mengaitkan materi lama secara apik serta memberi pencerahan maslahat materi di masa depan.",
        3: "Apersepsi baik, mengaitkan dengan PR kemarin dengan motivasi belajar yang dinamis.",
        2: "Apersepsi terasa hambar, sekadar bertanya kabar tanpa menyuntikkan motivasi yang bermakna.",
        1: "Guru langsung masuk ke materi baru tanpa ada jembatan apersepsi apa pun."
      },
      L3: {
        4: "Penyampaian materi sangat mengalir, kaya akan ilustrasi ilmiah tanpa miskonsepsi teologis.",
        3: "Guru menguasai konsep keilmuan dengan baik dilengkapi contoh deskriptif.",
        2: "Guru terlihat kurang percaya diri di beberapa sub-pokok bahasan, penyampaian rada kaku.",
        1: "Ditemukan miskonsepsi penjelasan materi atau guru membaca buku teks terus-menerus."
      },
      L4: {
        4: "Model Discovery/Problem-Based Learning terbukti memicu kolaborasi luar biasa antar murid.",
        3: "Langkah-langkah model pembelajaran yang berpusat pada siswa terlaksana kondusif.",
        2: "Model dipraktikkan namun interaksi antar murid belum hidup, didominasi oleh penjelasan guru.",
        1: "Pembelajaran berpusat sepenuhnya pada guru (teacher-centered) dengan ceramah searah."
      },
      L5: {
        4: "Pembagian bimbingan khusus untuk kelompok lambat belajar berjalan dengan sangat taktis dan peduli.",
        3: "Guru membagi perhatian merata ke kelompok-kelompok belajar berkemampuan berbeda.",
        2: "Kelompok terbentuk namun guru masih memberikan perlakuan tugas yang homogen tanpa pendampingan spesifik.",
        1: "Mengabaikan keragaman kesiapan belajar siswa, siswa lamban dibiarkan tertinggal."
      },
      L6: {
        4: "Visualisasi IT lewat Canva interaktif interdisipliner sangat menarik perhatian seluruh siswa.",
        3: "Efektif memadukan PPT proyektor dan alat peraga konkrit pendukung pemahaman numerasi.",
        2: "Media proyektor terpasang namun hanya menampilkan tulisan padat tanpa interaksi digital.",
        1: "Media pembelajaran tidak digunakan sama sekali, papan tulis pun minim tulisan edukatif."
      },
      L7: {
        4: "Penanaman pilar-pilar Panca Cinta seperti ukhuwah, adab mulia, dan cinta sesama terekspresikan sepanjang proses belajar.",
        3: "Integrasi nilai karakter Panca Cinta dan semangat adab belajar madrasah diterapkan secara natural.",
        2: "Penerapan nilai Panca Cinta baru disampaikan di ujung sesi saja, belum menjadi pembiasaan sepanjang KBM.",
        1: "Tidak nampak adanya integrasi rujukan DPL maupun pembiasaan pilar Panca Cinta selama kelas berlangsung."
      },
      L8: {
        4: "Kecerdasan emosi guru mengendalikan dinamika kelas sangat matang, seluruh siswa terfokus.",
        3: "Kelas teratur, pembagian kelompok tertib, dan guru mampu mengimbangi keaktifan anak.",
        2: "Suara guru kurang menjangkau barisan belakang, beberapa siswa mengobrol sendiri.",
        1: "Kelas gaduh tidak terkendali, guru mendiamkan kebisingan tanpa tindakan preventif."
      },
      L9: {
        4: "Cross-check kognitif berjalan aktif lewat interaksi verbal ceria dan feedback lisan mendalam.",
        3: "Melakukan penilaian formatif secara berkala untuk meyakinkan pemahaman bersama.",
        2: "Asesmen formatif terbatas, hanya mengandalkan beberapa anak aktif saja yang ditanya.",
        1: "Sama sekali tidak menguji pemahaman siswa selama proses transfer ilmu."
      },
      L10: {
        4: "Membimbing simpulan bermakna hingga siswa tergugah mengamalkan ilmu dalam kebaikan.",
        3: "Merefleksikan keberhasilan belajar bersama murid dan membuat rangkuman ringkas.",
        2: "Refleksi kurang maksimal, kesimpulan langsung diarahkan sepihak oleh guru.",
        1: "Kelas ditutup terburu-buru tanpa simpulan, refleksi, maupun doa penutup."
      },
      A1: {
        4: "Kisi-kisi soal terarah sangat teliti mewakili seluruh gradasi kognitif C1 hingga C6 (HOTS).",
        3: "Memiliki tabel kisi-kisi penulisan naskah soal yang memadai sesuai materi.",
        2: "Kisi-kisi ada namun lingkup materi belum terbagi secara proporsional sesuai bobot kompetensi.",
        1: "Pendidik tidak memiliki kisi-kisi rencana penyusunan instrumen soal evaluasi."
      },
      A2: {
        4: "Tes objektif, esai eksploratif, dan instrumen kognitif tertulis sangat kredibel.",
        3: "Menyediakan lembar ujian kognitif yang memadai sesuai target capaian pembelajaran.",
        2: "Lembar soal pengetahuan terlalu sederhana, kurang melatih daya nalar siswa.",
        1: "Tidak mengadakan asesmen ranah kognitif tertulis maupun lisan terencana."
      },
      A3: {
        4: "Lembar unjuk kerja, portofolio, dan penilaian produk madrasah dirancang sangat cermat.",
        3: "Menyediakan lembar evaluasi kompetensi psikomotorik/keterampilan yang proporsional.",
        2: "Format penilaian keterampilan ada namun kriteria nilai belum terurai secara operasional.",
        1: "Tidak menguji ranah keterampilan siswa, evaluasi hanya sebatas teori tertulis."
      },
      A4: {
        4: "Buku catatan sikap murid, perkembangan ketakwaan, dan kedisiplinan tercatat sangat berkala.",
        3: "Mengobservasi sikap sosial dan keagamaan sehari-hari dalam lembar penilaian perilaku siswa.",
        2: "Penilaian sikap hanya disandarkan pada catatan absensi umum saja.",
        1: "Tidak mengagendakan instrumen evaluasi adab maupun sikap akhlak siswa."
      },
      A5: {
        4: "Analisis ketuntasan klasikal dan perorangan terdaftar rapi memakai grafis kalkulasi digital.",
        3: "Analisis pencapaian rata-rata dan ketercapaian kriteria ketuntasan terdokumentasikan.",
        2: "Hasil sekadar dikoreksi, belum dianalisis secara statistik persentase ketuntasan.",
        1: "Hasil tes murid dibiarkan bertumpuk tanpa rekap maupun evaluasi ketuntasan belajar."
      },
      A6: {
        4: "Silabus perbaikan, tutor sebaya untuk remedial, dan modul akselerasi pengayaan digarap maksimal.",
        3: "Memiliki skenario perbaikan bagi yang belum tuntas, dan tantangan cerdas bagi yang tuntas.",
        2: "Program remedial ada berupa tes ulang saja tanpa ada skenario pembimbingan prasyarat.",
        1: "Belum memikirkan apalagi merancang program pembinaan remedial dan pengayaan."
      }
    };
    return suggestions[id]?.[score] || "Sangat baik, pertahankan kinerja prima.";
  };

  // Sync state to localstorage
  useEffect(() => {
    localStorage.setItem("ais_supervisi_history", JSON.stringify(supervisiHistory));
  }, [supervisiHistory]);

  const indicators = {
    perencanaan: [
      { id: "P1", name: "Kelengkapan Identitas", desc: "Kesesuaian identitas modul ajar/RPP yang memuat Satuan Pendidikan, Mata Pelajaran, Kelas/Semester, Alokasi Waktu, dll." },
      { id: "P2", name: "Tujuan Pembelajaran (TP)", desc: "TP dirumuskan secara operasional berbasis kompetensi, lingkup materi, serta mengarah pada sasaran capaian." },
      { id: "P3", name: "Asesmen Awal", desc: "Memuat strategi asesmen diagnostik numerasi/literasi awal untuk mendeteksi tingkat kesiapan belajar siswa." },
      { id: "P4", name: "Pemahaman Bermakna", desc: "Adanya skenario pertanyaan pemantik konsep utama yang relevan dengan kehidupan nyata peserta didik." },
      { id: "P5", name: "Kegiatan Pendahuluan", desc: "Meliputi skenario pembacaan doa, apersepsi keterkaitan materi, penyampaian target, dan skenario motivasi diri." },
      { id: "P6", name: "Kegiatan Inti (Diferensiasi)", desc: "Urutan aktivitas memfasilitasi keragaman gaya belajar siswa (Diferensiasi Proses, Konten, atau Produk)." },
      { id: "P7", name: "Integrasi DPL & Panca Cinta", desc: "Memasukkan pedoman DPL (Desain Pembelajaran Luar-biasa) serta 5 pilar karakter Panca Cinta (ketaqwaan, kemandirian, ukhuwah, kebangsaan, dan keluhuran adab)." },
      { id: "P8", name: "Kegiatan Penutup", desc: "Skenario refleksi kelas dua arah, penarikan kesimpulan sosiologis, evaluasi kilat, dan doa penutup." },
      { id: "P9", name: "Instrumen Asesmen", desc: "Kelengkapan kisi-kisi atau lembar penilaian proses beserta rubrik ketercapaian kriteria ketuntasan (KKTP)." },
      { id: "P10", name: "Media & Bahan Ajar", desc: "Pemilihan rujukan literasi, LKS, buku panduan, atau media manipulatif digital interaktif yang relevan." }
    ],
    pelaksanaan: [
      { id: "L1", name: "Kesiapan Belajar", desc: "Mempersiapkan fisik, mental, kebersihan kelas, kesiapan emosi dan kerapihan adab berpakaian peserta didik." },
      { id: "L2", name: "Apersepsi & Motivasi", desc: "Efektif mengaitkan materi prasyarat terdahulu dan menyuntikkan motivasi maslahat harian materi di masa depan." },
      { id: "L3", name: "Penguasaan Materi", desc: "Kejelasan ilmiah penyampaian konsep studi, kelancaran uraian, kedalaman ilustrasi, tanpa miskonsepsi." },
      { id: "L4", name: "Pendekatan/Model", desc: "Penerapan strategi berpusat pada siswa (Discovery, Project/Problem-Based Learning, atau Inkuiri Terbimbing)." },
      { id: "L5", name: "Pembelajaran Berdiferensiasi", desc: "Melayani keragaman siswa lewat bimbingan terfokus ke kelompok lamban dan pengayaan ke kelompok cepat." },
      { id: "L6", name: "Penggunaan Media/IT", desc: "Pemanfaatan media IT (Laptop, LCD Projector, Video animasi) atau alat peraga fisik interaktif buatan mandiri." },
      { id: "L7", name: "Integrasi DPL & Panca Cinta", desc: "Membiasakan perilaku luhur, toleransi, cinta tanah air, kemandirian belajar, dan keadaban mulia sesuai pilar Panca Cinta selama KBM." },
      { id: "L8", name: "Pengelolaan Kelas", desc: "Kecakapan guru melerai kegaduhan di kelas, membagi tim, mengatur mobilitas fisik, menjaga atensi aktif siswa." },
      { id: "L9", name: "Asesmen Formatif", desc: "Eksplorasi pemahaman langsung di tengah pembelajaran melalui kuis lisan, lembar silang, atau isyarat jempol." },
      { id: "L10", name: "Refleksi & Simpulan", desc: "Membimbing siswa merangkum benang merah materi ajar dan memberikan penguatan nilai afektif spiritual." }
    ],
    penilaian: [
      { id: "A1", name: "Kisi-Kisi Penilaian", desc: "Memiliki tabel kisi-kisi penulisan soal yang menjabarkan kompetensi dasar, stimulus, dan level kognitif anak." },
      { id: "A2", name: "Asesmen Kognitif", desc: "Instrumen pengujian ranah pengetahuan (PG, Isian, Esai Terbuka) dengan kunci jawaban yang andal." },
      { id: "A3", name: "Asesmen Keterampilan", desc: "Lembar penilaian praktik unjuk kerja murid, portofolio tugas kreatif, proyek eksperimental, atau demonstrasi." },
      { id: "A4", name: "Asesmen Sikap", desc: "Jurnal observasi harian mencatat perkembangan spiritualitas (shalat, doa) dan sosial (disiplin, toleransi)." },
      { id: "A5", name: "Analisis Hasil Evaluasi", desc: "Tabel rekapitulasi nilai untuk mengetahui ketuntasan belajar perorangan maupun klasikal berdasarkan KKTP." },
      { id: "A6", name: "Remedial & Pengayaan", desc: "Memiliki rancangan remedial terstruktur bagi siswa di bawah kriteria dan pengayaan akseleratif bagi siswa unggul." }
    ]
  };

  // Helper to initialize answers on form open
  const handleStartNewSupervisi = () => {
    setSelectedGuruId("");
    setTanggalSupervisi(new Date().toISOString().split("T")[0]);
    setObserverNama(localStorage.getItem("ais_headmaster_name") || "Khoirul Anam, S.Pd.I.");
    setFormStep(1);
    
    // Initialize default values (score 3) with smart local pedagogical suggestions
    const initialPlan: Record<string, { score: number, catatan: string }> = {};
    indicators.perencanaan.forEach(ind => {
      initialPlan[ind.id] = { score: 3, catatan: getSmartLocalNote(ind.id, 3) };
    });
    setPerencanaanAnswers(initialPlan);

    const initialExecution: Record<string, { score: number, catatan: string }> = {};
    indicators.pelaksanaan.forEach(ind => {
      initialExecution[ind.id] = { score: 3, catatan: getSmartLocalNote(ind.id, 3) };
    });
    setPelaksanaanAnswers(initialExecution);

    const initialAssess: Record<string, { score: number, catatan: string }> = {};
    indicators.penilaian.forEach(ind => {
      initialAssess[ind.id] = { score: 3, catatan: getSmartLocalNote(ind.id, 3) };
    });
    setPenilaianAnswers(initialAssess);

    setGeneratedRtlText("");
    setIsSavedInCompleted(false);
    setViewMode("FORM");
  };

  // Statistics calculation
  const stats = React.useMemo(() => {
    const total = supervisiHistory.length;
    let sumScore = 0;
    let counts = { A: 0, B: 0, C: 0, K: 0 };

    supervisiHistory.forEach(s => {
      sumScore += s.nilaiSkala100;
      if (s.nilaiSkala100 >= 91) counts.A++;
      else if (s.nilaiSkala100 >= 81) counts.B++;
      else if (s.nilaiSkala100 >= 71) counts.C++;
      else counts.K++;
    });

    return {
      total,
      avg: total > 0 ? (sumScore / total).toFixed(1) : "0",
      ...counts
    };
  }, [supervisiHistory]);

  const activeFormGuru = guruList.find(g => g.id === selectedGuruId);

  // Score Calculations
  const calculateCurrentSum = () => {
    let sum = 0;
    (Object.values(perencanaanAnswers) as { score: number; catatan: string }[]).forEach(item => sum += (item.score || 0));
    (Object.values(pelaksanaanAnswers) as { score: number; catatan: string }[]).forEach(item => sum += (item.score || 0));
    (Object.values(penilaianAnswers) as { score: number; catatan: string }[]).forEach(item => sum += (item.score || 0));
    return sum;
  };

  const currentTotalMax = 104; // 26 indicators * 4 max score
  const currentTotalSum = calculateCurrentSum();
  const currentNilaiSkala100 = parseFloat(((currentTotalSum / currentTotalMax) * 100).toFixed(2));

  // Determine Kategori
  const getKategori = (val: number) => {
    if (val >= 91) return "Amat Baik (A)";
    if (val >= 81) return "Baik (B)";
    if (val >= 71) return "Cukup (C)";
    return "Kurang (K)";
  };

  const currentKategori = getKategori(currentNilaiSkala100);

  // handle score button clicks
  const updateScore = (step: 1 | 2 | 3, indicatorId: string, scoreVal: number) => {
    const autoNote = getSmartLocalNote(indicatorId, scoreVal);
    if (step === 1) {
      setPerencanaanAnswers(prev => ({
        ...prev,
        [indicatorId]: { score: scoreVal, catatan: autoNote }
      }));
    } else if (step === 2) {
      setPelaksanaanAnswers(prev => ({
        ...prev,
        [indicatorId]: { score: scoreVal, catatan: autoNote }
      }));
    } else {
      setPenilaianAnswers(prev => ({
        ...prev,
        [indicatorId]: { score: scoreVal, catatan: autoNote }
      }));
    }

    // Auto-populate with real Gemini AI comment directly on click if enabled
    if (autoAIEnhance) {
      const indList = step === 1 ? indicators.perencanaan : step === 2 ? indicators.pelaksanaan : indicators.penilaian;
      const indObj = indList.find(i => i.id === indicatorId);
      if (indObj) {
        handleGenerateSingleNoteWithAI(indicatorId, indObj.name, indObj.desc, scoreVal);
      }
    }
  };

  // handle note transitions
  const updateNote = (step: 1 | 2 | 3, indicatorId: string, noteVal: string) => {
    if (step === 1) {
      setPerencanaanAnswers(prev => ({
        ...prev,
        [indicatorId]: { ...prev[indicatorId], catatan: noteVal }
      }));
    } else if (step === 2) {
      setPelaksanaanAnswers(prev => ({
        ...prev,
        [indicatorId]: { ...prev[indicatorId], catatan: noteVal }
      }));
    } else {
      setPenilaianAnswers(prev => ({
        ...prev,
        [indicatorId]: { ...prev[indicatorId], catatan: noteVal }
      }));
    }
  };

  // call Gemini API to generate RTL
  const handleGenerateRtlWithAI = async () => {
    if (!selectedGuruId) {
      alert("Silakan pilih guru terlebih dahulu.");
      return;
    }
    
    setIsGeneratingRTL(true);
    try {
      const payload = {
        namaGuru: activeFormGuru?.nama || "Guru Madrasah",
        mapelInduk: activeFormGuru?.mapelInduk || "Guru Kelas",
        totalSkor: currentTotalSum,
        nilaiSkala100: currentNilaiSkala100,
        kategori: currentKategori,
        perencanaan: perencanaanAnswers,
        pelaksanaan: pelaksanaanAnswers,
        penilaian: penilaianAnswers
      };

      const res = await fetch("/api/gemini/generate-supervisi-rtl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.rtl) {
        setGeneratedRtlText(data.rtl);
      } else {
        throw new Error(data.error || "Gagal membangun RTL");
      }
    } catch (e: any) {
      console.error(e);
      // Fallback local description
      const localRtl = `### Rencana Tindak Lanjut (RTL) Hasil Supervisi - ${activeFormGuru?.nama || "Guru"} (FALLBACK)\n\n**A. Kekuatan & Kelemahan:**\n- **Kekuatan:** Guru memiliki kinerja tangguh pada perencanaan materi pembelajaran serta relasi adab yang mantap.\n- **Kelemahan:** Aspek optimalisasi pembelajaran diferensiasi serta asesmen formatif klinis perlu disempurnakan.\n\n**B. Rekomendasi Program Pembinaan:**\n- Mengikuti coaching klinis bersama Kepala Madrasah mengenai rancangan instrumen penilaian KKTP.\n- Studi banding interaktif ke kelas teladan di MI Terdekat.`;
      setGeneratedRtlText(localRtl);
    } finally {
      setIsGeneratingRTL(false);
    }
  };

  // Generate all comments for current form step via Gemini AI (Bulk)
  const handleGenerateTabNotesWithAI = async () => {
    setIsGeneratingTabNotes(true);
    try {
      let activeIndicators: { id: string; name: string; desc: string }[] = [];
      let currentAnswers: Record<string, { score: number; catatan: string }> = {};

      if (formStep === 1) {
        activeIndicators = indicators.perencanaan;
        currentAnswers = perencanaanAnswers;
      } else if (formStep === 2) {
        activeIndicators = indicators.pelaksanaan;
        currentAnswers = pelaksanaanAnswers;
      } else {
        activeIndicators = indicators.penilaian;
        currentAnswers = penilaianAnswers;
      }

      const payloadIndicators = activeIndicators.map(ind => ({
        id: ind.id,
        name: ind.name,
        desc: ind.desc,
        score: currentAnswers[ind.id]?.score || 3
      }));

      const res = await fetch("/api/gemini/generate-supervisi-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaGuru: activeFormGuru?.nama || "Pendidik",
          mapelInduk: activeFormGuru?.mapelInduk || "Guru Kelas",
          indicators: payloadIndicators
        })
      });

      const data = await res.json();
      if (data.success && data.comments && Object.keys(data.comments).length > 0) {
        if (formStep === 1) {
          setPerencanaanAnswers(prev => {
            const updated = { ...prev };
            Object.keys(data.comments).forEach(key => {
              if (updated[key]) {
                updated[key] = { ...updated[key], catatan: data.comments[key] };
              }
            });
            return updated;
          });
        } else if (formStep === 2) {
          setPelaksanaanAnswers(prev => {
            const updated = { ...prev };
            Object.keys(data.comments).forEach(key => {
              if (updated[key]) {
                updated[key] = { ...updated[key], catatan: data.comments[key] };
              }
            });
            return updated;
          });
        } else {
          setPenilaianAnswers(prev => {
            const updated = { ...prev };
            Object.keys(data.comments).forEach(key => {
              if (updated[key]) {
                updated[key] = { ...updated[key], catatan: data.comments[key] };
              }
            });
            return updated;
          });
        }
      } else {
        throw new Error("Gagal menerima respons AI yang valid");
      }
    } catch (error) {
      console.warn("AI generation failed or falling back to premium local comments:", error);
      // Fallback: Populate local smart comments for everything empty
      if (formStep === 1) {
        setPerencanaanAnswers(prev => {
          const updated = { ...prev };
          indicators.perencanaan.forEach(ind => {
            const score = updated[ind.id]?.score || 3;
            updated[ind.id] = { score, catatan: getSmartLocalNote(ind.id, score) };
          });
          return updated;
        });
      } else if (formStep === 2) {
        setPelaksanaanAnswers(prev => {
          const updated = { ...prev };
          indicators.pelaksanaan.forEach(ind => {
            const score = updated[ind.id]?.score || 3;
            updated[ind.id] = { score, catatan: getSmartLocalNote(ind.id, score) };
          });
          return updated;
        });
      } else {
        setPenilaianAnswers(prev => {
          const updated = { ...prev };
          indicators.penilaian.forEach(ind => {
            const score = updated[ind.id]?.score || 3;
            updated[ind.id] = { score, catatan: getSmartLocalNote(ind.id, score) };
          });
          return updated;
        });
      }
    } finally {
      setIsGeneratingTabNotes(false);
    }
  };

  // Generate single comment on demand via Gemini AI
  const handleGenerateSingleNoteWithAI = async (indicatorId: string, indicatorName: string, indicatorDesc: string, currentScore: number) => {
    setGeneratingNoteId(indicatorId);
    try {
      const res = await fetch("/api/gemini/generate-supervisi-comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaGuru: activeFormGuru?.nama || "Pendidik",
          mapelInduk: activeFormGuru?.mapelInduk || "Guru Kelas",
          indicators: [
            { id: indicatorId, name: indicatorName, desc: indicatorDesc, score: currentScore }
          ]
        })
      });

      const data = await res.json();
      if (data.success && data.comments && data.comments[indicatorId]) {
        const generatedComment = data.comments[indicatorId];
        if (formStep === 1) {
          setPerencanaanAnswers(prev => ({
            ...prev,
            [indicatorId]: { ...prev[indicatorId], catatan: generatedComment }
          }));
        } else if (formStep === 2) {
          setPelaksanaanAnswers(prev => ({
            ...prev,
            [indicatorId]: { ...prev[indicatorId], catatan: generatedComment }
          }));
        } else {
          setPenilaianAnswers(prev => ({
            ...prev,
            [indicatorId]: { ...prev[indicatorId], catatan: generatedComment }
          }));
        }
      } else {
        throw new Error("Gagal mengambil respon");
      }
    } catch (error) {
      console.warn("Single AI note generation failed, falling back locally:", error);
      const localComment = getSmartLocalNote(indicatorId, currentScore);
      if (formStep === 1) {
        setPerencanaanAnswers(prev => ({
          ...prev,
          [indicatorId]: { ...prev[indicatorId], catatan: localComment }
        }));
      } else if (formStep === 2) {
        setPelaksanaanAnswers(prev => ({
          ...prev,
          [indicatorId]: { ...prev[indicatorId], catatan: localComment }
        }));
      } else {
        setPenilaianAnswers(prev => ({
          ...prev,
          [indicatorId]: { ...prev[indicatorId], catatan: localComment }
        }));
      }
    } finally {
      setGeneratingNoteId(null);
    }
  };

  // Save the record
  const handleSaveSupervisi = () => {
    if (!selectedGuruId) {
      alert("Silakan pilih guru terlebih dahulu.");
      return;
    }

    const newRecord: TeacherSupervisi = {
      id: "sup-" + Date.now(),
      guruId: selectedGuruId,
      namaGuru: activeFormGuru?.nama || "Guru",
      nipGuru: activeFormGuru?.nip || "-",
      mapelInduk: activeFormGuru?.mapelInduk || "Guru Kelas",
      tanggalSupervisi,
      observerNama,
      perencanaanScores: indicators.perencanaan.map(ind => ({
        id: ind.id,
        name: ind.name,
        score: perencanaanAnswers[ind.id]?.score || 3,
        catatan: perencanaanAnswers[ind.id]?.catatan || ""
      })),
      pelaksanaanScores: indicators.pelaksanaan.map(ind => ({
        id: ind.id,
        name: ind.name,
        score: pelaksanaanAnswers[ind.id]?.score || 3,
        catatan: pelaksanaanAnswers[ind.id]?.catatan || ""
      })),
      penilaianScores: indicators.penilaian.map(ind => ({
        id: ind.id,
        name: ind.name,
        score: penilaianAnswers[ind.id]?.score || 3,
        catatan: penilaianAnswers[ind.id]?.catatan || ""
      })),
      totalSkor: currentTotalSum,
      nilaiSkala100: currentNilaiSkala100,
      kategori: currentKategori,
      rencanaTindakLanjut: generatedRtlText || "Belum ada rekomendasi tindak lanjut.",
      isCompleted: true
    };

    setSupervisiHistory(prev => [newRecord, ...prev]);
    setIsSavedInCompleted(true);
    setViewMode("LIST");
  };

  // Delete supervisi record
  const handleDeleteSupervisi = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Apakah Anda yakin ingin menghapus data supervisi ini secara permanen?")) {
      setSupervisiHistory(prev => prev.filter(s => s.id !== id));
    }
  };

  // Search filter
  const filteredHistory = supervisiHistory.filter(s => 
    s.namaGuru.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.observerNama.toLowerCase().includes(filterQuery.toLowerCase())
  );

  // Simple Markdown Renderer
  const renderMarkdown = (text: string) => {
    if (!text) return <p className="text-slate-400 italic">Belum dibuat...</p>;
    const paragraphs = text.split("\n\n");
    return paragraphs.map((para, i) => {
      if (para.startsWith("###")) {
        return (
          <h4 key={i} className="text-sm font-black text-emerald-950 mt-4 mb-2 pb-1 border-b border-emerald-100/60 uppercase tracking-wide">
            {para.replace("###", "").trim()}
          </h4>
        );
      }
      if (para.startsWith("**") && para.endsWith("**")) {
        return (
          <p key={i} className="text-xs font-black text-slate-800 my-1">
            {para.replace(/\*\*/g, "").trim()}
          </p>
        );
      }

      // Convert asterisks inside text to HTML <strong>
      const parts = para.split(/\*\*([\s\S]*?)\*\*/g);
      const renderedPara = parts.map((part, idx) => {
        if (idx % 2 === 1) {
          return <strong key={idx} className="font-exrabold text-emerald-950 bg-emerald-50/70 px-1 rounded">{part}</strong>;
        }
        return part;
      });

      return (
        <p key={i} className="text-xs text-slate-600 leading-relaxed mb-2.5">
          {renderedPara}
        </p>
      );
    });
  };

  // Document Word (.doc) export logic
  const handleExportToWord = (item: TeacherSupervisi) => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>LAPORAN HASIL OSB_SUPERVISI GURU</title>
        <style>
          body { font-family: 'Arial', sans-serif; line-height: 1.5; color: #333333; }
          h1, h2, h3 { color: #022c22; text-align: center; }
          .header-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .header-table td { padding: 4px; border: none; font-size: 11pt; }
          .score-table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 20px; }
          .score-table th { background-color: #f2fcf5; border: 1px solid #cccccc; padding: 8px; font-weight: bold; text-align: center; }
          .score-table td { border: 1px solid #cccccc; padding: 8px; font-size: 10pt; }
          .badge { font-weight: bold; padding: 4px 8px; background-color: #059669; color: white; border-radius: 4px; }
          .sig-table { width: 100%; border-collapse: collapse; margin-top: 40px; }
          .sig-table td { text-align: center; font-size: 11pt; width: 50%; }
        </style>
      </head>
      <body>
        <h2>LAPORAN SUPERVISI AKADEMIK GURU</h2>
        <h3>MIS AL-JIHAD KALIUDA</h3>
        <hr/>
        <table class="header-table">
          <tr><td><strong>Nama Guru:</strong></td><td>${item.namaGuru}</td><td><strong>Tanggal Supervisi:</strong></td><td>${item.tanggalSupervisi}</td></tr>
          <tr><td><strong>NIP/ID:</strong></td><td>${item.nipGuru}</td><td><strong>Nama Assesor:</strong></td><td>${item.observerNama}</td></tr>
          <tr><td><strong>Mata Pelajaran:</strong></td><td>${item.mapelInduk}</td><td><strong>Skor Akhir:</strong></td><td>${item.nilaiSkala100} / 100 (${item.kategori})</td></tr>
        </table>
        
        <h3>IKHTISAR HASIL PENILAIAN</h3>
        <table class="score-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Kelompok Indikator</th>
              <th>Skor Maksimal</th>
              <th>Skor Perolehan</th>
              <th>Persentase</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>A. Perencanaan (Modul Ajar/RPP)</td>
              <td>40</td>
              <td>${item.perencanaanScores.reduce((sum, i) => sum + i.score, 0)}</td>
              <td>${((item.perencanaanScores.reduce((sum, i) => sum + i.score, 0) / 40) * 100).toFixed(1)}%</td>
            </tr>
            <tr>
              <td>2</td>
              <td>B. Pelaksanaan Pembelajaran</td>
              <td>40</td>
              <td>${item.pelaksanaanScores.reduce((sum, i) => sum + i.score, 0)}</td>
              <td>${((item.pelaksanaanScores.reduce((sum, i) => sum + i.score, 0) / 40) * 105 / 100).toFixed(1)}%</td>
            </tr>
            <tr>
              <td>3</td>
              <td>C. Penilaian Hasil Belajar</td>
              <td>24</td>
              <td>${item.penilaianScores.reduce((sum, i) => sum + i.score, 0)}</td>
              <td>${((item.penilaianScores.reduce((sum, i) => sum + i.score, 0) / 24) * 100).toFixed(1)}%</td>
            </tr>
            <tr style="font-weight: bold; background-color:#e6f8ec;">
              <td colspan="2">TOTAL KESELURUHAN</td>
              <td>104</td>
              <td>${item.totalSkor}</td>
              <td>${item.nilaiSkala100}%</td>
            </tr>
          </tbody>
        </table>

        <h3>RENCANA TINDAK LANJUT (RTL) SMART AI</h3>
        <div style="background-color: #fafafa; border: 1px border-dashed #cccccc; padding: 15px;">
          ${item.rencanaTindakLanjut?.replace(/\n/g, "<br/>") || "Belum ada rekomendasi."}
        </div>

        <table class="sig-table">
          <tr>
            <td><br/><br/>Guru yang Disupervisi<br/><br/><br/><br/><strong>${item.namaGuru}</strong><br/>NIP: ${item.nipGuru}</td>
            <td><br/><br/>Kepala Madrasah / Observer<br/><br/><br/><br/><strong>${item.observerNama}</strong><br/>NIP: -</td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Supervisi_${item.namaGuru.replace(/[\s,.]+/g, "_")}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans" id="supervisi-system">
      
      {/* 1. TOP HEADER BRANDING */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-black tracking-widest uppercase px-2.5 py-1 rounded-md border border-emerald-200">
            SISTEM SUPERVISI AKADEMIK KPM 2026/2027
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-2">Daftar Penilaian Supervisi Pendidik</h2>
          <p className="text-xs text-slate-500">Memonitoring mutu proses perencanaan, pembelajaran, dan asesmen secara berskala</p>
        </div>

        {viewMode === "LIST" && (
          <button
            onClick={handleStartNewSupervisi}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Mulai Supervisi Baru
          </button>
        )}

        {viewMode !== "LIST" && (
          <button
            onClick={() => setViewMode("LIST")}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-2 border border-slate-200 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar
          </button>
        )}
      </div>

      {/* 2. STATS SECTION (ONLY IN LIST MODE) */}
      {viewMode === "LIST" && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
          {/* Total */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 border border-teal-100 shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1px]">TOTAL SUPERVISI</p>
              <p className="text-lg font-black text-teal-950 mt-1">{stats.total} Sesi</p>
            </div>
          </div>

          {/* Rata-Rata */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1px]">NILAI RATA-RATA</p>
              <p className="text-lg font-black text-emerald-950 mt-1">{stats.avg} / 100</p>
            </div>
          </div>

          {/* Nilai A */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-100/50 flex items-center justify-center text-emerald-700 shrink-0 border border-emerald-200">
              <span className="font-extrabold text-xs">A</span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1.5px]">AMAT BAIK</p>
              <p className="text-lg font-black text-emerald-900 mt-1">{stats.A} Guru</p>
            </div>
          </div>

          {/* Nilai B */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 border border-blue-100">
              <span className="font-extrabold text-xs">B</span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1.5px]">BAIK</p>
              <p className="text-lg font-black text-blue-900 mt-1">{stats.B} Guru</p>
            </div>
          </div>

          {/* Nilai C */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 border border-amber-100">
              <span className="font-extrabold text-xs">C</span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1.5px]">CUKUP</p>
              <p className="text-lg font-black text-amber-900 mt-1">{stats.C} Guru</p>
            </div>
          </div>

          {/* Nilai K */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600 shrink-0 border border-rose-100">
              <span className="font-extrabold text-xs">K</span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight tracking-[1.5px]">KURANG</p>
              <p className="text-lg font-black text-rose-900 mt-1">{stats.K} Guru</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN TABLE VIEW */}
      {viewMode === "LIST" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* search banner */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row gap-3 justify-between items-center">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterQuery}
                onChange={e => setFilterQuery(e.target.value)}
                placeholder="Cari guru atau assessor..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-emerald-500 bg-white"
              />
            </div>
            <p className="text-[11px] text-slate-400 font-mono">Menampilkan {filteredHistory.length} dari {supervisiHistory.length} data</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-wider select-none">
                  <th className="py-3 px-5 text-center">No</th>
                  <th className="py-3 px-5">Pendidik & Mapel</th>
                  <th className="py-3 px-4">Tanggal Sesi</th>
                  <th className="py-3 px-4">Observer / Assesor</th>
                  <th className="py-3 px-4 text-center">Skor (Skala 100)</th>
                  <th className="py-3 px-4 text-center">Kategori</th>
                  <th className="py-3 px-5 text-right">Opsi Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredHistory.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-20 text-center text-slate-400 bg-slate-50/20">
                      <div className="max-w-xs mx-auto space-y-3">
                        <p className="text-2xl">📋</p>
                        <p className="font-black text-slate-600">Belum Ada Sesi Supervisi</p>
                        <p className="text-slate-400 text-xs leading-relaxed">Klik tombol &apos;Mulai Supervisi Baru&apos; untuk melakukan evaluasi akademik guru.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item, index) => {
                    const plannerGroupSum = item.perencanaanScores.reduce((acc, x) => acc + x.score, 0);
                    const executionGroupSum = item.pelaksanaanScores.reduce((acc, x) => acc + x.score, 0);
                    const assessmentGroupSum = item.penilaianScores.reduce((acc, x) => acc + x.score, 0);

                    return (
                      <tr 
                        key={item.id}
                        onClick={() => {
                          setSelectedSupervisiForPrint(item);
                          setViewMode("DETAIL");
                        }}
                        className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                      >
                        <td className="py-4.5 px-5 text-center font-bold text-slate-400 select-none">{index + 1}</td>
                        <td className="py-4.5 px-5 text-slate-800">
                          <p className="font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">{item.namaGuru}</p>
                          <p className="text-[10px] text-slate-400 font-medium font-mono mt-0.5">NIP: {item.nipGuru}</p>
                          <span className="inline-block px-1.5 py-0.5 bg-slate-100 border border-slate-200 font-bold text-[9px] rounded text-slate-500 mt-1 select-none">
                            {item.mapelInduk}
                          </span>
                        </td>
                        <td className="py-4.5 px-4 font-medium text-slate-600 font-mono">{item.tanggalSupervisi}</td>
                        <td className="py-4.5 px-4 font-bold text-slate-700">{item.observerNama}</td>
                        <td className="py-4.5 px-4 text-center">
                          <div className="inline-block bg-slate-50/80 border border-slate-200/60 rounded-lg px-2.5 py-1">
                            <span className="font-black text-slate-900">{item.totalSkor}</span>
                            <span className="text-slate-400 text-[10px] font-mono">/104</span>
                            <p className="text-[9px] text-emerald-600 font-black tracking-tighter mt-0.5 font-mono bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100">
                              NILAI: {item.nilaiSkala100}
                            </p>
                          </div>
                        </td>
                        <td className="py-4.5 px-4 text-center">
                          <span className={`inline-block text-[10px] font-black px-2.5 py-1 rounded-xl uppercase tracking-wider select-none ${
                            item.nilaiSkala100 >= 91 ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                            item.nilaiSkala100 >= 81 ? "bg-blue-100 text-blue-800 border border-blue-200" :
                            item.nilaiSkala100 >= 71 ? "bg-amber-100 text-amber-800 border border-amber-200" :
                            "bg-rose-100 text-rose-800 border border-rose-200"
                          }`}>
                            {item.kategori}
                          </span>
                        </td>
                        <td className="py-4.5 px-5 text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => {
                                setSelectedSupervisiForPrint(item);
                                setViewMode("DETAIL");
                              }}
                              className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded bg-slate-50 border border-slate-200 hover:border-emerald-200 transition-all cursor-pointer"
                              title="Tampilkan Detail Laporan"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleExportToWord(item)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded bg-slate-50 border border-slate-200 hover:border-blue-200 transition-all cursor-pointer"
                              title="Ekspor Laporan Word (.doc)"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteSupervisi(item.id, e)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded bg-slate-50 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                              title="Hapus Data"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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

      {/* 4. INTERACTIVE WIZARD FORM IN PROGRESS */}
      {viewMode === "FORM" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Header metadata inside wizard */}
          <div className="p-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="text-sm font-black text-emerald-950 uppercase tracking-widest mb-4">
              ✨ Lembar Penilaian Kinerja Guru (PKB-Supervisi)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">pilih guru sasaran</label>
                <select
                  value={selectedGuruId}
                  onChange={e => setSelectedGuruId(e.target.value)}
                  className="w-full text-xs py-2 px-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500 font-bold"
                >
                  <option value="">-- Pilih Guru Dari Database --</option>
                  {guruList.map(g => (
                    <option key={g.id} value={g.id}>{g.nama} ({g.mapelInduk || "Guru Kelas"})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">tanggal pelaksanaan</label>
                <input
                  type="date"
                  value={tanggalSupervisi}
                  onChange={e => setTanggalSupervisi(e.target.value)}
                  className="w-full text-xs py-2 px-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Nama Observer / Assesor</label>
                <input
                  type="text"
                  value={observerNama}
                  onChange={e => setObserverNama(e.target.value)}
                  placeholder="Nama Pengangkatan / Jabatan"
                  className="w-full text-xs py-2 px-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-emerald-500 font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Tab step indicator */}
          <div className="flex border-b border-slate-200 bg-slate-100 select-none font-bold">
            <button
              onClick={() => setFormStep(1)}
              className={`flex-1 py-3 text-center text-xs border-b-2 font-black tracking-wide text-ellipsis transition-all cursor-pointer ${
                formStep === 1 ? "bg-white text-emerald-700 border-emerald-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              1. PERENCANAAN
            </button>
            <button
              onClick={() => setFormStep(2)}
              className={`flex-1 py-3 text-center text-xs border-b-2 font-black tracking-wide text-ellipsis transition-all cursor-pointer ${
                formStep === 2 ? "bg-white text-emerald-700 border-emerald-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              2. PELAKSANAAN
            </button>
            <button
              onClick={() => setFormStep(3)}
              className={`flex-1 py-3 text-center text-xs border-b-2 font-black tracking-wide text-ellipsis transition-all cursor-pointer ${
                formStep === 3 ? "bg-white text-emerald-700 border-emerald-600" : "text-slate-400 hover:text-slate-700"
              }`}
            >
              3. ASESMEN PENILAIAN
            </button>
          </div>

          {/* Current Step Indicators Form */}
          <div className="p-6 md:p-8 space-y-6">
                    {/* Step metadata title */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-emerald-50/70 border border-emerald-100 p-4 rounded-xl">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-xs font-black text-emerald-950 uppercase">
                    {formStep === 1 && "Tab 1: Manajemen Perencanaan Pembelajaran (Modul Ajar/RPP)"}
                    {formStep === 2 && "Tab 2: Manajemen Pelaksanaan Proses Belajar di Kelas"}
                    {formStep === 3 && "Tab 3: Evaluasi Penilaian (Asesmen) Hasil Belajar Murid"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Gunakan skala penilaian 1-4. Catatan akan terisi otomatis, atau Anda dapat memodifikasinya secara manual / via AI.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Auto AI Notes Toggle Checkbox */}
                <label className="flex items-center gap-2 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100/80 rounded-xl border border-emerald-200/60 cursor-pointer select-none transition-all shrink-0">
                  <input
                    type="checkbox"
                    checked={autoAIEnhance}
                    onChange={(e) => setAutoAIEnhance(e.target.checked)}
                    className="w-3.5 h-3.5 accent-emerald-600 rounded cursor-pointer"
                  />
                  <div className="text-left">
                    <span className="block text-[9px] font-black text-emerald-950 uppercase tracking-widest leading-none">Auto-Tulis AI</span>
                    <span className="block text-[8px] text-slate-500 font-medium leading-none mt-1">Ulasan otomatis terisi saat skor diklik</span>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={handleGenerateTabNotesWithAI}
                  disabled={isGeneratingTabNotes}
                  className="flex items-center gap-2 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-extrabold text-[11px] rounded-xl cursor-pointer shadow-xs transition-all shrink-0 w-full sm:w-auto justify-center"
                >
                  {isGeneratingTabNotes ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menulis Catatan AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>🪄 Isi Semua Catatan dengan AI</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* List of current group items */}
            <div className="space-y-4">
              {formStep === 1 && indicators.perencanaan.map((ind, i) => {
                const ans = perencanaanAnswers[ind.id] || { score: 3, catatan: "" };
                return (
                  <div key={ind.id} className="p-4 bg-slate-50/40 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition-colors">
                    <div className="max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 text-emerald-800 font-extrabold rounded font-mono">
                          {ind.id}
                        </span>
                        <span className="text-xs font-black text-slate-800">{ind.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ind.desc}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0 w-full md:w-auto">
                      {/* Rating Group 1-4 */}
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                        {[1, 2, 3, 4].map(num => (
                          <button
                            key={num}
                            onClick={() => updateScore(1, ind.id, num)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                              ans.score === num ? "bg-emerald-600 text-white shadow-xs scale-102" : "text-slate-400 hover:bg-slate-200"
                            }`}
                          >
                            {num === 1 && "1 (K)"}
                            {num === 2 && "2 (C)"}
                            {num === 3 && "3 (B)"}
                            {num === 4 && "4 (A)"}
                          </button>
                        ))}
                      </div>

                      {/* Comments Input Wrapper */}
                      <div className="relative flex-1 md:w-60 w-full">
                        <input
                          type="text"
                          value={ans.catatan}
                          onChange={e => updateNote(1, ind.id, e.target.value)}
                          placeholder="Tambahkan catatan khusus..."
                          className="text-[11px] border border-slate-200 rounded-lg pl-2 pr-8 py-1.5 bg-white font-medium focus:outline-none focus:border-emerald-500 w-full"
                        />
                        <button
                          type="button"
                          title="Tingkatkan catatan ini dengan AI"
                          onClick={() => handleGenerateSingleNoteWithAI(ind.id, ind.name, ind.desc, ans.score)}
                          disabled={generatingNoteId === ind.id}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-emerald-600 disabled:text-emerald-400 cursor-pointer transition-colors"
                        >
                          {generatingNoteId === ind.id ? (
                            <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {formStep === 2 && indicators.pelaksanaan.map((ind, i) => {
                const ans = pelaksanaanAnswers[ind.id] || { score: 3, catatan: "" };
                return (
                  <div key={ind.id} className="p-4 bg-slate-50/40 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition-colors">
                    <div className="max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 bg-sky-100 text-sky-800 font-extrabold rounded font-mono">
                          {ind.id}
                        </span>
                        <span className="text-xs font-black text-slate-800">{ind.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ind.desc}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0 w-full md:w-auto">
                      {/* Rating Group 1-4 */}
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                        {[1, 2, 3, 4].map(num => (
                          <button
                            key={num}
                            onClick={() => updateScore(2, ind.id, num)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                              ans.score === num ? "bg-sky-600 text-white shadow-xs scale-102" : "text-slate-400 hover:bg-slate-200"
                            }`}
                          >
                            {num === 1 && "1 (K)"}
                            {num === 2 && "2 (C)"}
                            {num === 3 && "3 (B)"}
                            {num === 4 && "4 (A)"}
                          </button>
                        ))}
                      </div>

                      {/* Comments Input Wrapper */}
                      <div className="relative flex-1 md:w-60 w-full">
                        <input
                          type="text"
                          value={ans.catatan}
                          onChange={e => updateNote(2, ind.id, e.target.value)}
                          placeholder="Tambahkan catatan khusus..."
                          className="text-[11px] border border-slate-200 rounded-lg pl-2 pr-8 py-1.5 bg-white font-medium focus:outline-none focus:border-sky-500 w-full"
                        />
                        <button
                          type="button"
                          title="Tingkatkan catatan ini dengan AI"
                          onClick={() => handleGenerateSingleNoteWithAI(ind.id, ind.name, ind.desc, ans.score)}
                          disabled={generatingNoteId === ind.id}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-sky-600 disabled:text-sky-400 cursor-pointer transition-colors"
                        >
                          {generatingNoteId === ind.id ? (
                            <Loader2 className="w-3 h-3 animate-spin text-sky-600" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {formStep === 3 && indicators.penilaian.map((ind, i) => {
                const ans = penilaianAnswers[ind.id] || { score: 3, catatan: "" };
                return (
                  <div key={ind.id} className="p-4 bg-slate-50/40 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-300 transition-colors">
                    <div className="max-w-md">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 text-amber-800 font-extrabold rounded font-mono">
                          {ind.id}
                        </span>
                        <span className="text-xs font-black text-slate-800">{ind.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ind.desc}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 shrink-0 w-full md:w-auto">
                      {/* Rating Group 1-4 */}
                      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                        {[1, 2, 3, 4].map(num => (
                          <button
                            key={num}
                            onClick={() => updateScore(3, ind.id, num)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-all ${
                              ans.score === num ? "bg-amber-600 text-white shadow-xs scale-102" : "text-slate-400 hover:bg-slate-200"
                            }`}
                          >
                            {num === 1 && "1 (K)"}
                            {num === 2 && "2 (C)"}
                            {num === 3 && "3 (B)"}
                            {num === 4 && "4 (A)"}
                          </button>
                        ))}
                      </div>

                      {/* Comments Input Wrapper */}
                      <div className="relative flex-1 md:w-60 w-full">
                        <input
                          type="text"
                          value={ans.catatan}
                          onChange={e => updateNote(3, ind.id, e.target.value)}
                          placeholder="Tambahkan catatan khusus..."
                          className="text-[11px] border border-slate-200 rounded-lg pl-2 pr-8 py-1.5 bg-white font-medium focus:outline-none focus:border-amber-500 w-full"
                        />
                        <button
                          type="button"
                          title="Tingkatkan catatan ini dengan AI"
                          onClick={() => handleGenerateSingleNoteWithAI(ind.id, ind.name, ind.desc, ans.score)}
                          disabled={generatingNoteId === ind.id}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-amber-600 disabled:text-amber-400 cursor-pointer transition-colors"
                        >
                          {generatingNoteId === ind.id ? (
                            <Loader2 className="w-3 h-3 animate-spin text-amber-600" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continuous calculations result drawer */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="text-[9px] uppercase tracking-widest text-slate-400 font-black">Ikhtisar Skor Berjalan</p>
                <div className="flex items-center gap-3.5 mt-1.5">
                  <div>
                    <span className="text-xl font-black">{currentTotalSum}</span>
                    <span className="text-slate-500 text-xs"> / {currentTotalMax}</span>
                  </div>
                  <div className="h-4 w-px bg-slate-800" />
                  <div>
                    <span className="text-sm font-bold text-emerald-400">NILAI INDEKS: {currentNilaiSkala100}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg border uppercase tracking-wider ${
                  currentNilaiSkala100 >= 91 ? "bg-emerald-900/40 text-emerald-300 border-emerald-800/40" :
                  currentNilaiSkala100 >= 81 ? "bg-blue-900/40 text-blue-300 border-blue-800/40" :
                  currentNilaiSkala100 >= 71 ? "bg-amber-900/40 text-amber-300 border-amber-800/40" :
                  "bg-rose-900/40 text-rose-300 border-rose-800/40"
                }`}>
                  Kategori: {currentKategori}
                </span>
              </div>
            </div>

            {/* AI Generated RTL block - trigger inside Wizard */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50/30 gap-6 flex flex-col">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Rencana Tindak Lanjut (RTL) Rekomendasi AI
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">Analisis kelemahan serta pembinaan terstruktur otomatis dibuat oleh pendamping AI.</p>
                </div>
                <button
                  onClick={handleGenerateRtlWithAI}
                  disabled={isGeneratingRTL}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-heavy text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer select-none active:scale-95 transition-all disabled:opacity-50"
                >
                  {isGeneratingRTL ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sedang Menghitung...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Buat RTL Otomatis
                    </>
                  )}
                </button>
              </div>

              {generatedRtlText ? (
                <div className="space-y-3">
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs text-xs max-h-60 overflow-y-auto">
                    {renderMarkdown(generatedRtlText)}
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                    <span>✨ RTL Cerdas AI berhasil terintegrasi. Anda dapat mengedit teks ini langsung di bawah jika diperlukan.</span>
                  </div>
                  <textarea
                    value={generatedRtlText}
                    onChange={e => setGeneratedRtlText(e.target.value)}
                    rows={4}
                    placeholder="Edit atau ulas rancangan tindak lanjut..."
                    className="w-full text-xs font-medium font-sans border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-emerald-500 bg-white"
                  />
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl bg-white flex flex-col items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400/80 animate-pulse" />
                  <p className="font-bold text-slate-600">Hasil RTL Belum Dibuat</p>
                  <p className="text-[10px] text-slate-400">Silakan selesaikan input skor lalu klik &apos;Buat RTL Otomatis&apos; di atas.</p>
                </div>
              )}
            </div>

            {/* Stepper Wizard Control buttons */}
            <div className="flex justify-between items-center border-t border-slate-100 pt-6">
              <button
                type="button"
                disabled={formStep === 1}
                onClick={() => setFormStep(prev => (prev - 1) as any)}
                className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-slate-200 transition-all cursor-pointer disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" /> Sebelumnya
              </button>

              <div className="flex gap-2">
                {formStep < 3 ? (
                  <button
                    type="button"
                    onClick={() => setFormStep(prev => (prev + 1) as any)}
                    className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-heavy text-xs rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer select-none"
                  >
                    Langkah Berikutnya <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveSupervisi}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400" /> Simpan Laporan Supervisi
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. INTERACTIVE PRINT PREVIEW / DETAILED DISPLAY */}
      {viewMode === "DETAIL" && selectedSupervisiForPrint && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-w-4xl mx-auto">
          
          <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center select-none">
            <span className="text-[10px] font-black text-slate-500 uppercase font-mono tracking-wider">
              Preview Bukti Supervisi & Tindak Lanjut (RTL)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleExportToWord(selectedSupervisiForPrint)}
                className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 text-xs font-black rounded-lg flex items-center gap-1 hover:bg-blue-100 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Word (.doc)
              </button>
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-black rounded-lg flex items-center gap-1 hover:bg-emerald-700 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak Laporan
              </button>
            </div>
          </div>

          {/* Printable Container */}
          <div className="p-8 md:p-12 space-y-8 bg-white printable-area">
            
            {/* Kop Surat Madrasah */}
            <div className="text-center border-b-2 border-slate-800 pb-5 space-y-1">
              <p className="text-[10px] uppercase font-bold tracking-[2px] text-emerald-700">Kementerian Agama Republik Indonesia</p>
              <h2 className="text-base font-black uppercase text-slate-900 tracking-tight leading-snug">
                Madrasah Ibtidaiyah Swasta Al-Jihad Kaliuda
              </h2>
              <p className="text-[10px] text-slate-400 font-medium">Kecamatan Pahunga Lodu, Kabupaten Sumba Timur, Provinsi Nusa Tenggara Timur</p>
              <p className="text-[10px] text-slate-400 font-medium font-mono">Website: misaljihadkaliuda.org | NPSN: 5031122</p>
            </div>

            {/* Document Title */}
            <div className="text-center space-y-1">
              <h3 className="text-sm font-black uppercase tracking-[1.5px] text-slate-900">
                Laporan Hasil Supervisi Akademik & Pembelajaran Arahan KPM
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">ID Referensi: {selectedSupervisiForPrint.id}</p>
            </div>

            {/* Teacher Details Table */}
            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-5 rounded-xl border border-slate-200/60">
              <div className="space-y-2">
                <div className="flex">
                  <span className="w-32 text-slate-400 font-medium">Nama Pendidik</span>
                  <span className="text-slate-800 font-extrabold">: {selectedSupervisiForPrint.namaGuru}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-400 font-medium">NIP / ID Guru</span>
                  <span className="text-slate-700 font-semibold">: {selectedSupervisiForPrint.nipGuru}</span>
                </div>
                <div className="flex">
                  <span className="w-28 text-slate-400 font-medium">Mata Pelajaran</span>
                  <span className="text-slate-700 font-semibold">: {selectedSupervisiForPrint.mapelInduk}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex">
                  <span className="w-32 text-slate-400 font-medium">Tanggal Sesi</span>
                  <span className="text-slate-700 font-semibold font-mono">: {selectedSupervisiForPrint.tanggalSupervisi}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-400 font-medium">Nama Assesor</span>
                  <span className="text-slate-800 font-extrabold">: {selectedSupervisiForPrint.observerNama}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-slate-400 font-medium">Tempat / Instansi</span>
                  <span className="text-slate-700 font-semibold">: MIS Al-Jihad Kaliuda</span>
                </div>
              </div>
            </div>

            {/* Summary Score Matrix */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest border-l-3 border-emerald-600 pl-2">
                I. IKHTISAR NILAI KELOMPOK INDIKATOR
              </h4>
              <div className="overflow-hidden border border-slate-200 rounded-xl">
                <table className="w-full text-left font-sans text-xs">
                  <thead className="bg-slate-50 font-black text-[10px] text-slate-400 uppercase tracking-wider text-center border-b border-slate-250 select-none">
                    <tr>
                      <th className="py-3 px-4 text-left">No</th>
                      <th className="py-3 px-4 text-left">Aspek Dimensi Pengamatan</th>
                      <th className="py-3 px-4">Jumlah Indikator</th>
                      <th className="py-3 px-4">Skor Maksimal</th>
                      <th className="py-3 px-4">Skor Perolehan</th>
                      <th className="py-3 px-4">Persentase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-center font-medium">
                    <tr>
                      <td className="py-3 px-4 text-left font-bold text-slate-400">1</td>
                      <td className="py-3 px-4 text-left font-semibold text-slate-800">A. Perencanaan Pembelajaran (Modul Ajar/RPP)</td>
                      <td className="py-3 px-4 font-mono">10</td>
                      <td className="py-3 px-4 font-mono">40</td>
                      <td className="py-3 px-4 font-black text-slate-800 font-mono">
                        {selectedSupervisiForPrint.perencanaanScores.reduce((sum, item) => sum + item.score, 0)}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {((selectedSupervisiForPrint.perencanaanScores.reduce((sum, item) => sum + item.score, 0) / 40) * 100).toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-left font-bold text-slate-400">2</td>
                      <td className="py-3 px-4 text-left font-semibold text-slate-800">B. Pelaksanaan Proses Pembelajaran di Kelas</td>
                      <td className="py-3 px-4 font-mono">10</td>
                      <td className="py-3 px-4 font-mono">40</td>
                      <td className="py-3 px-4 font-black text-slate-800 font-mono">
                        {selectedSupervisiForPrint.pelaksanaanScores.reduce((sum, item) => sum + item.score, 0)}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {((selectedSupervisiForPrint.pelaksanaanScores.reduce((sum, item) => sum + item.score, 0) / 40) * 100).toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-left font-bold text-slate-400">3</td>
                      <td className="py-3 px-4 text-left font-semibold text-slate-800">C. Penilaian (Asesmen) Hasil Evaluasi Belajar</td>
                      <td className="py-3 px-4 font-mono">6</td>
                      <td className="py-3 px-4 font-mono">24</td>
                      <td className="py-3 px-4 font-black text-slate-800 font-mono">
                        {selectedSupervisiForPrint.penilaianScores.reduce((sum, item) => sum + item.score, 0)}
                      </td>
                      <td className="py-3 px-4 font-mono">
                        {((selectedSupervisiForPrint.penilaianScores.reduce((sum, item) => sum + item.score, 0) / 24) * 100).toFixed(1)}%
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/50 font-black text-slate-900 border-t border-slate-250">
                      <td colSpan={2} className="py-3.5 px-4 text-left">SKOR AKUMULATIF TOTAL</td>
                      <td className="py-3.5 px-4 font-mono">26</td>
                      <td className="py-3.5 px-4 font-mono">104</td>
                      <td className="py-3.5 px-4 text-emerald-800 font-mono">{selectedSupervisiForPrint.totalSkor}</td>
                      <td className="py-3.5 px-4 font-mono text-emerald-800">
                        {selectedSupervisiForPrint.nilaiSkala100}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Result Category Conversion Box */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 rounded-2xl bg-teal-950 text-white gap-4 border border-teal-800">
              <div>
                <p className="text-[10px] text-teal-300 font-black uppercase tracking-[1.5px]">Konversi Nilai Skor Akhir</p>
                <div className="flex gap-4 items-center mt-1">
                  <p className="text-2xl font-black text-white">{selectedSupervisiForPrint.nilaiSkala100} <span className="text-xs text-teal-300 font-medium font-sans">/ 100</span></p>
                  <p className="text-xs text-teal-200">Kategori Penilaian:</p>
                  <span className="px-3 py-1 bg-teal-900 text-teal-100 border border-teal-800 font-black text-xs rounded-lg uppercase tracking-wide">
                    {selectedSupervisiForPrint.kategori}
                  </span>
                </div>
              </div>
              <div className="text-[10px] text-teal-200/80 leading-relaxed font-mono max-w-xs shrink-0 select-none">
                Pedoman Akreditasi KPM:<br/>
                91-100: Amat Baik | 81-90: Baik | 71-80: Cukup | &lt;70: Kurang
              </div>
            </div>

            {/* Detail table breakdown per criteria (collapsible or printed cleanly as listed) */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest border-l-3 border-emerald-600 pl-2">
                II. DETAIL PER GOLONGAN INDIKATOR
              </h4>
              
              <div className="space-y-4">
                {/* Perencanaan */}
                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/20">
                  <h5 className="text-[11px] font-black uppercase text-emerald-950 tracking-wider">Metrik Dimensi RPP / Perencanaan (Skor 1-4)</h5>
                  <div className="space-y-2">
                    {selectedSupervisiForPrint.perencanaanScores.map((s, idx) => (
                      <div key={s.id} className="flex justify-between items-start text-xs border-b border-dashed border-slate-100 pb-2">
                        <span className="font-semibold text-slate-700 w-1/3">{idx+1}. {s.name}</span>
                        <span className="font-mono text-[10px] text-slate-400 bg-slate-150 rounded px-1.5 py-0.5 shrink-0 select-none">Skor: {s.score} / 4</span>
                        <span className="text-slate-500 text-[11px] text-right italic max-w-md">{s.catatan || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pelaksanaan */}
                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/20">
                  <h5 className="text-[11px] font-black uppercase text-sky-950 tracking-wider">Metrik Dimensi Pelaksanaan Mengajar (Skor 1-4)</h5>
                  <div className="space-y-2">
                    {selectedSupervisiForPrint.pelaksanaanScores.map((s, idx) => (
                      <div key={s.id} className="flex justify-between items-start text-xs border-b border-dashed border-slate-100 pb-2">
                        <span className="font-semibold text-slate-700 w-1/3">{idx+1}. {s.name}</span>
                        <span className="font-mono text-[10px] text-sky-700 bg-sky-50 rounded px-1.5 py-0.5 shrink-0 select-none">Skor: {s.score} / 4</span>
                        <span className="text-slate-500 text-[11px] text-right italic max-w-md">{s.catatan || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Penilaian */}
                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/20">
                  <h5 className="text-[11px] font-black uppercase text-amber-950 tracking-wider">Metrik Dimensi Penilaian & Remedial (Skor 1-4)</h5>
                  <div className="space-y-2">
                    {selectedSupervisiForPrint.penilaianScores.map((s, idx) => (
                      <div key={s.id} className="flex justify-between items-start text-xs border-b border-dashed border-slate-100 pb-2">
                        <span className="font-semibold text-slate-700 w-1/3">{idx+1}. {s.name}</span>
                        <span className="font-mono text-[10px] text-amber-700 bg-amber-50 rounded px-1.5 py-0.5 shrink-0 select-none">Skor: {s.score} / 4</span>
                        <span className="text-slate-500 text-[11px] text-right italic max-w-md">{s.catatan || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Smart RTL Section */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest border-l-3 border-emerald-600 pl-2">
                III. RENCANA TINDAK LANJUT (RTL) - REKOMENDASI AI
              </h4>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-xs text-slate-700 space-y-3 shadow-inner">
                {renderMarkdown(selectedSupervisiForPrint.rencanaTindakLanjut || "")}
              </div>
            </div>

            {/* Signature Area */}
            <div className="pt-10 select-none font-bold">
              <div className="grid grid-cols-2 gap-10 text-center text-xs">
                <div className="space-y-16">
                  <p className="text-slate-500 uppercase tracking-widest text-[9px]">Guru yang Disupervisi</p>
                  <div className="space-y-1">
                    <p className="text-slate-900 font-extrabold underline">{selectedSupervisiForPrint.namaGuru}</p>
                    <p className="text-slate-400 font-mono text-[10px]">NIP / ID: {selectedSupervisiForPrint.nipGuru}</p>
                  </div>
                </div>

                <div className="space-y-16">
                  <p className="text-slate-500 uppercase tracking-widest text-[9px]">Assesor / Observer</p>
                  <div className="space-y-1">
                    <p className="text-slate-900 font-extrabold underline">{selectedSupervisiForPrint.observerNama}</p>
                    <p className="text-slate-400 font-mono text-[10px]">MIS Al-Jihad Kaliuda</p>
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
