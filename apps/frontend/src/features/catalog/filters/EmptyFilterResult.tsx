import { Button } from '../../../components/ui/Button/Button';
import { FILTERS_COPY } from './filters.constants';

interface EmptyFilterResultProps {
  /** Resets both filter rows (and the URL) to their defaults. */
  onClear: () => void;
}

/** Shown in place of the grid when no bouquet matches the chosen budget and color. */
export function EmptyFilterResult({ onClear }: EmptyFilterResultProps) {
  return (
    <div className="rounded-[22px] border-[1.5px] border-dashed border-[#B9C2BC] px-6 py-14 text-center">
      <p className="m-0 mb-3.5 text-[17px]">{FILTERS_COPY.noMatch}</p>
      <Button type="button" onClick={onClear} className="px-[22px]">
        {FILTERS_COPY.clear}
      </Button>
    </div>
  );
}
