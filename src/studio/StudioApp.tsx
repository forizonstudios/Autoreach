import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Film,
  Image as ImageIcon,
  PanelRight,
  Pause,
  Play,
  Plus,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import {
  MODELS_BY_MODE,
  STARTERS_BY_MODE,
  StudioMode,
  StudioRun,
  generateCodeResponse,
  generateImageBatch,
  pickVideoPoster,
} from './studioData';

function VideoOutputCard({ run }: { run: StudioRun }) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const duration = run.videoDuration ?? 8;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => (prev + 0.2 >= duration ? 0 : +(prev + 0.2).toFixed(1)));
    }, 200);
    return () => window.clearInterval(id);
  }, [playing, duration]);

  const ratioClass =
    run.videoRatio === '9:16'
      ? 'ratio-9-16'
      : run.videoRatio === '1:1'
      ? 'ratio-1-1'
      : 'ratio-16-9';
  const motionClass =
    run.videoMotion === 'dolly'
      ? 'motion-dolly'
      : run.videoMotion === 'orbit'
      ? 'motion-orbit'
      : run.videoMotion === 'static'
      ? ''
      : 'motion-pan';

  const pct = Math.min(100, (elapsed / duration) * 100);
  const secStr = String(Math.floor(elapsed)).padStart(2, '0');
  const durStr = String(duration).padStart(2, '0');

  return (
    <div className={`st-video-stage ${ratioClass} ${playing ? 'is-playing' : ''}`}>
      <img
        src={run.videoPoster}
        alt={run.prompt}
        className={`st-video-frame ${motionClass}`}
      />
      <div className="st-video-controls">
        <button
          type="button"
          className="st-play-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause video preview' : 'Play video preview'}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
        <div className="st-timeline">
          <div className="st-timeline-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="st-timecode">
          00:{secStr} / 00:{durStr}
        </span>
        <span className="st-mono-chip">
          {run.videoRes ?? '4K'} · 24fps
        </span>
      </div>
    </div>
  );
}

function CodeOutputCard({ run }: { run: StudioRun }) {
  const [view, setView] = useState<'code' | 'preview'>(run.previewHtml ? 'preview' : 'code');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!run.codeText) return;
    navigator.clipboard?.writeText(run.codeText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div className="st-code-tabs" role="tablist">
          {run.previewHtml && (
            <button
              type="button"
              role="tab"
              aria-selected={view === 'preview'}
              className={`st-code-tab ${view === 'preview' ? 'is-active' : ''}`}
              onClick={() => setView('preview')}
            >
              Preview
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={view === 'code'}
            className={`st-code-tab ${view === 'code' ? 'is-active' : ''}`}
            onClick={() => setView('code')}
          >
            {run.codeLang ?? 'code'}
          </button>
        </div>

        <button type="button" className="st-btn" onClick={handleCopy} style={{ padding: '5px 11px' }}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {view === 'preview' && run.previewHtml ? (
        <iframe
          title="Live generated UI preview"
          className="st-code-iframe"
          sandbox="allow-scripts"
          srcDoc={run.previewHtml}
        />
      ) : (
        <pre className="st-code-block">
          <code>{run.codeText}</code>
        </pre>
      )}
    </>
  );
}

export function StudioApp() {
  const [mode, setMode] = useState<StudioMode>('video');
  const [promptTitle, setPromptTitle] = useState('Untitled Video Prompt');
  const [showSettings, setShowSettings] = useState(true);
  const [showSystem, setShowSystem] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(
    'Deliver crisp, production-ready outputs with restrained editorial polish.'
  );

  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [runs, setRuns] = useState<StudioRun[]>([]);

  // Per-mode Run Settings
  const [model, setModel] = useState<string>(MODELS_BY_MODE.video[0]);
  const [videoRatio, setVideoRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [videoDuration, setVideoDuration] = useState<number>(8);
  const [videoRes, setVideoRes] = useState<'1080p' | '4K'>('4K');
  const [videoMotion, setVideoMotion] = useState<'pan' | 'dolly' | 'orbit' | 'static'>('pan');

  const [imageRatio, setImageRatio] = useState<'16:9' | '4:3' | '1:1' | '3:4'>('4:3');
  const [imageCount, setImageCount] = useState<number>(2);
  const [imageStyle, setImageStyle] = useState<string>('Editorial');
  const [guidance, setGuidance] = useState<number>(7.5);

  const [temperature, setTemperature] = useState<number>(0.7);
  const [thinking, setThinking] = useState<boolean>(true);

  const [copiedSdk, setCopiedSdk] = useState(false);
  const codeDialogRef = useRef<HTMLDialogElement | null>(null);
  const stageEndRef = useRef<HTMLDivElement | null>(null);

  const modeRuns = runs.filter((r) => r.mode === mode);

  useEffect(() => {
    stageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [modeRuns.length, isRunning]);

  const switchMode = (next: StudioMode) => {
    setMode(next);
    setModel(MODELS_BY_MODE[next][0]);
    setPromptTitle(
      next === 'video'
        ? 'Untitled Video Prompt'
        : next === 'image'
        ? 'Untitled Image Prompt'
        : 'Untitled Code Prompt'
    );
  };

  const executePrompt = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || isRunning) return;
    setInput('');
    setIsRunning(true);

    const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    window.setTimeout(() => {
      const id = `run-${Date.now()}`;
      let nextRun: StudioRun;

      if (mode === 'video') {
        nextRun = {
          id,
          mode: 'video',
          prompt: text,
          model,
          timestamp: now,
          videoPoster: pickVideoPoster(text),
          videoDuration,
          videoRatio,
          videoMotion,
          videoRes,
        };
      } else if (mode === 'image') {
        nextRun = {
          id,
          mode: 'image',
          prompt: text,
          model,
          timestamp: now,
          images: generateImageBatch(text, imageCount, imageStyle),
          imageRatio,
          imageStyle,
        };
      } else {
        const res = generateCodeResponse(text);
        nextRun = {
          id,
          mode: 'code',
          prompt: text,
          model,
          timestamp: now,
          codeText: res.codeText,
          codeLang: res.codeLang,
          previewHtml: res.previewHtml,
        };
      }

      setRuns((prev) => [...prev, nextRun]);
      setIsRunning(false);
    }, 650);
  };

  const sdkSnippet = `import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.${
    mode === 'video' ? 'generateVideos' : mode === 'image' ? 'generateImages' : 'generateContent'
  }({
  model: '${model}',
  ${mode === 'code' ? `contents: ${JSON.stringify(modeRuns[modeRuns.length - 1]?.prompt || 'Build a frosted glass card')},` : `prompt: ${JSON.stringify(modeRuns[modeRuns.length - 1]?.prompt || STARTERS_BY_MODE[mode][0].prompt)},`}
  config: {${
    mode === 'video'
      ? `\n    aspectRatio: '${videoRatio}',\n    durationSeconds: ${videoDuration},\n    resolution: '${videoRes}',`
      : mode === 'image'
      ? `\n    aspectRatio: '${imageRatio}',\n    numberOfImages: ${imageCount},`
      : `\n    temperature: ${temperature},`
  }
  },
});`;

  const imgRatioClass =
    imageRatio === '16:9'
      ? 'ratio-16-9'
      : imageRatio === '1:1'
      ? 'ratio-1-1'
      : imageRatio === '3:4'
      ? 'ratio-3-4'
      : 'ratio-4-3';

  return (
    <div className={`st-shell ${showSettings ? '' : 'no-settings'}`}>
      {/* Left Sidebar (Google AI Studio style: Video / Image / Code) */}
      <aside className="st-rail" aria-label="AI Studio navigation">
        <div className="st-rail-top">
          <a href="/" className="st-brand">
            <span className="st-brand-spark" aria-hidden="true">
              <Sparkles size={14} />
            </span>
            <span>AI Studio</span>
          </a>
        </div>

        <button
          type="button"
          className="st-new-btn"
          onClick={() => {
            setRuns((prev) => prev.filter((r) => r.mode !== mode));
            setInput('');
          }}
        >
          <Plus size={15} />
          <span>New prompt</span>
        </button>

        <div>
          <div className="st-nav-group-label">Create</div>
          <nav className="st-nav" aria-label="Studio modes">
            <button
              type="button"
              className={`st-nav-item ${mode === 'video' ? 'is-active' : ''}`}
              onClick={() => switchMode('video')}
            >
              <span className="st-nav-left">
                <Film size={16} />
                <span className="st-nav-label">Video</span>
              </span>
              <span className="st-nav-tag">Veo</span>
            </button>

            <button
              type="button"
              className={`st-nav-item ${mode === 'image' ? 'is-active' : ''}`}
              onClick={() => switchMode('image')}
            >
              <span className="st-nav-left">
                <ImageIcon size={16} />
                <span className="st-nav-label">Image</span>
              </span>
              <span className="st-nav-tag">Imagen</span>
            </button>

            <button
              type="button"
              className={`st-nav-item ${mode === 'code' ? 'is-active' : ''}`}
              onClick={() => switchMode('code')}
            >
              <span className="st-nav-left">
                <Code2 size={16} />
                <span className="st-nav-label">Code</span>
              </span>
              <span className="st-nav-tag">Gemini</span>
            </button>
          </nav>
        </div>

        <div className="st-history-wrap" aria-label="Recent runs">
          <div className="st-nav-group-label">Recent runs</div>
          {runs.length === 0 ? (
            <div style={{ padding: '6px 12px', fontSize: 12, color: '#6e7278' }}>
              No runs yet
            </div>
          ) : (
            runs
              .slice()
              .reverse()
              .map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="st-history-item"
                  onClick={() => switchMode(r.mode)}
                  title={r.prompt}
                >
                  {r.mode === 'video' ? (
                    <Film size={12} />
                  ) : r.mode === 'image' ? (
                    <ImageIcon size={12} />
                  ) : (
                    <Code2 size={12} />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.prompt}</span>
                </button>
              ))
          )}
        </div>

        <div className="st-rail-footer">
          <a href="/" className="st-back-link">
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </a>
          <div className="st-account-row">
            <span className="st-avatar" aria-hidden="true">FS</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>forizonstudios</span>
          </div>
        </div>
      </aside>

      {/* Center Studio Canvas */}
      <main className="st-center">
        <header className="st-topbar">
          <div className="st-topbar-left">
            <input
              type="text"
              className="st-title-input"
              value={promptTitle}
              onChange={(e) => setPromptTitle(e.target.value)}
              aria-label="Prompt title"
            />
            <span className="st-model-pill">{model}</span>
          </div>

          <div className="st-topbar-right">
            <button
              type="button"
              className="st-btn"
              onClick={() => codeDialogRef.current?.showModal()}
            >
              <Terminal size={13} />
              Get code
            </button>
            <button
              type="button"
              className="st-icon-btn"
              onClick={() => setShowSettings((s) => !s)}
              aria-label="Toggle run settings"
              title="Run settings"
            >
              <PanelRight size={17} />
            </button>
          </div>
        </header>

        {/* System Instructions Bar */}
        <div className="st-sys-bar">
          <button
            type="button"
            className="st-sys-toggle"
            onClick={() => setShowSystem((s) => !s)}
            aria-expanded={showSystem}
          >
            <span>System Instructions</span>
            {showSystem ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {showSystem && (
            <textarea
              rows={2}
              className="st-sys-textarea"
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Optional tone, camera, or coding guidelines..."
            />
          )}
        </div>

        {/* Scrollable Output Stage */}
        <div className="st-stage">
          {modeRuns.length === 0 && !isRunning ? (
            <div className="st-empty-hero">
              <span className="st-empty-badge">
                <Sparkles size={12} />
                {mode === 'video'
                  ? 'Video Generation Studio'
                  : mode === 'image'
                  ? 'Image Generation Studio'
                  : 'Code & Live Preview Studio'}
              </span>
              <h1>
                {mode === 'video'
                  ? 'Direct cinematic video from a prompt'
                  : mode === 'image'
                  ? 'Generate studio-grade imagery'
                  : 'Ship clean code with live preview'}
              </h1>
              <p>
                {mode === 'video'
                  ? 'Choose aspect ratio, resolution, and camera movement in Run settings, or click a starter prompt below.'
                  : mode === 'image'
                  ? 'Dial in aspect ratio, lighting style, and output count on the right to generate a batch.'
                  : 'Describe a UI component or TypeScript utility — inspect the code or test the live preview inline.'}
              </p>

              <div className="st-starter-grid">
                {STARTERS_BY_MODE[mode].map((s) => (
                  <button
                    key={s.title}
                    type="button"
                    className="st-starter-card"
                    onClick={() => executePrompt(s.prompt)}
                  >
                    <strong>{s.title}</strong>
                    <span>{s.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {modeRuns.map((run) => (
                <div key={run.id} className="st-turn">
                  <div className="st-user-turn">{run.prompt}</div>

                  <div className="st-model-turn">
                    <div className="st-model-head">
                      <span className="st-model-head-left">
                        <Sparkles size={13} color="#a8c7fa" />
                        <strong style={{ color: '#e3e3e3', fontWeight: 500 }}>{run.model}</strong>
                      </span>
                      <span className="st-mono-chip">{run.timestamp}</span>
                    </div>

                    {run.mode === 'video' && <VideoOutputCard run={run} />}

                    {run.mode === 'image' && run.images && (
                      <div className={`st-img-grid cols-${run.images.length}`}>
                        {run.images.map((img, idx) => (
                          <div key={idx} className={`st-img-tile ${imgRatioClass}`}>
                            <img
                              src={img.src}
                              alt={`${run.prompt} variation ${idx + 1}`}
                              style={{ filter: img.filter }}
                            />
                            <span className="st-img-seed">
                              {run.imageStyle} · seed {img.seed}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {run.mode === 'code' && <CodeOutputCard run={run} />}
                  </div>
                </div>
              ))}

              {isRunning && (
                <div className="st-generating" role="status">
                  <span className="st-pulse" aria-hidden="true" />
                  <span>
                    {mode === 'video'
                      ? `Rendering ${videoRes} frames with ${model}...`
                      : mode === 'image'
                      ? `Synthesizing ${imageCount} ${imageStyle.toLowerCase()} images with ${model}...`
                      : `Generating code with ${model}...`}
                  </span>
                </div>
              )}
              <div ref={stageEndRef} />
            </>
          )}
        </div>

        {/* Bottom Prompt Bar */}
        <div className="st-composer-wrap">
          <form
            className="st-composer"
            onSubmit={(e) => {
              e.preventDefault();
              executePrompt();
            }}
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  executePrompt();
                }
              }}
              placeholder={
                mode === 'video'
                  ? 'Describe the shot, lighting, and camera motion...'
                  : mode === 'image'
                  ? 'Describe the subject, lens, lighting, and composition...'
                  : 'Ask to build a UI component, shader, or TypeScript module...'
              }
              aria-label="Prompt input"
            />
            <button
              type="submit"
              className="st-run-btn"
              disabled={!input.trim() || isRunning}
            >
              Run
              <span className="st-kbd">Ctrl ↵</span>
            </button>
          </form>
        </div>
      </main>

      {/* Right Panel: Run Settings (Google AI Studio Inspector) */}
      {showSettings && (
        <aside className="st-settings" aria-label="Run settings">
          <div className="st-settings-head">
            <span>Run settings</span>
            <span className="st-mono-chip">{mode.toUpperCase()}</span>
          </div>

          <div className="st-field">
            <div className="st-field-row">
              <label htmlFor="st-model-select">Model</label>
            </div>
            <select
              id="st-model-select"
              className="st-select"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              {MODELS_BY_MODE[mode].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {mode === 'video' && (
            <>
              <div className="st-field">
                <div className="st-field-row">
                  <span>Aspect ratio</span>
                  <span className="st-mono-chip">{videoRatio}</span>
                </div>
                <div className="st-seg">
                  {(['16:9', '9:16', '1:1'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`st-seg-btn ${videoRatio === r ? 'is-active' : ''}`}
                      onClick={() => setVideoRatio(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <span>Resolution</span>
                  <span className="st-mono-chip">{videoRes}</span>
                </div>
                <div className="st-seg">
                  {(['1080p', '4K'] as const).map((res) => (
                    <button
                      key={res}
                      type="button"
                      className={`st-seg-btn ${videoRes === res ? 'is-active' : ''}`}
                      onClick={() => setVideoRes(res)}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <span>Camera motion</span>
                  <span className="st-mono-chip">{videoMotion}</span>
                </div>
                <div className="st-seg">
                  {(['pan', 'dolly', 'orbit', 'static'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`st-seg-btn ${videoMotion === m ? 'is-active' : ''}`}
                      onClick={() => setVideoMotion(m)}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <label htmlFor="vid-dur">Duration</label>
                  <span className="st-mono-chip">{videoDuration}s</span>
                </div>
                <input
                  id="vid-dur"
                  type="range"
                  min={4}
                  max={16}
                  step={2}
                  value={videoDuration}
                  onChange={(e) => setVideoDuration(Number(e.target.value))}
                  className="st-range"
                />
              </div>
            </>
          )}

          {mode === 'image' && (
            <>
              <div className="st-field">
                <div className="st-field-row">
                  <span>Aspect ratio</span>
                  <span className="st-mono-chip">{imageRatio}</span>
                </div>
                <div className="st-seg">
                  {(['16:9', '4:3', '1:1', '3:4'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      className={`st-seg-btn ${imageRatio === r ? 'is-active' : ''}`}
                      onClick={() => setImageRatio(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <span>Outputs</span>
                  <span className="st-mono-chip">{imageCount}</span>
                </div>
                <div className="st-seg">
                  {[1, 2, 4].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`st-seg-btn ${imageCount === c ? 'is-active' : ''}`}
                      onClick={() => setImageCount(c)}
                    >
                      {c}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <span>Look &amp; Style</span>
                </div>
                <div className="st-seg">
                  {['Editorial', 'Cinematic', 'Minimalist', 'Monochrome'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`st-seg-btn ${imageStyle === st ? 'is-active' : ''}`}
                      onClick={() => setImageStyle(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="st-field">
                <div className="st-field-row">
                  <label htmlFor="img-guide">Guidance scale</label>
                  <span className="st-mono-chip">{guidance.toFixed(1)}</span>
                </div>
                <input
                  id="img-guide"
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={guidance}
                  onChange={(e) => setGuidance(Number(e.target.value))}
                  className="st-range"
                />
              </div>
            </>
          )}

          {mode === 'code' && (
            <>
              <div className="st-field">
                <div className="st-field-row">
                  <label htmlFor="code-temp">Temperature</label>
                  <span className="st-mono-chip">{temperature.toFixed(1)}</span>
                </div>
                <input
                  id="code-temp"
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="st-range"
                />
              </div>

              <label className="st-toggle-row">
                <span>Thinking mode</span>
                <input
                  type="checkbox"
                  checked={thinking}
                  onChange={(e) => setThinking(e.target.checked)}
                  style={{ accentColor: '#a8c7fa' }}
                />
              </label>
            </>
          )}
        </aside>
      )}

      {/* Native Get Code Modal Dialog */}
      <dialog
        ref={codeDialogRef}
        className="st-dialog"
        aria-labelledby="get-code-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (codeDialogRef.current) codeDialogRef.current.returnValue = '';
        }}
      >
        <div className="st-dialog-inner">
          <div className="st-dialog-head">
            <h1 id="get-code-title">Get SDK code ({model})</h1>
            <button
              type="button"
              className="st-icon-btn"
              onClick={() => codeDialogRef.current?.close()}
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>
          </div>
          <pre className="st-code-block">
            <code>{sdkSnippet}</code>
          </pre>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="st-btn"
              onClick={() => {
                navigator.clipboard?.writeText(sdkSnippet);
                setCopiedSdk(true);
                window.setTimeout(() => setCopiedSdk(false), 1600);
              }}
            >
              {copiedSdk ? <Check size={13} /> : <Copy size={13} />}
              {copiedSdk ? 'Copied' : 'Copy snippet'}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
