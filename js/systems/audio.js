(function () {
  "use strict";

  var chords = [
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
    [164.81, 220.0, 329.63]
  ];

  window.GameAudio = {
    ctx: null,
    master: null,
    musicGain: null,
    muted: false,
    chordIndex: 0,
    musicHandle: null,
    scene: null,
    sounds: {},
    bgm: null,

    init: function () {
      if (!this.ctx) {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        this.ctx = new AudioContextClass();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.52;
        this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.34;
        this.musicGain.connect(this.master);
        this.startSynthMusic();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
    },

    setMuted: function (muted) {
      this.muted = muted;
      if (this.scene && this.scene.sound) this.scene.sound.mute = muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(muted ? 0 : 0.52, this.ctx.currentTime, 0.04);
      }
      return this.muted;
    },

    startSynthMusic: function () {
      if (!this.ctx || this.musicHandle || this.bgm) return;
      this.playChord();
      var self = this;
      this.musicHandle = window.setInterval(function () {
        self.playChord();
      }, 4200);
    },

    stopSynthMusic: function () {
      if (this.musicHandle) {
        window.clearInterval(this.musicHandle);
        this.musicHandle = null;
      }
    },

    attachScene: function (scene) {
      this.scene = scene;
      if (scene.sound) scene.sound.mute = this.muted;
      this.sounds = {};
      var volumes = {
        "dialog": 0.55,
        "pickup": 0.75,
        "hurt": 0.65,
        "pulse": 0.65,
        "success": 0.75,
        "dash": 0.55,
        "denied": 0.55,
        "gate-burn": 0.7,
        "shrine": 0.65
      };
      var self = this;
      Object.keys(volumes).forEach(function (key) {
        var cacheKey = "sfx-" + key;
        if (scene.cache.audio.exists(cacheKey)) {
          self.sounds[key] = scene.sound.add(cacheKey, { volume: volumes[key] });
        }
      });
      if (scene.cache.audio.exists("bgm")) {
        this.stopSynthMusic();
        if (!this.bgm) {
          this.bgm = scene.sound.add("bgm", { loop: true, volume: 0.32 });
        }
        if (!this.bgm.isPlaying) this.bgm.play();
      } else {
        this.startSynthMusic();
      }
    },

    detachScene: function () {
      if (this.bgm) {
        if (this.bgm.isPlaying) this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
      Object.keys(this.sounds || {}).forEach(function (key) {
        this.sounds[key].destroy();
      }, this);
      this.sounds = {};
      this.scene = null;
      this.startSynthMusic();
    },

    playFile: function (key) {
      var sound = this.sounds && this.sounds[key];
      if (sound) {
        sound.play();
        return true;
      }
      return false;
    },

    playChord: function () {
      if (!this.ctx || !this.musicGain) return;
      var chord = chords[this.chordIndex % chords.length];
      this.chordIndex += 1;
      var now = this.ctx.currentTime;
      for (var i = 0; i < chord.length; i++) {
        var osc = this.ctx.createOscillator();
        var gain = this.ctx.createGain();
        osc.type = i === 0 ? "sine" : "triangle";
        osc.frequency.value = chord[i];
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(i === 0 ? 0.16 : 0.075, now + 0.85);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.05);
        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 4.15);
      }
    },

    tone: function (frequency, duration, type, volume, delay, slideTo) {
      if (!this.ctx || !this.master) return;
      var now = this.ctx.currentTime + (delay || 0);
      var osc = this.ctx.createOscillator();
      var gain = this.ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(frequency, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume || 0.16, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    },

    blip: function () {
      if (this.playFile("dialog")) return;
      this.tone(520, 0.07, "triangle", 0.07, 0);
    },

    pickup: function () {
      if (this.playFile("pickup")) return;
      this.tone(659.25, 0.16, "sine", 0.16, 0);
      this.tone(987.77, 0.2, "sine", 0.15, 0.08);
      this.tone(1318.5, 0.28, "triangle", 0.11, 0.17);
    },

    hurt: function () {
      if (this.playFile("hurt")) return;
      this.tone(220, 0.28, "sawtooth", 0.13, 0, 82);
      this.tone(110, 0.22, "square", 0.06, 0.03, 65);
    },

    pulse: function () {
      if (this.playFile("pulse")) return;
      this.tone(392, 0.24, "triangle", 0.14, 0, 1174);
      this.tone(784, 0.18, "sine", 0.07, 0.05, 1568);
    },

    success: function () {
      if (this.playFile("success")) return;
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        this.tone(notes[i], 0.42, "triangle", 0.13, i * 0.11);
      }
    },

    dashSfx: function () {
      if (this.playFile("dash")) return;
      this.tone(740, 0.13, "triangle", 0.09, 0, 1220);
    },

    deniedSfx: function () {
      if (this.playFile("denied")) return;
      this.tone(180, 0.16, "square", 0.08, 0, 110);
    },

    gateBurnSfx: function () {
      if (this.playFile("gate-burn")) return;
      this.tone(300, 0.25, "sawtooth", 0.08, 0, 90);
    },

    shrineSfx: function () {
      if (this.playFile("shrine")) return;
      this.tone(196, 0.8, "sine", 0.12, 0);
      this.tone(392, 0.6, "sine", 0.06, 0.05);
    }
  };
})();
