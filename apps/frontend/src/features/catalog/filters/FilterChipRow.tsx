import { useId } from 'react';

export interface FilterChipOption<T> {
  value: T;
  label: string;
  /** CSS color of a small swatch shown before the label (Color row). */
  swatch?: string;
}

interface FilterChipRowProps<T> {
  /** Row name shown before the chips, e.g. "Budget". */
  label: string;
  options: readonly FilterChipOption<T>[];
  /** Value of the selected chip; exactly one chip is selected at a time. */
  selected: T;
  onSelect: (value: T) => void;
}

/**
 * A labelled row of single-select pill buttons, styled after the design's catalog filter chips.
 * Each chip is a real button with `aria-pressed`, at least 44px tall, and the row wraps on narrow screens.
 */
export function FilterChipRow<T extends string | number | null>({ label, options, selected, onSelect }: FilterChipRowProps<T>) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2.5">
      <span id={labelId} className="w-[90px] text-sm font-semibold text-[#46524B]">
        {label}
      </span>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(option.value)}
            className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-[18px] font-sans text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E2B24] ${
              isSelected
                ? 'border-[#1E2B24] bg-[#1E2B24] text-white'
                : 'border-[#D5DAD6] bg-white text-[#1E2B24] hover:border-[#1E2B24]'
            }`}
          >
            {option.swatch && (
              <span
                aria-hidden="true"
                className="size-4 shrink-0 rounded-full border border-black/15"
                style={{ background: option.swatch }}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
