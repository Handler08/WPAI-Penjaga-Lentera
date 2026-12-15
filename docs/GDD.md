# Game Design Document — Penjaga Lentera

## Konsep

**Genre:** top-down adventure 2D  
**Engine:** Phaser 3 (web-based engine), HTML/CSS/JavaScript  
**Durasi target:** jalur utama sekitar 5–6 menit; konten opsional menambah waktu penyelesaian  
**Platform:** browser desktop dengan keyboard

Pemain adalah Penjaga Lentera. Hutan kehilangan cahayanya karena tiga Api Roh tersebar. Pemain mengumpulkan api tersebut dan membawa cahayanya kembali kepada Pohon Penjaga.

## Core loop

1. Bergerak menjelajahi satu map hutan.
2. Berbicara dengan NPC dan membaca petunjuk.
3. Mengumpulkan Api Roh sambil menghindari slime.
4. Menggunakan cahaya lentera untuk mendorong slime.
5. Membuat pilihan dialog terakhir.
6. Menyelesaikan quest di Pohon Penjaga.

## Kontrol

| Kontrol | Fungsi |
|---|---|
| WASD / panah | Bergerak |
| E / Enter | Bicara dan berinteraksi |
| Space | Cahaya lentera berbahan energi; cooldown dasar 2 detik |
| Shift | Dash setelah memilih berkah Langkah Ringan |
| M | Suara on/off |
| Esc | Kembali ke menu |

## Konten

- 1 map hutan, kolam, rumah kecil, dan Pohon Penjaga.
- Prolog dari Pohon Penjaga dan ambang cerita Suara Kabut melalui tiga prasasti.
- 3 NPC: Nara, Bimo, dan Sella, dengan dialog lanjutan berdasarkan progres.
- 3 Api Roh yang harus dikumpulkan.
- Quest sampingan Bimo: 3 jamur bercahaya dengan hadiah +1 hati maksimum.
- 5 Fragmen Ingatan opsional dan 3 Prasasti Ingatan.
- Energi lentera yang dipakai untuk pulse dan diisi ulang di titik lentera.
- 2 bramble gate yang dibakar dengan cahaya lentera.
- 3 slime patrol/chase dan 1 Slime Penjelajah yang mengarah lalu charging.
- 3 HP awal, knockback, dan invulnerability sementara setelah terkena musuh.
- Pilihan berkah akhir: Cahaya Hangat, Langkah Ringan (dash), atau Hati Lentera.
- Ending berbagi cahaya, ending menyimpan cahaya, dan ending rahasia apabila berbagi cahaya sambil menyelesaikan fragmen serta quest Bimo.
- HUD tujuan, progres side quest/fragmen/prasasti, energi, Api Roh, hati, waktu, status cahaya lentera, dan prompt interaksi.

## Menang dan kalah

- **Menang:** tiga Api Roh dikumpulkan, keputusan akhir dan berkah dipilih dalam dialog dengan Nara, bramble gate timur laut dibuka, lalu pemain berinteraksi dengan Pohon Penjaga.
- **Ending rahasia:** memilih membagikan cahaya setelah mengumpulkan kelima Fragmen Ingatan dan menyelesaikan quest jamur Bimo.
- **Kalah:** HP habis karena menyentuh slime.

## Batas scope

- Tidak ada save system.
- Tidak ada inventory.
- Tidak ada multiplayer.
- Tidak ada level kedua.
- Kontrol utama adalah keyboard desktop.

## Arah visual dan audio

Visual memakai gaya storybook yang hangat: hijau teal untuk hutan dan kuning amber untuk cahaya lentera. Build ini memuat PNG key art, portrait NPC, dan Pohon Penjaga yang dihasilkan secara prosedural oleh `tools/generate_procedural_art.py`; apabila file tersebut tidak ada, game memakai tekstur prosedural dari kode Phaser sebagai fallback. File hasil model gambar dapat menimpa PNG tersebut dengan nama yang sama agar langsung dipakai oleh game.

Audio pada build ini memakai file musik latar dan SFX di `assets/audio/` (musik loop hutan, dialog blip, pickup, hurt, pulse lentera, dash, gate terbakar, prasasti, dan success cue), dengan sintesis Web Audio API sebagai fallback bila file tidak tersedia. Lisensi file dicatat terpisah di Prompt Log Book.

## Pipeline Generative AI

| Kategori | Penerapan pada proyek |
|---|---|
| Visual assets | Prompt pack untuk key art, portrait NPC, dan Pohon Penjaga; tekstur fallback prosedural; file hasil generate dapat menggantikan fallback |
| Narrative & dialogues | Lore, quest, dan dialog bercabang tiga NPC di `data/dialogues.js` |
| Audio & atmosphere | File BGM/SFX hasil generator di `assets/audio/` per event, dengan prompt pack di Prompt Log dan sintesis Web Audio sebagai fallback |
| Code assistant | Scene Phaser, sistem dialog, quest, musuh, HUD, audio, dan debugging |
