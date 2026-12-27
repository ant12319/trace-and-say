import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LearningItem } from '../types/learning';

interface ItemPickerProps {
  items: LearningItem[];
  selectedId: string;
  completedIds: Record<string, boolean>;
  onSelect: (item: LearningItem) => void;
}

export const ItemPicker: React.FC<ItemPickerProps> = ({
  items,
  selectedId,
  completedIds,
  onSelect,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {items.map((item) => {
        const isSelected = item.id === selectedId;
        const isDone = Boolean(completedIds[item.id]);

        return (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.8}
            onPress={() => onSelect(item)}
            style={[
              styles.chip,
              isSelected && {
                backgroundColor: item.accentColor,
                borderColor: item.accentColor,
                transform: [{ scale: 1.06 }],
              },
            ]}
          >
            <Text
              style={[
                styles.symbol,
                isSelected && styles.symbolSelected,
              ]}
            >
              {item.symbol}
            </Text>
            {isDone && (
              <View style={styles.starBadge}>
                <Text style={styles.starText}>★</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 10,
    alignItems: 'center',
  },
  chip: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  symbol: {
    fontSize: 24,
    fontWeight: '800',
    color: '#334155',
  },
  symbolSelected: {
    color: '#FFFFFF',
  },
  starBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  starText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
});
