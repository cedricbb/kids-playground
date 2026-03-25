import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, Region, PROVIDER_GOOGLE } from 'react-native-maps';
import ClusteredMapView from 'react-native-map-clustering';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import type { PlaygroundMarker } from '../../services/playground.service';
import { getNearby } from '../../services/playground.service';
import BottomSheetPreview from '../../components/BottomSheetPreview';

type LatLng = { latitude: number; longitude: number };

const FALLBACK_LOCATION: LatLng = {
  latitude: 48.8566,
  longitude: 2.3522,
};

const FALLBACK_REGION: Region = {
  latitude: 48.8566,
  longitude: 2.3522,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const MIN_RADIUS_KM = 0.5;
const MAX_RADIUS_KM = 25;

function computeDistance(
  userLat: number,
  userLng: number,
  playLat: number,
  playLng: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(playLat - userLat);
  const dLng = toRad(playLng - userLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(userLat)) *
      Math.cos(toRad(playLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function computeRadiusKm(latitudeDelta: number): number {
  const raw = (latitudeDelta / 2) * 111;
  return Math.min(Math.max(raw, MIN_RADIUS_KM), MAX_RADIUS_KM);
}

export default function MapScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [markers, setMarkers] = useState<PlaygroundMarker[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<PlaygroundMarker | null>(null);
  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [locationGranted, setLocationGranted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locationBannerVisible, setLocationBannerVisible] = useState(false);

  const fetchMarkers = useCallback(async (region: Region) => {
    const radiusKm = computeRadiusKm(region.latitudeDelta);
    setLoading(true);
    try {
      const results = await getNearby(region.latitude, region.longitude, radiusKm);
      setMarkers(results);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur inconnue';
      if (message === 'DB_UNAVAILABLE') {
        Alert.alert('Connexion indisponible', 'Impossible de charger les aires de jeux.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const onRegionChangeComplete = useCallback(
    (region: Region) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void fetchMarkers(region);
      }, 500);
    },
    [fetchMarkers]
  );

  const recenterMap = useCallback(() => {
    if (!userLocation) {
      Alert.alert('Position non disponible', 'Activez la localisation pour vous recentrer.');
      return;
    }
    mapRef.current?.animateToRegion(
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      300
    );
  }, [userLocation]);

  useEffect(() => {
    let cancelled = false;

    async function requestLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status === 'granted') {
        setLocationGranted(true);
        try {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          if (cancelled) return;
          const coords: LatLng = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setUserLocation(coords);
          mapRef.current?.animateToRegion(
            { ...coords, latitudeDelta: 0.05, longitudeDelta: 0.05 },
            300
          );
          void fetchMarkers({ ...coords, latitudeDelta: 0.05, longitudeDelta: 0.05 });
        } catch {
          setUserLocation(FALLBACK_LOCATION);
          void fetchMarkers({ ...FALLBACK_REGION });
        }
      } else {
        setLocationBannerVisible(true);
        void fetchMarkers({ ...FALLBACK_REGION });
      }
    }

    void requestLocation();
    return () => {
      cancelled = true;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchMarkers]);

  return (
    <View style={styles.container}>
      <ClusteredMapView
        ref={mapRef as React.RefObject<MapView>}
        style={StyleSheet.absoluteFill}
        initialRegion={FALLBACK_REGION}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        showsUserLocation={locationGranted}
        showsMyLocationButton={false}
        clusteringEnabled
        minPoints={3}
        radius={60}
        maxZoom={12}
        onRegionChangeComplete={onRegionChangeComplete}
      >
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
            onPress={() => setSelectedMarker(marker)}
          >
            <View style={styles.markerContainer}>
              <Text style={styles.markerEmoji}>🛝</Text>
            </View>
          </Marker>
        ))}
      </ClusteredMapView>

      {locationBannerVisible && (
        <View style={styles.locationBanner}>
          <Text style={styles.locationBannerText}>
            Activez la localisation pour voir les aires près de vous
          </Text>
        </View>
      )}

      {loading && (
        <View style={styles.loadingBadge}>
          <Text style={styles.loadingText}>Chargement…</Text>
        </View>
      )}

      <TouchableOpacity style={styles.fab} onPress={recenterMap} activeOpacity={0.8}>
        <Text style={styles.fabIcon}>📍</Text>
      </TouchableOpacity>

      {selectedMarker && (
        <BottomSheetPreview
          playground={selectedMarker}
          distance={computeDistance(
            userLocation?.latitude ?? FALLBACK_LOCATION.latitude,
            userLocation?.longitude ?? FALLBACK_LOCATION.longitude,
            selectedMarker.latitude,
            selectedMarker.longitude
          )}
          onClose={() => setSelectedMarker(null)}
          onDetail={(id) => {
            setSelectedMarker(null);
            router.push(`/(app)/playground/${id}` as never);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerEmoji: {
    fontSize: 28,
  },
  locationBanner: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,193,7,0.92)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  locationBannerText: {
    fontSize: 13,
    color: '#5a4000',
    textAlign: 'center',
  },
  loadingBadge: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  loadingText: {
    color: '#fff',
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  fabIcon: {
    fontSize: 24,
  },
});
