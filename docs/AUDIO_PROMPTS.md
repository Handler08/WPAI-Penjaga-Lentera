# Audio Prompt Pack — Penjaga Lentera

Daftar file audio yang dibutuhkan game dan prompt siap copy-paste untuk digenerate
di tool audio AI (Suno/Udio untuk musik, Stable Audio/ElevenLabs SFX untuk efek).
Setelah digenerate, ubah nama file persis seperti nama di tabel dan letakkan di:

```text
assets/audio/
```

**Tidak ada voice acting yang dibutuhkan.** Dialog dalam game hanya teks + blip,
sesuai event yang memang ada di kode (`js/systems/audio.js`).

## Daftar kebutuhan

| No | Nama file (persis) | Dipakai untuk event | Durasi target | Loop | Prioritas |
|---|---|---|---|---|---|
| 1 | `bgm-forest-loop.mp3` | Musik latar hutan yang berputar terus selama bermain | 60–120 detik | Iya, mulus (seamless) | Wajib |
| 2 | `sfx-pickup.wav` | Mengambil Api Roh, Fragmen Ingatan, dan Jamur Bimo | ±0,7 detik | Tidak | Wajib |
| 3 | `sfx-hurt.wav` | Pemain terkena slime | ±0,3 detik | Tidak | Wajib |
| 4 | `sfx-pulse.wav` | Cahaya lentera (Space) mendorong musuh / membakar bramble | ±0,5 detik | Tidak | Wajib |
| 5 | `sfx-dialog.wav` | Melanjutkan dialog dan klik UI | ±0,1 detik | Tidak | Wajib |
| 6 | `sfx-success.wav` | Quest selesai (3 Api Roh) dan ending menang | ±2,5 detik | Tidak | Wajib |
| 7 | `sfx-dash.wav` | Dash (Shift, setelah upgrade Langkah Ringan) | ±0,25 detik | Tidak | Opsional |
| 8 | `sfx-denied.wav` | Mencoba pulse saat energi kurang | ±0,2 detik | Tidak | Opsional |
| 9 | `sfx-gate-burn.wav` | Bramble gate terbakar terbuka | ±1 detik | Tidak | Opsional |
| 10 | `sfx-shrine.wav` | Mengaktifkan Prasasti Ingatan | ±2 detik | Tidak | Opsional |

Format: WAV lebih disukai untuk SFX pendek; MP3 untuk BGM. MP3 untuk SFX juga
bisa diterima — yang penting namanya persis seperti tabel, dan beri tahu manager
proyek ekstensi finalnya. Diminta generate minimal 2 variasi untuk SFX wajib,
lalu pilih yang paling bersih (tidak ada musik latar, tidak ada suara orang).

## 1. Musik latar — `bgm-forest-loop.mp3`

Tool yang disarankan: Suno (mode Custom/Instrumental) atau Udio.
Aktifkan **Instrumental** dan **Loop** bila tersedia.

**Prompt (style):**

```text
Seamless looping cozy forest adventure background music, soft piano melody with warm string pads, gentle woodland night ambience, magical lantern glow mood, calm 2D top-down game soundtrack, instrumental only, no vocals, smooth loopable ending
```

**Negative prompt / exclude:**

```text
vocals, lyrics, spoken words, drums, heavy beat, EDM, horror, jumpscare
```

Catatan: hasil generate Suno biasanya 1–2 menit. Pilih bagian paling tenang
sepanjang 60–90 detik, potong bagian sunyi di awal/akhir (misalnya di Audacity),
lalu buat loop mulus dengan crossfade ±1 detik di titik sambungannya.

## 2. Pickup — `sfx-pickup.wav`

Tool yang disarankan: Stable Audio / ElevenLabs Sound Effects / Udio.

```text
Short magical pickup chime sound effect, tiny blue spirit flame collected, bright crystalline sparkle arpeggio, clean one-shot game SFX, about 0.7 seconds, dry ending, no music, no voice
```

Negative: `music bed, vocals, speech, long reverb tail, multiple pickups`

## 3. Hurt — `sfx-hurt.wav`

```text
Cute slime enemy hurt impact, soft cartoon squish thud, short one-shot game sound effect, about 0.3 seconds, no music, no voice
```

Negative: `scream, horror, blood, realistic violence, music`

## 4. Pulse lentera — `sfx-pulse.wav`

```text
Magical lantern light pulse whoosh, warm glowing flare burst sweeping outward, short one-shot game sound effect, about 0.5 seconds, no music, no voice
```

Negative: `explosion, gunshot, music, speech`

## 5. Blip dialog/UI — `sfx-dialog.wav`

```text
Short soft UI dialog blip, tiny text advance click, minimal and clean game interface sound, about 0.1 seconds, one-shot, no music, no voice
```

Negative: `melody, music, voice, multiple clicks`

## 6. Sukses quest — `sfx-success.wav`

```text
Short quest complete victory jingle, warm bells with gentle orchestra swell, triumphant but cozy game jingle, about 2.5 seconds, instrumental only, no vocals, no lyrics
```

Negative: `vocals, lyrics, long fanfare, heavy drums`

## 7. Dash — `sfx-dash.wav` (opsional)

```text
Quick airy dash whoosh, swift movement swoosh through air, short one-shot game sound effect, about 0.25 seconds, no music, no voice
```

Negative: `music, voice, explosion`

## 8. Energi kurang — `sfx-denied.wav` (opsional)

```text
Low energy denied UI buzz, soft error sound when an action is unavailable, short game effect, about 0.2 seconds, no music, no voice
```

Negative: `melody, music, voice, alarm siren`

## 9. Bramble gate terbakar — `sfx-gate-burn.wav` (opsional)

```text
Dry bramble brush vines burning away with wooden crackles and a magical fire sweep, short one-shot game sound effect, about 1 second, no music, no voice
```

Negative: `music, voice, character screams, explosion`

## 10. Prasasti ingatan — `sfx-shrine.wav` (opsional)

```text
Mystical ancient stone shrine activation, deep resonant bell tone with airy shimmer and faint fog whisper texture, mysterious story moment, about 2 seconds, no music, no voice, no speech
```

Negative: `melody, background music, spoken words, choir vocals`

## Setelah digenerate: hal yang perlu dicatat untuk Prompt Log

Untuk setiap file yang dipakai final, simpan catatan berikut (ini yang dinilai
pada rubrik integrasi GenAI):

- Tool yang dipakai dan paketnya (misalnya Suno free tier).
- Prompt final persis seperti yang dimasukkan.
- Tanggal generate.
- Ringkasan syarat lisensi free tier pada saat download (penggunaan pribadi /
  pelajar, atribusi bila required). Jangan mengklaim hak komersial bila paketnya
  free tier yang melarangnya.
- Alasan memilih variasi tersebut dibanding variasi lainnya, dan penyuntingan
  manual yang dilakukan (trim, loop crossfade, normalisasi volume).

Setelah file-file ditaruh di `assets/audio/` dengan nama persis di tabel,
integrasikan ke `js/systems/audio.js`: file yang ada dipakai sebagai bunyi
resmi event tersebut, sedangkan sintesis Web Audio tetap menjadi fallback
untuk file yang belum tersedia.
