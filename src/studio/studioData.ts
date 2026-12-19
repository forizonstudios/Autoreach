export type StudioMode = 'video' | 'image' | 'code';

export interface StudioRun {
  id: string;
  mode: StudioMode;
  prompt: string;
  model: string;
  timestamp: string;
  // Video output
  videoPoster?: string;
  videoDuration?: number;
  videoRatio?: '16:9' | '9:16' | '1:1';
  videoMotion?: 'pan' | 'dolly' | 'orbit' | 'static';
  videoRes?: '1080p' | '4K';
  // Image output
  images?: Array<{ src: string; seed: number; filter: string }>;
  imageRatio?: '16:9' | '4:3' | '1:1' | '3:4';
  imageStyle?: string;
  // Code output
  codeText?: string;
  codeLang?: string;
  previewHtml?: string;
}

export const MODELS_BY_MODE: Record<StudioMode, string[]> = {
  video: ['veo-3.1-generate', 'veo-3.0-fast', 'sora-cinema-pro'],
  image: ['imagen-4-ultra', 'imagen-4-fast', 'gemini-image-preview'],
  code: ['gemini-2.5-pro', 'gemini-2.5-flash', 'claude-code-preview'],
};

export const STARTERS_BY_MODE: Record<StudioMode, Array<{ title: string; prompt: string }>> = {
  video: [
    {
      title: 'Coastal dusk aerial',
      prompt: 'Slow cinematic drone sweep over misty coastal ridges at golden dusk, 35mm film grain, 24fps',
    },
    {
      title: 'Minimalist studio product',
      prompt: 'Matte-black smartphone resting on raw travertine stone as warm afternoon sunlight shifts across the frame',
    },
    {
      title: 'Architectural atrium',
      prompt: 'Smooth dolly forward through a sunlit glass and brick studio atrium with swaying indoor foliage',
    },
  ],
  image: [
    {
      title: 'Editorial still-life',
      prompt: 'Leica medium-format still life of a matte-black phone and ceramic espresso cup in golden window light',
    },
    {
      title: 'Architectural light study',
      prompt: 'Warm minimalist lime-plaster interior with diagonal afternoon shadows and soft botanical reflections',
    },
    {
      title: 'Founder portrait',
      prompt: 'Natural window-lit Kodak Portra portrait of a creative director checking a phone in a quiet studio',
    },
  ],
  code: [
    {
      title: 'Frosted glass pricing card',
      prompt: 'Build a sleek dark frosted-glass SaaS pricing card with a glowing border and interactive toggle',
    },
    {
      title: 'Interactive particle button',
      prompt: 'Create a minimalist dark button with a smooth radial hover spotlight and clean micro-interaction',
    },
    {
      title: 'TypeScript rate limiter',
      prompt: 'Write a clean zero-dependency TypeScript token-bucket rate limiter class with burst support',
    },
  ],
};

const VIDEO_MEDIA = [
  '/images/workspace-dusk.jpg',
  '/images/hero-studio.jpg',
  '/images/outreach-scale.jpg',
  '/images/workspace-architecture.jpg',
];

const IMAGE_MEDIA = [
  '/images/landing-phone.jpg',
  '/images/hero-studio.jpg',
  '/images/workspace-architecture.jpg',
  '/images/human-connection.jpg',
  '/images/outreach-scale.jpg',
  '/images/workspace-dusk.jpg',
];

export function pickVideoPoster(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes('phone') || p.includes('desk') || p.includes('espresso') || p.includes('studio')) {
    return '/images/hero-studio.jpg';
  }
  if (p.includes('atrium') || p.includes('office') || p.includes('foliage')) {
    return '/images/outreach-scale.jpg';
  }
  if (p.includes('plaster') || p.includes('interior') || p.includes('wall')) {
    return '/images/workspace-architecture.jpg';
  }
  return VIDEO_MEDIA[Math.floor(Math.random() * VIDEO_MEDIA.length)];
}

export function generateImageBatch(
  prompt: string,
  count: number,
  style: string
): Array<{ src: string; seed: number; filter: string }> {
  const styleFilter =
    style === 'Monochrome'
      ? 'grayscale(1) contrast(1.12)'
      : style === 'Cinematic'
      ? 'contrast(1.08) saturate(1.15)'
      : style === 'Minimalist'
      ? 'brightness(1.04) saturate(0.88)'
      : 'none';

  const p = prompt.toLowerCase();
  const ordered = [...IMAGE_MEDIA];
  if (p.includes('portrait') || p.includes('founder') || p.includes('person')) {
    ordered.unshift('/images/human-connection.jpg');
  } else if (p.includes('phone') || p.includes('stone') || p.includes('still')) {
    ordered.unshift('/images/landing-phone.jpg');
  } else if (p.includes('plaster') || p.includes('light') || p.includes('interior')) {
    ordered.unshift('/images/workspace-architecture.jpg');
  }

  const unique = Array.from(new Set(ordered));
  return Array.from({ length: count }, (_, i) => ({
    src: unique[i % unique.length],
    seed: Math.floor(100000 + Math.random() * 899999),
    filter: styleFilter,
  }));
}

export function generateCodeResponse(prompt: string): {
  codeText: string;
  codeLang: string;
  previewHtml?: string;
} {
  const p = prompt.toLowerCase();

  if (p.includes('rate') || p.includes('typescript') || p.includes('algorithm') || p.includes('api')) {
    return {
      codeLang: 'typescript',
      codeText: `export class TokenBucketLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerSecond: number
  ) {
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  allow(cost = 1): boolean {
    const now = Date.now();
    const elapsedSec = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSec * this.refillPerSecond);
    this.lastRefill = now;

    if (this.tokens >= cost) {
      this.tokens -= cost;
      return true;
    }
    return false;
  }
}`,
    };
  }

  if (p.includes('button') || p.includes('spotlight') || p.includes('particle')) {
    const html = `<!doctype html>
<html>
<head>
<style>
  body { margin:0; height:100vh; display:grid; place-items:center; background:#0b0b0c; font-family:Inter,system-ui,sans-serif; }
  .spot-btn {
    position:relative; padding:14px 28px; border-radius:999px; border:1px solid rgba(255,255,255,0.18);
    background:#16171a; color:#f4f4f2; font-size:14px; font-weight:500; cursor:pointer; overflow:hidden;
    transition:transform .2s ease, border-color .2s ease;
  }
  .spot-btn:hover { transform:translateY(-1px); border-color:rgba(168,199,250,0.65); }
  .spot-btn::before {
    content:''; position:absolute; inset:-40%; background:radial-gradient(circle at var(--x,50%) var(--y,50%), rgba(168,199,250,0.32), transparent 55%);
    opacity:0; transition:opacity .25s ease; pointer-events:none;
  }
  .spot-btn:hover::before { opacity:1; }
</style>
</head>
<body>
  <button class="spot-btn" onmousemove="this.style.setProperty('--x',event.offsetX+'px');this.style.setProperty('--y',event.offsetY+'px')">
    Launch AI Studio →
  </button>
</body>
</html>`;
    return { codeLang: 'html', codeText: html, previewHtml: html };
  }

  // Default: sleek frosted-glass SaaS card with live preview
  const html = `<!doctype html>
<html>
<head>
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:radial-gradient(circle at 20% 20%, #1c2230, #0b0b0c 70%); font-family:Inter,system-ui,sans-serif; color:#f4f4f2; }
  .card {
    width:310px; padding:24px; border-radius:20px; background:rgba(255,255,255,0.06);
    backdrop-filter:blur(24px); border:1px solid rgba(255,255,255,0.14);
    box-shadow:0 24px 60px rgba(0,0,0,0.5);
  }
  .tag { font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:#a8c7fa; }
  h2 { margin:8px 0 4px; font-size:28px; font-weight:500; }
  p { margin:0 0 18px; font-size:13px; color:#9aa0a6; line-height:1.5; }
  button {
    width:100%; padding:11px; border-radius:999px; border:none; background:#e3e3e3;
    color:#131314; font-weight:500; font-size:13px; cursor:pointer;
  }
  button:hover { opacity:0.9; }
</style>
</head>
<body>
  <div class="card">
    <div class="tag">Pro Studio</div>
    <h2>$29<span style="font-size:14px;color:#9aa0a6"> / mo</span></h2>
    <p>Unlimited Video, Image, and Code runs with priority GPU queues and API access.</p>
    <button onclick="this.textContent='Workspace Activated ✓'">Get started</button>
  </div>
</body>
</html>`;
  return { codeLang: 'html', codeText: html, previewHtml: html };
}
