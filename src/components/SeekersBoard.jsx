import React, { useState } from 'react';
import { Building2, BadgeCheck, MessageCircle, Plus, MapPin } from 'lucide-react';
import { HYDERABAD_AREAS } from '../data/taxonomy';

export default function SeekersBoard({ seekers, onAddSeeker }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    gender: 'Female',
    companyName: '',
    lookingFor: 'Female Replacement / Private Room',
    areas: ['Gachibowli'],
    societyType: 'Gated Society',
    budgetMax: 20000,
    moveIn: 'Next Month',
    note: '',
    contactWhatsApp: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactWhatsApp.trim()) return;
    await onAddSeeker({
      ...form,
      budgetMax: Number(form.budgetMax) || 20000,
      companyVerified: false,
      tags: [form.societyType],
    });
    setShowForm(false);
    setForm((f) => ({ ...f, name: '', note: '', contactWhatsApp: '' }));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Seekers Board</h1>
          <p className="text-sm text-gray-500">
            Flat &amp; PG hunters in Hyderabad — reach out directly if you have a matching room.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          Post Requirement
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-teal-200 bg-teal-50/40 p-5 sm:grid-cols-2"
        >
          <input
            required
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          />
          <select
            value={form.gender}
            onChange={(e) => setForm({ ...form, gender: e.target.value })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          >
            <option>Female</option>
            <option>Male</option>
            <option>Couple</option>
          </select>
          <input
            placeholder="Company (e.g. Uber, Qualcomm)"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          />
          <select
            value={form.areas[0]}
            onChange={(e) => setForm({ ...form, areas: [e.target.value] })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          >
            {HYDERABAD_AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Max Budget (₹)"
            value={form.budgetMax}
            onChange={(e) => setForm({ ...form, budgetMax: e.target.value })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          />
          <input
            required
            placeholder="WhatsApp Number"
            value={form.contactWhatsApp}
            onChange={(e) => setForm({ ...form, contactWhatsApp: e.target.value })}
            className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Preferences (pet-friendly, balcony, veg only, etc.)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="rounded-lg border border-gray-200 bg-white p-3 text-sm sm:col-span-2"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Post Free
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {seekers.map((s) => (
          <div key={s.id} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">{s.name}</h3>
                <p className="text-xs text-gray-500">
                  {s.gender} &middot; {s.lookingFor}
                </p>
              </div>
              <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                Up to ₹{s.budgetMax.toLocaleString('en-IN')}
              </span>
            </div>

            {s.companyName && (
              <div className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-md border border-teal-100 bg-teal-50/70 px-2 py-1 text-xs font-medium text-teal-800">
                <Building2 className="h-3.5 w-3.5" />
                <span>Works at {s.companyName}</span>
                {s.companyVerified && <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />}
              </div>
            )}

            <p className="mt-3 text-sm text-gray-700">{s.note}</p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-gray-600">
              <MapPin className="h-3.5 w-3.5 text-gray-400" />
              {s.areas.join(', ')}
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3.5 mt-4">
              <span className="text-xs text-gray-500">Move-in: {s.moveIn}</span>
              <a
                href={`https://wa.me/${s.contactWhatsApp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803D]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
