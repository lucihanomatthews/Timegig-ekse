/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  LocateFixed, 
  Search, 
  Plus, 
  Minus, 
  MapPin, 
  X, 
  Layers, 
  Menu, 
  User, 
  Briefcase, 
  ShoppingBag, 
  Users, 
  Bell, 
  Settings, 
  LogOut,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  DollarSign,
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  Activity,
  History,
  Copy,
  Check,
  Sparkles,
  Tag,
  ExternalLink,
  BookmarkCheck,
  RefreshCw,
  AlertCircle,
  Trash2,
  ImagePlus
} from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

interface GeocodingResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  street: string;
  area: string;
  location: string;
  province: string;
}

interface GigPost {
  id: string;
  title: string;
  description: string;
  category: string;
  trade: string;
  experience: string;
  locationName: string;
  lat: number;
  lng: number;
  date: string;
  time: string;
  budget: string;
  author: string;
  applicants: string[];
}

interface UserActivity {
  id: string;
  type: 'post' | 'apply' | 'auth' | 'item' | 'location' | 'alert' | 'system';
  title: string;
  description: string;
  timestamp: string;
  tag?: string;
  tagColor?: string;
}

interface GigApplication {
  id: string;
  gigId: string;
  gigTitle: string;
  category: string;
  locationName: string;
  budget: string;
  appliedAt: string;
  status: 'Under Review' | 'Accepted' | 'Shortlisted';
}

interface SoldItem {
  id: string;
  title: string;
  price: string;
  category: string;
  description: string;
  locationName: string;
  lat?: number;
  lng?: number;
  images?: string[];
  date: string;
  seller: string;
}

const CASUAL_GIG_CATEGORIES = [
  'Home Repair & Handyman',
  'Delivery & Errands',
  'Pet Walking & Care',
  'Yardwork & Gardening',
  'Tutoring & Lessons',
  'Cleaning & Housekeeping',
  'Tech Support & Setup',
  'Event Assistance',
  'Moving & Heavy Lifting'
];

const COUNTRY_PLACES: Record<string, GeocodingResult[]> = {
  'ZA': [
    {
      place_id: 501,
      display_name: 'Sandton City, 83 Rivonia Rd, Sandton, Johannesburg, Gauteng, South Africa',
      street: '83 Rivonia Rd',
      area: 'Sandton',
      location: 'Johannesburg',
      province: 'Gauteng',
      lat: '-26.1076',
      lon: '28.0567'
    },
    {
      place_id: 502,
      display_name: 'Rosebank Mall, 50 Bath Ave, Rosebank, Johannesburg, Gauteng, South Africa',
      street: '50 Bath Ave',
      area: 'Rosebank',
      location: 'Johannesburg',
      province: 'Gauteng',
      lat: '-26.1459',
      lon: '28.0418'
    },
    {
      place_id: 503,
      display_name: 'V&A Waterfront, 19 Dock Rd, Victoria & Alfred Waterfront, Cape Town, Western Cape, South Africa',
      street: '19 Dock Rd',
      area: 'V&A Waterfront',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9037',
      lon: '18.4204'
    },
    {
      place_id: 504,
      display_name: 'Camps Bay Promenade, 69 Victoria Rd, Camps Bay, Cape Town, Western Cape, South Africa',
      street: '69 Victoria Rd',
      area: 'Camps Bay',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9500',
      lon: '18.3789'
    },
    {
      place_id: 505,
      display_name: 'Menlyn Maine Central Square, Amarand Ave, Menlyn, Pretoria, Gauteng, South Africa',
      street: 'Amarand Ave',
      area: 'Menlyn',
      location: 'Pretoria',
      province: 'Gauteng',
      lat: '-25.7825',
      lon: '28.2750'
    },
    {
      place_id: 506,
      display_name: 'Umhlanga Rocks Lighthouse, 2 Lagoon Dr, Umhlanga Rocks, Durban, KwaZulu-Natal, South Africa',
      street: '2 Lagoon Dr',
      area: 'Umhlanga Rocks',
      location: 'Durban',
      province: 'KwaZulu-Natal',
      lat: '-29.7289',
      lon: '31.0844'
    },
    {
      place_id: 507,
      display_name: 'Braamfontein Precinct, 73 Juta St, Braamfontein, Johannesburg, Gauteng, South Africa',
      street: '73 Juta St',
      area: 'Braamfontein',
      location: 'Johannesburg',
      province: 'Gauteng',
      lat: '-26.1926',
      lon: '28.0343'
    },
    {
      place_id: 508,
      display_name: 'Green Point Main Rd, 120 Main Rd, Green Point, Cape Town, Western Cape, South Africa',
      street: '120 Main Rd',
      area: 'Green Point',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9133',
      lon: '18.3994'
    },
    {
      place_id: 509,
      display_name: 'Florida Road Promenade, 275 Florida Rd, Morningside, Durban, KwaZulu-Natal, South Africa',
      street: '275 Florida Rd',
      area: 'Morningside',
      location: 'Durban',
      province: 'KwaZulu-Natal',
      lat: '-29.8333',
      lon: '31.0142'
    },
    {
      place_id: 510,
      display_name: 'Mall of Africa, Magwa Cres, Waterfall City, Midrand, Gauteng, South Africa',
      street: 'Magwa Cres',
      area: 'Waterfall City',
      location: 'Midrand',
      province: 'Gauteng',
      lat: '-26.0163',
      lon: '28.1065'
    },
    {
      place_id: 511,
      display_name: 'Centurion Mall, Heuwel Rd, Centurion Central, Centurion, Gauteng, South Africa',
      street: 'Heuwel Rd',
      area: 'Centurion Central',
      location: 'Centurion',
      province: 'Gauteng',
      lat: '-25.8596',
      lon: '28.1884'
    },
    {
      place_id: 512,
      display_name: 'Stellenbosch Historic Town, Dorp St, Historic Central, Stellenbosch, Western Cape, South Africa',
      street: 'Dorp St',
      area: 'Historic Central',
      location: 'Stellenbosch',
      province: 'Western Cape',
      lat: '-33.9378',
      lon: '18.8601'
    },
    {
      place_id: 513,
      display_name: 'Summerstrand Beachfront, Marine Dr, Summerstrand, Gqeberha, Eastern Cape, South Africa',
      street: 'Marine Dr',
      area: 'Summerstrand',
      location: 'Gqeberha',
      province: 'Eastern Cape',
      lat: '-33.9850',
      lon: '25.6600'
    },
    {
      place_id: 514,
      display_name: 'Loch Logan Waterfront, Nelson Mandela Dr, Brandwag, Bloemfontein, Free State, South Africa',
      street: 'Nelson Mandela Dr',
      area: 'Brandwag',
      location: 'Bloemfontein',
      province: 'Free State',
      lat: '-29.1107',
      lon: '26.2023'
    },
    {
      place_id: 515,
      display_name: 'Fourways Mall, William Nicol Dr, Fourways, Sandton, Gauteng, South Africa',
      street: 'William Nicol Dr',
      area: 'Fourways',
      location: 'Johannesburg',
      province: 'Gauteng',
      lat: '-26.0189',
      lon: '28.0064'
    },
    {
      place_id: 516,
      display_name: 'Bryanston Shopping Centre, William Nicol Dr, Bryanston, Sandton, Gauteng, South Africa',
      street: 'William Nicol Dr',
      area: 'Bryanston',
      location: 'Johannesburg',
      province: 'Gauteng',
      lat: '-26.0560',
      lon: '28.0267'
    },
    {
      place_id: 517,
      display_name: 'Cresta Shopping Centre, Beyers Naude Dr, Cresta, Randburg, Gauteng, South Africa',
      street: 'Beyers Naude Dr',
      area: 'Cresta',
      location: 'Randburg',
      province: 'Gauteng',
      lat: '-26.1311',
      lon: '27.9734'
    },
    {
      place_id: 518,
      display_name: 'Clearwater Mall, Hendrik Potgieter Rd, Strubens Valley, Roodepoort, Gauteng, South Africa',
      street: 'Hendrik Potgieter Rd',
      area: 'Strubens Valley',
      location: 'Roodepoort',
      province: 'Gauteng',
      lat: '-26.1287',
      lon: '27.9042'
    },
    {
      place_id: 519,
      display_name: 'Eastgate Shopping Centre, Bradford Rd, Bedfordview, Germiston, Gauteng, South Africa',
      street: 'Bradford Rd',
      area: 'Bedfordview',
      location: 'Germiston',
      province: 'Gauteng',
      lat: '-26.1802',
      lon: '28.1189'
    },
    {
      place_id: 520,
      display_name: 'East Rand Mall, Bentel Ave, Boksburg, Ekurhuleni, Gauteng, South Africa',
      street: 'Bentel Ave',
      area: 'Boksburg Central',
      location: 'Boksburg',
      province: 'Gauteng',
      lat: '-26.1824',
      lon: '28.2435'
    },
    {
      place_id: 521,
      display_name: 'Lakeside Mall, Tom Jones St, Benoni Central, Benoni, Gauteng, South Africa',
      street: 'Tom Jones St',
      area: 'Benoni Central',
      location: 'Benoni',
      province: 'Gauteng',
      lat: '-26.1895',
      lon: '28.3188'
    },
    {
      place_id: 522,
      display_name: 'Soweto Vilakazi St, Vilakazi St, Orlando West, Soweto, Gauteng, South Africa',
      street: 'Vilakazi St',
      area: 'Orlando West',
      location: 'Soweto',
      province: 'Gauteng',
      lat: '-26.2378',
      lon: '27.9069'
    },
    {
      place_id: 523,
      display_name: 'Hatfield Plaza, Burnett St, Hatfield, Pretoria, Gauteng, South Africa',
      street: 'Burnett St',
      area: 'Hatfield',
      location: 'Pretoria',
      province: 'Gauteng',
      lat: '-25.7505',
      lon: '28.2384'
    },
    {
      place_id: 524,
      display_name: 'Sea Point Promenade, Beach Rd, Sea Point, Cape Town, Western Cape, South Africa',
      street: 'Beach Rd',
      area: 'Sea Point',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9167',
      lon: '18.3833'
    },
    {
      place_id: 525,
      display_name: 'Long Street City Bowl, Long St, Cape Town Central, Cape Town, Western Cape, South Africa',
      street: 'Long St',
      area: 'City Bowl',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9234',
      lon: '18.4190'
    },
    {
      place_id: 526,
      display_name: 'Kloof Street Gardens, Kloof St, Gardens, Cape Town, Western Cape, South Africa',
      street: 'Kloof St',
      area: 'Gardens',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.9312',
      lon: '18.4111'
    },
    {
      place_id: 527,
      display_name: 'Canal Walk Shopping Centre, Century Blvd, Century City, Cape Town, Western Cape, South Africa',
      street: 'Century Blvd',
      area: 'Century City',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.8927',
      lon: '18.5117'
    },
    {
      place_id: 528,
      display_name: 'Durbanville Town Centre, Wellington Rd, Durbanville, Cape Town, Western Cape, South Africa',
      street: 'Wellington Rd',
      area: 'Durbanville',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.8344',
      lon: '18.6475'
    },
    {
      place_id: 529,
      display_name: 'Bellville CBD, Voortrekker Rd, Bellville, Cape Town, Western Cape, South Africa',
      street: 'Voortrekker Rd',
      area: 'Bellville Central',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.8993',
      lon: '18.6292'
    },
    {
      place_id: 530,
      display_name: 'Bloubergstrand Promenade, Otto Du Plessis Dr, Bloubergstrand, Cape Town, Western Cape, South Africa',
      street: 'Otto Du Plessis Dr',
      area: 'Bloubergstrand',
      location: 'Cape Town',
      province: 'Western Cape',
      lat: '-33.8014',
      lon: '18.4608'
    },
    {
      place_id: 531,
      display_name: 'Paarl Main Road, Main St, Central Paarl, Paarl, Western Cape, South Africa',
      street: 'Main St',
      area: 'Central Paarl',
      location: 'Paarl',
      province: 'Western Cape',
      lat: '-33.7258',
      lon: '18.9634'
    },
    {
      place_id: 532,
      display_name: 'Somerset Mall, Centurion Ave, Firgrove, Somerset West, Western Cape, South Africa',
      street: 'Centurion Ave',
      area: 'Firgrove',
      location: 'Somerset West',
      province: 'Western Cape',
      lat: '-34.0784',
      lon: '18.8184'
    },
    {
      place_id: 533,
      display_name: 'Hermanus Old Harbour, Marine Dr, Westcliff, Hermanus, Western Cape, South Africa',
      street: 'Marine Dr',
      area: 'Westcliff',
      location: 'Hermanus',
      province: 'Western Cape',
      lat: '-34.4167',
      lon: '19.2333'
    },
    {
      place_id: 534,
      display_name: 'George Garden Route Mall, Knysna Rd, Kraaibosch, George, Western Cape, South Africa',
      street: 'Knysna Rd',
      area: 'Kraaibosch',
      location: 'George',
      province: 'Western Cape',
      lat: '-33.9782',
      lon: '22.4936'
    },
    {
      place_id: 535,
      display_name: 'Gateway Theatre of Shopping, 1 Palm Blvd, Umhlanga Ridge, Durban, KwaZulu-Natal, South Africa',
      street: '1 Palm Blvd',
      area: 'Umhlanga Ridge',
      location: 'Durban',
      province: 'KwaZulu-Natal',
      lat: '-29.7256',
      lon: '31.0664'
    },
    {
      place_id: 536,
      display_name: 'Durban Golden Mile, O.R. Tambo Parade, South Beach, Durban, KwaZulu-Natal, South Africa',
      street: 'O.R. Tambo Parade',
      area: 'South Beach',
      location: 'Durban',
      province: 'KwaZulu-Natal',
      lat: '-29.8587',
      lon: '31.0424'
    },
    {
      place_id: 537,
      display_name: 'Ballito Junction Regional Mall, Leonora Dr, Ballito, Dolphin Coast, KwaZulu-Natal, South Africa',
      street: 'Leonora Dr',
      area: 'Ballito Central',
      location: 'Ballito',
      province: 'KwaZulu-Natal',
      lat: '-29.5372',
      lon: '31.2056'
    },
    {
      place_id: 538,
      display_name: 'Pietermaritzburg Central, Church St, PMB Central, Pietermaritzburg, KwaZulu-Natal, South Africa',
      street: 'Church St',
      area: 'PMB Central',
      location: 'Pietermaritzburg',
      province: 'KwaZulu-Natal',
      lat: '-29.6006',
      lon: '30.3794'
    },
    {
      place_id: 539,
      display_name: 'Walmer Park Shopping Centre, 16th Ave, Walmer, Gqeberha, Eastern Cape, South Africa',
      street: '16th Ave',
      area: 'Walmer',
      location: 'Gqeberha',
      province: 'Eastern Cape',
      lat: '-33.9734',
      lon: '25.5786'
    },
    {
      place_id: 540,
      display_name: 'East London Beachfront, Esplanade, Quigney, East London, Eastern Cape, South Africa',
      street: 'Esplanade',
      area: 'Quigney',
      location: 'East London',
      province: 'Eastern Cape',
      lat: '-33.0189',
      lon: '27.9158'
    },
    {
      place_id: 541,
      display_name: 'Polokwane Mall of the North, R81, Bendor, Polokwane, Limpopo, South Africa',
      street: 'R81 Highway',
      area: 'Bendor',
      location: 'Polokwane',
      province: 'Limpopo',
      lat: '-23.8825',
      lon: '29.5072'
    },
    {
      place_id: 542,
      display_name: 'Mbombela Riverside Mall, Madiba Dr, Riverside Park, Mbombela, Mpumalanga, South Africa',
      street: 'Madiba Dr',
      area: 'Riverside Park',
      location: 'Mbombela',
      province: 'Mpumalanga',
      lat: '-25.4382',
      lon: '30.9634'
    },
    {
      place_id: 543,
      display_name: 'Rustenburg Waterfall Mall, Augrabies Ave, Cashan, Rustenburg, North West, South Africa',
      street: 'Augrabies Ave',
      area: 'Cashan',
      location: 'Rustenburg',
      province: 'North West',
      lat: '-25.7001',
      lon: '27.2415'
    },
    {
      place_id: 544,
      display_name: 'Potchefstroom Bult, Steve Biko Ave, Die Bult, Potchefstroom, North West, South Africa',
      street: 'Steve Biko Ave',
      area: 'Die Bult',
      location: 'Potchefstroom',
      province: 'North West',
      lat: '-26.6978',
      lon: '27.0945'
    },
    {
      place_id: 545,
      display_name: 'Kimberley Diamond Pavilion, Oliver Rd, Monument Heights, Kimberley, Northern Cape, South Africa',
      street: 'Oliver Rd',
      area: 'Monument Heights',
      location: 'Kimberley',
      province: 'Northern Cape',
      lat: '-28.7612',
      lon: '24.7745'
    }
  ],
  'US': [
    {
      place_id: 101,
      display_name: 'Central Park West, New York, NY, USA',
      street: 'Central Park West',
      area: 'Upper West Side',
      location: 'New York City',
      province: 'New York',
      lat: '40.7750',
      lon: '-73.9700'
    },
    {
      place_id: 102,
      display_name: 'Times Square, Broadway & 42nd St, Manhattan, NY, USA',
      street: 'Broadway & 42nd St',
      area: 'Times Square',
      location: 'New York City',
      province: 'New York',
      lat: '40.7580',
      lon: '-73.9855'
    },
    {
      place_id: 103,
      display_name: 'SoHo Design District, Spring St, Manhattan, NY, USA',
      street: 'Spring St',
      area: 'SoHo',
      location: 'New York City',
      province: 'New York',
      lat: '40.7230',
      lon: '-74.0000'
    },
    {
      place_id: 104,
      display_name: 'Santa Monica Pier, Ocean Ave, Santa Monica, CA, USA',
      street: 'Ocean Ave',
      area: 'Santa Monica',
      location: 'Los Angeles',
      province: 'California',
      lat: '34.0195',
      lon: '-118.4912'
    },
    {
      place_id: 105,
      display_name: 'The Loop, Michigan Ave, Downtown Chicago, IL, USA',
      street: 'Michigan Ave',
      area: 'Downtown Loop',
      location: 'Chicago',
      province: 'Illinois',
      lat: '41.8781',
      lon: '-87.6298'
    }
  ],
  'GB': [
    {
      place_id: 201,
      display_name: 'Westminster, Parliament St, London, Greater London, UK',
      street: 'Parliament St',
      area: 'Westminster',
      location: 'London',
      province: 'Greater London',
      lat: '51.4975',
      lon: '-0.1357'
    },
    {
      place_id: 202,
      display_name: 'Camden Town, Camden High St, London, Greater London, UK',
      street: 'Camden High St',
      area: 'Camden Town',
      location: 'London',
      province: 'Greater London',
      lat: '51.5435',
      lon: '-0.1420'
    },
    {
      place_id: 203,
      display_name: 'Northern Quarter, Thomas St, Manchester, Greater Manchester, UK',
      street: 'Thomas St',
      area: 'Northern Quarter',
      location: 'Manchester',
      province: 'Greater Manchester',
      lat: '53.4839',
      lon: '-2.2374'
    }
  ],
  'CA': [
    {
      place_id: 301,
      display_name: 'Downtown Toronto, Yonge St, Toronto, Ontario, Canada',
      street: 'Yonge St',
      area: 'Downtown',
      location: 'Toronto',
      province: 'Ontario',
      lat: '43.6532',
      lon: '-79.3832'
    },
    {
      place_id: 302,
      display_name: 'Gastown, Water St, Vancouver, British Columbia, Canada',
      street: 'Water St',
      area: 'Gastown',
      location: 'Vancouver',
      province: 'British Columbia',
      lat: '49.2838',
      lon: '-123.3105'
    }
  ],
  'AU': [
    {
      place_id: 401,
      display_name: 'Circular Quay, Alfred St, Sydney, New South Wales, Australia',
      street: 'Alfred St',
      area: 'Circular Quay',
      location: 'Sydney',
      province: 'New South Wales',
      lat: '-33.8615',
      lon: '151.2108'
    },
    {
      place_id: 402,
      display_name: 'Bondi Beach, Campbell Parade, Bondi, Sydney, New South Wales, Australia',
      street: 'Campbell Parade',
      area: 'Bondi',
      location: 'Sydney',
      province: 'New South Wales',
      lat: '-33.8915',
      lon: '151.2767'
    }
  ]
};

function filterCountryPlaces(places: GeocodingResult[], query: string): GeocodingResult[] {
  const q = query.toLowerCase().trim();
  if (!q) return places;
  const terms = q.split(/[\s,]+/).filter(t => t.length > 0);
  return places.filter(p => {
    const combined = `${p.street} ${p.area} ${p.location} ${p.province} ${p.display_name}`.toLowerCase();
    return terms.every(term => combined.includes(term));
  });
}

function parseGeocodingResult(raw: any, fallbackCountry = 'ZA'): GeocodingResult {
  const addr = raw.address || {};
  const houseNum = addr.house_number ? `${addr.house_number} ` : '';
  const road = addr.road || addr.street || addr.pedestrian || addr.footway || addr.path || addr.avenue || raw.street || '';
  const street = (houseNum + road).trim();
  
  const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.quarter || addr.residential || addr.commercial || addr.hamlet || raw.area || '';
  const location = addr.city || addr.town || addr.municipality || addr.village || addr.county || raw.location || '';
  const province = addr.state || addr.province || addr.state_district || addr.region || raw.province || '';

  const parts = (raw.display_name || '').split(',').map((p: string) => p.trim());
  
  const finalStreet = street || raw.street || (parts.length > 0 ? parts[0] : 'Street');
  const finalArea = area || raw.area || (parts.length > 1 ? parts[1] : 'Area');
  const finalLocation = location || raw.location || (parts.length > 2 ? parts[parts.length - 3] || parts[2] : 'Location');
  const finalProvince = province || raw.province || (parts.length > 3 ? parts[parts.length - 2] : 'Province');

  return {
    place_id: raw.place_id ? Number(raw.place_id) : Math.floor(Math.random() * 1000000),
    display_name: raw.display_name || `${finalStreet}, ${finalArea}, ${finalLocation}, ${finalProvince}`,
    lat: String(raw.lat || '0'),
    lon: String(raw.lon || '0'),
    street: finalStreet,
    area: finalArea,
    location: finalLocation,
    province: finalProvince
  };
}

const COUNTRY_NAMES: Record<string, string> = {
  'ZA': 'South Africa',
  'US': 'United States',
  'GB': 'United Kingdom',
  'CA': 'Canada',
  'AU': 'Australia'
};

const COUNTRY_CURRENCY: Record<string, { symbol: string; code: string; defaultBudget: string }> = {
  'ZA': { symbol: 'R', code: 'ZAR (R)', defaultBudget: 'R500' },
  'US': { symbol: '$', code: 'USD ($)', defaultBudget: '$50' },
  'GB': { symbol: '£', code: 'GBP (£)', defaultBudget: '£40' },
  'CA': { symbol: 'CA$', code: 'CAD (CA$)', defaultBudget: 'CA$60' },
  'AU': { symbol: 'AU$', code: 'AUD (AU$)', defaultBudget: 'AU$70' }
};

const DEFAULT_GIGS: GigPost[] = [
  {
    id: 'gig-1',
    title: 'Garden Landscaping & Clearing',
    description: 'Need help clearing overgrown garden beds and trimming hedges in Sandton.',
    category: 'Yardwork & Gardening',
    trade: 'Landscaping',
    experience: 'Basic gardening knowledge',
    locationName: 'Sandton City, 83 Rivonia Rd, Sandton, Johannesburg, Gauteng, South Africa',
    lat: -26.1076,
    lng: 28.0567,
    date: '2026-12-05',
    time: '09:00 AM',
    budget: 'R850',
    author: 'Sipho Mthembu',
    applicants: ['Thabo Nkosi', 'Kagiso Molefe']
  },
  {
    id: 'gig-2',
    title: 'Office Desk Assembly',
    description: 'Assemble 2 executive wooden desks and chairs. Tools provided.',
    category: 'Home Repair & Handyman',
    trade: 'Handyman',
    experience: 'Some assembly experience',
    locationName: 'Rosebank Mall, 50 Bath Ave, Rosebank, Johannesburg, Gauteng, South Africa',
    lat: -26.1459,
    lng: 28.0418,
    date: '2026-12-02',
    time: '02:00 PM',
    budget: 'R650',
    author: 'Lerato Khumalo',
    applicants: ['David Sithole']
  },
  {
    id: 'gig-3',
    title: 'Solar Inverter Inspection & Backup Wiring',
    description: 'Experienced electrician to verify load shedding backup battery and inverter cabling.',
    category: 'Home Repair & Handyman',
    trade: 'Electrician',
    experience: 'Certified or 2+ years experience',
    locationName: 'Menlyn Maine Central Square, Amarand Ave, Menlyn, Pretoria, Gauteng, South Africa',
    lat: -25.7825,
    lng: 28.2750,
    date: '2026-12-04',
    time: '11:00 AM',
    budget: 'R1,200',
    author: 'Johan Van Der Merwe',
    applicants: []
  },
  {
    id: 'gig-4',
    title: 'Event Photography & Drone Highlights',
    description: 'Capture outdoor artisan market highlights along the Atlantic Seaboard.',
    category: 'Tech Support & Setup',
    trade: 'Photography',
    experience: 'Portfolio required',
    locationName: 'Camps Bay Promenade, 69 Victoria Rd, Camps Bay, Cape Town, Western Cape, South Africa',
    lat: -33.9500,
    lng: 18.3789,
    date: '2026-12-06',
    time: '03:30 PM',
    budget: 'R1,500',
    author: 'Chloe Daniels',
    applicants: []
  }
];

const DEFAULT_ACTIVITIES: UserActivity[] = [
  {
    id: 'act-1',
    type: 'auth',
    title: 'Session Restored · Account Active',
    description: 'Persistent GeoPulse account active for South Africa with Johannesburg GPS coordinates.',
    timestamp: 'Today, 08:30 AM',
    tag: 'Session',
    tagColor: 'bg-emerald-100 text-emerald-800'
  },
  {
    id: 'act-2',
    type: 'location',
    title: 'Home Territory: South Africa (ZAR R)',
    description: 'Configured multi-token address suggestions covering all 9 South African provinces.',
    timestamp: 'Today, 08:31 AM',
    tag: 'Region',
    tagColor: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'act-3',
    type: 'post',
    title: 'Live Gig: Garden Landscaping & Clearing',
    description: 'Active casual job listing for R850 in Sandton City, Johannesburg. 2 applicants received.',
    timestamp: 'Yesterday, 04:15 PM',
    tag: 'Gig Post',
    tagColor: 'bg-purple-100 text-purple-800'
  }
];

const DEFAULT_APPLIED_GIGS: GigApplication[] = [
  {
    id: 'app-1',
    gigId: 'gig-2',
    gigTitle: 'Office Desk Assembly',
    category: 'Home Repair & Handyman',
    locationName: 'Rosebank Mall, 50 Bath Ave, Rosebank, Johannesburg, Gauteng, South Africa',
    budget: 'R650',
    appliedAt: 'Yesterday, 05:20 PM',
    status: 'Under Review'
  }
];

export default function App() {
  const [position, setPosition] = useState<[number, number]>([-26.2041, 28.0473]); // Default Johannesburg, South Africa
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isSatellite, setIsSatellite] = useState<boolean>(true); // Always start with satellite view
  const [showMenuDrawer, setShowMenuDrawer] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [activeFeatureModal, setActiveFeatureModal] = useState<string | null>(null);

  // Authentication & Persistent User Profile State (Never resets on reload)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const saved = localStorage.getItem('geopulse_logged_in');
    if (saved !== null) {
      return saved === 'true';
    }
    return true; // Keep user session active by default
  });
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [emailInput, setEmailInput] = useState<string>(() => {
    return localStorage.getItem('geopulse_user_email') || 'sipho.mthembu@geopulse.co.za';
  });
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>(() => {
    return localStorage.getItem('geopulse_user_name') || 'Sipho Mthembu';
  });

  // Profile modal active tab
  const [profileTab, setProfileTab] = useState<'activities' | 'my_gigs' | 'applications' | 'settings'>('activities');

  // User Country Detection State
  const [userCountry, setUserCountry] = useState<string>(() => {
    return localStorage.getItem('geopulse_user_country') || 'ZA';
  });

  // Gig Creation Wizard State (Screen by screen)
  const [gigStep, setGigStep] = useState<number>(1);
  const [gigTitle, setGigTitle] = useState<string>('');
  const [gigDescription, setGigDescription] = useState<string>('');
  const [gigCategory, setGigCategory] = useState<string>(CASUAL_GIG_CATEGORIES[0]);
  const [gigTrade, setGigTrade] = useState<string>('');
  const [gigExperience, setGigExperience] = useState<string>('Beginner friendly');
  const [gigLocationName, setGigLocationName] = useState<string>('');
  const [gigLat, setGigLat] = useState<number>(-26.2041);
  const [gigLng, setGigLng] = useState<number>(28.0473);
  const [gigDate, setGigDate] = useState<string>('2026-12-01');
  const [gigTime, setGigTime] = useState<string>('10:00 AM');
  const [gigBudget, setGigBudget] = useState<string>('R500');
  const [locationSuggestions, setLocationSuggestions] = useState<GeocodingResult[]>([]);

  // Persistent Gigs Database State (Remembers all created gigs)
  const [gigs, setGigs] = useState<GigPost[]>(() => {
    try {
      const saved = localStorage.getItem('geopulse_gigs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached gigs:', e);
    }
    return DEFAULT_GIGS;
  });

  // Persistent Applied Gigs
  const [appliedGigs, setAppliedGigs] = useState<GigApplication[]>(() => {
    try {
      const saved = localStorage.getItem('geopulse_applied_gigs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached applied gigs:', e);
    }
    return DEFAULT_APPLIED_GIGS;
  });

  // Persistent User Activities Log (Remembers user history)
  const [userActivities, setUserActivities] = useState<UserActivity[]>(() => {
    try {
      const saved = localStorage.getItem('geopulse_user_activities');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached activities:', e);
    }
    return DEFAULT_ACTIVITIES;
  });

  // Persistent Marketplace Sold Items
  const [soldItems, setSoldItems] = useState<SoldItem[]>(() => {
    try {
      const saved = localStorage.getItem('geopulse_sold_items');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached sold items:', e);
    }
    return [
      {
        id: 'item-1',
        title: 'Makita Cordless Drill Kit 18V',
        price: 'R850',
        category: 'Tools & Hardware',
        description: 'Hardly used with 2 lithium-ion batteries and fast charger in Sandton.',
        locationName: 'Sandton City, 83 Rivonia Rd, Sandton, Johannesburg, Gauteng, South Africa',
        lat: -26.1076,
        lng: 28.0567,
        images: [],
        date: '2026-11-26',
        seller: 'Sipho Mthembu'
      }
    ];
  });

  // Marketplace & Feature inputs
  const [sellStep, setSellStep] = useState<number>(1);
  const [sellError, setSellError] = useState<string>('');
  const [showListedItemsView, setShowListedItemsView] = useState<boolean>(false);
  const [itemTitle, setItemTitle] = useState<string>('');
  const [itemPrice, setItemPrice] = useState<string>('');
  const [itemCategory, setItemCategory] = useState<string>('Tools & Hardware');
  const [itemDesc, setItemDesc] = useState<string>('');
  const [itemImages, setItemImages] = useState<string[]>([]);
  const [itemLocationName, setItemLocationName] = useState<string>('');
  const [itemLat, setItemLat] = useState<number>(-26.2041);
  const [itemLng, setItemLng] = useState<number>(28.0473);
  const [itemLocationSuggestions, setItemLocationSuggestions] = useState<GeocodingResult[]>([]);
  const [isUploadingImages, setIsUploadingImages] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<SoldItem | null>(null);
  const [selectedItemImageIdx, setSelectedItemImageIdx] = useState<number>(0);
  const [copiedReferral, setCopiedReferral] = useState<boolean>(false);

  const [selectedGig, setSelectedGig] = useState<GigPost | null>(null);

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const searchMarkerRef = useRef<L.Marker | null>(null);
  const gigMarkersRef = useRef<L.LayerGroup | null>(null);
  const itemMarkersRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const itemFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Load saved country or detect from locale / default to South Africa
    const savedCountry = localStorage.getItem('geopulse_user_country');
    const locale = navigator.language || 'en-ZA';
    let detected = savedCountry || 'ZA';
    if (!savedCountry) {
      if (locale.includes('GB') || locale.includes('UK')) {
        detected = 'GB';
      } else if (locale.includes('CA')) {
        detected = 'CA';
      } else if (locale.includes('AU')) {
        detected = 'AU';
      } else if (locale.includes('US')) {
        detected = 'US';
      } else {
        detected = 'ZA';
      }
    }
    setUserCountry(detected);
    const initialPos: [number, number] = detected === 'ZA' ? [-26.2041, 28.0473] : detected === 'GB' ? [51.5074, -0.1278] : detected === 'CA' ? [43.6532, -79.3832] : detected === 'AU' ? [-33.8688, 151.2093] : [-26.2041, 28.0473];
    setPosition(initialPos);

    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: initialPos,
      zoom: 14,
      zoomControl: false,
      attributionControl: false
    });

    const initialUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    const initialAttr = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';

    const initialTile = L.tileLayer(initialUrl, {
      maxZoom: 19,
      attribution: initialAttr
    }).addTo(map);

    tileLayerRef.current = initialTile;

    const gigLayer = L.layerGroup().addTo(map);
    gigMarkersRef.current = gigLayer;

    const itemLayer = L.layerGroup().addTo(map);
    itemMarkersRef.current = itemLayer;

    mapRef.current = map;

    // Get initial user location & auto-correct country
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          const newPos: [number, number] = [latitude, longitude];
          setPosition(newPos);
          setAccuracy(accuracy);
          map.setView(newPos, 15);

          // Auto-detect country from GPS coordinates
          let found = 'ZA';
          if (latitude >= -35 && latitude <= -22 && longitude >= 16 && longitude <= 33) {
            found = 'ZA';
          } else if (latitude >= 24 && latitude <= 50 && longitude >= -125 && longitude <= -66) {
            found = 'US';
          } else if (latitude >= 49 && latitude <= 61 && longitude >= -8 && longitude <= 2) {
            found = 'GB';
          } else if (latitude >= 41 && latitude <= 83 && longitude >= -141 && longitude <= -52) {
            found = 'CA';
          } else if (latitude >= -44 && latitude <= -10 && longitude >= 112 && longitude <= 154) {
            found = 'AU';
          }
          setUserCountry(found);
          localStorage.setItem('geopulse_user_country', found);
          setGigBudget(COUNTRY_CURRENCY[found]?.defaultBudget || 'R500');
        },
        (err) => {
          console.warn('Geolocation error:', err.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle tile switch between Standard and Satellite
  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current) return;

    mapRef.current.removeLayer(tileLayerRef.current);

    const url = isSatellite
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution = isSatellite
      ? 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
      : '';

    const newLayer = L.tileLayer(url, { maxZoom: 19, attribution }).addTo(mapRef.current);
    tileLayerRef.current = newLayer;
  }, [isSatellite]);

  // Update gig markers on map
  useEffect(() => {
    if (!gigMarkersRef.current || !mapRef.current) return;
    gigMarkersRef.current.clearLayers();

    gigs.forEach((gig) => {
      const gigIcon = L.divIcon({
        className: 'gig-marker-icon',
        html: `<div style="background-color: #2563eb; color: white; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(0,0,0,0.4); border: 3px solid white; font-weight: bold; font-size: 14px;" title="${gig.title}">💼</div>`,
        iconSize: [38, 38],
        iconAnchor: [19, 19]
      });

      const marker = L.marker([gig.lat, gig.lng], { icon: gigIcon });
      marker.bindPopup(`
        <div style="font-family: inherit; padding: 6px; min-width: 180px;">
          <span style="font-size: 10px; background-color: #eff6ff; color: #1d4ed8; padding: 2px 6px; border-radius: 6px; font-weight: 600;">${gig.category}</span>
          <h4 style="font-weight: 700; font-size: 14px; margin-top: 4px; margin-bottom: 2px; color: #0f172a;">${gig.title}</h4>
          <p style="font-size: 12px; color: #475569; margin-bottom: 6px; line-height: 1.4;">${gig.description}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748b; border-top: 1px solid #f1f5f9; pt-2; margin-top: 4px;">
            <span>Budget: <strong style="color: #16a34a;">${gig.budget}</strong></span>
            <span>By ${gig.author}</span>
          </div>
        </div>
      `);
      marker.on('click', () => setSelectedGig(gig));
      gigMarkersRef.current?.addLayer(marker);
    });
  }, [gigs]);

  // Update marketplace item markers on map
  useEffect(() => {
    if (!itemMarkersRef.current || !mapRef.current) return;
    itemMarkersRef.current.clearLayers();

    soldItems.forEach((item) => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;
      const itemIcon = L.divIcon({
        className: 'item-marker-icon',
        html: `<div style="background-color: #059669; color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(0,0,0,0.4); border: 3px solid white; font-weight: bold; font-size: 14px;" title="${item.title}">🛍️</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const marker = L.marker([item.lat, item.lng], { icon: itemIcon });
      marker.on('click', () => {
        setSelectedItemImageIdx(0);
        setSelectedItem(item);
      });
      itemMarkersRef.current?.addLayer(marker);
    });
  }, [soldItems]);

  // Update user marker & accuracy circle
  useEffect(() => {
    if (!mapRef.current) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(position);
    } else {
      const userIcon = L.divIcon({
        className: 'user-location-pin',
        html: `<div style="position: relative; width: 32px; height: 32px;">
          <div style="position: absolute; inset: -6px; background-color: #3b82f6; border-radius: 50%; opacity: 0.25; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 32px; height: 32px; background-color: #2563eb; border: 3px solid white; border-radius: 50%; box-shadow: 0 4px 16px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
            <div style="width: 10px; height: 10px; background-color: white; border-radius: 50%;"></div>
          </div>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      userMarkerRef.current = L.marker(position, { icon: userIcon }).addTo(mapRef.current);
    }

    if (accuracy !== null) {
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setLatLng(position);
        accuracyCircleRef.current.setRadius(accuracy);
      } else {
        accuracyCircleRef.current = L.circle(position, {
          radius: accuracy,
          color: '#3b82f6',
          fillColor: '#3b82f6',
          fillOpacity: 0.12,
          weight: 1
        }).addTo(mapRef.current);
      }
    }
  }, [position, accuracy]);

  const handleLocateMe = () => {
    // Smoothly fly back to user's location immediately
    if (mapRef.current) {
      mapRef.current.flyTo(position, 16, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }

    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const newPos: [number, number] = [latitude, longitude];
        setPosition(newPos);
        setAccuracy(accuracy);
        if (mapRef.current) {
          mapRef.current.flyTo(newPos, 16, {
            duration: 1.2,
            easeLinearity: 0.25
          });
        }
      },
      (err) => {
        console.warn('Location retrieval notice:', err.message);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.zoomOut();
    }
  };

  // Live suggestions when typing in the top search bar
  const handleSearchInput = async (val: string) => {
    setSearchQuery(val);
    const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
    if (!val.trim()) {
      setSearchResults([]);
      return;
    }

    const matched = filterCountryPlaces(countryPlaces, val);
    setSearchResults(matched.slice(0, 6));

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=${userCountry.toLowerCase()}&q=${encodeURIComponent(val)}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const parsed = data.map((d: any) => parseGeocodingResult(d, userCountry));
        setSearchResults(parsed.slice(0, 6));
      }
    } catch (err) {
      // Keep matched
    }
  };

  // Location suggestions when typing location in gig wizard
  const handleLocationInput = async (val: string) => {
    setGigLocationName(val);
    const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
    if (!val.trim()) {
      setLocationSuggestions(countryPlaces.slice(0, 6));
      return;
    }

    // Instant local tokenized search (0ms)
    const matched = filterCountryPlaces(countryPlaces, val);
    if (matched.length > 0) {
      setLocationSuggestions(matched.slice(0, 8));
    } else {
      const parts = val.split(',').map(s => s.trim()).filter(Boolean);
      const customSuggestion: GeocodingResult = {
        place_id: Date.now(),
        display_name: `${val.trim()}, ${COUNTRY_NAMES[userCountry] || userCountry}`,
        lat: String(position[0]),
        lon: String(position[1]),
        street: parts[0] || val.trim(),
        area: parts[1] || 'Area',
        location: parts[2] || (countryPlaces[0]?.location || 'City'),
        province: parts[3] || (countryPlaces[0]?.province || 'Province')
      };
      setLocationSuggestions([customSuggestion]);
    }

    // Query live geocoding API to enrich with real street data
    const currentQuery = val.trim();
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=${userCountry.toLowerCase()}&q=${encodeURIComponent(currentQuery)}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const parsed = data.map((d: any) => parseGeocodingResult(d, userCountry));
        const seen = new Set<string>();
        const combined: GeocodingResult[] = [];
        for (const item of [...parsed, ...matched]) {
          const key = item.display_name.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(item);
          }
        }
        setLocationSuggestions(combined.slice(0, 8));
      }
    } catch (err) {
      try {
        const pRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(currentQuery)}&limit=6`);
        const pJson = await pRes.json();
        if (pJson && Array.isArray(pJson.features) && pJson.features.length > 0) {
          const parsed = pJson.features.map((f: any, i: number) => {
            const props = f.properties || {};
            const coords = f.geometry?.coordinates || [position[1], position[0]];
            const street = [props.housenumber, props.street || props.name].filter(Boolean).join(' ');
            const area = props.district || props.suburb || props.locality || props.neighbourhood || '';
            const location = props.city || props.town || props.village || '';
            const province = props.state || '';
            const parts = [street, area, location, province, props.country].filter(Boolean);
            return {
              place_id: 888000 + i,
              display_name: parts.join(', ') || props.name || currentQuery,
              lat: String(coords[1]),
              lon: String(coords[0]),
              street: street || props.name || currentQuery,
              area: area || 'Area',
              location: location || 'City',
              province: province || 'Province'
            };
          });
          setLocationSuggestions(parsed.slice(0, 8));
        }
      } catch (e2) {
        // Keep matched
      }
    }
  };

  // Auto-sync persistent states to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('geopulse_gigs', JSON.stringify(gigs));
    } catch (e) {
      console.warn('Error saving gigs:', e);
    }
  }, [gigs]);

  useEffect(() => {
    try {
      localStorage.setItem('geopulse_applied_gigs', JSON.stringify(appliedGigs));
    } catch (e) {
      console.warn('Error saving applied gigs:', e);
    }
  }, [appliedGigs]);

  useEffect(() => {
    try {
      localStorage.setItem('geopulse_user_activities', JSON.stringify(userActivities));
    } catch (e) {
      console.warn('Error saving activities:', e);
    }
  }, [userActivities]);

  useEffect(() => {
    try {
      localStorage.setItem('geopulse_sold_items', JSON.stringify(soldItems));
    } catch (e) {
      console.warn('Error saving sold items:', e);
    }
  }, [soldItems]);

  useEffect(() => {
    localStorage.setItem('geopulse_logged_in', isLoggedIn ? 'true' : 'false');
    if (nameInput) localStorage.setItem('geopulse_user_name', nameInput);
    if (emailInput) localStorage.setItem('geopulse_user_email', emailInput);
    if (userCountry) localStorage.setItem('geopulse_user_country', userCountry);
  }, [isLoggedIn, nameInput, emailInput, userCountry]);

  const addActivity = (
    type: UserActivity['type'],
    title: string,
    description: string,
    tag?: string,
    tagColor?: string
  ) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const newAct: UserActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      type,
      title,
      description,
      timestamp: `${dateStr}, ${timeStr}`,
      tag: tag || (type === 'post' ? 'Gig Post' : type === 'apply' ? 'Application' : type === 'auth' ? 'Account' : 'Activity'),
      tagColor: tagColor || (type === 'post' ? 'bg-purple-100 text-purple-800' : type === 'apply' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800')
    };
    setUserActivities((prev) => [newAct, ...prev]);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim() || (authMode === 'register' && !nameInput.trim())) {
      alert('Please fill in all required fields.');
      return;
    }
    const finalName = nameInput.trim() || (authMode === 'signin' ? emailInput.split('@')[0] : 'GeoPulse Member');
    setNameInput(finalName);
    setIsLoggedIn(true);
    setShowProfileModal(false);

    localStorage.setItem('geopulse_logged_in', 'true');
    localStorage.setItem('geopulse_user_name', finalName);
    localStorage.setItem('geopulse_user_email', emailInput.trim());
    localStorage.setItem('geopulse_user_country', userCountry);

    addActivity(
      'auth',
      authMode === 'register' ? 'Account Registered & Saved' : 'Signed In to GeoPulse',
      `Active session for ${finalName} (${emailInput.trim()}) in ${COUNTRY_NAMES[userCountry] || userCountry}. Activities will be remembered.`,
      'Account',
      'bg-blue-100 text-blue-800'
    );
  };

  const handleGoogleSignIn = () => {
    const googleName = 'Sipho Mthembu (Google)';
    const googleEmail = 'sipho.m@gmail.com';
    setNameInput(googleName);
    setEmailInput(googleEmail);
    setIsLoggedIn(true);
    setShowProfileModal(false);

    localStorage.setItem('geopulse_logged_in', 'true');
    localStorage.setItem('geopulse_user_name', googleName);
    localStorage.setItem('geopulse_user_email', googleEmail);
    localStorage.setItem('geopulse_user_country', userCountry);

    addActivity(
      'auth',
      'Google Account Connected',
      'Logged in via Google. Session and all user activities are preserved across browser refreshes.',
      'Google',
      'bg-indigo-100 text-indigo-800'
    );
  };

  const handlePublishGig = () => {
    if (!gigTitle.trim() || !gigDescription.trim() || !gigBudget.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    const targetLat = gigLat + (Math.random() - 0.5) * 0.002;
    const targetLng = gigLng + (Math.random() - 0.5) * 0.002;
    const authorName = nameInput.trim() || emailInput.trim() || 'You';

    const newGig: GigPost = {
      id: `gig-${Date.now()}`,
      title: gigTitle.trim(),
      description: gigDescription.trim(),
      category: gigCategory,
      trade: gigTrade.trim() || 'General Specialist',
      experience: gigExperience,
      locationName: gigLocationName,
      lat: targetLat,
      lng: targetLng,
      date: gigDate,
      time: gigTime,
      budget: gigBudget.trim(),
      author: authorName,
      applicants: []
    };

    setGigs((prev) => [newGig, ...prev]);

    addActivity(
      'post',
      `Posted Gig: ${newGig.title}`,
      `Listed ${newGig.category} with budget ${newGig.budget} in ${newGig.locationName}.`,
      'Gig Post',
      'bg-purple-100 text-purple-800'
    );

    setActiveFeatureModal(null);
    setGigStep(1);
    setGigTitle('');
    setGigDescription('');
    setGigTrade('');

    // Take user directly to the newly created gig post on the map!
    const gigPos: [number, number] = [targetLat, targetLng];
    setPosition(gigPos);
    if (mapRef.current) {
      mapRef.current.flyTo(gigPos, 16, { duration: 1.2 });
    }

    // Open the live gig post card directly for the user
    setSelectedGig(newGig);
  };

  const handleApplyGig = (gig: GigPost) => {
    const isAlreadyApplied = appliedGigs.some((app) => app.gigId === gig.id);
    if (isAlreadyApplied) {
      alert('You have already applied for this gig!');
      return;
    }

    const applicantName = nameInput.trim() || emailInput.trim() || 'You';
    const now = new Date();
    const formattedDate = `${now.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newApplication: GigApplication = {
      id: `app-${Date.now()}`,
      gigId: gig.id,
      gigTitle: gig.title,
      category: gig.category,
      locationName: gig.locationName,
      budget: gig.budget,
      appliedAt: formattedDate,
      status: 'Under Review'
    };

    setAppliedGigs((prev) => [newApplication, ...prev]);

    // Update gig applicant list
    setGigs((prev) =>
      prev.map((g) =>
        g.id === gig.id
          ? { ...g, applicants: [...(g.applicants || []), applicantName] }
          : g
      )
    );

    addActivity(
      'apply',
      `Applied for Gig: ${gig.title}`,
      `Submitted application for ${gig.budget} (${gig.trade}) in ${gig.locationName}. Status: Under Review.`,
      'Application',
      'bg-emerald-100 text-emerald-800'
    );
  };

  const readAndCompressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const img = new Image();
        img.onload = () => {
          const maxDim = 900;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = () => resolve(result);
        img.src = result;
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  const handleItemImagesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploadingImages(true);
    try {
      const imageFiles = Array.from(files).filter((file) => file.type.startsWith('image/'));
      const remainingSlots = Math.max(0, 8 - itemImages.length);
      const selectedFiles = imageFiles.slice(0, remainingSlots);
      const encoded = await Promise.all(selectedFiles.map(readAndCompressImage));
      setItemImages((prev) => [...prev, ...encoded].slice(0, 8));
    } catch (err) {
      console.warn('Image upload failed:', err);
    } finally {
      setIsUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleRemoveItemImage = (index: number) => {
    setItemImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleItemLocationInput = async (val: string) => {
    setItemLocationName(val);
    const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
    if (!val.trim()) {
      setItemLocationSuggestions(countryPlaces.slice(0, 6));
      return;
    }

    const matched = filterCountryPlaces(countryPlaces, val);
    if (matched.length > 0) {
      setItemLocationSuggestions(matched.slice(0, 8));
    } else {
      const parts = val.split(',').map((s) => s.trim()).filter(Boolean);
      const customSuggestion: GeocodingResult = {
        place_id: Date.now(),
        display_name: `${val.trim()}, ${COUNTRY_NAMES[userCountry] || userCountry}`,
        lat: String(position[0]),
        lon: String(position[1]),
        street: parts[0] || val.trim(),
        area: parts[1] || 'Area',
        location: parts[2] || (countryPlaces[0]?.location || 'City'),
        province: parts[3] || (countryPlaces[0]?.province || 'Province')
      };
      setItemLocationSuggestions([customSuggestion]);
    }

    const currentQuery = val.trim();
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=${userCountry.toLowerCase()}&q=${encodeURIComponent(currentQuery)}`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const parsed = data.map((d: any) => parseGeocodingResult(d, userCountry));
        const seen = new Set<string>();
        const combined: GeocodingResult[] = [];
        for (const item of [...parsed, ...matched]) {
          const key = item.display_name.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            combined.push(item);
          }
        }
        setItemLocationSuggestions(combined.slice(0, 8));
      }
    } catch (err) {
      try {
        const pRes = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(currentQuery)}&limit=6`);
        const pJson = await pRes.json();
        if (pJson && Array.isArray(pJson.features) && pJson.features.length > 0) {
          const parsed = pJson.features.map((f: any, i: number) => {
            const props = f.properties || {};
            const coords = f.geometry?.coordinates || [position[1], position[0]];
            const street = [props.housenumber, props.street || props.name].filter(Boolean).join(' ');
            const area = props.district || props.suburb || props.locality || props.neighbourhood || '';
            const location = props.city || props.town || props.village || '';
            const province = props.state || '';
            const parts = [street, area, location, province, props.country].filter(Boolean);
            return {
              place_id: 999000 + i,
              display_name: parts.join(', ') || props.name || currentQuery,
              lat: String(coords[1]),
              lon: String(coords[0]),
              street: street || props.name || currentQuery,
              area: area || 'Area',
              location: location || 'City',
              province: province || 'Province'
            };
          });
          setItemLocationSuggestions(parsed.slice(0, 8));
        }
      } catch (e2) {
        // Keep matched
      }
    }
  };

  const handleUseCurrentLocationForItem = async () => {
    setItemLat(position[0]);
    setItemLng(position[1]);
    setItemLocationSuggestions([]);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position[0]}&lon=${position[1]}&addressdetails=1`);
      const data = await res.json();
      if (data && data.display_name) {
        setItemLocationName(data.display_name);
        return;
      }
    } catch (err) {
      // Fallback to coordinate label
    }
    setItemLocationName(`Current Location (${position[0].toFixed(4)}, ${position[1].toFixed(4)})`);
  };

  const handlePublishItem = () => {
    if (!itemTitle.trim() || !itemPrice.trim()) {
      setSellError('Please enter an item title and price before publishing.');
      setSellStep(2);
      return;
    }
    setSellError('');
    const currencySym = COUNTRY_CURRENCY[userCountry]?.symbol || 'R';
    const cleanPrice = itemPrice.trim().startsWith('R') || itemPrice.trim().startsWith('$') || itemPrice.trim().startsWith('£') 
      ? itemPrice.trim() 
      : `${currencySym}${itemPrice.trim()}`;

    const defaultPlace = COUNTRY_PLACES[userCountry]?.[0];
    const resolvedLocation = itemLocationName.trim() || defaultPlace?.display_name || 'Johannesburg, South Africa';
    const targetLat = (itemLat || parseFloat(defaultPlace?.lat || '-26.2041')) + (Math.random() - 0.5) * 0.0015;
    const targetLng = (itemLng || parseFloat(defaultPlace?.lon || '28.0473')) + (Math.random() - 0.5) * 0.0015;

    const newItem: SoldItem = {
      id: `item-${Date.now()}`,
      title: itemTitle.trim(),
      price: cleanPrice,
      category: itemCategory,
      description: itemDesc.trim() || 'Listed on GeoPulse community marketplace.',
      locationName: resolvedLocation,
      lat: targetLat,
      lng: targetLng,
      images: [...itemImages],
      date: new Date().toLocaleDateString([], { month: 'short', day: 'numeric' }),
      seller: nameInput || emailInput || 'You'
    };

    setSoldItems((prev) => [newItem, ...prev]);

    addActivity(
      'item',
      `Listed Item: ${newItem.title}`,
      `Published marketplace item (${newItem.images?.length || 0} photo${(newItem.images?.length || 0) === 1 ? '' : 's'}) for ${newItem.price} in ${newItem.locationName}.`,
      'Marketplace',
      'bg-amber-100 text-amber-800'
    );

    setItemTitle('');
    setItemPrice('');
    setItemDesc('');
    setItemImages([]);
    setItemLocationSuggestions([]);
    setSellStep(1);
    setShowListedItemsView(false);
    setActiveFeatureModal(null);

    const itemPos: [number, number] = [targetLat, targetLng];
    if (mapRef.current) {
      mapRef.current.flyTo(itemPos, 16, { duration: 1.2 });
    }
    setSelectedItemImageIdx(0);
    setSelectedItem(newItem);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('geopulse_logged_in', 'false');
    setShowMenuDrawer(false);
    setShowProfileModal(true);

    addActivity(
      'auth',
      'Signed Out',
      'Session signed out. Your created gigs and activities remain saved securely on this device.',
      'Auth',
      'bg-slate-100 text-slate-700'
    );
  };

  const handleResetData = () => {
    if (window.confirm('Reset all saved gigs and activities to defaults? Your current session will be refreshed.')) {
      localStorage.removeItem('geopulse_gigs');
      localStorage.removeItem('geopulse_applied_gigs');
      localStorage.removeItem('geopulse_user_activities');
      localStorage.removeItem('geopulse_sold_items');
      setGigs(DEFAULT_GIGS);
      setAppliedGigs(DEFAULT_APPLIED_GIGS);
      setUserActivities(DEFAULT_ACTIVITIES);
      alert('All activities and gigs reset to default template state.');
    }
  };

  const menuItems = [
    { name: 'Create gig post', icon: Briefcase, color: 'text-blue-600' },
    { name: 'Sell item', icon: ShoppingBag, color: 'text-emerald-600' },
    { name: 'Referrals', icon: Users, color: 'text-purple-600' },
    { name: 'Seekers', icon: Search, color: 'text-amber-600' },
    { name: 'Alerts', icon: Bell, color: 'text-rose-600' },
    { name: 'Settings', icon: Settings, color: 'text-slate-700' },
    { name: 'Logout', icon: LogOut, color: 'text-slate-500' },
  ];

  const returnToMenu = () => {
    setActiveFeatureModal(null);
    setGigStep(1);
    setSellStep(1);
    setSellError('');
    setShowListedItemsView(false);
    setShowMenuDrawer(true);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-100 font-sans">
      {/* Map Container */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-10" />

      {/* Top Search Bar & Profile Bubble side by side */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-lg flex items-center gap-3">
        <div className="flex-1 relative">
          <form onSubmit={(e) => { e.preventDefault(); }} className="relative flex items-center shadow-xl">
            <Search className="absolute left-4 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search area, street, province, or place..."
              className="w-full bg-white border border-slate-200 rounded-2xl pl-11 pr-10 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all shadow-lg font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  if (searchMarkerRef.current && mapRef.current) {
                    mapRef.current.removeLayer(searchMarkerRef.current);
                    searchMarkerRef.current = null;
                  }
                }}
                className="absolute right-3 text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Search Suggestions Dropdown */}
          {searchResults.length > 0 && (
            <div className="mt-2 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto z-40">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border-b border-slate-100">
                Search Suggestions
              </div>
              {searchResults.map((res) => (
                <button
                  key={res.place_id}
                  type="button"
                  onClick={() => {
                    const lat = parseFloat(res.lat);
                    const lon = parseFloat(res.lon);
                    const newPos: [number, number] = [lat, lon];
                    setPosition(newPos);
                    setSearchQuery(res.display_name);
                    setSearchResults([]);
                    if (mapRef.current) {
                      mapRef.current.setView(newPos, 14, { animate: true });
                      if (searchMarkerRef.current) {
                        searchMarkerRef.current.setLatLng(newPos);
                      } else {
                        const searchIcon = L.divIcon({
                          className: 'search-result-pin',
                          html: `<div style="background-color: #ef4444; color: white; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 3px solid white; font-weight: bold;">📍</div>`,
                          iconSize: [36, 36],
                          iconAnchor: [18, 18]
                        });
                        searchMarkerRef.current = L.marker(newPos, { icon: searchIcon }).addTo(mapRef.current);
                      }
                      searchMarkerRef.current.bindPopup(`<b>${res.display_name}</b>`).openPopup();
                    }
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 flex flex-col gap-1 font-medium"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 truncate">
                      <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                      <span className="text-xs font-bold text-slate-800 truncate">{res.street || res.display_name.split(',')[0]}</span>
                    </div>
                    {res.province && (
                      <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md shrink-0">
                        {res.province}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pl-6 text-[10px] text-slate-500">
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"><span className="font-semibold text-slate-400">Street:</span> {res.street || 'N/A'}</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"><span className="font-semibold text-slate-400">Area:</span> {res.area || 'N/A'}</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"><span className="font-semibold text-slate-400">Location:</span> {res.location || 'N/A'}</span>
                    <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded"><span className="font-semibold text-slate-400">Province:</span> {res.province || 'N/A'}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Profile Bubble at Top */}
        <button
          onClick={() => setShowProfileModal(true)}
          className="w-12 h-12 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xl transition-transform active:scale-95 border border-slate-200 shrink-0 relative"
          title="Profile & Activity History"
        >
          {isLoggedIn ? (
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              {(nameInput || 'U').charAt(0).toUpperCase()}
            </div>
          ) : (
            <User className="w-5 h-5 text-slate-700" />
          )}
          {isLoggedIn && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
          )}
        </button>
      </div>

      {/* Right Side Stacked Individual Bubbles (Menu, Zoom In, Zoom Out, Satellite, Location) */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3">
        {/* Menu Bubble */}
        <button
          onClick={() => {
            if (!isLoggedIn) {
              setShowProfileModal(true);
              return;
            }
            setShowMenuDrawer(true);
          }}
          className="w-11 h-11 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xl transition-transform active:scale-95 border border-slate-200"
          title="Menu"
        >
          <Menu className="w-5 h-5 text-slate-700" />
        </button>

        {/* Zoom In Bubble */}
        <button
          onClick={handleZoomIn}
          className="w-11 h-11 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xl transition-transform active:scale-95 border border-slate-200"
          title="Zoom In"
        >
          <Plus className="w-5 h-5 text-slate-700" />
        </button>

        {/* Zoom Out Bubble */}
        <button
          onClick={handleZoomOut}
          className="w-11 h-11 rounded-full bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center shadow-2xl transition-transform active:scale-95 border border-slate-200"
          title="Zoom Out"
        >
          <Minus className="w-5 h-5 text-slate-700" />
        </button>

        {/* Satellite Toggle Bubble */}
        <button
          onClick={() => setIsSatellite(!isSatellite)}
          className={`w-11 h-11 rounded-full flex items-center justify-center shadow-2xl transition-transform active:scale-95 border ${
            isSatellite 
              ? 'bg-blue-600 text-white border-blue-500 shadow-blue-500/20' 
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
          }`}
          title="Toggle Satellite View"
        >
          <Layers className="w-5 h-5" />
        </button>

        {/* My Location Bubble */}
        <button
          onClick={handleLocateMe}
          className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-2xl transition-transform active:scale-95 border-2 border-white"
          title="My Location"
        >
          <LocateFixed className="w-6 h-6 animate-pulse" />
        </button>
      </div>

      {/* Menu Phone-Style Grid Modal */}
      {showMenuDrawer && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-slate-900">App Menu</h3>
              <button 
                onClick={() => setShowMenuDrawer(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-2">
              {menuItems.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (item.name === 'Logout') {
                        handleLogout();
                      } else {
                        setShowMenuDrawer(false);
                        setActiveFeatureModal(item.name);
                        if (item.name === 'Create gig post') {
                          setGigStep(1);
                          const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                          setLocationSuggestions(countryPlaces.slice(0, 6));
                          setGigLocationName(countryPlaces[0].display_name);
                          setGigLat(parseFloat(countryPlaces[0].lat));
                          setGigLng(parseFloat(countryPlaces[0].lon));
                        } else if (item.name === 'Sell item') {
                          setSellStep(1);
                          setSellError('');
                          setShowListedItemsView(false);
                          const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                          if (!itemLocationName && countryPlaces[0]) {
                            setItemLocationName(countryPlaces[0].display_name);
                            setItemLat(parseFloat(countryPlaces[0].lat));
                            setItemLng(parseFloat(countryPlaces[0].lon));
                          }
                          setItemLocationSuggestions([]);
                        }
                      }
                    }}
                    className="flex flex-col items-center justify-center py-2 px-1 rounded-2xl hover:bg-slate-50 transition-all group"
                  >
                    <div className={`mb-2.5 ${item.color} group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-7 h-7" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-700 text-center leading-tight">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Screen-by-Screen Create Gig Post Wizard Modal */}
      {activeFeatureModal === 'Create gig post' && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={returnToMenu}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Menu
              </button>
              <button 
                onClick={() => setActiveFeatureModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Create Gig Post</h3>
              <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                Step {gigStep} of 4
              </span>
            </div>

            {/* Step 1: Category, Trade, Title & Description */}
            {gigStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Category</label>
                  <select
                    value={gigCategory}
                    onChange={(e) => setGigCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                  >
                    {CASUAL_GIG_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Choose Trade / Skill</label>
                  <input
                    type="text"
                    value={gigTrade}
                    onChange={(e) => setGigTrade(e.target.value)}
                    placeholder="e.g. Carpentry, Dog Walking, Landscaping"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gig Title</label>
                  <input
                    type="text"
                    value={gigTitle}
                    onChange={(e) => setGigTitle(e.target.value)}
                    placeholder="e.g. Backyard Tree Trimming"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Describe Gig</label>
                  <textarea
                    value={gigDescription}
                    onChange={(e) => setGigDescription(e.target.value)}
                    placeholder="Provide details about the task..."
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!gigTitle.trim() || !gigDescription.trim()) {
                      alert('Please fill in title and description.');
                      return;
                    }
                    setGigStep(2);
                  }}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 mt-4"
                >
                  Next: Experience Needed <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Step 2: Experience Needed */}
            {gigStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Experiences & Requirements Needed</label>
                  <textarea
                    value={gigExperience}
                    onChange={(e) => setGigExperience(e.target.value)}
                    placeholder="e.g. 1+ years experience, own tools required, friendly with dogs..."
                    rows={4}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    type="button"
                    onClick={() => setGigStep(1)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGigStep(3);
                      const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                      if (!gigLocationName && countryPlaces.length > 0) {
                        setGigLocationName(countryPlaces[0].display_name);
                        setGigLat(parseFloat(countryPlaces[0].lat));
                        setGigLng(parseFloat(countryPlaces[0].lon));
                      }
                      setLocationSuggestions(countryPlaces.slice(0, 6));
                    }}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    Next: Location <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Location with Suggestions */}
            {gigStep === 3 && (
              <div className="space-y-4 relative">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700">Gig Location</label>
                  <div className="flex items-center gap-1.5 text-[11px] text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded-md">
                    <Globe className="w-3 h-3" /> {COUNTRY_NAMES[userCountry] || userCountry}
                  </div>
                </div>

                <div className="relative">
                  <div className="relative">
                    <input
                      type="text"
                      value={gigLocationName}
                      onFocus={() => {
                        handleLocationInput(gigLocationName);
                      }}
                      onChange={(e) => handleLocationInput(e.target.value)}
                      placeholder="Type street, area, location, or province..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      autoComplete="off"
                    />
                    {gigLocationName && (
                      <button
                        type="button"
                        onClick={() => {
                          setGigLocationName('');
                          const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                          setLocationSuggestions(countryPlaces.slice(0, 6));
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {locationSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl z-30 max-h-64 overflow-y-auto">
                      <div className="px-3.5 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                        <span>Matching Suggestions ({locationSuggestions.length})</span>
                        <span className="text-[10px] font-medium text-slate-400">Street • Area • Location • Province</span>
                      </div>
                      {locationSuggestions.map((s) => (
                        <button
                          key={`${s.place_id}-${s.lat}-${s.lon}`}
                          type="button"
                          onClick={() => {
                            setGigLocationName(s.display_name);
                            setGigLat(parseFloat(s.lat));
                            setGigLng(parseFloat(s.lon));
                            setLocationSuggestions([]);
                          }}
                          className="w-full text-left px-3.5 py-2.5 hover:bg-blue-50/70 border-b border-slate-100 last:border-0 transition-colors flex flex-col gap-1.5 group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 truncate">
                              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 group-hover:scale-110 transition-transform" />
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {s.street || s.display_name.split(',')[0]}
                              </span>
                            </div>
                            {s.province && (
                              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-md shrink-0">
                                {s.province}
                              </span>
                            )}
                          </div>

                          {/* Explicit Street, Area, Location and Province display */}
                          <div className="grid grid-cols-2 gap-1.5 pl-5 text-[10px]">
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                              <span className="font-bold text-slate-400 shrink-0">Street:</span>
                              <span className="font-medium text-slate-800 truncate">{s.street || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                              <span className="font-bold text-slate-400 shrink-0">Area:</span>
                              <span className="font-medium text-slate-800 truncate">{s.area || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                              <span className="font-bold text-slate-400 shrink-0">Location:</span>
                              <span className="font-medium text-slate-800 truncate">{s.location || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                              <span className="font-bold text-slate-400 shrink-0">Province:</span>
                              <span className="font-medium text-slate-800 truncate">{s.province || 'N/A'}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    type="button"
                    onClick={() => setGigStep(2)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setGigStep(4)}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                  >
                    Next: Time & Budget <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Time, Date & Budget */}
            {gigStep === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={gigDate}
                      onChange={(e) => setGigDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                    <input
                      type="text"
                      value={gigTime}
                      onChange={(e) => setGigTime(e.target.value)}
                      placeholder="e.g. 10:00 AM"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Budget ({COUNTRY_CURRENCY[userCountry]?.code || 'USD'})</label>
                  <input
                    type="text"
                    value={gigBudget}
                    onChange={(e) => setGigBudget(e.target.value)}
                    placeholder={`e.g. ${COUNTRY_CURRENCY[userCountry]?.symbol || '$'}75`}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900 mb-1">Review Summary:</div>
                  <div><strong>{gigTitle}</strong> ({gigCategory})</div>
                  <div>📍 {gigLocationName}</div>
                  <div>💰 {gigBudget} · 📅 {gigDate} at {gigTime}</div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    type="button"
                    onClick={() => setGigStep(3)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handlePublishGig}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Post Gig Live
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Screen-by-Screen Sell Item Wizard Modal */}
      {activeFeatureModal === 'Sell item' && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <button
                onClick={returnToMenu}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Menu
              </button>
              <div className="flex items-center gap-1.5">
                {soldItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowListedItemsView(!showListedItemsView)}
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-xl border transition-colors ${
                      showListedItemsView
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {showListedItemsView ? 'Back to Sell Wizard' : `Listed (${soldItems.length})`}
                  </button>
                )}
                <button 
                  onClick={() => {
                    setActiveFeatureModal(null);
                    setSellStep(1);
                    setShowListedItemsView(false);
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showListedItemsView ? (
              <div className="flex-1 overflow-y-auto pr-1 space-y-2.5">
                <div className="mb-2">
                  <h3 className="text-base font-bold text-slate-900">Recently Listed Items</h3>
                  <p className="text-xs text-slate-500">Tap any item to view its photos and fly to its location on the map.</p>
                </div>
                {soldItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveFeatureModal(null);
                      setShowListedItemsView(false);
                      if (typeof item.lat === 'number' && typeof item.lng === 'number' && mapRef.current) {
                        mapRef.current.flyTo([item.lat, item.lng], 16, { duration: 1.2 });
                      }
                      setSelectedItemImageIdx(0);
                      setSelectedItem(item);
                    }}
                    className="w-full text-left p-2.5 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100 flex items-center gap-3 text-xs transition-colors"
                  >
                    {item.images && item.images.length > 0 ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500 truncate">{item.category} · {item.images?.length || 0} photo{(item.images?.length || 0) === 1 ? '' : 's'}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">📍 {item.locationName}</div>
                    </div>
                    <span className="font-extrabold text-emerald-600 shrink-0 text-sm">{item.price}</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-3 shrink-0">
                  <h3 className="text-base font-bold text-slate-900">Sell Item</h3>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    Step {sellStep} of 4
                  </span>
                </div>

                {/* Progress Indicator */}
                <div className="grid grid-cols-4 gap-1.5 mb-4 shrink-0">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        step <= sellStep ? 'bg-emerald-600' : 'bg-slate-100'
                      }`}
                    />
                  ))}
                </div>

                {sellError && (
                  <div className="mb-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] font-medium text-rose-700 flex items-center gap-2 shrink-0">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{sellError}</span>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto pr-0.5">
                  {/* Step 1: Select Multiple Photos from Device */}
                  {sellStep === 1 && (
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-semibold text-slate-700">Step 1: Upload Item Photos</label>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {itemImages.length}/8 selected
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mb-3">
                          Select one or multiple photos directly from your device gallery or files.
                        </p>

                        <input
                          ref={itemFileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleItemImagesSelect}
                          className="hidden"
                        />

                        <button
                          type="button"
                          onClick={() => itemFileInputRef.current?.click()}
                          disabled={itemImages.length >= 8 || isUploadingImages}
                          className="w-full py-5 px-4 border-2 border-dashed border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-slate-700 transition-all disabled:opacity-50"
                        >
                          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <ImagePlus className="w-5 h-5" />
                          </div>
                          <span>
                            {isUploadingImages
                              ? 'Processing selected photos...'
                              : itemImages.length > 0
                              ? 'Add More Photos from Device'
                              : 'Select Photos from Device'}
                          </span>
                          <span className="text-[10px] font-normal text-slate-400">
                            Supports selecting multiple images at once (up to 8)
                          </span>
                        </button>

                        {itemImages.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mt-3">
                            {itemImages.map((src, idx) => (
                              <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                                <img
                                  src={src}
                                  alt={`Item preview ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                {idx === 0 && (
                                  <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                    Cover
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItemImage(idx)}
                                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
                                  title="Remove photo"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSellError('');
                          setSellStep(2);
                        }}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 mt-2"
                      >
                        Next: Item Details <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Step 2: Item Title, Category, Price & Description */}
                  {sellStep === 2 && (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Item Title</label>
                        <input
                          type="text"
                          value={itemTitle}
                          onChange={(e) => {
                            setItemTitle(e.target.value);
                            if (sellError) setSellError('');
                          }}
                          placeholder="e.g. Lawn Mower 1800W Electric"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Price ({COUNTRY_CURRENCY[userCountry]?.symbol || 'R'})
                          </label>
                          <input
                            type="text"
                            value={itemPrice}
                            onChange={(e) => {
                              setItemPrice(e.target.value);
                              if (sellError) setSellError('');
                            }}
                            placeholder={COUNTRY_CURRENCY[userCountry]?.defaultBudget || 'R450'}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-medium"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                          <select
                            value={itemCategory}
                            onChange={(e) => setItemCategory(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                          >
                            <option value="Tools & Hardware">Tools & Hardware</option>
                            <option value="Electronics & Tech">Electronics & Tech</option>
                            <option value="Home & Garden">Home & Garden</option>
                            <option value="Materials & Supplies">Materials & Supplies</option>
                            <option value="Vehicles & Parts">Vehicles & Parts</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                        <textarea
                          value={itemDesc}
                          onChange={(e) => setItemDesc(e.target.value)}
                          placeholder="Condition, working order, accessories included..."
                          rows={3}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 resize-none font-medium"
                        />
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSellError('');
                            setSellStep(1);
                          }}
                          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!itemTitle.trim() || !itemPrice.trim()) {
                              setSellError('Please enter both an item title and price to continue.');
                              return;
                            }
                            setSellError('');
                            const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                            if (!itemLocationName && countryPlaces.length > 0) {
                              setItemLocationName(countryPlaces[0].display_name);
                              setItemLat(parseFloat(countryPlaces[0].lat));
                              setItemLng(parseFloat(countryPlaces[0].lon));
                            }
                            setItemLocationSuggestions(countryPlaces.slice(0, 6));
                            setSellStep(3);
                          }}
                          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                        >
                          Next: Location <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Item Location with Suggestions (Street, Area, Location, Province) */}
                  {sellStep === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-slate-700">Item Location</label>
                        <button
                          type="button"
                          onClick={handleUseCurrentLocationForItem}
                          className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md transition-colors"
                        >
                          <LocateFixed className="w-3 h-3" /> Use My Location
                        </button>
                      </div>

                      <div>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-rose-500" />
                          <input
                            type="text"
                            value={itemLocationName}
                            onFocus={() => handleItemLocationInput(itemLocationName)}
                            onChange={(e) => handleItemLocationInput(e.target.value)}
                            placeholder="Type street, area, location, or province..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-8 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
                            autoComplete="off"
                          />
                          {itemLocationName && (
                            <button
                              type="button"
                              onClick={() => {
                                setItemLocationName('');
                                const countryPlaces = COUNTRY_PLACES[userCountry] || COUNTRY_PLACES['ZA'];
                                setItemLocationSuggestions(countryPlaces.slice(0, 6));
                              }}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {itemLocationSuggestions.length > 0 && (
                          <div className="mt-1.5 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xl max-h-56 overflow-y-auto">
                            <div className="px-3.5 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                              <span>Matching Suggestions ({itemLocationSuggestions.length})</span>
                              <span className="text-[10px] font-medium text-slate-400">Street • Area • Location • Province</span>
                            </div>
                            {itemLocationSuggestions.map((s) => (
                              <button
                                key={`item-loc-${s.place_id}-${s.lat}-${s.lon}`}
                                type="button"
                                onClick={() => {
                                  setItemLocationName(s.display_name);
                                  setItemLat(parseFloat(s.lat));
                                  setItemLng(parseFloat(s.lon));
                                  setItemLocationSuggestions([]);
                                }}
                                className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50/70 border-b border-slate-100 last:border-0 transition-colors flex flex-col gap-1.5 group"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 truncate">
                                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 group-hover:scale-110 transition-transform" />
                                    <span className="text-xs font-bold text-slate-900 truncate">
                                      {s.street || s.display_name.split(',')[0]}
                                    </span>
                                  </div>
                                  {s.province && (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md shrink-0">
                                      {s.province}
                                    </span>
                                  )}
                                </div>

                                <div className="grid grid-cols-2 gap-1.5 pl-5 text-[10px]">
                                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                                    <span className="font-bold text-slate-400 shrink-0">Street:</span>
                                    <span className="font-medium text-slate-800 truncate">{s.street || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                                    <span className="font-bold text-slate-400 shrink-0">Area:</span>
                                    <span className="font-medium text-slate-800 truncate">{s.area || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                                    <span className="font-bold text-slate-400 shrink-0">Location:</span>
                                    <span className="font-medium text-slate-800 truncate">{s.location || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded text-slate-600 truncate">
                                    <span className="font-bold text-slate-400 shrink-0">Province:</span>
                                    <span className="font-medium text-slate-800 truncate">{s.province || 'N/A'}</span>
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSellError('');
                            setSellStep(2);
                          }}
                          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!itemLocationName.trim()) {
                              setSellError('Please choose or enter an item pickup location.');
                              return;
                            }
                            setSellError('');
                            setItemLocationSuggestions([]);
                            setSellStep(4);
                          }}
                          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md flex items-center justify-center gap-2"
                        >
                          Next: Review <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Review & Publish Live */}
                  {sellStep === 4 && (
                    <div className="space-y-4">
                      {itemImages.length > 0 && (
                        <div>
                          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                            Photos ({itemImages.length})
                          </div>
                          <div className="flex gap-2 overflow-x-auto pb-1">
                            {itemImages.map((src, idx) => (
                              <img
                                key={idx}
                                src={src}
                                alt={`Preview ${idx + 1}`}
                                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-700">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">{itemTitle}</span>
                          <span className="font-extrabold text-sm text-emerald-600">
                            {itemPrice.trim().startsWith('R') || itemPrice.trim().startsWith('$') || itemPrice.trim().startsWith('£')
                              ? itemPrice.trim()
                              : `${COUNTRY_CURRENCY[userCountry]?.symbol || 'R'}${itemPrice.trim()}`}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-blue-600">{itemCategory}</div>
                        <p className="text-slate-600 leading-relaxed pt-1">
                          {itemDesc.trim() || 'Listed on GeoPulse community marketplace.'}
                        </p>
                        <div className="pt-2 border-t border-slate-200/70 text-[11px] text-slate-600">
                          📍 {itemLocationName}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <button
                          type="button"
                          onClick={() => setSellStep(3)}
                          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handlePublishItem}
                          className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Publish Item Live
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Other Feature Modals (Referrals, Seekers, Alerts, Settings) */}
      {activeFeatureModal && activeFeatureModal !== 'Create gig post' && activeFeatureModal !== 'Sell item' && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <button
                onClick={returnToMenu}
                className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Menu
              </button>
              <button 
                onClick={() => setActiveFeatureModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="mb-4 shrink-0">
              <h3 className="text-base font-bold text-slate-900 mb-0.5">{activeFeatureModal}</h3>
              <p className="text-xs text-slate-500">
                {activeFeatureModal === 'Seekers' && 'Browse active gig applicants and available local workers in South Africa.'}
                {activeFeatureModal === 'Alerts' && 'Live notification updates, gig applications, and system alerts.'}
                {activeFeatureModal === 'Referrals' && 'Invite friends to GeoPulse and earn casual gig bonuses.'}
                {activeFeatureModal === 'Settings' && 'Manage your account settings, region, and local storage.'}
              </p>
            </div>

            {/* Modal Body Content */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 mb-4">
              {activeFeatureModal === 'Seekers' && (
                <div className="space-y-4">
                  {/* Applicants on user's posted gigs */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Applicants on Your Gigs</h4>
                    {gigs.filter(g => (g.author === nameInput || g.author === emailInput || g.author === 'You') && g.applicants && g.applicants.length > 0).length > 0 ? (
                      <div className="space-y-2">
                        {gigs
                          .filter(g => (g.author === nameInput || g.author === emailInput || g.author === 'You') && g.applicants && g.applicants.length > 0)
                          .map(g => (
                            <div key={g.id} className="bg-blue-50/60 p-3 rounded-2xl border border-blue-100 text-xs">
                              <div className="flex items-center justify-between font-semibold text-blue-900 mb-1">
                                <span>{g.title}</span>
                                <span className="text-emerald-600 font-bold">{g.budget}</span>
                              </div>
                              <div className="text-slate-600 mb-2">
                                <span className="font-semibold text-slate-700">Applicants ({g.applicants.length}):</span> {g.applicants.join(', ')}
                              </div>
                              <button
                                onClick={() => {
                                  alert(`Message request sent to applicants for "${g.title}"!`);
                                }}
                                className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
                              >
                                Contact Applicants
                              </button>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="bg-slate-50 rounded-2xl p-3 text-xs text-slate-500 text-center border border-slate-100">
                        No applicants on your posted gigs yet. Your gigs are live on the map.
                      </div>
                    )}
                  </div>

                  {/* Available Local Seekers */}
                  <div>
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Local Verified Seekers (South Africa)</h4>
                    <div className="space-y-2.5">
                      {[
                        { name: 'Thabo Nkosi', trade: 'Landscaping & Gardening', rating: '4.9 ★', location: 'Sandton, Johannesburg', bio: 'Equipped with hedge trimmer and lawn tools.' },
                        { name: 'Kagiso Molefe', trade: 'Handyman & Assembly', rating: '4.8 ★', location: 'Rosebank, Johannesburg', bio: 'Carpentry and IKEA/office desk assembly pro.' },
                        { name: 'Lerato Khumalo', trade: 'Tech Support & Inverters', rating: '5.0 ★', location: 'Pretoria, Gauteng', bio: 'Wi-Fi, printer, and solar backup troubleshooting.' },
                        { name: 'David Sithole', trade: 'Cleaning & Housekeeping', rating: '4.7 ★', location: 'Cape Town, Western Cape', bio: 'Deep domestic and moving cleaning specialist.' }
                      ].map((seeker, i) => (
                        <div key={i} className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs flex items-center justify-between gap-3">
                          <div>
                            <div className="font-bold text-slate-900">{seeker.name} <span className="text-amber-500 font-semibold">{seeker.rating}</span></div>
                            <div className="text-blue-600 font-medium">{seeker.trade}</div>
                            <div className="text-slate-400 text-[11px]">{seeker.location}</div>
                          </div>
                          <button
                            onClick={() => alert(`Direct booking request sent to ${seeker.name}!`)}
                            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs shrink-0 shadow-sm"
                          >
                            Hire
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeFeatureModal === 'Alerts' && (
                <div className="space-y-2.5">
                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl text-xs flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-emerald-900">Session & Data Auto-Saved</div>
                      <div className="text-emerald-700 text-[11px] mt-0.5">Your user profile, created gig posts, and applications are safely stored in browser storage and will not be wiped.</div>
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-2xl text-xs flex items-start gap-2.5">
                    <Globe className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-blue-900">Territory Active: South Africa (ZAR R)</div>
                      <div className="text-blue-700 text-[11px] mt-0.5">High-precision suggestions active for street, area, city, and all 9 provinces.</div>
                    </div>
                  </div>
                  {appliedGigs.map((app) => (
                    <div key={app.id} className="bg-slate-50 border border-slate-100 p-3 rounded-2xl text-xs flex items-start gap-2.5">
                      <Briefcase className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">Application Active: {app.gigTitle}</div>
                        <div className="text-slate-500 text-[11px] mt-0.5">Budget {app.budget} · Status: <span className="text-emerald-600 font-semibold">{app.status}</span> ({app.appliedAt})</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}



              {activeFeatureModal === 'Referrals' && (
                <div className="space-y-3.5 text-xs">
                  <div className="bg-purple-50 border border-purple-100 p-4 rounded-2xl text-center">
                    <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <div className="font-bold text-sm text-purple-900 mb-1">Invite Friends & Earn R100</div>
                    <p className="text-xs text-purple-700">Give friends R50 off their first gig post, and receive R100 in GeoPulse credits when they complete any casual work in South Africa.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Personal Referral Link</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`https://geopulse.app/invite/${(nameInput || 'user').toLowerCase().replace(/\s+/g, '-')}-za`}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 select-all"
                      />
                      <button
                        onClick={() => {
                          setCopiedReferral(true);
                          setTimeout(() => setCopiedReferral(false), 2000);
                        }}
                        className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-xs flex items-center gap-1 shadow-md"
                      >
                        {copiedReferral ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedReferral ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex justify-around text-center">
                    <div>
                      <div className="font-bold text-slate-900 text-base">0</div>
                      <div className="text-[10px] text-slate-400">Invites Sent</div>
                    </div>
                    <div className="border-r border-slate-200"></div>
                    <div>
                      <div className="font-bold text-emerald-600 text-base">R0</div>
                      <div className="text-[10px] text-slate-400">Rewards Earned</div>
                    </div>
                  </div>
                </div>
              )}

              {activeFeatureModal === 'Settings' && (
                <div className="space-y-3.5 text-xs text-slate-700">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800">Country & Currency</span>
                      <select
                        value={userCountry}
                        onChange={(e) => {
                          const newC = e.target.value;
                          setUserCountry(newC);
                          setGigBudget(COUNTRY_CURRENCY[newC]?.defaultBudget || 'R500');
                        }}
                        className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                      >
                        <option value="ZA">South Africa (ZAR R)</option>
                        <option value="US">United States (USD $)</option>
                        <option value="GB">United Kingdom (GBP £)</option>
                        <option value="CA">Canada (CAD CA$)</option>
                        <option value="AU">Australia (AUD AU$)</option>
                      </select>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800">Map View Mode</span>
                      <button
                        onClick={() => setIsSatellite(!isSatellite)}
                        className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg font-semibold text-xs text-blue-600"
                      >
                        {isSatellite ? 'Satellite Imagery' : 'Street Map'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 text-xs">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span>Persistent Session: Your account and activities are automatically saved locally.</span>
                    </div>
                  </div>

                  <button
                    onClick={handleResetData}
                    className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Reset Gigs & Activities to Defaults
                  </button>
                </div>
              )}
            </div>

            {/* Modal Bottom Actions */}
            <div className="shrink-0 flex gap-2">
              <button
                onClick={returnToMenu}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Marketplace Item Detail Modal */}
      {selectedItem && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {selectedItem.category}
              </span>
              <button 
                onClick={() => setSelectedItem(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedItem.images && selectedItem.images.length > 0 && (
              <div className="mb-4">
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 mb-2">
                  <img
                    src={selectedItem.images[selectedItemImageIdx] || selectedItem.images[0]}
                    alt={selectedItem.title}
                    className="w-full h-full object-cover"
                  />
                  {selectedItem.images.length > 1 && (
                    <span className="absolute bottom-2 right-2 bg-black/65 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                      {selectedItemImageIdx + 1} / {selectedItem.images.length}
                    </span>
                  )}
                </div>
                {selectedItem.images.length > 1 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {selectedItem.images.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedItemImageIdx(idx)}
                        className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                          selectedItemImageIdx === idx ? 'border-emerald-600 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-base font-bold text-slate-900">{selectedItem.title}</h3>
              <span className="text-base font-extrabold text-emerald-600 shrink-0">{selectedItem.price}</span>
            </div>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">{selectedItem.description}</p>

            <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs text-slate-700 mb-5">
              <div>📍 {selectedItem.locationName}</div>
              <div>📅 Listed: {selectedItem.date}</div>
              <div>👤 Seller: {selectedItem.seller}</div>
            </div>

            <div className="space-y-2">
              {selectedItem.seller === (nameInput || emailInput || 'You') ? (
                <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Your Item is Live on Map!
                </div>
              ) : (
                <button
                  onClick={() => {
                    alert(`Inquiry sent to ${selectedItem.seller} for "${selectedItem.title}"!`);
                    setSelectedItem(null);
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md"
                >
                  Contact Seller
                </button>
              )}
              <button
                onClick={() => setSelectedItem(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                View on Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Gig Application Modal */}
      {selectedGig && isLoggedIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {selectedGig.category}
              </span>
              <button 
                onClick={() => setSelectedGig(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-1">{selectedGig.title}</h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">{selectedGig.description}</p>

            <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs text-slate-700 mb-5">
              <div><strong>Trade:</strong> {selectedGig.trade}</div>
              <div><strong>Experience Needed:</strong> {selectedGig.experience}</div>
              <div>📍 {selectedGig.locationName}</div>
              <div>📅 {selectedGig.date} at {selectedGig.time}</div>
              <div>💰 Budget: <strong className="text-emerald-600">{selectedGig.budget}</strong></div>
              <div>👤 Posted by: {selectedGig.author}</div>
            </div>

            {selectedGig.author === (nameInput || emailInput || 'You') ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Your Gig Post is Live on Map!
                </div>
                {selectedGig.applicants && selectedGig.applicants.length > 0 ? (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-2.5 text-xs text-blue-900">
                    <span className="font-bold">👥 Applicants ({selectedGig.applicants.length}):</span>{' '}
                    {selectedGig.applicants.join(', ')}
                  </div>
                ) : (
                  <div className="text-center text-[11px] text-slate-400">
                    Waiting for nearby applicants in South Africa...
                  </div>
                )}
                <button
                  onClick={() => setSelectedGig(null)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md"
                >
                  View Marker on Map
                </button>
              </div>
            ) : appliedGigs.some((app) => app.gigId === selectedGig.id) ? (
              <div className="space-y-2">
                <div className="flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> You Applied for this Gig!
                </div>
                <p className="text-center text-[11px] text-slate-500">
                  Application recorded. Status: <strong className="text-emerald-600">Under Review</strong>
                </p>
                <button
                  onClick={() => setSelectedGig(null)}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                >
                  Close
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  handleApplyGig(selectedGig);
                  setSelectedGig(null);
                }}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-lg shadow-blue-600/20 flex items-center justify-center gap-1.5"
              >
                <Briefcase className="w-4 h-4" /> Apply for Gig
              </button>
            )}
          </div>
        </div>
      )}

      {/* Profile / Signup / Sign-in Modal (Mandatory when clicked or not logged in) */}
      {(showProfileModal || !isLoggedIn) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
            {isLoggedIn && (
              <div className="flex items-center justify-between mb-3 shrink-0">
                <button 
                  onClick={() => {
                    setShowProfileModal(false);
                    setShowMenuDrawer(true);
                  }}
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> App Menu
                </button>
                <div className="text-xs font-bold text-slate-800">Profile & Activities</div>
                <button 
                  onClick={() => setShowProfileModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-full bg-slate-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {!isLoggedIn ? (
              <div>
                <div className="text-center mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-600/30">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Welcome to GeoPulse</h3>
                  <p className="text-xs text-slate-500 mt-1">Please register or sign in to access the map and gigs.</p>
                </div>

                {/* Google Sign In Button */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="w-full py-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold rounded-2xl transition-colors shadow-sm flex items-center justify-center gap-2 mb-4"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.19v3.15C3.17 21.31 7.23 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.19C.43 8.14 0 9.88 0 12s.43 3.86 1.19 5.39l4.08-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.17 2.69 1.19 6.61l4.08 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
                  </svg>
                  Continue with Google
                </button>

                <div className="relative flex py-1 items-center mb-4">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-slate-400 uppercase tracking-wider">or email</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                {/* Tabs */}
                <div className="flex p-1 bg-slate-100 rounded-2xl mb-5">
                  <button
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                      authMode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
                      authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Register
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="password"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-500 font-medium"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-lg shadow-blue-600/20 mt-2"
                  >
                    {authMode === 'register' ? 'Create Account & Continue' : 'Sign In to App'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Profile Header Card */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50/60 p-4 rounded-2xl border border-blue-100 mb-3 shrink-0">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold shadow-md shadow-blue-600/30">
                        {(nameInput || 'U').charAt(0).toUpperCase()}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{nameInput || 'GeoPulse Member'}</h4>
                      <p className="text-xs text-slate-500 truncate">{emailInput || 'user@geopulse.co.za'}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        <span className="text-[10px] font-bold bg-white text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md">
                          🇿🇦 {COUNTRY_NAMES[userCountry] || 'South Africa'}
                        </span>
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Persistent Session
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stat Counters */}
                <div className="grid grid-cols-3 gap-2 mb-3 shrink-0 text-center">
                  <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <div className="text-sm font-bold text-blue-600">
                      {gigs.filter(g => g.author === nameInput || g.author === emailInput || g.author === 'You').length}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">Posted Gigs</div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <div className="text-sm font-bold text-emerald-600">
                      {appliedGigs.length}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">Applied Gigs</div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <div className="text-sm font-bold text-purple-600">
                      {userActivities.length}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500">Activities</div>
                  </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-2xl mb-3 shrink-0">
                  <button
                    onClick={() => setProfileTab('activities')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      profileTab === 'activities' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" /> Activities
                  </button>
                  <button
                    onClick={() => setProfileTab('my_gigs')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      profileTab === 'my_gigs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" /> My Gigs
                  </button>
                  <button
                    onClick={() => setProfileTab('applications')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      profileTab === 'applications' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                  </button>
                  <button
                    onClick={() => setProfileTab('settings')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      profileTab === 'settings' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Settings className="w-3.5 h-3.5" /> Account
                  </button>
                </div>

                {/* Tab Content Panels */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-2 mb-3">
                  {profileTab === 'activities' && (
                    <div className="space-y-2">
                      {userActivities.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-400">
                          No activities recorded yet. Post a gig or apply for one to start tracking.
                        </div>
                      ) : (
                        userActivities.map((act) => {
                          const IconComp = 
                            act.type === 'post' ? Briefcase :
                            act.type === 'apply' ? CheckCircle2 :
                            act.type === 'item' ? ShoppingBag :
                            act.type === 'auth' ? ShieldCheck :
                            act.type === 'location' ? MapPin : Activity;
                          return (
                            <div key={act.id} className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 text-xs transition-colors">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <div className="flex items-center gap-2 font-bold text-slate-900">
                                  <div className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                                    <IconComp className="w-3.5 h-3.5 text-blue-600" />
                                  </div>
                                  <span className="truncate">{act.title}</span>
                                </div>
                                {act.tag && (
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${act.tagColor || 'bg-slate-200 text-slate-800'}`}>
                                    {act.tag}
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-600 text-[11px] leading-relaxed pl-8">{act.description}</p>
                              <div className="text-[10px] text-slate-400 pl-8 mt-1 font-medium">{act.timestamp}</div>
                            </div>
                          );
                        })
                      )}
                      <div className="p-2.5 text-center text-[10px] text-slate-400 font-medium bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                        ✓ All account activities are continuously saved to your browser and never reset.
                      </div>
                    </div>
                  )}

                  {profileTab === 'my_gigs' && (
                    <div className="space-y-2.5">
                      {gigs.filter(g => g.author === nameInput || g.author === emailInput || g.author === 'You').length === 0 ? (
                        <div className="p-6 text-center">
                          <p className="text-xs text-slate-500 mb-3">You haven't posted any gigs yet.</p>
                          <button
                            onClick={() => {
                              setShowProfileModal(false);
                              setActiveFeatureModal('Create gig post');
                            }}
                            className="px-4 py-2 bg-blue-600 text-white font-semibold text-xs rounded-xl shadow-md"
                          >
                            Create Your First Gig
                          </button>
                        </div>
                      ) : (
                        gigs
                          .filter(g => g.author === nameInput || g.author === emailInput || g.author === 'You')
                          .map((g) => (
                            <div key={g.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                              <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                                <span className="truncate">{g.title}</span>
                                <span className="text-emerald-600 shrink-0 font-bold ml-2">{g.budget}</span>
                              </div>
                              <div className="text-slate-500 text-[11px] mb-2 truncate">📍 {g.locationName}</div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-blue-600 font-semibold">👥 {g.applicants ? g.applicants.length : 0} Applicant(s)</span>
                                <button
                                  onClick={() => {
                                    setShowProfileModal(false);
                                    setPosition([g.lat, g.lng]);
                                    if (mapRef.current) {
                                      mapRef.current.flyTo([g.lat, g.lng], 16, { duration: 1.2 });
                                    }
                                    setSelectedGig(g);
                                  }}
                                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-semibold"
                                >
                                  Fly to Gig
                                </button>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}

                  {profileTab === 'applications' && (
                    <div className="space-y-2.5">
                      {appliedGigs.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          You haven't applied to any gigs yet. Browse the map to find gigs in your area.
                        </div>
                      ) : (
                        appliedGigs.map((app) => (
                          <div key={app.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                            <div className="flex items-center justify-between font-bold text-slate-900 mb-1">
                              <span className="truncate">{app.gigTitle}</span>
                              <span className="text-emerald-600 font-bold ml-2">{app.budget}</span>
                            </div>
                            <div className="text-slate-500 text-[11px] mb-2 truncate">📍 {app.locationName}</div>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                                ✓ {app.status}
                              </span>
                              <span className="text-slate-400">{app.appliedAt}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {profileTab === 'settings' && (
                    <div className="space-y-3 text-xs text-slate-700">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => {
                            setNameInput(e.target.value);
                            localStorage.setItem('geopulse_user_name', e.target.value);
                          }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => {
                            setEmailInput(e.target.value);
                            localStorage.setItem('geopulse_user_email', e.target.value);
                          }}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <span className="font-semibold text-slate-700">Country & Currency:</span>
                        <select
                          value={userCountry}
                          onChange={(e) => {
                            const newC = e.target.value;
                            setUserCountry(newC);
                            setGigBudget(COUNTRY_CURRENCY[newC]?.defaultBudget || 'R500');
                          }}
                          className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500"
                        >
                          <option value="ZA">South Africa (ZAR R)</option>
                          <option value="US">United States (USD $)</option>
                          <option value="GB">United Kingdom (GBP £)</option>
                          <option value="CA">Canada (CAD CA$)</option>
                          <option value="AU">Australia (AUD AU$)</option>
                        </select>
                      </div>

                      <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-emerald-800 text-[11px] leading-relaxed">
                        <strong>Storage Status:</strong> Browser local storage active. Your account credentials, published gigs, and activity history are permanently remembered and will never reset on reload.
                      </div>

                      <div className="pt-1 flex gap-2">
                        <button
                          onClick={handleResetData}
                          className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
                        >
                          Reset Activities
                        </button>
                        <button
                          onClick={handleLogout}
                          className="flex-1 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold rounded-xl transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
