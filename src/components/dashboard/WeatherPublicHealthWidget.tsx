import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CloudRain, Sun, Thermometer, Droplets, ShieldAlert, MapPin, ChevronRight, Megaphone } from 'lucide-react';

interface CityWeather {
  city: string;
  state: string;
  tempC: number;
  humidity: number;
  condition: string;
  rainRisk: 'High' | 'Moderate' | 'Low';
  advice: string;
}

const nigerianCities: CityWeather[] = [
  {
    city: 'Lagos',
    state: 'Lagos State',
    tempC: 28,
    humidity: 84,
    condition: 'Heavy Rain & Humidity',
    rainRisk: 'High',
    advice: 'High humidity & rain! Drink 3.5L warm water today and wear warm socks to prevent cold vaso-occlusion.',
  },
  {
    city: 'Abuja',
    state: 'FCT',
    tempC: 31,
    humidity: 62,
    condition: 'Partly Cloudy & Dry Warm',
    rainRisk: 'Low',
    advice: 'Dry heat in FCT increases insensible water loss. Sip 250ml water every 45 mins.',
  },
  {
    city: 'Ibadan',
    state: 'Oyo State',
    tempC: 27,
    humidity: 80,
    condition: 'Overcast & Cool Drizzle',
    rainRisk: 'High',
    advice: 'Drizzle drops body temperature fast. Keep sweater ready and avoid cold shower.',
  },
  {
    city: 'Kano',
    state: 'Kano State',
    tempC: 35,
    humidity: 45,
    condition: 'Sunny Dry Dust',
    rainRisk: 'Low',
    advice: 'High temperatures! Stay indoors in shade and consume ORS or coconut water to stay hydrated.',
  },
  {
    city: 'Port Harcourt',
    state: 'Rivers State',
    tempC: 29,
    humidity: 88,
    condition: 'Coastal Rain Shower',
    rainRisk: 'High',
    advice: 'Heavy coastal rain shower expected. Keep feet warm and dry to avoid joint pain.',
  },
];

export const WeatherPublicHealthWidget: React.FC = () => {
  const { publicHealthAnnouncements } = useApp();
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(0);
  const cityWeather = nigerianCities[selectedCityIdx];

  return (
    <div id="widget-weather-public-health" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      {/* Header & City Switcher */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400">
              <CloudRain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Nigerian Weather Risk</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Crisis Triggers & Hydration Advice</p>
            </div>
          </div>

          {/* City Dropdown Selector */}
          <div className="relative">
            <select
              value={selectedCityIdx}
              onChange={(e) => setSelectedCityIdx(parseInt(e.target.value))}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 border-none outline-none cursor-pointer"
            >
              {nigerianCities.map((c, idx) => (
                <option key={idx} value={idx}>
                  🇳🇬 {c.city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Weather Metrics */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sm shadow-sky-500/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 opacity-80" />
              <span className="text-sm font-bold">{cityWeather.city}, {cityWeather.state}</span>
            </div>
            <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
              Rain Crisis Risk: {cityWeather.rainRisk}
            </span>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-extrabold">{cityWeather.tempC}°C</span>
              <div className="leading-tight text-xs opacity-90">
                <span className="font-semibold block">{cityWeather.condition}</span>
                <span className="text-[10px] flex items-center gap-1 opacity-80">
                  <Droplets className="w-3 h-3" /> Humidity: {cityWeather.humidity}%
                </span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-white/20 text-xs opacity-95">
            <strong className="font-bold">Advice:</strong> {cityWeather.advice}
          </div>
        </div>
      </div>

      {/* Nigerian Public Health Announcements Section */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 mb-2">
          <Megaphone className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            NCDC & Public Health Alerts 🇳🇬
          </h4>
        </div>

        <div className="space-y-2">
          {publicHealthAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-slate-800 dark:text-slate-200"
            >
              <div className="flex items-center justify-between font-bold text-amber-900 dark:text-amber-300 mb-0.5">
                <span>{announcement.title}</span>
                <span className="text-[10px] text-amber-700 dark:text-amber-400">{announcement.issuedAt}</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">{announcement.message}</p>
              {announcement.hydrationAdvice && (
                <p className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 mt-1">
                  💡 {announcement.hydrationAdvice}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
