import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PlaygroundMarker } from '../services/playground.service';

type BottomSheetPreviewProps = {
  playground: PlaygroundMarker;
  distance: number;
  onClose: () => void;
  onDetail: (id: string) => void;
};

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export default function BottomSheetPreview({
  playground,
  distance,
  onClose,
  onDetail,
}: BottomSheetPreviewProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 12 }]}>
      <TouchableOpacity style={styles.closeButton} onPress={onClose} hitSlop={8}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <Text style={styles.name} numberOfLines={2}>
        {playground.name}
      </Text>

      <View style={styles.row}>
        <Text style={styles.rating}>⭐ {playground.avgRating.toFixed(1)} / 5</Text>
        <Text style={styles.distance}>{formatDistance(distance)}</Text>
      </View>

      <TouchableOpacity
        style={styles.detailButton}
        onPress={() => onDetail(playground.id)}
        activeOpacity={0.8}
      >
        <Text style={styles.detailButtonText}>Voir détail</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 16,
    padding: 4,
  },
  closeText: {
    fontSize: 16,
    color: '#888',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    marginRight: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  rating: {
    fontSize: 14,
    color: '#555',
  },
  distance: {
    fontSize: 14,
    color: '#555',
  },
  detailButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  detailButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
