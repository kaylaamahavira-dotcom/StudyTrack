// ============================================================
// server.js - Entry point backend StudyTrack (MySQL)
// File pertama yang dijalankan saat kamu ketik: node server.js
// ============================================================

// ---------- 1. IMPORT LIBRARY ----------
const express = require('express');            // Framework web: membuat server dan route API
const cors = require('cors');                  // Mengizinkan frontend mengakses backend (lintas origin)
const cookieParser = require('cookie-parser'); // Membaca cookie dari request (dipakai untuk sesi login)
const path = require('path');                  // Menyusun alamat folder/file yang aman di Windows

// Membaca file backend/.env ke process.env (PORT, DB_*, FONNTE_TOKEN, dll.)
// path.join(__dirname, '.env') = file .env di folder yang sama dengan server.js
require('dotenv').config({ path: path.join(__dirname, '.env') });

// ---------- 2. VALIDASI KONFIGURASI (US-19) ----------
// Mengecek apakah kredensial sudah diisi di .env.
// Yang dicetak hanya NAMA variabel, tidak pernah nilainya (token/password aman dari log).
function validateEnvConfig() {
  // has(key) = true jika variabel ada, tidak kosong, dan bukan placeholder ("your_..." / "ISI_...")
  const has = (key) => {
    const v = process.env[key];
    return Boolean(v && v.trim() && !v.startsWith('your_') && !v.startsWith('ISI_'));
  };

  // Cek token WhatsApp (Fonnte)
  if (has('FONNTE_TOKEN')) {
    console.log('[Konfigurasi] FONNTE_TOKEN terbaca.');
  } else {
    console.warn('[Konfigurasi] FONNTE_TOKEN belum diatur di backend/.env. Notifikasi WhatsApp tidak akan berjalan.');
  }

  // Cek kredensial email (SMTP): kumpulkan variabel yang masih kosong
  const smtpMissing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'].filter((k) => !has(k));
  if (smtpMissing.length === 0) {
    console.log('[Konfigurasi] Kredensial SMTP terbaca.');
  } else {
    // Hanya nama variabel yang dicetak, bukan nilainya
    console.warn(`[Konfigurasi] ${smtpMissing.join(', ')} belum diatur. Notifikasi email tidak akan berjalan.`);
  }
}

// ---------- 3. IMPORT MODUL LOKAL ----------
const { initDB } = require('./db');             // Koneksi + inisialisasi database MySQL
const authRoutes = require('./routes/auth');    // Route login/registrasi (alamat /auth/...)
const apiRoutes = require('./routes/api');      // Route API utama (tugas, kalender, statistik, notifikasi)

// ---------- 4. BUAT APLIKASI EXPRESS ----------
const app = express();                          // Membuat aplikasi server
const PORT = process.env.PORT || 5000;          // Port dari .env, default 5000 jika tidak diisi

// ---------- 5. MIDDLEWARE ----------
// Middleware = "penyaring" yang dilewati setiap request sebelum sampai ke route.
app.use(cors({
  origin: true,        // Izinkan asal (origin) mana pun yang meminta
  credentials: true    // Izinkan pengiriman cookie bersama request
}));
app.use(express.json({ limit: '5mb' }));            // Membaca body JSON, maksimal 5 MB (misal foto avatar)
app.use(express.urlencoded({ extended: true }));    // Membaca data form biasa
app.use(cookieParser());                            // Mengaktifkan pembacaan cookie

// ---------- 6. FILE STATIC FRONTEND ----------
// Di folder studytrack (2), frontend ada di folder "frontend/" (sejajar dengan folder backend),
// jadi seluruh folder itu disajikan lewat alamat /frontend.
// Contoh: /frontend/auth/auth.html -> file ../frontend/auth/auth.html
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// ---------- 7. REDIRECT HALAMAN UTAMA ----------
// Saat membuka http://localhost:5000/ , otomatis diarahkan ke halaman login
app.get('/', (req, res) => {
  res.redirect('/frontend/auth/auth.html');
});

// ---------- 8. ROUTES ----------
app.use('/auth', authRoutes);  // Semua alamat berawalan /auth ditangani routes/auth.js
app.use('/', apiRoutes);       // Alamat lainnya ditangani routes/api.js

// ---------- 9. PENANGANAN ERROR ----------
// Menangkap error dari route mana pun dan mengirim balasan JSON yang rapi
// (4 parameter: err, req, res, next = tanda khusus error handler di Express)
app.use((err, req, res, next) => {
  console.error(err);                                                              // Catat error di terminal
  res.status(err.status || 500).json({ message: err.message || 'Terjadi kesalahan pada server' });
});

// ---------- 10. MENJALANKAN SERVER ----------
async function startServer() {
  try {
    validateEnvConfig();        // Langkah 1: cek kredensial di .env (US-19)
    await initDB();             // Langkah 2: konek ke MySQL dan siapkan tabel (tunggu sampai selesai)

    // Langkah 3: mulai mendengarkan request di port yang ditentukan
    app.listen(PORT, () => {
      console.log(`=========================================`);
      console.log(`StudyTrack MySQL Backend aktif di port ${PORT}`);
      console.log(`URL: http://localhost:${PORT}`);
      console.log(`Frontend: http://localhost:${PORT}/frontend/auth/auth.html`);
      console.log(`Database: MySQL (${process.env.DB_NAME || 'studytrack_db'})`);
      console.log(`=========================================`);
    });

    // Langkah 4: nyalakan scheduler notifikasi (US-09), jadwalnya dari NOTIF_CRON di .env
    const { startScheduler } = require('./services/notifScheduler');
    startScheduler();
    console.log('WhatsApp scheduler: aktif');
  } catch (err) {
    // Jika gagal (biasanya MySQL belum menyala), tampilkan pesan yang membantu
    console.error('Gagal menghubungkan ke MySQL:', err.message);
    console.error('Pastikan service MySQL Anda (XAMPP / Laragon / MySQL Service) sudah berjalan.');
  }
}

startServer();  // Panggil fungsi di atas: titik awal seluruh backend