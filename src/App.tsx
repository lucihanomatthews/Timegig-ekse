/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { LocateFixed } from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function App() {
  const [position, setPosition] = useState<[number, number]>([40.7128, -74.0060]); // Default fallback (NYC)
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [hasLocation, setHasLocation] = useState<boolean>(false);

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: position,
      zoom: 14,
      zoomControl: false
    });

    // Add zoom control to top-right
    L.control.zoom({ position: 'topright' }).addTo(map);

    // OpenStreetMap tile layer (0 API cost, zero subscription)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    mapRef.current = map;

    // Automatically request user location on load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          const newPos: [number, number] = [latitude, longitude];
          setPosition(newPos);
          setAccuracy(accuracy);
          setHasLocation(true);
          map.setView(newPos, 16);
        },
        (err) => {
          console.warn('Geolocation error or permission denied:', err.message);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update user marker and accuracy circle when position changes
  useEffect(() => {
    if (!mapRef.current) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(position);
    } else {
      const userIcon = L.divIcon({
        className: 'user-location-pin',
        html: `<div style="position: relative; width: 28px; height: 28px;">
          <div style="position: absolute; inset: -4px; background-color: #3b82f6; border-radius: 50%; opacity: 0.25; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 28px; height: 28px; background-color: #2563eb; border: 3px solid white; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.3);"></div>
        </div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      userMarkerRef.current = L.marker(position, { icon: userIcon }).addTo(mapRef.current);
      userMarkerRef.current.bindPopup("<b>Your Location</b>");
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
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const newPos: [number, number] = [latitude, longitude];
        setPosition(newPos);
        setAccuracy(accuracy);
        setHasLocation(true);
        if (mapRef.current) {
          mapRef.current.setView(newPos, 16, { animate: true });
        }
      },
      (err) => {
        alert(`Unable to retrieve your location: ${err.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900 font-sans">
      {/* Full-screen OpenStreetMap container */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-10" />

      {/* Minimalist Floating Locate Me Button */}
      <div className="absolute bottom-6 right-6 z-20">
        <button
          onClick={handleLocateMe}
          className="flex items-center gap-2 px-4 py-3 bg-white hover:bg-slate-50 text-slate-900 font-medium text-sm rounded-2xl shadow-2xl border border-slate-200 transition-all active:scale-95"
          title="Center on my location"
        >
          <LocateFixed className="w-5 h-5 text-blue-600 animate-pulse" />
          <span>My Location</span>
        </button>
      </div>
    </div>
  );
}
