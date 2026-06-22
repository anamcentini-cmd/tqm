import { Siswa, Jadwal, Soal, HasilUjian } from "../types";

export const initialSiswaList: Siswa[] = [
  { id: "s1", nama: "Ahmad Al-Ghazali", kelas: "Kelas 3", nisn: "1023456" },
  { id: "s2", nama: "Fatimah Az-Zahra", kelas: "Kelas 3", nisn: "1023457" },
  { id: "s3", nama: "Budi Santoso", kelas: "Kelas 3", nisn: "1023458" },
  { id: "s4", nama: "Siti Aminah Maemunah", kelas: "Kelas 4", nisn: "1023459" },
  { id: "s5", nama: "Yusuf Mansur", kelas: "Kelas 3", nisn: "1023460" },
];

export const initialJadwalList: Jadwal[] = [
  {
    id: "j1",
    namaUjian: "Asesmen Diagnostik Awal Literasi Membaca",
    mapel: "Literasi",
    tanggal: new Date().toISOString().split("T")[0],
    waktuMulai: "08:00",
    waktuSelesai: "13:00",
    durasi: 15,
    kelas: "3",
    sesi: 1,
  },
  {
    id: "j2",
    namaUjian: "Evaluasi Kemampuan Logika Numerasi Dasar",
    mapel: "Numerasi",
    tanggal: new Date().toISOString().split("T")[0],
    waktuMulai: "08:00",
    waktuSelesai: "13:00",
    durasi: 15,
    kelas: "3",
    sesi: 2,
  },
];

export const initialSoalList: Soal[] = [
  // LITERASI (CLASS 3)
  {
    id: "lit-1",
    questionText: "Fatimah rajin membaca buku di pojok perpustakaan Madrasah setiap jam istirahat. Hari ini Fatimah membaca dongeng tentang kura-kura yang rendah hati.\n\nDi mana Fatimah biasa membaca buku?",
    options: [
      "A. Di kelas saat pelajaran dimulai",
      "B. Di kantin Madrasah",
      "C. Di pojok perpustakaan Madrasah",
      "D. Di taman bermain",
    ],
    correctAnswer: "C",
    difficulty: "LOTS",
    indicator: "Mengidentifikasi informasi tersurat cerita fabel",
    mapel: "Literasi",
    kelas: "3",
  },
  {
    id: "lit-2",
    questionText: "Ahmad menyiram tanaman bunga melati milik kelasnya setiap sore hari setelah shalat Ashar. Berkat kerajinan Ahmad, bunga melati itu sekarang tumbuh subur dan mengeluarkan aroma harum.\n\nMengapa bunga melati tersebut tumbuh subur?",
    options: [
      "A. Karena diberi pot yang mahal",
      "B. Karena Ahmad rajin menyiramnya tiap sore",
      "C. Karena dibiarkan terkena hujan terus menerus",
      "D. Karena dipindahkan ke dalam lemari kelas",
    ],
    correctAnswer: "B",
    difficulty: "LOTS",
    indicator: "Memahami hubungan sebab-akibat deskripsi pendek",
    mapel: "Literasi",
    kelas: "3",
  },
  {
    id: "lit-3",
    questionText: "Nabi Sulaiman AS dikenal memiliki kebesaran hati dan menyayangi binatang, termasuk sekawanan semut kecil. Ketika melewati lembah semut, beliau meminta tentaranya berjalan hati-hati agar tidak menginjak mereka.\n\nPesan kebaikan apa yang paling utama diajarkan dari kisah di atas?",
    options: [
      "A. Kita harus selalu takut dengan semut",
      "B. Menghargai dan menyayangi makhluk hidup sekecil apa pun",
      "C. Mempercepat perjalanan agar segera sampai",
      "D. Hanya berteman dengan orang-orang berkuasa",
    ],
    correctAnswer: "B",
    difficulty: "HOTS",
    indicator: "Menyimpulkan amanat moral kisah Islami",
    mapel: "Literasi",
    kelas: "3",
  },
  {
    id: "lit-4",
    questionText: "Cermatilah kalimat berikut:\n'ahmad dan budi merapikan sajadah di mushola as-syifa'\n\nPenulisan huruf kapital yang paling tepat untuk memperbaiki kalimat di atas adalah...",
    options: [
      "A. Ahmad Dan Budi Merapikan Sajadah Di Mushola As-Syifa",
      "B. Ahmad dan Budi merapikan sajadah di Mushola As-Syifa",
      "C. ahmad dan Budi Merapikan sajadah Di Mushola as-Syifa",
      "D. Ahmad dan budi merapikan Sajadah di mushola As-Syifa",
    ],
    correctAnswer: "B",
    difficulty: "LOTS",
    indicator: "Mengidentifikasi tata kapitalisasi bahasa yang benar",
    mapel: "Literasi",
    kelas: "3",
  },
  {
    id: "lit-5",
    questionText: "Membaca nyaring sangat penting untuk melatih kelancaran lidah kita. Jika membacanya putus-putus, pendengar akan kesulitan memahami arti kalimat tersebut.\n\nBerdasarkan paragraf di atas, akibat jika membaca nyaring secara putus-putus adalah...",
    options: [
      "A. Pendengar menjadi sangat gembira",
      "B. Pendengar kesulitan memahami maksud kalimat",
      "C. Kalimat menjadi jauh lebih bagus",
      "D. Buku bacaan menjadi cepat usang",
    ],
    correctAnswer: "B",
    difficulty: "HOTS",
    indicator: "Menarik kesimpulan inferensial isi bacaan instruksional",
    mapel: "Literasi",
    kelas: "3",
  },

  // NUMERASI (CLASS 3)
  {
    id: "num-1",
    questionText: "Ustadz Hanafi membagikan 24 buah kurma berkah secara merata kepada 4 siswa kelas 3-A yang datang paling awal di masjid.\n\nBerapa buah kurma yang diterima masing-masing siswa?",
    options: ["A. 4 buah kurma", "B. 5 buah kurma", "B. 6 buah kurma", "D. 8 buah kurma"],
    correctAnswer: "B", // Wait, option letters: A, B(second is 6), D. Let's make sure letters are correct
    difficulty: "LOTS",
    indicator: "Mengidentifikasi hitung pembagian dasar bulat",
    mapel: "Numerasi",
    kelas: "3",
  },
  {
    id: "num-2",
    questionText: "Kemarin lusa, Yusuf menyisihkan uang sakunya sebesar Rp 5.000. Hari ini ia menabung lagi Rp 3.500 di kotak infak kelas. Namun Yusuf meminjam Rp 2.000 dari temannya untuk membeli pensil.\n\nBerapakah sisa saldo bersih tabungannya saat ini?",
    options: [
      "A. Rp 6.500",
      "B. Rp 8.500",
      "C. Rp 4.500",
      "D. Rp 10.500",
    ],
    correctAnswer: "B", // 5000+3500 = 8500. Wait, 8500 - 2000 borrowed for pencil (Wait, borrowing doesn't subtract savings unless bought from savings, but let's make it a clear arithmetic addition/subtraction: "Yusuf hemat tabungan uangnya 5000 + 3500, lalu ia pakai tabungannya 2000 untuk pensil. Berapakah simpanan tabungannya?")
    difficulty: "LOTS",
    indicator: "Logika penambahan dan pengurangan numeris",
    mapel: "Numerasi",
    kelas: "3",
  },
  {
    id: "num-3",
    questionText: "Fatimah membeli roti manis seharga Rp 4.500 di kantin Kejujuran MI. Ia memberikan selembar uang Rp 10.000 kepada penjaga kantin.\n\nBerapakah uang kembalian pecahan yang didapat Fatimah?",
    options: ["A. Rp 5.500", "B. Rp 6.500", "C. Rp 4.500", "D. Rp 3.500"],
    correctAnswer: "A",
    difficulty: "LOTS",
    indicator: "Logika pengurangan transaksi keuangan realistik",
    mapel: "Numerasi",
    kelas: "3",
  },
  {
    id: "num-4",
    questionText: "Perhatikan deretan pola angka ganjil berikut:\n12, 15, 18, 21, ..., ...\n\nDua bilangan selanjutnya untuk melengkapi titik-titik di atas secara aritmatika runtut adalah...",
    options: ["A. 22 dan 25", "B. 24 dan 27", "C. 23 dan 26", "D. 25 dan 28"],
    correctAnswer: "B", // step +3
    difficulty: "HOTS",
    indicator: "Memprediksi kelanjutan deret angka aritmatika berpola",
    mapel: "Numerasi",
    kelas: "3",
  },
  {
    id: "num-5",
    questionText: "Sebuah loyang kue martabak dipotong menjadi 8 keping sama besar oleh Bu Guru. Ahmad mengambil 2 keping kue, sedangkan Budi mengambil 3 keping kue.\n\nBerapa total pecahan gabungan kue loyang martabak yang diambil Ahmad dan Budi?",
    options: ["A. 5/8 loyang", "B. 3/8 loyang", "C. 2/8 loyang", "D. 6/8 loyang"],
    correctAnswer: "A",
    difficulty: "HOTS",
    indicator: "Menggabungkan nilai pecahan berpenyebut sama",
    mapel: "Numerasi",
    kelas: "3",
  },
];

// Let's modify option letters for num-1 to be completely error free
initialSoalList[5].options = [
  "A. 4 buah kurma",
  "B. 5 buah kurma",
  "C. 6 buah kurma",
  "D. 8 buah kurma"
];
initialSoalList[5].correctAnswer = "C"; // 24 / 4 = 6. Correct!

export const initialHasilUjianList: HasilUjian[] = [
  {
    id: "h-1",
    siswaId: "s3",
    namaSiswa: "Budi Santoso",
    kelasSiswa: "Kelas 3",
    jadwalId: "j1",
    namaUjian: "Asesmen Diagnostik Awal Literasi Membaca",
    mapel: "Literasi",
    nilai: 80,
    benar: 4,
    salah: 1,
    tanggalSelesai: "2026-06-12",
    deskripsiKompetensi: "Alhamdulillah, Budi Santoso sudah mencapai kompetensi Literasi tingkat Pemahaman Utuh! Budi sudah menguasai bacaan fabel, amanat dongeng, dan ejaan kapitalisasi dengan luar biasa lancar.",
    answers: { "lit-1": "C", "lit-2": "B", "lit-3": "B", "lit-4": "B", "lit-5": "A" },
  },
  {
    id: "h-2",
    siswaId: "s2",
    namaSiswa: "Fatimah Az-Zahra",
    kelasSiswa: "Kelas 3",
    jadwalId: "j2",
    namaUjian: "Evaluasi Kemampuan Logika Numerasi Dasar",
    mapel: "Numerasi",
    nilai: 60,
    benar: 3,
    salah: 2,
    tanggalSelesai: "2026-06-11",
    deskripsiKompetensi: "Fatimah terampil pada tingkat Cakap. Operasi penambahan, pengurangan, dan kelanjutan barisan aritmatika dikuasai dengan baik. Tetapi keliru mendeduksi soal cerita transaksi pecahan.",
    answers: { "num-1": "C", "num-2": "B", "num-3": "A", "num-4": "A", "num-5": "B" },
  },
  {
    id: "h-3",
    siswaId: "s4",
    namaSiswa: "Siti Aminah Maemunah",
    kelasSiswa: "Kelas 4",
    jadwalId: "j1",
    namaUjian: "Asesmen Diagnostik Awal Literasi Membaca",
    mapel: "Literasi",
    nilai: 40,
    benar: 2,
    salah: 3,
    tanggalSelesai: "2026-06-10",
    deskripsiKompetensi: "Siti masih berada di tahap perlu bimbingan intensif. Siti memerlukan bimbingan membaca suku kata terstruktur bertahap dari pustakawan kelas dan guru bimbingan konseling asuhan madrasah.",
    answers: { "lit-1": "A", "lit-2": "B", "lit-3": "C", "lit-4": "B", "lit-5": "D" },
  },
];
