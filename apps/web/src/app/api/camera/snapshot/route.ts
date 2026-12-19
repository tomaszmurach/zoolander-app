import { cameraHeaders, describeCameraStatus, getCameraConfig } from "@/lib/camera/config";
import { cameraRelay } from "@/lib/camera/relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SNAPSHOT_TIMEOUT_MS = 6_000;
const NO_STORE = { "Cache-Control": "no-store" };

/** One JPEG from the camera; also used by the viewer to check the camera is reachable. */
export async function GET() {
  const config = getCameraConfig();
  if (!config) {
    return Response.json({ error: "Kamera nie jest skonfigurowana (CAMERA_URL)." }, { status: 503, headers: NO_STORE });
  }

  // While the stream is running, reuse its latest frame instead of a second request to the camera.
  const cached = cameraRelay.freshFrame(2_000);
  if (cached) return jpeg(cached);

  try {
    const response = await fetch(`${config.baseUrl}${config.snapshotPath}`, {
      headers: cameraHeaders(config),
      signal: AbortSignal.timeout(SNAPSHOT_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) {
      await response.body?.cancel();
      return Response.json({ error: describeCameraStatus(response.status) }, { status: 502, headers: NO_STORE });
    }
    return jpeg(Buffer.from(await response.arrayBuffer()));
  } catch {
    return Response.json(
      { error: "Brak połączenia z kamerą — sprawdź, czy jest w sieci." },
      { status: 504, headers: NO_STORE },
    );
  }
}

function jpeg(body: Buffer) {
  return new Response(new Uint8Array(body), { headers: { "Content-Type": "image/jpeg", ...NO_STORE } });
}
