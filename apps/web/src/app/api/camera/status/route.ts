import { getCameraConfig } from "@/lib/camera/config";
import { cameraRelay } from "@/lib/camera/relay";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Whether a camera is configured, plus the relay's health for the viewer's watchdog. */
export function GET() {
  return Response.json(
    { configured: getCameraConfig() !== null, ...cameraRelay.status() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
