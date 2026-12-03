# ArchMotion · Kenapa Tiap Desember Kita Nanyain Wrapped Orang?

Video vertikal 1080 × 1920, 120 fps, durasi 57 detik. VO ElevenLabs berdurasi 55,64 detik. Kalender potongan mengikuti frasa dan jeda pada rekaman tersebut.

## Arah visual

Referensi di `assets/Refrence/Story` memakai properti, lingkungan, dan perubahan sudut pandang untuk menjelaskan isi narasi. Video ini menerapkannya lewat tiga set Blender. Meja tempat percakapan berlangsung, arsip piringan hitam sebagai ilustrasi sejarah, dan dua headphone untuk Audio Twin. Kenangan angkot punya set tersendiri. Material matte, lampu meja yang hangat, dan cahaya jendela dari samping memberi kedalaman pada benda kecil. Informasi singkat dicetak pada sampul atau muncul di layar HP. Subtitle menjaga narasi tetap bisa diikuti.

## Storyboard produksi

| Detik | Cue | Shot |
|---|---|---|
| 00–05,19 | Teman lama tiba-tiba muncul | Kamera meluncur dari sisi lampu di atas meja. HP terletak di antara buku dan cangkir. |
| 05,19–07,49 | “Eh, Wrapped lo mana?” | HP bergetar sedikit. Potongan lebih dekat memperlihatkan pesan baru. |
| 07,49–13,86 | “Desember 2015” | Pindah ke sampul fisik *Year in Music* di antara piringan hitam. Kamera bergeser perlahan melintasi permukaan cetak. |
| 13,86–19,39 | “Sedunia” dan “lo putar sendiri” | Dua lembar daftar meluncur ke bidang fokus pada dua cue yang berbeda. |
| 19,39–21,94 | “Namanya jadi Wrapped” | Sampul hijau bertuliskan *Wrapped* dan 2016 meluncur ke posisi sampul lama. |
| 21,94–25,77 | “Tinggal lo bagiin ke Story” | Kamera mengitari HP saat miring sedikit di bawah lampu. Tombol bagikan muncul pada cue narator. |
| 25,77–30,05 | “Baru dua nada” | Kamera mendekati artwork di layar HP. Artwork memakai gambar dari jendela angkot yang akan mengisi adegan berikutnya. |
| 30,05–38,95 | Kenangan angkot | Buka pada jendela, lalu potong ke dua tangan dan earbud. Cahaya serta bangunan di luar jendela terus bergerak. |
| 38,95–43,87 | “Lo masih dengerin lagu ini juga?” | Kembali ke HP dari sudut berlawanan. Balasan muncul di layar. |
| 43,87–50,51 | Audio Twin | Kamera melintas di antara dua headphone yang terhubung oleh jalur cahaya. Satu pulsa bergerak dari headphone pertama ke yang kedua. |
| 50,51–57,00 | Pertanyaan penutup | Kembali ke meja. Kamera mundur pelan selagi tombol kirim lagu muncul. |

## File produksi

- `assets/ArchMotion-Spotify-Wrapped.blend` adalah master Blender Cycles. Scene `01 • WRAPPED MASTER` memuat timeline utuh beserta VO, efek suara, subtitle, dan watermark. Scene `02 • DESK / ARCHIVE / TWIN` dan `03 • ANGKOT` tersedia dalam file yang sama untuk penyuntingan. Model, tekstur, gambar sampul, dan audio sudah dipaketkan di dalam master.
- Pengaturan master adalah 1080 × 1920, 120 fps, 6.840 frame, Cycles GPU dengan adaptive sampling dan denoising. Kredit dan tautan sumber aset CC0 tersedia di text datablock `README • ArchMotion Wrapped`.
- `colab_wrapped_cycles.ipynb` mengambil master dari link file Drive yang sudah diisi. Notebook merender dan menyusun timeline, menyimpan checkpoint batch ke Drive yang di-mount, lalu mengekspor MP4 120 fps dengan campuran audio Blender.
- `assets/wrapped_story.blend` memuat set meja, arsip, dan Audio Twin. Sepuluh kamera diikat ke marker timeline. Scene ini menyimpan 5.772 frame, dengan 1.068 frame angkot disisipkan di Remotion.
- `assets/wrapped_angkot.blend` memuat jendela angkot, interior, pakaian seragam, tangan, dan gerak earbud.
- `public/media/spotify-wrapped-story.mp4` dan `public/media/spotify-wrapped-angkot.mp4` adalah dua klip Blender. Klip utama memakai 720 × 1280. Keduanya memakai 120 frame asli per detik.
- `public/audio` memuat VO dan desain suara. Remotion menyambung klip, menempatkan subtitle dan watermark, serta mencampur audio.

Klip Remotion di bawah berasal dari iterasi sebelum master Cycles. Untuk master baru, buka file Blender, pilih scene 01, lalu gunakan Render Animation. Untuk membuka iterasi Remotion sebelumnya, jalankan `npm run dev` dan pilih `SpotifyWrapped`.

```powershell
npx remotion render SpotifyWrapped out/spotify-wrapped-120fps.mp4 --codec=h264 --audio-codec=aac --crf=16 --image-format=png --pixel-format=yuv420p --color-space=bt709
```
