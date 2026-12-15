window.DIALOGUES = {
  naraIntro: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Akhirnya kamu datang, Penjaga. Hutan ini mulai kehilangan cahayanya.",
      "Tiga Api Roh telah tersebar ke penjuru hutan. Kumpulkan mereka, lalu kembali kepadaku.",
      "Hati-hati pada slime hutan. Lentera di tanganmu bisa mendorong mereka mundur."
    ],
    choices: [
      {
        text: "Aku akan mengumpulkan ketiganya.",
        response: ["Terima kasih. Ikuti jalan setapak, dan tekan E bila bertemu penduduk hutan."],
        effect: "startQuest"
      },
      {
        text: "Kenapa apinya bisa hilang?",
        response: [
          "Angin malam membawanya menjauh dari Pohon Penjaga.",
          "Tetapi tidak apa-apa. Selama ada yang mau mencarinya, hutan selalu punya harapan."
        ],
        effect: "startQuest"
      }
    ]
  },

  naraMid: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Kamu sudah mendapatkan {flames} dari 3 Api Roh.",
      "Satu api berkedip di barat laut, satu di dekat kolam, dan satu lagi di timur laut dekat Pohon Penjaga."
    ]
  },

  naraFinal: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Ketiga Api Roh sudah bersamamu. Lentera itu berdenyut semakin kuat.",
      "Sekarang, cahaya ini ingin kamu bawa ke Pohon Penjaga. Tinggal satu keputusan terakhir."
    ],
    choices: [
      {
        text: "Nyalakan lentera untuk semua makhluk hutan.",
        response: ["Keputusan yang hangat. Pergilah ke Pohon Penjaga di timur laut. Cahaya itu akan menemukan jalannya."],
        effect: "shareLight"
      },
      {
        text: "Simpan cahaya ini untukku saja.",
        response: ["Lentera yang tertutup memang memberi rasa aman... tetapi cahayanya tidak bisa tumbuh di sana.", "Pohon Penjaga tetap menunggumu di timur laut. Buktikan pilihanmu di hadapannya."],
        effect: "keepLight"
      }
    ]
  },

  naraAfterChoice: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Pohon Penjaga sudah menunggu di timur laut. Berdirilah di depannya, lalu tekan E."
    ]
  },

  bimoFirst: {
    speaker: "Bimo",
    portrait: "portrait-bimo",
    lines: [
      "Eh, Penjaga! Kamu juga melihat cahaya biru itu? Aku baru saja melewati satu di arah barat laut.",
      "Jamur di keranjangku menyala kalau api roh lewat. Lumayan, bisa jadi petunjuk arah.",
      "Oh ya, untuk bekal obat Nara, bisakah kau mengumpulkan 3 jamur bercahaya untukku?"
    ],
    choices: [
      {
        text: "Tentu, aku akan mencarinya.",
        response: ["Terima kasih! Jamurnya tumbuh di hutan tengah. Kembalilah setelah mendapat 3, dan kuberi ramuan penguat hati."],
        effect: "startSidequest"
      },
      {
        text: "Ada api lain yang kamu lihat?",
        response: ["Di dekat kolam tenggara ada Sella. Anak itu selalu tahu tempat api-api kecil bersembunyi. Tolong juga kumpulkan 3 jamur bercahaya untukku ya."],
        effect: "startSidequest"
      }
    ]
  },

  bimoRepeat: {
    speaker: "Bimo",
    portrait: "portrait-bimo",
    lines: [
      "Jamurku masih berkedip. Artinya Api Roh di sekitar hutan belum semuanya pulang."
    ]
  },

  sellaFirst: {
    speaker: "Sella",
    portrait: "portrait-sella",
    lines: [
      "Kak Penjaga! Api kecil itu lucu sekali. Mereka suka bersembunyi dekat air dan pohon besar.",
      "Slime ungu di dekat kolam itu sebenarnya mengantuk. Kalau cahayamu menyentuhnya, dia akan mundur dulu."
    ],
    choices: [
      {
        text: "Kamu berani sekali bermain di sini.",
        response: ["Aku tidak sendirian. Api-api kecil itu menjagaku... maksudku, mereka butuh dijaga."],
        effect: "metSella"
      },
      {
        text: "Kau tahu jalan ke Pohon Penjaga?",
        response: ["Ke timur laut, melewati pohon raksasa. Tapi Api Roh yang terakhir dijaga slime yang tidak terlalu mengantuk."],
        effect: "metSella"
      }
    ]
  },

  sellaRepeat: {
    speaker: "Sella",
    portrait: "portrait-sella",
    lines: [
      "Dengar, Kak. Kalau adik kecil mengeluh, biasanya dia butuh istirahat. Kalau api mengeluh, dia butuh Pohon Penjaga."
    ]
  },

  prolog: {
    speaker: "Pohon Penjaga",
    portrait: "guardian-tree",
    lines: [
      "Anak lentera... kau mendengar bisikanku di antara akar?",
      "Tiga Api Rohku tersesat, dan kabut mulai mengingat cara untuk meniru cahaya.",
      "Bawalah kembali api-api itu. Jalanmu tidak akan lurus, tetapi hutan akan menunjukkan ingatannya kepadamu."
    ]
  },

  shrine1: {
    speaker: "Suara Kabut",
    portrait: "guardian-tree",
    lines: [
      "\"Dulu lentera ini dijaga oleh tangan manusia yang takut kehilangan.\"",
      "\"Semakin kuat cahayanya, semakin banyak ingatan yang terbangun. Pilih pelajaranmu dengan hati-hati, Penjaga.\""
    ],
    choices: [
      {
        text: "Siapa kau?",
        response: ["\"Aku adalah cahaya yang tidak pernah dipilih. Aku menunggu di tepi setiap keputusan.\""],
        effect: "visitShrine1"
      },
      {
        text: "Aku tidak takut.",
        response: ["\"Keberanian yang keras kepala... Kabut menyukaimu.\""],
        effect: "visitShrine1"
      }
    ]
  },

  shrine2: {
    speaker: "Suara Kabut",
    portrait: "guardian-tree",
    lines: [
      "\"Di kolam ini, hutan pernah membiarkan satu api padam agar yang lain tetap hidup.\"",
      "\"Pengorbanan kecil hari ini adalah penyesalan besar esok hari. Ingat itu.\""
    ],
    choices: [
      {
        text: "Itu bukan keputusan yang mudah.",
        response: ["\"Tidak ada keputusan mudah di hutan yang sekarat. Karena itu kau yang dipilih lentera.\""],
        effect: "visitShrine2"
      },
      {
        text: "Aku akan membetulkannya.",
        response: ["\"Kata-kata hangat pun bisa membekukan. Tunjukkan, bukan ucapkan.\""],
        effect: "visitShrine2"
      }
    ]
  },

  shrine3: {
    speaker: "Suara Kabut",
    portrait: "guardian-tree",
    lines: [
      "\"Di sinilah api terakhir belajar bersembunyi dari penjaganya sendiri.\"",
      "\"Jika kau membagikan cahaya, kabut akan kehilangan namanya. Jika kau menyimpannya... aku akan mengingat bentuk cahayamu selamanya.\""
    ],
    choices: [
      {
        text: "Aku memilih membagikan cahaya.",
        response: ["\"Pilihan yang membuat akar bergetar. Kita lihat apakah tanganmu sehangat kata-katamu.\""],
        effect: "visitShrine3"
      },
      {
        text: "Cahaya ini milikku.",
        response: ["\"Akhirnya ada yang jujur. Kabut selalu menghargai kejujuran... dengan caranya sendiri.\""],
        effect: "visitShrine3"
      }
    ]
  },

  shrineRepeat: {
    speaker: "Prasasti Ingatan",
    portrait: "guardian-tree",
    lines: [
      "Prasasti itu hanya memantulkan kata-katamu sendiri. Ingatan hutan sudah tertanam di dadamu."
    ]
  },

  bimoSideActive: {
    speaker: "Bimo",
    portrait: "portrait-bimo",
    lines: [
      "Jamur bercahaya yang kau kumpulkan baru {mushrooms} dari 3. Cap tealnya mudah terlihat di dekat batang pohon dan tepi jalan."
    ]
  },

  bimoReward: {
    speaker: "Bimo",
    portrait: "portrait-bimo",
    lines: [
      "Jamur bercahaya lengkap! Lihat, bubuknya berkilau. Ramuan penguat hati ini kubuatkan dari jamur yang sama.",
      "Minumlah. Hatimu akan lebih kuat menahan satu pukulan slime lagi."
    ],
    choices: [
      {
        text: "Terima kasih, Bimo.",
        response: ["Sama-sama. Kalau kau mengumpulkan semua fragmen ingatan, hutan akan punya cerita baru untuk diceritakan."],
        effect: "completeSidequest"
      }
    ]
  },

  bimoSideDone: {
    speaker: "Bimo",
    portrait: "portrait-bimo",
    lines: [
      "Keranjang jamurku kosong, tapi hatiku hangat. Kabut tidak akan bisa meniru aroma jamur asli, Penjaga."
    ]
  },

  sellaAfterShrines: {
    speaker: "Sella",
    portrait: "portrait-sella",
    lines: [
      "Kak Penjaga... kamu mendengar Suara Kabut juga? Dia kedengarannya kesepian, bukan jahat.",
      "Menurutku dia hanya api yang tidak pernah dipilih siapa pun. Makanya dia suka meniru cahaya orang lain."
    ]
  },

  naraAfterShare: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Kau memilih membagikan cahaya. Aku mendengar akar-akar bernyanyi pelan. Pergilah ke Pohon Penjaga."
    ]
  },

  naraAfterKeep: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Kau memilih menyimpan cahaya itu. Aku tidak akan menghakimimu... tetapi kabut di timur laut pasti tersenyum. Pergilah ke Pohon Penjaga."
    ]
  },

  upgradeChoice: {
    speaker: "Nara",
    portrait: "portrait-nara",
    lines: [
      "Tunggu. Sebelum kau pergi, lentera ini bisa menerima satu berkah akhir. Pilih yang paling kau butuhkan — berkah ini tidak bisa diganti."
    ],
    choices: [
      {
        text: "Cahaya Hangat — pulse lentera lebih besar dan hemat energi.",
        response: ["Nyala hangat membentang lebih jauh. Semak duri dan slime akan merasakan sentuhannya."],
        effect: "upgradePulse"
      },
      {
        text: "Langkah Ringan — membuka Dash dengan Shift.",
        response: ["Sekarang kakimu bisa mengikuti kecepatan cahaya. Tekan Shift untuk dash burst."],
        effect: "upgradeDash"
      },
      {
        text: "Hati Lentera — pulihkan semua HP.",
        response: ["Rasakan hangatnya menjalar. Luka-lukamu sembuh, dan hatimu siap untuk pohon itu."],
        effect: "upgradeHeart"
      }
    ]
  },

  guardianLocked: {
    speaker: "Pohon Penjaga",
    portrait: "guardian-tree",
    lines: [
      "Daun-daunnya bergetar pelan... tetapi tiga Api Roh belum berkumpul.",
      "Kembalilah setelah membawa seluruh cahaya yang hilang."
    ]
  },

  guardianReady: {
    speaker: "Pohon Penjaga",
    portrait: "guardian-tree",
    lines: [
      "Anak lentera... {endingLine}",
      "Lihatlah bagaimana hutan mengingat namamu.{secretLine}"
    ]
  }
};
