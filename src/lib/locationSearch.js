import { HYDERABAD_COORDS } from '../data/taxonomy';

// Popular Hyderabad landmarks, IT hubs & societies for instant (0 ms) dropdown suggestions.
export const LOCAL_HYDERABAD_PLACES = [
  ...Object.entries(HYDERABAD_COORDS).map(([name, coords]) => ({
    id: `area-${name}`,
    name,
    subtitle: 'Area · Hyderabad',
    lat: coords.lat,
    lng: coords.lng,
    source: 'local',
  })),
  { id: 'hub-waverock', name: 'Waverock SEZ', subtitle: 'Nanakramguda · Financial District', lat: 17.4175, lng: 78.3442, source: 'local' },
  { id: 'hub-mindspace', name: 'Mindspace IT Park', subtitle: 'Madhapur · HITEC City', lat: 17.4426, lng: 78.3812, source: 'local' },
  { id: 'hub-cybertowers', name: 'Cyber Towers', subtitle: 'HITEC City · Madhapur', lat: 17.4504, lng: 78.3808, source: 'local' },
  { id: 'hub-dlf', name: 'DLF Cyber City', subtitle: 'Gachibowli', lat: 17.4481, lng: 78.3563, source: 'local' },
  { id: 'hub-wiprocircle', name: 'Wipro Circle', subtitle: 'Financial District · Gachibowli', lat: 17.4193, lng: 78.3408, source: 'local' },
  { id: 'hub-raidurg', name: 'Raidurg Metro Station', subtitle: 'Raidurg · HITEC City', lat: 17.4422, lng: 78.3772, source: 'local' },
  { id: 'hub-microsoft', name: 'Microsoft Campus', subtitle: 'Gachibowli', lat: 17.4285, lng: 78.3422, source: 'local' },
  { id: 'hub-amazon', name: 'Amazon HYD13 Campus', subtitle: 'Nanakramguda · Financial District', lat: 17.4172, lng: 78.3405, source: 'local' },
  { id: 'hub-google', name: 'Google Kondapur Office', subtitle: 'Kondapur · HITEC City', lat: 17.4581, lng: 78.3728, source: 'local' },
  { id: 'soc-prestige', name: 'Prestige High Fields', subtitle: 'Society · Financial District', lat: 17.4188, lng: 78.3516, source: 'local' },
  { id: 'soc-myhomeavatar', name: 'My Home Avatar', subtitle: 'Society · Nanakramguda', lat: 17.4106, lng: 78.3556, source: 'local' },
  { id: 'soc-myhomebhooja', name: 'My Home Bhooja', subtitle: 'Society · Raidurg', lat: 17.4342, lng: 78.3771, source: 'local' },
  { id: 'soc-aparnasarovar', name: 'Aparna Sarovar', subtitle: 'Society · Nallagandla / Kondapur', lat: 17.4682, lng: 78.3168, source: 'local' },
  { id: 'soc-jayabheri', name: 'Jayabheri The Peak', subtitle: 'Society · Financial District', lat: 17.4095, lng: 78.3405, source: 'local' },
  { id: 'soc-rajapushpa', name: 'Rajapushpa Provincia', subtitle: 'Society · Narsingi / Kokapet', lat: 17.3915, lng: 78.3578, source: 'local' },
];

export function filterLocalPlaces(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return LOCAL_HYDERABAD_PLACES.slice(0, 8);
  return LOCAL_HYDERABAD_PLACES.filter(
    (p) => p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
  ).slice(0, 6);
}

/**
 * Free, zero-API-key place autocomplete via OpenStreetMap Photon API,
 * biased toward Hyderabad (17.44, 78.38).
 */
export async function searchHyderabadPlaces(query, signal) {
  const q = (query || '').trim();
  if (q.length < 2) return [];
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
    `${q} Hyderabad`
  )}&lat=17.4401&lon=78.3489&limit=6&lang=en`;

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = await res.json();

  return (data.features || []).map((f, idx) => {
    const props = f.properties || {};
    const [lng, lat] = f.geometry?.coordinates || [];
    const name = props.name || props.street || props.city || q;
    const parts = [props.district || props.suburb, props.city || 'Hyderabad', props.state]
      .filter(Boolean)
      .filter((v, i, arr) => arr.indexOf(v) === i);
    return {
      id: `osm-${props.osm_id || idx}-${idx}`,
      name,
      subtitle: parts.join(' · ') || 'Hyderabad',
      lat,
      lng,
      source: 'osm',
    };
  }).filter((item) => Number.isFinite(item.lat) && Number.isFinite(item.lng));
}
