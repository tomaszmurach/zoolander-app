"use client";

import { LiveStreamMockup, type LiveCameraSource, type LiveStreamMockupProps } from "@zoolander/ui";
import { useEffect, useMemo, useState } from "react";
import { CAMERA_STATUS_URL, CameraFeed } from "./camera-feed";

const CAMERA_STREAM_URL = "/api/camera/stream";

type AnimalLiveViewProps = Omit<LiveStreamMockupProps, "renderStream" | "cameras"> & {
  cameras: LiveCameraSource[];
};

/**
 * The animal viewer with the real IP camera on the first camera ("Kamera 01").
 * Pages are pre-rendered, so whether a camera is configured is asked at runtime;
 * without one the simulated feed stays as it was.
 */
export function AnimalLiveView({ cameras, ...props }: AnimalLiveViewProps) {
  const cameraConfigured = useCameraConfigured();

  const resolvedCameras = useMemo(
    () =>
      cameraConfigured
        ? cameras.map((camera, index) =>
            index === 0
              ? { ...camera, streamUrl: CAMERA_STREAM_URL, qualityLabel: "HD 720p", hasAudio: false }
              : camera,
          )
        : cameras,
    [cameras, cameraConfigured],
  );

  return (
    <LiveStreamMockup
      {...props}
      cameras={resolvedCameras}
      renderStream={(context) => (
        <CameraFeed
          key={`${context.camera.id}-${context.reconnectKey}`}
          camera={context.camera}
          streamUrl={context.streamUrl}
          reconnectKey={context.reconnectKey}
          onReady={context.onReady}
          onError={context.onError}
          className={context.className}
        />
      )}
    />
  );
}

function useCameraConfigured(): boolean {
  const [configured, setConfigured] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    fetch(CAMERA_STATUS_URL, { cache: "no-store", signal: abort.signal })
      .then((response) => (response.ok ? (response.json() as Promise<{ configured?: boolean }>) : null))
      .then((status) => setConfigured(status?.configured === true))
      .catch(() => {
        // No API (e.g. static export) or offline: keep the simulated feed.
      });
    return () => abort.abort();
  }, []);
  return configured;
}
