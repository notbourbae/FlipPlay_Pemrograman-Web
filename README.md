# FlipPlay

## Deskripsi Project

FlipPlay merupakan aplikasi katalog media berbasis web yang
dikembangkan untuk memenuhi tugas praktikum Pemrograman Web
Modul 4, Modul 5, dan Modul 6.

Aplikasi menyediakan katalog media, autentikasi JWT, pembatasan
hak akses berdasarkan role, serta Creator Studio untuk mengelola
konten melalui REST API Laravel.

## Fitur Utama

### User

- Registrasi akun.
- Login dan logout.
- Melihat katalog media.
- Mencari dan memfilter konten.
- Melihat detail media.

### Creator

- Seluruh fitur pengguna biasa.
- Mengakses Creator Studio.
- Menambahkan konten.
- Mengubah konten.
- Menghapus konten.
- Mengunggah dan mengganti gambar cover.

### Fitur Sistem

- REST API Laravel.
- JWT Authentication.
- Role-Based Access Control (RBAC).
- Route Guard.
- Centralized API Fetch.
- FormData File Upload.
- Loading State.
- Error Handling.
- Validasi error per field.
- Konfigurasi CORS.

## Teknologi

| Teknologi       | Kegunaan                   |
| --------------- | -------------------------- |
| Laravel 13      | Backend REST API           |
| PHP 8.3         | Bahasa pemrograman backend |
| MySQL           | Database                   |
| JWT             | Autentikasi                |
| HTML5           | Struktur frontend          |
| JavaScript      | Logika frontend            |
| Tailwind CSS    | Styling frontend           |
| Laravel Storage | Penyimpanan gambar         |
| Postman         | Pengujian API              |

## Menjalankan FlipPlay secara lokal

Siapkan PHP 8.3 atau versi 8.x yang lebih baru, Composer, MySQL, Node.js, npm, serta VS Code dengan Live Server. Postman bersifat opsional. Contoh perintah menggunakan PowerShell dari folder utama `DemoV1`.

### 1. Siapkan backend

Buat database kosong bernama `flipplay_api` di MySQL. Buka terminal pertama dan jalankan perintah berikut.

```powershell
Set-Location "FlipPlay Backend"
composer install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Sesuaikan nilai berikut di `.env` dengan konfigurasi lokal. Isi nama pengguna dan kata sandi MySQL milikmu.

```dotenv
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_api
DB_USERNAME=nama_pengguna_mysql
DB_PASSWORD=kata_sandi_mysql
```

Pada instalasi baru, buat kunci yang masih kosong. Pertahankan kunci yang sudah digunakan aplikasi.

```powershell
php artisan key:generate
php artisan jwt:secret
```

Siapkan tabel, akun demo, dan data awal. Jalankan `storage:link` sekali jika tautan `public/storage` belum ada.

```powershell
php artisan optimize:clear
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

Biarkan terminal terbuka. Kunjungi [daftar media](http://127.0.0.1:8000/api/media) untuk memeriksa respons JSON dengan properti `data`, `links`, dan `meta`.

### 2. Jalankan frontend

Buka terminal kedua di folder utama `DemoV1`.

```powershell
npm install
npx @tailwindcss/cli -i ./src/main.css -o ./src/output.css --watch
```

Buka folder `DemoV1` di VS Code. Klik kanan `src/index.html`, lalu pilih **Open with Live Server**. Gunakan port yang ditampilkan Live Server, misalnya [5501](http://127.0.0.1:5501/src/index.html) atau [5500](http://127.0.0.1:5500/src/index.html).

`FlipPlay Backend/config/cors.php` mengizinkan kedua port tersebut pada `127.0.0.1` dan `localhost` melalui HTTP. Jika alamat backend berubah, sesuaikan `API_BASE_URL` di `src/js/api.js` dan `APP_URL` di `.env`.

## Akun Demo

| Role    | Email              | Password |
| ------- | ------------------ | -------- |
| User    | Brillian@gmail.com | Brillian |
| Creator | creator@gmail.com  | Creator  |

Akun tersebut hanya digunakan untuk pengujian lokal.

## Struktur Project

    DemoV1/
    ├── FlipPlay Backend/
    │   ├── app/
    │   ├── bootstrap/
    │   ├── config/
    │   ├── database/
    │   ├── public/
    │   ├── routes/
    │   ├── storage/
    │   ├── .env.example
    │   └── artisan
    │
    ├── src/
    │   ├── index.html
    │   ├── preview.html
    │   ├── login.html
    │   ├── register.html
    │   ├── creator-studio.html
    │   ├── main.css
    │   ├── output.css
    │   └── js/
    │       ├── api.js
    │       ├── auth.js
    │       ├── navigation.js
    │       ├── home.js
    │       ├── contact.js
    │       ├── profile.js
    │       ├── shell.js
    │       └── creator.js
    │
    ├── postman/
    │   └── FlipPlay-7Vars.postman_collection.json
    ├── package.json
    ├── API.md
    └── README.md

## Arsitektur Sistem

Frontend HTML, Tailwind CSS, dan JavaScript
berkomunikasi dengan backend Laravel melalui REST API.

Seluruh request API internal menggunakan fungsi apiFetch
yang menyediakan base URL, Authorization Bearer Token,
serta penanganan response dan error.

Laravel menjalankan autentikasi, middleware role,
validasi request, pengelolaan database MySQL,
dan penyimpanan file.

## Autentikasi dan Authorization

FlipPlay menggunakan JWT sebagai mekanisme autentikasi.

Token disimpan pada localStorage setelah login berhasil.
Token dikirim melalui header Authorization Bearer
pada request yang membutuhkan autentikasi.

Role user hanya dapat mengakses fitur pengguna biasa.
Role creator dapat mengelola konten melalui Creator Studio.

Route guard memeriksa token dan role melalui backend.

Middleware Laravel tetap menjadi lapisan utama
pembatasan akses terhadap endpoint yang dilindungi.

## File Upload

Upload cover menggunakan FormData dengan field cover_path.

Format gambar:

- JPG
- JPEG
- PNG
- WebP

Ukuran maksimal file adalah 10 MB berdasarkan validasi Laravel.
Batas upload PHP dan server juga harus mendukung ukuran tersebut.

File disimpan pada storage/app/public/media.

API mengembalikan cover_url untuk menampilkan gambar
pada halaman Creator Studio dan katalog utama.

Update file menggunakan POST dengan \_method=PATCH.

## Alur demo dan penanganan kesalahan

| Langkah | Hasil yang diharapkan | Kode terkait |
|---|---|---|
| Buka katalog dengan koneksi lambat | Lima placeholder tampil selama pemuatan. Frontend menggabungkan halaman API yang masing-masing berisi maksimal 10 media. | `src/js/home.js` |
| Masuk sebagai user dan buka `src/creator-studio.html` langsung | Menu studio tersembunyi. Setelah memeriksa `/auth/me`, halaman mengarahkan user ke login. | `src/js/navigation.js`, `src/js/creator.js` |
| Masuk sebagai creator dan tambahkan media dengan judul unik serta cover | Tombol menampilkan “Menyimpan...” dan mencegah pengiriman ganda. Daftar diperbarui setelah respons 201. | `src/js/creator.js` |
| Tambahkan judul yang sama lagi | API mengembalikan 422 dan form menampilkan pesan pada kolom judul. | `showValidationErrors()` |
| Ubah rating tanpa memilih gambar baru | Nilai baru tersimpan dan cover sebelumnya tetap digunakan. | `src/js/creator.js` |
| Hapus media percobaan | Setelah konfirmasi, tombol menampilkan “Menghapus...” selama request berlangsung. | `deleteMedia()` |
| Logout dan buka kembali studio | Sesi lokal dibersihkan dan pengguna diarahkan ke login. | `src/js/navigation.js`, `creatorGuard()` |

`apiFetch()` memeriksa `response.ok` dan meneruskan status serta isi kesalahan ke pemanggil. Respons 401 pada login menunjukkan kredensial salah. Pada permintaan yang memerlukan sesi aktif seperti `/auth/me`, 401 memicu pembersihan sesi. Respons 403 menunjukkan hak akses tidak mencukupi. Blok `finally` memulihkan status tombol setelah proses selesai.

## Dokumentasi dan pengujian API

Lihat [API.md](API.md) untuk daftar endpoint, contoh payload, kode status, dan pengaturan Postman. Koleksi pribadi tersedia melalui API. Frontend DemoV1 belum memanggil endpoint koleksi.

Impor [koleksi Postman](postman/FlipPlay-7Vars.postman_collection.json) melalui **Import**. Koleksi berisi 20 request dalam 5 folder. Jalankan secara manual mengikuti [urutan pengujian](API.md#7-pengujian-dengan-postman). Tunda **Logout Creator** dan **Delete Media** sampai pengujian yang memerlukan token dan media tersebut selesai.

Paket ini berisi dokumentasi dan koleksi untuk ditambahkan ke folder utama DemoV1. Akun demo hanya untuk pengujian lokal.

## Sebelum deployment

- Terapkan pemeriksaan kepemilikan koleksi di backend sebelum membuka akses publik. Saat ini rute koleksi memerlukan login, tetapi `UserController` belum mencocokkan pemilik koleksi dengan pengguna aktif.
- Tinjau data `collected_by` pada detail media publik karena `UserResource` menyertakan email.
- Gunakan HTTPS, atur `APP_DEBUG=false`, dan sesuaikan URL serta origin dengan server tujuan. Jangan gunakan akun demo di produksi.

## Keamanan

- File .env tidak boleh dipublikasikan.
- JWT_SECRET dan APP_KEY tidak boleh dibagikan.
- Password akun demo hanya untuk penggunaan lokal.
- Protected route menggunakan middleware autentikasi.
- Creator Studio menggunakan pembatasan role creator.
- Data pengguna dirender menggunakan DOM manipulation
  dan textContent untuk mengurangi risiko XSS.
- Token JWT pada localStorage harus dilindungi dari XSS.

## Pengembang

Nama : Brillian Daniar Kautama

NIM : 202410370110166

Program Studi : Informatika

Universitas Muhammadiyah Malang

Mata Kuliah : Pemrograman Web

Modul : 6 - Integrasi Frontend, Dokumentasi & Deployment
