import { useCallback, useEffect, useRef, useState } from "react";
import "../index.css";

const STATUS = [
    "Calibrating the catalogue",
    "Curating today's collections",
    "Securing checkout",
    "Everything is ready",
];

const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function NorthstarWelcome({ onOpen, onOpenStart, }) {
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const pointer = useRef({ x: 0, y: 0 });
    const exitTimer = useRef(null);

    const [progress, setProgress] = useState(0);
    const [leaving, setLeaving] = useState(false);
    const ready = progress >= 100;

    /* ---------- boot sequence ---------- */
    useEffect(() => {
        if (prefersReducedMotion()) {
            setProgress(100);
            return;
        }
        let value = 0;
        const id = setInterval(() => {
            // ease out: fast start, graceful finish
            value += Math.max(1, (100 - value) * 0.07);
            if (value >= 99.4) {
                value = 100;
                clearInterval(id);
            }
            setProgress(Math.round(value));
        }, 45);
        return () => clearInterval(id);
    }, []);

    /* ---------- open with a "fly-through" exit ---------- */
    const handleOpen = useCallback(() => {
        if (!ready || leaving) return;

        // Persist completion immediately when ENTER STORE is clicked.
        onOpenStart?.();

        setLeaving(true);

        exitTimer.current = setTimeout(
            () => onOpen?.(),
            prefersReducedMotion() ? 0 : 750
        );
    }, [ready, leaving, onOpen, onOpenStart]);

    useEffect(() => () => clearTimeout(exitTimer.current), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpen();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [handleOpen]);

    /* ---------- pointer spotlight + parallax ---------- */
    const onPointerMove = (e) => {
        const el = rootRef.current;
        if (!el) return;
        const nx = e.clientX / window.innerWidth;
        const ny = e.clientY / window.innerHeight;
        pointer.current = { x: nx - 0.5, y: ny - 0.5 };
        el.style.setProperty("--mx", `${nx * 100}%`);
        el.style.setProperty("--my", `${ny * 100}%`);
        el.style.setProperty("--px", (nx - 0.5).toFixed(3));
        el.style.setProperty("--py", (ny - 0.5).toFixed(3));
    };

    /* ---------- living constellation (canvas) ---------- */
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const reduced = prefersReducedMotion();
        let w = 0, h = 0, raf, stars = [];

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round(Math.min(110, Math.max(45, (w * h) / 14000)));
            stars = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                z: 0.3 + Math.random() * 0.9, // depth
                r: Math.random() * 1.2 + 0.3,
                t: Math.random() * Math.PI * 2,
                warm: Math.random() > 0.72,
            }));
        };

        const draw = (time = 0) => {
            ctx.clearRect(0, 0, w, h);
            const { x: px, y: py } = pointer.current;
            const pts = stars.map((s) => {
                const drift = reduced ? 0 : time * 0.004 * s.z;
                return {
                    x: (s.x + px * -46 * s.z + drift) % w,
                    y: (s.y + py * -46 * s.z) % h,
                    s,
                };
            });

            // constellation lines between neighbours
            for (let i = 0; i < pts.length; i++) {
                for (let j = i + 1; j < pts.length; j++) {
                    const dx = pts[i].x - pts[j].x;
                    const dy = pts[i].y - pts[j].y;
                    const d = Math.hypot(dx, dy);
                    if (d < 120) {
                        ctx.strokeStyle = `rgba(241,108,124,${(1 - d / 120) * 0.16})`;
                        ctx.lineWidth = 0.6;
                        ctx.beginPath();
                        ctx.moveTo(pts[i].x, pts[i].y);
                        ctx.lineTo(pts[j].x, pts[j].y);
                        ctx.stroke();
                    }
                }
            }

            // stars
            pts.forEach(({ x, y, s }) => {
                const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(time * 0.002 + s.t);
                ctx.fillStyle = s.warm
                    ? `rgba(255,150,165,${tw})`
                    : `rgba(255,255,255,${tw * 0.85})`;
                ctx.beginPath();
                ctx.arc(x, y, s.r * s.z * 1.3, 0, Math.PI * 2);
                ctx.fill();
            });

            if (!reduced) raf = requestAnimationFrame(draw);
        };

        resize();
        draw();
        window.addEventListener("resize", resize);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
        };
    }, []);

    const statusIndex = Math.min(STATUS.length - 1, Math.floor(progress / 34));

    return (
        <main
            ref={rootRef}
            onPointerMove={onPointerMove}
            data-leaving={leaving}
            className="ns-root fixed inset-0 z-[9999] isolate flex min-h-svh flex-col overflow-hidden bg-[#07070B] px-5 py-5 text-white sm:px-8 sm:py-7 lg:px-14 lg:py-9"
        >
            {/* ----- atmosphere ----- */}
            <canvas ref={canvasRef} aria-hidden="true" className="ns-canvas absolute inset-0 h-full w-full" />
            <div aria-hidden="true" className="ns-grid pointer-events-none absolute inset-0" />
            <div aria-hidden="true" className="ns-spotlight pointer-events-none absolute inset-0" />
            <div aria-hidden="true" className="ns-aurora pointer-events-none absolute left-1/2 top-[44%] h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full" />
            <div aria-hidden="true" className="ns-sweep pointer-events-none absolute inset-y-0 left-[-30%] w-[25%]" />
            <div aria-hidden="true" className="ns-grain pointer-events-none absolute inset-0" />
            <div aria-hidden="true" className="ns-vignette pointer-events-none absolute inset-0" />

            {/* HUD corner brackets */}
            <span aria-hidden="true" className="ns-bracket ns-bracket--tl" />
            <span aria-hidden="true" className="ns-bracket ns-bracket--tr" />
            <span aria-hidden="true" className="ns-bracket ns-bracket--bl" />
            <span aria-hidden="true" className="ns-bracket ns-bracket--br" />

            {/* ----- header ----- */}
            <header className="ns-rise relative z-10 flex items-center justify-between gap-4" style={{ "--d": "0.1s" }}>
                <div className="flex items-center gap-3">
                    <div className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-[#F16C7C]/55 bg-gradient-to-br from-[#D32F45]/30 to-white/[0.02] shadow-[0_0_30px_rgba(211,47,69,0.2)]">
                        <span aria-hidden="true" className="absolute inset-[5px] rotate-45 rounded-md border border-white/10" />
                        <span className="relative font-serif text-2xl font-semibold">N</span>
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold tracking-[0.23em]">NORTHSTAR</span>
                        <span className="text-[10px] tracking-[0.06em] text-white/45">Commerce experience</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="relative flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />
                        <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-[11px] tracking-[0.08em] text-white/55">Store online</span>
                </div>
            </header>

            {/* ----- hero ----- */}
            <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-1 pb-4 pt-4 text-center">
                {/* emblem */}
                <div
                    className="ns-emblem ns-rise relative mb-6 grid size-[220px] place-items-center [perspective:1000px] sm:mb-8 sm:size-[290px] lg:size-[330px]"
                    style={{ "--d": "0.25s" }}
                >
                    {/* compass dial */}
                    <svg viewBox="0 0 200 200" aria-hidden="true" className="ns-dial absolute inset-0 size-full">
                        <circle cx="100" cy="100" r="97" fill="none" stroke="rgba(255,255,255,.1)" />
                        {Array.from({ length: 72 }).map((_, i) => {
                            const major = i % 6 === 0;
                            return (
                                <line
                                    key={i}
                                    x1="100" y1="3" x2="100" y2={major ? 12 : 7}
                                    stroke={major ? "rgba(241,108,124,.85)" : "rgba(255,255,255,.22)"}
                                    strokeWidth={major ? 1.2 : 0.7}
                                    transform={`rotate(${i * 5} 100 100)`}
                                />
                            );
                        })}
                    </svg>

                    <div className="absolute inset-[13%] rounded-full border border-white/10" />
                    <div className="ns-ring-reverse absolute inset-[20%] rounded-full border border-[#D32F45]/40" />
                    <div className="ns-orbit ns-orbit--h" />
                    <div className="ns-orbit ns-orbit--v" />
                    <div className="absolute inset-[30%] rounded-full bg-[#D32F45]/20 blur-2xl" />

                    <div className="ns-core relative z-10 grid size-[96px] place-items-center rounded-[30px] border border-white/20 bg-gradient-to-br from-[#F16C7C]/30 via-[#D32F45]/15 to-black shadow-[0_0_70px_rgba(211,47,69,0.3)] sm:size-[120px]">
                        <svg viewBox="0 0 48 48" className="size-14 drop-shadow-[0_0_22px_rgba(241,108,124,0.55)] sm:size-[70px]" fill="none" role="img" aria-label="North Star emblem">
                            <path d="M24 2.5L29.1 18.9L45.5 24L29.1 29.1L24 45.5L18.9 29.1L2.5 24L18.9 18.9L24 2.5Z" fill="url(#ns-grad)" stroke="#FFE0E5" strokeWidth="0.8" />
                            <path d="M24 14L27 21L34 24L27 27L24 34L21 27L14 24L21 21L24 14Z" fill="#FFF7F8" />
                            <defs>
                                <linearGradient id="ns-grad" x1="10" y1="7" x2="39" y2="41" gradientUnits="userSpaceOnUse">
                                    <stop stopColor="#F59AA7" />
                                    <stop offset="0.55" stopColor="#D32F45" />
                                    <stop offset="1" stopColor="#681326" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                </div>

                {/* headline */}
                <h1 className="flex flex-col items-center">
                    <span className="ns-rise text-sm font-light uppercase tracking-[0.42em] text-white/60 sm:text-lg" style={{ "--d": "0.5s" }}>
                        Welcome to
                    </span>
                    <span className="ns-title mt-3 whitespace-nowrap text-[clamp(2.4rem,9vw,7.2rem)] font-semibold uppercase leading-[0.94]">
                        North Star<span className="text-[#D32F45]">.</span>
                    </span>
                </h1>

                <p className="ns-rise mt-5 max-w-md text-sm font-light leading-6 tracking-wide text-white/60 sm:text-base" style={{ "--d": "1.1s" }}>
                    Thoughtfully made products, discovered effortlessly.
                </p>

                {/* boot status */}
                <div className="ns-rise mt-7 w-full max-w-xs" style={{ "--d": "1.3s" }} role="status" aria-live="polite">
                    <div className="mb-2 flex items-center justify-between text-[11px] tracking-[0.06em] text-white/50">
                        <span>{STATUS[statusIndex]}</span>
                        <span className="tabular-nums">{String(progress).padStart(3, "0")}%</span>
                    </div>
                    <div className="relative h-[3px] overflow-hidden rounded-full bg-white/10">
                        <span className="ns-bar absolute inset-y-0 left-0 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            </section>

            {/* ----- footer / CTA ----- */}
            <footer className="ns-rise relative z-10 flex flex-col items-center justify-between gap-4 sm:flex-row" style={{ "--d": "1.5s" }}>
                <div className="hidden flex-col gap-1 sm:flex">
                    <span className="text-[11px] tracking-[0.06em] text-white/55">Designed to discover</span>
                    <span className="text-[10px] tracking-[0.04em] text-white/30">A more considered way to shop</span>
                </div>

                <button
                    type="button"
                    onClick={handleOpen}
                    disabled={!ready}
                    aria-label={ready ? "Open Northstar" : `Loading Northstar, ${progress} percent`}
                    className="ns-cta group relative inline-flex min-h-12 items-center justify-center gap-4 overflow-hidden rounded-full border px-8 py-3.5 text-[11px] font-semibold tracking-[0.22em] text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F16C7C]"
                    data-ready={ready}
                >
                    <span aria-hidden="true" className="ns-cta-ring pointer-events-none absolute inset-0 rounded-full border border-[#D32F45]/40" />
                    <span aria-hidden="true" className="ns-cta-shine pointer-events-none absolute inset-y-0 w-1/3" />
                    <span className="relative size-1.5 rounded-full bg-[#F16C7C] shadow-[0_0_12px_#F16C7C]" />
                    <span className="relative">{ready ? "ENTER STORE" : "PREPARING"}</span>
                    <svg viewBox="0 0 24 24" className="relative size-[18px] transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                        <path d="M5 12H19M13 6L19 12L13 18" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>

                <div className="hidden flex-col items-end gap-1 sm:flex">
                    <span className="text-[11px] tracking-[0.06em] text-white/55">
                        {ready ? "Press Enter to continue" : "Starting up"}
                    </span>
                    <span className="text-[10px] tracking-[0.04em] text-white/30">Made for everyday living</span>
                </div>
            </footer>
        </main>
    );
}