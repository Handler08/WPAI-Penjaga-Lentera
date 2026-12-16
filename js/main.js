(function () {
  "use strict";

  window.addEventListener("load", function () {
    var fallback = document.getElementById("fallback");
    if (typeof Phaser === "undefined") {
      if (fallback) {
        fallback.textContent = "Phaser tidak berhasil dimuat. Pastikan file js/vendor/phaser.min.js ikut terunggah di dalam ZIP, lalu muat ulang halaman.";
      }
      return;
    }

    var config = {
      type: Phaser.AUTO,
      parent: "game-container",
      width: 960,
      height: 540,
      backgroundColor: "#0a2b2e",
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      physics: {
        default: "arcade",
        arcade: {
          debug: false
        }
      },
      loader: {
        // Muat gambar lewat elemen HTMLImageElement (bukan XHR) supaya
        // portrait/key art tetap terbaca saat index.html dibuka langsung
        // lewat protokol file:// di Chrome, tidak hanya lewat server http.
        // Timeout per file mencegah satu aset yang menggantung memblokir
        // BootScene selamanya (layar hijau diam).
        imageLoadType: "HTMLImageElement",
        timeout: 8000
      },
      audio: {
        // Pakai HTML5 Audio (elemen <audio>) alih-alih WebAudio decode via
        // XHR, supaya file musik/SFX tetap bisa dimuat dari file://.
        // Sintesis Web Audio di GameAudio tetap menjadi fallback tersendiri.
        disableWebAudio: true
      },
      scene: [window.BootScene, window.MenuScene, window.GameScene, window.EndScene],
      render: {
        antialias: true,
        pixelArt: false
      }
    };

    var game = new Phaser.Game(config);
    window.__penjagaLenteraGame = game;
    game.events.once("ready", function () {
      if (fallback) fallback.remove();
      // Ukuran iframe itch.io kadang baru final setelah game boot; paksa
      // Scale Manager mengukur ulang wadahnya agar canvas tidak terpotong.
      if (game.scale) game.scale.refresh();
    });
  });
})();
