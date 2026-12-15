(function () {
  "use strict";

  function replaceTokens(text, replacements) {
    var result = String(text || "");
    if (!replacements) return result;
    Object.keys(replacements).forEach(function (key) {
      result = result.split("{" + key + "}").join(String(replacements[key]));
    });
    return result;
  }

  function DialogueUI(scene) {
    this.scene = scene;
    this.open = false;
    this.node = null;
    this.lines = [];
    this.responseLines = [];
    this.lineIndex = 0;
    this.phase = "lines";
    this.onDone = null;
    this.openedAt = 0;

    this.container = scene.add.container(0, 0).setDepth(3000).setScrollFactor(0).setVisible(false);

    var panel = scene.add.graphics();
    panel.fillStyle(0x071d20, 0.94);
    panel.lineStyle(3, 0xd9a94f, 0.95);
    panel.fillRoundedRect(36, 318, 888, 214, 18);
    panel.strokeRoundedRect(36, 318, 888, 214, 18);
    panel.fillStyle(0xffffff, 0.06);
    panel.fillRoundedRect(48, 330, 864, 36, 12);

    this.panelBounds = { x: 36, y: 318, width: 888, height: 214 };
    this.lastActionAt = 0;

    this.portraitBg = scene.add.rectangle(104, 425, 96, 112, 0x1d4e46, 1).setStrokeStyle(2, 0xd9a94f, 0.9);
    this.portrait = scene.add.image(104, 425, "pixel").setDisplaySize(92, 108);
    this.initialText = scene.add.text(104, 425, "?", {
      fontFamily: "Georgia, serif",
      fontSize: "44px",
      color: "#ffe9b0"
    }).setOrigin(0.5);

    this.nameText = scene.add.text(172, 340, "", {
      fontFamily: "Georgia, serif",
      fontSize: "22px",
      fontStyle: "bold",
      color: "#ffd98a"
    });

    this.bodyText = scene.add.text(172, 376, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "19px",
      color: "#f6ecd2",
      lineSpacing: 5,
      wordWrap: { width: 650 }
    });

    this.hintText = scene.add.text(894, 500, "E / Klik kiri: lanjut", {
      fontFamily: "Arial, sans-serif",
      fontSize: "14px",
      color: "#b9d6c8"
    }).setOrigin(1, 0);

    this.choices = [];
    for (var i = 0; i < 3; i++) {
      var choiceText = scene.add.text(172, 438 + i * 30, "", {
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        color: "#fff3cf",
        padding: { x: 10, y: 5 }
      }).setVisible(false);
      var choiceBg = scene.add.graphics().setVisible(false);
      this.choices.push({ text: choiceText, bg: choiceBg, hovered: false });
    }

    var self = this;
    this._onPointerDown = function (event) { self.handlePointerDown(event); };
    this._onPointerMove = function (event) { self.handlePointerMove(event); };
    if (scene.game && scene.game.canvas) {
      this.canvas = scene.game.canvas;
      this.canvas.addEventListener("pointerdown", this._onPointerDown);
      this.canvas.addEventListener("pointermove", this._onPointerMove);
    }
    if (scene.events) {
      scene.events.once(Phaser.Scenes.Events.SHUTDOWN, function () { self.destroy(); });
      scene.events.once(Phaser.Scenes.Events.DESTROY, function () { self.destroy(); });
    }

    var choiceObjects = [];
    this.choices.forEach(function (item) {
      choiceObjects.push(item.bg, item.text);
    });
    this.container.add([
      panel,
      this.portraitBg,
      this.initialText,
      this.portrait,
      this.nameText,
      this.bodyText,
      this.hintText
    ].concat(choiceObjects));
  }

  DialogueUI.prototype.drawChoiceBackground = function (index, hovered) {
    var item = this.choices[index];
    if (!item) return;
    item.hovered = hovered;
    item.bg.clear();
    if (!item.text.visible) {
      item.bg.setVisible(false);
      return;
    }
    item.bg.setVisible(true);
    item.bg.fillStyle(hovered ? 0x2a6b5c : 0x17453e, 1);
    item.bg.fillRoundedRect(item.text.x, item.text.y, item.text.width, item.text.height, 8);
    item.bg.lineStyle(1, 0xd9a94f, 0.55);
    item.bg.strokeRoundedRect(item.text.x, item.text.y, item.text.width, item.text.height, 8);
  };

  DialogueUI.prototype.toGameCoords = function (event) {
    if (!this.canvas || !event) return null;
    var rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * 960,
      y: ((event.clientY - rect.top) / rect.height) * 540
    };
  };

  DialogueUI.prototype.isInsidePanel = function (point) {
    var b = this.panelBounds;
    return point.x >= b.x && point.x <= b.x + b.width && point.y >= b.y && point.y <= b.y + b.height;
  };

  DialogueUI.prototype.handlePointerDown = function (event) {
    if (!this.open) return;
    if (typeof event.button === "number" && event.button !== 0) return;
    var point = this.toGameCoords(event);
    if (!point || !this.isInsidePanel(point)) return;

    if (this.phase === "choices") {
      for (var i = 0; i < this.choices.length; i++) {
        var choiceText = this.choices[i].text;
        if (!choiceText.visible) continue;
        if (point.x >= choiceText.x && point.x <= choiceText.x + choiceText.width &&
            point.y >= choiceText.y && point.y <= choiceText.y + choiceText.height) {
          this.choose(i);
          return;
        }
      }
      return;
    }
    this.advance();
  };

  DialogueUI.prototype.handlePointerMove = function (event) {
    if (!this.canvas) return;
    if (!this.open) {
      this.canvas.style.cursor = "";
      return;
    }
    var point = this.toGameCoords(event);
    if (!point || !this.isInsidePanel(point)) {
      this.canvas.style.cursor = "default";
      return;
    }
    this.canvas.style.cursor = "pointer";
    if (this.phase === "choices") {
      this.choices.forEach(function (item, index) {
        if (!item.text.visible) return;
        var inside = point.x >= item.text.x && point.x <= item.text.x + item.text.width &&
          point.y >= item.text.y && point.y <= item.text.y + item.text.height;
        if (inside !== item.hovered) this.drawChoiceBackground(index, inside);
      }, this);
    }
  };

  DialogueUI.prototype.destroy = function () {
    if (this.canvas) {
      this.canvas.removeEventListener("pointerdown", this._onPointerDown);
      this.canvas.removeEventListener("pointermove", this._onPointerMove);
      this.canvas.style.cursor = "";
    }
  };

  DialogueUI.prototype.show = function (node, replacements, onDone) {
    this.node = node;
    this.replacements = replacements || {};
    this.lines = (node.lines || []).map(function (line) {
      return replaceTokens(line, replacements || {});
    });
    this.responseLines = [];
    this.lineIndex = 0;
    this.phase = "lines";
    this.onDone = onDone || null;
    this.open = true;
    this.openedAt = Date.now();
    this.lastActionAt = Date.now();

    this.nameText.setText(replaceTokens(node.speaker || "", replacements || {}));
    this.initialText.setText((node.speaker || "?").charAt(0).toUpperCase());

    if (node.portrait && this.scene.textures.exists(node.portrait)) {
      this.portrait.setTexture(node.portrait).setVisible(true).setDisplaySize(94, 110);
      this.initialText.setVisible(false);
    } else {
      this.portrait.setTexture("pixel").setVisible(false);
      this.initialText.setVisible(true);
    }

    this.hideChoices();
    this.hintText.setVisible(true);
    this.container.setVisible(true);
    this.renderCurrentLine();
    if (window.GameAudio) window.GameAudio.blip();
    if (this.scene.physics && this.scene.physics.world) this.scene.physics.world.pause();
    if (this.scene.player && this.scene.player.setVelocity) this.scene.player.setVelocity(0, 0);
  };

  DialogueUI.prototype.renderCurrentLine = function () {
    var lines = this.phase === "response" ? this.responseLines : this.lines;
    this.bodyText.setText(lines[this.lineIndex] || "");
  };

  DialogueUI.prototype.hideChoices = function () {
    this.choices.forEach(function (item) {
      item.text.setVisible(false);
      item.bg.setVisible(false);
      item.hovered = false;
    });
  };

  DialogueUI.prototype.showChoices = function () {
    this.phase = "choices";
    this.bodyText.setText("Pilih jawabanmu:");
    this.hintText.setVisible(false);
    var choices = this.node.choices || [];
    for (var i = 0; i < this.choices.length; i++) {
      if (choices[i]) {
        var item = this.choices[i];
        item.text
          .setText((i + 1) + ". " + choices[i].text)
          .setVisible(true)
          .setY(438 + i * 30);
        this.drawChoiceBackground(i, false);
      } else {
        this.choices[i].text.setVisible(false);
        this.choices[i].bg.setVisible(false);
      }
    }
  };

  DialogueUI.prototype.choose = function (index) {
    if (!this.open || this.phase !== "choices") return;
    if (Date.now() - this.lastActionAt < 220) return;
    var choice = (this.node.choices || [])[index];
    if (!choice) return;
    this.lastActionAt = Date.now();
    this.currentChoice = choice;
    if (window.GameAudio) window.GameAudio.blip();
    this.responseLines = (choice.response || []).map(function (line) {
      return replaceTokens(line, this.replacements || {});
    }.bind(this));
    this.phase = "response";
    this.lineIndex = 0;
    this.hideChoices();
    this.hintText.setVisible(true);
    this.renderCurrentLine();
  };

  DialogueUI.prototype.advance = function () {
    if (!this.open) return;
    if (Date.now() - this.openedAt < 180) return;
    if (Date.now() - this.lastActionAt < 220) return;
    if (this.phase === "choices") return;
    this.lastActionAt = Date.now();

    var lines = this.phase === "response" ? this.responseLines : this.lines;
    this.lineIndex += 1;
    if (window.GameAudio) window.GameAudio.blip();

    if (this.lineIndex < lines.length) {
      this.renderCurrentLine();
      return;
    }

    if (this.phase === "lines" && this.node.choices && this.node.choices.length) {
      this.showChoices();
      return;
    }

    this.finish(this.currentChoice ? this.currentChoice.effect : null);
  };

  DialogueUI.prototype.finish = function (effect) {
    var onDone = this.onDone;
    this.open = false;
    if (this.canvas) this.canvas.style.cursor = "";
    this.container.setVisible(false);
    this.hideChoices();
    this.node = null;
    this.currentChoice = null;
    if (this.scene.physics && this.scene.physics.world) this.scene.physics.world.resume();
    if (onDone) onDone(effect);
  };

  window.DialogueUI = DialogueUI;
})();
