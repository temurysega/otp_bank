/* «Забег по офису»: аватар в текущем образе перепрыгивает препятствия, питомец бежит следом.
   Игра не начисляет Коины — только рекорд в профиле и предметы оформления за рубежи. */
(function () {
  'use strict';
  const OM = (window.OM = window.OM || {});

  function toImg(svg) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  const OBST = [
    { id: 'docs', w: 36, h: 30, min: 0 },
    { id: 'coffee', w: 24, h: 34, min: 0 },
    { id: 'cone', w: 28, h: 38, min: 0 },
    { id: 'plant', w: 30, h: 50, min: 120 },
    { id: 'printer', w: 54, h: 34, min: 220 },
    { id: 'chair', w: 38, h: 48, min: 320 },
    { id: 'deadline', w: 36, h: 60, min: 450 },
  ];

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  class Runner {
    constructor(wrap, opt) {
      this.wrap = wrap;
      this.opt = opt || {};
      this.canvas = wrap.querySelector('canvas');
      this.ctx = this.canvas.getContext('2d');
      this.overlay = wrap.querySelector('.runner-overlay');
      this.state = 'loading';
      this.best = this.opt.best || 0;
      this.loop = this.loop.bind(this);
      this.onKey = this.onKey.bind(this);
      this.onKeyUp = this.onKeyUp.bind(this);
      this.onPointer = this.onPointer.bind(this);
      this.onPointerUp = this.onPointerUp.bind(this);
      this.onVis = () => { if (document.hidden && this.state === 'run') this.pause(); };
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(wrap);
      wrap.addEventListener('pointerdown', this.onPointer);
      // Курсор над игрой — пробел сразу запускает забег, без лишнего клика
      wrap.addEventListener('mouseenter', () => { try { wrap.focus({ preventScroll: true }); } catch (e) { /* ничего */ } });
      window.addEventListener('pointerup', this.onPointerUp);
      window.addEventListener('keydown', this.onKey);
      window.addEventListener('keyup', this.onKeyUp);
      document.addEventListener('visibilitychange', this.onVis);
      this.overlay.addEventListener('click', (e) => {
        const b = e.target.closest('[data-run]');
        if (!b) return;
        if (b.dataset.run === 'resume') this.resume(); else this.start();
      });
      this.reset();
      this.resize();
      this.load().then(() => {
        if (this.state === 'dead') return;
        this.state = 'ready';
        this.draw();
        this.show('ready');
      }).catch(() => { this.state = 'ready'; this.show('ready'); });
    }

    async load() {
      const av = this.opt.av;
      const mk = (pose) => toImg(OM.avatar.svg(av, { view: 'full', pose, shadow: false, raster: [400, 640] }));
      const imgs = await Promise.all([mk('run1'), mk('run2'), mk('jump'), mk('stand')]);
      [this.run1, this.run2, this.jumpImg, this.standImg] = imgs;
      if (this.opt.pet && this.opt.pet !== 'none') {
        this.petImg = await toImg(OM.avatar.pet(this.opt.pet, this.opt.petColor, { shadow: false, raster: [240, 200] }));
      }
    }

    resize() {
      const r = this.wrap.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.W = r.width;
      this.H = r.height;
      this.canvas.width = Math.round(r.width * dpr);
      this.canvas.height = Math.round(r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ground = this.H - 34;
      this.ph = Math.min(120, this.H * 0.5);
      this.pw = (this.ph * 200) / 320;
      this.sc = this.ph / 120;
      this.px = Math.max(70, this.W * 0.16);
      if (this.state !== 'run') this.draw();
    }

    reset() {
      this.y = 0; this.vy = 0;
      this.py = 0; this.pvy = 0; this.petJumpAt = null;
      this.obs = []; this.stars = []; this.pops = [];
      this.score = 0; this.bonus = 0; this.dist = 0; this.t = 0;
      this.speed = 360; this.spawnIn = 1.2; this.starIn = 2.6;
      this.frame = 0; this.animT = 0; this.buffer = 0;
      this.cityOff = 0; this.midOff = 0; this.groundOff = 0;
      this.buildWorld();
    }

    buildWorld() {
      const city = [];
      let x = 0;
      while (x < 1600) {
        const w = 40 + Math.random() * 70;
        city.push({ x, w, h: 34 + Math.random() * 70, win: Math.random() < 0.75 });
        x += w + 6 + Math.random() * 16;
      }
      this.city = city; this.cityW = x;
      const mid = [];
      x = 260;
      while (x < 2600) {
        const otp = Math.random() < 0.22;
        mid.push({ x, type: otp ? 'otp' : 'tree', s: 0.8 + Math.random() * 0.45 });
        x += otp ? 420 : 140 + Math.random() * 170;
      }
      this.mid = mid; this.midW = x;
      this.clouds = Array.from({ length: 6 }, (_, i) => ({ x: i * 240 + Math.random() * 120, y: 16 + Math.random() * 46, s: 0.6 + Math.random() * 0.6 }));
    }

    // ---------- управление ----------
    jump() {
      if (this.y <= 0.5 && this.vy <= 0) {
        this.vy = 930 * Math.sqrt(this.sc);
        this.petJumpAt = this.t + (this.px - this.petX()) / this.speed;
        this.held = true;
        this.buffer = 0;
      } else {
        this.buffer = 0.13;
      }
    }
    release() {
      this.held = false;
      if (this.vy > 260) this.vy *= 0.55;
    }
    typing(e) {
      const t = e.target;
      return (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) || document.querySelector('.modal-overlay');
    }
    onKey(e) {
      if (!['Space', 'ArrowUp', 'KeyW'].includes(e.code) || this.typing(e)) return;
      if (this.state === 'run') { e.preventDefault(); if (!e.repeat) this.jump(); return; }
      if ((this.state === 'ready' || this.state === 'over') && document.activeElement === this.wrap) { e.preventDefault(); this.start(); }
      if (this.state === 'paused' && document.activeElement === this.wrap) { e.preventDefault(); this.resume(); }
    }
    onKeyUp(e) { if (['Space', 'ArrowUp', 'KeyW'].includes(e.code) && this.state === 'run') this.release(); }
    onPointer(e) {
      if (e.target.closest('button')) return;
      if (this.state === 'run') { e.preventDefault(); this.jump(); }
      else if (this.state === 'ready' || this.state === 'over') this.start();
      else if (this.state === 'paused') this.resume();
    }
    onPointerUp() { if (this.state === 'run') this.release(); }

    start() {
      if (this.state === 'loading' || this.state === 'dead') return;
      this.reset();
      this.state = 'run';
      this.hide();
      this.last = 0;
      try { this.wrap.focus({ preventScroll: true }); } catch (e) { /* ничего */ }
      cancelAnimationFrame(this.raf);
      this.raf = requestAnimationFrame(this.loop);
    }
    pause() { this.state = 'paused'; cancelAnimationFrame(this.raf); this.show('paused'); }
    resume() { this.state = 'run'; this.hide(); this.last = 0; this.raf = requestAnimationFrame(this.loop); }

    loop(ts) {
      if (this.state !== 'run') return;
      const dt = this.last ? Math.min(0.034, (ts - this.last) / 1000) : 0.016;
      this.last = ts;
      this.update(dt);
      this.draw();
      if (this.state === 'run') this.raf = requestAnimationFrame(this.loop);
    }

    petX() { return this.px - this.pw * 0.62; }

    hitbox() {
      const top = this.ground - this.ph - this.y;
      return { x: this.px + this.pw * 0.3, y: top + this.ph * 0.2, w: this.pw * 0.4, h: this.ph * 0.72 };
    }

    update(dt) {
      const sc = this.sc;
      this.t += dt;
      this.speed = Math.min(840, 360 + this.t * 12);
      const g = 2700 * sc;
      // игрок
      if (this.y > 0 || this.vy > 0) {
        this.vy -= g * dt * (this.held && this.vy > 0 ? 0.82 : 1);
        this.y += this.vy * dt;
        if (this.y <= 0) {
          this.y = 0; this.vy = 0;
          if (this.buffer > 0) this.jump();
        }
      }
      this.buffer = Math.max(0, this.buffer - dt);
      // питомец прыгает там же, где игрок
      if (this.petJumpAt != null && this.t >= this.petJumpAt) { this.pvy = 820 * Math.sqrt(sc); this.petJumpAt = null; }
      if (this.py > 0 || this.pvy > 0) {
        this.pvy -= g * dt;
        this.py += this.pvy * dt;
        if (this.py <= 0) { this.py = 0; this.pvy = 0; }
      }
      // мир
      const dx = this.speed * dt;
      this.dist += dx;
      this.score = Math.floor(this.dist / 14) + this.bonus;
      this.cityOff = (this.cityOff + dx * 0.16) % this.cityW;
      this.midOff = (this.midOff + dx * 0.42) % this.midW;
      this.groundOff = (this.groundOff + dx) % 44;
      this.clouds.forEach((c) => { c.x -= dx * 0.05; if (c.x < -120) c.x += this.W + 240; });

      this.spawnIn -= dt;
      if (this.spawnIn <= 0) {
        const pool = OBST.filter((o) => o.min <= this.score);
        const o = pool[(Math.random() * pool.length) | 0];
        this.obs.push({ type: o.id, x: this.W + 20, w: o.w * sc, h: o.h * sc });
        const airtime = (2 * 930) / (2700 * Math.sqrt(sc));
        this.spawnIn = Math.max(airtime + 0.12, 1.25 - this.speed / 1400) + Math.random() * 0.8;
      }
      this.starIn -= dt;
      if (this.starIn <= 0) {
        this.stars.push({ x: this.W + 30, y: this.ph * (0.55 + Math.random() * 0.75), got: false });
        this.starIn = 2.2 + Math.random() * 2.4;
      }
      this.obs.forEach((o) => { o.x -= dx; });
      this.obs = this.obs.filter((o) => o.x + o.w > -30);
      this.stars.forEach((s) => { s.x -= dx; });
      this.stars = this.stars.filter((s) => s.x > -30 && !s.got);
      this.pops.forEach((p) => { p.life -= dt; p.y -= 40 * dt; });
      this.pops = this.pops.filter((p) => p.life > 0);

      this.animT += dt * (this.speed / 360);
      if (this.animT > 0.11) { this.animT = 0; this.frame ^= 1; }

      // столкновения
      const hb = this.hitbox();
      for (const o of this.obs) {
        const ob = { x: o.x + 4 * sc, y: this.ground - o.h + 4 * sc, w: o.w - 8 * sc, h: o.h - 4 * sc };
        if (hb.x < ob.x + ob.w && hb.x + hb.w > ob.x && hb.y < ob.y + ob.h && hb.y + hb.h > ob.y) { this.over(); return; }
      }
      for (const s of this.stars) {
        const sy = this.ground - s.y;
        if (Math.abs(s.x - (hb.x + hb.w / 2)) < 22 * sc + hb.w / 2 && sy > hb.y - 14 && sy < hb.y + hb.h + 14) {
          s.got = true;
          this.bonus += 25;
          this.pops.push({ x: s.x, y: sy, life: 0.8 });
        }
      }
    }

    over() {
      this.state = 'over';
      const score = this.score;
      const res = this.opt.onOver ? this.opt.onOver(score) : null;
      this.best = Math.max(this.best, score);
      this.draw();
      this.show('over', score, res);
      this.wrap.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 320 });
    }

    // ---------- отрисовка ----------
    draw() {
      const c = this.ctx, W = this.W, H = this.H, gy = this.ground, sc = this.sc;
      if (!W || !this.clouds) return;
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#F3F4F6');
      sky.addColorStop(1, '#FFFFFF');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);

      c.fillStyle = '#FFFFFF';
      this.clouds.forEach((cl) => {
        c.beginPath();
        c.ellipse(cl.x, cl.y, 34 * cl.s, 11 * cl.s, 0, 0, Math.PI * 2);
        c.ellipse(cl.x + 20 * cl.s, cl.y - 7 * cl.s, 20 * cl.s, 11 * cl.s, 0, 0, Math.PI * 2);
        c.fill();
      });

      // дальний город
      for (const rep of [0, 1]) {
        this.city.forEach((b) => {
          const x = b.x - this.cityOff + rep * this.cityW;
          if (x > W || x + b.w < 0) return;
          const h = b.h * sc;
          c.fillStyle = '#E4E6E9';
          c.fillRect(x, gy - h, b.w, h);
          if (b.win) {
            c.fillStyle = '#EEF0F2';
            for (let wy = gy - h + 8; wy < gy - 10; wy += 13) for (let wx = x + 7; wx < x + b.w - 9; wx += 12) c.fillRect(wx, wy, 5, 6);
          }
        });
      }
      // средний план: деревья и офисы
      for (const rep of [0, 1]) {
        this.mid.forEach((m) => {
          const x = m.x - this.midOff + rep * this.midW;
          if (x > W + 120 || x < -160) return;
          if (m.type === 'tree') {
            const s = m.s * sc;
            c.fillStyle = '#B7BCC3';
            c.fillRect(x - 3 * s, gy - 26 * s, 6 * s, 26 * s);
            c.fillStyle = '#D5FF6B';
            c.beginPath(); c.arc(x, gy - 38 * s, 20 * s, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#C1FF05';
            c.beginPath(); c.arc(x + 7 * s, gy - 33 * s, 12 * s, 0, Math.PI * 2); c.fill();
          } else {
            const s = sc;
            const bw = 104 * s, bh = 92 * s;
            c.fillStyle = '#2E2E30';
            rr(c, x, gy - bh, bw, bh, 6 * s); c.fill();
            c.fillStyle = '#C1FF05';
            rr(c, x + 18 * s, gy - bh - 16 * s, 68 * s, 22 * s, 11 * s); c.fill();
            c.fillStyle = '#222';
            c.font = `700 ${13 * s}px Onest, system-ui, sans-serif`;
            c.textAlign = 'center';
            c.fillText('отп', x + 52 * s, gy - bh - 1 * s);
            for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
              c.fillStyle = (r + q) % 3 === 0 ? '#C1FF05' : '#4A4A4E';
              c.fillRect(x + 12 * s + q * 22 * s, gy - bh + 12 * s + r * 18 * s, 12 * s, 9 * s);
            }
          }
        });
      }
      // земля
      c.fillStyle = '#ECEDEF';
      c.fillRect(0, gy, W, H - gy);
      c.fillStyle = '#222';
      c.fillRect(0, gy, W, 2);
      c.fillStyle = '#D9DBDF';
      for (let x = -this.groundOff; x < W; x += 44) c.fillRect(x, gy + 15, 20, 3);

      // звёзды
      this.stars.forEach((s) => {
        const y = gy - s.y + Math.sin((this.t + s.x / 100) * 5) * 4;
        this.star(c, s.x, y, 11 * sc);
      });
      // препятствия
      this.obs.forEach((o) => this.obstacle(c, o, gy));

      // питомец
      if (this.petImg) {
        const pw = 62 * sc, phh = (pw * 100) / 120;
        const bob = this.state === 'run' && this.py === 0 ? Math.abs(Math.sin(this.t * 16)) * 3 : 0;
        c.drawImage(this.petImg, this.petX() - pw * 0.15, gy - phh - this.py - bob + 3, pw, phh);
      }
      // игрок
      let img = this.standImg;
      if (this.state === 'run' || this.state === 'over' || this.state === 'paused') img = this.y > 0 ? this.jumpImg : this.frame ? this.run2 : this.run1;
      if (img) {
        c.fillStyle = 'rgba(0,0,0,.08)';
        const shw = this.pw * 0.42 * Math.max(0.4, 1 - this.y / 220);
        c.beginPath(); c.ellipse(this.px + this.pw / 2, gy + 1, shw, 4, 0, 0, Math.PI * 2); c.fill();
        c.drawImage(img, this.px, gy - this.ph - this.y + this.ph * 0.05, this.pw, this.ph);
      }
      // всплывающие очки
      c.font = `600 ${14}px Onest, system-ui, sans-serif`;
      c.textAlign = 'center';
      this.pops.forEach((p) => {
        c.globalAlpha = Math.max(0, p.life / 0.8);
        c.fillStyle = '#222';
        c.fillText('+25', p.x, p.y);
      });
      c.globalAlpha = 1;
      // счёт
      c.textAlign = 'right';
      c.fillStyle = '#717171';
      c.font = '500 14px Onest, system-ui, sans-serif';
      c.fillText(`Рекорд ${OM.fmt(this.best)}`, W - 16, 26);
      c.fillStyle = '#222';
      c.font = '600 22px Onest, system-ui, sans-serif';
      c.fillText(OM.fmt(this.score), W - 16, 52);
      c.textAlign = 'left';
    }

    star(c, x, y, r) {
      c.save();
      c.translate(x, y);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 ? r * 0.45 : r;
        c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      c.fillStyle = '#C1FF05';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = '#222';
      c.stroke();
      c.restore();
    }

    obstacle(c, o, gy) {
      const { x, w, h } = o;
      const y = gy - h;
      const s = this.sc;
      switch (o.type) {
        case 'docs': {
          for (let i = 0; i < 3; i++) {
            c.fillStyle = '#FFFFFF';
            c.strokeStyle = '#C9CDD3';
            c.lineWidth = 1.5;
            rr(c, x + (i % 2) * 3 * s, y + i * (h / 3), w - 3 * s, h / 3 - 1, 2); c.fill(); c.stroke();
          }
          c.fillStyle = '#C1FF05';
          c.fillRect(x + w * 0.62, y - 4 * s, 7 * s, 10 * s);
          c.strokeStyle = '#222'; c.lineWidth = 1.5; c.strokeRect(x + w * 0.62, y - 4 * s, 7 * s, 10 * s);
          break;
        }
        case 'coffee': {
          c.fillStyle = '#FFFFFF'; c.strokeStyle = '#222'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(x + 2 * s, y + 7 * s); c.lineTo(x + w - 2 * s, y + 7 * s); c.lineTo(x + w - 5 * s, gy); c.lineTo(x + 5 * s, gy); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = '#2E2E30'; rr(c, x, y + 2 * s, w, 7 * s, 3 * s); c.fill();
          c.fillStyle = '#C1FF05'; c.fillRect(x + 4 * s, y + 15 * s, w - 8 * s, 9 * s);
          c.strokeStyle = '#B7BCC3'; c.lineWidth = 2;
          c.beginPath(); c.moveTo(x + w / 2 - 3 * s, y - 2 * s); c.quadraticCurveTo(x + w / 2 - 8 * s, y - 8 * s, x + w / 2 - 2 * s, y - 13 * s); c.stroke();
          break;
        }
        case 'cone': {
          c.fillStyle = '#FF9F5A';
          c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w - 4 * s, gy - 5 * s); c.lineTo(x + 4 * s, gy - 5 * s); c.closePath(); c.fill();
          c.fillStyle = '#FFFFFF';
          c.fillRect(x + w * 0.32, y + h * 0.38, w * 0.36, 5 * s);
          c.fillRect(x + w * 0.24, y + h * 0.62, w * 0.52, 5 * s);
          c.fillStyle = '#2E2E30'; rr(c, x, gy - 6 * s, w, 6 * s, 2); c.fill();
          break;
        }
        case 'plant': {
          c.fillStyle = '#5E9E00';
          rr(c, x + w * 0.36, y, w * 0.3, h * 0.72, 5 * s); c.fill();
          rr(c, x + w * 0.08, y + h * 0.2, w * 0.24, 7 * s, 3 * s); c.fill();
          rr(c, x + w * 0.08, y + h * 0.08, 7 * s, h * 0.22, 3 * s); c.fill();
          rr(c, x + w * 0.62, y + h * 0.32, w * 0.26, 7 * s, 3 * s); c.fill();
          rr(c, x + w * 0.82, y + h * 0.18, 7 * s, h * 0.2, 3 * s); c.fill();
          c.fillStyle = '#2E2E30';
          c.beginPath(); c.moveTo(x + 2 * s, y + h * 0.66); c.lineTo(x + w - 2 * s, y + h * 0.66); c.lineTo(x + w - 6 * s, gy); c.lineTo(x + 6 * s, gy); c.closePath(); c.fill();
          break;
        }
        case 'printer': {
          c.fillStyle = '#FFFFFF'; c.strokeStyle = '#C9CDD3'; c.lineWidth = 1.5;
          c.fillRect(x + w * 0.22, y - 6 * s, w * 0.56, 12 * s); c.strokeRect(x + w * 0.22, y - 6 * s, w * 0.56, 12 * s);
          c.fillStyle = '#C9CDD3'; rr(c, x, y + 4 * s, w, h - 4 * s, 6 * s); c.fill();
          c.fillStyle = '#2E2E30'; rr(c, x, y + 4 * s, w, 10 * s, 5 * s); c.fill();
          c.fillStyle = '#C1FF05'; c.beginPath(); c.arc(x + w - 9 * s, y + h * 0.62, 3.2 * s, 0, Math.PI * 2); c.fill();
          break;
        }
        case 'chair': {
          c.fillStyle = '#2E2E30';
          rr(c, x + w * 0.18, y, w * 0.64, h * 0.42, 6 * s); c.fill();
          rr(c, x + w * 0.06, y + h * 0.46, w * 0.88, h * 0.14, 4 * s); c.fill();
          c.fillRect(x + w / 2 - 2.5 * s, y + h * 0.6, 5 * s, h * 0.26);
          c.fillRect(x + w * 0.12, gy - 6 * s, w * 0.76, 3 * s);
          c.fillStyle = '#9E6FC3';
          [0.14, 0.5, 0.86].forEach((f) => { c.beginPath(); c.arc(x + w * f, gy - 3 * s, 3 * s, 0, Math.PI * 2); c.fill(); });
          break;
        }
        case 'deadline': {
          c.fillStyle = '#2E2E30';
          c.fillRect(x + w / 2 - 2.5 * s, y + 18 * s, 5 * s, h - 18 * s);
          c.fillStyle = '#E5484D';
          rr(c, x - 8 * s, y, w + 16 * s, 22 * s, 5 * s); c.fill();
          c.fillStyle = '#FFFFFF';
          c.font = `700 ${8.5 * s}px Onest, system-ui, sans-serif`;
          c.textAlign = 'center';
          c.fillText('ДЕДЛАЙН', x + w / 2, y + 14.5 * s);
          c.textAlign = 'left';
          break;
        }
      }
    }

    // ---------- оверлей ----------
    show(kind, score, res) {
      let html = '';
      if (kind === 'ready') {
        html = `<div class="h3">Забег по ОТП Офису</div>
          <div class="muted small">Перепрыгивайте препятствия: <span class="kbd">Пробел</span> · клик · тап. Удерживайте — прыжок выше</div>
          <button class="btn btn-primary btn-caps" data-run="start">${OM.icon('play', 16)} Начать</button>`;
      } else if (kind === 'paused') {
        html = `<div class="h3">Пауза</div><button class="btn btn-primary" data-run="resume">${OM.icon('play', 16)} Продолжить</button>`;
      } else {
        const unlocked = res && res.unlocked && res.unlocked.length
          ? `<div class="badge badge-lime" style="height:30px;font-size:13px">${OM.icon('gift', 14)} Открыто: ${res.unlocked.map((i) => OM.esc(i.name)).join(', ')}</div>` : '';
        html = `<div class="h3">${res && res.record ? 'Новый рекорд!' : 'Забег окончен'}</div>
          <div class="muted">Счёт <b style="color:#222">${OM.fmt(score)}</b> · рекорд ${OM.fmt(this.best)}</div>${unlocked}
          <button class="btn btn-primary btn-caps" data-run="start">${OM.icon('refresh', 16)} Ещё раз</button>`;
      }
      this.overlay.innerHTML = html;
      this.overlay.hidden = false;
    }
    hide() { this.overlay.hidden = true; }

    destroy() {
      this.state = 'dead';
      cancelAnimationFrame(this.raf);
      this.ro.disconnect();
      this.wrap.removeEventListener('pointerdown', this.onPointer);
      window.removeEventListener('pointerup', this.onPointerUp);
      window.removeEventListener('keydown', this.onKey);
      window.removeEventListener('keyup', this.onKeyUp);
      document.removeEventListener('visibilitychange', this.onVis);
    }
  }

  OM.Runner = Runner;
})();
