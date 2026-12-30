import React, { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import ListingCard from './components/ListingCard';
import ListingDetail from './components/ListingDetail';
import PostListingForm from './components/PostListingForm';
import MyPostsView from './components/MyPostsView';
import SeekersBoard from './components/SeekersBoard';
import { auth, googleProvider, isFirebaseConfigured } from './lib/firebase';
import { HYDERABAD_COORDS } from './data/taxonomy';
import { distanceKm } from './lib/geo';
import {
  fetchListings,
  fetchSeekers,
  createSeeker,
  markListingSoldOut,
  renewListingAvailability,
  deleteListingKeepingCover,
  reportListing,
} from './lib/listingsService';

const DEFAULT_FILTERS = {
  category: 'all',
  query: '',
  area: 'all',
  radiusKm: 0,
  userCoords: null,
  mapsPin: null,
  societyType: 'all',
  maxRent: 60000,
  gender: 'all',
  coupleFriendly: false,
  petFriendly: false,
  foodIncluded: false,
  verifiedOnly: false,
  company: '',
  lifestyleTags: [],
  amenities: [],
};

const PAGE_SIZE = 6;
const SAVED_KEY = 'hydstay_saved_ids_v1';

export default function App() {
  const [view, setView] = useState('feed'); // feed | detail | post | myposts | seekers | saved
  const [listings, setListings] = useState([]);
  const [seekers, setSeekers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedListing, setSelectedListing] = useState(null);
  const [user, setUser] = useState(null);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState('');

  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      return onAuthStateChanged(auth, (fbUser) => {
        setUser(fbUser || null);
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const [ls, sk] = await Promise.all([fetchListings(), fetchSeekers()]);
      if (!active) return;
      setListings(ls);
      setSeekers(sk);
      setLoading(false);

      // Deep-link support for WhatsApp/FB shared links (#listing=hyd-101)
      const hashMatch = window.location.hash.match(/listing=([^&]+)/);
      if (hashMatch) {
        const found = ls.find((item) => item.id === hashMatch[1] && item.status !== 'deleted');
        if (found) {
          setSelectedListing(found);
          setView('detail');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleSave = (id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSignIn = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        await signInWithPopup(auth, googleProvider);
        notify('Signed in with Google.');
        if (view === 'auth_required') setView('post');
      } catch {
        notify('Sign-in was cancelled.');
      }
      return;
    }
    setUser({ uid: 'local-user', displayName: 'Demo User', email: 'demo@hydstay.app' });
    notify('Signed in (demo mode — connect Firebase for live Google OAuth).');
    if (view === 'auth_required') setView('post');
  };

  const handleSignOut = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setUser(null);
    notify('Signed out.');
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFilters((prev) => ({
          ...prev,
          area: 'all',
          mapsPin: null,
          userCoords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          radiusKm: prev.radiusKm > 0 ? Math.min(10, prev.radiusKm) : 5,
        }));
        setVisibleCount(PAGE_SIZE);
        setLocating(false);
        notify('Showing listings within selected radius of your location.');
      },
      () => {
        setLocating(false);
        notify('Location permission denied — pick any Hyderabad area instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const originCoords =
      filters.mapsPin ||
      filters.userCoords ||
      (filters.area !== 'all' ? HYDERABAD_COORDS[filters.area] : null);
    const hasCustomOrigin = Boolean(filters.mapsPin || filters.userCoords);
    const useRadius = Boolean(originCoords && (filters.radiusKm > 0 || hasCustomOrigin));

    const results = listings
      .filter((l) => {
        if (l.status === 'deleted') return false;
        if (view === 'saved' && !savedIds.includes(l.id)) return false;

        if (view !== 'saved') {
          if (filters.category !== 'all' && l.category !== filters.category) return false;
          if (!useRadius && filters.area !== 'all' && l.area !== filters.area) return false;
          if (filters.societyType !== 'all' && l.societyType !== filters.societyType) return false;
          if (filters.maxRent < 60000 && l.rent > filters.maxRent) return false;
          if (filters.gender !== 'all' && l.genderPreference !== filters.gender && l.genderPreference !== 'any') return false;
          if (filters.coupleFriendly && !l.coupleFriendly) return false;
          if (filters.petFriendly && !l.petFriendly) return false;
          if (filters.foodIncluded && !l.foodIncluded) return false;
          if (filters.verifiedOnly && !l.companyVerified) return false;
          if (filters.company && (l.companyName || '').toLowerCase() !== filters.company.toLowerCase()) return false;

          if (filters.lifestyleTags.length > 0) {
            const tags = l.lifestyleTags || [];
            if (!filters.lifestyleTags.every((t) => tags.includes(t))) return false;
          }
          if (filters.amenities.length > 0) {
            const ams = l.amenities || [];
            if (!filters.amenities.every((a) => ams.includes(a))) return false;
          }
          if (q) {
            const hay = `${l.title} ${l.area} ${l.societyName} ${l.companyName} ${l.landmark} ${l.description}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
        }
        return true;
      })
      .map((l) => {
        const listingCoords =
          l.lat != null && l.lng != null ? { lat: l.lat, lng: l.lng } : HYDERABAD_COORDS[l.area];
        const dist = originCoords && listingCoords ? distanceKm(originCoords, listingCoords) : null;
        return { ...l, _distanceKm: dist };
      })
      .filter((l) => {
        if (view !== 'saved' && useRadius) {
          return l._distanceKm != null && l._distanceKm <= filters.radiusKm;
        }
        return true;
      });

    if (view !== 'saved' && useRadius) {
      results.sort((a, b) => (a._distanceKm ?? Infinity) - (b._distanceKm ?? Infinity));
    }

    return results;
  }, [listings, filters, view, savedIds]);

  const paginatedListings = filteredListings.slice(0, visibleCount);

  const openListing = (listing) => {
    setSelectedListing(listing);
    setView('detail');
    window.location.hash = `listing=${listing.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (nextView) => {
    if ((nextView === 'post' || nextView === 'myposts') && !user) {
      setView('auth_required');
      setSelectedListing(null);
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setView(nextView);
    if (nextView !== 'detail') {
      window.location.hash = '';
      setSelectedListing(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreatedListing = (created) => {
    setListings((prev) => [created, ...prev]);
    notify('Listing published! 100% free & live.');
    openListing(created);
  };

  const handleMarkSoldOut = async (id) => {
    await markListingSoldOut(id);
    setListings((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: 'sold_out', soldOutAt: Date.now() } : l))
    );
    notify('Marked as Sold Out / Filled. Contact details hidden.');
  };

  const handleRenew = async (id) => {
    await renewListingAvailability(id);
    const now = Date.now();
    setListings((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              status: 'active',
              lastConfirmedAt: now,
              nextPingAt: now + 30 * 86400000,
              soldOutAt: null,
            }
          : l
      )
    );
    notify('Renewed as Available for another 30 days.');
  };

  const handleDelete = async (listing) => {
    await deleteListingKeepingCover(listing);
    setListings((prev) =>
      prev.map((l) =>
        l.id === listing.id
          ? { ...l, status: 'deleted', extraPhotoUrls: [], videoUrl: '' }
          : l
      )
    );
    notify('Post deleted. Extra photos & video removed; cover photo retained.');
  };

  const handleReport = async (id) => {
    await reportListing(id);
    notify('Thanks — report submitted for review.');
  };

  const handleAddSeeker = async (data) => {
    const created = await createSeeker(data);
    setSeekers((prev) => [created, ...prev]);
    notify('Seeker requirement posted!');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827]">
      <Navbar
        view={view}
        onNavigate={navigate}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        savedCount={savedIds.length}
        isFirebaseConfigured={isFirebaseConfigured}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {(view === 'feed' || view === 'saved') && (
          <div className="space-y-6">
            {view === 'feed' ? (
              <>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                      Flats, Flatmates &amp; PGs in Hyderabad
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                      Filter by society type, company, couple/pet policy, and PG food — free direct contact, zero brokerage.
                    </p>
                  </div>
                  {!isFirebaseConfigured && (
                    <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                      Preview mode &middot; Seeded Hyd data
                    </span>
                  )}
                </div>

                <FilterBar
                  filters={filters}
                  onChange={(next) => {
                    setFilters(next);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  onReset={() => {
                    setFilters(DEFAULT_FILTERS);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  onUseMyLocation={handleUseMyLocation}
                  locating={locating}
                  resultCount={filteredListings.length}
                />
              </>
            ) : (
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Saved Listings</h1>
                <p className="text-sm text-gray-500">
                  Shortlisted flats &amp; PGs stored locally for instant zero-read access.
                </p>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl border border-gray-200 bg-white"
                  />
                ))}
              </div>
            ) : paginatedListings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
                <p className="text-base font-semibold text-gray-800">
                  {view === 'saved'
                    ? 'No saved listings yet.'
                    : 'No flats or PGs match these exact filters.'}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {view === 'saved'
                    ? 'Tap the bookmark icon on any listing to shortlist it here.'
                    : 'Try raising max rent, clearing a tag, or switching to All Areas.'}
                </p>
                {view === 'feed' && (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {paginatedListings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      isSaved={savedIds.includes(listing.id)}
                      onToggleSave={handleToggleSave}
                      onOpen={openListing}
                      distanceKm={listing._distanceKm}
                    />
                  ))}
                </div>

                {visibleCount < filteredListings.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className="rounded-xl border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-gray-800 shadow-xs transition hover:bg-gray-50"
                    >
                      Load more ({filteredListings.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {view === 'detail' && selectedListing && (
          <ListingDetail
            listing={selectedListing}
            isSaved={savedIds.includes(selectedListing.id)}
            onToggleSave={handleToggleSave}
            onBack={() => navigate('feed')}
            onReport={handleReport}
          />
        )}

        {view === 'auth_required' && (
          <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700 font-bold text-lg">
              G
            </div>
            <h2 className="text-xl font-bold text-gray-900">Sign in to Post or Manage</h2>
            <p className="mt-2 text-sm text-gray-600">
              Browsing and contacting owners stay 100% free with no sign-in needed. To keep HydStay bot-free and protect free storage, posting and managing listings require Google Sign-In.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              {isFirebaseConfigured ? 'Continue with Google' : 'Continue with Google (Demo Mode)'}
            </button>
            <button
              type="button"
              onClick={() => navigate('feed')}
              className="mt-3 text-xs font-medium text-gray-500 hover:text-gray-800"
            >
              Back to browsing
            </button>
          </div>
        )}

        {view === 'post' && user && (
          <PostListingForm
            user={user}
            onCreated={handleCreatedListing}
            onCancel={() => navigate('feed')}
          />
        )}

        {view === 'myposts' && user && (
          <MyPostsView
            listings={listings}
            currentUid={user.uid}
            onMarkSoldOut={handleMarkSoldOut}
            onRenew={handleRenew}
            onDelete={handleDelete}
            onPostNew={() => navigate('post')}
          />
        )}

        {view === 'seekers' && (
          <SeekersBoard seekers={seekers} onAddSeeker={handleAddSeeker} />
        )}
      </main>

      <footer className="mt-16 border-t border-gray-200 bg-white py-6 text-center text-xs text-gray-500">
        HydStay &middot; Free, zero-brokerage flat &amp; PG discovery for Hyderabad &middot; Client-side WebP compressed media
      </footer>
    </div>
  );
}
