# Panduan Meng-onlinekan Web (Deploy) ke PythonAnywhere

Untuk mempermudah Anda, saya telah mengemas proyek web Anda menjadi satu file berukuran kecil bernama **`CekJantung.id_Deployment.zip`** yang sudah berada di dalam folder proyek komputer Anda (`c:\laragon\www\KNN RESIKO JANTUNG\CekJantung.id_Deployment.zip`). 

File zip ini HANYA berisi file inti yang dibutuhkan agar web bisa berjalan di server (tanpa membawa *file cache* atau file sampah lokal).

Silakan ikuti langkah-langkah mudah berikut dari *browser* komputer Anda:

## Tahap 1: Membuat Akun & Mengunggah File
1. Buka situs web [PythonAnywhere](https://www.pythonanywhere.com/) dan klik **"Pricing & signup"** di pojok kanan atas.
2. Pilih paket **"Create a Beginner account"** (Gratis).
3. Isi *Username*, *Email*, dan *Password*. (Penting: *Username* ini akan menjadi nama alamat website Anda, contoh: `username.pythonanywhere.com`).
4. Setelah berhasil masuk ke halaman *Dashboard*, klik menu tab **"Files"** di menu atas.
5. Anda berada di dalam folder `/home/username/`. Klik tombol kuning **"Upload a file"** dan cari file **`CekJantung.id_Deployment.zip`** dari komputer Anda lalu unggah.
6. Setelah file zip terunggah, buka konsol (terminal) baru dengan mengklik menu **"Consoles"** > klik tombol **"Bash"** di bawah tulisan *Start a new console*.
7. Di layar hitam terminal yang muncul, ketik perintah berikut lalu tekan Enter untuk mengekstrak (*unzip*) web Anda:
   ```bash
   unzip CekJantung.id_Deployment.zip -d mysite
   ```
8. *Web Anda sekarang sudah terekstrak ke dalam folder `mysite`!*

## Tahap 2: Mendaftarkan Web
1. Klik logo PythonAnywhere di pojok kiri atas untuk kembali ke *Dashboard*.
2. Pergi ke tab **"Web"** dan klik tombol biru **"Add a new web app"**.
3. Di layar *pop-up* yang muncul:
   - Klik **Next**.
   - Pilih **Flask**.
   - Pilih **Python 3.10** (paling stabil).
   - Akan ada teks bertuliskan path file. **PENTING:** Ubah tulisan `/home/username/mysite/flask_app.py` menjadi `/home/username/mysite/app.py`. (Pastikan akhirnya `app.py`).
   - Klik **Next**. PythonAnywhere akan membuat website Anda.

## Tahap 3: Memasang Modul Machine Learning
Web Flask Anda sudah ada, namun belum memiliki modul AI (seperti Pandas dan Scikit-Learn). Kita perlu meng-install-nya.
1. Masih di halaman tab **"Web"**, gulir ke bawah ke bagian **"Virtualenv"**.
2. Klik tulisan merah *"Enter path to a virtualenv, if desired"*.
3. Ketik `/home/username/mysite/venv` dan simpan (ceklis). Akan muncul tulisan *Start a console in this virtualenv*, abaikan dulu.
4. Kembali ke tab **"Consoles"** > Buka konsol **Bash** baru.
5. Jalankan perintah instalasi berikut secara berurutan (tekan enter setiap baris dan tunggu hingga selesai):
   ```bash
   cd mysite
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
   *(Proses instalasi `scikit-learn` dan `pandas` ini mungkin memakan waktu 1-3 menit. Tunggu sampai kursor kembali muncul).*

## Tahap 4: Konfigurasi Terakhir & Menjalankan!
1. Pergi ke tab **"Web"** lagi.
2. Gulir ke bagian **"Code"**.
3. Temukan tulisan **"WSGI configuration file"** dan klik *link* bertuliskan `/var/www/username_pythonanywhere_com_wsgi.py`.
4. Di *editor* yang muncul, hapus semua kodenya dan ganti dengan dua baris ini:
   ```python
   import sys
   path = '/home/nama_username_anda/mysite'
   if path not in sys.path:
       sys.path.append(path)

   from app import app as application
   ```
   *(Catatan: ubah `nama_username_anda` dengan username akun Anda!)*.
5. Klik tombol **Save** di pojok kanan atas.
6. Kembali ke halaman tab **"Web"** dan klik tombol besar hijau **"Reload username.pythonanywhere.com"** di bagian atas.

🎉 **SELESAI!**
Sekarang, klik alamat website Anda (`http://username.pythonanywhere.com`) di bagian atas halaman. Web CardioAI Anda sudah *Online*!
