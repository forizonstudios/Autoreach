/* Updraft · Particle footer (imported locally). */
(function () {
  'use strict';
  function boot() {
    var root = document.querySelector('.uichemy-particle-footer-1');
    if (!root || root.__updraftPf) return;
    root.__updraftPf = true;

    const FX = (function () {
      const VS = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

      const COMMON = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = m * p; a *= .5; } return v; }
vec2 cover(vec2 uv, vec2 r, vec2 i){ float s = max(r.x / i.x, r.y / i.y); vec2 sz = i * s; return (uv * r - (r - sz) * .5) / sz; }
`;

      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      class Stage {
        constructor(canvas, { dpr = 1.5 } = {}) {
          this.c = canvas; this.dprMax = dpr; this.onResize = []; this.time = 0;
          this.section = canvas.closest('section');
          const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
          this.gl = gl; this.ok = !!gl;
          if (!gl) { this.section && this.section.classList.add('no-gl'); return; }
          this.floatOK = !!gl.getExtension('EXT_color_buffer_float');
          const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
          this.pointer = { x: .5, y: .5, inside: false };
          const sec = this.section;
          sec.addEventListener('pointermove', (e) => {
            const r = canvas.getBoundingClientRect();
            this.pointer.x = (e.clientX - r.left) / r.width; this.pointer.y = 1 - (e.clientY - r.top) / r.height;
            this.pointer.inside = true; this.onPointer && this.onPointer(this.pointer, e);
          });
          sec.addEventListener('pointerleave', () => { this.pointer.inside = false; this.onLeave && this.onLeave(); });
          sec.addEventListener('pointerdown', (e) => { this.onDown && this.onDown(this.pointer, e); });
          this.resize();
          new ResizeObserver(() => this.resize()).observe(canvas);
          new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this._kick(); }, { rootMargin: '80px' }).observe(canvas);
          document.addEventListener('visibilitychange', () => { if (!document.hidden) this._kick(); });
        }
        resize() {
          const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
          const w = Math.max(2, Math.round(this.c.clientWidth * d)), h = Math.max(2, Math.round(this.c.clientHeight * d));
          if (w === this.w && h === this.h) return;
          this.c.width = w; this.c.height = h; this.w = w; this.h = h; this.dpr = d;
          this.onResize.forEach((f) => f(w, h)); this._needsFrame = true; this._kick();
        }
        program(fs) {
          const gl = this.gl;
          const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
            if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
          const p = gl.createProgram();
          gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COMMON + fs));
          gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
          p._u = {}; return p;
        }
        async programAsync(fs, vs) {
          const gl = this.gl, ext = gl.getExtension('KHR_parallel_shader_compile');
          const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
          const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs || VS), b = sh(gl.FRAGMENT_SHADER, vs ? fs : COMMON + fs);
          gl.attachShader(p, a); gl.attachShader(p, b);
          if (!vs) gl.bindAttribLocation(p, 0, 'p');
          gl.linkProgram(p);
          if (ext) while (!gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(a) || gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p));
          p._u = {}; return p;
        }
        _upload(tex, src) {
          const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        }
        texture(src) {
          const make = (el) => { const tex = this.gl.createTexture(); this._upload(tex, el);
            return { tex, w: el.naturalWidth || el.width, h: el.naturalHeight || el.height, el }; };
          if (typeof src !== 'string') return Promise.resolve(make(src));
          return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async';
            im.onload = () => res(make(im)); im.onerror = rej; im.src = src; });
        }
        update(t) { this._upload(t.tex, t.el); t.w = t.el.width; t.h = t.el.height; }
        target(w, h) {
          const gl = this.gl, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
          if (this.floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
          else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          return { tex, fb, w, h, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } };
        }
        pingpong(w, h) {
          const pp = { read: this.target(w, h), write: this.target(w, h), w, h,
            swap() { const t = this.read; this.read = this.write; this.write = t; },
            free() { this.read.free(); this.write.free(); } };
          return pp;
        }
        draw(p, U, target) {
          const gl = this.gl; gl.useProgram(p);
          gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
          gl.viewport(0, 0, target ? target.w : this.w, target ? target.h : this.h);
          let unit = 0;
          for (const k in U) {
            let loc = p._u[k]; if (loc === undefined) loc = p._u[k] = gl.getUniformLocation(p, k);
            if (loc === null) continue; const v = U[k];
            if (typeof v === 'number') gl.uniform1f(loc, v);
            else if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
            else if (v.length === 2) gl.uniform2fv(loc, v);
            else if (v.length === 3) gl.uniform3fv(loc, v);
            else if (v.length === 4) gl.uniform4fv(loc, v);
          }
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        start(frame) { this.frame = frame; this._needsFrame = true; this._kick(); }
        _kick() {
          if (this._raf || !this.frame || !this.ok) return;
          const loop = (ts) => {
            this._raf = 0;
            if (!this.visible || document.hidden) { this._last = null; return; }
            const dt = this._last ? Math.min((ts - this._last) / 1000, 0.05) : 1 / 60; this._last = ts;
            if (!reduce) this.time += dt;
            this.frame(this.time, dt); this._needsFrame = false;
            if (!reduce) this._raf = requestAnimationFrame(loop);
          };
          this._raf = requestAnimationFrame(loop);
        }
      }

      function workerMain() {
        let gl, canvas, ready = false, visible = false, rafId = 0, last = null, time = 0, st = null, scene = null, VSF = '', COM = '';
        const raf = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(() => f(performance.now()), 16);
        const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x);
          if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
        const program = (fs, vs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs || VSF));
          gl.attachShader(p, sh(gl.FRAGMENT_SHADER, vs ? fs : COM + fs)); if (!vs) gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); p._u = {}; return p; };
        const S = {
          w: 2, h: 2, dpr: 1, floatOK: false,
          target(w, h) {
            const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
            if (this.floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
            else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            return { tex, fb, w, h };
          },
          pingpong(w, h) { return { read: this.target(w, h), write: this.target(w, h), w, h, swap() { const t = this.read; this.read = this.write; this.write = t; } }; },
          draw(p, U, target) {
            gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
            gl.viewport(0, 0, target ? target.w : this.w, target ? target.h : this.h);
            let unit = 0;
            for (const k in U) {
              let loc = p._u[k]; if (loc === undefined) loc = p._u[k] = gl.getUniformLocation(p, k);
              if (loc === null) continue; const v = U[k];
              if (typeof v === 'number') gl.uniform1f(loc, v);
              else if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
              else if (v.length === 2) gl.uniform2fv(loc, v); else if (v.length === 3) gl.uniform3fv(loc, v); else if (v.length === 4) gl.uniform4fv(loc, v);
            }
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          },
        };
        const loop = (ts) => {
          rafId = 0;
          if (!visible) { last = null; return; }
          const dt = last ? Math.min((ts - last) / 1000, 0.05) : 1 / 60; last = ts; time += dt;
          if (st) scene.frame(time, dt, st);
          rafId = raf(loop);
        };
        const kick = () => { if (!rafId && ready) rafId = raf(loop); };
        self.onmessage = async (e) => {
          const m = e.data;
          try {
            if (m.t === 'init') {
              canvas = m.canvas; VSF = m.VS; COM = m.COMMON;
              gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
              if (!gl) { self.postMessage({ t: 'nogl' }); return; }
              S.floatOK = !!gl.getExtension('EXT_color_buffer_float');
              const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
              gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
              gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
              scene = await (0, eval)('(' + m.scene + ')')(gl, S, program, m.init);
              ready = true; self.postMessage({ t: 'ready' }); kick();
            } else if (m.t === 'size') { S.w = canvas.width = m.w; S.h = canvas.height = m.h; S.dpr = m.dpr; kick(); }
            else if (m.t === 's') { st = m.s; kick(); }
            else if (m.t === 'vis') { visible = m.v; if (visible) kick(); }
          } catch (err) { self.postMessage({ t: 'error', msg: String((err && err.message) || err) }); }
        };
      }

      class WorkerHost {
        static supported() { return typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof Blob !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype; }
        constructor(canvas, { dpr = 1.5 } = {}) {
          this.c = canvas; this.dprMax = dpr; this.onResize = []; this.section = canvas.closest('section'); this.ok = true;
          this.pointer = { x: .5, y: .5, inside: false };
          const sec = this.section;
          sec.addEventListener('pointermove', (e) => {
            const r = canvas.getBoundingClientRect();
            this.pointer.x = (e.clientX - r.left) / r.width; this.pointer.y = 1 - (e.clientY - r.top) / r.height;
            this.pointer.inside = true; this.onPointer && this.onPointer(this.pointer, e);
          });
          sec.addEventListener('pointerleave', () => { this.pointer.inside = false; this.onLeave && this.onLeave(); });
          sec.addEventListener('pointerdown', (e) => { this.onDown && this.onDown(this.pointer, e); });
          const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
          this.w = Math.max(2, Math.round(canvas.clientWidth * d)); this.h = Math.max(2, Math.round(canvas.clientHeight * d)); this.dpr = d;
        }
        start(scene, init, transfer, getState) {
          const off = this.c.transferControlToOffscreen();
          const url = URL.createObjectURL(new Blob(['(' + workerMain.toString() + ')();'], { type: 'text/javascript' }));
          const w = this.w8 = new Worker(url);
          const fail = (msg) => { console.error('[fx worker]', msg); this.section.classList.remove('gl-on'); this.section.classList.add('no-gl'); };
          w.onmessage = (e) => { const m = e.data; if (m.t === 'ready') { this.section.classList.add('gl-on'); URL.revokeObjectURL(url); } else if (m.t === 'nogl' || m.t === 'error') fail(m.msg || 'no webgl2'); };
          w.onerror = (e) => fail(e.message || 'worker error');
          w.postMessage({ t: 'init', canvas: off, VS, COMMON, scene: scene.toString(), init }, [off].concat(transfer || []));
          w.postMessage({ t: 'size', w: this.w, h: this.h, dpr: this.dpr });
          this.getState = getState; this.push();
          new ResizeObserver(() => this.resize()).observe(this.c);
          const vis = () => { const r = this.c.getBoundingClientRect(); return !document.hidden && r.bottom > -80 && r.top < innerHeight + 80; };
          new IntersectionObserver(([e]) => w.postMessage({ t: 'vis', v: e.isIntersecting && !document.hidden }), { rootMargin: '80px' }).observe(this.c);
          document.addEventListener('visibilitychange', () => w.postMessage({ t: 'vis', v: vis() }));
        }
        resize() {
          const d = Math.min(window.devicePixelRatio || 1, this.dprMax);
          const w = Math.max(2, Math.round(this.c.clientWidth * d)), h = Math.max(2, Math.round(this.c.clientHeight * d));
          if (w === this.w && h === this.h) return;
          this.w = w; this.h = h; this.dpr = d;
          this.w8 && this.w8.postMessage({ t: 'size', w, h, dpr: d });
          this.onResize.forEach((f) => f(w, h)); this.push();
        }
        push() { if (!this.w8 || !this.getState) return; const s = this.getState(), k = JSON.stringify(s); if (k !== this._k) { this._k = k; this.w8.postMessage({ t: 's', s }); } }
      }
      return { Stage, WorkerHost, reduce };
    })();

    const { Stage, reduce } = FX;

    (async function particleFooter() {
      const sec = root;
      const h2 = sec.querySelector('.say h2');
      const canvas = sec.querySelector('canvas');

      const wrapWords = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((t) => {
              if (!t) return;
              if (/^\s+$/.test(t)) { frag.append(t); return; }
              const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.append(s);
            });
            n.replaceWith(frag);
          } else if (n.classList && n.classList.contains('hi')) n.classList.add('w');
        });
      };
      wrapWords(h2);
      const words = [...h2.querySelectorAll('.w')];
      const fades = sec.querySelectorAll('.say p, .cta, .cols > *, .legal');

      let introDone = reduce, nap = 0;
      const napSoon = () => { clearTimeout(nap); nap = setTimeout(() => gsap.ticker.sleep(), 2600); };
      ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel', 'focusin'].forEach((ev) =>
        window.addEventListener(ev, () => { gsap.ticker.wake(); if (introDone) napSoon(); }, { passive: true, capture: true }));
      sec.addEventListener('pointerleave', () => { gsap.ticker.wake(); if (introDone) napSoon(); });
      const stOff = () => { if (window.ScrollTrigger && ScrollTrigger.getAll().length === 0) ScrollTrigger.disable(); };
      if (document.readyState === 'complete') stOff(); else window.addEventListener('load', stOff);
      if (reduce) napSoon();

      const intro = { p: reduce ? 1 : 0 };
      if (!reduce) {
        gsap.set(words, { color: '#2c2c2c' });
        const tl = gsap.timeline({ delay: .15, onComplete: () => { introDone = true; napSoon(); } });
        tl.to(intro, { p: 1, duration: 4.2, ease: 'power1.inOut' }, 0)
          .from(fades, { autoAlpha: 0, y: 12, duration: 1, ease: 'expo.out', stagger: .06 }, 1.1);
        words.forEach((w, i) => {
          const hi = w.classList.contains('hi');
          const at = 2.6 + i * .13;
          tl.to(w, { color: '#ffffff', duration: .4, ease: 'power2.out' }, at);
          if (!hi) tl.to(w, { color: '#8d8d8d', duration: 1.1, ease: 'power2.inOut' }, at + .55);
        });
      }

      const yieldNow = () => (window.scheduler && scheduler.yield) ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));

      const useWorker = !reduce && !!FX.WorkerHost && FX.WorkerHost.supported() && !/[?&]fx=main\b/.test(location.search);
      const S = useWorker ? new FX.WorkerHost(canvas, { dpr: 1.5 }) : new Stage(canvas, { dpr: 1.5 });
      if (!S.ok) return;

      const img = new Image(); img.decoding = 'async'; img.src = '/assets/images/updraft-pf-kite-hill.webp';
      await img.decode();
      const SW = 1400, SH = 700;
      const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
      const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, SW, SH);
      const px = new Uint8ClampedArray(SW * SH * 4);
      for (let y0 = 0; y0 < SH; y0 += 140) { px.set(cx.getImageData(0, y0, SW, Math.min(140, SH - y0)).data, y0 * SW * 4); await yieldNow(); }

      const CR = [[0, 610], [150, 575], [250, 545], [330, 532], [420, 535], [520, 550], [640, 580], [800, 615], [1000, 650],
        [1200, 690], [1400, 725], [1600, 760], [1774, 790]].map(([a, b]) => [a / 1774, b / 887]);
      const crest = (u) => { for (let i = 1; i < CR.length; i++) if (u <= CR[i][0]) {
        const t = (u - CR[i - 1][0]) / (CR[i][0] - CR[i - 1][0]); return CR[i - 1][1] + t * (CR[i][1] - CR[i - 1][1]); } return CR[CR.length - 1][1]; };
      const K = { hand: [.211, .489], anchor: [.774, .103], feet: .6, head: .475, kiteTop: .035, figX: .19 };
      const cdfF = new Float64Array(SW * SH), cdfD = new Float64Array(SW * SH);
      let tF = 0, tD = 0;
      const crestX = new Float64Array(SW);
      for (let x = 0; x < SW; x++) { const u = x / SW; crestX[x] = crest(u) - ((u > .165 && u < .225) ? .004 : .03); }
      for (let y = 0; y < SH; y++) {
        const v = y / SH, fade = 1 - smooth(.78, 1, v);
        for (let x = 0; x < SW; x++) {
          const i = y * SW + x, L = px[i * 4] / 255;
          const fig = L > .12 && v < crestX[x];
          if (fig) tF += Math.pow(L, 1.2); else tD += Math.pow(Math.max(L - .05, 0), 1.7) * fade;
          cdfF[i] = tF; cdfD[i] = tD;
        }
        if ((y & 15) === 15) await yieldNow();
      }
      function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
      const pick = (cdf, tot) => { const r = Math.random() * tot; let lo = 0, hi = cdf.length - 1;
        while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < r) lo = m + 1; else hi = m; } return lo; };

      const small = innerWidth < 720;
      const NF = small ? 5200 : 9500, ND = small ? 26000 : 54000, NS = small ? 220 : 420;
      const N = NF + ND + NS, side = Math.ceil(Math.sqrt(N));
      const data = new Float32Array(side * side * 4);
      let k = 0;
      const put = (u, v, type, lum) => { data[k++] = u; data[k++] = v; data[k++] = type + Math.min(lum, .999); data[k++] = Math.random(); };
      for (let n = 0; n < NF; n++) { if ((n & 4095) === 4095) await yieldNow(); const i = pick(cdfF, tF); put((i % SW + Math.random()) / SW, ((i / SW | 0) + Math.random()) / SH, 0, px[i * 4] / 255); }
      for (let n = 0; n < ND; n++) { if ((n & 4095) === 4095) await yieldNow(); const i = pick(cdfD, tD); put((i % SW + Math.random()) / SW, ((i / SW | 0) + Math.random()) / SH, 1, px[i * 4] / 255); }
      for (let n = 0; n < NS; n++) put(Math.random(), Math.pow(Math.random(), 1.3) * .62, 2, Math.random());
      for (let n = N; n < side * side; n++) put(-9, -9, 3, 0);

      const REST = `
uniform vec2 uRes, uOrigin, uHand, uAnchor, uAnchorN, uRot; uniform float uImgW, uDuneSX, uS, uKS, uHandU, uAnchorU;
vec2 rot2(vec2 v){ return vec2(uRot.x * v.x - uRot.y * v.y, uRot.y * v.x + uRot.x * v.y); }
vec2 restPos(vec4 d){
  float type = floor(d.z);
  if (type > 1.5) return d.xy * uRes;
  vec2 uv = d.xy;
  if (type > .5) uv.x = .5 + (uv.x - .5) * uDuneSX;
  vec2 p = uOrigin + uv * vec2(uImgW, uImgW * .5);
  if (type < .5 && uv.x > uHandU) {
    if (uv.x < uAnchorU) p = uHand + rot2(p - uHand) * uS;
    else p = uAnchorN + rot2(p - uAnchor) * uKS;
  }
  return p;
}`;

      const SIM_FS = REST + `
uniform sampler2D uData, uState; uniform vec2 uPtr; uniform float uDt, uRad, uForce;
void main(){
  ivec2 tc = ivec2(gl_FragCoord.xy);
  vec4 d = texelFetch(uData, tc, 0), s = texelFetch(uState, tc, 0);
  vec2 q = restPos(d) + s.xy - uPtr; float r = length(q);
  vec2 dir = r > .01 ? q / r : vec2(0., -1.);
  dir = normalize(dir + vec2(-dir.y, dir.x) * (d.w - .5) * .9);
  float f = exp(-r * r / (uRad * uRad)) * uForce * (.55 + .9 * d.w);
  vec2 acc = dir * f - 36. * s.xy - 4.6 * s.zw;
  vec2 v = s.zw + acc * uDt;
  o = vec4(s.xy + v * uDt, v);
}`;

      const VS = `#version 300 es
precision highp float;
uniform sampler2D uData, uState; uniform float uSide, uTime, uIntro, uDpr, uTextTop, uSim, uRad, uForce; uniform vec2 uPtr;
out float vA; out float vS; out vec3 vCol;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
${REST}
void main(){
  int side = int(uSide); ivec2 tc = ivec2(gl_VertexID % side, gl_VertexID / side);
  vec4 d = texelFetch(uData, tc, 0);
  float type = floor(d.z), lum = fract(d.z), sd = d.w, t = uTime;
  if (type > 2.5) { gl_Position = vec4(2., 2., 0., 1.); gl_PointSize = 0.; vA = 0.; vCol = vec3(0.); return; }
  vec2 p = restPos(d);
  float a, size;
  vec3 col;
  float sc = clamp(uImgW / 1500., .55, 1.4);
  if (type < .5) {
    p += (vec2(noise(vec2(sd * 91., t * .9)), noise(vec2(sd * 57. + 4., t * .9))) - .5) * 1.6 * sc;
    float f = clamp((d.x - uHandU) / (uAnchorU - uHandU), 0., 1.);
    float kw = max(uKS, .45);
    p += pow(f, 1.4) * vec2(sin(t * .7) * 7. + sin(t * 1.9) * 2., cos(t * .55) * 10. + sin(t * 1.3) * 3.) * sc * kw;
    float tail = smoothstep(uAnchorU + .03, .99, d.x);
    p.y += tail * sin(d.x * 70. - t * 3.2) * 5. * sc * kw;
    a = (.28 + .72 * lum) * (.72 + .28 * sin(t * (1.6 + 3. * sd) + sd * 60.));
    size = 1.05 + .55 * lum;
    float isKite = smoothstep(uAnchorU - .04, uAnchorU + .03, d.x);
    float isString = smoothstep(uHandU, uHandU + .05, d.x) * (1. - isKite);
    vec3 figCol = mix(vec3(0.92, 0.84, 0.72), vec3(1.0, 0.96, 0.88), lum);
    vec3 strCol = mix(vec3(0.95, 0.76, 0.52), vec3(1.0, 0.90, 0.72), sd);
    vec3 kiteCol = mix(vec3(1.0, 0.38, 0.22), vec3(1.0, 0.76, 0.32), smoothstep(0., 1., tail + sd * .35));
    col = mix(figCol, strCol, isString);
    col = mix(col, kiteCol, isKite);
  } else if (type < 1.5) {
    float ph = fract(t * (.035 + .05 * sd) + sd * 13.7);
    p.x += (ph - .5) * uImgW * (.018 + .02 * fract(sd * 7.3));
    p.y += (noise(vec2(p.x * .02, t * .4 + sd)) - .5) * 2.2 * sc;
    a = (.15 + .72 * lum * lum) * sin(3.14159 * ph);
    size = .95 + .9 * lum;
    vec3 deepSand = vec3(0.56, 0.30, 0.20);
    vec3 warmGold = vec3(0.96, 0.66, 0.36);
    vec3 crestLight = vec3(1.0, 0.84, 0.58);
    col = mix(deepSand, warmGold, smoothstep(.08, .65, lum + (sd - .5) * .25));
    col = mix(col, crestLight, smoothstep(.72, 1.0, lum) * .7);
  } else {
    p.x = mod(p.x + t * (2. + 4. * sd), uRes.x);
    a = (.16 + .58 * lum) * (.5 + .5 * sin(t * (.7 + 2. * sd) + sd * 40.));
    size = 1. + lum * .9;
    col = mix(vec3(0.74, 0.84, 1.0), vec3(1.0, 0.88, 0.68), step(.45, sd));
  }
  float delay = sd * .38 + (type < .5 ? .22 : 0.) + (type > 1.5 ? .3 : 0.);
  float e = smoothstep(delay, delay + .5, uIntro); e = e * e * (3. - 2. * e);
  vec2 from = vec2(hash(vec2(sd, 1.7)), hash(vec2(sd, 9.1))) * uRes * vec2(1.3, 1.1) - uRes * vec2(.15, .05);
  vec2 bend = vec2(hash(vec2(sd, 3.3)) - .5, hash(vec2(sd, 5.5)) - .5) * 260. * sin(3.14159 * e);
  vec2 off;
  if (uSim > .5) off = texelFetch(uState, tc, 0).xy;
  else { vec2 q = p - uPtr; float r = length(q); off = r > .01 ? q / r * exp(-r * r / (uRad * uRad)) * uForce / 36. : vec2(0.); }
  p = mix(from, p, e) + bend + off * e;
  float pushGlow = min(length(off) * .025, 1.);
  col = mix(col, vec3(1.0, 0.86, 0.56), pushGlow * .55);
  a *= mix(.35, 1., e) * (1. + min(length(off) * .03, 1.2));
  a *= mix(1., .22, smoothstep(uTextTop - 110., uTextTop + 40., p.y));
  vS = size * uDpr; vA = a; vCol = col;
  gl_PointSize = max(vS, 1.);
  gl_Position = vec4(p.x / uRes.x * 2. - 1., 1. - p.y / uRes.y * 2., 0., 1.);
}`;
      const FS = `#version 300 es
precision highp float;
in float vA; in float vS; in vec3 vCol; out vec4 o;
void main(){
  float r = length(gl_PointCoord - .5);
  float m = vS < 2. ? 1. : smoothstep(.5, .15, r);
  o = vec4(vCol * (vA * m), 1.);
}`;

      const L = { W: 1, H: 1, imgW: 1, ox: 0, oy: 0, duneSX: 1, textTop: 1, hand: [0, 0], anchor: [0, 0], anchorN: [0, 0], rot: [1, 0], s: 1, ks: 1 };
      const colsEl = sec.querySelector('.cols'), sayEl = sec.querySelector('.say');
      function layout() {
        const r = sec.getBoundingClientRect(); const W = r.width, H = r.height;
        const mobile = W < 720;
        const sayTop = sayEl.getBoundingClientRect().top - r.top, colsTop = colsEl.getBoundingClientRect().top - r.top;
        let imgW, ox, feet;
        const top = Math.max(mobile ? 44 : 40, H * (mobile ? .055 : .045));
        if (mobile) {
          feet = sayTop - Math.max(56, H * .066);
          imgW = Math.min(W * 2.6, (feet - top - 40) / ((K.feet - K.head) * .5));
          ox = W * .3 - K.hand[0] * imgW;
        } else {
          feet = colsTop - Math.max(150, H * .21);
          imgW = Math.min(W * 1.02, (feet - top) / ((K.feet - K.kiteTop) * .5));
          ox = W / 2 - imgW * .5;
          if (imgW < W * .8) ox = W * .06 - K.figX * imgW + (W * .8 - imgW) * .1;
        }
        const oy = feet - K.feet * imgW * .5;
        const hand = [ox + K.hand[0] * imgW, oy + K.hand[1] * imgW * .5];
        const anchor = [ox + K.anchor[0] * imgW, oy + K.anchor[1] * imgW * .5];
        let anchorN = anchor;
        if (mobile) anchorN = [Math.min(W * .7, W - 120), top + 34];
        const ov = [anchor[0] - hand[0], anchor[1] - hand[1]], nv = [anchorN[0] - hand[0], anchorN[1] - hand[1]];
        const s = Math.hypot(...nv) / Math.hypot(...ov), th = Math.atan2(nv[1], nv[0]) - Math.atan2(ov[1], ov[0]);
        Object.assign(L, { W, H, imgW, ox, oy, hand, anchor, anchorN, s, rot: [Math.cos(th), Math.sin(th)], ks: mobile ? Math.min(1, s * 1.5) : 1,
          textTop: mobile ? sayTop - 6 : colsTop - 24, duneSX: Math.max(1, W * 1.04 / imgW) });
      }
      layout();
      S.onResize.push(layout);
      document.fonts && document.fonts.ready.then(() => { layout(); S.push && S.push(); });

      const ptr = { x: -999, y: -999, on: 0 };
      const qx = gsap.quickTo(ptr, 'x', { duration: .5, ease: 'power3' }), qy = gsap.quickTo(ptr, 'y', { duration: .5, ease: 'power3' });
      S.onPointer = (p) => {
        const x = p.x * L.W, y = (1 - p.y) * L.H;
        if (ptr.on < .01) { gsap.set(ptr, { x, y }); qx(x); qy(y); } else { qx(x); qy(y); }
        gsap.to(ptr, { on: 1, duration: .35, overwrite: 'auto' });
      };
      S.onLeave = () => gsap.to(ptr, { on: 0, duration: .8, ease: 'power2.out', overwrite: 'auto' });

      const state = () => ({ L, ptr: { x: ptr.x, y: ptr.y, on: ptr.on }, intro: intro.p });
      const init = { side, N, data, SIM_FS, VS, FS, handU: K.hand[0] + .003, anchorU: K.anchor[0] };
      if (useWorker) {
        S.start(particleScene, init, [data.buffer], state);
        gsap.ticker.add(() => S.push());
      } else {
        const scene = await particleScene(S.gl, S, (fs, vs) => S.programAsync(fs, vs), init);
        sec.classList.add('gl-on');
        S.start((t, dt) => scene.frame(t, dt, state()));
      }
    })().catch((e) => { console.error(e); root.classList.add('no-gl'); });

    async function particleScene(gl, S, program, init) {
      const { side, N, data, SIM_FS, VS, FS, handU, anchorU } = init;
      const dataTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, dataTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, side, side, 0, gl.RGBA, gl.FLOAT, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      const uData = { tex: dataTex };
      const sim = S.floatOK ? await program(SIM_FS) : null;
      const pp = sim ? S.pingpong(side, side) : null;
      const pts = await program(FS, VS);
      const vao = gl.createVertexArray();
      const locs = {};
      const setU = (name, v) => { let l = locs[name]; if (l === undefined) l = locs[name] = gl.getUniformLocation(pts, name);
        if (l === null) return; if (typeof v === 'number') gl.uniform1f(l, v); else gl.uniform2fv(l, v); };
      gl.clearColor(11 / 255, 11 / 255, 11 / 255, 1);
      return {
        frame(t, dt, st) {
          const L = st.L, ptr = st.ptr;
          const setGeo = (f) => { f('uHand', L.hand); f('uAnchor', L.anchor); f('uAnchorN', L.anchorN); f('uRot', L.rot);
            f('uS', L.s); f('uKS', L.ks); f('uHandU', handU); f('uAnchorU', anchorU); };
          const rad = Math.max(70, Math.min(150, L.W * .078));
          const force = 36 * rad * .5 * ptr.on;
          const P = [ptr.x, ptr.y];
          if (sim) {
            const U = { uData, uState: pp.read, uRes: [L.W, L.H], uOrigin: [L.ox, L.oy], uImgW: L.imgW, uDuneSX: L.duneSX,
              uPtr: P, uDt: Math.min(dt, 1 / 30), uRad: rad, uForce: force };
            setGeo((k, v) => { U[k] = v; });
            S.draw(sim, U, pp.write);
            pp.swap();
          }
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, S.w, S.h);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(pts);
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dataTex); gl.uniform1i(gl.getUniformLocation(pts, 'uData'), 0);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sim ? pp.read.tex : dataTex); gl.uniform1i(gl.getUniformLocation(pts, 'uState'), 1);
          setU('uSide', side); setU('uTime', t); setU('uIntro', st.intro * 1.2); setU('uDpr', S.dpr); setU('uTextTop', L.textTop);
          setU('uSim', sim ? 1 : 0); setU('uRad', rad); setU('uForce', force); setU('uPtr', P);
          setU('uRes', [L.W, L.H]); setU('uOrigin', [L.ox, L.oy]); setU('uImgW', L.imgW); setU('uDuneSX', L.duneSX);
          setGeo(setU);
          gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
          gl.bindVertexArray(vao);
          gl.drawArrays(gl.POINTS, 0, N);
          gl.bindVertexArray(null);
          gl.disable(gl.BLEND);
        },
      };
    }
  }

  var tries = 0;
  function whenReady() {
    if (window.gsap && document.querySelector('.uichemy-particle-footer-1')) { boot(); return; }
    if (++tries > 240) { console.error('[updraft-pf] GSAP not available; showing static fallback'); var r = document.querySelector('.uichemy-particle-footer-1'); if (r) r.classList.add('no-gl'); return; }
    setTimeout(whenReady, 25);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady); else whenReady();
})();
