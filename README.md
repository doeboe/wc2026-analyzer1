# Analis Pertandingan Piala Dunia 2026
Aplikasi analisis pertandingan berbasis AI — ketik nama dua tim, pilih tanggal, klik Analisis.

## Cara Deploy ke Vercel

### Langkah 1 — Dapatkan Groq API Key (GRATIS)
1. Buka https://console.groq.com → Sign up gratis
2. Klik **"API Keys"** → **"Create API Key"**
3. Copy key-nya (format: `gsk_...`)

### Langkah 2 — Upload ke GitHub
1. Buka https://github.com/new → buat repo baru (cth: `wc2026-analyzer`) → Public → Create
2. Klik **"uploading an existing file"**
3. Upload semua file dengan struktur:
   ```
   index.html        ← di root
   vercel.json       ← di root
   package.json      ← di root
   api/
     analyze.js      ← di dalam folder api/
   ```
4. Klik **"Commit changes"**

### Langkah 3 — Deploy ke Vercel
1. Buka https://vercel.com → Login pakai GitHub
2. Klik **"Add New Project"** → Import repo tadi
3. Klik **Deploy** (default settings)

### Langkah 4 — Masukkan API Key
1. Di dashboard Vercel → project kamu → tab **Settings**
2. Klik **Environment Variables** di sidebar
3. Tambahkan:
   - **Key:** `GROQ_API_KEY`
   - **Value:** paste key Groq kamu (`gsk_...`)
   - Centang: Production, Preview, Development
4. Klik **Save**

### Langkah 5 — Redeploy
1. Tab **Deployments** → klik **"..."** di deployment teratas → **Redeploy**
2. Tunggu ~30 detik → status **Ready**

### Selesai!
Bagikan URL Vercel ke teman-teman. Gratis, tidak perlu kartu kredit.

## Struktur File
```
wc2026-analyzer/
├── index.html       ← Frontend
├── api/
│   └── analyze.js   ← Serverless function (Groq API)
├── vercel.json      ← Routing config
├── package.json     ← Dependencies
└── README.md
```
