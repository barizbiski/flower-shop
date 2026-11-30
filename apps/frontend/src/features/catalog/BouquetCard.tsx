import type { Bouquet } from '@flower-shop/shared';
import { assetUrl } from '../../lib/cms/assets';
import { CATALOG_COPY, COVER_IMAGE_WIDTH } from './catalog.constants';
import { formatPrice } from './catalog.utils';

function FlowerIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <circle cx="12" cy="8" r="2" />
      <circle cx="12" cy="4.5" r="2" />
      <circle cx="15.5" cy="8" r="2" />
      <circle cx="12" cy="11.5" r="2" />
      <circle cx="8.5" cy="8" r="2" />
      <path d="M12 13.5V21M12 18c-1.6-1.8-3.6-2.2-5-1.8.6 1.8 2.6 2.6 5 1.8zM12 18c1.6-1.8 3.6-2.2 5-1.8-.6 1.8-2.6 2.6-5 1.8z" strokeLinejoin="round" />
    </svg>
  );
}

interface BouquetCardProps {
  bouquet: Bouquet;
  /** Background behind the image (one of CARD_TINTS). */
  tint: string;
}

/**
 * One bouquet in the catalog grid, styled after the design's product card. Display only: the
 * design's heart, size badge, gift options and buttons are added when those features exist.
 */
export function BouquetCard({ bouquet, tint }: BouquetCardProps) {
  const soldOut = bouquet.stock <= 0;
  const occasions = bouquet.occasions.map((o) => o.name).join(', ');

  return (
    <article className="flex w-full flex-col overflow-hidden rounded-[22px] border border-[#E3E6E1] bg-white">
      <div className="relative flex aspect-square items-center justify-center" style={{ background: tint }}>
        {bouquet.coverImage ? (
          <img
            src={assetUrl(bouquet.coverImage, { width: COVER_IMAGE_WIDTH })}
            alt={`${bouquet.name} bouquet`}
            loading="lazy"
            className={`h-[88%] w-[88%] object-contain mix-blend-multiply ${soldOut ? 'opacity-50' : ''}`}
          />
        ) : (
          <span className="text-[#B9C2BC]">
            <FlowerIcon />
          </span>
        )}
        {soldOut && (
          <span className="absolute top-3.5 left-3.5 rounded-full bg-[#1E2B24] px-2.5 py-1.5 text-xs font-semibold text-white">
            {CATALOG_COPY.soldOut}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 font-display text-2xl font-normal">{bouquet.name}</h2>
          <span className="text-lg font-bold whitespace-nowrap">{formatPrice(bouquet.price)}</span>
        </div>
        {bouquet.description && (
          <p className="m-0 line-clamp-3 text-[15px] leading-normal text-[#5B6660]">{bouquet.description}</p>
        )}
        {occasions && (
          <p className="m-0 text-[13px] font-semibold text-[#2F5D46]">
            {CATALOG_COPY.perfectFor} {occasions}
          </p>
        )}
      </div>
    </article>
  );
}
