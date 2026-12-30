import React from 'react';
import {
  MapPin,
  Building2,
  Bookmark,
  BadgeCheck,
  Heart,
  PawPrint,
  Utensils,
} from 'lucide-react';
import { CATEGORY_LABELS, SOCIETY_TYPE_LABELS } from '../data/taxonomy';
import { formatDistance } from '../lib/geo';

function timeAgo(ts) {
  const diffDays = Math.max(0, Math.floor((Date.now() - ts) / 86400000));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return '1d ago';
  return `${diffDays}d ago`;
}

export default function ListingCard({ listing, isSaved, onToggleSave, onOpen, distanceKm }) {
  const isSoldOut = listing.status === 'sold_out';
  const totalApprox =
    (listing.rent || 0) + (listing.maintenance || 0) + (listing.utilitiesEstimate || 0);

  return (
    <article
      onClick={() => onOpen(listing)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md"
    >
      {/* Thumbnail (lazy loaded WebP ~25-40KB in production) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
        {listing.coverThumbUrl || listing.coverPhotoUrl ? (
          <img
            src={listing.coverThumbUrl || listing.coverPhotoUrl}
            alt={listing.title}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
              isSoldOut ? 'grayscale opacity-70' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
            No photo
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {isSoldOut ? (
            <span className="rounded-full bg-gray-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              Sold Out / Filled
            </span>
          ) : (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-gray-900 shadow-xs backdrop-blur-xs">
              {CATEGORY_LABELS[listing.category] || listing.category}
            </span>
          )}
          <span className="rounded-full bg-teal-700/90 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            {SOCIETY_TYPE_LABELS[listing.societyType] || listing.societyType}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(listing.id);
          }}
          aria-label={isSaved ? 'Remove bookmark' : 'Save listing'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-xs transition ${
            isSaved
              ? 'bg-teal-700 text-white'
              : 'bg-white/95 text-gray-700 hover:bg-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-2.5 left-3 rounded-md bg-gray-900/70 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
          Posted {timeAgo(listing.createdAt)}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <div className="text-xl font-bold tracking-tight text-gray-900">
            ₹{listing.rent.toLocaleString('en-IN')}
            <span className="text-xs font-normal text-gray-500">/mo</span>
          </div>
          <span className="text-xs font-medium text-gray-500">{listing.sharingType}</span>
        </div>

        {totalApprox > listing.rent && (
          <p className="mt-0.5 text-[11px] text-gray-500">
            ~₹{totalApprox.toLocaleString('en-IN')}/mo incl. maint. &amp; utilities
          </p>
        )}

        <h3 className="mt-2 line-clamp-2 text-[15px] font-semibold leading-snug text-gray-900 group-hover:text-teal-800">
          {listing.title}
        </h3>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-600">
          <div className="flex min-w-0 items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            <span className="truncate">
              {listing.societyName ? `${listing.societyName}, ` : ''}
              {listing.area}
            </span>
          </div>
          {distanceKm != null && (
            <span className="shrink-0 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800">
              {formatDistance(distanceKm)}
            </span>
          )}
        </div>

        {/* Workplace / Company Badge */}
        {listing.companyName && (
          <div className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-md border border-teal-100 bg-teal-50/70 px-2 py-1 text-xs font-medium text-teal-800">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span>Works at {listing.companyName}</span>
            {listing.companyVerified && (
              <BadgeCheck className="h-3.5 w-3.5 text-teal-600" title="Work email verified" />
            )}
          </div>
        )}

        {/* Quick Policy Pills */}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {listing.coupleFriendly && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
              <Heart className="h-3 w-3" /> Couple
            </span>
          )}
          {listing.petFriendly && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
              <PawPrint className="h-3 w-3" /> Pet-friendly
            </span>
          )}
          {listing.foodIncluded && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              <Utensils className="h-3 w-3" /> Food incl.
            </span>
          )}
          {listing.lifestyleTags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
