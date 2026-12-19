const SOI = Buffer.from([0xff, 0xd8, 0xff]);
const EOI = Buffer.from([0xff, 0xd9]);
/** Drop the buffer if a single frame grows past this (corrupt stream). */
const MAX_BUFFER_BYTES = 8 * 1024 * 1024;

/**
 * Splits an MJPEG (multipart/x-mixed-replace) byte stream into JPEG frames.
 *
 * It does not depend on the multipart boundary, which cameras often declare
 * inconsistently: each frame starts at the JPEG start-of-image marker. When the
 * part headers carry a Content-Length it is used to find the end of the frame;
 * otherwise the end-of-image marker is.
 */
export class MjpegParser {
  private buffer: Buffer = Buffer.alloc(0);

  push(chunk: Uint8Array, onFrame: (jpeg: Buffer) => void): void {
    this.buffer = this.buffer.length === 0 ? Buffer.from(chunk) : Buffer.concat([this.buffer, chunk]);

    for (;;) {
      const start = this.buffer.indexOf(SOI);
      if (start < 0) {
        // Only part headers so far; keep a small tail in case a marker is split.
        if (this.buffer.length > 64 * 1024) this.buffer = this.buffer.subarray(this.buffer.length - 2);
        return;
      }

      let end = -1;
      const length = lastContentLength(this.buffer.subarray(0, start).toString("latin1"));
      if (length !== null && length > 4) {
        if (this.buffer.length < start + length) return this.guardSize();
        if (this.buffer[start + length - 2] === 0xff && this.buffer[start + length - 1] === 0xd9) {
          end = start + length;
        }
      }
      if (end < 0) {
        const eoi = this.buffer.indexOf(EOI, start + SOI.length);
        if (eoi < 0) return this.guardSize();
        end = eoi + EOI.length;
      }

      onFrame(Buffer.from(this.buffer.subarray(start, end)));
      this.buffer = this.buffer.subarray(end);
    }
  }

  private guardSize(): void {
    if (this.buffer.length > MAX_BUFFER_BYTES) this.buffer = Buffer.alloc(0);
  }
}

function lastContentLength(headers: string): number | null {
  const matches = [...headers.matchAll(/content-length:\s*(\d+)/gi)];
  const last = matches.at(-1);
  return last ? Number(last[1]) : null;
}
