-- Function to search playgrounds by radius using earthdistance
CREATE OR REPLACE FUNCTION public.get_nearby_playgrounds(
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  radius_meters DOUBLE PRECISION
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  avg_rating REAL,
  photo_url TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.latitude,
    p.longitude,
    p.avg_rating,
    (SELECT ph.url FROM public.photos ph WHERE ph.playground_id = p.id ORDER BY ph.created_at ASC LIMIT 1)
  FROM public.playgrounds p
  WHERE earth_box(ll_to_earth(lat, lng), radius_meters) @> ll_to_earth(p.latitude, p.longitude)
    AND earth_distance(ll_to_earth(lat, lng), ll_to_earth(p.latitude, p.longitude)) <= radius_meters
  ORDER BY earth_distance(ll_to_earth(lat, lng), ll_to_earth(p.latitude, p.longitude)) ASC;
END;
$$;
