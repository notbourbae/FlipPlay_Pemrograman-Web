# FlipPlay REST API Documentation

## Base URL

    http://127.0.0.1:8000/api

Semua jalur pada tabel sudah mencakup `/api`. Untuk Postman, tetapkan `base_url` ke `http://127.0.0.1:8000/api`, lalu gunakan `{{base_url}}/media`. Ganti `{id}`, `{user}`, dan `{media}` dengan ID dari respons aktual.

Panduan instalasi dan akun lokal tersedia di [README.md](README.md).

## Request Headers

Request JSON:

    Accept: application/json
    Content-Type: application/json

Protected request:

    Authorization: Bearer <token>

Untuk FormData, Content-Type ditentukan otomatis
oleh browser atau Postman.

## Daftar Endpoint

| Method | Endpoint                             | Auth   | Role          | Deskripsi            |
| ------ | ------------------------------------ | ------ | ------------- | -------------------- |
| POST   | /api/auth/register                   | Tidak  | Public        | Registrasi akun      |
| POST   | /api/auth/login                      | Tidak  | Public        | Login pengguna       |
| GET    | /api/auth/me                         | Bearer | User, Creator | Profil pengguna      |
| POST   | /api/auth/logout                     | Bearer | User, Creator | Logout               |
| GET    | /api/media                           | Tidak  | Public        | Daftar media         |
| GET    | /api/media/{id}                      | Tidak  | Public        | Detail media         |
| POST   | /api/media                           | Bearer | Creator       | Tambah media         |
| PATCH  | /api/media/{id}                      | Bearer | Creator       | Update media         |
| PUT    | /api/media/{id}                      | Bearer | Creator       | Update media lengkap |
| DELETE | /api/media/{id}                      | Bearer | Creator       | Hapus media          |
| GET    | /api/users/{user}/collection         | Bearer | User, Creator | Melihat koleksi      |
| POST   | /api/users/{user}/collection         | Bearer | User, Creator | Tambah koleksi       |
| DELETE | /api/users/{user}/collection/{media} | Bearer | User, Creator | Hapus koleksi        |

## 1. Authentication

### Register

Method: POST

Endpoint: /api/auth/register

Authentication: Tidak diperlukan.

Request Body:

    {
        "name": "User Demo",
        "email": "userdemo@gmail.com",
        "password": "Demo12345"
    }

Validasi:

- name: wajib, string, maksimal 255 karakter.
- email: wajib, format email, unik.
- password: wajib, minimal 6 karakter.

Akun baru mendapatkan role user.

Success Response: 201 Created.

Validation Error: 422.

### Login

Method: POST

Endpoint: /api/auth/login

Authentication: Tidak diperlukan.

Request Body:

    {
        "email": "creator@gmail.com",
        "password": "Creator"
    }

Contoh Success Response:

    {
        "message": "Login successfully",
        "user": {
            "id": 1,
            "name": "creator",
            "email": "creator@gmail.com",
            "role": "creator"
        },
        "token": "<jwt_token>"
    }

Success Response: 200 OK.

Error Response:

- 401: email atau password salah.
- 422: validasi gagal.

### Get Profile

Method: GET

Endpoint: /api/auth/me

Authentication: Bearer Token.

Response: data pengguna yang sedang login.

Success Response: 200 OK.

Error Response: 401 Unauthorized.

### Logout

Method: POST

Endpoint: /api/auth/logout

Authentication: Bearer Token.

Success Response: 200 OK.

    {
        "message": "Successfully logged out"
    }

## 2. Media

Detail media menyertakan `data.collected_by` saat relasi pengguna dimuat. Tinjau informasi pribadi pengguna sebelum memublikasikan endpoint ini.

### Get All Media

Method: GET

Endpoint: /api/media

Authentication: Tidak diperlukan.

Query Parameter:

| Parameter | Fungsi                      |
| --------- | --------------------------- |
| page      | Nomor halaman               |
| search    | Pencarian berdasarkan judul |

Contoh:

    GET /api/media?page=1

    GET /api/media?search=anime

Backend menggunakan pagination sebanyak 10 data
per halaman.

Response memiliki properti data, links, dan meta.

Success Response: 200 OK.

### Get Media Detail

Method: GET

Endpoint: /api/media/{id}

Authentication: Tidak diperlukan.

Success Response: 200 OK.

Error Response: 404 Not Found.

### Create Media

Method: POST

Endpoint: /api/media

Authentication: Bearer Token.

Role: Creator.

Request menggunakan JSON jika tidak mengunggah file,
atau multipart/form-data jika menggunakan cover.

| Field      | Tipe    | Ketentuan                          |
| ---------- | ------- | ---------------------------------- |
| title      | String  | Wajib, unik, maksimal 255 karakter |
| type       | String  | Wajib, maksimal 100 karakter       |
| genre      | String  | Wajib, maksimal 100 karakter       |
| rating     | Numeric | Wajib, 0 sampai 100                |
| episodes   | Integer | Opsional, minimal 1                |
| studio     | String  | Opsional, maksimal 150 karakter    |
| cover_path | File    | Opsional, gambar maksimal 10 MB    |

Format cover:

- jpg
- jpeg
- png
- webp

Success Response: 201 Created.

Contoh Response:

    {
        "data": {
            "id": 3,
            "title": "Solo Leveling",
            "type": "Anime",
            "genre": "Action/Fantasy",
            "rating": 89,
            "episodes": 12,
            "studio": "A-1 Pictures",
            "cover_path": "media/contoh.jpg",
            "cover_url": "http://127.0.0.1:8000/storage/media/contoh.jpg"
        }
    }

Error Response:

- 401: token tidak valid.
- 403: bukan creator.
- 422: validasi gagal.

### Update Media

Gunakan `PUT /api/media/{id}` untuk mengirim semua field wajib seperti pada pembuatan media. Gunakan PATCH untuk mengirim hanya field yang berubah.

Method: PATCH

Endpoint: /api/media/{id}

Authentication: Bearer Token.

Role: Creator.

Contoh Request JSON:

    {
        "rating": 95
    }

Untuk update menggunakan file:

Method HTTP: POST

Endpoint: /api/media/{id}

Body: multipart/form-data

| Key        | Value            |
| ---------- | ---------------- |
| \_method   | PATCH            |
| title      | Solo Leveling    |
| rating     | 95               |
| cover_path | File gambar baru |

Laravel akan memproses request sebagai PATCH.

Jika cover baru tidak disertakan, cover lama
tetap dipertahankan.

Success Response: 200 OK.

Error Response:

- 401 Unauthorized.
- 403 Forbidden.
- 404 Not Found.
- 422 Validation Error.

### Delete Media

Method: DELETE

Endpoint: /api/media/{id}

Authentication: Bearer Token.

Role: Creator.

Success Response: 200 OK.

    {
        "message": "Media berhasil dihapus dari FlipPlay"
    }

File cover terkait juga dihapus dari storage.

## 3. User Collection

### Get User Collection

Method: GET

Endpoint: /api/users/{user}/collection

Authentication: Bearer Token.

Success Response: 200 OK.

Respons memuat `data.id`, `data.name`, `data.email`, dan daftar `data.collection`. Gunakan ID akun aktif dari `user.id` pada respons login.

### Add Media to Collection

Method: POST

Endpoint: /api/users/{user}/collection

Authentication: Bearer Token.

Request Body:

    {
        "media_id": 1
    }

Success Response: 201 Created.

Error Response:

- 409: media sudah berada dalam koleksi.
- 422: media_id tidak valid.

### Remove Media from Collection

Method: DELETE

Endpoint: /api/users/{user}/collection/{media}

Authentication: Bearer Token.

Success Response: 200 OK.

Error Response: 404 jika media tidak ditemukan
dalam koleksi.

Catatan keamanan:
Endpoint koleksi pada DemoV1 sudah menggunakan
autentikasi, tetapi pemeriksaan kepemilikan koleksi
masih perlu ditambahkan sebelum digunakan di production.

## 4. Validation Error

Contoh response status 422:

    {
        "message": "Judul media wajib diisi.",
        "errors": {
            "title": [
                "Judul media wajib diisi."
            ],
            "type": [
                "Jenis media wajib diisi."
            ]
        }
    }

Frontend menampilkan pesan berdasarkan nama field
pada properti errors.

## 5. HTTP Status Code

| Status | Keterangan            |
| ------ | --------------------- |
| 200    | OK                    |
| 201    | Created               |
| 401    | Unauthorized          |
| 403    | Forbidden             |
| 404    | Not Found             |
| 409    | Conflict              |
| 422    | Unprocessable Content |
| 500    | Internal Server Error |

## 6. CORS

Backend lokal berjalan di `http://127.0.0.1:8000`. Konfigurasi `FlipPlay Backend/config/cors.php` mengizinkan origin berikut.

- `http://127.0.0.1:5500`
- `http://127.0.0.1:5501`
- `http://localhost:5500`
- `http://localhost:5501`

## 7. Pengujian dengan Postman

Pilih **Import** dan buka [FlipPlay-7Vars.postman_collection.json](postman/FlipPlay-7Vars.postman_collection.json). Koleksi ini memuat 20 request dalam 5 folder. Jalankan secara manual karena beberapa ID dan file perlu dipilih saat pengujian.

| Variabel koleksi | Isi atau cara pengisian |
|---|---|
| `base_url` | `http://127.0.0.1:8000/api` |
| `user_email`, `user_password` | Kredensial akun user lokal |
| `creator_email`, `creator_password` | Kredensial akun creator lokal |
| `user_token` | Diisi otomatis oleh skrip **Login User** |
| `creator_token` | Diisi otomatis oleh **Login Creator** dan dihapus oleh **Logout Creator** |

**ID_USER, ID_MEDIA, dan ID_COVER adalah penanda teks.** Ganti langsung di URL atau body pada request terkait. Ketiganya tidak tersimpan sebagai variabel koleksi.

### Urutan pengujian

1. **01 - Authentication**. Untuk mencoba Register gunakan email baru. Jalankan Login User dan Login Creator dengan akun demo. Catat `user.id` dari Login User sebagai ID_USER. Periksa Get Profile. Tunda Logout Creator.
2. **02 - Media**. Jalankan Get All Media dan Create Media. Catat `data.id` dari hasil pembuatan sebagai ID_MEDIA. Gunakan ID ini untuk Get Media Detail dan Update Media. Tunda Delete Media.
3. **03 - Cover Upload**. Pilih berkas gambar lokal pada field `cover_path` untuk Create Media with Cover. Gunakan ID media baru sebagai ID_COVER untuk Update Cover dan Delete Cover Test Media. Pilih gambar pengganti sebelum mengirim Update Cover.
4. **04 - User Collection**. Ganti ID_USER di ketiga URL. Pada Add to Collection isi body dengan ID media dari langkah 2, misalnya `{"media_id": 17}` jika ID aktualnya 17. Periksa Get Collection sebelum dan setelah menambahkan, kemudian jalankan Remove from Collection dengan ID_MEDIA yang sama.
5. **05 - Error Testing**. Periksa respons 401 tanpa token, 403 dengan role user, 422 untuk input tidak valid, dan 404 untuk ID yang tidak ada.
6. **Pembersihan**. Kembali ke folder 02 dan jalankan Delete Media untuk media percobaan langkah 2. Terakhir jalankan Logout Creator di folder 01.

Jika muncul 401 setelah logout, jalankan Login Creator kembali sebelum menguji operasi creator. Jangan membagikan hasil ekspor yang berisi token aktif atau kredensial pribadi.
