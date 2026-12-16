"""Generate the submission report and the AI Prompt Log Book as PDFs.

Layout follows the reference report style: dark-purple table headers with an
orange-red accent. Outputs land in docs/ and are copied to the parent folder.
"""

import shutil
from pathlib import Path

from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    Image,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
PARENT = ROOT.parent
DOCS = ROOT / "docs"

pdfmetrics.registerFont(TTFont("Arial", r"C:\Windows\Fonts\arial.ttf"))
pdfmetrics.registerFont(TTFont("Arial-Bold", r"C:\Windows\Fonts\arialbd.ttf"))

INK = colors.HexColor("#241536")
PURPLE = colors.HexColor("#2E1A47")
ACCENT = colors.HexColor("#D94F30")
GOLD = colors.HexColor("#B7791F")
LIGHT = colors.HexColor("#F3EEF8")
MID = colors.HexColor("#E7DEF2")
GREY = colors.HexColor("#555555")

PLAYLIST = "https://youtube.com/playlist?list=PLN4uT99lrw9U"
REPO = "https://github.com/Handler08/WPAI-Penjaga-Lentera"
ITCH = "https://nephren8.itch.io/penjaga-lentera"
RELEASE = "https://github.com/Handler08/WPAI-Penjaga-Lentera/releases/tag/v1.0"

MEMBERS = [
    "Rafli Khrisna Dhiwanto (5224600118)",
    "Veronica Natasya (5224600092)",
    "Daniel Oktavyan (5224600113)",
]

EPISODES = [
    ("Episode 1", "Ideation, GDD, & AI Pipeline Setup", "5:29"),
    ("Episode 2", "Asset Generation: Visual & Audio", "7:36"),
    ("Episode 3", "Code, Narrative, & Phaser Integration", "8:04"),
    ("Episode 4", "Final Gameplay & Critical Reflection", "4:49"),
]


def st(name, **kw):
    base = {"fontName": "Arial", "textColor": INK, "alignment": TA_LEFT}
    base.update(kw)
    return ParagraphStyle(name, **base)


TITLE = st("title", fontName="Arial-Bold", fontSize=19, leading=23, textColor=INK)
SUBTITLE = st("subtitle", fontSize=10.5, leading=14, textColor=GREY)
H1 = st("h1", fontName="Arial-Bold", fontSize=13, leading=16, textColor=INK, spaceBefore=10, spaceAfter=2)
H2 = st("h2", fontName="Arial-Bold", fontSize=11, leading=14, textColor=colors.HexColor("#14532d"), spaceBefore=8, spaceAfter=3)
BODY = st("body", fontSize=9.5, leading=13.5)
SMALL = st("small", fontSize=8.5, leading=11.5)
CELL = st("cell", fontSize=8.8, leading=11.5)
CELLB = st("cellb", fontName="Arial-Bold", fontSize=8.8, leading=11.5)
CELLW = st("cellw", fontName="Arial-Bold", fontSize=8.8, leading=11.5, textColor=colors.white)
CAPTION = st("caption", fontSize=8, leading=10, textColor=GREY, alignment=TA_CENTER)
H1S = st("h1s", fontName="Arial-Bold", fontSize=12, leading=15, textColor=INK, spaceBefore=6, spaceAfter=1)
LINKW = st("linkw", fontSize=8.5, leading=11.5, textColor=colors.white)
BULLET = st("bullet", fontSize=9.5, leading=13.5, leftIndent=10, bulletIndent=0, spaceAfter=2)


def p(text, style=BODY, **kwargs):
    return Paragraph(text, style, **kwargs)


def section(title, style=None):
    return [p(title, style or H1), HRFlowable(width="100%", thickness=1.2, color=ACCENT, spaceAfter=6)]


def styled_table(data, widths, header=True, zebra=True, pad=3.5):
    style = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), pad),
        ("BOTTOMPADDING", (0, 0), (-1, -1), pad),
        ("LINEBELOW", (0, 0), (-1, -2), 0.4, colors.HexColor("#D9CFE8")),
        ("BOX", (0, 0), (-1, -1), 0.6, PURPLE),
    ]
    if header:
        style += [
            ("BACKGROUND", (0, 0), (-1, 0), PURPLE),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ]
    if zebra:
        for row in range(1, len(data)):
            if row % 2 == 0:
                style.append(("BACKGROUND", (0, row), (-1, row), LIGHT))
    table = Table(data, colWidths=widths, repeatRows=1 if header else 0)
    table.setStyle(TableStyle(style))
    return table


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Arial", 8)
    canvas.setFillColor(GREY)
    canvas.drawCentredString(A4[0] / 2, 24, f"Penjaga Lentera - Generative AI for Game  |  Halaman {canvas.getPageNumber()}")
    canvas.restoreState()


def build_submission(log_pages):
    path = DOCS / "Laporan_Pengumpulan_Penjaga-Lentera.pdf"
    doc = SimpleDocTemplate(
        str(path), pagesize=A4,
        leftMargin=42, rightMargin=42, topMargin=40, bottomMargin=36,
        title="Pengumpulan Project - Penjaga Lentera",
        author="Rafli Khrisna Dhiwanto, Veronica Natasya, Daniel Oktavyan",
    )
    story = []
    story.append(p("Pengumpulan Project — <font color=\"#D94F30\">Penjaga Lentera</font>", TITLE))
    story.append(p("Kecerdasan Buatan Generatif untuk Game · Project Video Tutorial Series (Game + GenAI)", SUBTITLE))
    story.append(Spacer(1, 8))

    identity = [
        [p("<b>Anggota:</b> " + " · ".join(MEMBERS), CELL),
         p("<b>Engine:</b> Phaser 3.60.0 (Web HTML)", CELL)],
    ]
    t = Table(identity, colWidths=[330, 150])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.7, PURPLE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(t)
    story.append(Spacer(1, 4))

    story += section("1. Link YouTube Playlist", H1S)
    rows = [[p("Playlist", CELLW), p(f"<link href=\"{PLAYLIST}\">{PLAYLIST}</link>", LINKW)],
            [p("Episode", CELLW), p("Judul", CELLW), p("Durasi", CELLW), p("Link", CELLW)]]
    for ep, title, dur in EPISODES:
        rows.append([p(ep, CELL), p(title, CELL), p(f"<b>{dur}</b>", CELL),
                     p(f"<link href=\"{PLAYLIST}\">Buka playlist</link>", SMALL)])
    rows.append([p("<b>Total</b>", CELLB), p("", CELL), p("<b>25:57</b>", CELLB),
                 p("syarat 25-30 menit, 3-4 episode", SMALL)])
    story.append(styled_table(rows, [95, 205, 55, 125], pad=2.6))

    story += section("2. Link GitHub & build playable", H1S)
    rows2 = [
        [p("Repositori (full source)", CELLW), p(f"<link href=\"{REPO}\">{REPO}</link>", SMALL)],
        [p("Main di browser (itch.io)", CELLW), p(f"<link href=\"{ITCH}\">{ITCH}</link>", SMALL)],
        [p("Build .zip (Release v1.0)", CELLW), p(f"<link href=\"{RELEASE}\">{RELEASE}</link>", SMALL)],
    ]
    story.append(styled_table(rows2, [150, 330], header=False, zebra=False, pad=2.6))
    # header=False still needs the dark first column look:
    story[-1].setStyle(TableStyle([("BACKGROUND", (0, 0), (0, -1), PURPLE)]))

    story += section("3. AI Prompt Log Book", H1S)
    rows3 = [[p("File", CELLW),
              p(f"<b>PromptLogBook_Penjaga-Lentera.pdf</b> ({log_pages} halaman, dilampirkan) · juga di repo: docs/PromptLogBook_Penjaga-Lentera.pdf", SMALL)]]
    t3 = styled_table(rows3, [150, 330], header=False, zebra=False, pad=2.6)
    t3.setStyle(TableStyle([("BACKGROUND", (0, 0), (0, -1), PURPLE)]))
    story.append(t3)

    story += section("4. Pemenuhan ketentuan", H1S)
    rows4 = [[p("Ketentuan", CELLW), p("Pemenuhan", CELLW)]]
    rows4 += [
        [p("Prototype / vertical slice, durasi main 3-5 menit", CELL),
         p("<b>Terpenuhi</b> — 1 level hutan; jalur utama ±5 menit (prolog, quest 3 Api Roh, pilihan cahaya, Pohon Penjaga; menang/kalah), konten opsional menambah durasi", CELL)],
        [p("GenAI minimal 3 dari 4 bagian", CELL),
         p("<b>Terpenuhi 4/4:</b> Visual (prompt + aset prosedural Pillow dibantu LLM), Narasi (Muse Ember), Audio (Suno + ElevenLabs), Code (Muse Ember) — detail di Log Book", CELL)],
        [p("Seri video 3-4 episode, 25-30 menit, satu playlist", CELL),
         p("<b>Terpenuhi</b> — 4 episode, total 25:57, satu playlist, subtitle terbakar di video + file .srt", CELL)],
        [p("Repo GitHub + build playable", CELL),
         p("<b>Terpenuhi</b> — repo publik, main langsung di itch.io, ZIP pada Release v1.0", CELL)],
        [p("Prompt Log Book 3-5 halaman", CELL),
         p(f"<b>Terpenuhi</b> — {log_pages} halaman: daftar tools, initial vs final prompt, troubleshooting, refleksi", CELL)],
    ]
    story.append(styled_table(rows4, [170, 310], pad=2.6))

    story += section("5. Peta rubrik penilaian", H1S)
    rows5 = [[p("Kriteria", CELLW), p("Di mana ditunjukkan", CELLW)]]
    rows5 += [
        [p("Nilai edukasi tutorial (30%)", CELL),
         p("Ep1 prinsip pipeline & GDD; Ep2-3 langkah demi langkah dengan prompt asli, kode, dan alasan teknis; setiap kegagalan AI disertai solusinya", CELL)],
        [p("Integrasi & iterasi GenAI (25%)", CELL),
         p("Perbandingan prompt awal vs final di semua kategori (Log Book), variasi & kurasi aset, troubleshooting nyata (loader file://, klik dialog, embed itch)", CELL)],
        [p("Playability (25%)", CELL),
         p("Game utuh ±5 menit dengan tujuan, musuh, energi lentera, side quest, dan 3 ending; diuji manual di browser (keyboard, mouse, restart) tanpa error fatal", CELL)],
        [p("Teknis video & dokumentasi (20%)", CELL),
         p("1080p, narasi TTS jernih + subtitle terbakar, musik latar rendah; README, GDD, Log Book, dan prompt pack (docs/AUDIO_PROMPTS.md) di repo", CELL)],
    ]
    story.append(styled_table(rows5, [170, 310], pad=2.6))

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return path


def build_logbook():
    path = DOCS / "PromptLogBook_Penjaga-Lentera.pdf"
    doc = SimpleDocTemplate(
        str(path), pagesize=A4,
        leftMargin=42, rightMargin=42, topMargin=40, bottomMargin=36,
        title="AI Prompt Log Book - Penjaga Lentera",
        author="Rafli Khrisna Dhiwanto, Veronica Natasya, Daniel Oktavyan",
    )
    story = []
    story.append(p("AI Prompt Log Book — <font color=\"#D94F30\">Penjaga Lentera</font>", TITLE))
    story.append(Spacer(1, 6))
    info = [
        [p("<b>Mata kuliah:</b> Kecerdasan Buatan Generatif untuk Game — Project Video Tutorial Series", CELL),
         p("<b>Tanggal log:</b> 16 Desember 2026 (Minggu 16)", CELL)],
        [p("<b>Anggota:</b> " + " · ".join(MEMBERS), CELL),
         p("<b>Engine:</b> Phaser 3.60.0 (Web HTML)", CELL)],
        [p("<b>Game:</b> vertical slice top-down 2D — 1 level hutan (dialog bercabang 3 NPC) + quest 3 Api Roh ±5 menit + Pohon Penjaga (3 ending)", CELL),
         p("<b>Cakupan GenAI:</b> 4 dari 4 bagian (Visual, Narasi, Audio, Code)", CELL)],
    ]
    t = Table(info, colWidths=[300, 180])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT),
        ("BOX", (0, 0), (-1, -1), 0.7, PURPLE),
        ("INNERGRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#CDBFE4")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(t)

    story += section("1. Daftar Tools AI yang Dipakai")
    rows = [[p("Bagian", CELLW), p("Tool / Model", CELLW), p("Dipakai untuk", CELLW), p("Output di game", CELLW)]]
    rows += [
        [p("<b>a) Visual</b>", CELLB),
         p("Muse Ember 1.1 Free (perumusan prompt) + Python/Pillow (tools/generate_procedural_art.py). Percobaan image generator sesi (Nano Banana, Seedream) gagal: saldo kosong; provider yang dipakai tidak menyediakan model image.", CELL),
         p("Prompt final key art menu, 3 portrait NPC, sprite Pohon Penjaga, ikon api/hati/fragmen/jamur; kurasi & finishing manual", CELL),
         p("assets/images/: key-art.png, portrait-nara/bimo/sella.png, guardian-tree.png", CELL)],
        [p("<b>b) Narasi</b>", CELLB),
         p("Muse Ember 1.1 Free", CELL),
         p("Lore hutan & Pohon Penjaga, dialog bercabang 3 NPC, 3 Prasasti Ingatan (Suara Kabut), side quest Bimo, pilihan upgrade, 3 ending", CELL),
         p("data/dialogues.js (prolog, ±20 node dialog, pilihan ber-efek)", CELL)],
        [p("<b>c) Audio</b>", CELLB),
         p("Suno (musik); ElevenLabs (sound effects); Microsoft Edge TTS id-ID-ArdiNeural (narasi video)", CELL),
         p("BGM hutan loop; 9 SFX per event (pickup, hurt, pulse, dialog, sukses, dash, denied, gate-burn, shrine); narasi 4 video tutorial", CELL),
         p("assets/audio/: bgm-forest-loop.mp3 + 9 file sfx-*.mp3", CELL)],
        [p("<b>d) Code</b>", CELLB),
         p("Muse Ember 1.1 Free", CELL),
         p("Seluruh kode Phaser (4 scene, DialogueUI, quest, musuh, HUD), pipeline Python (gambar prosedural, render video, ZIP), debugging browser", CELL),
         p("js/ (scenes, systems, main), tools/, index.html", CELL)],
    ]
    story.append(styled_table(rows, [62, 138, 150, 130]))
    story.append(p("Tanpa model generatif (disengaja / fallback): tekstur prosedural dalam game (rumput, pohon, slime, hati), sintesis Web Audio untuk bunyi fallback — dipakai saat file audio tidak tersedia, misalnya saat dibuka lewat file://. Font memakai bawaan sistem (Arial/Georgia).", SMALL))

    stills = [
        ROOT / "assets/video-stills/still-menu.png",
        ROOT / "assets/video-styles/still-dialog.png" if False else ROOT / "assets/video-stills/still-dialog.png",
        ROOT / "assets/video-stills/still-gameplay.png",
    ]
    img_cells = []
    for img_path in stills:
        if img_path.exists():
            img_cells.append(Image(str(img_path), width=152, height=85.5))
        else:
            img_cells.append(p("(tanpa gambar)", CAPTION))
    caps = [p("Menu — key art prosedural + UI", CAPTION), p("Dialog — portrait & pilihan bercabang", CAPTION), p("Gameplay — HUD, energi, quest", CAPTION)]
    t_img = Table([img_cells, caps], colWidths=[160, 160, 160])
    t_img.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4)]))
    story.append(Spacer(1, 4))
    story.append(t_img)

    story += section("2. Initial Prompt vs Final Refined Prompt")
    story.append(p("2.1 Visual — key art & portrait karakter", H2))
    story.append(p("<b>INITIAL:</b> \"Cozy forest game art with a lantern keeper and a big tree.\" / \"elderly forest guardian woman portrait\"", CELL))
    story.append(p("<b>MASALAH:</b> terlalu umum — gaya berubah antarvariasi, belum ada palet dan format, rawan teks liar dan background yang menyulitkan pemakaian di UI.", CELL))
    story.append(p("<b>FINAL (template):</b> [subjek + ciri spesifik] + \"cozy 2D storybook game art, soft painterly, teal and warm amber palette\" + [komposisi: bust portrait persegi / wide 16:9 key art sudut atas] + \"plain deep teal background\" / \"transparent background\" + \"no text, no watermark\". Prompt final lengkap per aset ada di docs/PROMPT_LOG.md.", CELL))
    story.append(p("Hasil akhir proses: percobaan generate lewat tool sesi gagal dua kali (model Nano Banana dan Seedream 5.5 sama-sama ditagih dari saldo yang kosong; provider yang dipakai tidak punya model image). Aset final digambar ulang secara prosedural dengan script Pillow (tools/generate_procedural_art.py) memakai prompt final sebagai acuan gaya: key art 1280x720, portrait 512x512, sprite pohon transparan. Finishing manual: crop persegi, samakan palet teal-amber, penamaan file persis yang dibaca kode.", CELL))

    story.append(p("2.2 Narasi — dialog NPC dan quest", H2))
    story.append(p("<b>INITIAL:</b> \"Buatkan dialog untuk game top-down tentang penjaga lentera dan tiga NPC.\"", CELL))
    story.append(p("<b>HASIL AWAL:</b> dialog terlalu panjang untuk panel, belum ada struktur quest yang mengikat, dan pilihan jawaban belum terhubung ke efek state permainan.", CELL))
    story.append(p("<b>FINAL:</b> Peran + konteks GDD + syarat eksplisit: maks ±2 baris per panel; node awal Nara 2 pilihan yang sama-sama memulai quest; node Bimo membuka side quest jamur; node Sella memberi petunjuk lokasi; pilihan akhir membagikan/menyimpan cahaya mengubah ending; node berkah upgrade (pulse/dash/hati); JANGAN menambah quest, lokasi, atau sistem di luar GDD; output sebagai data JS terstruktur (speaker, portrait, lines, choices[].response, choices[].effect). Hasil final langsung dipakai DialogueUI tanpa diketik ulang.", CELL))

    story.append(p("2.3 Audio — musik (Suno), SFX (ElevenLabs), narasi video (TTS)", H2))
    arows = [[p("Aset", CELLW), p("Initial -> Final", CELLW), p("Kurasi manual", CELLW)]]
    arows += [
        [p("Musik latar (Suno)", CELL), p("\"Buat musik hutan yang menenangkan\" -> \"Seamless looping cozy forest adventure background music, soft piano and warm strings, gentle night ambience, instrumental only, no vocals, smooth loopable ending\"", CELL), p("File panjang (3:14) dipakai sebagai loop penuh; volume diatur di kode GameAudio.attachScene (0,32)", CELL)],
        [p("SFX per event (ElevenLabs)", CELL), p("Satu prompt generik -> 9 prompt final per event, masing-masing menyebut durasi dan larangan musik/voice (daftar lengkap: docs/AUDIO_PROMPTS.md). Durasi hasil: pickup 0,69 dtk; hurt/pulse/dialog/dash/denied ±0,49 dtk; gate-burn 1,0 dtk; shrine 2,0 dtk; sukses 2,48 dtk", CELL), p("Pilih variasi paling bersih, rename persis nama event (sfx-pickup.mp3, dst.), volume per event diatur di attachScene", CELL)],
        [p("Narasi video (Edge TTS)", CELL), p("Tanpa arahan tempo -> id-ID-ArdiNeural rate -14% agar artikulasi Bahasa Indonesia jelas", CELL), p("Dipecah per segmen 30-50 dtk; subtitle dari teks yang sama dibakar ke video + .srt; musik latar game diturunkan ke 0,07 di bawah narasi saat mixing", CELL)],
    ]
    story.append(styled_table(arows, [105, 225, 150]))

    story.append(p("2.4 Code", H2))
    story.append(p("<b>INITIAL:</b> \"Buatkan game Phaser top-down sederhana.\" — terlalu luas: AI mudah menambahkan fitur di luar target 3-5 menit (save, inventory, level tambahan).", CELL))
    story.append(p("<b>FINAL:</b> Vertical slice dari GDD: tanpa build step (Phaser via file lokal), scene Boot/Menu/Game/End, world 1600x1000 dengan kamera follow, WASD + E interaksi + Space pulse, 3 Api Roh, musuh patrol/chase, dialog bercabang berbasis data, HUD terpusat, satu file per scene/sistem. Ekspansi hanya di dalam map yang sama. Tanpa shader kustom: efek cahaya memakai sprite additive (glow) agar aman di semua platform.", CELL))

    story += section("3. Log Troubleshooting — saat AI gagal & cara memperbaikinya")
    trows = [[p("Masalah", CELLW), p("Penyebab", CELLW), p("Solusi", CELLW)]]
    trows += [
        [p("Generate gambar gagal dua kali", CELL), p("Model image ditagih dari saldo (kosong); provider yang dipakai tidak memiliki model image", CELL), p("Fallback gambar prosedural via script Pillow; prompt final tetap dicatat untuk regenerasi", CELL)],
        [p("Klik kiri saat dialog tidak andal; pilihan ke-3 upgrade terpotong", CELL), p("Handler lama bergantung event Phaser di dalam Container; layout pilihan ke-3 keluar canvas", CELL), p("Klik ditangani native di canvas (konversi koordinat) + debounce 220ms; panel dialog diperbesar, pilihan ditata ulang", CELL)],
        [p("Layar hijau menggantung saat dibuka dari file://", CELL), p("Loader Phaser menolak data URI pada mode HTMLImageElement (diam-diam berhenti), dan XHR audio diblokir untuk file lokal", CELL), p("Mode file:// melewati loader sepenuhnya: tekstur via addBase64 langsung, audio fallback sintesis; loader timeout 8000ms sebagai pengaman", CELL)],
        [p("Portrait hilang saat index.html dibuka langsung", CELL), p("Loader gambar default memakai XHR yang diblokir Chrome pada origin file://", CELL), p("imageLoadType HTMLImageElement + data tertanam khusus file://", CELL)],
        [p("Game blank di embed itch.io (fallback \"Memuat Phaser...\")", CELL), p("Phaser dimuat dari CDN eksternal yang gagal di dalam iframe itch", CELL), p("Phaser 3.60.0 dibundel lokal (js/vendor/phaser.min.js) di dalam ZIP", CELL)],
        [p("Canvas terpotong kanan-bawah di halaman itch.io", CELL), p("Viewport embed bukan 16:9 dan ukuran iframe berubah setelah game boot", CELL), p("Shell dikunci dua arah ke viewport, canvas max 100%, Scale Manager refresh saat ready; embed disetel 960x540", CELL)],
        [p("SyntaxError koma berlebih setelah method class", CELL), p("Kode hasil AI tidak selalu bersih; scene gagal dimuat (layar kosong)", CELL), p("Baca console sampai nomor baris, perbaiki, uji ulang sampai bersih", CELL)],
        [p("Audio segmen video hanya 4 detik", CELL), p("File TTS terpotong saat proses render sempat terhenti", CELL), p("Deteksi durasi semua segmen, generate ulang segmen yang rusak, rebuild episode", CELL)],
    ]
    story.append(styled_table(trows, [140, 165, 175]))

    story += section("4. Refleksi Penggunaan AI")
    refl = [
        [p("<b>Yang berhasil</b>", CELLB), p("<b>Hak cipta &amp; etika</b>", CELLB)],
        [p("• <b>Template prompt</b> (subjek + gaya + palet + format + larangan) membuat kebutuhan visual, audio, dan kode tetap konsisten meski dikerjakan bertahap.<br/>• <b>Output terstruktur</b> (dialog sebagai data) memangkas pekerjaan input manual; satu id node langsung terhubung ke logika quest dan efeknya.<br/>• <b>Playtest di browser</b> menemukan bug nyata yang tidak terlihat dari membaca kode: klik dialog, layout pilihan, loader file://, dan crop embed itch.<br/>• <b>Fallback berlapis</b> (visual prosedural, audio sintesis, gambar tertanam) membuat game tetap bisa jalan lewat file, server lokal, maupun itch.io.", CELL),
         p("• Tidak ada prompt yang menyebut judul game, studio, atau seniman tertentu; nama, karakter, dan dunia orisinal dari GDD kelompok.<br/>• Suara narasi video adalah <b>sintesis TTS</b> (bukan kloning suara orang) dan diungkapkan di episode 4.<br/>• Hak pakai output Suno &amp; ElevenLabs mengikuti ketentuan layanan paket yang dipakai; dicantumkan di kredit/README dan hanya untuk keperluan kuliah non-komersial.<br/>• Kegagalan generator gambar dan fallback prosedural dilaporkan apa adanya, bukan disamarkan seolah semua aset berasal dari satu model.", CELL)],
    ]
    rt = Table(refl, colWidths=[240, 240])
    rt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), MID),
        ("BOX", (0, 0), (-1, -1), 0.6, PURPLE),
        ("INNERGRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D9CFE8")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(rt)
    story.append(Spacer(1, 6))
    story.append(p("<b>Limitasi teknis model</b>", BODY))
    for bullet in [
        "Gambar prosedural terasa lebih flat daripada hasil model gambar painterly; konsistensi sprite animasi tetap menjadi keterbatasan (token kecil + animasi bob di kode).",
        "Loop musik memakai file penuh apa adanya; sambungan loop mengikuti akhir track, belum dijahit crossfade khusus.",
        "TTS Indonesia cepat pada tempo default dan bisa salah tempo pada istilah teknis (Phaser, JSON), sehingga tempo diturunkan dan naskah dipecah per segmen.",
        "LLM bisa \"overscope\" (menambah quest/sistem) jika batasan tidak ditulis eksplisit di prompt — dicegah dengan GDD dan larangan eksplisit pada prompt final.",
        "Loader Phaser punya perilaku khusus per protokol (XHR vs elemen img vs data URI); jalur file://, server lokal, dan embed itch masing-masing perlu jalur pemuatan yang berbeda.",
    ]:
        story.append(p(bullet, BULLET, bulletText="\u2022"))
    story.append(Spacer(1, 4))
    story.append(p("<b>Pembagian kerja manusia vs AI</b>", BODY))
    story.append(p("AI: perumusan dan iterasi prompt, draf kode Phaser dan pipeline Python, struktur dialog, gambar prosedural, skrip dan render video. Manusia (kelompok): konsep dan GDD, keputusan desain dan scope, generate audio final di Suno/ElevenLabs, kurasi varian aset, playtest manual di browser, pengunggahan video dan build, serta verifikasi lisensi.", BODY))

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    return path


def main():
    logbook = build_logbook()
    pages = len(PdfReader(str(logbook)).pages)
    submission = build_submission(pages)
    for produced in (submission, logbook):
        shutil.copy2(produced, PARENT / produced.name)
        print(f"wrote {produced} ({produced.stat().st_size} bytes) + copy ke {PARENT / produced.name}")
    print(f"Prompt Log Book: {pages} halaman")


if __name__ == "__main__":
    main()
