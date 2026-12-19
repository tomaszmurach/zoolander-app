"use client";

import {
  Droplets,
  Expand,
  ImageIcon,
  Info,
  Minimize2,
  RefreshCw,
  Sun,
  Thermometer,
  Video,
  Volume2,
  VolumeX,
  Wifi,
  Wind,
} from "lucide-react";
import {
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Environmental readings reported by a Zwierzakomat box. */
export interface TelemetryData {
  /** Temperature inside the box, °C. */
  temperatureC: number;
  /** Relative humidity, %. Optional: not every box reports it. */
  humidityPct?: number;
  /** Ventilation is working and air exchange is within norms. */
  freshAir: boolean;
  /** Water dispenser level is OK. */
  waterOk: boolean;
  /** Daylight lighting cycle is active (false = night mode). */
  daylight: boolean;
}

/** A camera that can be shown in the live view. */
export interface LiveCameraSource {
  id: string;
  /** Visible label, e.g. "Kamera 01 — Boks". */
  label: string;
  /** Still frame shown when no stream is connected (simulated feed) and as the video poster. */
  posterSrc: string;
  /** CSS object-position for the still frame, e.g. "50% 40%". */
  posterFocus?: string;
  /** Per-camera stream; falls back to the component-level `streamUrl`. */
  streamUrl?: string;
  /** Resolution badge in the bottom-right corner. Defaults to "HD 1080p". */
  qualityLabel?: string;
  /** Whether the camera delivers sound. When false the mute control and badge are hidden. Defaults to true. */
  hasAudio?: boolean;
}

export type LiveStreamTab = "photo" | "live";

/** Passed to `renderStream` so a real player (HLS, WebRTC…) can be plugged in. */
export interface LiveStreamRenderContext {
  camera: LiveCameraSource;
  streamUrl: string;
  muted: boolean;
  /** Increments on refresh or camera switch; use as a React key or effect dependency. */
  reconnectKey: number;
  /** Call once the external player starts rendering frames to dismiss the connecting overlay. */
  onReady: () => void;
  /** Call if the external player fails to connect or loses the stream. */
  onError: (message?: string) => void;
  className: string;
}

export interface LiveStreamMockupProps {
  animalName: string;
  /** Box number without prefix, e.g. "01". */
  lockerNumber: string;
  /** Unit prefix used in labels ("Boks #01"). Use e.g. "Woliera" for in-store pickup. */
  unitLabel?: string;
  /**
   * URL of a live stream. When set (here or per camera) a <video> element is
   * rendered instead of the simulated feed. Use `renderStream` for players
   * that need more than a plain <video src>.
   */
  streamUrl?: string;
  telemetry?: TelemetryData;
  /** Image for the "Zdjęcie" tab. */
  photoSrc: string;
  photoAlt?: string;
  /** Cameras for the live view. Defaults to "Kamera 01 — Boks" and "Kamera 02 — Wybieg". */
  cameras?: LiveCameraSource[];
  defaultTab?: LiveStreamTab;
  /** Location caption, e.g. "Zwierzakomat · Koszykowa 01, Warszawa". */
  locationLabel?: string;
  /** Demo disclaimer shown under the viewer. Hidden automatically when a live `streamUrl` is active unless explicitly provided. */
  notice?: ReactNode;
  /** Custom stream renderer for a future streaming integration. */
  renderStream?: (context: LiveStreamRenderContext) => ReactNode;
  onTabChange?: (tab: LiveStreamTab) => void;
  onCameraChange?: (camera: LiveCameraSource) => void;
  className?: string;
}

const DEFAULT_NOTICE =
  "Podgląd demonstracyjny — integracja z zewnętrznym serwisem kamer w kolejnym etapie";

function defaultCameras(photoSrc: string): LiveCameraSource[] {
  return [
    { id: "kamera-01", label: "Kamera 01 — Boks", posterSrc: photoSrc },
    { id: "kamera-02", label: "Kamera 02 — Wybieg", posterSrc: photoSrc, posterFocus: "30% 60%" },
  ];
}

/* -------------------------------------------------------------------------- */
/* Live clock (client-only, avoids hydration mismatches)                      */
/* -------------------------------------------------------------------------- */

function subscribeClock(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}
const getClockSnapshot = () => Math.floor(Date.now() / 1000);
const getServerClockSnapshot = () => null;

function formatClock(epochSeconds: number | null): { date: string; time: string } {
  if (epochSeconds === null) return { date: "--.--.----", time: "--:--:--" };
  const d = new Date(epochSeconds * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`,
    time: `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
  };
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

const CONNECT_MS = 850;

export function LiveStreamMockup({
  animalName,
  lockerNumber,
  unitLabel = "Boks",
  streamUrl,
  telemetry,
  photoSrc,
  photoAlt,
  cameras,
  defaultTab = "photo",
  locationLabel,
  notice,
  renderStream,
  onTabChange,
  onCameraChange,
  className,
}: LiveStreamMockupProps) {
  const baseId = useId();
  const cameraList = cameras && cameras.length > 0 ? cameras : defaultCameras(photoSrc);
  const firstCamera = cameraList[0] as LiveCameraSource;

  const [tab, setTab] = useState<LiveStreamTab>(defaultTab);
  const [cameraId, setCameraId] = useState(firstCamera.id);
  const [muted, setMuted] = useState(true);
  const [expanded, setExpanded] = useState(false);
  // "Connecting" overlay: each request bumps the key; simulated feeds settle after CONNECT_MS,
  // while real streams settle via `onReady` / `onCanPlay` or `onError`.
  const [connectKey, setConnectKey] = useState(defaultTab === "live" ? 1 : 0);
  const [settledKey, setSettledKey] = useState(0);
  const [streamError, setStreamError] = useState<{ key: number; message: string } | null>(null);
  const connecting = connectKey !== settledKey;
  const activeStreamError = streamError && streamError.key === connectKey ? streamError.message : null;

  const now = useSyncExternalStore(subscribeClock, getClockSnapshot, getServerClockSnapshot);
  const clock = formatClock(now);

  const camera = cameraList.find((c) => c.id === cameraId) ?? firstCamera;
  const activeStreamUrl = camera.streamUrl ?? streamUrl;
  const hasAudio = camera.hasAudio ?? true;
  const resolvedNotice = notice === undefined ? (activeStreamUrl ? null : DEFAULT_NOTICE) : notice;
  const lockerLabel = `${unitLabel} #${lockerNumber}`;

  useEffect(() => {
    if (!connecting || activeStreamUrl) return;
    const id = window.setTimeout(() => setSettledKey(connectKey), CONNECT_MS);
    return () => window.clearTimeout(id);
  }, [connecting, connectKey, activeStreamUrl]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  const reconnect = () => {
    setStreamError(null);
    setConnectKey((k) => k + 1);
  };

  const markStreamReady = () => {
    setStreamError(null);
    setSettledKey(connectKey);
  };

  const markStreamError = (message?: string) => {
    setStreamError({ key: connectKey, message: message ?? "Nie udało się połączyć z kamerą." });
    setSettledKey(connectKey);
  };

  const selectTab = (next: LiveStreamTab) => {
    if (next === tab) return;
    setTab(next);
    if (next === "live") reconnect();
    onTabChange?.(next);
  };

  const selectCamera = (id: string) => {
    if (id === cameraId) return;
    const nextCamera = cameraList.find((c) => c.id === id);
    setCameraId(id);
    reconnect();
    if (nextCamera) onCameraChange?.(nextCamera);
  };

  const tabs: { id: LiveStreamTab; label: string; icon: ReactNode }[] = [
    { id: "photo", label: "Zdjęcie", icon: <ImageIcon aria-hidden="true" /> },
    { id: "live", label: "Podgląd na żywo (Kamera 24/7)", icon: <Video aria-hidden="true" /> },
  ];
  const tabId = (t: LiveStreamTab) => `${baseId}-tab-${t}`;
  const panelId = `${baseId}-panel`;

  const onTabsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: LiveStreamTab = tab === "photo" ? "live" : "photo";
    selectTab(next);
    document.getElementById(tabId(next))?.focus();
  };

  const controlButton =
    "flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white " +
    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-led [&_svg]:size-[1.125rem]";

  return (
    <figure
      aria-label={`Podgląd zwierzęcia ${animalName}, ${lockerLabel}`}
      className={cn(
        "@container flex flex-col gap-3 border border-charcoal-line bg-charcoal p-2.5 font-sans text-white sm:p-3",
        expanded
          ? "fixed inset-0 z-[70] m-0 justify-center overflow-y-auto rounded-none border-0 sm:p-6"
          : "rounded-card shadow-card",
        className,
      )}
    >
      {/* Tabs ------------------------------------------------------------- */}
      <div
        role="tablist"
        aria-label="Tryb podglądu"
        onKeyDown={onTabsKeyDown}
        className={cn(
          "grid grid-cols-[auto_minmax(0,1fr)] gap-1 rounded-full bg-black/35 p-1",
          expanded && "mx-auto w-full max-w-[calc(72dvh*4/3)]",
        )}
      >
        {tabs.map((t) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              id={tabId(t.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(t.id)}
              className={cn(
                "flex min-h-9 min-w-0 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-xs leading-tight font-medium transition-colors duration-150 sm:gap-2 sm:px-3.5 sm:text-sm",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-led [&_svg]:size-4 [&_svg]:shrink-0",
                selected ? "bg-surface text-charcoal" : "text-white/70 hover:text-white",
              )}
            >
              {t.icon}
              <span className="text-balance">{t.label}</span>
              {t.id === "live" && (
                <span aria-hidden="true" className="size-1.5 shrink-0 animate-pulse-dot rounded-full bg-live" />
              )}
            </button>
          );
        })}
      </div>

      {/* Viewport --------------------------------------------------------- */}
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={tabId(tab)}
        className={cn(
          "relative isolate aspect-[4/3] w-full overflow-hidden rounded-[0.875rem] bg-black",
          expanded && "mx-auto max-w-[calc(72dvh*4/3)]",
        )}
      >
        {tab === "photo" ? (
          <>
            <img
              src={photoSrc}
              alt={photoAlt ?? `${animalName} — zdjęcie`}
              className="absolute inset-0 size-full object-cover"
              decoding="async"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
            />
            <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {lockerLabel}
            </span>
            <button
              type="button"
              onClick={() => selectTab("live")}
              className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-led"
            >
              <span aria-hidden="true" className="size-1.5 animate-pulse-dot rounded-full bg-live" />
              Zobacz na żywo
            </button>
          </>
        ) : (
          <>
            {activeStreamUrl ? (
              renderStream ? (
                renderStream({
                  camera,
                  streamUrl: activeStreamUrl,
                  muted,
                  reconnectKey: connectKey,
                  onReady: markStreamReady,
                  onError: markStreamError,
                  className: "absolute inset-0 size-full object-cover",
                })
              ) : (
                <video
                  key={`${activeStreamUrl}-${connectKey}`}
                  src={activeStreamUrl}
                  poster={camera.posterSrc}
                  className="absolute inset-0 size-full object-cover"
                  autoPlay
                  muted={muted}
                  playsInline
                  onCanPlay={markStreamReady}
                  onError={() => markStreamError()}
                />
              )
            ) : (
              <>
                <img
                  key={camera.id}
                  src={camera.posterSrc}
                  alt={`Symulowany obraz z kamery: ${camera.label}, ${animalName}`}
                  style={{ objectPosition: camera.posterFocus }}
                  className="absolute inset-0 size-full scale-[1.06] object-cover brightness-[0.92] contrast-[1.08] saturate-[0.8] motion-safe:animate-cam-drift"
                  decoding="async"
                />
                {/* CCTV texture: scanlines, moving scan band, vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 3px)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-transparent via-white/[0.06] to-transparent motion-safe:animate-cam-scan"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)" }}
                />
              </>
            )}

            {/* Top overlay: LIVE + camera + clock */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 bg-gradient-to-b from-black/65 to-transparent p-3 pb-8">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-danger px-2 py-1 text-[0.6875rem] leading-none font-bold tracking-[0.14em]">
                  <span aria-hidden="true" className="size-1.5 animate-pulse-dot rounded-full bg-white" />
                  LIVE
                </span>
                <span className="truncate text-xs font-medium text-white/90">{camera.label}</span>
              </div>
              <div className="shrink-0 text-right font-mono text-[0.6875rem] leading-tight text-white/85 tabular-nums sm:text-xs">
                <div>{clock.time}</div>
                <div className="text-white/55">{clock.date}</div>
              </div>
            </div>

            {/* Bottom overlay: box + signal */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/65 to-transparent p-3 pt-8 text-xs">
              <span className="truncate font-semibold">
                {lockerLabel} · {animalName}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.6875rem] text-white/75">
                <Wifi aria-hidden="true" className="size-3.5 text-locker" />
                {camera.qualityLabel ?? "HD 1080p"}
              </span>
            </div>

            {connecting && (
              <div
                role="status"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/75 backdrop-blur-sm"
              >
                <span
                  aria-hidden="true"
                  className="size-7 animate-spin rounded-full border-2 border-white/25 border-t-led"
                />
                <span className="text-xs font-medium text-white/80">Łączenie z kamerą…</span>
              </div>
            )}
            {activeStreamError && !connecting && (
              <div
                role="alert"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/80 px-4 text-center backdrop-blur-sm"
              >
                <span className="text-xs font-medium text-white/90">{activeStreamError}</span>
                <button
                  type="button"
                  onClick={reconnect}
                  className="inline-flex items-center gap-1.5 rounded-full border border-led/40 bg-charcoal-hover px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-led focus-visible:outline-2 focus-visible:outline-led"
                >
                  <RefreshCw aria-hidden="true" className="size-3.5" />
                  Spróbuj ponownie
                </button>
              </div>
            )}
            {hasAudio && muted && !connecting && !activeStreamError && (
              <span className="pointer-events-none absolute top-14 right-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[0.625rem] font-medium text-white/80 backdrop-blur-sm">
                <VolumeX aria-hidden="true" className="size-3" />
                Wyciszono
              </span>
            )}
          </>
        )}
      </div>

      {/* Camera switcher + controls (live only) --------------------------- */}
      {tab === "live" && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2",
            expanded && "mx-auto w-full max-w-[calc(72dvh*4/3)]",
          )}
        >
          <div
            role="group"
            aria-label="Wybór kamery"
            className="flex max-w-full min-w-0 gap-1 overflow-x-auto rounded-full bg-black/35 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {cameraList.map((c) => {
              const active = c.id === camera.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCamera(c.id)}
                  className={cn(
                    "h-8 rounded-full px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150",
                    "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-led",
                    active ? "bg-charcoal-hover text-white ring-1 ring-led/40" : "text-white/65 hover:text-white",
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-0.5">
            {hasAudio && (
              <button
                type="button"
                className={controlButton}
                onClick={() => setMuted((m) => !m)}
                aria-pressed={!muted}
                aria-label={muted ? "Włącz dźwięk" : "Wycisz"}
                title={muted ? "Włącz dźwięk" : "Wycisz"}
              >
                {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              className={controlButton}
              onClick={reconnect}
              aria-label="Odśwież obraz"
              title="Odśwież obraz"
            >
              <RefreshCw aria-hidden="true" className={cn(connecting && "animate-spin")} />
            </button>
            <button
              type="button"
              className={controlButton}
              onClick={() => setExpanded((e) => !e)}
              aria-pressed={expanded}
              aria-label={expanded ? "Zamknij pełny ekran" : "Pełny ekran"}
              title={expanded ? "Zamknij pełny ekran" : "Pełny ekran"}
            >
              {expanded ? <Minimize2 aria-hidden="true" /> : <Expand aria-hidden="true" />}
            </button>
          </div>
        </div>
      )}

      {/* Telemetry ---------------------------------------------------------- */}
      {telemetry && (
        <div className={cn("flex flex-col gap-2", expanded && "mx-auto w-full max-w-[calc(72dvh*4/3)]")}>
          <div className="flex items-center justify-between gap-3 px-1 text-[0.6875rem] font-semibold tracking-[0.14em] text-led uppercase">
            <span>Telemetria · {lockerLabel}</span>
            {locationLabel && (
              <span className="hidden truncate font-medium tracking-normal text-white/60 normal-case sm:block">
                {locationLabel}
              </span>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-2 @2xl:grid-cols-4">
            <TelemetryChip
              icon={<Thermometer />}
              label={
                telemetry.humidityPct !== undefined
                  ? `${telemetry.temperatureC.toFixed(1)}°C · ${telemetry.humidityPct}%`
                  : `${telemetry.temperatureC.toFixed(1)}°C`
              }
              ok
            />
            <TelemetryChip
              icon={<Wind />}
              label={telemetry.freshAir ? "Świeże powietrze" : "Wentylacja: kontrola"}
              ok={telemetry.freshAir}
            />
            <TelemetryChip
              icon={<Droplets />}
              label={telemetry.waterOk ? "Woda: OK" : "Woda: uzupełnij"}
              ok={telemetry.waterOk}
            />
            <TelemetryChip
              icon={<Sun />}
              label={telemetry.daylight ? "Światło dzienne" : "Tryb nocny"}
              ok={telemetry.daylight}
            />
          </ul>
        </div>
      )}

      {/* Demo notice -------------------------------------------------------- */}
      {resolvedNotice && (
        <figcaption
          className={cn(
            "flex items-start gap-2 px-1 pb-0.5 text-[0.6875rem] leading-snug text-white/55",
            expanded && "mx-auto w-full max-w-[calc(72dvh*4/3)]",
          )}
        >
          <Info aria-hidden="true" className="mt-px size-3.5 shrink-0 text-led/80" />
          <span>{resolvedNotice}</span>
        </figcaption>
      )}
    </figure>
  );
}

function TelemetryChip({ icon, label, ok }: { icon: ReactNode; label: string; ok: boolean }) {
  return (
    <li className="flex min-w-0 items-center gap-2 rounded-xl border border-charcoal-line bg-charcoal-hover/70 px-2.5 py-2 sm:px-3">
      <span aria-hidden="true" className="flex shrink-0 text-led [&_svg]:size-4">
        {icon}
      </span>
      <span className="min-w-0 text-xs leading-tight font-medium text-white/90">{label}</span>
      <span
        aria-hidden="true"
        className={cn("ml-auto size-1.5 shrink-0 rounded-full", ok ? "bg-locker" : "bg-amber-400")}
      />
    </li>
  );
}
