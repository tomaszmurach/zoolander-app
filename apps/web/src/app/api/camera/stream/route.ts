import { getCameraConfig } from "@/lib/camera/config";
import { cameraRelay, STREAM_CONTENT_TYPE } from "@/lib/camera/relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Live MJPEG stream, relayed from the camera (one upstream connection for all viewers). */
export function GET(request: Request) {
  if (!getCameraConfig()) {
    return Response.json({ error: "Kamera nie jest skonfigurowana (CAMERA_URL)." }, { status: 503 });
  }
  return new Response(cameraRelay.subscribe(request.signal), {
    headers: {
      "Content-Type": STREAM_CONTENT_TYPE,
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
