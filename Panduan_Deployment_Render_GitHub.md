# Panduan Meng-onlinekan Web (Deploy) ke Render via GitHub

Ini adalah cara terbaik dan paling profesional! Karena menggunakan GitHub, setiap kali Anda membuat perubahan kode di komputer, website Anda di Render akan ter-update secara otomatis.

Saya telah **memperbaiki file `requirements.txt`** Anda (menghapus *error* format/spasi aneh) dan **menyiapkan sistem Git** di dalam folder komputer Anda. Semua kode Anda sudah saya bungkus rapi (di-*commit*).

Silakan ikuti langkah-langkah berikut:

## Tahap 1: Mengunggah Kode ke GitHub
1. Buka [GitHub.com](https://github.com/) di *browser* dan masuk ke akun Anda.
2. Buat *repository* baru dengan mengklik tombol **"New"** (warna hijau) atau ikon **"+"** di pojok kanan atas.
3. Beri nama *repository* tersebut (misal: `cek-jantung-knn`), biarkan dalam mode *Public*, lalu klik **"Create repository"**.
4. Biarkan halaman GitHub tersebut terbuka.
5. Sekarang, buka terminal/CMD/PowerShell di komputer Anda, pastikan Anda berada di dalam folder proyek (`c:\laragon\www\KNN RESIKO JANTUNG`).
6. *Copy-paste* perintah berikut ke terminal Anda secara berurutan (GANTI bagian URL dengan alamat *repository* GitHub Anda yang baru dibuat):
   ```bash
   git branch -M main
   git remote add origin https://github.com/NAMA_GITHUB_ANDA/cek-jantung-knn.git
   git push -u origin main
   ```
   *(Jika diminta, masukkan kredensial/password GitHub Anda).*
7. *Refresh* halaman GitHub Anda. Kode website Anda sekarang sudah aman berada di awan (GitHub)!

## Tahap 2: Menghubungkan GitHub ke Render.com
1. Buka [Render.com](https://render.com/) dan buat akun (disarankan menggunakan opsi **Sign in with GitHub**).
2. Setelah masuk ke *Dashboard* Render, klik tombol **"New +"** lalu pilih **"Web Service"**.
3. Pilih opsi **"Build and deploy from a Git repository"** dan klik Next.
4. Anda akan melihat daftar *repository* GitHub Anda. Temukan *repository* yang baru saja Anda buat (`cek-jantung-knn`) lalu klik **"Connect"**.
5. Isi pengaturan formnya seperti ini:
   - **Name**: (Bebas, misal: cekjantung-app)
   - **Region**: Singapore (atau biarkan *default*)
   - **Branch**: main
   - **Runtime**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
6. *Scroll* ke bawah dan pastikan Anda memilih **Free Plan** (paket gratis).
7. Klik tombol biru **"Create Web Service"**.

## Tahap 3: Selesai!
Sekarang Anda tinggal duduk santai. Render akan secara otomatis mengambil kode Anda dari GitHub, meng-install Python dan library pendukungnya, lalu menjalankan server. 

Proses ini biasanya memakan waktu sekitar **2-5 menit**. Anda bisa melihat *log* teks berjalan di layar. Jika sudah selesai, Anda akan mendapatkan alamat link *website* Anda (biasanya berakhiran `.onrender.com`) di bagian pojok kiri atas.

*Catatan: Render gratis akan sedikit "tertidur" jika tidak ada yang membuka webnya selama 15 menit. Jadi wajar jika akses pertama memakan waktu sekitar 30 detik untuk "membangunkannya" kembali.*
