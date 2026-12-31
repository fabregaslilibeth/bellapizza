'use client';

import { useState } from 'react';
import { MdMyLocation } from 'react-icons/md';
import stores from '@/data/stores.json';
import { useOrderPreference } from '@/context/OrderPreferenceContext';
import ui from '@/components/profile/profile.module.css';
import s from '@/components/shell/shell.module.css';

// Haversine formula to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

const RADIUS_KM = 8;

export default function StoreFinder() {
  const { setNearestStores, setIsNearestStoresVisible } = useOrderPreference();
  const [searching, setSearching] = useState(false);
  const [problem, setProblem] = useState('');

  const stop = (message: string) => {
    setProblem(message);
    setSearching(false);
  };

  const findStores = () => {
    if (!('geolocation' in navigator)) {
      return stop('This browser can’t share your location. Search for your town instead.');
    }
    setProblem('');
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nearby = stores
          .filter((store) => store.latitude && store.longitude)
          .map((store) => ({
            name: store.name || store.store || 'Unknown Store',
            hours: store.hours,
            phone: store.phone || (store.numbers ? store.numbers[0] : 'N/A'),
            services: store.services,
            latitude: store.latitude!,
            longitude: store.longitude!,
            distance: calculateDistance(coords.latitude, coords.longitude, store.latitude!, store.longitude!),
          }))
          .filter((store) => store.distance <= RADIUS_KM)
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 5);
        if (!nearby.length) {
          return stop(`There’s no store within ${RADIUS_KM} km of you. Search for a town instead.`);
        }
        setNearestStores(nearby);
        setIsNearestStoresVisible(true);
        setSearching(false);
      },
      () => stop('We couldn’t get your location. Allow it in your browser, or search for your town.'),
      { timeout: 10000 },
    );
  };

  return (
    <div className={s.nearby}>
      <button type="button" className={`${ui.outline} ${s.big}`} onClick={findStores} disabled={searching}>
        <MdMyLocation aria-hidden />
        {searching ? 'Looking for stores' : 'Find stores near me'}
      </button>
      {problem && (
        <p className={s.warn} role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
