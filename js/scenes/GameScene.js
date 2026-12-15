(function () {
  "use strict";

  var WORLD_W = 1600;
  var WORLD_H = 1000;

  function formatTime(ms) {
    var total = Math.floor(ms / 1000);
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return (minutes < 10 ? "0" : "") + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
  }

  class GameScene extends Phaser.Scene {
    constructor() {
      super("GameScene");
    }

    create() {
      this.stage = 0;
      this.flamesCollected = 0;
      this.hearts = 3;
      this.maxHearts = 3;
      this.energy = 100;
      this.pulseRadius = 128;
      this.pulseCost = 24;
      this.pulseCooldown = 2000;
      this.dashUnlocked = false;
      this.dashCooldown = 1200;
      this.nextDashAt = 0;
      this.dashUntil = 0;
      this.facingX = 0;
      this.facingY = 1;
      this.fragmentsCollected = 0;
      this.shrinesVisited = {};
      this.sidequestActive = false;
      this.sidequestDone = false;
      this.sideMushrooms = 0;
      this.secretEnding = false;
      this.endingChoice = "none";
      this.flags = { bimo: false, sella: false };
      this.finished = false;
      this.invulnerableUntil = 0;
      this.nextPulseAt = 0;
      this.lastShownSecond = -1;
      this.startAt = this.time.now;

      this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
      this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
      this.cameras.main.setBackgroundColor("#1d4632");
      if (window.GameAudio) window.GameAudio.attachScene(this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, function () {
        if (window.GameAudio) window.GameAudio.detachScene();
      });

      this.obstacles = this.physics.add.staticGroup();
      this.drawGround();
      this.createObstacles();
      this.createBrambleGates();
      this.createPlayer();
      this.createGuardian();
      this.createNPCs();
      this.createFlames();
      this.createFragments();
      this.createMushrooms();
      this.createShrines();
      this.createLanternPosts();
      this.createEnemies();
      this.createFireflies();
      this.createHUD();

      this.physics.add.collider(this.player, this.obstacles);
      this.enemies.forEach(function (enemy) {
        this.physics.add.collider(enemy, this.obstacles);
      }, this);

      this.dialogue = new window.DialogueUI(this);
      this.keys = this.input.keyboard.addKeys("W,A,S,D,E,M");
      this.cursors = this.input.keyboard.createCursorKeys();
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

      this.input.keyboard.on("keydown-E", this.onConfirmKey, this);
      this.input.keyboard.on("keydown-ENTER", this.onConfirmKey, this);
      this.input.keyboard.on("keydown-SPACE", this.onPulseKey, this);
      this.input.keyboard.on("keydown-SHIFT", this.onDashKey, this);
      this.input.keyboard.on("keydown-ONE", function (event) { this.onChoiceKey(0, event); }, this);
      this.input.keyboard.on("keydown-TWO", function (event) { this.onChoiceKey(1, event); }, this);
      this.input.keyboard.on("keydown-M", this.toggleMute, this);
      this.input.keyboard.on("keydown-ESC", function () {
        if (!this.dialogue.open) this.scene.start("MenuScene");
      }, this);

      this.refreshObjective();
      this.cameras.main.fadeIn(240, 0, 0, 0);
      this.time.delayedCall(650, function () {
        if (!this.dialogue.open && !this.finished) {
          this.dialogue.show(window.DIALOGUES.prolog, {}, null);
        }
      }, null, this);
    }

    addObstacleZone(x, y, width, height) {
      var zone = this.add.zone(x, y, width, height).setVisible(false);
      this.physics.add.existing(zone, true);
      this.obstacles.add(zone);
      return zone;
    }

    drawGround() {
      this.add.tileSprite(0, 0, WORLD_W, WORLD_H, "grass").setOrigin(0).setDepth(-10);

      var g = this.add.graphics().setDepth(1);

      // Jalan digambar sebagai permukaan utuh: polygon per segmen ditambah
      // lingkaran di setiap titik sambung dan ujung, sehingga tidak ada
      // tumpang tindih alpha yang membuat sambungan terlihat lebih gelap
      // atau ujung terpotong kotak.
      function strokeSurface(points, width, color, alpha) {
        g.fillStyle(color, alpha);
        for (var i = 0; i < points.length - 1; i++) {
          var p1 = points[i];
          var p2 = points[i + 1];
          var dx = p2[0] - p1[0];
          var dy = p2[1] - p1[1];
          var len = Math.sqrt(dx * dx + dy * dy) || 1;
          var nx = (-dy / len) * (width / 2);
          var ny = (dx / len) * (width / 2);
          g.fillPoints([
            { x: p1[0] + nx, y: p1[1] + ny },
            { x: p2[0] + nx, y: p2[1] + ny },
            { x: p2[0] - nx, y: p2[1] - ny },
            { x: p1[0] - nx, y: p1[1] - ny }
          ], true);
        }
        points.forEach(function (point) {
          g.fillCircle(point[0], point[1], width / 2);
        });
      }

      function decoratePath(points, width, seedBase) {
        var counter = seedBase;
        for (var i = 0; i < points.length - 1; i++) {
          var p1 = points[i];
          var p2 = points[i + 1];
          var dx = p2[0] - p1[0];
          var dy = p2[1] - p1[1];
          var len = Math.sqrt(dx * dx + dy * dy) || 1;
          var nx = -dy / len;
          var ny = dx / len;
          var steps = Math.max(1, Math.floor(len / 58));
          for (var s = 1; s <= steps; s++) {
            var t = s / (steps + 1);
            var cx = p1[0] + dx * t;
            var cy = p1[1] + dy * t;
            var side = counter % 2 === 0 ? 1 : -1;
            // Batu pijakan di tengah jalan, bergantian sedikit ke kiri/kanan.
            g.fillStyle(0xb59a72, 0.55);
            g.fillEllipse(cx + nx * side * width * 0.16, cy + ny * side * width * 0.16, 24, 10);
            // Kerikil di tepi untuk memecah garis lurus pinggir jalan.
            g.fillStyle(counter % 3 === 0 ? 0x8d9a94 : 0x7a6248, 0.85);
            g.fillCircle(
              cx + nx * side * (width / 2 + 3),
              cy + ny * side * (width / 2 + 3),
              3 + (counter % 3)
            );
            counter += 1;
          }
        }
      }

      var mainPath = [[245, 765], [560, 670], [850, 560], [1120, 430], [1375, 385]];
      var nwPath = [[560, 670], [475, 470], [400, 250]];
      var pondPath = [[850, 560], [985, 685], [1025, 790]];

      // Tepi luar yang lembut, lalu permukaan utama opak, lalu strip tengah.
      strokeSurface(mainPath, 56, 0x6f5638, 0.4);
      strokeSurface(nwPath, 44, 0x6f5638, 0.4);
      strokeSurface(pondPath, 44, 0x6f5638, 0.4);
      strokeSurface(mainPath, 46, 0x9c7c55, 1);
      strokeSurface(nwPath, 34, 0x9c7c55, 1);
      strokeSurface(pondPath, 34, 0x9c7c55, 1);
      strokeSurface(mainPath, 24, 0xa98a5f, 0.35);
      strokeSurface(nwPath, 18, 0xa98a5f, 0.35);
      strokeSurface(pondPath, 18, 0xa98a5f, 0.35);

      decoratePath(mainPath, 46, 0);
      decoratePath(nwPath, 34, 20);
      decoratePath(pondPath, 34, 40);

      // Kolam di tenggara.
      g.fillStyle(0x2d7f9e, 0.92);
      g.fillEllipse(1120, 735, 300, 112);
      g.fillStyle(0x63b7cf, 0.55);
      g.fillEllipse(1080, 715, 170, 54);
      g.fillStyle(0x3d8b57, 1);
      g.fillEllipse(1135, 725, 42, 14);
      g.fillEllipse(1185, 755, 34, 12);
      g.fillStyle(0xffd6e8, 1);
      g.fillCircle(1138, 722, 5);
      g.fillCircle(1182, 752, 4);

      // Rumah kecil di barat laut.
      g.fillStyle(0x8a5f3c, 1);
      g.fillRoundedRect(120, 145, 180, 105, 8);
      g.fillStyle(0xb5462f, 1);
      g.fillTriangle(105, 155, 315, 155, 210, 82);
      g.fillStyle(0x4a2d1d, 1);
      g.fillRect(193, 199, 34, 51);
      g.fillStyle(0xffd97a, 1);
      g.fillRect(142, 177, 34, 28);
      g.fillRect(246, 177, 34, 28);
      g.lineStyle(3, 0x4a2d1d, 1);
      g.strokeRect(142, 177, 34, 28);
      g.strokeRect(246, 177, 34, 28);

      // Bunga dan rerumputan dekoratif.
      for (var i = 0; i < 90; i++) {
        var x = (i * 173) % WORLD_W;
        var y = (i * 211) % WORLD_H;
        if (i % 4 === 0) {
          g.fillStyle(i % 8 === 0 ? 0xffcf5e : 0xff9ec4, 0.95);
          g.fillCircle(x, y, 3);
        } else {
          g.lineStyle(2, 0x74c47a, 0.7);
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 3, y - 8);
          g.strokePath();
        }
      }
    }

    createObstacles() {
      this.addObstacleZone(800, 14, WORLD_W, 28);
      this.addObstacleZone(800, WORLD_H - 14, WORLD_W, 28);
      this.addObstacleZone(14, 500, 28, WORLD_H);
      this.addObstacleZone(WORLD_W - 14, 500, 28, WORLD_H);

      // Dinding rumah.
      this.addObstacleZone(210, 242, 190, 22);
      this.addObstacleZone(210, 150, 190, 20);
      this.addObstacleZone(122, 190, 20, 105);
      this.addObstacleZone(298, 190, 20, 105);

      // Kolam.
      this.addObstacleZone(1120, 735, 250, 82);

      var trees = [
        [140, 420, 1.0], [520, 170, 1.15], [760, 245, 0.95],
        [985, 175, 1.1], [1240, 620, 1.0], [1450, 725, 1.15],
        [625, 865, 1.0], [300, 925, 1.05], [1470, 150, 0.95],
        [105, 610, 0.9], [1500, 500, 1.0]
      ];
      trees.forEach(function (item) {
        var tree = this.add.image(item[0], item[1], "tree").setScale(item[2]).setDepth(item[1]);
        tree.setOrigin(0.5, 0.82);
        this.addObstacleZone(item[0], item[1] + 30 * item[2], 38 * item[2], 34 * item[2]);
      }, this);

      var rocks = [
        [700, 520, 1.0], [1180, 330, 0.9], [470, 565, 1.1],
        [980, 850, 0.85], [1330, 790, 1.0]
      ];
      rocks.forEach(function (item) {
        var rock = this.add.image(item[0], item[1], "rock").setScale(item[2]).setDepth(item[1] + 2);
        rock.setOrigin(0.5, 0.78);
        this.addObstacleZone(item[0], item[1] + 8, 48 * item[2], 26 * item[2]);
      }, this);
    }

    drawHedge(graphics, x1, y1, x2, y2, gate) {
      var steps = Math.max(4, Math.floor(Phaser.Math.Distance.Between(x1, y1, x2, y2) / 24));
      graphics.lineStyle(gate ? 30 : 26, gate ? 0x5a2d3d : 0x1e4d2e, 1);
      graphics.beginPath();
      graphics.moveTo(x1, y1);
      graphics.lineTo(x2, y2);
      graphics.strokePath();
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = x1 + (x2 - x1) * t;
        var y = y1 + (y2 - y1) * t;
        graphics.fillStyle(gate ? 0x7a3b4a : (i % 2 === 0 ? 0x1e4d2e : 0x2d6b3f), 1);
        graphics.fillCircle(x, y, gate ? 15 : 14);
        if (gate && i % 2 === 0) {
          graphics.fillStyle(0xffcf5e, 1);
          graphics.fillCircle(x + 5, y - 6, 2.4);
        }
      }
    }

    createBrambleGates() {
      this.gates = [];
      var permanent = this.add.graphics().setDepth(620);

      // Gerbang barat laut: pagar penuh dengan celah di sisi timur.
      this.addObstacleZone(325, 250, 42, 220);
      this.addObstacleZone(395, 140, 190, 42);
      this.addObstacleZone(395, 360, 190, 42);
      this.addObstacleZone(470, 185, 46, 80);
      this.addObstacleZone(470, 315, 46, 80);
      this.drawHedge(permanent, 325, 140, 325, 360, false);
      this.drawHedge(permanent, 325, 140, 490, 140, false);
      this.drawHedge(permanent, 325, 360, 490, 360, false);
      this.drawHedge(permanent, 470, 140, 470, 212, false);
      this.drawHedge(permanent, 470, 288, 470, 360, false);
      var gateNWGraphics = this.add.graphics().setDepth(621);
      this.drawHedge(gateNWGraphics, 470, 212, 470, 288, true);
      var gateNWZone = this.addObstacleZone(470, 250, 52, 84);
      this.gates.push({ id: "gateNW", x: 470, y: 250, zone: gateNWZone, graphics: gateNWGraphics, cleared: false });

      // Gerbang Pohon Penjaga: area timur laut dikelilingi pagar dan satu gerbang di sisi barat.
      this.addObstacleZone(1260, 255, 54, 150);
      this.addObstacleZone(1260, 535, 54, 150);
      this.addObstacleZone(1405, 205, 340, 46);
      this.addObstacleZone(1405, 590, 340, 46);
      this.drawHedge(permanent, 1260, 180, 1260, 330, false);
      this.drawHedge(permanent, 1260, 460, 1260, 610, false);
      this.drawHedge(permanent, 1260, 205, 1580, 205, false);
      this.drawHedge(permanent, 1260, 590, 1580, 590, false);
      var gateGuardianGraphics = this.add.graphics().setDepth(621);
      this.drawHedge(gateGuardianGraphics, 1260, 330, 1260, 460, true);
      var gateGuardianZone = this.addObstacleZone(1260, 395, 58, 132);
      this.gates.push({ id: "gateGuardian", x: 1260, y: 395, zone: gateGuardianZone, graphics: gateGuardianGraphics, cleared: false });
    }

    clearGate(gate) {
      if (gate.cleared) return;
      gate.cleared = true;
      if (window.GameAudio) window.GameAudio.gateBurnSfx();
      this.obstacles.remove(gate.zone);
      gate.zone.destroy();
      this.tweens.add({
        targets: gate.graphics,
        alpha: 0,
        scaleX: 1.06,
        scaleY: 0.82,
        duration: 520,
        ease: "Quad.easeOut",
        onComplete: function () { gate.graphics.destroy(); }
      });
      var label = this.add.text(gate.x, gate.y - 52, "Semak duri hangus oleh cahaya!", {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffd98a",
        stroke: "#122019",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(gate.y + 120);
      this.tweens.add({
        targets: label,
        y: label.y - 34,
        alpha: 0,
        duration: 1200,
        onComplete: function () { label.destroy(); }
      });
    }

    createLanternPosts() {
      this.lanternPosts = [];
      var positions = [
        { x: 228, y: 678 },
        { x: 842, y: 298 },
        { x: 968, y: 792 },
        { x: 1450, y: 515 }
      ];
      positions.forEach(function (pos) {
        var g = this.add.graphics().setDepth(pos.y + 1);
        g.fillStyle(0x6b4429, 1);
        g.fillRect(pos.x - 4, pos.y - 24, 8, 42);
        g.fillStyle(0xffd97a, 1);
        g.fillRoundedRect(pos.x - 12, pos.y - 52, 24, 28, 4);
        g.lineStyle(3, 0x6b4a2a, 1);
        g.strokeRoundedRect(pos.x - 12, pos.y - 52, 24, 28, 4);
        g.fillStyle(0x6b4a2a, 1);
        g.fillTriangle(pos.x - 16, pos.y - 52, pos.x + 16, pos.y - 52, pos.x, pos.y - 66);

        var glow = this.add.image(pos.x, pos.y - 38, "glow")
          .setScale(1.05)
          .setAlpha(0.5)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(pos.y + 2);
        this.lanternPosts.push({ x: pos.x, y: pos.y - 20, glow: glow, hintAt: 0 });
        this.addObstacleZone(pos.x, pos.y + 10, 18, 26);
      }, this);
    }

    createShrines() {
      this.shrines = {};
      var data = [
        { id: "shrine1", label: "Prasasti Akar", x: 250, y: 565 },
        { id: "shrine2", label: "Prasasti Kolam", x: 928, y: 702 },
        { id: "shrine3", label: "Prasasti Terakhir", x: 1358, y: 498 }
      ];
      data.forEach(function (item) {
        var rock = this.add.image(item.x, item.y, "rock").setScale(1.15).setDepth(item.y);
        rock.setOrigin(0.5, 0.78);
        var glow = this.add.image(item.x, item.y - 18, "glow")
          .setScale(0.62)
          .setAlpha(0.28)
          .setTint(0x8fd8ff)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(item.y + 2);
        var label = this.add.text(item.x, item.y + 18, item.label, {
          fontFamily: "Arial, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#cfeeff",
          stroke: "#122019",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(item.y + 70);
        var marker = this.add.text(item.x, item.y - 62, "◆", {
          fontFamily: "Arial, sans-serif",
          fontSize: "20px",
          color: "#8fd8ff",
          stroke: "#122019",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(item.y + 72);
        this.shrines[item.id] = { id: item.id, x: item.x, y: item.y, marker: marker, glow: glow };
        this.addObstacleZone(item.x, item.y + 14, 44, 24);
      }, this);
    }

    createFragments() {
      this.fragments = [];
      var data = [
        { name: "Fragmen Akar Pertama", x: 180, y: 505 },
        { name: "Fragmen Daun Utara", x: 620, y: 300 },
        { name: "Fragmen Jalan Tengah", x: 900, y: 468 },
        { name: "Fragmen Angin Timur", x: 1150, y: 178 },
        { name: "Fragmen Kolam Selatan", x: 1450, y: 652 }
      ];
      data.forEach(function (item, index) {
        var glow = this.add.image(item.x, item.y, "glow")
          .setScale(0.55)
          .setAlpha(0.35)
          .setTint(0x8fd8ff)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(item.y - 2);
        var sprite = this.add.sprite(item.x, item.y, "fragment")
          .setDisplaySize(34, 42)
          .setDepth(item.y + 3)
          .setData("phase", index * 1.4);
        this.fragments.push({ name: item.name, x: item.x, y: item.y, sprite: sprite, glow: glow, taken: false });
      }, this);
    }

    createMushrooms() {
      this.mushrooms = [];
      var positions = [
        { x: 725, y: 292 },
        { x: 925, y: 425 },
        { x: 775, y: 565 }
      ];
      positions.forEach(function (pos, index) {
        var glow = this.add.image(pos.x, pos.y - 6, "glow")
          .setScale(0.38)
          .setAlpha(0.32)
          .setTint(0x7dffd4)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(pos.y - 2);
        var sprite = this.add.sprite(pos.x, pos.y, "mushroom")
          .setDisplaySize(36, 40)
          .setDepth(pos.y + 3)
          .setData("phase", index * 2.1);
        this.mushrooms.push({ x: pos.x, y: pos.y, sprite: sprite, glow: glow, taken: false });
      }, this);
    }

    createPlayer() {
      this.player = this.physics.add.sprite(250, 760, "player")
        .setCollideWorldBounds(true)
        .setDepth(760);
      this.player.body.setSize(22, 18);
      this.player.body.setOffset(9, 28);

      this.playerGlow = this.add.image(this.player.x + 14, this.player.y, "glow")
        .setScale(0.62)
        .setAlpha(0.52)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(762);

      this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    }

    createGuardian() {
      var textureKey = this.textures.exists("guardian-tree") ? "guardian-tree" : "tree";
      this.guardian = this.add.image(1390, 390, textureKey).setDepth(390);
      if (textureKey === "guardian-tree") {
        this.guardian.setDisplaySize(325, 360).setOrigin(0.5, 0.78);
      } else {
        this.guardian.setScale(3.25).setOrigin(0.5, 0.8);
      }
      this.addObstacleZone(1390, 372, 78, 105);

      this.guardianGlow = this.add.image(1390, 300, "glow")
        .setScale(2.2)
        .setAlpha(0.3)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(392);
      this.tweens.add({
        targets: this.guardianGlow,
        alpha: 0.16,
        scale: 2.55,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });

      this.guardianLabel = this.add.text(1390, 176, "Pohon Penjaga", {
        fontFamily: "Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffe9b0",
        stroke: "#122019",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(700);
    }

    createNPCs() {
      this.npcs = {};
      var data = [
        { id: "nara", name: "Nara", x: 302, y: 692, key: "npc-nara" },
        { id: "bimo", name: "Bimo", x: 842, y: 348, key: "npc-bimo" },
        { id: "sella", name: "Sella", x: 1008, y: 808, key: "npc-sella" }
      ];

      data.forEach(function (item) {
        var sprite = this.add.sprite(item.x, item.y, item.key).setDepth(item.y);
        sprite.setScale(1.05);
        var label = this.add.text(item.x, item.y + 34, item.name, {
          fontFamily: "Arial, sans-serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#fff3cf",
          stroke: "#122019",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(item.y + 65);
        var marker = this.add.text(item.x, item.y - 58, "!", {
          fontFamily: "Georgia, serif",
          fontSize: "26px",
          fontStyle: "bold",
          color: "#ffd34d",
          stroke: "#122019",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(item.y + 68);

        this.npcs[item.id] = {
          id: item.id,
          name: item.name,
          x: item.x,
          y: item.y,
          sprite: sprite,
          label: label,
          marker: marker
        };
        this.addObstacleZone(item.x, item.y + 14, 30, 26);
      }, this);
    }

    createFlames() {
      this.flames = [];
      var positions = [
        { x: 400, y: 242 },
        { x: 1242, y: 818 },
        { x: 1312, y: 438 }
      ];
      positions.forEach(function (pos, index) {
        var glow = this.add.image(pos.x, pos.y, "glow")
          .setScale(0.9)
          .setAlpha(0.55)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(pos.y - 2);
        var sprite = this.add.sprite(pos.x, pos.y, "flame")
          .setDepth(pos.y + 3)
          .setData("baseY", pos.y)
          .setData("phase", index * 1.7);
        this.flames.push({ sprite: sprite, glow: glow, x: pos.x, y: pos.y, taken: false });
      }, this);
    }

    createEnemies() {
      this.enemies = [];
      this.createEnemy(650, 470, 0xffffff, "x", 530, 800, 58, 102);
      this.createEnemy(950, 620, 0xc39bff, "y", 500, 710, 62, 114);
      this.createEnemy(1245, 455, 0x9be37d, "x", 1150, 1385, 72, 122);
      var charger = this.createEnemy(1160, 610, 0xff9a3d, "x", 990, 1190, 48, 0, "charger");
      charger.setScale(1.18);
    }

    createEnemy(x, y, tint, axis, min, max, speed, chaseSpeed, kind) {
      var enemy = this.physics.add.sprite(x, y, "slime")
        .setCollideWorldBounds(true)
        .setDepth(y);
      enemy.body.setSize(30, 18);
      enemy.body.setOffset(7, 13);
      if (tint !== 0xffffff) enemy.setTint(tint);
      enemy.setData("ai", {
        axis: axis,
        min: min,
        max: max,
        dir: 1,
        speed: speed,
        chaseSpeed: chaseSpeed,
        tint: tint,
        kind: kind || "patrol",
        mode: "patrol",
        modeUntil: 0,
        chargeAngle: 0,
        stunnedUntil: 0
      });
      this.enemies.push(enemy);
      return enemy;
    }

    createFireflies() {
      for (var i = 0; i < 24; i++) {
        var x = 80 + Math.random() * (WORLD_W - 160);
        var y = 80 + Math.random() * (WORLD_H - 160);
        var dot = this.add.image(x, y, "glow")
          .setScale(0.13 + Math.random() * 0.12)
          .setAlpha(0.3 + Math.random() * 0.35)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setDepth(y - 20);
        this.tweens.add({
          targets: dot,
          x: x + (Math.random() * 70 - 35),
          y: y + (Math.random() * 46 - 23),
          alpha: 0.08,
          duration: 1800 + Math.random() * 1600,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }
    }

    createHUD() {
      var hud = this.add.container(0, 0).setScrollFactor(0).setDepth(1500);
      this.hud = hud;

      var g = this.add.graphics();
      g.fillStyle(0x061e20, 0.78);
      g.fillRoundedRect(12, 10, 936, 52, 10);
      g.lineStyle(1, 0xd9a94f, 0.18);
      [512, 688, 848].forEach(function (dividerX) {
        g.beginPath();
        g.moveTo(dividerX, 18);
        g.lineTo(dividerX, 54);
        g.strokePath();
      });
      g.lineStyle(1, 0xd9a94f, 0.45);
      g.strokeRoundedRect(12, 10, 936, 52, 10);
      hud.add(g);

      var objectiveIcon = this.add.image(32, 38, "flame").setDisplaySize(18, 26);
      hud.add(objectiveIcon);

      this.objectiveText = this.add.text(52, 15, "", {
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        color: "#f4ead2",
        wordWrap: { width: 440 },
        lineSpacing: 3
      });
      hud.add(this.objectiveText);

      this.sideText = this.add.text(52, 38, "", {
        fontFamily: "Arial, sans-serif",
        fontSize: "12px",
        color: "#86b3a1"
      });
      hud.add(this.sideText);

      var flameIcon = this.add.image(540, 36, "flame").setDisplaySize(17, 24);
      hud.add(flameIcon);
      this.flameText = this.add.text(560, 25, "Api Roh  0/3", {
        fontFamily: "Arial, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#bdeedd"
      });
      hud.add(this.flameText);

      this.heartImages = [];
      for (var i = 0; i < 4; i++) {
        var heart = this.add.image(722 + i * 33, 35, "heart").setDisplaySize(25, 22);
        this.heartImages.push(heart);
        hud.add(heart);
      }
      this.refreshHearts();

      this.timeText = this.add.text(898, 25, "00:00", {
        fontFamily: "Arial, sans-serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f4ead2"
      }).setOrigin(0.5, 0);
      hud.add(this.timeText);

      var energyPill = this.add.graphics();
      energyPill.fillStyle(0x061e20, 0.78);
      energyPill.lineStyle(1, 0xd9a94f, 0.35);
      energyPill.fillRoundedRect(44, 64, 228, 24, 8);
      energyPill.strokeRoundedRect(44, 64, 228, 24, 8);
      hud.add(energyPill);

      var energyLabel = this.add.text(56, 76, "Energi", {
        fontFamily: "Arial, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffe9b0"
      }).setOrigin(0, 0.5);
      hud.add(energyLabel);

      var energyTrack = this.add.graphics();
      energyTrack.fillStyle(0x0a1f22, 0.95);
      energyTrack.lineStyle(1, 0xd9a94f, 0.5);
      energyTrack.fillRoundedRect(112, 70, 100, 12, 6);
      energyTrack.strokeRoundedRect(112, 70, 100, 12, 6);
      hud.add(energyTrack);

      this.energyFillG = this.add.graphics();
      hud.add(this.energyFillG);
      this.drawEnergyBar();

      this.energyText = this.add.text(243, 76, "100%", {
        fontFamily: "Arial, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#cfe3d4"
      }).setOrigin(0.5);
      hud.add(this.energyText);

      // Kontrol tersier dibuat teks kecil tanpa panel agar area atas ringan.
      this.muteText = this.add.text(946, 74, (window.GameAudio && window.GameAudio.muted ? "Suara: Mati (M)" : "Suara: Nyala (M)"), {
        fontFamily: "Arial, sans-serif",
        fontSize: "12px",
        color: "#cfe3d4",
        stroke: "#061e20",
        strokeThickness: 3
      }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(1502);
      var muteHit = this.add.zone(891, 74, 110, 22).setScrollFactor(0).setDepth(1503).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", this.toggleMute, this);

      this.menuText = this.add.text(946, 94, "Menu (Esc)", {
        fontFamily: "Arial, sans-serif",
        fontSize: "12px",
        color: "#cfe3d4",
        stroke: "#061e20",
        strokeThickness: 3
      }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(1502);
      var menuHit = this.add.zone(906, 94, 80, 22).setScrollFactor(0).setDepth(1503).setInteractive({ useHandCursor: true });
      menuHit.on("pointerdown", function () {
        if (!this.dialogue.open) this.scene.start("MenuScene");
      }, this);

      this.pulseText = this.add.text(16, 524, "Space: Cahaya lentera siap", {
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        color: "#ffe9b0",
        backgroundColor: "rgba(6,30,32,0.55)",
        padding: { x: 9, y: 6 }
      }).setOrigin(0, 1).setScrollFactor(0).setDepth(1600);

      this.dashText = this.add.text(16, 488, "Shift: Dash siap", {
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        color: "#bdeedd",
        backgroundColor: "rgba(6,30,32,0.55)",
        padding: { x: 9, y: 6 }
      }).setOrigin(0, 1).setScrollFactor(0).setDepth(1599).setVisible(false);

      this.promptText = this.add.text(480, 526, "", {
        fontFamily: "Arial, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#fff3cf",
        backgroundColor: "rgba(6,30,32,0.72)",
        padding: { x: 13, y: 8 }
      }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(1601).setVisible(false);
    }

    onConfirmKey(event) {
      if (event && event.repeat) return;
      if (this.finished) return;
      if (this.dialogue && this.dialogue.open) {
        this.dialogue.advance();
      } else {
        this.tryInteract(this.getNearestInteractable());
      }
    }

    onPulseKey(event) {
      if (event && event.repeat) return;
      if (!this.dialogue || !this.dialogue.open) this.lanternPulse(this.time.now);
    }

    onChoiceKey(index, event) {
      if (event && event.repeat) return;
      if (this.dialogue && this.dialogue.open) this.dialogue.choose(index);
    }

    refreshHearts() {
      if (!this.heartImages) return;
      var centerX = 768;
      var firstCenter = centerX - ((this.maxHearts - 1) * 33) / 2;
      this.heartImages.forEach(function (heart, index) {
        heart.setX(firstCenter + index * 33);
        heart.setVisible(index < this.maxHearts);
        heart.setAlpha(index < this.hearts ? 1 : 0.18);
      }, this);
    }

    shrineCount() {
      var count = 0;
      Object.keys(this.shrinesVisited || {}).forEach(function (key) {
        if (this.shrinesVisited[key]) count += 1;
      }, this);
      return count;
    }

    refreshSideText() {
      if (this.shrines) {
        Object.keys(this.shrines).forEach(function (id) {
          this.shrines[id].marker.setVisible(!this.shrinesVisited[id]);
        }, this);
      }
      if (!this.sideText) return;
      var mushroomText = this.sidequestDone
        ? "Jamur Bimo selesai"
        : "Jamur " + this.sideMushrooms + "/3" + (this.sidequestActive ? "" : " (tanya Bimo)");
      this.sideText.setText(mushroomText + "  •  Fragmen " + this.fragmentsCollected + "/5  •  Prasasti " + this.shrineCount() + "/3");
    }

    onDashKey(event) {
      if (event && event.repeat) return;
      if (!this.dashUnlocked || this.finished) return;
      if (this.dialogue && this.dialogue.open) return;
      var now = this.time.now;
      if (now < this.nextDashAt) return;
      this.nextDashAt = now + this.dashCooldown;
      this.dashUntil = now + 190;
      this.player.setVelocity(this.facingX * 470, this.facingY * 470);
      if (window.GameAudio) window.GameAudio.dashSfx();
    }

    toggleMute() {
      if (!window.GameAudio) return;
      window.GameAudio.init();
      var muted = window.GameAudio.setMuted(!window.GameAudio.muted);
      if (this.muteText) this.muteText.setText(muted ? "Suara: Mati (M)" : "Suara: Nyala (M)");
    }

    refreshObjective() {
      var text = "";
      if (this.stage === 0) text = "Tujuan: Bicara dengan Nara di dekat lentera.";
      else if (this.stage === 1) text = "Tujuan: Kumpulkan Api Roh (" + this.flamesCollected + "/3).";
      else if (this.stage === 2) text = "Tujuan: Kembali kepada Nara.";
      else if (this.stage === 3) text = "Tujuan: Berdirilah di depan Pohon Penjaga, lalu tekan E.";
      if (this.objectiveText) this.objectiveText.setText(text);
      if (this.flameText) this.flameText.setText("Api Roh  " + this.flamesCollected + "/3");
      this.refreshSideText();
      this.refreshMarkers();
    }

    refreshMarkers() {
      if (!this.npcs) return;
      var nara = this.npcs.nara;
      if (nara) {
        nara.marker.setText(this.stage === 1 ? "?" : "!");
        nara.marker.setColor(this.stage === 1 ? "#ffffff" : "#ffd34d");
      }
      if (this.npcs.bimo) this.npcs.bimo.marker.setVisible(!this.flags.bimo);
      if (this.npcs.sella) this.npcs.sella.marker.setVisible(!this.flags.sella);
    }

    getNearestInteractable() {
      var candidates = [];
      Object.keys(this.npcs).forEach(function (id) {
        var npc = this.npcs[id];
        var distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
        if (distance < 84) {
          candidates.push({
            type: "npc",
            id: id,
            name: npc.name,
            x: npc.x,
            y: npc.y,
            distance: distance,
            prompt: "[E] Bicara dengan " + npc.name
          });
        }
      }, this);

      if (this.shrines) {
        Object.keys(this.shrines).forEach(function (id) {
          var shrine = this.shrines[id];
          var distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, shrine.x, shrine.y);
          if (distance < 84) {
            candidates.push({
              type: "shrine",
              id: id,
              name: shrine.label || id,
              x: shrine.x,
              y: shrine.y,
              distance: distance,
              prompt: this.shrinesVisited[id] ? "[E] Baca kembali prasasti" : "[E] Sentuh Prasasti Ingatan"
            });
          }
        }, this);
      }

      var guardianDistance = Phaser.Math.Distance.Between(this.player.x, this.player.y, 1390, 390);
      if (guardianDistance < 125) {
        candidates.push({
          type: "guardian",
          id: "guardian",
          name: "Pohon Penjaga",
          x: 1390,
          y: 390,
          distance: guardianDistance,
          prompt: this.stage === 3 ? "[E] Sentuh Pohon Penjaga" : "[E] Periksa Pohon Penjaga"
        });
      }

      candidates.sort(function (a, b) { return a.distance - b.distance; });
      return candidates.length ? candidates[0] : null;
    }

    tryInteract(target) {
      if (!target || this.dialogue.open || this.finished) return;
      var nodeKey = null;
      var replacements = {
        flames: this.flamesCollected,
        mushrooms: this.sideMushrooms,
        fragments: this.fragmentsCollected,
        shrines: this.shrineCount()
      };

      if (target.type === "guardian") {
        if (this.stage === 3) {
          this.secretEnding = this.endingChoice === "share" && this.fragmentsCollected >= 5 && this.sidequestDone;
          replacements.secretLine = this.secretEnding
            ? " Lima fragmen ingatan menyatu, dan jamur Bimo masih hangat di keranjangnya — kabut tidak punya nama untuk cahaya seperti ini."
            : "";
          replacements.endingLine = this.endingChoice === "keep"
            ? "Kamu memilih menyimpan cahaya itu untuk dirimu sendiri."
            : "Kamu membuka lentera untuk semua makhluk hutan.";
          nodeKey = "guardianReady";
        } else {
          nodeKey = "guardianLocked";
        }
      } else if (target.type === "shrine") {
        nodeKey = this.shrinesVisited[target.id] ? "shrineRepeat" : target.id;
      } else if (target.id === "nara") {
        if (this.stage === 0) nodeKey = "naraIntro";
        else if (this.stage === 1) nodeKey = "naraMid";
        else if (this.stage === 2) nodeKey = "naraFinal";
        else nodeKey = this.endingChoice === "keep" ? "naraAfterKeep" : "naraAfterShare";
      } else if (target.id === "bimo") {
        if (this.sidequestDone) nodeKey = "bimoSideDone";
        else if (this.sidequestActive && this.sideMushrooms >= 3) nodeKey = "bimoReward";
        else if (this.sidequestActive) nodeKey = "bimoSideActive";
        else nodeKey = this.flags.bimo ? "bimoRepeat" : "bimoFirst";
      } else if (target.id === "sella") {
        if (this.shrineCount() >= 3) nodeKey = "sellaAfterShrines";
        else nodeKey = this.flags.sella ? "sellaRepeat" : "sellaFirst";
      }

      if (!nodeKey) return;
      var self = this;
      this.dialogue.show(window.DIALOGUES[nodeKey], replacements, function (effect) {
        self.handleDialogueEffect(nodeKey, effect);
      });
    }

    showFloatingText(x, y, text, color) {
      var label = this.add.text(x, y, text, {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: color || "#bdeedd",
        stroke: "#122019",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(y + 100);
      this.tweens.add({
        targets: label,
        y: label.y - 38,
        alpha: 0,
        duration: 1100,
        onComplete: function () { label.destroy(); }
      });
      return label;
    }

    handleDialogueEffect(nodeKey, effect) {
      if (effect === "startQuest" && this.stage === 0) {
        this.stage = 1;
      } else if (effect === "shareLight") {
        this.endingChoice = "share";
        this.stage = 3;
      } else if (effect === "keepLight") {
        this.endingChoice = "keep";
        this.stage = 3;
      } else if (effect === "startSidequest") {
        this.flags.bimo = true;
        this.sidequestActive = true;
      } else if (effect === "completeSidequest") {
        this.sidequestDone = true;
        this.sidequestActive = false;
        this.maxHearts += 1;
        this.hearts = this.maxHearts;
        this.refreshHearts();
        this.showFloatingText(this.player.x, this.player.y - 52, "+1 Hati Maksimum!", "#ff9aa5");
      } else if (effect === "upgradePulse") {
        this.pulseRadius = 178;
        this.pulseCost = 17;
        this.pulseCooldown = 1400;
        this.showFloatingText(this.player.x, this.player.y - 52, "Berkah: Cahaya Hangat", "#ffd98a");
      } else if (effect === "upgradeDash") {
        this.dashUnlocked = true;
        if (this.dashText) this.dashText.setVisible(true);
        this.showFloatingText(this.player.x, this.player.y - 52, "Berkah: Dash (Shift)!", "#bdeedd");
      } else if (effect === "upgradeHeart") {
        this.hearts = this.maxHearts;
        this.refreshHearts();
        this.showFloatingText(this.player.x, this.player.y - 52, "Berkah: HP Pulih Penuh", "#ff9aa5");
      } else if (effect === "visitShrine1" || effect === "visitShrine2" || effect === "visitShrine3") {
        this.shrinesVisited[nodeKey] = true;
        if (window.GameAudio) window.GameAudio.shrineSfx();
        if (this.shrineCount() >= 3) {
          this.showFloatingText(this.player.x, this.player.y - 52, "Semua ingatan hutan terbangun", "#8fd8ff");
        }
      } else if (effect === "metBimo") {
        this.flags.bimo = true;
      } else if (effect === "metSella") {
        this.flags.sella = true;
      }

      this.refreshObjective();

      if (nodeKey === "guardianReady") {
        this.finishGame(true);
        return;
      }

      if (effect === "shareLight" || effect === "keepLight") {
        var self = this;
        this.dialogue.show(window.DIALOGUES.upgradeChoice, { flames: this.flamesCollected }, function (upgradeEffect) {
          self.handleDialogueEffect("upgradeChoice", upgradeEffect);
        });
      }
    }

    lanternPulse(now) {
      if (now < this.nextPulseAt || this.finished || this.dialogue.open) return;
      if (this.energy < this.pulseCost) {
        if (window.GameAudio) window.GameAudio.deniedSfx();
        this.showFloatingText(this.player.x, this.player.y - 50, "Energi lentera rendah!", "#ff9aa5");
        return;
      }
      this.energy = Math.max(0, this.energy - this.pulseCost);
      this.nextPulseAt = now + this.pulseCooldown;
      if (window.GameAudio) window.GameAudio.pulse();

      var ring = this.add.image(this.player.x, this.player.y, "glow")
        .setScale(0.35)
        .setAlpha(0.9)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(this.player.y + 20);
      this.tweens.add({
        targets: ring,
        scale: this.pulseRadius / 58,
        alpha: 0,
        duration: 460,
        ease: "Quad.easeOut",
        onComplete: function () { ring.destroy(); }
      });

      this.gates.forEach(function (gate) {
        if (!gate.cleared && Phaser.Math.Distance.Between(this.player.x, this.player.y, gate.x, gate.y) < 158) {
          this.clearGate(gate);
        }
      }, this);

      this.enemies.forEach(function (enemy) {
        var distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, enemy.x, enemy.y);
        if (distance > this.pulseRadius) return;
        var angle = Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x);
        enemy.setVelocity(Math.cos(angle) * 310, Math.sin(angle) * 310);
        var ai = enemy.getData("ai");
        ai.stunnedUntil = now + 950;
        ai.mode = "patrol";
        ai.modeUntil = 0;
        enemy.setTintFill(0xffffff);
        this.time.delayedCall(180, function () {
          if (ai.tint !== 0xffffff) enemy.setTint(ai.tint);
          else enemy.clearTint();
        });
      }, this);
    }

    damagePlayer(enemy) {
      var now = this.time.now;
      if (now < this.invulnerableUntil || this.finished) return;
      this.hearts -= 1;
      this.invulnerableUntil = now + 1250;
      if (window.GameAudio) window.GameAudio.hurt();

      var angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
      this.player.setVelocity(Math.cos(angle) * 300, Math.sin(angle) * 300);
      this.player.setTintFill(0xff6b6b);
      this.time.delayedCall(150, function () {
        this.player.clearTint();
      }, null, this);

      this.refreshHearts();

      var floating = this.add.text(this.player.x, this.player.y - 48, "-1 HP", {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ff9aa5",
        stroke: "#122019",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(this.player.y + 80);
      this.tweens.add({
        targets: floating,
        y: floating.y - 36,
        alpha: 0,
        duration: 750,
        onComplete: function () { floating.destroy(); }
      });

      if (this.hearts <= 0) {
        this.finishGame(false);
      }
    }

    finishGame(win) {
      if (this.finished) return;
      this.finished = true;
      if (this.dialogue.open) this.dialogue.open = false;
      if (win && window.GameAudio) window.GameAudio.success();
      this.cameras.main.flash(win ? 260 : 180, win ? 255 : 120, win ? 190 : 40, 60);
      var elapsed = this.time.now - this.startAt;
      this.time.delayedCall(win ? 450 : 650, function () {
        this.scene.start("EndScene", {
          win: win,
          elapsedMs: elapsed,
          flames: this.flamesCollected,
          hearts: Math.max(0, this.hearts),
          choice: this.secretEnding ? "secret" : this.endingChoice
        });
      }, null, this);
    }

    update(time, delta) {
      if (!this.player) return;

      if (this.dialogue && this.dialogue.open) {
        this.player.setVelocity(0, 0);
        this.playerGlow.setPosition(this.player.x + 14, this.player.y + 2);
        if (this.promptText) this.promptText.setVisible(false);
        if (this.pulseText) this.pulseText.setAlpha(0.12);
        if (this.dashText) this.dashText.setAlpha(0.12);
        return;
      }

      var vx = 0;
      var vy = 0;
      if (this.keys.A.isDown || this.cursors.left.isDown) vx -= 1;
      if (this.keys.D.isDown || this.cursors.right.isDown) vx += 1;
      if (this.keys.W.isDown || this.cursors.up.isDown) vy -= 1;
      if (this.keys.S.isDown || this.cursors.down.isDown) vy += 1;

      if (time < this.dashUntil) {
        this.player.setVelocity(this.facingX * 470, this.facingY * 470);
        this.player.setScale(1.06, 0.94);
      } else if (vx !== 0 || vy !== 0) {
        var len = Math.sqrt(vx * vx + vy * vy);
        this.facingX = vx / len;
        this.facingY = vy / len;
        vx = this.facingX * 218;
        vy = this.facingY * 218;
        this.player.setVelocity(vx, vy);
        if (vx < 0) this.player.setFlipX(true);
        if (vx > 0) this.player.setFlipX(false);
        this.player.setScale(1, 1 + Math.sin(time * 0.018) * 0.035);
      } else {
        this.player.setVelocity(0, 0);
        this.player.setScale(1, 1);
      }

      this.player.setDepth(this.player.y);
      this.playerGlow.setPosition(this.player.x + (this.player.flipX ? -14 : 14), this.player.y + 2);
      this.playerGlow.setDepth(this.player.y + 2);
      this.playerGlow.setScale(0.38 + (this.energy / 100) * 0.34 + (this.pulseRadius > 140 ? 0.08 : 0));
      this.playerGlow.setAlpha(this.invulnerableUntil > time && Math.floor(time / 110) % 2 === 0 ? 0.22 : 0.52);
      this.player.setAlpha(this.invulnerableUntil > time && Math.floor(time / 110) % 2 === 0 ? 0.45 : 1);

      var nearest = this.finished ? null : this.getNearestInteractable();
      if (nearest) {
        this.promptText.setText(nearest.prompt).setVisible(true);
      } else {
        this.promptText.setVisible(false);
      }
      // E/Enter dan Space ditangani langsung oleh event keydown di create() agar ketukan cepat tidak terlewat.
      if (this.pulseText) {
        this.pulseText.setAlpha(1);
        var remaining = Math.max(0, Math.ceil((this.nextPulseAt - time) / 1000));
        if (this.energy < this.pulseCost) {
          this.pulseText.setText("Energi rendah — cari titik lentera");
        } else {
          this.pulseText.setText(remaining > 0 ? "Cahaya lentera: " + remaining + "d" : "Space: Cahaya lentera siap");
        }
      }
      if (this.dashText && this.dashUnlocked) {
        this.dashText.setAlpha(1);
        var dashRemaining = Math.max(0, Math.ceil((this.nextDashAt - time) / 1000));
        this.dashText.setText(dashRemaining > 0 ? "Dash: " + dashRemaining + "d" : "Shift: Dash siap");
      }

      this.updateEnemies(time);
      this.updateFlames(time);
      this.updatePickups(time, delta || 16);

      var elapsed = time - this.startAt;
      var second = Math.floor(elapsed / 1000);
      if (second !== this.lastShownSecond) {
        this.lastShownSecond = second;
        this.timeText.setText(formatTime(elapsed));
      }
    }

    updateCharger(enemy, ai, time, distance) {
      if (ai.mode === "patrol") {
        if (enemy.x <= ai.min) ai.dir = 1;
        if (enemy.x >= ai.max) ai.dir = -1;
        enemy.setVelocity(ai.dir * ai.speed, 0);
        enemy.setFlipX(ai.dir < 0);
        if (distance < 275 && distance > 58 && !this.finished) {
          ai.mode = "aim";
          ai.modeUntil = time + 650;
          ai.chargeAngle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
          enemy.setVelocity(0, 0);
          enemy.setTintFill(0xffe08a);
        }
      } else if (ai.mode === "aim") {
        ai.chargeAngle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
        enemy.setVelocity(0, 0);
        enemy.setFlipX(this.player.x < enemy.x);
        if (time >= ai.modeUntil) {
          ai.mode = "charge";
          ai.modeUntil = time + 560;
          enemy.clearTint();
          if (ai.tint !== 0xffffff) enemy.setTint(ai.tint);
          enemy.setVelocity(Math.cos(ai.chargeAngle) * 358, Math.sin(ai.chargeAngle) * 358);
        }
      } else if (ai.mode === "charge") {
        enemy.setVelocity(Math.cos(ai.chargeAngle) * 358, Math.sin(ai.chargeAngle) * 358);
        if (time >= ai.modeUntil) {
          ai.mode = "recover";
          ai.modeUntil = time + 850;
          enemy.setVelocity(0, 0);
        }
      } else if (ai.mode === "recover") {
        enemy.setVelocity(0, 0);
        if (time >= ai.modeUntil) ai.mode = "patrol";
      }
    }

    updateEnemies(time) {
      this.enemies.forEach(function (enemy) {
        var ai = enemy.getData("ai");
        var distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y);

        if (time < ai.stunnedUntil) {
          ai.mode = "patrol";
          enemy.setVelocity(enemy.body.velocity.x * 0.86, enemy.body.velocity.y * 0.86);
        } else if (ai.kind === "charger") {
          this.updateCharger(enemy, ai, time, distance);
        } else if (distance < 158 && !this.finished) {
          var angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);
          enemy.setVelocity(Math.cos(angle) * ai.chaseSpeed, Math.sin(angle) * ai.chaseSpeed);
          enemy.setFlipX(this.player.x < enemy.x);
        } else if (ai.axis === "x") {
          if (enemy.x <= ai.min) ai.dir = 1;
          if (enemy.x >= ai.max) ai.dir = -1;
          enemy.setVelocity(ai.dir * ai.speed, 0);
          enemy.setFlipX(ai.dir < 0);
        } else {
          if (enemy.y <= ai.min) ai.dir = 1;
          if (enemy.y >= ai.max) ai.dir = -1;
          enemy.setVelocity(0, ai.dir * ai.speed);
        }

        enemy.setDepth(enemy.y + 4);
        if (distance < 38) this.damagePlayer(enemy);
      }, this);
    }

    collectFragment(fragment) {
      fragment.taken = true;
      this.fragmentsCollected += 1;
      if (window.GameAudio) window.GameAudio.pickup();
      this.tweens.add({
        targets: [fragment.sprite, fragment.glow],
        alpha: 0,
        scale: 0.2,
        y: "-=22",
        duration: 400,
        onComplete: function () {
          fragment.sprite.destroy();
          fragment.glow.destroy();
        }
      });
      this.showFloatingText(fragment.x, fragment.y - 36, fragment.name + " (" + this.fragmentsCollected + "/5)", "#8fd8ff");
      this.refreshSideText();
      if (this.fragmentsCollected >= 5) {
        var self = this;
        this.time.delayedCall(950, function () {
          self.showFloatingText(self.player.x, self.player.y - 56, "Semua fragmen ingatan terkumpul!", "#8fd8ff");
        });
      }
    }

    collectMushroom(mushroom) {
      mushroom.taken = true;
      this.sideMushrooms += 1;
      if (window.GameAudio) window.GameAudio.pickup();
      this.tweens.add({
        targets: [mushroom.sprite, mushroom.glow],
        alpha: 0,
        scale: 0.2,
        y: "-=18",
        duration: 380,
        onComplete: function () {
          mushroom.sprite.destroy();
          mushroom.glow.destroy();
        }
      });
      this.showFloatingText(mushroom.x, mushroom.y - 34, "Jamur bercahaya " + this.sideMushrooms + "/3", "#7dffd4");
      this.refreshSideText();
      if (this.sideMushrooms >= 3) {
        var self = this;
        this.time.delayedCall(850, function () {
          self.showFloatingText(self.player.x, self.player.y - 54, "Kembalilah kepada Bimo", "#7dffd4");
        });
      }
    }

    drawEnergyBar() {
      if (!this.energyFillG) return;
      var ratio = Math.max(0, Math.min(1, this.energy / 100));
      var w = 96 * ratio;
      this.energyFillG.clear();
      if (w <= 0) return;
      this.energyFillG.fillStyle(this.energy < 25 ? 0xe84b5f : 0xffc95e, 1);
      this.energyFillG.fillRoundedRect(114, 72, w, 8, Math.min(4, w / 2));
    }

    updatePickups(time, delta) {
      var nearPost = false;
      this.lanternPosts.forEach(function (post) {
        var distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, post.x, post.y);
        var near = distance < 70;
        post.glow.setScale(1 + Math.sin(time * 0.004 + post.x) * 0.08);
        post.glow.setAlpha(near ? 0.78 : 0.42);
        if (near) {
          nearPost = true;
          if (this.energy < 100) {
            this.energy = Math.min(100, this.energy + delta * 0.055);
            if (this.energy >= 100 && time > post.hintAt) {
              post.hintAt = time + 4500;
              this.showFloatingText(post.x, post.y - 58, "Energi lentera penuh", "#ffd98a");
              if (window.GameAudio) window.GameAudio.pickup();
            }
          } else if (time > post.hintAt) {
            post.hintAt = time + 4500;
            this.showFloatingText(post.x, post.y - 58, "Energi lentera penuh", "#ffd98a");
          }
        }
      }, this);

      if (!nearPost && !this.finished) {
        this.energy = Math.max(0, this.energy - delta * 0.00045);
      }
      this.drawEnergyBar();
      var energyPercent = Math.round(this.energy);
      if (energyPercent !== this.lastEnergyPercent) {
        this.lastEnergyPercent = energyPercent;
        if (this.energyText) {
          this.energyText.setText(energyPercent + "%");
          this.energyText.setColor(energyPercent < 25 ? "#ff9aa5" : "#cfe3d4");
        }
      }

      this.fragments.forEach(function (fragment) {
        if (fragment.taken) return;
        var bob = Math.sin(time * 0.003 + fragment.sprite.getData("phase")) * 5;
        fragment.sprite.setY(fragment.y + bob);
        fragment.sprite.setDepth(fragment.y + bob + 3);
        fragment.glow.setPosition(fragment.x, fragment.y + bob);
        if (!this.finished && Phaser.Math.Distance.Between(this.player.x, this.player.y, fragment.x, fragment.y) < 36) {
          this.collectFragment(fragment);
        }
      }, this);

      this.mushrooms.forEach(function (mushroom) {
        if (mushroom.taken) return;
        var bob = Math.sin(time * 0.0025 + mushroom.sprite.getData("phase")) * 3;
        mushroom.sprite.setY(mushroom.y + bob);
        mushroom.sprite.setDepth(mushroom.y + bob + 3);
        mushroom.glow.setPosition(mushroom.x, mushroom.y - 6 + bob);
        if (this.sidequestActive && !this.sidequestDone && !this.finished &&
            Phaser.Math.Distance.Between(this.player.x, this.player.y, mushroom.x, mushroom.y) < 36) {
          this.collectMushroom(mushroom);
        }
      }, this);
    }

    updateFlames(time) {
      this.flames.forEach(function (flame) {
        if (flame.taken) return;
        var bob = Math.sin(time * 0.003 + flame.sprite.getData("phase")) * 6;
        flame.sprite.setY(flame.y + bob);
        flame.sprite.setDepth(flame.y + bob + 3);
        flame.glow.setPosition(flame.x, flame.y + bob);
        flame.glow.setScale(0.85 + Math.sin(time * 0.004 + flame.sprite.getData("phase")) * 0.1);

        if (this.stage === 1 && !this.finished &&
            Phaser.Math.Distance.Between(this.player.x, this.player.y, flame.x, flame.y) < 38) {
          this.collectFlame(flame);
        }
      }, this);
    }

    collectFlame(flame) {
      flame.taken = true;
      this.flamesCollected += 1;
      if (window.GameAudio) window.GameAudio.pickup();

      this.tweens.add({
        targets: [flame.sprite, flame.glow],
        alpha: 0,
        scale: 0.2,
        y: "-=24",
        duration: 420,
        ease: "Quad.easeOut",
        onComplete: function () {
          flame.sprite.destroy();
          flame.glow.destroy();
        }
      });

      var label = this.add.text(flame.x, flame.y - 34, "+1 Api Roh (" + this.flamesCollected + "/3)", {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#bdeedd",
        stroke: "#122019",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(flame.y + 80);
      this.tweens.add({
        targets: label,
        y: label.y - 38,
        alpha: 0,
        duration: 950,
        onComplete: function () { label.destroy(); }
      });

      if (this.flamesCollected >= 3) {
        this.stage = 2;
        if (window.GameAudio) window.GameAudio.success();
      }
      this.refreshObjective();
    }
  }

  window.GameScene = GameScene;
})();
