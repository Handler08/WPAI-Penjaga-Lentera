# Penjaga Lentera

Game prototipe top-down 2D berbasis **Phaser Web HTML** untuk proyek Generative AI for Game.

Pemain berperan sebagai Penjaga Lentera yang harus berbicara dengan tiga NPC, mengumpulkan tiga Api Roh, menghindari slime hutan, lalu menyalakan Pohon Penjaga. Pilihan dialog terakhir memengaruhi teks ending. Ekspansi pada build ini menambahkan prolog, tiga Prasasti Ingatan, lima Fragmen Ingatan opsional, energi lentera dan titik pengisian, bramble gate, quest sampingan jamur Bimo, pilihan upgrade akhir, musuh Slime Penjelajah, serta ending rahasia.

## Cara memainkan

- **WASD / tombol panah** — bergerak
- **E / Enter** — bicara dan berinteraksi
- **Space** — cahaya lentera untuk mendorong slime dan membakar bramble gate
- **Shift** — dash, setelah memilih berkah Langkah Ringan
- **M** — mengaktifkan/menonaktifkan suara
- **Esc** — kembali ke menu

## Menjalankan secara lokal

Proyek ini tidak membutuhkan Node.js atau proses build.

### Opsi 1 — buka langsung

Buka `index.html` di browser modern. Phaser 3.60.0 disertakan lokal di `js/vendor/phaser.min.js`, jadi game tidak membutuhkan koneksi internet (termasuk saat di-embed di itch.io).

### Opsi 2 — server statis lokal (disarankan)

Dari folder proyek, jalankan salah satu perintah berikut:

```powershell
python -m http.server 8765
```

atau

```powershell
npx serve .
```

Lalu buka `http://localhost:8765`.

## Struktur proyek

```text
index.html
styles.css
data/
  dialogues.js
js/
  main.js
  scenes/
    BootScene.js
    MenuScene.js
    GameScene.js
    EndScene.js
  systems/
    audio.js
    dialogue.js
assets/
  images/
  audio/
docs/
  GDD.md
  PROMPT_LOG.md
```

## Deploy

Untuk itch.io, kompres **isi** folder proyek menjadi ZIP dengan `index.html` berada di root ZIP, lalu unggah sebagai HTML game.

Untuk GitHub Pages, aktifkan Pages dari branch/folder yang berisi `index.html`.

## Aset visual

Game memuat file berikut dari `assets/images/`:

- `key-art.png`
- `portrait-nara.png`
- `portrait-bimo.png`
- `portrait-sella.png`
- `guardian-tree.png`

File-file tersebut saat ini dihasilkan secara prosedural oleh `tools/generate_procedural_art.py` (jalankan `python tools/generate_procedural_art.py` untuk membuatnya ulang) karena generator gambar bawaan sesi tidak dapat dipakai tanpa saldo. Apabila file tersebut belum ada, game tetap memakai tekstur prosedural yang digambar oleh kode Phaser sebagai fallback. Prompt siap pakai untuk menghasilkan ulang aset yang sama dengan model gambar terdapat di `docs/PROMPT_LOG.md`; file hasil model dapat menimpa PNG prosedural dengan nama yang sama tanpa mengubah kode.

## Ringkasan alur quest

1. Dengarkan prolog Pohon Penjaga, lalu bicara dengan Nara untuk memulai quest.
2. Kumpulkan tiga Api Roh sambil menjaga energi lentera di titik pengisian.
3. Opsional: selesaikan jamur bercahaya Bimo, kunjungi tiga prasasti, dan kumpulkan lima fragmen ingatan.
4. Kembali kepada Nara, pilih sikap terhadap cahaya, lalu pilih satu berkah upgrade.
5. Lewati bramble gate di timur laut, datang ke Pohon Penjaga, dan tekan E.

## Tautan proyek

- Video tutorial (playlist): https://youtube.com/playlist?list=PLN4uT99lrw9U
- Source code: https://github.com/Handler08/WPAI-Penjaga-Lentera
