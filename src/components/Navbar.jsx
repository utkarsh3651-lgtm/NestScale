import React from 'react';
import { Home, Plus, Bookmark, User, LogOut, ClipboardList } from 'lucide-react';

export default function Navbar({
  view,
  onNavigate,
  user,
  onSignIn,
  onSignOut,
  savedCount,
  isFirebaseConfigured,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('feed')}
          className="flex items-center gap-2 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <Home className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-gray-900 text-lg leading-none">
                HydStay
              </span>
              <span className="hidden rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 sm:inline-block">
                Hyderabad
              </span>
            </div>
            <p className="hidden text-[11px] text-gray-500 sm:block">
              Free &middot; Zero brokerage &middot; Direct contact
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 rounded-full bg-gray-100 p-1 md:flex">
          {[
            { id: 'feed', label: 'Flats & PGs' },
            { id: 'seekers', label: 'Seekers' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                view === tab.id
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className={`relative flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition ${
              view === 'saved'
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Shortlisted listings"
          >
            <Bookmark className="h-4 w-4" />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="rounded-full bg-teal-700 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('myposts')}
            className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition ${
              view === 'myposts'
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
            title="Manage your posts"
          >
            <ClipboardList className="h-4 w-4" />
            <span className="hidden sm:inline">My Posts</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('post')}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800"
          >
            <Plus className="h-4 w-4" />
            <span>Post Free</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50 lg:flex"
              title={`Signed in as ${user.displayName || user.email}`}
            >
              <span className="max-w-[90px] truncate">{user.displayName || 'Account'}</span>
              <LogOut className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50 lg:flex"
              title={
                isFirebaseConfigured
                  ? 'Sign in with Google to post and sync saved flats'
                  : 'Demo sign-in (works before Firebase keys are added)'
              }
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile tab strip */}
      <div className="flex border-t border-gray-100 px-4 py-1.5 md:hidden">
        {[
          { id: 'feed', label: 'Flats & PGs' },
          { id: 'seekers', label: 'Seekers Board' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            className={`flex-1 rounded-md py-1 text-center text-xs font-semibold transition ${
              view === tab.id ? 'bg-teal-50 text-teal-800' : 'text-gray-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
}
