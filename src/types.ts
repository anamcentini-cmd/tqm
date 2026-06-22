export type MapelType = "Literasi" | "Numerasi";
export type DifficultyType = "LOTS" | "HOTS";

export interface Siswa {
  id: string;
  nama: string;
  kelas: string; // e.g., "3-A", "3-B", "4-A"
  nisn: string;
  password?: string;
}

export interface Jadwal {
  id: string;
  namaUjian: string;
  mapel: MapelType;
  tanggal: string; // YYYY-MM-DD
  waktuMulai: string; // HH:MM
  waktuSelesai: string; // HH:MM
  durasi: number; // in minutes
  kelas: string; // target class number, e.g. "3", "4"
  sesi: number; // exam session: 1, 2, or 3
}

export interface Soal {
  id: string;
  questionText: string;
  options: string[]; // e.g., ["A. Kaki", "B. Tangan"]
  correctAnswer: string; // Can be "A"/"B"/"C"/"D" or essay template model answer
  difficulty: DifficultyType;
  indicator: string; // Cognitive indicator
  mapel: MapelType;
  kelas: string; // class level, e.g. "3"
  imageUrl?: string;
  questionType?: "PG" | "ESAI";
}

export interface HasilUjian {
  id: string;
  siswaId: string;
  namaSiswa: string;
  kelasSiswa: string;
  jadwalId: string;
  namaUjian: string;
  mapel: MapelType;
  nilai: number; // calculated score out of 100
  benar: number;
  salah: number;
  tanggalSelesai: string;
  deskripsiKompetensi: string;
  answers: Record<string, string>; // answers map
  essayGrades?: Record<string, {
    score: number;
    feedback: string;
    isCorrect: boolean;
    questionText: string;
    modelAnswer: string;
    studentAnswer: string;
  }>;
}

export interface CoCurricularTheme {
  title: string;
  category: "Literasi" | "Numerasi";
  description: string;
}

export interface RencanaTindakLanjut {
  kepalaMadrasahProgram: string[];
  guruKelasProgram: string[];
  coCurricularThemes: CoCurricularTheme[];
  tacticalPolicies: string[];
}

export interface HistoryRTL {
  id: string;
  tanggal: string;
  recommendation: RencanaTindakLanjut;
  summaryStats: {
    totalStudents: number;
    averageScore: number;
    maxScore: number;
    minScore: number;
  };
  headmasterName?: string;
  madrasahLogo?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  nama: string;
  password: string;
}

export interface Guru {
  id: string;
  nama: string;
  nip: string; // NIP/NUPTK or unique teacher code
  mapelInduk: string; // e.g. "Guru Kelas", "Literasi", "Numerasi", "Pendidikan Agama Islam"
  password?: string;
}

export interface JadwalRefleksi {
  id: string;
  namaAgenda: string;
  guruId: string; // ID from guruList, or "Semua Guru"
  tanggal: string; // YYYY-MM-DD
  waktuMulai: string; // HH:MM
  waktuSelesai: string; // HH:MM
  topik: string;
  status: "Belum Mulai" | "Selesai";
  catatanRefleksi?: string; // Teacher feedback
  tanggalSelesai?: string; // YYYY-MM-DD HH:MM
  instrumentId?: string; // Associated instrument
  instrumentType?: "LIKERT" | "ESAI" | "RATING";
  jawabanInstrument?: Record<string, string | number>; // item.id -> rating (1-5) or essay text string
}

export interface JadwalSupervisi {
  id: string;
  guruId: string; // ID from guruList
  tanggal: string; // YYYY-MM-DD
  waktuMulai: string; // HH:MM
  waktuSelesai: string; // HH:MM
  supervisor: string; // e.g. "Khoirul Anam, S.Pd.I."
  kelas: string; // e.g. "Kelas 3"
  mapel: string; // e.g. "Fikih", "IPA"
  status: "Belum Mulai" | "Selesai";
}

export interface InstrumentItem {
  id: string;
  text: string;
}

export interface InstrumentConfig {
  id: string;
  type: "LIKERT" | "ESAI" | "RATING";
  judul: string;
  deskripsi: string;
  items: InstrumentItem[];
  isActive?: boolean;
}

export interface CompetencyScore {
  id: number; // 1 to 14
  score: number; // 1 to 4
  catatan: string; // Evaluator's notes
}

export interface TeacherPKG {
  id: string;
  guruId: string;
  namaGuru: string;
  nipGuru: string;
  pangkatGolongan: string; // e.g., "Penata, III/c"
  jabatan: string; // e.g., "Guru Muda"
  tahun: number; // e.g., 2026
  tanggalPenilaian: string; // YYYY-MM-DD
  penilaiNama: string; // e.g., "Khoirul Anam, S.Pd.I."
  penilaiNip?: string;
  scores: CompetencyScore[]; // exactly 14 items
  totalSkor: number; // sum of scores: 14 to 56
  nilaiSkala100: number; // (totalSkor / 56) * 100
  kategori: "AMAT BAIK" | "BAIK" | "CUKUP" | "SEDANG" | "KURANG";
  angkaKreditPersen: number; // 125, 100, 75, 50, or 25
}

export interface SupervisiIndicatorScore {
  id: string; // e.g. "P1", "P2"
  name: string;
  score: number; // 1 to 4
  catatan: string; // optional
}

export interface TeacherSupervisi {
  id: string;
  guruId: string;
  namaGuru: string;
  nipGuru: string;
  mapelInduk: string;
  tanggalSupervisi: string; // YYYY-MM-DD
  observerNama: string;
  perencanaanScores: SupervisiIndicatorScore[]; // 10 items
  pelaksanaanScores: SupervisiIndicatorScore[]; // 10 items
  penilaianScores: SupervisiIndicatorScore[]; // 6 items
  totalSkor: number; // sum: 26 to 104
  nilaiSkala100: number; // (totalSkor / 104) * 100
  kategori: string; // e.g., "Baik (A)", "Baik (B)", etc.
  rencanaTindakLanjut?: string; // AI generated RTL
  isCompleted: boolean;
}

export interface TagihanUkg {
  id: string;
  namaTagihan: string;
  bulan: string;
  createdAt: string;
}

export interface PengumpulanUkg {
  id: string;
  tagihanId: string;
  namaTagihan: string;
  bulan: string;
  guruId: string;
  namaGuru: string;
  tanggalPengumpulan: string;
  dokumenLink: string;
  videoLink: string;
  status: "Belum Disetujui" | "Sudah Disetujui";
}




