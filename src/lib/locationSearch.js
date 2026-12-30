// Free, zero-API-key Google-Maps-style place & branch autocomplete scoped to Hyderabad.
// Primary: ArcGIS World Geocoder (exact company campuses, buildings, branches, societies, streets).
// Fallback: OpenStreetMap Nominatim (bounded to Hyderabad).

const HYD_CENTER = '78.3489,17.4401';
const HYD_EXTENT = '78.15,17.20,78.65,17.65';
const ARCGIS_BASE = 'https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer';

function splitLabel(text) {
  const parts = String(text || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  const name = parts[0] || text;
  const subtitle = parts.slice(1).filter((p) => p !== 'IND').join(', ') || 'Hyderabad, Telangana';
  return { name, subtitle };
}

export async function searchHyderabadPlaces(query, signal) {
  const q = (query || '').trim();
  if (q.length < 2) return [];

  // 1. ArcGIS suggest — returns Google-Maps-style office campuses, branches, societies & landmarks
  try {
    const params = new URLSearchParams({
      text: q,
      location: HYD_CENTER,
      searchExtent: HYD_EXTENT,
      countryCode: 'IND',
      maxSuggestions: '10',
      f: 'json',
    });
    const res = await fetch(`${ARCGIS_BASE}/suggest?${params}`, { signal });
    if (res.ok) {
      const data = await res.json();
      const suggestions = data.suggestions || [];
      if (suggestions.length > 0) {
        return suggestions.map((s, idx) => {
          const { name, subtitle } = splitLabel(s.text);
          return {
            id: `arcgis-${idx}-${s.magicKey || s.text}`,
            name,
            subtitle,
            fullText: s.text,
            magicKey: s.magicKey || '',
            source: 'arcgis',
          };
        });
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    // Fall through to Nominatim fallback
  }

  // 2. Fallback: OpenStreetMap Nominatim bounded to Hyderabad
  const nomParams = new URLSearchParams({
    q,
    format: 'json',
    addressdetails: '1',
    limit: '8',
    viewbox: '78.15,17.65,78.65,17.20',
    bounded: '1',
  });
  const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?${nomParams}`, { signal });
  if (!nomRes.ok) return [];
  const rows = await nomRes.json();
  return (rows || [])
    .map((r, idx) => {
      const { name, subtitle } = splitLabel(r.display_name);
      return {
        id: `nom-${r.place_id || idx}`,
        name: r.name || name,
        subtitle,
        lat: Number(r.lat),
        lng: Number(r.lon),
        source: 'nominatim',
      };
    })
    .filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng));
}

export async function resolvePlaceCoords(place) {
  if (Number.isFinite(place?.lat) && Number.isFinite(place?.lng)) {
    return { lat: place.lat, lng: place.lng, label: place.name };
  }
  if (!place?.magicKey) return null;

  const params = new URLSearchParams({
    SingleLine: place.fullText || place.name,
    magicKey: place.magicKey,
    maxLocations: '1',
    f: 'json',
  });
  const res = await fetch(`${ARCGIS_BASE}/findAddressCandidates?${params}`);
  if (!res.ok) return null;
  const data = await res.json();
  const c = data.candidates?.[0];
  if (!c?.location) return null;
  return {
    lat: c.location.y,
    lng: c.location.x,
    label: place.name,
  };
}
