(function () {
  "use strict";

  function makeTexture(scene, key, width, height, draw) {
    if (scene.textures.exists(key)) return;
    var graphics = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }

  function seeded(index) {
    var x = Math.sin(index * 999.3) * 10000;
    return x - Math.floor(x);
  }

  function makeTextures(scene) {
    makeTexture(scene, "pixel", 2, 2, function (g) {
      g.fillStyle(0xffffff, 1);
      g.fillRect(0, 0, 2, 2);
    });

    makeTexture(scene, "glow", 128, 128, function (g) {
      var radii = [62, 50, 38, 27, 17, 8];
      var alphas = [0.05, 0.09, 0.14, 0.2, 0.3, 0.48];
      for (var i = 0; i < radii.length; i++) {
        g.fillStyle(0xffbf55, alphas[i]);
        g.fillCircle(64, 64, radii[i]);
      }
      g.fillStyle(0xfff1bd, 0.9);
      g.fillCircle(64, 64, 4);
    });

    makeTexture(scene, "player", 40, 48, function (g) {
      g.fillStyle(0x000000, 0.22);
      g.fillEllipse(20, 42, 28, 8);
      g.fillStyle(0x1f7a6d, 1);
      g.fillRoundedRect(9, 19, 22, 24, 8);
      g.fillStyle(0x155e55, 1);
      g.fillTriangle(9, 42, 31, 42, 20, 31);
      g.fillStyle(0xd9a94f, 1);
      g.fillRect(11, 31, 18, 4);
      g.fillStyle(0xf2c49b, 1);
      g.fillCircle(20, 15, 9);
      g.fillStyle(0x4a2f23, 1);
      g.fillCircle(20, 10, 9);
      g.fillStyle(0xf2c49b, 1);
      g.fillCircle(20, 17, 7);
      g.fillStyle(0x17302b, 1);
      g.fillCircle(17, 17, 1.3);
      g.fillCircle(23, 17, 1.3);
      g.lineStyle(2, 0x17302b, 0.8);
      g.beginPath();
      g.arc(20, 19, 3, 0.2, Math.PI - 0.2, false);
      g.strokePath();
      g.fillStyle(0xffc95e, 0.32);
      g.fillCircle(35, 29, 8);
      g.fillStyle(0xffd97a, 1);
      g.fillRoundedRect(31, 24, 8, 11, 2);
      g.lineStyle(2, 0x6b4a2a, 1);
      g.strokeRoundedRect(31, 24, 8, 11, 2);
      g.beginPath();
      g.moveTo(32, 24);
      g.lineTo(35, 20);
      g.lineTo(38, 24);
      g.strokePath();
    });

    function npcTexture(key, robe, accent, hair) {
      makeTexture(scene, key, 40, 48, function (g) {
        g.fillStyle(0x000000, 0.22);
        g.fillEllipse(20, 42, 28, 8);
        g.fillStyle(robe, 1);
        g.fillTriangle(8, 43, 32, 43, 20, 19);
        g.fillRoundedRect(11, 20, 18, 20, 7);
        g.fillStyle(accent, 1);
        g.fillRect(12, 32, 16, 4);
        g.fillStyle(0xf2c49b, 1);
        g.fillCircle(20, 14, 9);
        g.fillStyle(hair, 1);
        g.fillCircle(20, 10, 9);
        g.fillStyle(0xf2c49b, 1);
        g.fillCircle(20, 16, 7);
        g.fillStyle(0x17302b, 1);
        g.fillCircle(17, 16, 1.3);
        g.fillCircle(23, 16, 1.3);
        g.fillStyle(accent, 1);
        g.fillCircle(20, 42, 3);
      });
    }
    npcTexture("npc-nara", 0x3f7d5a, 0xd9a94f, 0xb9b3a4);
    npcTexture("npc-bimo", 0x8a5a3b, 0x9fd356, 0x2c2018);
    npcTexture("npc-sella", 0x2c7f86, 0xffcf5e, 0x3a2418);

    makeTexture(scene, "slime", 44, 34, function (g) {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(22, 29, 34, 7);
      g.fillStyle(0x63c74d, 1);
      g.fillEllipse(22, 19, 38, 24);
      g.fillStyle(0x9be37d, 0.85);
      g.fillEllipse(17, 12, 18, 8);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(15, 17, 4.2);
      g.fillCircle(29, 17, 4.2);
      g.fillStyle(0x17302b, 1);
      g.fillCircle(15, 18, 2);
      g.fillCircle(29, 18, 2);
      g.lineStyle(2, 0x17302b, 0.75);
      g.beginPath();
      g.arc(22, 22, 4, 0.25, Math.PI - 0.25, false);
      g.strokePath();
    });

    makeTexture(scene, "flame", 30, 42, function (g) {
      g.fillStyle(0x67d7ff, 0.28);
      g.fillEllipse(15, 23, 24, 32);
      g.fillStyle(0x67d7ff, 0.95);
      g.fillTriangle(5, 27, 25, 27, 15, 3);
      g.fillEllipse(15, 25, 17, 20);
      g.fillStyle(0xd9f7ff, 1);
      g.fillEllipse(15, 26, 10, 14);
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(15, 28, 5, 8);
    });

    makeTexture(scene, "tree", 84, 112, function (g) {
      g.fillStyle(0x000000, 0.22);
      g.fillEllipse(42, 102, 58, 12);
      g.fillStyle(0x6b4429, 1);
      g.fillRect(36, 64, 12, 40);
      g.fillTriangle(31, 78, 53, 78, 42, 52);
      g.fillTriangle(37, 70, 60, 58, 49, 82);
      g.fillStyle(0x1e6b4d, 1);
      g.fillCircle(42, 38, 30);
      g.fillCircle(20, 50, 20);
      g.fillCircle(65, 50, 20);
      g.fillStyle(0x2d8a5f, 1);
      g.fillCircle(34, 32, 20);
      g.fillCircle(55, 38, 17);
      g.fillStyle(0xffcf5e, 1);
      g.fillCircle(28, 42, 3);
      g.fillCircle(58, 30, 3);
      g.fillCircle(48, 52, 3);
      g.fillCircle(66, 48, 2.5);
    });

    makeTexture(scene, "rock", 64, 44, function (g) {
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(32, 38, 54, 8);
      g.fillStyle(0x7e8b92, 1);
      g.fillPoints([
        { x: 8, y: 34 }, { x: 16, y: 14 }, { x: 34, y: 5 },
        { x: 54, y: 13 }, { x: 58, y: 34 }
      ], true);
      g.fillStyle(0xaeb9be, 1);
      g.fillPoints([
        { x: 18, y: 15 }, { x: 33, y: 7 }, { x: 44, y: 14 }, { x: 36, y: 25 }, { x: 22, y: 25 }
      ], true);
    });

    makeTexture(scene, "grass", 128, 128, function (g) {
      g.fillStyle(0x28573b, 1);
      g.fillRect(0, 0, 128, 128);
      for (var i = 0; i < 44; i++) {
        var x = seeded(i * 3 + 1) * 128;
        var y = seeded(i * 3 + 2) * 128;
        var r = 4 + seeded(i * 3 + 3) * 13;
        g.fillStyle(i % 3 === 0 ? 0x2f6a44 : 0x224d35, 0.55);
        g.fillEllipse(x, y, r * 2, r);
      }
      g.lineStyle(1, 0x6fbf72, 0.32);
      for (var j = 0; j < 38; j++) {
        var bx = seeded(j * 5 + 11) * 128;
        var by = seeded(j * 5 + 12) * 128;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + (j % 2 === 0 ? 2 : -2), by - 4);
        g.strokePath();
      }
    });

    makeTexture(scene, "heart", 34, 30, function (g) {
      g.fillStyle(0xe84b5f, 1);
      g.fillCircle(10, 11, 7);
      g.fillCircle(24, 11, 7);
      g.fillTriangle(4, 13, 30, 13, 17, 28);
      g.fillStyle(0xff8fa0, 0.9);
      g.fillCircle(10, 9, 3);
    });

    makeTexture(scene, "fragment", 36, 44, function (g) {
      g.fillStyle(0x67d7ff, 0.22);
      g.fillCircle(18, 22, 16);
      g.fillStyle(0xf3dfae, 1);
      g.fillPoints([
        { x: 18, y: 4 }, { x: 30, y: 16 }, { x: 26, y: 34 },
        { x: 18, y: 41 }, { x: 10, y: 34 }, { x: 6, y: 16 }
      ], true);
      g.fillStyle(0x8a6a44, 1);
      g.fillCircle(18, 20, 5);
      g.fillStyle(0xffe9a8, 1);
      g.fillCircle(18, 20, 2.4);
      g.lineStyle(2, 0x8a6a44, 0.8);
      g.beginPath();
      g.moveTo(18, 9);
      g.lineTo(18, 14);
      g.moveTo(18, 27);
      g.lineTo(18, 35);
      g.strokePath();
    });

    makeTexture(scene, "mushroom", 38, 42, function (g) {
      g.fillStyle(0x000000, 0.18);
      g.fillEllipse(19, 38, 28, 6);
      g.fillStyle(0xf2e3c2, 1);
      g.fillRect(15, 22, 8, 16);
      g.fillStyle(0x3fbfae, 1);
      g.fillEllipse(19, 18, 34, 20);
      g.fillStyle(0x9ff5df, 1);
      g.fillCircle(11, 14, 3.4);
      g.fillCircle(23, 11, 2.8);
      g.fillCircle(28, 19, 2.2);
      g.fillStyle(0xd9fff2, 0.9);
      g.fillCircle(19, 17, 2);
    });
  }

  class BootScene extends Phaser.Scene {
    constructor() {
      super("BootScene");
    }

    preload() {
      var missing = {};
      this.load.on("loaderror", function (file) {
        missing[file.key] = true;
        console.warn("Aset opsional belum tersedia, memakai tekstur prosedural:", file.key);
      });
      // Saat dibuka lewat file:// (double-click index.html), request file
      // biasa dibatasi browser dan loader Phaser bisa menggantung. Karena
      // itu mode file:// tidak memakai antrean loader sama sekali: gambar
      // utama didaftarkan langsung dari data tertanam di create() lewat
      // textures.addBase64 (loader HTMLImageElement Phaser memang menolak
      // data URI), dan file audio dilewati sehingga GameAudio memakai
      // sintesis Web Audio sebagai fallback bunyinya.
      this.isFileProtocol = window.location.protocol === "file:";
      if (!this.isFileProtocol) {
        this.load.image("key-art", "assets/images/key-art.png");
        this.load.image("portrait-nara", "assets/images/portrait-nara.png");
        this.load.image("portrait-bimo", "assets/images/portrait-bimo.png");
        this.load.image("portrait-sella", "assets/images/portrait-sella.png");
        this.load.image("guardian-tree", "assets/images/guardian-tree.png");
        this.load.audio("bgm", "assets/audio/bgm-forest-loop.mp3");
        this.load.audio("sfx-pickup", "assets/audio/sfx-pickup.mp3");
        this.load.audio("sfx-hurt", "assets/audio/sfx-hurt.mp3");
        this.load.audio("sfx-pulse", "assets/audio/sfx-pulse.mp3");
        this.load.audio("sfx-dialog", "assets/audio/sfx-dialog.mp3");
        this.load.audio("sfx-success", "assets/audio/sfx-success.mp3");
        this.load.audio("sfx-dash", "assets/audio/sfx-dash.mp3");
        this.load.audio("sfx-denied", "assets/audio/sfx-denied.mp3");
        this.load.audio("sfx-gate-burn", "assets/audio/sfx-gate-burn.mp3");
        this.load.audio("sfx-shrine", "assets/audio/sfx-shrine.mp3");
      }
      this.missingAssets = missing;
    }

    create() {
      makeTextures(this);
      if (this.isFileProtocol && window.EMBEDDED_IMAGES) {
        var embedded = window.EMBEDDED_IMAGES;
        var self = this;
        Object.keys(embedded).forEach(function (key) {
          self.textures.addBase64(key, embedded[key]);
        });
        this.time.delayedCall(600, function () {
          this.scene.start("MenuScene");
        }, null, this);
        return;
      }
      this.scene.start("MenuScene");
    }
  }

  window.BootScene = BootScene;
})();
