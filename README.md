# StudyTrack

Aplikasi manajemen waktu belajar dan tugas kuliah dengan arsitektur **frontend** dan **backend (MySQL)** terpisah.

---

## 📁 Struktur Folder Proyek

Saat pertama kali membuka folder `studytrack`, hanya ada dua folder utama dan file dokumentasi ini:

```text
studytrack/
├── backend/                 # Backend Node.js + Express + MySQL
│   ├── middleware/
│   │   └── auth.js          # Verifikasi sesi & role admin
│   ├── routes/
│   │   ├── auth.js          # Register, Login, Logout, Reset Password
│   │   └── api.js           # Tugas, Rencana, Profil, Notifikasi, Admin
│   ├── services/
│   │   └── notificationService.js # Sinkronisasi tabel notifikasi email & WA
│   ├── .env                 # Konfigurasi koneksi MySQL (Host, User, Pass, DB)
│   ├── schema.sql           # File dump SQL MySQL jika ingin import manual via phpMyAdmin
│   ├── db.js                # Inisialisasi otomatis pool koneksi MySQL & tabel
│   ├── package.json
│   └── server.js            # Entry point Express API
│
├── frontend/                # Antarmuka Pengguna (Web Client)
│   ├── css/
│   │   └── style.css        # Gaya global bersama (shell, sidebar, header, modal profil)
│   ├── js/
│   │   ├── api.js           # Client API (menghubungkan ke MySQL backend & fallback lokal)
│   │   └── common.js        # Fungsi shell bersama & navigasi
│   ├── auth/                # Halaman Masuk / Daftar / Reset Password
│   ├── dashboard/           # Halaman Beranda / Dashboard Mahasiswa
│   ├── tasks/               # Halaman Daftar Tugas Kuliah
│   ├── calendar/            # Halaman Kalender Deadline
│   ├── stats/               # Halaman Statistik Belajar
│   ├── notifications/       # Halaman Pengaturan Notifikasi
│   ├── admin/               # Halaman Dashboard Administrator
│   ├── admin-pengguna/      # Halaman Manajemen Akun Pengguna
│   └── admin-notifikasi/    # Halaman Riwayat & Log Notifikasi
│
└── README.md
```

---

## 🗄️ Database & Tabel Khusus Notifikasi (MySQL)

Backend menggunakan database **MySQL** (`studytrack_db`) dengan tabel-tabel terstruktur:

1. **`users`** — Menyimpan kredensial dan peran (`admin` / `user`).
2. **`tasks`** — Menyimpan tugas kuliah, deadline, prioritas, dan status selesai.
3. **`plans`** — Menyimpan rencana belajar harian beserta durasi target menit.
4. **`notif_settings`** — Menyimpan pengaturan saluran aktif dan pengingat (H-7, H-3, H-1).
5. **`email_notifications` (Tabel Khusus Email)** — Antrean & log pengiriman email (`Tertunda`, `Berhasil`, `Gagal`, `Tidak Terkirim`, `note`, `sent_at`).
6. **`wa_notifications` (Tabel Khusus WhatsApp)** — Antrean & log pengiriman WhatsApp (`Tertunda`, `Berhasil`, `Gagal`, `Tidak Terkirim`, `note`, `sent_at`).
7. **`sessions`** — Mengelola sesi login token pengguna.

> 💡 **Otomatisasi**: Backend akan otomatis membuat database `studytrack_db` beserta tabel-tabelnya jika MySQL Anda sedang aktif! Jika Anda lebih suka import manual di phpMyAdmin, file [`backend/schema.sql`](file:///c:/Users/User/OneDrive/Dokumen/studytrack/backend/schema.sql) juga telah disediakan.

---

## 🚀 Cara Menjalankan Backend dengan MySQL

1. **Nyalakan MySQL**:
   - Jika memakai **XAMPP**: Buka XAMPP Control Panel lalu klik **Start** pada modul **MySQL** (dan Apache jika perlu).
   - Jika memakai **Laragon**: Klik tombol **Start All**.

2. **Atur Password MySQL (Opsional)**:
   - Buka file [`backend/.env`](file:///c:/Users/User/OneDrive/Dokumen/studytrack/backend/.env).
   - Default XAMPP biasanya `DB_USER=root` dan `DB_PASSWORD=` (tanpa password). Sesuaikan jika MySQL Anda memiliki password.

3. **Install & Jalankan**:
   ```bash
   cd backend
   npm install
   npm start
   ```
4. Akses antarmuka web di browser melalui `http://localhost:5000/frontend/auth/auth.html` atau buka langsung file HTML di browser.

---

## 💻 Akun Demo

- **Mahasiswa**: `Mahasiswa` / `123456` atau `satrio` / `test`
- **Admin**: `admin` / `admin123`
