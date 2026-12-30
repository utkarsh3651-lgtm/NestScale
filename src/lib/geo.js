// Pure client-side Haversine distance & Google Maps URL parser (zero API keys, zero billing).

export function distanceKm(a, b) {
  if (!a || !b) return null;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(km) {
  if (km == null || Number.isNaN(km)) return '';
  if (km < 1) return `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m away`;
  return `${km.toFixed(1)} km away`;
}

function isValidLatLng(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Extracts { lat, lng, label } from full Google Maps URLs or pasted coordinates.
 * Handles:
 * - Exact pin coords: !3d17.4401!4d78.3489
 * - Place label + @coords: /maps/place/Waverock/@17.4401,78.3489,15z
 * - Query params: ?q=17.4401,78.3489, &ll=17.4401,78.3489, &query=17.4401,78.3489, &center=17.4401,78.3489
 * - Plain coordinates: "17.4401, 78.3489"
 * Detects shortened links (maps.app.goo.gl / goo.gl/maps) which browsers cannot unshorten due to CORS.
 */
export function parseGoogleMapsUrl(raw) {
  const input = (raw || '').trim();
  if (!input) return null;

  // Extract optional place name from /maps/place/<Place+Name>/
  let placeLabel = '';
  const placeMatch = input.match(/\/maps\/place\/([^/@?]+)/i);
  if (placeMatch) {
    try {
      placeLabel = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    } catch {
      placeLabel = placeMatch[1].replace(/\+/g, ' ');
    }
  }

  // 1. Exact pin marker (!3d<lat>!4d<lng>) — highest accuracy
  const pinMatch = input.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 2. Query parameters (?q=, &query=, &ll=, &center=, &destination=)
  const paramMatch = input.match(/[?&](?:q|query|ll|center|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i);
  if (paramMatch) {
    const lat = Number(paramMatch[1]);
    const lng = Number(paramMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 3. Viewport coords (/@<lat>,<lng>)
  const atMatch = input.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 4. Plain pasted coordinates: "17.4401, 78.3489"
  const plainMatch = input.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (plainMatch) {
    const lat = Number(plainMatch[1]);
    const lng = Number(plainMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
    }
  }

  // 5. Shortened Google Maps links cannot be expanded client-side due to CORS
  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(input)) {
    return { isShortLink: true };
  }

  return { invalid: true };
}
