import React from 'react';
import { CheckCircle2, Trash2, RefreshCw, AlertCircle } from 'lucide-react';

/**
 * Intentionally ultra-minimal poster management view.
 * Major UI craft is reserved for the buyer/seeker browsing & detail experience.
 */
export default function MyPostsView({
  listings,
  currentUid,
  onMarkSoldOut,
  onRenew,
  onDelete,
  onPostNew,
}) {
  const myPosts = listings.filter(
    (l) => l.status !== 'deleted' && (l.posterUid === currentUid || currentUid === 'local-user')
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">My Posts</h1>
          <p className="text-xs text-gray-500">
            Quickly mark sold out or delete. Deleting removes extra photos &amp; videos while keeping your cover photo.
          </p>
        </div>
        <button
          type="button"
          onClick={onPostNew}
          className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
        >
          + New Post
        </button>
      </div>

      {myPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
          You haven&apos;t posted any flats or PGs yet.
        </div>
      ) : (
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
          {myPosts.map((post) => {
            const isSoldOut = post.status === 'sold_out';
            const pingDue = !isSoldOut && post.nextPingAt && Date.now() >= post.nextPingAt;

            return (
              <div
                key={post.id}
                className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={post.coverThumbUrl || post.coverPhotoUrl}
                    alt=""
                    className="h-12 w-16 shrink-0 rounded-md bg-gray-100 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {post.title}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isSoldOut
                            ? 'bg-gray-200 text-gray-700'
                            : 'bg-teal-50 text-teal-700'
                        }`}
                      >
                        {isSoldOut ? 'Sold Out' : 'Active'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      ₹{post.rent.toLocaleString('en-IN')}/mo &middot; {post.area}
                    </p>
                    {pingDue && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                        <AlertCircle className="h-3 w-3" />
                        30-day check: still available?
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isSoldOut ? (
                    <button
                      type="button"
                      onClick={() => onRenew(post.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Re-open
                    </button>
                  ) : (
                    <>
                      {pingDue && (
                        <button
                          type="button"
                          onClick={() => onRenew(post.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-teal-600 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-50"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Available
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onMarkSoldOut(post.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sold Out
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(post)}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
