# Checklist pengujian

## Mekanik inti

- [ ] Pemain bergerak dengan WASD dan tombol panah.
- [ ] Pemain tidak dapat keluar dari batas map.
- [ ] Pemain berhenti bergerak saat dialog terbuka.
- [ ] Dialog dapat dilanjutkan dengan E/Enter/klik dan pilihan dapat dipilih dengan klik atau tombol 1/2.
- [ ] Api Roh tidak dapat diambil sebelum quest dimulai.
- [ ] Tiga Api Roh dapat dikumpulkan dan HUD berubah menjadi 3/3.
- [ ] Setelah tiga Api Roh terkumpul, tujuan berubah menjadi kembali kepada Nara.
- [ ] Pilihan dialog terakhir mengubah ending.
- [ ] Pohon Penjaga hanya menyelesaikan game setelah pilihan terakhir dibuat.
- [ ] Space mendorong slime dan mempunyai cooldown.
- [ ] Kontak slime mengurangi HP, memberi knockback, dan memberi invulnerability sementara.
- [ ] HP habis menampilkan ending kalah dan tombol restart bekerja.
- [ ] Prolog Pohon Penjaga muncul di awal permainan dan dapat dilanjutkan.
- [ ] Energi lentera berkurang saat pulse dipakai dan terisi di titik lentera.
- [ ] Pulse tidak dapat dipakai ketika energi di bawah biaya pulse.
- [ ] Bramble gate barat laut dan timur laut dapat dibuka dengan pulse.
- [ ] Tiga prasasti dapat dibaca satu kali dan penanda prasasti berubah setelah dikunjungi.
- [ ] Lima fragmen ingatan dapat dikumpulkan dari seluruh map.
- [ ] Quest jamur Bimo dapat dimulai, dikumpulkan, diselesaikan, dan menambah hati maksimum.
- [ ] Pilihan berkah pulse, dash, dan pemulihan HP bekerja; dash hanya aktif setelah berkah Langkah Ringan dipilih.
- [ ] Slime Penjelajah masuk fase aim, charging, lalu recover, dan charge-nya dapat digagalkan pulse.
- [ ] Ending rahasia tercapai ketika cahaya dibagikan dengan lima fragmen dan quest Bimo selesai.

## Tampilan dan audio

- [ ] Game tampil penuh tanpa terpotong pada jendela browser 16:9.
- [ ] Teks tujuan, dialog, dan prompt interaksi terbaca.
- [ ] Musik dimulai setelah tombol mulai ditekan.
- [ ] Tombol M mengaktifkan dan menonaktifkan suara.
- [ ] Tidak ada error JavaScript fatal di console.

## Deployment

- [ ] `index.html` dapat dibuka melalui server statis lokal.
- [ ] ZIP untuk itch.io berisi `index.html` pada root ZIP.
- [ ] Link GitHub/GitLab dan link game dapat dibuka dari browser lain/incognito.
