// Haversine formula - hitung jarak antara 2 titik koordinat (dalam km)
export function calculateDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371; // Radius bumi dalam km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Reverse geocoding pakai Nominatim (OpenStreetMap) - gratis
export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      { headers: { 'Accept-Language': 'id' } }
    );
    const data = await res.json();
    return data.display_name || `${lat}, ${lon}`;
  } catch {
    return `${lat}, ${lon}`;
  }
}

// Lokasi base warung (UPN Veteran Jawa Timur area)
// Kampus UPN Jl. Raya Rungkut Madya, Gunung Anyar, Surabaya
export const BASE_LOCATION = {
  lat: -7.3336,
  lon: 112.7886,
  name: 'UPN Veteran Jawa Timur',
};

// Tentukan ongkir berdasarkan jarak
export function getOngkirByDistance(jarak: number, ongkirList: Array<{ jarak_min: number; jarak_max: number; biaya: number; nama: string }>): { nama: string; biaya: number } | null {
  for (const ongkir of ongkirList) {
    if (jarak >= ongkir.jarak_min && jarak < ongkir.jarak_max) {
      return { nama: ongkir.nama, biaya: ongkir.biaya };
    }
  }
  // Kalau lebih jarak max terakhir, pakai yang paling mahal
  if (ongkirList.length > 0) {
    const last = ongkirList[ongkirList.length - 1];
    return { nama: last.nama, biaya: last.biaya };
  }
  return null;
}
