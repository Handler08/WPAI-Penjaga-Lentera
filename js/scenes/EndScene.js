(function () {
  "use strict";

  function formatTime(ms) {
    var total = Math.max(0, Math.floor((ms || 0) / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
  }

  class EndScene extends Phaser.Scene {
    constructor() {
      super("EndScene");
      this.result = {};
    }

    init(data) {
      this.result = data || {};
    }

    create() {
      var win = !!this.result.win;
      var choice = this.result.choice || "none";

      var g = this.add.graphics();
      if (win) {
        g.fillGradientStyle(0x143d36, 0x143d36, 0x071a1c, 0x071a1c, 1);
      } else {
        g.fillGradientStyle(0x2a1d24, 0x2a1d24, 0x0b1118, 0x0b1118, 1);
      }
      g.fillRect(0, 0, 960, 540);

      if (this.textures.exists("key-art")) {
        var art = this.add.image(480, 270, "key-art").setAlpha(win ? 0.42 : 0.2);
        var scale = Math.max(960 / art.width, 540 / art.height);
        art.setScale(scale);
      }

      var glow = this.add.image(480, 205, "glow")
        .setScale(win ? 3.4 : 1.3)
        .setAlpha(win ? 0.5 : 0.16)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: glow,
        alpha: win ? 0.28 : 0.1,
        scale: win ? 3.9 : 1.55,
        duration: 1500,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });

      var title = win
        ? (choice === "secret" ? "Hutan Mengingat Seluruh Namanya" : (choice === "keep" ? "Cahaya yang Disimpan" : "Hutan Kembali Bercahaya"))
        : "Lentera Padam";
      var body = "";
      if (win && choice === "secret") {
        body = "Lima fragmen ingatan menyatu di sekeliling lentera.\nJamur Bimo, prasasti-prasasti kuno, dan cahaya yang\nkau bagikan membuat Kabut kehilangan bentuknya.";
      } else if (win && choice === "keep") {
        body = "Kamu menyimpan cahaya itu untuk dirimu sendiri.\nPohon Penjaga menerimamu, tetapi hutan hanya bersinar\nsetengah lebih terang malam ini.";
      } else if (win) {
        body = "Kamu membuka lentera untuk semua makhluk hutan.\nApi Roh kembali ke ranting-ranting Pohon Penjaga,\ndan jalan pulang menjadi hangat.";
      } else {
        body = "Slime hutan meniup lentera hingga padam.\nNamun Api Roh masih menunggu untuk ditemukan.\nCoba lagi, Penjaga.";
      }

      this.add.text(480, 128, title, {
        fontFamily: "Georgia, serif",
        fontSize: "46px",
        fontStyle: "bold",
        color: win ? "#ffe9b0" : "#ffb3b3",
        stroke: "#122019",
        strokeThickness: 5
      }).setOrigin(0.5);

      this.add.text(480, 218, body, {
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        color: "#f4ead2",
        align: "center",
        lineSpacing: 7
      }).setOrigin(0.5);

      var panel = this.add.graphics();
      panel.fillStyle(0x061e20, 0.85);
      panel.lineStyle(2, 0xd9a94f, 0.85);
      panel.fillRoundedRect(300, 318, 360, 76, 16);
      panel.strokeRoundedRect(300, 318, 360, 76, 16);

      this.add.text(480, 356,
        "Waktu " + formatTime(this.result.elapsedMs) +
        "    •    Api Roh " + (this.result.flames || 0) + "/3" +
        "    •    Hati " + (this.result.hearts || 0), {
          fontFamily: "Arial, sans-serif",
          fontSize: "18px",
          color: "#f4ead2"
        }).setOrigin(0.5);

      this.makeButton(372, 448, "MAIN LAGI", function () {
        if (window.GameAudio) window.GameAudio.blip();
        this.scene.start("GameScene");
      });
      this.makeButton(588, 448, "MENU", function () {
        if (window.GameAudio) window.GameAudio.blip();
        this.scene.start("MenuScene");
      });

      this.input.keyboard.on("keydown-ENTER", function () {
        this.scene.start("GameScene");
      }, this);

      this.cameras.main.fadeIn(260, 0, 0, 0);
    }

    makeButton(x, y, label, callback) {
      var text = this.add.text(0, 0, label, {
        fontFamily: "Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#1b1305"
      }).setOrigin(0.5);
      var w = text.width + 44;
      var h = text.height + 22;
      var bg = this.add.graphics();
      var container = this.add.container(x, y).setDepth(3);

      function drawButton(hovered) {
        bg.clear();
        bg.fillStyle(0x000000, 0.32);
        bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 10);
        bg.fillStyle(hovered ? 0xffe08a : 0xffc95e, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
        bg.lineStyle(2, 0x7a5514, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      }
      drawButton(false);
      container.add([bg, text]);

      var hit = this.add.zone(x, y, w, h).setDepth(4).setInteractive({ useHandCursor: true });
      hit.on("pointerover", function () {
        drawButton(true);
        container.setScale(1.05);
      });
      hit.on("pointerout", function () {
        drawButton(false);
        container.setScale(1);
      });
      hit.on("pointerdown", callback, this);
      return container;
    }
  }

  window.EndScene = EndScene;
})();
