// Pure client-side Haversine distance & comprehensive Google Maps URL parser
// (zero API keys, zero billing).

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

function dmsToDecimal(deg, min, sec, dir) {
  const dec = Number(deg) + Number(min) / 60 + Number(sec) / 3600;
  return dir === 'S' || dir === 'W' ? -dec : dec;
}

function safeDecode(input) {
  try {
    return decodeURIComponent(input);
  } catch {
    return input;
  }
}

/**
 * Parses ALL standard shareable Google Maps URL formats + raw coordinates:
 * - https://www.google.com/maps/place/Name/@17.4401,78.3489,15z/data=...!3d17.4175!4d78.3442
 * - https://www.google.com/maps/@17.4401,78.3489,14z
 * - https://maps.google.com/?q=17.4401,78.3489
 * - https://maps.google.com/maps?ll=17.4401,78.3489
 * - https://www.google.com/maps/search/?api=1&query=17.4401,78.3489
 * - https://www.google.com/maps/dir//17.4401,78.3489
 * - https://www.google.com/maps/place/17%C2%B026'24.4%22N+78%C2%B020'56.0%22E
 * - Encoded %2C / + separators
 * - Plain decimal: "17.4401, 78.3489"
 * - Plain DMS: 17°26'24.4"N 78°20'56.0"E
 * Detects shortened links (maps.app.goo.gl / goo.gl/maps) cleanly.
 */
export function parseGoogleMapsUrl(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  const decoded = safeDecode(trimmed).replace(/\+/g, ' ');

  // Extract optional place name from /maps/place/<Name>/
  let placeLabel = '';
  const placeMatch = trimmed.match(/\/maps\/(?:place|search)\/([^/@?]+)/i);
  if (placeMatch) {
    const candidate = safeDecode(placeMatch[1].replace(/\+/g, ' ')).trim();
    // Skip raw coordinate labels as place names
    if (candidate && !/^-?\d+(\.\d+)?[,\s]+-?\d+(\.\d+)?$/.test(candidate) && !candidate.includes('°')) {
      placeLabel = candidate;
    }
  }

  // 1. Exact pin marker (!3d<lat>!4d<lng>) — highest accuracy for Google Maps place links
  const pinMatch = trimmed.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 2. Also handle !2d<lng>!3d<lat> (embed/data order)
  const embedMatch = trimmed.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
  if (embedMatch) {
    const lng = Number(embedMatch[1]);
    const lat = Number(embedMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 3. Query params: q=, query=, ll=, sll=, center=, destination=, origin=, daddr=, loc:
  const paramMatch = decoded.match(
    /(?:[?&](?:q|query|ll|sll|center|destination|origin|daddr)=(?:loc:)?|\/dir\/[^/]*\/)(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/i
  );
  if (paramMatch) {
    const lat = Number(paramMatch[1]);
    const lng = Number(paramMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 4. Viewport coords (/@<lat>,<lng>)
  const atMatch = decoded.match(/@(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || 'Google Maps Pin' };
    }
  }

  // 5. DMS coordinates anywhere in string (e.g. 17°26'24.4"N 78°20'56.0"E)
  const dmsMatch = decoded.match(
    /(\d{1,2})°\s*(\d{1,2})'\s*(\d{1,2}(?:\.\d+)?)"?\s*([NS])[\s,+]+(\d{1,3})°\s*(\d{1,2})'\s*(\d{1,2}(?:\.\d+)?)"?\s*([EW])/i
  );
  if (dmsMatch) {
    const lat = dmsToDecimal(dmsMatch[1], dmsMatch[2], dmsMatch[3], dmsMatch[4].toUpperCase());
    const lng = dmsToDecimal(dmsMatch[5], dmsMatch[6], dmsMatch[7], dmsMatch[8].toUpperCase());
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: placeLabel || `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
    }
  }

  // 6. Plain pasted decimal coordinates: "17.4401, 78.3489"
  const plainMatch = decoded.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (plainMatch) {
    const lat = Number(plainMatch[1]);
    const lng = Number(plainMatch[2]);
    if (isValidLatLng(lat, lng)) {
      return { lat, lng, label: `${lat.toFixed(4)}, ${lng.toFixed(4)}` };
    }
  }

  // 7. Shortened Google Maps share links (maps.app.goo.gl / goo.gl/maps)
  if (/(?:maps\.app\.goo\.gl|goo\.gl\/maps|g\.co\/maps)/i.test(trimmed)) {
    return {
      isShortLink: true,
      url: trimmed.startsWith('http') ? trimmed : `https://${trimmed}`,
    };
  }

  // 8. Non-coord Google Maps URL (e.g. text-only query ?q=DE+Shaw)
  if (/(?:google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)/i.test(trimmed)) {
    return { needsExpandedCoords: true };
  }

  return { invalid: true };
}
