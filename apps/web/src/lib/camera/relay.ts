import { cameraHeaders, describeCameraStatus, getCameraConfig, type CameraConfig } from "./config";
import { MjpegParser } from "./mjpeg-parser";

/**
 * Keeps ONE connection to the camera's MJPEG stream and fans every frame out to
 * all connected viewers. Small IP cameras accept only a handful of concurrent
 * streams, so a class of phones plus a projector must not each open their own.
 *
 * The upstream connection opens with the first viewer, reconnects with backoff
 * while anyone is watching and closes a few seconds after the last one leaves.
 */

export const BOUNDARY = "zoolanderframe";
export const STREAM_CONTENT_TYPE = `multipart/x-mixed-replace; boundary=${BOUNDARY}`;

const CONNECT_TIMEOUT_MS = 8_000;
/** Abort and reconnect when the camera sends nothing for this long. */
const STALL_TIMEOUT_MS = 10_000;
const IDLE_GRACE_MS = 5_000;
const RETRY_MIN_MS = 1_000;
const RETRY_MAX_MS = 5_000;
/** A cached frame younger than this is sent to a new viewer right away. */
const FRESH_FRAME_MS = 3_000;

export type RelayState = "idle" | "connecting" | "streaming" | "error";

export interface RelayStatus {
  state: RelayState;
  viewers: number;
  /** Milliseconds since the last frame from the camera, or null if none yet. */
  lastFrameAgeMs: number | null;
  error: string | null;
}

type Viewer = ReadableStreamDefaultController<Uint8Array>;

const encoder = new TextEncoder();

class CameraRelay {
  private viewers = new Set<Viewer>();
  private state: RelayState = "idle";
  private error: string | null = null;
  private latestFrame: Buffer | null = null;
  private lastFrameAt = 0;
  private running = false;
  private upstream: AbortController | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;

  status(): RelayStatus {
    return {
      state: this.state,
      viewers: this.viewers.size,
      lastFrameAgeMs: this.lastFrameAt ? Date.now() - this.lastFrameAt : null,
      error: this.error,
    };
  }

  /** The newest frame if it is recent enough to stand in for a snapshot. */
  freshFrame(maxAgeMs: number): Buffer | null {
    return this.latestFrame && Date.now() - this.lastFrameAt <= maxAgeMs ? this.latestFrame : null;
  }

  /** A multipart stream for one viewer; closes when `signal` aborts or the client goes away. */
  subscribe(signal: AbortSignal): ReadableStream<Uint8Array> {
    let viewer: Viewer | null = null;
    const leave = () => {
      if (!viewer) return;
      this.viewers.delete(viewer);
      viewer = null;
      this.scheduleIdleStop();
    };

    return new ReadableStream<Uint8Array>(
      {
        start: (controller) => {
          viewer = controller;
          this.viewers.add(controller);
          if (this.idleTimer) {
            clearTimeout(this.idleTimer);
            this.idleTimer = null;
          }
          const cached = this.freshFrame(FRESH_FRAME_MS);
          if (cached) controller.enqueue(encodePart(cached));
          signal.addEventListener("abort", () => {
            const current = viewer;
            leave();
            try {
              current?.close();
            } catch {
              // already closed
            }
          });
          void this.run();
        },
        cancel: leave,
      },
      // Count-based queue: a viewer more than two frames behind skips frames
      // instead of buffering an ever-growing backlog.
      { highWaterMark: 2 },
    );
  }

  private scheduleIdleStop() {
    if (this.viewers.size > 0 || this.idleTimer) return;
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      if (this.viewers.size === 0) this.upstream?.abort();
    }, IDLE_GRACE_MS);
  }

  private async run() {
    if (this.running) return;
    this.running = true;
    let retryMs = RETRY_MIN_MS;
    try {
      while (this.viewers.size > 0) {
        const config = getCameraConfig();
        if (!config) {
          this.fail("Kamera nie jest skonfigurowana (CAMERA_URL).");
          for (const viewer of this.viewers) {
            try {
              viewer.close();
            } catch {
              // already closed
            }
          }
          this.viewers.clear();
          break;
        }
        const gotFrames = await this.pump(config);
        if (this.viewers.size === 0) break;
        if (gotFrames) retryMs = RETRY_MIN_MS;
        await sleep(retryMs);
        retryMs = Math.min(retryMs * 2, RETRY_MAX_MS);
      }
    } finally {
      this.running = false;
      this.upstream = null;
      if (this.state !== "error") this.state = "idle";
      // A viewer may have joined while the loop was finishing.
      if (this.viewers.size > 0) void this.run();
    }
  }

  /** One upstream connection. Resolves when it ends; returns whether any frame arrived. */
  private async pump(config: CameraConfig): Promise<boolean> {
    const abort = new AbortController();
    this.upstream = abort;
    this.state = "connecting";
    let gotFrames = false;
    let watchdog = setTimeout(() => abort.abort(), CONNECT_TIMEOUT_MS);
    const feedWatchdog = () => {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => abort.abort(), STALL_TIMEOUT_MS);
    };

    try {
      const response = await fetch(`${config.baseUrl}${config.streamPath}`, {
        headers: cameraHeaders(config),
        signal: abort.signal,
        cache: "no-store",
      });
      if (!response.ok || !response.body) {
        await response.body?.cancel();
        this.fail(describeCameraStatus(response.status));
        return false;
      }

      feedWatchdog();
      const parser = new MjpegParser();
      const reader = response.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        feedWatchdog();
        parser.push(value, (frame) => {
          gotFrames = true;
          this.broadcast(frame);
        });
      }
      if (this.viewers.size > 0) this.fail("Kamera zakończyła transmisję.");
    } catch {
      if (this.viewers.size > 0) {
        this.fail(gotFrames ? "Utracono połączenie z kamerą." : "Brak połączenia z kamerą — sprawdź, czy jest w sieci.");
      }
    } finally {
      clearTimeout(watchdog);
    }
    return gotFrames;
  }

  private broadcast(frame: Buffer) {
    this.latestFrame = frame;
    this.lastFrameAt = Date.now();
    this.state = "streaming";
    this.error = null;

    const part = encodePart(frame);
    for (const viewer of this.viewers) {
      if (viewer.desiredSize !== null && viewer.desiredSize <= 0) continue; // slow viewer: drop frame
      try {
        viewer.enqueue(part);
      } catch {
        this.viewers.delete(viewer);
      }
    }
  }

  private fail(message: string) {
    this.state = "error";
    this.error = message;
  }
}

function encodePart(jpeg: Buffer): Uint8Array {
  const head = encoder.encode(
    `--${BOUNDARY}\r\nContent-Type: image/jpeg\r\nContent-Length: ${jpeg.length}\r\n\r\n`,
  );
  const part = new Uint8Array(head.length + jpeg.length + 2);
  part.set(head, 0);
  part.set(jpeg, head.length);
  part.set([0x0d, 0x0a], head.length + jpeg.length);
  return part;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// One relay per server process (survives module reloads in `next dev`).
const globalRelay = globalThis as typeof globalThis & { __zoolanderCameraRelay?: CameraRelay };
export const cameraRelay = (globalRelay.__zoolanderCameraRelay ??= new CameraRelay());
