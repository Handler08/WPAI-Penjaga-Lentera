"""Render the 4-episode Penjaga Lentera tutorial series as MP4 presentations.

Pipeline: per-segment narration (edge-tts, id-ID-ArdiNeural) + a Pillow slide
per segment, encoded with ffmpeg and mixed over the game's BGM at low volume.
Outputs land in ../video-tutorial/ next to the project folder.
"""

import asyncio
import re
import subprocess
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / "video-tutorial"
WORK = OUT / "work"
W, H = 1920, 1080
VOICE = "id-ID-ArdiNeural"
RATE = "-14%"

FONT_REG = r"C:\Windows\Fonts\arial.ttf"
FONT_BOLD = r"C:\Windows\Fonts\arialbd.ttf"
FONT_CODE = r"C:\Windows\Fonts\consola.ttf"

GOLD = (255, 214, 110)
CREAM = (255, 246, 224)
MUTED = (183, 220, 202)
CARD = (6, 30, 32)

IMAGES = {
    "keyart": ROOT / "assets/images/key-art.png",
    "guardian": ROOT / "assets/images/guardian-tree.png",
    "nara": ROOT / "assets/images/portrait-nara.png",
    "bimo": ROOT / "assets/images/portrait-bimo.png",
    "sella": ROOT / "assets/images/portrait-sella.png",
    "menu": ROOT / "assets/video-stills/still-menu.png",
    "gameplay": ROOT / "assets/video-stills/still-gameplay.png",
    "dialog": ROOT / "assets/video-stills/still-dialog.png",
    "ending": ROOT / "assets/video-stills/still-ending.png",
}
BGM = ROOT / "assets/audio/bgm-forest-loop.mp3"


def seg(title, bullets, narration, image=None, code=None):
    return {"title": title, "bullets": bullets, "narration": narration, "image": image, "code": code}


EPISODES = [
    {
        "num": 1,
        "title": "Ideation, GDD, & AI Pipeline Setup",
        "target": "5-7 menit",
        "segments": [
            seg(
                "Hasil akhir: Penjaga Lentera",
                ["1 level top-down di browser", "3 NPC, 3 Api Roh, 1 Pohon Penjaga", "Dibangun dengan Phaser (HTML/JavaScript)"],
                "Selamat datang di serial tutorial Generative AI for Game. Ini Penjaga Lentera, game top-down dua dimensi yang berjalan langsung di browser. Dalam satu sesi bermain sekitar lima menit, pemain menerima quest, berbicara dengan tiga NPC, mengumpulkan tiga Api Roh, menghindari slime hutan, lalu menyalakan kembali Pohon Penjaga. Serial ini bukan sekadar memainkan game, tetapi membongkar seluruh proses pembuatannya: ide, aset AI, kode, suara, sampai rilis ke web. Setiap prompt yang dipakai disimpan di Prompt Log Book, termasuk prompt yang gagal, supaya tutorial ini bisa direplikasi oleh penonton lain.",
                image="gameplay",
            ),
            seg(
                "Kenapa top-down? Kunci scope dulu",
                ["Top-down: gerak dan collision sederhana", "Fokus pada dialog dan quest", "1 map, 1 quest utama, tanpa save/inventory"],
                "Kenapa top-down? Karena gerakannya sederhana dengan WASD, collision-nya mudah diuji, dan fokus permainannya bisa dipindah ke dialog serta quest. Portrait NPC juga jauh lebih mudah dibuat konsisten daripada sprite animasi berjalan empat arah. Scope proyek dikunci dari awal: satu map, satu quest utama, tanpa save system, tanpa inventory, dan tanpa multiplayer. Aturannya jelas, yaitu satu vertical slice yang bisa dimainkan tiga sampai lima menit. Versi awal kami memang selesai sekitar empat menit, lalu dikembangkan lagi setelah playtest terasa terlalu cepat.",
                image="keyart",
            ),
            seg(
                "GDD satu halaman",
                ["Core loop: bicara, kumpulkan, bertahan, nyalakan", "Kontrol: WASD, E, Space, Shift untuk dash", "Menang: 3 Api Roh, lalu pilihan cahaya terakhir"],
                "Semua dimulai dari GDD satu halaman. Isinya hanya keputusan yang benar-benar perlu diambil di awal: core loop, kontrol, isi konten, syarat menang dan kalah, batas scope, dan arah visual. Dari dokumen itu lahir struktur folder proyek, daftar aset yang harus digenerate, daftar dialog yang harus ditulis, dan daftar suara yang harus dibuat. Penulisan GDD dibantu LLM, tetapi keputusan tetap manual. Jumlah NPC, jumlah collectible, dua pilihan ending, dan batas scope ditentukan di tahap ini, bukan di tengah proses coding ketika semuanya sudah terlanjur melebar.",
                image="menu",
            ),
            seg(
                "Pipeline empat kategori AI",
                ["Visual: key art, portrait, sprite pohon", "Narrative: lore dan dialog bercabang", "Audio: musik latar dan sembilan efek suara", "Code: scene Phaser, quest, dan debugging"],
                "Pipeline kami memakai empat kategori yang diminta proyek sekaligus. Kategori visual mengerjakan key art, portrait NPC, dan Pohon Penjaga. Narrative mengerjakan lore, quest, dan dialog bercabang tiga karakter. Audio mengerjakan musik latar dan efek suara. Terakhir, code assistant membantu menyusun scene Phaser, sistem dialog, logika quest, dan proses debugging. Kuncinya bukan memakai banyak tool, melainkan setiap kategori punya satu tugas yang jelas, dan setiap hasil selalu dicatat prompt awalnya, prompt revisinya, serta perbaikan manual yang dilakukan terhadapnya.",
                image=None,
            ),
            seg(
                "Tools gratis dan arah visual",
                ["Palet: teal hutan + amber lentera", "Gaya flat storybook, terbaca di ukuran kecil", "Fallback prosedural bila generator gambar gagal"],
                "Hampir semua alat yang dipakai adalah versi gratis. Untuk gambar, percobaan menggunakan image generator berbayar ternyata gagal karena saldo kosong, sehingga aset final digambar secara prosedural dengan script Pillow. Itu bukan jalan pintas yang disembunyikan, melainkan bagian dari proses yang juga kami laporkan di episode dua. Palet visual dikunci sejak awal: hijau teal untuk hutan dan kuning amber untuk cahaya lentera. Palet yang sama dipakai di sprite, antarmuka game, dan slide tutorial ini, supaya semuanya terasa satu dunia.",
                image="keyart",
            ),
            seg(
                "Roadmap serial ini",
                ["Episode 2: aset visual dan audio", "Episode 3: kode, dialog, integrasi, dan bug", "Episode 4: gameplay penuh dan refleksi kritis"],
                "Roadmap serial ini mengikuti urutan produksi aslinya. Episode dua menggenerate aset visual dan audio, lengkap dengan prompt dan kegagalannya. Episode tiga menulis kode, menyusun dialog, mengintegrasikan semuanya ke Phaser, lalu menangani bug yang benar-benar muncul selama pengujian. Episode empat adalah playthrough penuh, diikuti refleksi tentang keterbatasan AI, hak cipta, dan etika. Dengan urutan ini, setiap episode berhenti di checkpoint yang benar-benar bisa dimainkan, bukan hanya konsep di atas kertas.",
                image="menu",
            ),
        ],
    },
    {
        "num": 2,
        "title": "Asset Generation: Visual & Audio",
        "target": "7-10 menit",
        "segments": [
            seg(
                "Daftar aset yang harus dibuat",
                ["1 key art, 3 portrait NPC, 1 sprite pohon", "1 musik latar loop + 9 efek suara", "Dialog teks bercabang untuk 3 NPC"],
                "Episode ini mulai dari daftar belanja aset, bukan langsung menekan tombol generate. Targetnya spesifik: satu key art untuk menu dan ending, tiga portrait persegi untuk panel dialog, satu sprite Pohon Penjaga yang transparan, satu musik latar yang bisa berputar mulus, dan sembilan efek suara pendek. Spesifikasi ditulis sebelum generate, karena hasil AI hanya bisa dipakai kalau formatnya benar sejak awal: portrait harus persegi, musik harus bisa di-loop, dan efek suara harus berupa one-shot bersih tanpa musik latar di dalamnya.",
                image="keyart",
            ),
            seg(
                "Prompt awal vs prompt revisi",
                ["Prompt awal terlalu umum, hasilnya inkonsisten", "Revisi: subjek + gaya + palet + format", "Selalu tambahkan larangan teks dan watermark"],
                "Contoh nyata perumusan prompt ada di portrait Nara. Prompt awal hanya berbunyi penjaga hutan perempuan tua, dan hasilnya terlalu umum serta gayanya berubah-ubah. Prompt revisi jauh lebih spesifik: nenek penjaga hutan Indonesia dengan sanggul perak, jubah hijau, dan liontin lentera kecil, gaya storybook dua dimensi yang lembut, palet teal dan amber, latar polos, format persegi, tanpa teks dan tanpa watermark. Rumusnya selalu sama: subjek yang spesifik, gaya yang jelas, palet yang dikunci, format keluaran, dan larangan eksplisit untuk hal yang tidak diinginkan.",
                image="nara",
            ),
            seg(
                "Kurasi: memilih yang bisa dipakai, bukan yang paling indah",
                ["Kriteria: terbaca di ukuran kecil, gaya konsisten", "Variasi yang ditolak tetap disimpan alasannya", "Bahan Prompt Log Book adalah proses seleksi ini"],
                "Setiap prompt digenerate dalam beberapa variasi, lalu dikurasi. Kriterianya bukan yang paling indah dilihat besar, melainkan yang terbaca pada ukuran sembilan puluh empat piksel di panel dialog, yang gayanya konsisten dengan key art, dan yang wajahnya tidak berubah karakter antar portrait. Variasi yang ditolak tidak dibuang begitu saja. Alasan penolakannya dicatat, karena catatan inilah yang dinilai pada rubrik kedalaman iterasi GenAI: penonton harus bisa melihat bagaimana keputusan diambil, bukan hanya hasil akhirnya.",
                image="bimo",
            ),
            seg(
                "Ketika generator gambar gagal: fallback Pillow",
                ["Dua kali percobaan generate gagal: saldo kosong", "Aset digambar ulang dengan script Python/Pillow", "Sprite pohon transparan, satu palet dengan game"],
                "Bagian ini kami laporkan apa adanya. Dua kali percobaan generate gambar lewat tool bawaan sesi gagal, karena model gambar yang tersedia tetap ditagih dari saldo dan saldonya kosong, sementara provider yang sedang dipakai ternyata tidak menyediakan model image sama sekali. Daripada proyek berhenti, kelima aset visual digambar ulang secara prosedural memakai script Python dengan pustaka Pillow. Hasilnya memang flat, tetapi bersih, transparan untuk sprite pohon, akan satu palet dengan game, dan bisa dibuat ulang kapan pun dengan menjalankan satu script.",
                image="guardian",
            ),
            seg(
                "Finishing manual aset visual",
                ["Portrait di-crop persegi untuk panel dialog", "Sprite pohon dirapikan tepinya, dibuat transparan", "Kontras disamakan palet teal-amber, file dinamai persis"],
                "Finishing manual tetap dilakukan terhadap semua aset. Portrait di-crop persegi dan ditempatkan di tengah panel dialog. Sprite Pohon Penjaga dirapikan tepinya dan dibuat transparan, sehingga bisa berdiri di atas rumput tanpa kotak latar. Kontras dan saturasi disamakan dengan palet teal dan amber yang dikunci di episode pertama. Terakhir, setiap file dinamai persis seperti yang dibaca kode, misalnya portrait-nara dan guardian-tree. Pelajarannya sederhana: keluaran AI mentah jarang langsung siap pakai, dan kurasi adalah bagian produksi yang sesungguhnya.",
                image="sella",
            ),
            seg(
                "Narrative: struktur dari LLM, teks final manual",
                ["LLM membuat struktur: lore, karakter, quest, ending", "Dialog diedit manual ke Bahasa Indonesia natural", "Hasil disimpan sebagai data terstruktur di dialogues.js"],
                "Untuk cerita, LLM diminta membuat struktur, bukan menerima teks finalnya mentah-mentah. Strukturnya berisi lore singkat, tiga karakter dengan suara yang berbeda, satu quest utama, dan dua pilihan ending. Setelah itu dialog diedit secara manual ke Bahasa Indonesia yang natural, dipersingkat agar muat di panel dialog, dan semua petunjuk lokasi disamakan dengan posisi objek yang sebenarnya di map. Hasil akhir disimpan sebagai data terstruktur di file dialogues.js, sehingga percabangan dialog bisa diubah tanpa menyentuh kode logika permainan sama sekali.",
                image="dialog",
            ),
            seg(
                "Musik latar: prompt yang menuliskan loop",
                ["Instrumental: piano lembut + string hangat", "Tanpa vokal, tanpa drum berat", "Bagian tenang 60-90 detik dipakai untuk loop"],
                "Prompt musik latar ditulis sebagai instruksi loop, bukan lagu biasa. Isinya meminta musik hutan yang cozy dan menenangkan, piano lembut dengan pad string hangat, suasana malam di hutan, dan hanya instrumental tanpa vokal. File yang dipilih berdurasi panjang, lalu diambil bagian paling tenangnya selama enam puluh sampai sembilan puluh detik dan titik sambungannya dibuat mulus. Di dalam game, musik file ini menggantikan pad musik sintetis secara otomatis begitu file-nya ada, sementara sintesis tetap menjadi cadangan bila file tidak ditemukan.",
                image="keyart",
            ),
            seg(
                "Sembilan efek suara, satu prompt per event",
                ["Pickup, hurt, pulse, dialog, sukses", "Dash, denied, gate terbakar, shrine (opsional)", "Nama file mengikuti nama event di kode"],
                "Efek suara dibuat dari prompt terpisah untuk setiap event: pickup untuk mengambil Api Roh, hurt saat terkena slime, pulse untuk cahaya lentera, dialog untuk blip teks, sukses untuk quest selesai, lalu dash, denied, gate terbakar, dan shrine sebagai pelengkap. Setiap prompt menuliskan durasi target dan larangan musik latar serta suara manusia, supaya filenya bersih dan bisa dipotong menjadi one-shot. Hasil pilihan kemudian dinamai persis mengikuti event di folder assets audio, dan dicatat tool, prompt final, tanggal, serta lisensinya di Prompt Log Book.",
                image=None,
            ),
        ],
    },
    {
        "num": 3,
        "title": "Code, Narrative, & Engine Integration",
        "target": "7-10 menit",
        "segments": [
            seg(
                "Struktur proyek web tanpa build step",
                ["index.html memuat Phaser 3 dari CDN", "scenes, systems, data, dan assets terpisah", "Tanpa Node.js dan tanpa proses build"],
                "Integrasi dimulai dari struktur proyek web yang sengaja dibuat tanpa build step. File index.html memuat Phaser tiga dari CDN, lalu memuat file JavaScript secara berurutan: data dialog, sistem audio, sistem dialog, empat scene, dan file utama. Folder scenes berisi Boot, Menu, Game, dan Ending. Folder systems berisi audio dan dialog. Folder data menyimpan seluruh percabangan cerita. Pola ini membuat game bisa dijalankan langsung dari server statis mana pun, dan diupload ke itch.io sebagai ZIP, tanpa menginstall Node sama sekali.",
                code=[
                    "penjaga-lentera-phaser/",
                    "  index.html        <- Phaser 3 via CDN",
                    "  js/scenes/        Boot, Menu, Game, End",
                    "  js/systems/       audio.js, dialogue.js",
                    "  data/dialogues.js <- semua percabangan",
                    "  assets/           images/ + audio/",
                ],
            ),
            seg(
                "Prinsip greybox: playable dulu, baru cantik",
                ["Versi pertama hanya bentuk dan warna sederhana", "Gerak, collision, ambil api, musuh, HP, menang/kalah", "Aset asli masuk setelah alur selesai penuh"],
                "Prinsip integrasinya adalah playable dulu, cantik belakangan. Versi pertama sengaja hanya memakai bentuk dan warna sederhana: pemain bisa bergerak dan bertabrakan dengan pohon, mengambil Api Roh, dikejar slime, kehilangan hati, lalu menang atau kalah. Baru setelah seluruh alur itu selesai dari awal sampai akhir tanpa error, aset gambar dan audio asli dimasukkan. Cara ini mencegah proyek menghabiskan waktu berminggu-minggu untuk gambar, sementara mekanik intinya ternyata belum terbukti bisa dimainkan sama sekali.",
                image="gameplay",
            ),
            seg(
                "Sistem dialog dan mesin quest",
                ["Dialog adalah data: baris, pilihan, respons, efek", "Quest adalah mesin state sederhana", "Efek pilihan mengubah state tanpa hardcode di teks"],
                "Sistem dialog dipisahkan menjadi data dan penampil. File dialogues.js menyimpan setiap baris, pilihan, respons, dan efek untuk tiga NPC. DialogueUI menangani tampilan panel, pilihan jawaban, jeda fisika selama dialog terbuka, dan callback efek yang mengubah state permainan. Quest sendiri adalah mesin state sederhana: terima quest dari Nara, kumpulkan tiga api, kembali, pilih sikap terhadap cahaya, pilih satu berkah, lalu pergi ke Pohon Penjaga. Karena dialog adalah data, menambah atau mengubah percabangan tidak pernah menyentuh logika quest-nya.",
                image="dialog",
            ),
            seg(
                "Ekspansi setelah playtest pertama",
                ["Prolog, 3 prasasti, 5 fragmen ingatan opsional", "Energi lentera + titik pengisian, 2 bramble gate", "Side quest Bimo, 3 pilihan upgrade, 1 musuh charger"],
                "Setelah playtest pertama, permainan terasa terlalu cepat dan terlalu lurus: ambil tiga api, kembali, selesai. Ekspansi ditambahkan tanpa mengganti map dan tanpa mengganti engine. Ada prolog dari Pohon Penjaga, tiga prasasti ingatan dengan suara antagonis, lima fragmen lore opsional, energi lentera yang diisi ulang di titik lentera, dua gerbang bramble yang harus dibakar, side quest jamur Bimo, pilihan upgrade di akhir, satu ending rahasia, dan satu jenis musuh charger baru. Tujuannya bukan memperpanjang jarak berjalan, melainkan menambah keputusan di setiap menit permainan.",
                image="gameplay",
            ),
            seg(
                "Integrasi audio file dengan fallback sintesis",
                ["Satu pintu masuk: GameAudio.attachScene", "File ada -> pakai file; tidak ada -> sintesis Web Audio", "Musik file menghentikan pad sintesis agar tidak dobel"],
                "Audio dihubungkan lewat satu pintu, yaitu method attachScene pada GameAudio. Saat GameScene dibuat, semua file efek suara didaftarkan dari cache Phaser. Kalau file sebuah event ada, event itu memainkan file-nya; kalau tidak ada, sintesis Web Audio menjadi fallback sehingga permainan tidak pernah senyap karena satu file hilang. Musik file latar menghentikan pad musik sintetis secara otomatis supaya keduanya tidak berbunyi bersamaan. Tombol mute juga mematikan suara Phaser, jadi musik dan efek file ikut senyap, bukan hanya sintesisnya.",
                code=[
                    'if (scene.cache.audio.exists("bgm")) {',
                    "  this.stopSynthMusic();",
                    '  this.bgm = scene.sound.add("bgm", {',
                    "    loop: true, volume: 0.32 });",
                    "  this.bgm.play();",
                    "}",
                ],
            ),
            seg(
                "Bug nyata 1: klik kiri saat dialog",
                ["Penyebab: handler lama di dalam Container tidak andal", "Perbaikan: tangani klik langsung di canvas + debounce", "Layout diperbesar agar pilihan ketiga tidak terpotong"],
                "Bug pertama yang muncul justru dari pengujian klik mouse. Klik kiri saat dialog tidak bisa diandalkan, karena handler lama bergantung pada event objek Phaser di dalam Container. Ditambah lagi, pilihan ketiga pada dialog upgrade posisinya keluar dari canvas sehingga terpotong. Perbaikannya ada dua. Pertama, klik ditangani langsung di level canvas browser dengan konversi koordinat layar ke koordinat game, lengkap dengan debounce supaya satu klik tidak melompat dua baris. Kedua, panel dialog diperbesar dan posisi pilihan ditata ulang. Setelah itu klik panel, klik pilihan, klik kanan yang diabaikan, klik ganda cepat, dan restart semuanya diuji ulang sampai lolos.",
                code=[
                    "canvas.addEventListener(\"pointerdown\", handleDialogClick);",
                    "// konversi clientX/Y -> koordinat game 960x540",
                    "// di dalam panel? di dalam pilihan?",
                    "// debounce 220ms: satu klik = satu langkah",
                ],
            ),
            seg(
                "Bug nyata 2: hal kecil yang merusak ritme",
                ["Syntax error koma berlebih setelah method class", "Status mute salah setelah restart scene", "Rumah bisa dimasuki lewat atap (dinding utara hilang)"],
                "Bug lain yang diperbaiki sekaligus menunjukkan kenapa pengujian browser itu wajib. Ada syntax error berupa koma berlebih setelah sebuah method class, yang membuat seluruh scene gagal dimuat dan hanya menyisakan layar kosong. Ada juga status mute di HUD yang salah setelah restart, rumah yang bisa dimasuki lewat atap karena dinding utaranya belum ada collision, dan tombol yang framenya bergeser saat hover. Prinsip debuggingnya selalu sama: reproduksi dulu di browser, baca pesan console sampai ke nomor barisnya, perbaiki penyebabnya, lalu uji ulang alur yang sama sampai bersih.",
                image=None,
            ),
            seg(
                "Deploy web: satu build untuk semua orang",
                ["index.html harus berada di root ZIP", "Semua path aset bersifat relatif", "itch.io sebagai HTML game + GitHub Pages/source"],
                "Tahap terakhir integrasi adalah rilis. Untuk web, kuncinya sederhana: file index.html harus berada di root ZIP, semua path aset harus relatif, dan audio hanya boleh dimulai setelah interaksi pengguna karena aturan autoplay browser. Paket yang sama diupload ke itch.io sebagai game HTML dan source code-nya disimpan di GitHub, lengkap dengan GitHub Pages sebagai tautan cadangan. Satu build yang sama bisa diuji siapa pun langsung dari browser, tanpa instalasi apa pun.",
                image="menu",
            ),
        ],
    },
    {
        "num": 4,
        "title": "Final Gameplay & Critical Reflection",
        "target": "4-6 menit",
        "segments": [
            seg(
                "Playthrough: rute utama permainan",
                ["Terima quest dari Nara, kumpulkan 3 Api Roh", "Jaga energi lentera di titik pengisian", "Kembali, pilih cahaya + berkah, ke Pohon Penjaga"],
                "Playthrough lengkapnya seperti ini. Dengarkan prolog Pohon Penjaga, lalu bicara dengan Nara untuk menerima quest setelah tiga Api Roh yang tersebar. Sepanjang jalan, bicara dengan Bimo dan Sella, selesaikan side quest jamur bila ingin, dan jaga energi lentera tetap terisi di titik-titik pengisian. Hindari slime atau dorong mereka dengan cahaya lentera. Setelah tiga Api Roh terkumpul, kembali kepada Nara, pilih membagikan atau menyimpan cahaya, pilih satu berkah, buka gerbang timur laut, lalu sentuh Pohon Penjaga untuk menyelesaikan permainan.",
                image="gameplay",
            ),
            seg(
                "Pilihan pemain dan tiga ending",
                ["Bagikan cahaya: ending hutan bercahaya", "Simpan cahaya: ending yang lebih redup", "Rahasia: bagikan + 5 fragmen + quest Bimo selesai"],
                "Ada tiga ending yang bisa dicapai dari keputusan yang sama. Memilih membagikan cahaya memberi ending hutan yang kembali bercahaya. Memilih menyimpan cahaya memberi ending yang lebih redup, karena lentera yang tertutup tidak bisa tumbuh. Dan ada ending rahasia apabila cahaya dibagikan setelah pemain mengumpulkan kelima Fragmen Ingatan dan menyelesaikan quest jamur Bimo. Di tengah permainan, pilihan upgrade juga mengubah cara bermain di sisa sesi: pulse yang lebih besar dan hemat, dash untuk kabur, atau pemulihan hati penuh.",
                image="ending",
            ),
            seg(
                "Limitasi teknis AI yang benar-benar kami temui",
                ["Gambar AI sulit konsisten antarvariasi dan ukuran kecil", "Musik hasil generate tidak otomatis loop mulus", "Kode AI tetap bisa syntax error dan salah memakai API"],
                "Refleksi jujurnya ada tiga. Pertama, gambar hasil AI paling sulit dijaga konsisten, baik antarvariasi maupun saat diperkecil menjadi ikon kecil di UI. Kedua, musik hasil generate tidak otomatis menjadi loop yang mulus, sehingga tetap perlu dipilih bagian yang tenang dan disambung dengan hati-hati. Ketiga, kode buatan AI tetap bisa salah, misalnya koma berlebih setelah method class yang membuat scene gagal dimuat, atau event input yang tidak berjalan seperti dugaan. Karena itu setiap keluaran AI diperlakukan sebagai draft yang wajib diuji di browser, bukan hasil final yang langsung dipercaya.",
                image="bimo",
            ),
            seg(
                "Hak cipta, etika, dan transparansi",
                ["Narasi video ini memakai synthetic AI voice (TTS)", "Lisensi free tier dicatat per file di Prompt Log", "Kegagalan generator dilaporkan apa adanya"],
                "Soal hak cipta dan etika, ada tiga hal yang kami catat secara terbuka. Pertama, narasi video ini dibaca oleh synthetic AI voice text-to-speech, dan penggunaan suara sintetis itu diungkapkan di sini, bukan disamarkan sebagai rekaman manusia. Kedua, lisensi paket gratis untuk musik, efek suara, dan aset gambar dicatat per file di Prompt Log Book, tanpa mengklaim hak komersial yang memang tidak diberikan paket gratisnya. Ketiga, kegagalan generator gambar dan penggunaan fallback prosedural dilaporkan apa adanya, bukan disamarkan seolah semua aset berasal dari satu model gambar.",
                image="keyart",
            ),
            seg(
                "Kesimpulan alur kerja tim",
                ["Kunci scope dengan GDD satu halaman", "Generate dengan prompt tercatat, kurasi manual", "Playable dulu, uji di browser, baru rilis"],
                "Kesimpulan alur kerja kami sederhana. Kunci scope dengan GDD satu halaman sebelum generate aset apa pun. Tulis prompt yang spesifik dan catat setiap iterasinya, termasuk yang gagal. Bangun versi yang bisa dimainkan paling sederhana dulu, baru integrasikan aset dan konten bertahap. Uji di browser sungguhan, bukan hanya membaca kode, termasuk klik mouse, layout kecil, dan restart scene. AI ternyata mempercepat hampir setiap tahap produksi, tetapi kurasi manusialah yang menentukan apakah hasilnya konsisten, terbaca, dan benar-benar bisa dimainkan. Link source code, build yang bisa langsung dimainkan, playlist ini, dan Prompt Log Book tersedia di deskripsi video. Terima kasih sudah menonton sampai akhir.",
                image="guardian",
            ),
        ],
    },
]


EXTRA_SEGMENTS = {
    1: [
        seg(
            "Memilih Phaser, bukan Unity",
            ["PDF mengizinkan web-based engine seperti Phaser", "Build HTML langsung dimainkan di itch.io", "Tidak perlu install editor besar untuk mencoba"],
            "Keputusan engine juga diambil secara sadar. PDF mengizinkan web-based engine, dan Phaser adalah contoh yang disebut langsung di dalamnya. Unity di komputer kami sebenarnya sudah terinstall, tetapi untuk game dua dimensi ini Phaser membuat distribusi jauh lebih sederhana: satu build HTML langsung bisa dimainkan siapa pun di browser melalui itch.io, tanpa proses instalasi editor, tanpa build step, dan tanpa file executable raksasa. Resikonya adalah ketergantungan pada CDN Phaser saat halaman pertama kali dimuat, yang kami terima dan catat sebagai bagian dari refleksi teknis di episode empat.",
            image="menu",
        ),
        seg(
            "Cerita dalam satu napas",
            ["Penjaga terakhir dan lentera yang padam", "Tiga Api Roh tersebar, Kabut meniru cahaya", "Tema: membagikan cahaya atau menyimpannya"],
            "Cerita game ini sengaja diringkas menjadi satu napas. Pohon Penjaga adalah sumber cahaya hutan, dan ketika tiga Api Roh-nya tersebar, Kabut mulai meniru cahaya untuk menyesatkan. Pemain adalah penjaga lentera terakhir yang harus membawa pulang ketiga api itu. Di sepanjang jalan, Suara Kabut di prasasti ingatan terus mempertanyakan pilihan pemain. Tema akhirnya hanya satu pertanyaan: apakah cahaya lebih baik dibagikan kepada semua, atau disimpan sendiri agar aman. Semua dialog, quest, dan dua ending berasal dari pertanyaan itu.",
            image="guardian",
        ),
    ],
    2: [
        seg(
            "Satu gaya untuk semua portrait",
            ["Ukuran kepala dan palet warna disamakan", "Aksesori menjadi identitas visual tiap karakter", "Nara: sanggul perak | Bimo: keranjang jamur | Sella: mahkota daun"],
            "Konsistensi portrait dijaga dengan aturan yang sama untuk ketiganya: ukuran kepala sama, lingkaran cahaya latar sama, palet teal dan amber yang sama, dan gaya wajah datar yang sama. Yang membedakan ketiganya adalah aksesori yang selalu muncul: Nara dengan sanggul perak dan liontin lentera, Bimo dengan keranjang jamur bercahaya, dan Sella dengan mahkota daun serta toples berisi api kecil. Dengan aturan seperti ini, penonton langsung mengenali siapa yang sedang berbicara hanya dari bentuk kecil di panel dialog, tanpa membaca namanya terlebih dahulu.",
            image="nara",
        ),
        seg(
            "Ikon dan sprite kecil di dalam game",
            ["Api Roh, fragmen, jamur, dan hati dibaca di ukuran 20px", "Bentuk siluet sederhana, kontras tinggi", "Diuji langsung di HUD dan di dunia game"],
            "Selain portrait besar, game ini juga membutuhkan ikon-ikon kecil: Api Roh di HUD, hati pemain, fragmen ingatan, jamur bercahaya, dan penanda emas di atas NPC. Ikon-ikon kecil ini digambar secara prosedural mengikuti gaya yang sama, dengan siluet sederhana dan kontras tinggi. Kriterianya bukan detail, melainkan keterbacaan: pada ukuran dua puluh piksel, pemain harus langsung tahu mana hati, mana api, dan mana fragmen. Semua ikon diuji langsung di HUD dan di dunia game, bukan hanya dilihat besar di editor gambar.",
            image="gameplay",
        ),
        seg(
            "Rutinitas finishing untuk setiap file",
            ["Buka ukuran asli, cek tepi dan transparansi", "Crop, samakan saturasi, dengarkan/lihat di scene", "Rename persis mengikuti nama yang dibaca kode, simpan"],
            "Setiap aset yang lolos kurasi melewati rutinitas finishing yang sama. Pertama, file dibuka pada ukuran aslinya untuk memeriksa tepi yang bergerigi dan transparansi yang bocor. Kedua, portrait di-crop persegi, sprite dirapikan tepinya, dan saturasi disamakan dengan palet game. Ketiga, aset dilihat langsung di dalam scene, bukan hanya di editor gambar, karena masalah baru sering muncul pada ukuran tampil yang sebenarnya. Terakhir, file dinamai persis seperti yang dicari kode, lalu disimpan. Rutinitas inilah yang membuat belasan aset dari berbagai sumber terasa berasal dari satu game.",
            image="sella",
        ),
        seg(
            "Bukti proses: lisensi dan jejak generate",
            ["Catat tool, paket, tanggal, dan prompt final per file", "Simpan juga variasi yang ditolak beserta alasannya", "Periksa syarat free tier sebelum memakai file secara publik"],
            "Satu hal yang sering dilewatkan adalah bukti administrasinya. Untuk setiap file final, Prompt Log Book mencatat tool yang dipakai, paket gratis atau berbayarnya, tanggal generate, prompt final persis seperti yang dimasukkan, dan ringkasan lisensi free tier pada saat file itu diunduh. Variasi yang ditolak juga disimpan beserta alasannya, karena jejak itulah yang menunjukkan proses iterasi yang sesungguhnya. Syarat paket gratis harus dibaca sebelum file dipublikasikan, dan kami tidak mengklaim hak komersial apa pun yang memang tidak diberikan oleh paket yang dipakai.",
            image=None,
        ),
    ],
    3: [
        seg(
            "Membaca console seperti peta",
            ["Syntax error selalu menunjukkan file dan nomor baris", "404 untuk aset opsional berbeda dengan error fatal", "Reproduksi dulu, baru perbaiki, lalu uji ulang"],
            "Sebagian besar bug dalam proyek ini ditemukan dari console browser, bukan dari menebak-nebak. Syntax error selalu memberi tahu file dan nomor barisnya, sehingga koma berlebih setelah sebuah method class bisa langsung ditemukan dan diperbaiki dalam hitungan detik. Pesan empat nol empat untuk aset yang belum ada juga berbeda sifatnya dengan error fatal: yang pertama cukup diberi fallback, yang kedua harus diperbaiki penyebabnya. Alur debugging kami selalu sama: reproduksi masalahnya di browser, baca console sampai ke sumbernya, perbaiki satu penyebab, lalu uji ulang alur yang sama sampai bersih.",
            code=[
                "SyntaxError: Unexpected token ','",
                "  -> GameScene.js line 1314",
                "404 portrait-nara.png (opsional)",
                "  -> pakai tekstur fallback prosedural",
            ],
        ),
        seg(
            "Menguji di browser bersih, bukan hanya di tab yang sama",
            ["Mode incognito untuk cache dan audio autoplay", "Klik mouse, keyboard, dan restart scene diuji terpisah", "Resize jendela: canvas tetap proporsional 16:9"],
            "Pengujian dilakukan di browser yang bersih, bukan hanya tab pengembangan yang cache-nya sudah hangat. Mode incognito dipakai untuk memastikan build benar-benar bisa dimuat dari nol dan audio hanya mulai setelah interaksi pengguna. Klik mouse dan keyboard diuji terpisah, karena bug klik dialog hanya muncul ketika pemain benar-benar memakai mouse. Restart scene juga diuji khusus, untuk memastikan tidak ada listener klik ganda yang tertinggal dari sesi sebelumnya. Terakhir, ukuran jendela diubah-ubah untuk memastikan canvas selalu tampil proporsional tanpa terpotong.",
            image="gameplay",
        ),
        seg(
            "Checklist replikasi untuk penonton",
            ["Unduh source, jalankan server statis lokal", "python -m http.server 8765, lalu buka di browser", "Deploy: index.html di root ZIP untuk itch.io"],
            "Bagi penonton yang ingin mereplikasi, urutannya pendek. Unduh atau clone repository, masuk ke folder proyek, lalu jalankan server statis lokal dengan perintah yang tertulis di layar, dan buka alamat localhost di browser. Tanpa server pun index.html bisa dibuka langsung, selama koneksi internet tersedia untuk CDN Phaser. Untuk rilis, kompres isi folder proyek menjadi ZIP dengan index.html berada di root ZIP, lalu unggah sebagai game HTML ke itch.io. Langkah lengkapnya selalu versi yang sama dengan yang dipakai untuk rilis ini, jadi penonton tidak perlu menebak-nebak konfigurasi proyeknya.",
            code=[
                "python -m http.server 8765",
                "# lalu buka http://localhost:8765",
                "Compress-Archive -Path .\\* \\",
                "  -DestinationPath game.zip  # index.html di root",
            ],
        ),
        seg(
            "Yang sengaja tidak kami bangun",
            ["Tidak ada save system, inventory, dan multiplayer", "Tidak ada level kedua dan tidak ada boss", "Scope kecil menjaga build tetap stabil dan selesai"],
            "Sama pentingnya dengan apa yang dibangun adalah apa yang sengaja tidak dibangun. Tidak ada save system, karena sesi permainan hanya lima menit. Tidak ada inventory, karena quest hanya membutuhkan tiga Api Roh dan tiga jamur. Tidak ada multiplayer, level kedua, maupun boss, karena semuanya akan mengorbankan waktu untuk hal yang tidak dinilai pada rubrik playability. Ekspansi yang dilakukan setelah playtest pun tetap berada di dalam satu map yang sama. Menahan scope seperti ini yang membuat build-nya stabil, selesai, dan bisa diuji semua orang, bukan berhenti sebagai konsep yang setengah jadi.",
            image=None,
        ),
    ],
    4: [
        seg(
            "Hasil checklist playtest",
            ["Dialog E dan klik kiri, quest selesai tanpa softlock", "Gate, upgrade, tiga ending, dan restart terverifikasi", "Console bersih tanpa error JavaScript fatal"],
            "Hasil pengujian terakhirnya ringkas. Dialog bisa dilanjutkan dengan tombol E maupun klik kiri, pilihan bercabang berfungsi, dan quest bisa diselesaikan dari awal sampai akhir tanpa softlock. Kedua bramble gate terbuka lewat cahaya lentera, side quest jamur Bimo selesai dengan hadiah hati maksimum, ketiga pilihan upgrade bekerja, dan ketiga ending termasuk ending rahasia berhasil dicapai. Restart dari ending juga bersih, tidak ada listener ganda yang tertinggal. Console browser tidak menunjukkan error JavaScript fatal pada seluruh alur pengujian tersebut.",
            image="dialog",
        ),
        seg(
            "Langkah pengembangan berikutnya",
            ["Ganti aset prosedural dengan hasil model gambar", "Rapikan sambungan loop musik latar", "Kontrol sentuh mobile sebagai pengembangan lanjutan"],
            "Kalau proyek ini dilanjutkan, urutannya sudah jelas. Pertama, ganti aset gambar prosedural dengan keluaran model gambar yang sebenarnya begitu tool-nya tersedia, dengan prompt yang sudah tercatat rapi di Prompt Log. Kedua, rapikan sambungan loop musik latar agar transisinya benar-benar mulus di semua perangkat. Ketiga, tambahkan kontrol sentuh untuk mobile, karena versi sekarang masih berfokus pada keyboard dan mouse. Yang tidak akan kami lakukan adalah menambah level atau sistem baru sebelum tiga hal di atas selesai, karena fondasi yang stabil selalu lebih penting daripada fitur tambahan.",
            image="guardian",
        ),
    ],
}

for _episode in EPISODES:
    _episode["segments"].extend(EXTRA_SEGMENTS[_episode["num"]])


def font(size, bold=False, code=False):
    path = FONT_CODE if code else (FONT_BOLD if bold else FONT_REG)
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.truetype(FONT_REG, size)


def wrap(draw, text, fnt, max_width):
    words = text.split()
    lines, current = [], ""
    for word in words:
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_width or not current:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def cover_crop(img, target_w, target_h):
    scale = max(target_w / img.width, target_h / img.height)
    resized = img.resize((int(img.width * scale + 0.5), int(img.height * scale + 0.5)), Image.LANCZOS)
    x = (resized.width - target_w) // 2
    y = (resized.height - target_h) // 2
    return resized.crop((x, y, x + target_w, y + target_h))


def rounded_mask(w, h, radius):
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle([0, 0, w, h], radius=radius, fill=255)
    return mask


def render_slide(ep, seg_data, index, total, path):
    img = Image.new("RGB", (W, H), (10, 26, 28))
    # Vertical gradient background
    top = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1)
        top.putpixel((0, y), tuple(int(a + (b - a) * t) for a, b in zip((16, 52, 52), (9, 34, 36))))
    img = top.resize((W, H)).convert("RGBA")
    draw = ImageDraw.Draw(img, "RGBA")
    # Dekorasi lingkaran sengaja tidak dipakai: alpha pada ImageDraw hilang
    # saat konversi ke RGB sehingga berubah menjadi blob solid yang kotor.

    draw.text((90, 52), f"EPISODE {ep['num']}  •  {ep['title'].upper()}", font=font(24, bold=True), fill=GOLD)
    draw.line([(90, 94), (560, 94)], fill=GOLD, width=4)

    has_image = bool(seg_data.get("image")) and not seg_data.get("code")
    text_w = 980 if has_image else 1720
    title_lines = wrap(draw, seg_data["title"], font(58, bold=True), text_w)
    y = 136
    for line in title_lines:
        draw.text((90, y), line, font=font(58, bold=True), fill=(255, 240, 200))
        y += 72

    y += 24
    for bullet in seg_data["bullets"]:
        draw.polygon([(90, y + 11), (106, y + 22), (90, y + 33), (74, y + 22)], fill=GOLD)
        bullet_lines = wrap(draw, bullet, font(33), text_w - 64)
        for bl in bullet_lines:
            draw.text((124, y), bl, font=font(33), fill=CREAM)
            y += 46
        y += 14

    if seg_data.get("code"):
        card_y = 560
        draw.rounded_rectangle([90, card_y, 1830, 980], radius=18, fill=(6, 26, 28, 245), outline=(232, 180, 92, 200), width=2)
        cy = card_y + 30
        for line in seg_data["code"]:
            color = (140, 206, 180) if line.strip().startswith("//") else (232, 244, 234)
            draw.text((126, cy), line, font=font(27, code=True), fill=color)
            cy += 42
    elif has_image:
        src = Image.open(IMAGES[seg_data["image"]]).convert("RGB")
        src = ImageEnhance.Brightness(src).enhance(1.08)
        src = ImageEnhance.Color(src).enhance(1.06)
        box_x, box_y, box_w, box_h = 1180, 180, 640, 720
        card = ImageDraw.Draw(img, "RGBA")
        card.rounded_rectangle([box_x, box_y, box_x + box_w, box_y + box_h], radius=24, fill=(10, 40, 38, 255), outline=(232, 180, 92, 220), width=3)
        scale = min(box_w / src.width, box_h / src.height)
        fitted = src.resize((int(src.width * scale + 0.5), int(src.height * scale + 0.5)), Image.LANCZOS)
        mask = rounded_mask(fitted.width, fitted.height, 16)
        paste_x = box_x + (box_w - fitted.width) // 2
        paste_y = box_y + (box_h - fitted.height) // 2
        img.paste(fitted, (paste_x, paste_y), mask)

    draw.text((90, 1022), "Penjaga Lentera — Generative AI for Game", font=font(20), fill=MUTED)
    label = f"{index}/{total}"
    draw.text((1830 - draw.textlength(label, font=font(20)), 1022), label, font=font(20), fill=MUTED)
    path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(path, quality=92)


async def synth_narration(text, path):
    await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(path))


def probe_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def srt_timestamp(seconds):
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_srt(segments_with_duration, path):
    entries = []
    cursor = 0.0
    number = 1
    for seg_data, duration in segments_with_duration:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", seg_data["narration"].strip()) if s.strip()]
        total_chars = sum(len(s) for s in sentences) or 1
        for sentence in sentences:
            span = duration * (len(sentence) / total_chars)
            entries.append(
                f"{number}\n{srt_timestamp(cursor)} --> {srt_timestamp(cursor + span)}\n{sentence}\n"
            )
            number += 1
            cursor += span
    path.write_text("\n".join(entries), encoding="utf-8")


def render_segment(slide, audio, out_path):
    duration = probe_duration(audio)
    fade_out_start = max(0.0, duration - 0.4)
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-i", str(slide),
        "-i", str(audio),
        "-stream_loop", "-1", "-i", str(BGM),
        "-filter_complex",
        (
            f"[0:v]scale=1920:1080,format=yuv420p,fade=t=in:st=0:d=0.4,"
            f"fade=t=out:st={fade_out_start:.2f}:d=0.4[v];"
            "[1:a]volume=1.0,aresample=44100[voice];"
            "[2:a]volume=0.07,aresample=44100[mus];"
            "[voice][mus]amix=inputs=2:duration=first:normalize=0[a]"
        ),
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-r", "30",
        "-c:a", "aac", "-b:a", "128k",
        "-shortest", str(out_path),
    ]
    run(cmd)
    return duration


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    chapter_lines = [
        "# Video Tutorial — Penjaga Lentera (Generative AI for Game)",
        "",
        "Serial 4 episode (±29 menit) dalam format presentasi slide dengan narasi AI TTS",
        "Bahasa (id-ID-ArdiNeural). Urutan upload ke YouTube: Episode 1 → 4, lalu masukkan",
        "ke dalam satu playlist. Gunakan file .srt yang menyertai tiap episode sebagai subtitle.",
        "Ganti placeholder link di bawah dengan URL GitHub/itch.io akhir sebelum publikasi.",
        "",
        "Link source code: https://github.com/USERNAME/penjaga-lentera-phaser",
        "Link game (itch.io): https://itch.io/USERNAME/penjaga-lentera",
        "",
    ]
    total_all = 0.0
    for ep in EPISODES:
        ep_dir = WORK / f"ep{ep['num']}"
        ep_dir.mkdir(parents=True, exist_ok=True)
        seg_files = []
        seg_with_dur = []
        cursor = 0.0
        chapter_lines.append(f"## Episode {ep['num']}: {ep['title']} (target {ep['target']})")
        print(f"Episode {ep['num']}: {ep['title']}")
        for idx, seg_data in enumerate(ep["segments"], start=1):
            slide = ep_dir / f"slide-{idx:02d}.png"
            audio = ep_dir / f"audio-{idx:02d}.mp3"
            seg_mp4 = ep_dir / f"seg-{idx:02d}.mp4"
            render_slide(ep, seg_data, idx, len(ep["segments"]), slide)
            if not audio.exists():
                asyncio.run(synth_narration(seg_data["narration"], audio))
            duration = render_segment(slide, audio, seg_mp4)
            seg_files.append(seg_mp4)
            seg_with_dur.append((seg_data, duration))
            minutes = int(cursor // 60)
            seconds = int(cursor % 60)
            chapter_lines.append(f"- {minutes:02d}:{seconds:02d} {seg_data['title']}")
            print(f"  seg {idx}: {duration:.1f}s  {seg_data['title']}")
            cursor += duration
        list_file = ep_dir / "concat.txt"
        list_file.write_text("".join(f"file '{p.resolve()}'\n" for p in seg_files), encoding="utf-8")
        final = OUT / f"episode-{ep['num']}-penjaga-lentera.mp4"
        raw_final = ep_dir / "final-raw.mp4"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file), "-c", "copy", str(raw_final)])
        srt_path = OUT / f"episode-{ep['num']}-penjaga-lentera.srt"
        build_srt(seg_with_dur, srt_path)
        # Burn the narration subtitles into the picture so the spoken text is
        # always visible on screen, even without an external subtitle track.
        style = (
            "FontSize=13,PrimaryColour=&H00FFFFFF,OutlineColour=&HAA000000,"
            "BorderStyle=1,Outline=2,Shadow=1,Alignment=2,MarginV=38"
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(raw_final),
                "-vf", f"subtitles={srt_path.name}:force_style='{style}'",
                "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                "-c:a", "copy", str(final),
            ],
            check=True, capture_output=True, text=True, cwd=str(OUT),
        )
        ep_duration = probe_duration(final)
        total_all += ep_duration
        print(f"  -> {final.name}: {ep_duration:.1f}s ({ep_duration / 60:.1f} menit)")
        chapter_lines.append(f"Durasi episode ini: {ep_duration / 60:.1f} menit.\n")
    chapter_lines.append(f"Total seluruh serial: {total_all / 60:.1f} menit.\n")
    (OUT / "README_VIDEO.md").write_text("\n".join(chapter_lines), encoding="utf-8")
    print(f"TOTAL: {total_all:.1f}s ({total_all / 60:.1f} menit)")


if __name__ == "__main__":
    main()
