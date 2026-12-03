# VideoMotion

Proyek motion graphic musik menggunakan **Remotion** (React + TypeScript).

## Komposisi Aktif: `MultoReff`

- **Lagu**: Cup of Joe — *Multo* (Segmen Build-up → Reff, `01:45` – `02:33.5`, durasi `48.5s`)
- **Resolusi**: `1080 × 1920` (FHD Portrait / TikTok `9:16`)
- **Frame Rate**: `120 fps` (`5820` frames)

## Cara Pakai (Lokal — 0 Token AI)

1. **Preview interaktif di browser (Remotion Studio)**:
   ```bash
   npm run dev
   ```
2. **Render final FHD 120fps (`out/multo-reff-120fps.mp4`)**:
   ```bash
   npm run render
   ```
3. **Render draft cepat (60fps, skala 50%) untuk cek sinkronisasi**:
   ```bash
   npm run render:preview
   ```

> **Catatan**: File audio sumber (`assets/*.aac`, `public/audio/`) di-ignore oleh `.gitignore` agar tidak ter-push ke repository public.
