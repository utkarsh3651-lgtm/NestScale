export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'flatmate', label: 'Flatmate / Replacement' },
  { id: 'flat', label: 'Full Flat' },
  { id: 'pg_male', label: 'Male PG' },
  { id: 'pg_female', label: 'Female PG' },
  { id: 'pg_colive', label: 'Co-live PG' },
];

export const GENDER_PREFERENCES = [
  { id: 'any', label: 'Any' },
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
];

export const SOCIETY_TYPES = [
  { id: 'all', label: 'All Types' },
  { id: 'gated', label: 'Gated Society' },
  { id: 'ungated', label: 'Ungated Society' },
  { id: 'standalone', label: 'Standalone Building' },
];

export const HYDERABAD_AREAS = [
  'Gachibowli',
  'HITEC City',
  'Kondapur',
  'Madhapur',
  'Financial District',
  'Kokapet',
  'Manikonda',
  'Nanakramguda',
  'Raidurg',
  'Jubilee Hills',
  'Banjara Hills',
  'Begumpet',
  'Kukatpally',
  'Miyapur',
];

// Approximate center coordinates for zero-cost client-side radius filtering (Haversine).
export const HYDERABAD_COORDS = {
  Gachibowli: { lat: 17.4401, lng: 78.3489 },
  'HITEC City': { lat: 17.4435, lng: 78.3772 },
  Kondapur: { lat: 17.4622, lng: 78.3568 },
  Madhapur: { lat: 17.4483, lng: 78.3915 },
  'Financial District': { lat: 17.4167, lng: 78.3436 },
  Kokapet: { lat: 17.3941, lng: 78.3324 },
  Manikonda: { lat: 17.4055, lng: 78.3822 },
  Nanakramguda: { lat: 17.4184, lng: 78.3569 },
  Raidurg: { lat: 17.4422, lng: 78.3869 },
  'Jubilee Hills': { lat: 17.4326, lng: 78.4071 },
  'Banjara Hills': { lat: 17.4156, lng: 78.4347 },
  Begumpet: { lat: 17.4447, lng: 78.4664 },
  Kukatpally: { lat: 17.4948, lng: 78.3996 },
  Miyapur: { lat: 17.4968, lng: 78.3614 },
};

export const RADIUS_OPTIONS = [
  { value: 0, label: 'Exact area' },
  { value: 2, label: 'Within 2 km' },
  { value: 5, label: 'Within 5 km' },
  { value: 10, label: 'Within 10 km' },
  { value: 15, label: 'Within 15 km' },
];

export const POPULAR_SOCIETIES = [
  'My Home Avatar',
  'My Home Bhooja',
  'Aparna Sarovar',
  'Aparna CyberZon',
  'Prestige High Fields',
  'Prestige Ivy League',
  'Jayabheri The Peak',
  'Rajapushpa Provincia',
  'Lanco Hills',
  'Sumadhura Acropolis',
  'Lodha Bellezza',
];

export const POPULAR_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Deloitte',
  'ServiceNow',
  'Qualcomm',
  'Infosys',
  'TCS',
  'Uber',
  'Apple',
  'Salesforce',
  'Optum',
];

export const LIFESTYLE_TAGS = [
  'Veg Only',
  'Non-Veg OK',
  'Non-Smoker',
  'WFH Friendly',
  'Guests OK',
  'Early Bird',
  'Night Owl',
  'No Drinking',
];

export const AMENITIES = [
  'Attached Washroom',
  'Balcony',
  'AC',
  'Wi-Fi',
  'Power Backup',
  'Parking',
  'Cook / Maid',
  'Gym',
  'Pool',
  'Lift',
  'CCTV / Security',
  'Food Included',
  'Washing Machine',
  'Fridge',
];

export const FURNISHING_OPTIONS = [
  'Fully Furnished',
  'Semi Furnished',
  'Unfurnished',
];

export const SHARING_OPTIONS = [
  'Private Room',
  'Single Sharing',
  'Double Sharing',
  'Triple Sharing',
  'Full Flat',
];

export const CATEGORY_LABELS = {
  flatmate: 'Flatmate / Replacement',
  flat: 'Full Flat',
  pg_male: 'Male PG',
  pg_female: 'Female PG',
  pg_colive: 'Co-live PG',
};

export const SOCIETY_TYPE_LABELS = {
  gated: 'Gated Society',
  ungated: 'Ungated Society',
  standalone: 'Standalone Building',
};
