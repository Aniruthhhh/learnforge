import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type ImmersiveLandingProps = {
  onEnterApp: () => void;
};

const FRAME_COUNT = 224;
const FRAME_PREFIX = "/hero-animation/ezgif-frame-"; // public/hero-animation/ezgif-frame-001.jpg ... 224

function frameUrl(frameNumber1Based: number) {
  const n = String(frameNumber1Based).padStart(3, "0");
  return `${FRAME_PREFIX}${n}.jpg`;
}

function coverDraw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cw: number, ch: number) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const scale = Math.max(cw / iw, ch / ih);
  const sw = iw * scale;
  const sh = ih * scale;
  const dx = (cw - sw) / 2;
  const dy = (ch - sh) / 2;

  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, sw, sh);
}

export default function ImmersiveLanding({ onEnterApp }: ImmersiveLandingProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameCacheRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const desiredFrameRef = useRef(0);
  const canvasSizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const [canvasReady, setCanvasReady] = useState(false);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start start", "end end"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0.0, 0.15], [1, 0]);
  const breakdownOpacity = useTransform(scrollYProgress, [0.15, 0.26, 0.35], [0, 1, 0]);
  const bottleneckOpacity = useTransform(scrollYProgress, [0.35, 0.45, 0.55], [0, 1, 0]);
  const twinOpacity = useTransform(scrollYProgress, [0.55, 0.65, 0.75], [0, 1, 0]);
  const simOpacity = useTransform(scrollYProgress, [0.75, 0.82, 0.9], [0, 1, 0]);
  const finalOpacity = useTransform(scrollYProgress, [0.9, 1.0], [0, 1]);

  const scrollToProgress = useCallback(
    (p: number) => {
      const el = scrollRef.current;
      if (!el) return;
      const start = el.offsetTop;
      const end = start + el.offsetHeight - window.innerHeight;
      const top = start + Math.max(0, Math.min(1, p)) * Math.max(0, end - start);
      window.scrollTo({ top, behavior: "smooth" });
    },
    [],
  );

  const drawFrame = useCallback(
    (frameIndex0Based: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = frameCacheRef.current.get(frameIndex0Based);
      if (!img) return;

      const { w, h } = canvasSizeRef.current;
      if (!w || !h) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      coverDraw(ctx, img, w, h);
    },
    [],
  );

  const ensureFrameLoaded = useCallback(
    (frameIndex0Based: number) => {
      if (frameCacheRef.current.has(frameIndex0Based)) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(frameIndex0Based + 1);

      img.onload = () => {
        frameCacheRef.current.set(frameIndex0Based, img);
        if (frameIndex0Based === desiredFrameRef.current) drawFrame(frameIndex0Based);
        if (frameIndex0Based === 0) setCanvasReady(true);
      };
    },
    [drawFrame],
  );

  // Canvas resize observer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mount = canvas.parentElement;
    if (!mount) return;

    const ro = new ResizeObserver(() => {
      const rect = mount.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      canvasSizeRef.current = { w, h, dpr };
      // Draw current frame after resize
      drawFrame(desiredFrameRef.current);
    });

    ro.observe(mount);
    return () => ro.disconnect();
  }, [drawFrame]);

  // Initial frame preload (first frame only)
  useEffect(() => {
    ensureFrameLoaded(0);
  }, [ensureFrameLoaded]);

  // Scroll -> frame mapping
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reducedMotion) return;
    const clamped = Math.max(0, Math.min(1, v));
    const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(clamped * (FRAME_COUNT - 1))));
    if (idx === desiredFrameRef.current) return;

    desiredFrameRef.current = idx;
    // Draw immediately if already loaded
    drawFrame(idx);
    // Lazily load around current frame
    ensureFrameLoaded(idx);
    ensureFrameLoaded(Math.min(FRAME_COUNT - 1, idx + 1));
    ensureFrameLoaded(Math.max(0, idx - 1));
    ensureFrameLoaded(Math.min(FRAME_COUNT - 1, idx + 2));
  });

  const shouldAnimate = useMemo(() => !reducedMotion, [reducedMotion]);

  return (
    <div ref={scrollRef} className="relative h-[270vh] bg-[#050505] text-white">
      <div className="sticky top-0 h-screen w-full">
        <div className="absolute inset-0">
          <canvas
            ref={canvasRef}
            className="h-full w-full"
            style={{ backgroundColor: "#050505", display: "block" }}
            aria-label="LearnForge holographic book animation"
          />
        </div>

        {/* Dark control plane overlays (keep the JPG background fully intact) */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/55" />
          <div className="absolute left-1/2 top-0 h-full w-[900px] -translate-x-1/2 opacity-40 blur-2xl [background:radial-gradient(circle_at_50%_0%,rgba(0,214,255,0.22),transparent_55%)]" />
          <div className="absolute right-[-120px] top-[-120px] h-[520px] w-[520px] rounded-full opacity-30 blur-3xl [background:radial-gradient(circle,rgba(0,80,255,0.28),transparent_60%)]" />
        </div>

        {/* Navbar */}
        <div className="absolute left-0 right-0 top-0 z-20">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-white/5 backdrop-blur border border-white/10 shadow-[0_0_60px_rgba(0,214,255,0.14)] flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-cyan-200" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">LearnForge</p>
                <p className="text-[11px] text-white/60 -mt-0.5 tracking-wide">AI • Learning • Optimization</p>
              </div>
            </div>

            <div className="hidden items-center gap-6 text-sm text-white/70 lg:flex">
              <button onClick={() => scrollToProgress(0.02)} className="hover:text-white transition-colors">Overview</button>
              <button onClick={() => scrollToProgress(0.22)} className="hover:text-white transition-colors">How it Works</button>
              <button onClick={() => scrollToProgress(0.48)} className="hover:text-white transition-colors">Simulation</button>
              <button onClick={() => scrollToProgress(0.62)} className="hover:text-white transition-colors">Features</button>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={onEnterApp}
                className="h-10 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] text-slate-950 font-semibold shadow-[0_0_60px_rgba(0,214,255,0.18)] hover:brightness-110"
              >
                Get Started
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="absolute inset-x-0 top-0 h-16 bg-black/15 backdrop-blur-sm" />
        </div>

        {/* Story content */}
        <div className="relative z-10 flex h-full items-center justify-center px-4">
          <div className="w-full max-w-7xl">
            <motion.div style={{ opacity: heroOpacity }} className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-full">
              <div className="mx-auto max-w-2xl text-center">
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs tracking-[0.22em] text-cyan-200/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_24px_rgba(0,214,255,0.6)]" />
                  FORGING MODE
                </p>
                <h1 className="text-balance text-4xl font-semibold leading-tight md:text-6xl">
                  Stop Learning.
                  <br />
                  <span className="bg-gradient-to-r from-[#00D6FF] to-[#0050FF] bg-clip-text text-transparent">
                    Start Forging.
                  </span>
                </h1>
                <p className="mt-5 text-base text-white/70 md:text-lg">
                  LearnForge AI analyzes how you learn and builds the fastest path to mastery.
                </p>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    onClick={onEnterApp}
                    className="h-11 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] text-slate-950 font-semibold hover:brightness-110"
                  >
                    View Demo
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => scrollToProgress(0.18)}
                    className="h-11 border-white/20 bg-white/5 text-white hover:bg-white/10"
                  >
                    Overview Breakdown
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* 15-35% SYSTEM BREAKDOWN */}
            <motion.div style={{ opacity: breakdownOpacity }} className="absolute inset-x-0 top-[20%] z-20">
              <div className="mx-auto max-w-5xl">
                <div className="flex flex-col items-start gap-3 md:flex-row md:items-end md:gap-8">
                  <div className="md:flex-1">
                    <p className="text-xs tracking-[0.22em] text-cyan-200/80 uppercase">SYSTEM BREAKDOWN</p>
                    <h2 className="mt-2 text-3xl font-semibold md:text-5xl">
                      We break down your learning.
                    </h2>
                    <p className="mt-4 max-w-xl text-white/70">
                      Every action, every mistake, every second — analyzed. Then turned into strategy.
                    </p>
                  </div>
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur px-4 py-3 w-full md:mt-0 md:w-[340px]">
                    <p className="text-sm font-medium text-white/90">Signals detected</p>
                    <ul className="mt-2 space-y-1 text-sm text-white/65">
                      <li>• weak concept edges</li>
                      <li>• time sinks</li>
                      <li>• feedback gaps</li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 35-55% BOTTLENECK DETECTION */}
            <motion.div style={{ opacity: bottleneckOpacity }} className="absolute inset-x-0 top-[22%] z-20">
              <div className="mx-auto max-w-6xl">
                <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                  <div className="md:w-[55%]">
                    <p className="text-xs tracking-[0.22em] text-red-200/80 uppercase">BOTTLENECK DETECTION</p>
                    <h2 className="mt-2 text-3xl font-semibold md:text-5xl">
                      Find where you’re stuck.
                    </h2>
                    <p className="mt-4 text-white/70 max-w-xl">
                      We detect inefficiencies others miss — and quantify how they impact speed and accuracy.
                    </p>
                  </div>
                  <div className="md:w-[420px] rounded-3xl border border-red-400/20 bg-red-500/10 backdrop-blur p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-red-100">Recursion Base Case</p>
                      <p className="text-xs text-red-100/80">Critical</p>
                    </div>
                    <div className="mt-4 space-y-3">
                      <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-red-400 to-orange-300" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                          <p className="text-xs text-white/60">Recursion</p>
                          <p className="mt-1 text-sm font-semibold text-red-100">High delay</p>
                        </div>
                        <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                          <p className="text-xs text-white/60">Arrays</p>
                          <p className="mt-1 text-sm font-semibold text-yellow-100">Low accuracy</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 55-75% DIGITAL TWIN */}
            <motion.div style={{ opacity: twinOpacity }} className="absolute inset-x-0 top-[22%] z-20">
              <div className="mx-auto max-w-6xl">
                <div className="flex flex-col items-start gap-10 md:flex-row md:items-center">
                  <div className="md:w-[55%]">
                    <p className="text-xs tracking-[0.22em] text-cyan-200/80 uppercase">DIGITAL TWIN</p>
                    <h2 className="mt-2 text-3xl font-semibold md:text-5xl">
                      We build your learning model.
                    </h2>
                    <p className="mt-4 max-w-xl text-white/70">
                      A digital twin that understands how you learn — and what changes will actually help.
                    </p>
                  </div>
                  <div className="md:w-[420px] rounded-3xl border border-cyan-300/20 bg-cyan-500/8 backdrop-blur p-5">
                    <p className="text-sm font-semibold text-cyan-100">Before vs After</p>
                    <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                      <table className="w-full text-left text-sm">
                        <tbody>
                          <tr className="border-b border-white/10">
                            <td className="py-3 pl-4 text-white/60">Accuracy</td>
                            <td className="py-3 text-red-200/90">60%</td>
                            <td className="py-3 pr-4 text-cyan-100/90">85%</td>
                          </tr>
                          <tr>
                            <td className="py-3 pl-4 text-white/60">Time</td>
                            <td className="py-3 text-red-200/90">10 min</td>
                            <td className="py-3 pr-4 text-cyan-100/90">6 min</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 75-90% SIMULATION */}
            <motion.div style={{ opacity: simOpacity }} className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 z-20 w-full px-4">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-xs tracking-[0.22em] text-violet-200/80 uppercase">SIMULATION</p>
                <h2 className="mt-2 text-3xl font-semibold md:text-5xl">Simulate before you act.</h2>
                <p className="mt-4 text-white/70">
                  Test strategies. Predict outcomes. Optimize instantly — without wasting sessions.
                </p>
                <div className="mt-10 flex flex-wrap justify-center gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur px-4 py-3">
                    <p className="text-xs text-white/60">Current</p>
                    <p className="mt-1 text-2xl font-semibold text-red-200">60%</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur px-4 py-3">
                    <p className="text-xs text-white/60">Optimized</p>
                    <p className="mt-1 text-2xl font-semibold text-cyan-200">85%</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 90-100% REASSEMBLY + CTA */}
            <motion.div style={{ opacity: finalOpacity }} className="absolute inset-x-0 bottom-[10%] z-20 px-4">
              <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/6 backdrop-blur px-6 py-8 text-center shadow-[0_0_120px_rgba(0,214,255,0.14)]">
                <p className="text-xs tracking-[0.22em] text-cyan-200/90 uppercase">REASSEMBLY</p>
                <h2 className="mt-2 text-3xl font-semibold md:text-5xl">
                  Forge your skills.
                </h2>
                <p className="mt-4 text-white/70">
                  Learning, optimized. Precision insights. Fast iteration.
                </p>
                <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    onClick={onEnterApp}
                    className="h-12 bg-gradient-to-r from-[#0050FF] to-[#00D6FF] text-slate-950 font-semibold hover:brightness-110"
                  >
                    Start Forging
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => scrollToProgress(0.02)}
                    className="h-12 border-white/20 bg-white/5 text-white hover:bg-white/10"
                  >
                    Watch Again
                  </Button>
                </div>
                <p className="mt-4 text-xs text-white/50">
                  {canvasReady ? "System synced to your scroll." : "Loading holographic frames…"}
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {!canvasReady && shouldAnimate && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 backdrop-blur">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-5 text-white/80">
              Loading cinematic frames…
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
