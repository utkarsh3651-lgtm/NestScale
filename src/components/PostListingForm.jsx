import React, { useState } from 'react';
import { Upload, X, CheckCircle2, ArrowLeft } from 'lucide-react';
import {
  HYDERABAD_AREAS,
  POPULAR_SOCIETIES,
  POPULAR_COMPANIES,
  LIFESTYLE_TAGS,
  AMENITIES,
  FURNISHING_OPTIONS,
  SHARING_OPTIONS,
} from '../data/taxonomy';
import { compressListingPhoto, formatBytes } from '../lib/imageCompressor';
import { uploadCompressedMedia, createListing } from '../lib/listingsService';

export default function PostListingForm({ user, onCreated, onCancel }) {
  const [form, setForm] = useState({
    category: 'flatmate',
    title: '',
    genderPreference: 'female',
    coupleFriendly: false,
    petFriendly: false,
    area: 'Gachibowli',
    societyType: 'gated',
    societyName: '',
    landmark: '',
    rent: 18000,
    deposit: 36000,
    maintenance: 0,
    utilitiesEstimate: 0,
    setupCost: 0,
    foodIncluded: false,
    sharingType: 'Private Room',
    furnishing: 'Fully Furnished',
    availableFrom: 'Immediate',
    companyName: '',
    lifestyleTags: ['WFH Friendly'],
    amenities: ['Wi-Fi', 'Power Backup'],
    description: '',
    posterName: user?.displayName || '',
    contactPhone: '',
    contactWhatsApp: '',
  });

  const [compressedPhotos, setCompressedPhotos] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const toggleTag = (key, val) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(val)
        ? prev[key].filter((x) => x !== val)
        : [...prev[key], val],
    }));
  };

  const handlePhotoFiles = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - compressedPhotos.length);
    if (!files.length) return;
    setCompressing(true);
    setError('');
    try {
      const processed = [];
      for (const file of files) {
        processed.push(await compressListingPhoto(file));
      }
      setCompressedPhotos((prev) => [...prev, ...processed].slice(0, 6));
    } catch {
      setError('Could not compress one of the images. Please try a JPG/PNG/WebP photo.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const handleVideoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError('Keep walkthrough videos under 15 MB to protect free storage.');
      return;
    }
    setError('');
    setVideoFile(file);
  };

  const totalOriginal = compressedPhotos.reduce((s, p) => s + p.originalBytes, 0);
  const totalCompressed = compressedPhotos.reduce((s, p) => s + p.compressedBytes, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.contactPhone.trim()) {
      setError('Please enter a listing title and contact phone number.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const listingKey = `post_${Date.now()}`;
      const media = await uploadCompressedMedia({
        listingKey,
        compressedPhotos,
        videoFile,
      });

      const created = await createListing({
        ...form,
        rent: Number(form.rent) || 0,
        deposit: Number(form.deposit) || 0,
        maintenance: Number(form.maintenance) || 0,
        utilitiesEstimate: Number(form.utilitiesEstimate) || 0,
        setupCost: Number(form.setupCost) || 0,
        contactWhatsApp: (form.contactWhatsApp || form.contactPhone).replace(/\D/g, ''),
        companyVerified: false,
        posterUid: user?.uid || 'local-user',
        ...media,
      });
      onCreated(created);
    } catch (err) {
      console.error('Publish listing failed:', err);
      setError(`Failed to publish listing: ${err?.code || err?.message || 'Please try again.'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Post a Flat or PG (Free)</h1>
          <p className="text-sm text-gray-500">
            Photos auto-compress to WebP before upload. You can mark Sold Out anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Cancel
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Basic Details */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Listing Basics
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Category</label>
            <select
              value={form.category}
              onChange={(e) => update({ category: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              <option value="flatmate">Flatmate / Replacement</option>
              <option value="flat">Full Flat</option>
              <option value="pg_male">Male PG</option>
              <option value="pg_female">Female PG</option>
              <option value="pg_colive">Co-live PG</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Preferred Tenant
            </label>
            <select
              value={form.genderPreference}
              onChange={(e) => update({ genderPreference: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="any">Any</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="e.g. Master Bedroom in 3BHK — Female Replacement"
            className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {[
            { key: 'coupleFriendly', label: 'Couple-friendly' },
            { key: 'petFriendly', label: 'Pet-friendly' },
            { key: 'foodIncluded', label: 'Food included (PG)' },
          ].map((item) => (
            <label
              key={item.key}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                form[item.key]
                  ? 'border-teal-700 bg-teal-50 text-teal-800'
                  : 'border-gray-200 bg-white text-gray-700'
              }`}
            >
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) => update({ [item.key]: e.target.checked })}
                className="accent-teal-700"
              />
              {item.label}
            </label>
          ))}
        </div>
      </div>

      {/* Location & Workplace */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Location, Society &amp; Company
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Area (Hyderabad)</label>
            <select
              value={form.area}
              onChange={(e) => update({ area: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              {HYDERABAD_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Society Type</label>
            <select
              value={form.societyType}
              onChange={(e) => update({ societyType: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              <option value="gated">Gated Society</option>
              <option value="ungated">Ungated Society</option>
              <option value="standalone">Standalone Building</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Society / PG Name
            </label>
            <input
              list="societies-list"
              value={form.societyName}
              onChange={(e) => update({ societyName: e.target.value })}
              placeholder="e.g. Prestige High Fields"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            />
            <datalist id="societies-list">
              {POPULAR_SOCIETIES.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Your Company (Optional)
            </label>
            <input
              list="companies-list"
              value={form.companyName}
              onChange={(e) => update({ companyName: e.target.value })}
              placeholder="e.g. Microsoft, Amazon, Deloitte"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            />
            <datalist id="companies-list">
              {POPULAR_COMPANIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Cost Breakdown
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            { key: 'rent', label: 'Monthly Rent (₹)' },
            { key: 'deposit', label: 'Deposit (₹)' },
            { key: 'maintenance', label: 'Maintenance (₹)' },
            { key: 'utilitiesEstimate', label: 'Utilities Est. (₹)' },
            { key: 'setupCost', label: 'One-time Setup (₹)' },
          ].map((field) => (
            <div key={field.key}>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                {field.label}
              </label>
              <input
                type="number"
                min="0"
                value={form[field.key]}
                onChange={(e) => update({ [field.key]: e.target.value })}
                className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
              />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Sharing</label>
            <select
              value={form.sharingType}
              onChange={(e) => update({ sharingType: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              {SHARING_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Furnishing</label>
            <select
              value={form.furnishing}
              onChange={(e) => update({ furnishing: e.target.value })}
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            >
              {FURNISHING_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">Available From</label>
            <input
              type="text"
              value={form.availableFrom}
              onChange={(e) => update({ availableFrom: e.target.value })}
              placeholder="Immediate / 1st May"
              className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Media Upload with live WebP compression */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Photos &amp; Video (Auto-Compressed WebP)
          </h2>
          {totalOriginal > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {formatBytes(totalOriginal)} → {formatBytes(totalCompressed)} saved
            </span>
          )}
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center hover:border-teal-500 hover:bg-teal-50/30">
          <Upload className="h-6 w-6 text-teal-700" />
          <span className="mt-2 text-sm font-medium text-gray-800">
            {compressing ? 'Compressing to WebP...' : 'Upload up to 6 photos (1st = cover photo)'}
          </span>
          <span className="mt-0.5 text-xs text-gray-500">
            Cover photo is retained even if you delete the post later; extras &amp; video are removed.
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoFiles}
            className="hidden"
          />
        </label>

        {compressedPhotos.length > 0 && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {compressedPhotos.map((p, idx) => (
              <div key={idx} className="relative overflow-hidden rounded-lg border border-gray-200">
                <img src={p.thumbDataUrl} alt="" className="aspect-square w-full object-cover" />
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCompressedPhotos((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-700">
            Optional Walkthrough Video (max 15 MB)
          </label>
          <input
            type="file"
            accept="video/*"
            onChange={handleVideoFile}
            className="block w-full text-xs text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-1.5 file:text-xs file:font-medium hover:file:bg-gray-200"
          />
          {videoFile && (
            <p className="mt-1 text-xs text-teal-700">
              Attached: {videoFile.name} ({formatBytes(videoFile.size)})
            </p>
          )}
        </div>
      </div>

      {/* Tags & Description */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Description, Lifestyle &amp; Amenities
        </h2>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder="Describe room size, flatmates, metro distance, house rules, cook/maid setup..."
          className="w-full rounded-lg border border-gray-200 p-3 text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          {LIFESTYLE_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag('lifestyleTags', tag)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                form.lifestyleTags.includes(tag)
                  ? 'border-teal-700 bg-teal-700 text-white'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {AMENITIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => toggleTag('amenities', item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                form.amenities.includes(item)
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-600'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Direct Contact */}
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          Free Direct Contact Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="text"
            value={form.posterName}
            onChange={(e) => update({ posterName: e.target.value })}
            placeholder="Your Name"
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm"
          />
          <input
            type="tel"
            required
            value={form.contactPhone}
            onChange={(e) => update({ contactPhone: e.target.value })}
            placeholder="Phone Number *"
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm"
          />
          <input
            type="tel"
            value={form.contactWhatsApp}
            onChange={(e) => update({ contactWhatsApp: e.target.value })}
            placeholder="WhatsApp (optional)"
            className="h-10 rounded-lg border border-gray-200 px-3 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || compressing}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
      >
        {submitting ? 'Publishing...' : 'Publish Listing (100% Free)'}
      </button>
    </form>
  );
}
