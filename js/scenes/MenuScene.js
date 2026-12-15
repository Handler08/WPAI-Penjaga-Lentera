(function () {
  "use strict";

  class MenuScene extends Phaser.Scene {
    constructor() {
      super("MenuScene");
      this.started = false;
    }

    create() {
      this.started = false;
      var g = this.add.graphics();
      g.fillGradientStyle(0x0a2b2e, 0x0a2b2e, 0x050f12, 0x050f12, 1);
      g.fillRect(0, 0, 960, 540);

      if (this.textures.exists("key-art")) {
        var art = this.add.image(480, 270, "key-art");
        var scale = Math.max(960 / art.width, 540 / art.height);
        art.setScale(scale).setAlpha(0.62);
        var shade = this.add.rectangle(480, 270, 960, 540, 0x041416, 0.42);
        shade.setDepth(1);
        art.setDepth(0);
      }

      var glow1 = this.add.image(180, 110, "glow").setScale(2.4).setAlpha(0.28).setBlendMode(Phaser.BlendModes.ADD);
      var glow2 = this.add.image(795, 405, "glow").setScale(2.8).setAlpha(0.22).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: [glow1, glow2], alpha: 0.12, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

      this.add.text(480, 74, "PROYEK GENERATIVE AI FOR GAME", {
        fontFamily: "Arial, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#9fd8c5"
      }).setOrigin(0.5).setDepth(5);

      this.add.text(480, 112, "PENJAGA LENTERA", {
        fontFamily: "Georgia, serif",
        fontSize: "58px",
        fontStyle: "bold",
        color: "#ffe9b0",
        stroke: "#2b1d08",
        strokeThickness: 5,
        shadow: { offsetX: 0, offsetY: 4, color: "#000000", blur: 8, fill: true }
      }).setOrigin(0.5).setDepth(5);

      this.add.text(480, 168, "Kumpulkan tiga Api Roh dan nyalakan kembali Pohon Penjaga.", {
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        color: "#e8f3df"
      }).setOrigin(0.5).setDepth(5);

      var panel = this.add.graphics().setDepth(4);
      panel.fillStyle(0x061e20, 0.78);
      panel.lineStyle(2, 0xd9a94f, 0.85);
      panel.fillRoundedRect(238, 292, 484, 112, 18);
      panel.strokeRoundedRect(238, 292, 484, 112, 18);

      var divider = this.add.graphics().setDepth(4);
      divider.lineStyle(2, 0xd9a94f, 0.85);
      divider.beginPath();
      divider.moveTo(312, 196);
      divider.lineTo(456, 196);
      divider.moveTo(504, 196);
      divider.lineTo(648, 196);
      divider.strokePath();
      divider.fillStyle(0xffc95e, 1);
      divider.fillPoints([
        { x: 480, y: 188 }, { x: 488, y: 196 }, { x: 480, y: 204 }, { x: 472, y: 196 }
      ], true);

      var controls = [
        ["WASD / Panah", "Bergerak"],
        ["E", "Bicara / Interaksi"],
        ["Space", "Cahaya lentera"]
      ];
      controls.forEach(function (row, index) {
        var y = 320 + index * 30;
        this.add.text(400, y, row[0], {
          fontFamily: "Arial, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#10201c",
          backgroundColor: "#e9f5e9",
          padding: { x: 10, y: 5 }
        }).setOrigin(1, 0.5).setDepth(5);
        this.add.text(425, y, row[1], {
          fontFamily: "Arial, sans-serif", fontSize: "17px", color: "#f4ead2"
        }).setOrigin(0, 0.5).setDepth(5);
      }, this);

      var buttonText = this.add.text(0, 0, "MULAI PETUALANGAN", {
        fontFamily: "Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#1b1305"
      }).setOrigin(0.5);
      var buttonW = buttonText.width + 56;
      var buttonH = buttonText.height + 26;
      var buttonBg = this.add.graphics();
      function drawButton(hovered) {
        buttonBg.clear();
        buttonBg.fillStyle(0x000000, 0.32);
        buttonBg.fillRoundedRect(-buttonW / 2, -buttonH / 2 + 4, buttonW, buttonH, 12);
        buttonBg.fillStyle(hovered ? 0xffe08a : 0xffc95e, 1);
        buttonBg.fillRoundedRect(-buttonW / 2, -buttonH / 2, buttonW, buttonH, 12);
        buttonBg.lineStyle(2, 0x7a5514, 1);
        buttonBg.strokeRoundedRect(-buttonW / 2, -buttonH / 2, buttonW, buttonH, 12);
        buttonBg.lineStyle(2, 0x8a5f1f, 0.35);
        buttonBg.beginPath();
        buttonBg.moveTo(-buttonW / 2 + 14, buttonH / 2 - 8);
        buttonBg.lineTo(buttonW / 2 - 14, buttonH / 2 - 8);
        buttonBg.strokePath();
      }
      drawButton(false);
      var button = this.add.container(480, 456).setDepth(6);
      button.add([buttonBg, buttonText]);
      this.add.image(480 - buttonW / 2 - 20, 456, "flame").setDisplaySize(20, 28).setDepth(6);
      this.add.image(480 + buttonW / 2 + 20, 456, "flame").setDisplaySize(20, 28).setDepth(6);

      var buttonHit = this.add.zone(480, 456, buttonW, buttonH).setDepth(7).setInteractive({ useHandCursor: true });
      buttonHit.on("pointerover", function () {
        drawButton(true);
        button.setScale(1.04);
      });
      buttonHit.on("pointerout", function () {
        drawButton(false);
        button.setScale(1);
      });
      buttonHit.on("pointerdown", this.startGame, this);

      this.input.keyboard.on("keydown-ENTER", this.startGame, this);
      this.input.keyboard.on("keydown-SPACE", this.startGame, this);

      this.add.text(480, 514, "Phaser Web Game  •  Dimainkan di browser", {
        fontFamily: "Arial, sans-serif",
        fontSize: "14px",
        color: "#a9c8bb"
      }).setOrigin(0.5).setDepth(5);
    }

    startGame() {
      if (this.started) return;
      this.started = true;
      if (window.GameAudio) {
        window.GameAudio.init();
        window.GameAudio.success();
      }
      this.cameras.main.fadeOut(220, 0, 0, 0);
      this.time.delayedCall(230, function () {
        this.scene.start("GameScene");
      }, null, this);
    }
  }

  window.MenuScene = MenuScene;
})();
