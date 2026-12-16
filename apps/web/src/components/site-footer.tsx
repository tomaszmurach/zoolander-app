import { Wordmark } from "@zoolander/ui";
import { ResetDemoButton } from "./reset-demo-button";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface-soft">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2">
          <Wordmark size="sm" />
          <p className="text-xs text-ink-muted">
            © 2026 ZOOLANDER 2.0 · Makieta prezentacyjna — dane demonstracyjne zapisywane lokalnie w przeglądarce.
          </p>
        </div>
        <ResetDemoButton />
      </div>
    </footer>
  );
}
