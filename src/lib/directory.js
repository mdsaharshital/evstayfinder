import citiesData from "../../data/cities.json";
import hotelsData from "../../data/hotels.json";
import guidesData from "../../data/guides.json";

export const allCities = citiesData;
export const allHotels = hotelsData;
export const allGuides = guidesData;

export function getCityBySlug(slug) {
  return allCities.find((c) => c.slug === slug) || null;
}

export function getGuideBySlug(slug) {
  return allGuides.find((g) => g.slug === slug) || null;
}

export function isTeslaHotel(hotel) {
  const connectors = Array.isArray(hotel.connectors) ? hotel.connectors : [];
  const hasTeslaConnector = connectors.some((c) =>
    /tesla|nacs/i.test(String(c))
  );
  const hasTeslaNetwork =
    typeof hotel.evNetwork === "string" && /tesla/i.test(hotel.evNetwork);
  return hasTeslaConnector || hasTeslaNetwork;
}

export function getHotelsForCity(citySlug, prefix = "") {
  const cityHotels = allHotels.filter((h) => h.citySlug === citySlug);
  if (!prefix) return cityHotels;

  if (/tesla/i.test(prefix)) {
    return cityHotels.filter(isTeslaHotel);
  }
  if (/pet friendly/i.test(prefix)) {
    return cityHotels.filter((h) => h.petFriendly === true);
  }
  return cityHotels;
}
