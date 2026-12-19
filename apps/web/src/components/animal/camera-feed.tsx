"use client";

import type { LiveStreamRenderContext } from "@zoolander/ui";
import { useEffect, useRef, useState } from "react";

export const CAMERA_STATUS_URL = "/api/camera/status";
const SNAPSHOT_URL = "/api/camera/snapshot";

/** Give up if the first frame has not been drawn by then. */
const FIRST_FRAME_TIMEOUT_MS = 12_000;
const WATCHDOG_INTERVAL_MS = 4_000;
/** The relay reports the camera as stalled once its last frame is older than this. */
const STALE_FRAME_MS = 12_000;

type FeedProps = Pick<LiveStreamRenderContext, "camera" | "streamUrl" | "reconnectKey" | "onReady" | "onError" | "className">;

/**
 * Renders the relayed MJPEG stream in an <img> (browsers draw multipart JPEG
 * natively; <video> cannot play it). Mount with `key={reconnectKey}` so a
 * refresh opens a fresh connection.
 */
export function CameraFeed({ camera, streamUrl, reconnectKey, onReady, onError, className }: FeedProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [streamSrc, setStreamSrc] = useState<string | null>(null);

  // Keep the latest callbacks without restarting the connection on every render.
  const callbacks = useRef({ onReady, onError });
  useEffect(() => {
    callbacks.current = { onReady, onError };
  });

  // 1) Check the camera answers (fast, readable error) before opening the stream.
  useEffect(() => {
    const abort = new AbortController();
    (async () => {
      try {
        const response = await fetch(`${SNAPSHOT_URL}?k=${reconnectKey}`, { cache: "no-store", signal: abort.signal });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          callbacks.current.onError(body?.error);
          return;
        }
        await response.body?.cancel();
        setStreamSrc(`${streamUrl}${streamUrl.includes("?") ? "&" : "?"}k=${reconnectKey}`);
      } catch {
        if (!abort.signal.aborted) callbacks.current.onError("Serwer nie odpowiada — nie można połączyć z kamerą.");
      }
    })();
    return () => abort.abort();
  }, [streamUrl, reconnectKey]);

  // 2) Report ready once the first frame is drawn, then watch the relay for stalls.
  useEffect(() => {
    if (!streamSrc) return;
    let ready = false;
    let failed = false;
    const started = Date.now();
    const fail = (message: string) => {
      if (failed) return;
      failed = true;
      callbacks.current.onError(message);
    };

    const firstFrame = window.setInterval(() => {
      if (ready) return;
      if ((imgRef.current?.naturalWidth ?? 0) > 0) {
        ready = true;
        callbacks.current.onReady();
      } else if (Date.now() - started > FIRST_FRAME_TIMEOUT_MS) {
        fail("Kamera nie przesyła obrazu.");
      }
    }, 200);

    const watchdog = window.setInterval(async () => {
      if (!ready || failed) return;
      try {
        const response = await fetch(CAMERA_STATUS_URL, { cache: "no-store" });
        const status = (await response.json()) as { lastFrameAgeMs: number | null; error: string | null };
        if (status.lastFrameAgeMs === null || status.lastFrameAgeMs > STALE_FRAME_MS) {
          fail(status.error ?? "Utracono połączenie z kamerą.");
        }
      } catch {
        fail("Utracono połączenie z serwerem.");
      }
    }, WATCHDOG_INTERVAL_MS);

    const img = imgRef.current;
    return () => {
      window.clearInterval(firstFrame);
      window.clearInterval(watchdog);
      // Some browsers keep an MJPEG request open after the <img> is removed; cut it explicitly.
      if (img) img.src = "data:,";
    };
  }, [streamSrc]);

  if (!streamSrc) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- a live MJPEG stream cannot go through next/image
    <img
      ref={imgRef}
      src={streamSrc}
      alt={`Obraz na żywo z kamery: ${camera.label}`}
      className={className}
      onError={() => callbacks.current.onError("Nie udało się odebrać obrazu z kamery.")}
    />
  );
}
