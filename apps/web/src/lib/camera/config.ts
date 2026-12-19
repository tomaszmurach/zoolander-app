/**
 * Server-only settings for the IP camera (Edimax IC-3115W or any camera that
 * serves an MJPEG stream and a JPEG snapshot over HTTP with Basic auth).
 * Values come from the environment so credentials never reach the browser.
 */
export interface CameraConfig {
  baseUrl: string;
  streamPath: string;
  snapshotPath: string;
  /** Value for the Authorization header, or null when no credentials are set. */
  authorization: string | null;
}

export function getCameraConfig(): CameraConfig | null {
  const baseUrl = process.env.CAMERA_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) return null;

  const user = process.env.CAMERA_USER ?? "";
  const password = process.env.CAMERA_PASSWORD ?? "";
  return {
    baseUrl,
    streamPath: process.env.CAMERA_STREAM_PATH?.trim() || "/mjpg/video.mjpg",
    snapshotPath: process.env.CAMERA_SNAPSHOT_PATH?.trim() || "/snapshot.jpg",
    authorization: user ? `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}` : null,
  };
}

export function cameraHeaders(config: CameraConfig): HeadersInit {
  return config.authorization ? { Authorization: config.authorization } : {};
}

/** Maps an upstream HTTP status to a short Polish message for the viewer. */
export function describeCameraStatus(status: number): string {
  if (status === 401 || status === 403) return "Kamera odrzuciła dane logowania — sprawdź CAMERA_USER i CAMERA_PASSWORD.";
  if (status === 404) return "Kamera nie udostępnia tego adresu obrazu.";
  return `Kamera odpowiedziała błędem (HTTP ${status}).`;
}
