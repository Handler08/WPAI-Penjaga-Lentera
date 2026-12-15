# AI Prompt Log Book — Penjaga Lentera

Dokumen ini adalah sumber untuk Prompt Log Book PDF 3–5 halaman. Bagian yang belum dihasilkan oleh tool eksternal ditandai apa adanya agar laporan tidak mengklaim proses yang belum terjadi.

## Ringkasan tools

| Kategori | Tool/cara yang dipakai pada build ini | Status |
|---|---|---|
| Narrative & dialogues | LLM coding assistant | Dialog dan quest diterapkan di `data/dialogues.js` |
| Code assistant | LLM coding assistant | Scene, sistem quest/dialog, musuh, HUD, dan audio diterapkan |
| Visual assets | Prompt pack untuk image generator + PNG prosedural dari Pillow (`tools/generate_procedural_art.py`) | PNG prosedural sudah terintegrasi dan terverifikasi di browser; prompt tetap disiapkan untuk regenerasi dengan model gambar |
| Audio & atmosphere | File BGM/SFX hasil generator (dari prompt pack `docs/AUDIO_PROMPTS.md`) + Web Audio API sebagai fallback | 10 file di `assets/audio/` terintegrasi per event; sintesis tetap dipakai bila file tidak ada |

## Prompt visual

### Key art

**Initial prompt**

> Cozy forest game art with a lantern keeper and a big tree.

**Refined prompt**

> Cozy 2D storybook game key art, top-down view of a magical forest clearing at dusk, a small cloaked lantern keeper holding a glowing amber lantern, a huge ancient guardian tree with hanging lanterns, three tiny blue spirit flames floating among trees and a dirt path, soft painterly mobile game art, deep teal greens and warm amber light, no text, no letters, no watermark, wide 16:9 composition.

**Manual finishing**

- Periksa proporsi dan keterbacaan pada ukuran 960×540.
- Gunakan sebagai latar menu dengan overlay.
- Simpan sebagai `assets/images/key-art.png`.

Catatan proses: percobaan generate melalui tool bawaan sesi ini gagal dua kali. Model default (Nano Banana) dan Seedream 5.5 yang dipilih dari katalog sama-sama ditolak karena provider OpenCode tetap menagih saldo yang kosong, sedangkan provider `opencode-go` yang sedang dipakai tidak memiliki model image. Sebagai jalan keluar, kelima PNG di atas dihasilkan secara prosedural dengan script Pillow `tools/generate_procedural_art.py` dan sudah terverifikasi tampil di menu, dialog, dan dunia game tanpa error 404. Prompt di atas tetap disiapkan agar aset dapat dihasilkan ulang dengan model gambar yang aktif, lalu file tersebut langsung terbaca oleh game.

### Portrait Nara

**Initial prompt**

> Elderly forest guardian woman portrait.

**Refined prompt**

> Cozy 2D storybook game portrait, bust of a kind elderly Indonesian forest guardian woman with silver hair bun, warm green hooded cloak and a small amber lantern pendant, gentle smile, soft painterly mobile game art, teal and warm amber palette, plain deep teal background, no text, no watermark, square portrait.

**Manual finishing**

- Crop persegi untuk panel dialog.
- Samakan saturasi dengan palette hutan.
- Simpan sebagai `assets/images/portrait-nara.png`.

### Portrait Bimo

**Initial prompt**

> Young woodsman holding mushrooms.

**Refined prompt**

> Cozy 2D storybook game portrait, bust of a cheerful young Indonesian woodsman man with messy dark hair, brown traveler cloak, carrying a small woven basket of glowing mushrooms, soft painterly mobile game art, teal and warm amber palette, plain deep teal background, no text, no watermark, square portrait.

**Manual finishing**

- Crop persegi untuk panel dialog.
- Simpan sebagai `assets/images/portrait-bimo.png`.

### Portrait Sella

**Initial prompt**

> Little forest girl with spirit flame jar.

**Refined prompt**

> Cozy 2D storybook game portrait, bust of a curious young Indonesian forest girl with a leaf crown and yellow scarf, holding a tiny jar with a blue spirit flame, soft painterly mobile game art, teal and warm amber palette, plain deep teal background, no text, no watermark, square portrait.

**Manual finishing**

- Crop persegi untuk panel dialog.
- Simpan sebagai `assets/images/portrait-sella.png`.

### Pohon Penjaga

**Initial prompt**

> Big magical tree sprite.

**Refined prompt**

> Single ancient guardian tree game sprite, huge twisted trunk with lush teal canopy and small hanging warm lanterns, cozy 2D storybook painterly style, centered full tree, transparent background, no ground, no text, no watermark.

**Manual finishing**

- Periksa apakah background benar-benar transparan; apabila tidak, hapus background secara manual.
- Rapikan tepi sprite dan simpan sebagai `assets/images/guardian-tree.png`.
- Collision ditangani oleh zona terpisah di sekitar batang, bukan oleh bentuk gambar.

## Prompt narrative

**Initial prompt**

> Buatkan dialog untuk game top-down tentang penjaga lentera dan tiga NPC.

**Refined prompt**

> Buat struktur quest untuk game top-down 3–5 menit. Pemain menerima quest dari Nara, mengumpulkan tiga Api Roh, mendapat petunjuk opsional dari Bimo dan Sella, lalu memilih membagikan atau menyimpan cahaya sebelum menemui Pohon Penjaga. Tulis dialog Bahasa Indonesia yang hangat dan ringkas, setiap pilihan mempunyai respons berbeda, dan jangan menambahkan sistem inventory, level, atau musuh bos.

**Manual finishing**

- Dialog dipersingkat agar muat pada panel dialog.
- Petunjuk lokasi dibuat konsisten dengan posisi objek pada map.
- Dua pilihan akhir mengubah teks ending.

## Prompt audio

**Initial prompt**

> Buat musik hutan yang menenangkan.

**Refined prompt untuk BGM eksternal**

> Seamless looping cozy forest adventure background music, soft piano and warm strings, gentle night ambience, no vocals, calm and magical, suitable for a 2D top-down game, loopable ending.

**Refined prompt untuk SFX eksternal**

> Short magical pickup chime for a tiny blue spirit flame, soft hurt thud from a cute slime, gentle UI dialog blip, warm lantern pulse whoosh, clean game sound effects, no voices.

**Manual finishing pada build**

- Audio dimulai setelah klik tombol mulai karena aturan autoplay browser.
- Musik latar dan efek utama kini memakai file di `assets/audio/` yang dibuat dari prompt pack; pad ambient dan efek Web Audio tetap menjadi fallback bila file tidak tersedia.
- Apabila file hasil generator dipakai, catat tool, prompt final, tanggal, dan lisensi free tier pada baris tambahan di laporan PDF. Daftar file audio yang dibutuhkan beserta prompt final siap pakai per file ada di `docs/AUDIO_PROMPTS.md`.

## Prompt code assistant

**Initial prompt**

> Buatkan game Phaser top-down sederhana.

**Refined prompt**

> Buat proyek Phaser 3 tanpa Node/build step. Gunakan `index.html`, scene Boot/Menu/Game/End, world 1600×1000, kamera mengikuti pemain, WASD/panah, E untuk dialog bercabang, Space untuk lentera dengan cooldown, tiga collectible, tiga slime patrol/chase, HUD hati dan quest, ending berdasarkan pilihan dialog, serta file gambar opsional dengan fallback tekstur prosedural.

**Manual finishing**

- API Phaser diperiksa terhadap versi 3.60.0.
- Posisi collision, quest state, dan dialog pause/resume diuji dalam browser.
- Bug dan perubahan penting dicatat pada checklist pengujian sebelum laporan final dibuat.

## Iterasi ekspansi setelah playtest awal

**Masukan playtest:** permainan versi awal terasa terlalu cepat dan lurus.

**Refined prompt**

> Kembangkan game top-down yang sama tanpa mengganti map dan engine. Tambahkan prolog, tiga prasasti ingatan dengan suara antagonis, lima fragmen lore opsional, energi lentera dan titik pengisian, dua bramble gate, side quest jamur Bimo, pilihan upgrade akhir termasuk dash, satu musuh charger, dan ending rahasia. Pertahankan target satu level dan hindari penambahan level baru, inventory, atau boss.

**Perubahan yang diterapkan**

- Story: prolog Pohon Penjaga, Suara Kabut pada tiga prasasti, dialog lanjutan Bimo dan Sella, serta epilog berdasarkan pilihan cahaya.
- Gameplay: energi pulse, titik pengisian, bramble gate barat laut dan timur laut, quest jamur dengan hadiah hati maksimum, tiga pilihan berkah akhir, dan Slime Penjelajah.
- Ending rahasia aktif apabila pemain membagikan cahaya setelah mengumpulkan lima fragmen dan menyelesaikan quest Bimo.

**Manual finishing**

- Posisi gate, titik lentera, jamur, dan fragmen ditempatkan mengikuti rute map yang sudah ada.
- Nilai drain energi, biaya pulse, cooldown, dan radius pulse disesuaikan agar tidak memaksa pemain kembali terlalu sering.
- Alur prolog sampai ending rahasia diuji ulang di browser.

## Refleksi penggunaan AI

AI mempercepat pembuatan struktur kode dan variasi dialog, tetapi hasil visual tetap perlu dikurasi karena gaya, transparansi, dan proporsi sprite dapat berubah antarvariasi. Audio pada build ini memakai file BGM/SFX hasil generate yang terintegrasi per event, dengan sintesis Web Audio sebagai fallback; nama tool, tanggal, dan lisensi free tier file-file tersebut dicatat terpisah di laporan final. Proses kurasi manual tetap menjadi penentu keterbacaan game: collision dibuat terpisah dari gambar, ukuran teks dialog diperiksa, dan seluruh alur harus dapat diselesaikan tanpa softlock.
