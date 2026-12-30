import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  LocateFixed,
  Link2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import {
  CATEGORIES,
  SOCIETY_TYPES,
  HYDERABAD_AREAS,
  POPULAR_COMPANIES,
  LIFESTYLE_TAGS,
  AMENITIES,
} from '../data/taxonomy';
import { parseGoogleMapsUrl } from '../lib/geo';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  onUseMyLocation,
  locating,
  resultCount,
}) {
  const [expanded, setExpanded] = useState(false);
  const [mapsInput, setMapsInput] = useState('');
  const [mapsStatus, setMapsStatus] = useState(null); // { type: 'ok'|'short'|'err', text, url? }

  const update = (patch) => onChange({ ...filters, ...patch });

  const handleMapsUrlChange = (value) => {
    setMapsInput(value);
    if (!value.trim()) {
      setMapsStatus(null);
      if (filters.mapsPin) {
        update({ mapsPin: null, radiusKm: filters.area !== 'all' ? filters.radiusKm : 0 });
      }
      return;
    }
    const parsed = parseGoogleMapsUrl(value);
    if (parsed?.lat != null && parsed?.lng != null) {
      setMapsStatus({
        type: 'ok',
        text: `Pin locked: ${parsed.label} (${parsed.lat.toFixed(4)}, ${parsed.lng.toFixed(4)})`,
      });
      update({
        mapsPin: parsed,
        userCoords: null,
        area: 'all',
        radiusKm: filters.radiusKm > 0 ? Math.min(10, filters.radiusKm) : 5,
      });
    } else if (parsed?.isShortLink) {
      setMapsStatus({
        type: 'short',
        text: 'Short link detected — browsers cannot expand maps.app.goo.gl links directly. Open it, copy the full google.com/maps URL from the address bar (or right-click pin → copy coordinates), and paste here.',
        url: parsed.url,
      });
    } else if (parsed?.needsExpandedCoords) {
      setMapsStatus({
        type: 'err',
        text: 'This Google Maps URL does not contain coordinates yet. Click the exact pin on Google Maps and paste the URL with @lat,lng (or right-click the pin to copy lat, lng).',
      });
    } else {
      setMapsStatus({
        type: 'err',
        text: 'Paste any Google Maps link (google.com/maps, maps.google.com) or coordinates (e.g. 17.4401, 78.3489).',
      });
    }
  };

  const clearMapsPin = () => {
    setMapsInput('');
    setMapsStatus(null);
    update({ mapsPin: null, radiusKm: filters.area !== 'all' ? filters.radiusKm : 0 });
  };

  const handleFullReset = () => {
    setMapsInput('');
    setMapsStatus(null);
    onReset();
  };

  const toggleArrayItem = (key, value) => {
    const list = filters[key] || [];
    const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    update({ [key]: next });
  };

  const activeExtraCount =
    (filters.coupleFriendly ? 1 : 0) +
    (filters.petFriendly ? 1 : 0) +
    (filters.foodIncluded ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.company ? 1 : 0) +
    (filters.lifestyleTags?.length || 0) +
    (filters.amenities?.length || 0);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs">
      {/* Row 1: Category Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => update({ category: cat.id })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              filters.category === cat.id
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Row 2: Core Search Controls */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => update({ query: e.target.value })}
            placeholder="Search society (Prestige, My Home...), area, company..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/70 pl-9 pr-8 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => update({ query: '' })}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2 lg:col-span-2">
          <select
            value={filters.area}
            onChange={(e) => {
              const nextArea = e.target.value;
              setMapsInput('');
              setMapsStatus(null);
              update({
                area: nextArea,
                userCoords: null,
                mapsPin: null,
                radiusKm: nextArea === 'all' ? 0 : filters.radiusKm || 5,
              });
            }}
            className="h-10 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 text-sm text-gray-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="all">
              {filters.mapsPin
                ? filters.mapsPin.label
                : filters.userCoords
                  ? 'Near Me'
                  : 'All Areas (Hyd)'}
            </option>
            {HYDERABAD_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onUseMyLocation}
            disabled={locating}
            title="Use my current location (zero-cost browser GPS)"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition ${
              filters.userCoords
                ? 'border-teal-700 bg-teal-50 text-teal-800'
                : 'border-gray-200 bg-gray-50/70 text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <LocateFixed className={`h-4 w-4 ${locating ? 'animate-pulse' : ''}`} />
          </button>
        </div>

        <div className="lg:col-span-2">
          <select
            value={filters.societyType}
            onChange={(e) => update({ societyType: e.target.value })}
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3 text-sm text-gray-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            {SOCIETY_TYPES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-center rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-1 lg:col-span-2">
          <div className="flex items-center justify-between text-[11px] font-medium text-gray-600">
            <span>Max Rent</span>
            <span className="font-semibold text-gray-900">
              {filters.maxRent >= 60000
                ? '₹60k+'
                : `₹${(filters.maxRent / 1000).toFixed(0)}k`}
            </span>
          </div>
          <input
            type="range"
            min={6000}
            max={60000}
            step={1000}
            value={filters.maxRent}
            onChange={(e) => update({ maxRent: Number(e.target.value) })}
            className="h-1.5 w-full cursor-pointer accent-teal-700"
          />
        </div>

        <div className="flex items-center gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition ${
              expanded || activeExtraCount > 0
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
            {activeExtraCount > 0 && (
              <span className="rounded-full bg-teal-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {activeExtraCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={handleFullReset}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
            title="Reset all filters"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Row 2.5: Google Maps Link Input + 0-10 km Radius Slider */}
      <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-teal-100 bg-teal-50/40 p-3 md:grid-cols-12 md:items-center">
        <div className="relative md:col-span-7">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-700" />
          <input
            type="text"
            value={mapsInput}
            onChange={(e) => handleMapsUrlChange(e.target.value)}
            placeholder="Paste any Google Maps link (google.com/maps, maps.google.com) or lat, lng"
            className="h-10 w-full rounded-lg border border-teal-200 bg-white pl-9 pr-9 text-xs text-gray-900 placeholder:text-gray-400 focus:border-teal-600 focus:outline-none sm:text-sm"
          />
          {mapsInput && (
            <button
              type="button"
              onClick={clearMapsPin}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              title="Clear Google Maps link"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 md:col-span-5">
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-teal-900">
              <span>Search Radius</span>
              <span>
                {filters.radiusKm === 0
                  ? 'Exact area / Off'
                  : `${filters.radiusKm.toFixed(filters.radiusKm % 1 === 0 ? 0 : 1)} km`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={Math.min(10, filters.radiusKm || 0)}
              onChange={(e) => update({ radiusKm: Number(e.target.value) })}
              aria-label="Radius in kilometers (0 to 10 km)"
              className="h-1.5 w-full cursor-pointer accent-teal-700"
            />
            <div className="mt-0.5 flex justify-between text-[10px] text-teal-700/80">
              <span>0 km</span>
              <span>5 km</span>
              <span>10 km</span>
            </div>
          </div>
        </div>

        {mapsStatus && (
          <div
            className={`md:col-span-12 flex flex-wrap items-center gap-1.5 text-xs font-medium ${
              mapsStatus.type === 'ok'
                ? 'text-teal-800'
                : mapsStatus.type === 'short'
                  ? 'text-amber-800'
                  : 'text-rose-700'
            }`}
          >
            {mapsStatus.type === 'ok' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            <span>{mapsStatus.text}</span>
            {mapsStatus.url && (
              <a
                href={mapsStatus.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-amber-950"
              >
                Open link <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </div>

      {/* Row 3: Quick Toggle Chips */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'coupleFriendly', label: 'Couple-friendly' },
            { key: 'petFriendly', label: 'Pet-friendly' },
            { key: 'foodIncluded', label: 'Food included (PG)' },
            { key: 'verifiedOnly', label: 'Verified work email' },
          ].map((toggle) => (
            <button
              key={toggle.key}
              type="button"
              onClick={() => update({ [toggle.key]: !filters[toggle.key] })}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                filters[toggle.key]
                  ? 'border-teal-700 bg-teal-50 text-teal-800'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {toggle.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-medium text-gray-500">
          {resultCount} {resultCount === 1 ? 'listing' : 'listings'} found
        </span>
      </div>

      {/* Expanded Rich Filters Drawer */}
      {expanded && (
        <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                Poster Company / Workplace
              </label>
              <select
                value={filters.company}
                onChange={(e) => update({ company: e.target.value })}
                className="h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 focus:border-teal-600 focus:outline-none"
              >
                <option value="">Any company</option>
                {POPULAR_COMPANIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                Gender Preference
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'all', label: 'Any' },
                  { id: 'female', label: 'Female' },
                  { id: 'male', label: 'Male' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => update({ gender: g.id })}
                    className={`flex-1 rounded-lg border py-1.5 text-sm font-medium transition ${
                      filters.gender === g.id
                        ? 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Lifestyle Compatibility
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LIFESTYLE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleArrayItem('lifestyleTags', tag)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    filters.lifestyleTags?.includes(tag)
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Amenities
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AMENITIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleArrayItem('amenities', item)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    filters.amenities?.includes(item)
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
