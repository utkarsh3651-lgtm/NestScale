import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, RotateCcw, LocateFixed } from 'lucide-react';
import {
  CATEGORIES,
  SOCIETY_TYPES,
  HYDERABAD_AREAS,
  RADIUS_OPTIONS,
  POPULAR_COMPANIES,
  LIFESTYLE_TAGS,
  AMENITIES,
} from '../data/taxonomy';

export default function FilterBar({
  filters,
  onChange,
  onReset,
  onUseMyLocation,
  locating,
  resultCount,
}) {
  const [expanded, setExpanded] = useState(false);

  const update = (patch) => onChange({ ...filters, ...patch });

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
              update({
                area: nextArea,
                userCoords: null,
                radiusKm: nextArea === 'all' ? 0 : filters.radiusKm || 5,
              });
            }}
            className="h-10 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50/70 px-2.5 text-sm text-gray-800 focus:border-teal-600 focus:bg-white focus:outline-none"
          >
            <option value="all">
              {filters.userCoords ? 'Near Me' : 'All Areas (Hyd)'}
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
            onClick={onReset}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
            title="Reset all filters"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Row 3: Quick Toggle Chips + Radius Filter */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {(filters.area !== 'all' || filters.userCoords) && (
            <div className="flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/60 px-2.5 py-0.5">
              <span className="text-[11px] font-semibold text-teal-800">Radius:</span>
              <select
                value={filters.radiusKm}
                onChange={(e) => update({ radiusKm: Number(e.target.value) })}
                aria-label="Search radius"
                className="bg-transparent text-xs font-semibold text-teal-900 focus:outline-none cursor-pointer"
              >
                {RADIUS_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={Boolean(filters.userCoords) && opt.value === 0}
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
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
