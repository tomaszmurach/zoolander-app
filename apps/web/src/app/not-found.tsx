import { buttonClasses, SectionHeader } from "@zoolander/ui";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 px-4 py-20 sm:py-28">
      <SectionHeader
        as="h1"
        align="center"
        eyebrow="Błąd 404"
        title="Nie znaleziono strony"
        description="Ta sekcja makiety jest jeszcze w przygotowaniu albo adres jest nieprawidłowy."
      />
      <Link href="/" className={buttonClasses({ variant: "primary" })}>
        ← Powrót do sklepu
      </Link>
    </div>
  );
}
