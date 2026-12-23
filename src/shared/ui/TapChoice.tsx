import type { LucideIcon } from "lucide-react";

type TapChoiceProps<T extends string> = {
  options: { value: T; label: string; icon: LucideIcon }[];
  chosen: T | null;
  onChoose: (value: T) => void;
};

/** Pilihan 1 tap yang langsung tersimpan: empat sebaris, turun baris saat teks diperbesar. */
export function TapChoice<T extends string>({ options, chosen, onChoose }: TapChoiceProps<T>) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-px border-t border-rule bg-rule">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={chosen === value}
          onClick={() => onChoose(value)}
          className="flex min-h-16 flex-col items-center justify-center gap-1 bg-field px-1 py-2 text-base leading-tight font-semibold hover:underline focus-visible:-outline-offset-4 aria-pressed:bg-ink aria-pressed:text-ground aria-pressed:focus-visible:outline-ground"
        >
          <Icon aria-hidden size={22} className="shrink-0" />{label}
        </button>
      ))}
    </div>
  );
}
