import { TopNav } from '../components/TopNav';
import { PrimaryButton } from '../components/PrimaryButton';
import { FeatureCard } from '../components/FeatureCard';
import { PricingCard } from '../components/PricingCard';
import { useEffect } from 'react';

export function LandingPage() {
  useEffect(() => {
    const canvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const glRaw = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

    if (!glRaw) {
      console.warn('WebGL not supported');
      return;
    }
    
    const gl = glRaw as WebGLRenderingContext;

    // Vertex shader
    const VS = `
      attribute vec2 a_pos;
      void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
    `;

    // Fragment shader - Black Metallic Pleats
    const FS = `
      precision highp float;
      uniform float u_time;
      uniform vec2  u_res;

      #define PI  3.14159265358979
      #define TAU 6.28318530717959

      #define NUM_FOLDS  18.0
      #define SPEED       0.18
      #define SHADOW_STR  0.93

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float smoothNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i),           hash(i + vec2(1,0)), u.x),
          mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) {
          v += a * smoothNoise(p);
          p  = p * 2.03 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res;
        float t = u_time * SPEED;

        float foldU = uv.x * NUM_FOLDS;

        float sway =  sin(t * 0.70 + uv.x * 0.90 * TAU) * 0.18
                    + sin(t * 0.40 + uv.x * 0.45 * TAU + 1.3) * 0.09;

        float vWarp = sin(uv.y * PI * 2.5 + t * 0.60 + uv.x * 4.0) * 0.12
                    + sin(uv.y * PI * 1.2 + t * 0.35) * 0.08;

        foldU += vWarp + sway * NUM_FOLDS;

        float raw      = fract(foldU);
        float centered = raw * 2.0 - 1.0;
        float foldLit  = pow(1.0 - abs(centered), 0.6);

        float waveX = uv.x - uv.y * 0.18;
        float wT    = t * 0.55;
        float sh1   = sin(waveX * PI * 1.10 + wT) * 0.5 + 0.5;
        float sh2   = sin(waveX * PI * 0.60 + wT * 0.7 + 1.8) * 0.5 + 0.5;
        float shadow = pow(sh1 * sh2, 0.8);

        vec3 colPeak  = vec3(0.22, 0.23, 0.27);
        vec3 colMid   = vec3(0.09, 0.10, 0.13);
        vec3 colBlack = vec3(0.00, 0.00, 0.01);

        vec3 col = mix(colBlack, colPeak, foldLit);

        col = mix(col, colBlack, (1.0 - shadow) * SHADOW_STR);

        col += colMid * (0.5 + 0.5 * sin(t * 0.3 + uv.x * 0.8)) * 0.05;

        float cW  = 0.028;
        float crease = smoothstep(cW, 0.0, abs(centered));
        vec3 creaseCol = vec3(
          pow(1.0 - abs(fract(foldU - 0.012) * 2.0 - 1.0), 18.0) * 0.50,
          pow(foldLit, 28.0) * 0.25,
          pow(1.0 - abs(fract(foldU + 0.012) * 2.0 - 1.0), 18.0) * 0.60
        );
        float cMask = smoothstep(0.0, cW * 2.0, crease) * (0.3 + 0.7 * shadow);
        col = mix(col, col + creaseCol, cMask * 0.80);

        col += fbm(uv * vec2(60.0, 80.0) + t * 0.1) * 0.022 * foldLit;

        float vig = 1.0 - smoothstep(0.25, 1.0,
                    length((uv - 0.5) * vec2(1.2, 1.4)));
        col *= 0.35 + 0.65 * vig;

        col = pow(clamp(col, 0.0, 1.0), vec3(0.88));

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(src: string, type: number) {
      const s = gl!.createShader(type);
      if (!s) return null;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
        console.error(gl!.getShaderInfoLog(s));
        return null;
      }
      return s;
    }

    const prog = gl.createProgram();
    if (!prog) return;

    const vShader = compile(VS, gl.VERTEX_SHADER);
    const fShader = compile(FS, gl.FRAGMENT_SHADER);
    if (!vShader || !fShader) return;

    gl.attachShader(prog, vShader);
    gl.attachShader(prog, fShader);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER,
      new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]),
      gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes  = gl.getUniformLocation(prog, 'u_res');

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = canvas.offsetWidth  * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener('resize', resize);
    resize();

    let start: number | null = null;
    function frame(ts: number) {
      if (!start) start = ts;
      const t = (ts - start) / 1000;

      gl.useProgram(prog);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Socratiq Loop Animation
  useEffect(() => {
    const canvas = document.getElementById('loop-canvas') as HTMLCanvasElement;
    const wrap = canvas?.parentElement;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cardEls = [
      document.getElementById('card-0'),
      document.getElementById('card-1'),
      document.getElementById('card-2'),
    ];

    if (cardEls.some(el => !el)) return;

    let W = 0, H = 0, cardCenters: Array<{x: number; y: number}> = [], activeCard = -1;

    const NUM_PARTICLES = 7;
    const TRAIL_LENGTH = 28;
    const BASE_SPEED = 0.0018;
    const SPEED_VARIANCE = 0.0012;
    const DOT_SIZE = 3.5;
    const GLOW_RADIUS = 3.5;
    const PATH_LIFT = 80;
    const CARD_DETECT_R = 60;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = wrap!.offsetWidth;
      H = wrap!.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.scale(dpr, dpr);
      measureCards();
    }

    function measureCards() {
      const sRect = wrap!.getBoundingClientRect();
      cardCenters = cardEls.map(el => {
        const r = el!.getBoundingClientRect();
        return {
          x: r.left - sRect.left + r.width / 2,
          y: r.top - sRect.top + r.height * 0.28,
        };
      });
    }

    interface Particle {
      progress: number;
      trail: Array<{x: number; y: number}>;
      size: number;
      speed: number;
    }

    const particles: Particle[] = Array.from({ length: NUM_PARTICLES }, (_, i) => ({
      progress: i / NUM_PARTICLES,
      trail: [],
      size: DOT_SIZE + Math.random() * 2,
      speed: BASE_SPEED + Math.random() * SPEED_VARIANCE,
    }));

    function cubicBez(p0: {x: number; y: number}, p1: {x: number; y: number}, p2: {x: number; y: number}, p3: {x: number; y: number}, t: number) {
      const m = 1 - t;
      return {
        x: m*m*m*p0.x + 3*m*m*t*p1.x + 3*m*t*t*p2.x + t*t*t*p3.x,
        y: m*m*m*p0.y + 3*m*m*t*p1.y + 3*m*t*t*p2.y + t*t*t*p3.y,
      };
    }

    function getPathPoint(t: number) {
      if (cardCenters.length < 3) return { x: 0, y: 0 };
      const [A, B, C] = cardCenters;
      const cp1 = { x: A.x + (B.x - A.x) * 0.5, y: A.y - PATH_LIFT };
      const cp2 = { x: B.x - (B.x - A.x) * 0.5, y: A.y - PATH_LIFT };
      const cp3 = { x: B.x + (C.x - B.x) * 0.5, y: C.y - PATH_LIFT };
      const cp4 = { x: C.x - (C.x - B.x) * 0.5, y: C.y - PATH_LIFT };
      if (t <= 0.5) return cubicBez(A, cp1, cp2, B, t * 2);
      return cubicBez(B, cp3, cp4, C, (t - 0.5) * 2);
    }

    function setActiveCard(idx: number) {
      cardEls.forEach((c, i) => {
        if (c) {
          if (i === idx) c.classList.add('loop-active');
          else c.classList.remove('loop-active');
        }
      });
    }

    function drawGuidePath() {
      if (!ctx) return;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const pt = getPathPoint(i / 120);
        if (i === 0) {
          ctx.moveTo(pt.x, pt.y);
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function frame() {
      ctx!.clearRect(0, 0, W, H);
      if (!cardCenters.length) {
        requestAnimationFrame(frame);
        return;
      }

      drawGuidePath();

      let newActive = -1;

      particles.forEach(p => {
        p.progress = (p.progress + p.speed) % 1;
        const pt = getPathPoint(p.progress);

        p.trail.push({ x: pt.x, y: pt.y });
        if (p.trail.length > TRAIL_LENGTH) p.trail.shift();

        cardCenters.forEach((c, i) => {
          if (Math.hypot(pt.x - c.x, pt.y - c.y) < CARD_DETECT_R) newActive = i;
        });

        for (let j = 1; j < p.trail.length; j++) {
          const pct = j / p.trail.length;
          ctx!.beginPath();
          ctx!.moveTo(p.trail[j-1].x, p.trail[j-1].y);
          ctx!.lineTo(p.trail[j].x, p.trail[j].y);
          ctx!.strokeStyle = `rgba(255,255,255,${pct * 0.55})`;
          ctx!.lineWidth = pct * p.size * 0.7;
          ctx!.lineCap = 'round';
          ctx!.stroke();
        }

        const grd = ctx!.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, p.size * GLOW_RADIUS);
        grd.addColorStop(0, 'rgba(255,255,255,0.95)');
        grd.addColorStop(0.35, 'rgba(255,255,255,0.4)');
        grd.addColorStop(1, 'rgba(255,255,255,0)');
        ctx!.beginPath();
        ctx!.arc(pt.x, pt.y, p.size * GLOW_RADIUS, 0, Math.PI * 2);
        ctx!.fillStyle = grd;
        ctx!.fill();

        ctx!.beginPath();
        ctx!.arc(pt.x, pt.y, p.size, 0, Math.PI * 2);
        ctx!.fillStyle = '#ffffff';
        ctx!.fill();
      });

      if (newActive !== activeCard) {
        activeCard = newActive;
        setActiveCard(activeCard);
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    resize();
    setTimeout(measureCards, 200);
    requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Neural Network Canvas Animation
  useEffect(() => {
    const canvas = document.getElementById('sa-neural-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0;
    const NUM_NODES = 38;
    const MAX_DIST = 160;
    const PULSE_SPEED = 0.004;

    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      bright: number;
      phase: number;
    }

    interface Pulse {
      ax: number;
      ay: number;
      bx: number;
      by: number;
      t: number;
    }

    let nodes: Node[] = [];
    let pulses: Pulse[] = [];

    function buildNodes() {
      nodes = Array.from({ length: NUM_NODES }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: 2 + Math.random() * 3,
        bright: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
      }));
      pulses = [];
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = parent!.offsetWidth;
      H = parent!.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.scale(dpr, dpr);
      buildNodes();
    }

    window.addEventListener('resize', resize);
    resize();

    const pulseInterval = setInterval(() => {
      if (nodes.length < 2) return;
      const a = Math.floor(Math.random() * nodes.length);
      let b = Math.floor(Math.random() * nodes.length);
      while (b === a) b = Math.floor(Math.random() * nodes.length);
      const na = nodes[a], nb = nodes[b];
      const dist = Math.hypot(na.x - nb.x, na.y - nb.y);
      if (dist < MAX_DIST) {
        pulses.push({ ax: na.x, ay: na.y, bx: nb.x, by: nb.y, t: 0 });
      }
    }, 320);

    function frame() {
      ctx!.clearRect(0, 0, W, H);

      const bg = ctx!.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, W * 0.7);
      bg.addColorStop(0, 'rgba(10, 35, 50, 1)');
      bg.addColorStop(0.5, 'rgba(4, 15, 22, 1)');
      bg.addColorStop(1, 'rgba(1, 5, 8, 1)');
      ctx!.fillStyle = bg;
      ctx!.fillRect(0, 0, W, H);

      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        n.phase += 0.012;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.18;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(120,180,220,${alpha})`;
            ctx!.lineWidth = 0.6;
            ctx!.stroke();
          }
        }
      }

      pulses = pulses.filter(p => p.t <= 1);
      pulses.forEach(p => {
        p.t += PULSE_SPEED * 3;
        const x = p.ax + (p.bx - p.ax) * p.t;
        const y = p.ay + (p.by - p.ay) * p.t;
        const grd = ctx!.createRadialGradient(x, y, 0, x, y, 7);
        grd.addColorStop(0, 'rgba(180,230,255,0.9)');
        grd.addColorStop(0.5, 'rgba(100,180,240,0.3)');
        grd.addColorStop(1, 'rgba(100,180,240,0)');
        ctx!.beginPath();
        ctx!.arc(x, y, 7, 0, Math.PI * 2);
        ctx!.fillStyle = grd;
        ctx!.fill();
      });

      nodes.forEach(n => {
        const glow = 0.55 + 0.45 * Math.sin(n.phase);
        const halo = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5);
        halo.addColorStop(0, `rgba(160,220,255,${glow * 0.35})`);
        halo.addColorStop(1, 'rgba(160,220,255,0)');
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r * 5, 0, Math.PI * 2);
        ctx!.fillStyle = halo;
        ctx!.fill();
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(200,235,255,${glow * n.bright})`;
        ctx!.fill();
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      clearInterval(pulseInterval);
    };
  }, []);

  // Pricing Particle Field Animation
  useEffect(() => {
    const canvas = document.getElementById('sa-pricing-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0;
    const NUM = 55;

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
      phase: number;
    }

    let particles: Particle[] = [];

    function buildParticles() {
      particles = Array.from({ length: NUM }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: 0.8 + Math.random() * 1.4,
        alpha: 0.15 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = parent!.offsetWidth;
      H = parent!.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.scale(dpr, dpr);
      buildParticles();
    }

    window.addEventListener('resize', resize);
    resize();

    function frame() {
      ctx!.clearRect(0, 0, W, H);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.008;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) {
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(255,255,255,${(1 - d / 110) * 0.07})`;
            ctx!.lineWidth = 0.5;
            ctx!.stroke();
          }
        }
      }

      particles.forEach(p => {
        const pulse = p.alpha * (0.6 + 0.4 * Math.sin(p.phase));
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,255,255,${pulse})`;
        ctx!.fill();
      });

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  // CTA Radial Pulse Rings Animation
  useEffect(() => {
    const canvas = document.getElementById('sa-cta-canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0;

    interface Ring {
      r: number;
      alpha: number;
      maxR: number;
    }

    let rings: Ring[] = [];
    const SPAWN_INTERVAL = 1800;
    let lastSpawn = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = parent!.offsetWidth;
      H = parent!.offsetHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.scale(dpr, dpr);
    }

    window.addEventListener('resize', resize);
    resize();

    function frame(ts: number) {
      ctx!.clearRect(0, 0, W, H);

      if (ts - lastSpawn > SPAWN_INTERVAL) {
        rings.push({ r: 0, alpha: 0.55, maxR: Math.max(W, H) * 0.72 });
        lastSpawn = ts;
      }

      const cx = W / 2, cy = H / 2;

      rings = rings.filter(ring => ring.alpha > 0.005);
      rings.forEach(ring => {
        ring.r += 1.4;
        ring.alpha *= 0.988;

        ctx!.beginPath();
        ctx!.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx!.strokeStyle = `rgba(255,255,255,${ring.alpha * 0.18})`;
        ctx!.lineWidth = 1;
        ctx!.stroke();

        ctx!.beginPath();
        ctx!.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx!.strokeStyle = `rgba(255,255,255,${ring.alpha * 0.08})`;
        ctx!.lineWidth = 4;
        ctx!.stroke();
      });

      const grd = ctx!.createRadialGradient(cx, cy, 0, cx, cy, W * 0.5);
      grd.addColorStop(0, 'rgba(255,255,255,0.035)');
      grd.addColorStop(0.4, 'rgba(255,255,255,0.01)');
      grd.addColorStop(1, 'rgba(255,255,255,0)');
      ctx!.fillStyle = grd;
      ctx!.fillRect(0, 0, W, H);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="bg-surface-container-lowest dark text-primary scroll-smooth">
      <TopNav />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6 sm:px-8 overflow-hidden bg-black">
        {/* Black Metallic Pleats WebGL Background */}
        <canvas
          id="bg-canvas"
          className="absolute inset-0 w-full h-full"
        />

        {/* Gradient Overlay for Enhanced Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/40 pointer-events-none"></div>

        {/* Animated Floating Accent Elements */}
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-primary/8 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-secondary-fixed-dim/6 rounded-full blur-3xl animate-pulse delay-1000 pointer-events-none"></div>

        {/* Main Content */}
        <div className="relative z-10 text-center max-w-5xl flex flex-col items-center pointer-events-auto">
          {/* Animated Badge */}
          <div className="mb-8 sm:mb-10 animate-fade-in-down">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/15 backdrop-blur-sm hover:border-primary/60 hover:bg-white/10 transition-all duration-300 group cursor-default">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-widest text-white/90">Trusted by 5,000+ learners</span>
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter leading-[0.9] text-white mb-6 sm:mb-8 animate-fade-in-up drop-shadow-lg">
            Train Your Thinking, <br />
            <span className="bg-gradient-to-r from-primary via-white to-primary bg-clip-text text-transparent">Not Just Answers</span>
          </h1>

          {/* Subheading */}
          <p className="text-white/80 text-lg sm:text-xl max-w-2xl mx-auto mb-10 sm:mb-12 font-medium tracking-tight leading-relaxed animate-fade-in-up delay-100 drop-shadow-md">
            Socratiq is an AI-powered thinking coach that guides you step-by-step through DSA and Aptitude. Master the logic, not the memorization.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 animate-fade-in-up delay-200">
            <PrimaryButton to="/register" variant="primary">
              <span className="flex items-center gap-2">
                <span>Start Learning</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </span>
            </PrimaryButton>
            <PrimaryButton href="#demo" variant="secondary">
              <span className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">play_circle</span>
                <span>See Demo</span>
              </span>
            </PrimaryButton>
          </div>

          {/* Stats Row */}
          <div className="mt-16 sm:mt-20 grid grid-cols-3 gap-8 sm:gap-12 animate-fade-in-up delay-300">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-black text-primary mb-2 drop-shadow">100+</div>
              <p className="text-xs uppercase tracking-widest text-white/50 font-bold">Problems</p>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-black text-primary mb-2 drop-shadow">10+</div>
              <p className="text-xs uppercase tracking-widest text-white/50 font-bold">Topics</p>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-black text-primary mb-2 drop-shadow">4.9★</div>
              <p className="text-xs uppercase tracking-widest text-white/50 font-bold">Rating</p>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs uppercase tracking-widest text-white/30 font-bold">Scroll</span>
            <svg className="w-5 h-5 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      {/* Add CSS animations */}
      <style>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-down {
          animation: fadeInDown 0.8s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }

        .delay-100 {
          animation-delay: 0.1s;
        }

        .delay-200 {
          animation-delay: 0.2s;
        }

        .delay-300 {
          animation-delay: 0.3s;
        }

        .delay-1000 {
          animation-delay: 1s;
        }

        /* Socratiq Loop Animation Styles */
        .Socratiq-loop-section {
          position: relative;
          overflow: hidden;
        }

        #loop-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 0;
          pointer-events: none;
        }

        .Socratiq-loop-section .section-header,
        .Socratiq-loop-section .cards-grid {
          position: relative;
          z-index: 2;
        }

        .Socratiq-loop-section .card {
          transition: border-color 0.4s ease;
        }

        .Socratiq-loop-section .card.loop-active {
          border-color: rgba(255, 255, 255, 0.28);
        }

        .Socratiq-loop-section .card .card-number {
          transition: color 0.4s ease;
        }

        .Socratiq-loop-section .card.loop-active .card-number {
          color: rgba(255, 255, 255, 0.18);
        }

        .card-loop-glow {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          opacity: 0;
          transition: opacity 0.5s ease;
          pointer-events: none;
          background: radial-gradient(circle at 50% 30%, rgba(255,255,255,0.06) 0%, transparent 70%);
        }

        .Socratiq-loop-section .card.loop-active .card-loop-glow {
          opacity: 1;
        }

        /* ────────────────────────────────────────────────────────
           SECTION ENHANCEMENT ANIMATIONS
        ──────────────────────────────────────────────────────── */

        /* Shared canvas utility */
        .sa-canvas-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
          z-index: 0;
        }

        .sa-section {
          position: relative;
          overflow: hidden;
        }

        .sa-section > *:not(.sa-canvas-bg):not(.sa-shimmer-card) {
          position: relative;
          z-index: 2;
        }

        /* SECTION 1 — POWERFUL FEATURES: Shimmer scan line */
        .sa-feature-card {
          position: relative;
          overflow: hidden;
        }

        .sa-feature-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            105deg,
            transparent 30%,
            rgba(255,255,255,0.06) 45%,
            rgba(255,255,255,0.12) 50%,
            rgba(255,255,255,0.06) 55%,
            transparent 70%
          );
          transform: translateX(-100%);
          transition: none;
          pointer-events: none;
          z-index: 3;
        }

        .sa-feature-card:hover::after {
          animation: sa-shimmer 0.65s ease forwards;
        }

        @keyframes sa-shimmer {
          to { transform: translateX(200%); }
        }

        .sa-feature-card {
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .sa-feature-card:hover {
          border-color: rgba(255, 255, 255, 0.22) !important;
          box-shadow: 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.08);
        }

        /* SECTION 2 — REAL-TIME LEARNING: Blinking cursor */
        .sa-cursor-blink {
          display: inline-block;
          width: 2px;
          height: 1em;
          background: rgba(255,255,255,0.85);
          vertical-align: text-bottom;
          margin-left: 2px;
          animation: sa-blink 1.1s step-end infinite;
        }

        @keyframes sa-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }

        .sa-hint-card {
          animation: sa-hint-float 4s ease-in-out infinite;
        }

        @keyframes sa-hint-float {
          0%, 100% { transform: translateY(0px);   }
          50%       { transform: translateY(-8px);  }
        }

        /* SECTION 3 — WHY SocratiqAI: Neural network canvas */
        #sa-neural-canvas {
          border-radius: inherit;
        }

        /* SECTION 4 — PRICING: Particle field */
        #sa-pricing-canvas {
          /* handled by .sa-canvas-bg */
        }

        .sa-pricing-card {
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .sa-pricing-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 24px 48px rgba(0,0,0,0.5);
        }

        /* SECTION 5 — CTA: Radial pulse rings */
        #sa-cta-canvas {
          /* handled by .sa-canvas-bg */
        }

        .sa-cta-btn {
          position: relative;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .sa-cta-btn:hover {
          transform: scale(1.03);
          box-shadow: 0 0 40px rgba(255,255,255,0.15);
        }
      `}</style>

      {/* How It Works */}
      <section id="how-it-works" className="Socratiq-loop-section py-16 sm:py-16 px-6 sm:px-8 bg-gradient-to-b from-surface-container to-surface relative overflow-hidden">
        {/* Canvas for loop animation */}
        <canvas id="loop-canvas"></canvas>

        {/* Background accents */}
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary-fixed-dim/6 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-40 left-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="section-header mb-8 sm:mb-12 text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs uppercase tracking-widest text-primary font-bold mb-4">Process</span>
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white">The Socratiq Loop</h2>
            <p className="text-on-surface-variant/80 text-lg mt-4 max-w-2xl mx-auto">Learn through guided discovery, not just answers</p>
          </div>

          <div className="cards-grid grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 md:gap-6">
            {/* Step 1 */}
            <div id="card-0" className="card relative group">
              {/* Connector line (hidden on mobile) */}
              <div className="hidden md:block absolute top-24 -right-6 w-12 h-px bg-gradient-to-r from-primary/50 to-transparent"></div>
              
              <div className="relative p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-surface-container-high via-surface-container-high to-surface-container-low border border-outline-variant/20 group-hover:border-primary/40 transition-all duration-500 overflow-hidden group-hover:shadow-2xl group-hover:shadow-primary/10">
                <div className="card-loop-glow"></div>
                
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Step number */}
                <div className="card-number text-5xl sm:text-6xl font-black text-primary/20 absolute -top-4 -right-2 group-hover:text-primary/30 transition-all duration-500">01</div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-all duration-300">
                      <span className="material-symbols-outlined text-primary text-2xl">help</span>
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Ask a Question</h3>
                  <p className="text-on-surface-variant/80 leading-relaxed">
                    Submit any DSA or Aptitude problem. Socratiq doesn't just solve it; it begins a dialogue to understand your baseline.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div id="card-1" className="card relative group md:scale-105 md:z-10">
              {/* Connector line (hidden on mobile) */}
              <div className="hidden md:block absolute top-24 -right-6 w-12 h-px bg-gradient-to-r from-primary/50 to-transparent"></div>
              
              <div className="relative p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-primary/10 via-surface-container-high to-surface-container-low border border-primary/40 shadow-2xl shadow-primary/20 group-hover:border-primary/70 group-hover:shadow-3xl group-hover:shadow-primary/30 transition-all duration-500 overflow-hidden">
                <div className="card-loop-glow"></div>
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5"></div>
                
                {/* Step number */}
                <div className="card-number text-5xl sm:text-6xl font-black text-primary/30">02</div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/40 flex items-center justify-center group-hover:bg-primary/60 transition-all duration-300">
                      <span className="material-symbols-outlined text-white text-2xl">lightbulb</span>
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Learn by Thinking</h3>
                  <p className="text-white/80 leading-relaxed">
                    Instead of giving the solution, the AI provides strategic hints and asks probing questions that lead you to the breakthrough.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div id="card-2" className="card relative group">
              <div className="relative p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-surface-container-high via-surface-container-high to-surface-container-low border border-outline-variant/20 group-hover:border-primary/40 transition-all duration-500 overflow-hidden group-hover:shadow-2xl group-hover:shadow-primary/10">
                <div className="card-loop-glow"></div>
                
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Step number */}
                <div className="card-number text-5xl sm:text-6xl font-black text-primary/20 absolute -top-4 -right-2 group-hover:text-primary/30 transition-all duration-500">03</div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-all duration-300">
                      <span className="material-symbols-outlined text-primary text-2xl">trending_up</span>
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Improve Continuously</h3>
                  <p className="text-on-surface-variant/80 leading-relaxed">
                    Practice until mastery. Socratiq tracks your logical gaps and adapts future problems to strengthen your cognitive weaknesses.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>  

      {/* Key Features */}
      <section id="features" className="sa-section py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-b from-surface-container-low via-surface to-surface-container relative overflow-hidden">
        {/* Background accents */}
      {/*  <div className="absolute top-0 right-1/4 w-96 h-96 bg-secondary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>*/}
       {/*} <div className="absolute bottom-20 left-0 w-80 h-80 bg-primary/4 rounded-full blur-3xl pointer-events-none"></div> */}

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="mb-16 sm:mb-20 text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs uppercase tracking-widest text-primary font-bold mb-4">Capabilities</span>
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white">Powerful Features</h2>
            <p className="text-on-surface-variant/80 text-lg mt-4 max-w-2xl mx-auto">Everything you need to think better, faster, and smarter</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon="psychology"
              title="Socratiq AI Tutor"
              description="A specialized LLM trained to teach, not just calculate. Guided prompts for deep understanding."
            />
            <FeatureCard
              icon="trending_up"
              title="Adaptive Practice"
              description="Real-time difficulty adjustment based on how long you take to process specific hints."
            />
            <FeatureCard
              icon="insights"
              title="Progress Tracking"
              description="Visualize your thinking speed and logical accuracy across different topic domains."
            />
            <FeatureCard
              icon="lock_open"
              title="Assessment Unlock"
              description="Gain access to premium certifications only by proving mastery through thinking, not memorizing."
            />
          </div>
        </div>
      </section>

      {/* Demo Preview */}
      <section id="demo" className="py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-b from-surface via-surface-container-low to-surface-container-low relative overflow-hidden">
        {/* Background accents */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-secondary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-primary/4 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12 sm:gap-16">
            <div className="w-full md:w-1/2">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-6 sm:mb-8">
                Experience real-time guided learning
              </h2>
              <p className="text-on-surface-variant/80 text-lg mb-10 leading-relaxed">
                Watch how Socratiq breaks down a complex Dynamic Programming problem into manageable cognitive steps. It waits for you to connect the dots.
              </p>
              <div className="space-y-4 sm:space-y-5">
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center mt-1 group-hover:bg-primary/30 transition-all duration-300">
                    <span className="material-symbols-outlined text-primary text-sm">check</span>
                  </div>
                  <span className="font-medium text-white text-lg group-hover:text-primary transition-colors duration-300">Context-aware hint injection</span>
                </div>
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center mt-1 group-hover:bg-primary/30 transition-all duration-300">
                    <span className="material-symbols-outlined text-primary text-sm">check</span>
                  </div>
                  <span className="font-medium text-white text-lg group-hover:text-primary transition-colors duration-300">Pattern recognition assistance</span>
                </div>
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center mt-1 group-hover:bg-primary/30 transition-all duration-300">
                    <span className="material-symbols-outlined text-primary text-sm">check</span>
                  </div>
                  <span className="font-medium text-white text-lg group-hover:text-primary transition-colors duration-300">Real-time progress monitoring</span>
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 relative group">
              <div className="bg-gradient-to-br from-surface-container-high to-surface-container border border-outline-variant/30 rounded-2xl sm:rounded-3xl p-1 shadow-2xl group-hover:border-primary/50 group-hover:shadow-3xl group-hover:shadow-primary/20 transition-all duration-500 overflow-hidden">
                <img
                  className="rounded-2xl sm:rounded-3xl w-full grayscale group-hover:grayscale-0 transition-all duration-500 contrast-125 group-hover:scale-105 transform origin-center"
                  alt="Modern code editor interface with dark theme, showing logic flow diagrams and syntax highlighted code in a minimalist setting"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTip1Vl1dMsw9VjoHqIWrDT1HCU-YTRbqjXPU1OXm2CyXEj5Sp8lLbfp1AvEwBt0FoFuVQoY0JbR4rDOGmmhzBJSNy0k8aduM0-HD5bMpvlP7ffrbUGOqaQMMk2Th8_uMZU2eAf6avg7zCT2CONbUavAX0J3r3FmkIMmkm2dBo5wsAESEpgvtTNcmkIUQuKvEfz5thP9d9M2eZihTe3IBAReT2rRff1hMZ14oFpsn3DdlhNwTo4TT7XI-tpARyi_67GuM3ECEedmI"
                />
              </div>
              <div className="absolute -bottom-12 -left-6 sm:-bottom-16 sm:-left-8 sa-hint-card bg-gradient-to-br from-surface-bright via-surface-container-high to-surface-container-low backdrop-blur-2xl p-6 sm:p-8 rounded-2xl border border-white/30 max-w-xs sm:max-w-sm shadow-2xl hover:shadow-primary/30 hover:border-primary/50 transition-all duration-300 group-hover:-bottom-14 sm:group-hover:-bottom-20">
                <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">💡 AI Hint</p>
                <p className="text-sm text-white italic leading-relaxed font-medium">
                  "Think about the sub-problems. If we know the answer for N-1, how does it affect N?"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why SocratiqAI */}
      <section id="why" className="py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-r from-surface-container-low via-surface to-surface-container-low relative overflow-hidden">
        {/* Background accents */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-20 right-0 w-80 h-80 bg-secondary-fixed-dim/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 sm:gap-24 items-center relative z-10">
          <div>
            <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white mb-12">Why SocratiqAI?</h2>
            <div className="space-y-8 sm:space-y-10">
              <div className="flex gap-6 group cursor-pointer">
                <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-primary/20 to-primary/10 flex items-center justify-center text-primary group-hover:from-primary/40 group-hover:via-primary/30 group-hover:to-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                  <span className="material-symbols-outlined text-4xl">auto_awesome</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Guided Thinking<br />over Direct Answers</h4>
                  <p className="text-on-surface-variant/80 group-hover:text-on-surface transition-colors duration-300 leading-relaxed">
                    We don't give you the code. We give you the logic to build the code. You retain 4x more information through active retrieval.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group cursor-pointer">
                <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-primary/20 to-primary/10 flex items-center justify-center text-primary group-hover:from-primary/40 group-hover:via-primary/30 group-hover:to-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                  <span className="material-symbols-outlined text-4xl">bolt</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Adaptive<br />Difficulty</h4>
                  <p className="text-on-surface-variant/80 group-hover:text-on-surface transition-colors duration-300 leading-relaxed">
                    The system scales with you. If you're solving too fast, Socratiq introduces edge cases. If you're stuck, it simplifies the mental model.
                  </p>
                </div>
              </div>

              <div className="flex gap-6 group cursor-pointer">
                <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary/30 via-primary/20 to-primary/10 flex items-center justify-center text-primary group-hover:from-primary/40 group-hover:via-primary/30 group-hover:to-primary/20 group-hover:shadow-lg group-hover:shadow-primary/30 transition-all duration-300">
                  <span className="material-symbols-outlined text-4xl">verified</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-xl sm:text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors duration-300">Mastery-based<br />Learning</h4>
                  <p className="text-on-surface-variant/80 group-hover:text-on-surface transition-colors duration-300 leading-relaxed">
                    Progression is locked until you can explain the 'Why'. This ensures no logical gaps as you move to advanced topics.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className="bg-gradient-to-br from-surface-container-high via-surface-container to-black/40 p-1 rounded-3xl border border-outline-variant/20 overflow-hidden shadow-2xl group-hover:border-primary/40 group-hover:shadow-3xl group-hover:shadow-primary/20 transition-all duration-500">
              <canvas
                id="sa-neural-canvas"
                className="sa-canvas-bg"
                style={{position: 'relative', width: '100%', height: '100%', minHeight: '500px', borderRadius: '16px', background: '#060d12'}}
              />
            </div>
            {/* Floating accent */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500"></div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="sa-section py-16 sm:py-24 px-6 sm:px-8 bg-gradient-to-b from-surface-container-low to-surface relative overflow-hidden">
        {/* Pricing particle field canvas */}
        <canvas id="sa-pricing-canvas" className="sa-canvas-bg"></canvas>

        {/* Background accent */}
        {/*<div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-primary/8 rounded-full blur-3xl pointer-events-none"></div> */}

        <div className="max-w-5xl mx-auto text-center mb-16 sm:mb-20 relative z-10">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs uppercase tracking-widest text-primary font-bold mb-4">Pricing</span>
          <h2 className="text-5xl sm:text-6xl font-black tracking-tighter text-white mb-6">Invest in Your Intelligence</h2>
          <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">Flexible plans designed for every learner. Start free, upgrade when you're ready.</p>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 relative z-10">
          <PricingCard
            title="Free"
            price={0}
            features={[
              { icon: 'check', text: 'Basic AI guidance' },
              { icon: 'check', text: '5 Problems per day' },
              { icon: 'check', text: 'Community support' },
            ]}
            buttonText="Get Started"
            buttonTo="/register"
          />

          <PricingCard
            title="Pro"
            price={29}
            features={[
              { icon: 'check', text: 'Thinking score analysis' },
              { icon: 'check', text: 'Weakness identification' },
              { icon: 'check', text: 'Advanced logic insights' },
              { icon: 'check', text: 'Unlimited problems' },
            ]}
            highlighted
            buttonText="Upgrade to Pro"
            buttonTo="/register"
          />
        </div>
      </section>

      {/* Final CTA */}
      <section className="sa-section h-[400px] px-6 sm:px-8 bg-gradient-to-b from-surface via-surface-container-low to-black relative overflow-hidden">
        {/* CTA radial pulse rings canvas */}
        <canvas id="sa-cta-canvas" className="sa-canvas-bg"></canvas>

        {/* Animated background elements */}
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-primary/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-secondary-fixed-dim/8 rounded-full blur-3xl"></div>

        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <h2 className="text-5xl sm:text-7xl font-black tracking-tighter text-white mb-6 sm:mb-8">Start Thinking Smarter Today</h2>
          <p className="text-on-surface-variant text-lg sm:text-xl mb-12 sm:mb-16 max-w-2xl mx-auto leading-relaxed">
            Join thousands of engineers and thinkers who have transformed their problem-solving approach with Socratiq. Your first 5 problems are completely free.
          </p>
          <button className="sa-cta-btn primary-gradient text-black px-10 sm:px-16 py-4 sm:py-6 rounded-xl font-black text-lg sm:text-xl tracking-tight shadow-lg shadow-primary/40 hover:shadow-2xl hover:shadow-primary/60 hover:scale-110 active:scale-100 transition-all duration-300 inline-flex items-center gap-3">
            <span>Try Socratiq Now</span>
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/95 backdrop-blur-sm py-16 px-6 sm:px-8 border-t border-white/10 relative overflow-hidden">
        <div className="absolute -top-40 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12 pb-12 border-b border-white/10">
            {/* Brand */}
            <div>
              <div className="text-2xl font-black text-white uppercase tracking-tighter mb-3">SocratiqAI</div>
              <p className="text-xs uppercase tracking-widest text-white/40 mb-6 font-bold">The Digital Thinking Coach</p>
              <p className="text-sm text-white/60 leading-relaxed">Transform how you learn. Master the logic, not the memorization.</p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-6">Product</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Features</a></li>
                <li><a href="#pricing" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Pricing</a></li>
                <li><a href="#demo" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Demo</a></li>
                <li><a href="#" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Blog</a></li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-widest mb-6">Resources</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Privacy Policy</a></li>
                <li><a href="#" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Terms of Service</a></li>
                <li><a href="#" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Support</a></li>
                <li><a href="#" className="text-sm text-white/60 hover:text-primary transition-colors duration-300">Contact</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <p className="text-xs uppercase tracking-widest text-white/40 font-bold">© 2024 SocratiqAI. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-white/50 hover:text-primary transition-colors duration-300" aria-label="Twitter">
                <span className="material-symbols-outlined">link</span>
              </a>
              <a href="#" className="text-white/50 hover:text-primary transition-colors duration-300" aria-label="LinkedIn">
                <span className="material-symbols-outlined">language</span>
              </a>
              <a href="#" className="text-white/50 hover:text-primary transition-colors duration-300" aria-label="GitHub">
                <span className="material-symbols-outlined">code</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}