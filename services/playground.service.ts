import { supabase } from '../lib/supabase';

export type PlaygroundMarker = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  avgRating: number;
  photoUrl?: string;
};

export type PlaygroundDetail = PlaygroundMarker & {
  address: string;
  amenities: string[];
  photos: string[];
  ratingsCount: number;
};

export async function getNearby(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<PlaygroundMarker[]> {
  const radiusMeters = radiusKm * 1000;

  const { data, error } = await supabase.rpc('get_nearby_playgrounds', {
    lat,
    lng,
    radius_meters: radiusMeters,
  });

  if (error) {
    console.error('Error fetching nearby playgrounds:', error);
    throw new Error('DB_UNAVAILABLE');
  }

  return (data as any[] || []).map((row) => ({
    id: row.id,
    latitude: row.latitude,
    longitude: row.longitude,
    name: row.name,
    avgRating: row.avg_rating,
    photoUrl: row.photo_url || undefined,
  }));
}

export async function getById(id: string): Promise<PlaygroundDetail> {
  const { data: p, error: pError } = await supabase
    .from('playgrounds')
    .select(`
      id,
      name,
      address,
      latitude,
      longitude,
      amenities,
      avg_rating,
      ratings (id),
      photos (url)
    `)
    .eq('id', id)
    .single();

  if (pError || !p) {
    console.error('Error fetching playground by id:', pError);
    throw new Error('NOT_FOUND');
  }

  const rawAmenities = p.amenities;
  let amenities: string[] = [];
  if (Array.isArray(rawAmenities)) {
    amenities = rawAmenities as string[];
  } else if (rawAmenities && typeof rawAmenities === 'object') {
    amenities = Object.keys(rawAmenities as Record<string, unknown>).filter(
      (k) => (rawAmenities as Record<string, unknown>)[k] === true
    );
  }

  return {
    id: p.id,
    latitude: p.latitude,
    longitude: p.longitude,
    name: p.name,
    address: p.address,
    avgRating: p.avg_rating || 0,
    amenities,
    photos: (p.photos as any[] || []).map((ph) => ph.url),
    ratingsCount: (p.ratings as any[] || []).length,
  };
}
