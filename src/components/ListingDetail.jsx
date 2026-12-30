import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Building2,
  BadgeCheck,
  Phone,
  MessageCircle,
  Share2,
  Flag,
  Bookmark,
  Heart,
  PawPrint,
  Utensils,
  Check,
  Calendar,
} from 'lucide-react';
import { CATEGORY_LABELS, SOCIETY_TYPE_LABELS } from '../data/taxonomy';

export default function ListingDetail({
  listing,
  isSaved,
  onToggleSave,
  onBack,
  onReport,
}) {
  const photos = [
    listing.coverPhotoUrl || listing.coverThumbUrl,
    ...(listing.extraPhotoUrls || []),
  ].filter(Boolean);

  const [activePhoto, setActivePhoto] = useState(0);
  const [contactRevealed, setContactRevealed] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [reported, setReported] = useState(false);

  const isSoldOut = listing.status === 'sold_out';
  const totalMonthly =
    (listing.rent || 0) + (listing.maintenance || 0) + (listing.utilitiesEstimate || 0);

  const shareText = `${listing.title} — ₹${listing.rent.toLocaleString('en-IN')}/mo in ${
    listing.societyName ? `${listing.societyName}, ` : ''
  }${listing.area}, Hyderabad (${SOCIETY_TYPE_LABELS[listing.societyType] || ''}). Zero brokerage on HydStay!`;

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#listing=${listing.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: listing.title, text: shareText, url });
        return;
      } catch {
        // Fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${url}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleReport = () => {
    onReport(listing.id);
    setReported(true);
  };

  const whatsappUrl = listing.contactWhatsApp
    ? `https://wa.me/${listing.contactWhatsApp.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hi ${listing.posterName || ''}, I saw your listing "${listing.title}" on HydStay. Is it still available?`
      )}`
    : null;

  return (
    <div className="space-y-6">
      {/* Top Back & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to listings
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(listing.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              isSaved
                ? 'border-teal-700 bg-teal-50 text-teal-800'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {copiedShare ? (
              <>
                <Check className="h-4 w-4 text-teal-700" />
                Copied
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Share
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReport}
            disabled={reported}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
          >
            <Flag className="h-4 w-4" />
            {reported ? 'Reported' : 'Report'}
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Gallery & Description */}
        <div className="space-y-5 lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="relative aspect-[16/10] w-full bg-gray-100">
              {photos[activePhoto] ? (
                <img
                  src={photos[activePhoto]}
                  alt={listing.title}
                  className={`h-full w-full object-cover ${
                    isSoldOut ? 'grayscale opacity-75' : ''
                  }`}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  No photos uploaded
                </div>
              )}

              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                {isSoldOut ? (
                  <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white">
                    Sold Out / Filled
                  </span>
                ) : (
                  <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-900 shadow-xs">
                    {CATEGORY_LABELS[listing.category]}
                  </span>
                )}
                <span className="rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold text-white">
                  {SOCIETY_TYPE_LABELS[listing.societyType]}
                </span>
              </div>
            </div>

            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-gray-100 p-3">
                {photos.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      activePhoto === idx ? 'border-teal-700' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {listing.videoUrl && (
              <div className="border-t border-gray-100 p-4">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Walkthrough Video
                </h4>
                <video
                  controls
                  preload="metadata"
                  src={listing.videoUrl}
                  className="max-h-96 w-full rounded-xl bg-black"
                />
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              {listing.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-teal-700" />
                {listing.societyName ? `${listing.societyName}, ` : ''}
                {listing.area}, Hyderabad
              </span>
              {listing.landmark && (
                <span className="text-gray-500">&middot; {listing.landmark}</span>
              )}
              <span className="inline-flex items-center gap-1.5 text-gray-500">
                <Calendar className="h-4 w-4" />
                Available: {listing.availableFrom || 'Immediate'}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {listing.sharingType}
              </span>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                {listing.furnishing}
              </span>
              {listing.coupleFriendly && (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">
                  <Heart className="h-3.5 w-3.5" /> Couple-friendly
                </span>
              )}
              {listing.petFriendly && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                  <PawPrint className="h-3.5 w-3.5" /> Pet-friendly
                </span>
              )}
              {listing.foodIncluded && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <Utensils className="h-3.5 w-3.5" /> Food included
                </span>
              )}
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <h2 className="text-base font-semibold text-gray-900">About this place</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                {listing.description}
              </p>
            </div>

            {listing.lifestyleTags?.length > 0 && (
              <div className="mt-6 border-t border-gray-100 pt-5">
                <h2 className="text-base font-semibold text-gray-900">
                  Lifestyle &amp; House Rules
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.lifestyleTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-teal-100 bg-teal-50/70 px-3 py-1 text-xs font-medium text-teal-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {listing.amenities?.length > 0 && (
              <div className="mt-6 border-t border-gray-100 pt-5">
                <h2 className="text-base font-semibold text-gray-900">Amenities</h2>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {listing.amenities.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700"
                    >
                      <Check className="h-3.5 w-3.5 text-teal-700" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Cost Breakdown + Poster & Free Contact */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-bold text-gray-900">
                ₹{listing.rent.toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-gray-500">per month</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-teal-700">
              Zero Brokerage &middot; Zero Contact Fee
            </p>

            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Security Deposit</span>
                <span className="font-medium text-gray-900">
                  ₹{(listing.deposit || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Maintenance</span>
                <span className="font-medium text-gray-900">
                  {listing.maintenance ? `₹${listing.maintenance.toLocaleString('en-IN')}/mo` : 'Included'}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Est. Utilities (Cook/Maid/Wi-Fi)</span>
                <span className="font-medium text-gray-900">
                  {listing.utilitiesEstimate
                    ? `₹${listing.utilitiesEstimate.toLocaleString('en-IN')}/mo`
                    : 'Included'}
                </span>
              </div>
              {listing.setupCost > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>One-time Setup Cost</span>
                  <span className="font-medium text-gray-900">
                    ₹{listing.setupCost.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-gray-100 pt-2 font-semibold text-gray-900">
                <span>Total Monthly Estimate</span>
                <span>₹{totalMonthly.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Posted By
            </h3>
            <p className="mt-1.5 text-lg font-semibold text-gray-900">
              {listing.posterName || 'Resident'}
            </p>

            {listing.companyName && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-teal-100 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-800">
                <Building2 className="h-4 w-4" />
                <span>Works at {listing.companyName}</span>
                {listing.companyVerified && (
                  <BadgeCheck className="h-4 w-4 text-teal-600" />
                )}
              </div>
            )}

            <p className="mt-3 text-xs text-gray-500">
              Freshness confirmed{' '}
              {Math.max(
                0,
                Math.floor((Date.now() - (listing.lastConfirmedAt || listing.createdAt)) / 86400000)
              ) === 0
                ? 'today'
                : `${Math.floor(
                    (Date.now() - (listing.lastConfirmedAt || listing.createdAt)) / 86400000
                  )} day(s) ago`}
            </p>

            <div className="mt-4 space-y-2.5">
              {isSoldOut ? (
                <div className="rounded-xl bg-gray-100 p-3 text-center text-sm font-medium text-gray-600">
                  This listing is marked Sold Out / Filled. Contact details are hidden.
                </div>
              ) : !contactRevealed ? (
                <button
                  type="button"
                  onClick={() => setContactRevealed(true)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  <Phone className="h-4 w-4" />
                  Show Phone &amp; WhatsApp (Free)
                </button>
              ) : (
                <>
                  <a
                    href={`tel:${(listing.contactPhone || '').replace(/\s/g, '')}`}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-teal-700 bg-teal-50 text-sm font-semibold text-teal-900"
                  >
                    <Phone className="h-4 w-4" />
                    {listing.contactPhone}
                  </a>
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] text-sm font-semibold text-white hover:bg-[#15803D]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Chat on WhatsApp
                    </a>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
