import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ItemPicker } from './src/components/ItemPicker';
import { TracingCanvas } from './src/components/TracingCanvas';
import { CRAYON_COLORS, ITEMS_BY_CATEGORY } from './src/data/items';
import { Category, LanguageMode, LearningItem } from './src/types/learning';
import { speakCelebration, speakItem, speakText } from './src/utils/speech';

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'uppercase', label: 'ABC' },
  { key: 'lowercase', label: 'abc' },
  { key: 'shapes', label: 'Shapes' },
];

const LANGUAGES: { key: LanguageMode; label: string }[] = [
  { key: 'both', label: 'EN + ES' },
  { key: 'en', label: 'English' },
  { key: 'es', label: 'Español' },
];

function TraceAndLearnScreen() {
  const { width, height } = useWindowDimensions();

  const [category, setCategory] = useState<Category>('uppercase');
  const [itemIndex, setItemIndex] = useState(0);
  const [languageMode, setLanguageMode] = useState<LanguageMode>('both');
  const [selectedColor, setSelectedColor] = useState<string>(
    CRAYON_COLORS[0].value
  );
  const [clearTrigger, setClearTrigger] = useState(0);
  const [hintTrigger, setHintTrigger] = useState(0);
  const [progressRatio, setProgressRatio] = useState(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});

  const items = ITEMS_BY_CATEGORY[category];
  const currentItem: LearningItem = items[itemIndex] ?? items[0];

  // Size canvas comfortably for both phones and tablets
  const canvasSize = Math.max(
    220,
    Math.min(width - 40, height * 0.43, 380)
  );

  // Automatically announce the letter or shape whenever it changes
  useEffect(() => {
    speakItem(currentItem, languageMode);
  }, [currentItem.id]);

  const handleCategoryChange = (nextCategory: Category) => {
    setCategory(nextCategory);
    setItemIndex(0);
    setClearTrigger((c) => c + 1);
  };

  const handleSelectItem = (item: LearningItem) => {
    const idx = items.findIndex((i) => i.id === item.id);
    if (idx >= 0) {
      setItemIndex(idx);
      setClearTrigger((c) => c + 1);
    }
  };

  const handlePrev = () => {
    setItemIndex((prev) => (prev - 1 + items.length) % items.length);
    setClearTrigger((c) => c + 1);
  };

  const handleNext = () => {
    setItemIndex((prev) => (prev + 1) % items.length);
    setClearTrigger((c) => c + 1);
  };

  const handleComplete = useCallback(() => {
    setCompletedIds((prev) => ({ ...prev, [currentItem.id]: true }));
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => {});
    }
    speakCelebration(currentItem, languageMode);
  }, [currentItem, languageMode]);

  const totalCompleted = Object.keys(completedIds).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        {/* Top Bar: App Title + Star Score + Language Mode */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.title}>Trace & Learn</Text>
            <Text style={styles.subtitle}>★ {totalCompleted} Stars</Text>
          </View>

          <View style={styles.langToggle}>
            {LANGUAGES.map((lang) => {
              const active = languageMode === lang.key;
              return (
                <TouchableOpacity
                  key={lang.key}
                  onPress={() => setLanguageMode(lang.key)}
                  style={[styles.langBtn, active && styles.langBtnActive]}
                >
                  <Text
                    style={[
                      styles.langBtnText,
                      active && styles.langBtnTextActive,
                    ]}
                  >
                    {lang.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Category Tabs: Capital ABC | Lowercase abc | Shapes */}
        <View style={styles.categoryRow}>
          {CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                onPress={() => handleCategoryChange(cat.key)}
                style={[styles.catTab, active && styles.catTabActive]}
              >
                <Text
                  style={[
                    styles.catTabText,
                    active && styles.catTabTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Bilingual Pronunciation Cards (Tap either to hear!) */}
        <View style={styles.bilingualRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => speakText(currentItem.speakEn, 'en')}
            style={[styles.wordCard, styles.wordCardEn]}
          >
            <Text style={styles.wordLangTag}>ENGLISH 🔊</Text>
            <Text style={styles.wordText} numberOfLines={1}>
              {currentItem.nameEn}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => speakText(currentItem.speakEs, 'es')}
            style={[styles.wordCard, styles.wordCardEs]}
          >
            <Text style={styles.wordLangTag}>ESPAÑOL 🔊</Text>
            <Text style={styles.wordText} numberOfLines={1}>
              {currentItem.nameEs}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(100, Math.round(progressRatio * 100))}%`,
                backgroundColor:
                  progressRatio >= 0.78 ? '#10B981' : currentItem.accentColor,
              },
            ]}
          />
        </View>

        {/* Tracing Canvas */}
        <View style={styles.canvasWrapper}>
          <TracingCanvas
            item={currentItem}
            size={canvasSize}
            selectedColor={selectedColor}
            clearTrigger={clearTrigger}
            hintTrigger={hintTrigger}
            onProgressChange={setProgressRatio}
            onComplete={handleComplete}
          />
        </View>

        {/* Crayon Color Palette */}
        <View style={styles.crayonRow}>
          {CRAYON_COLORS.map((crayon) => {
            const active = selectedColor === crayon.value;
            const isRainbow = crayon.value === 'RAINBOW';
            return (
              <TouchableOpacity
                key={crayon.id}
                onPress={() => setSelectedColor(crayon.value)}
                style={[
                  styles.crayonDot,
                  {
                    backgroundColor: isRainbow ? '#FFFFFF' : crayon.value,
                  },
                  active && styles.crayonDotActive,
                ]}
              >
                {isRainbow && <Text style={styles.rainbowIcon}>🌈</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Action Buttons: Prev | Erase | Show Me | Say Both | Next */}
        <View style={styles.actionsRow}>
          <TouchableOpacity onPress={handlePrev} style={styles.navBtn}>
            <Text style={styles.navBtnText}>◀</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setClearTrigger((c) => c + 1)}
            style={[styles.actionBtn, styles.eraseBtn]}
          >
            <Text style={styles.actionBtnText}>Erase</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setHintTrigger((h) => h + 1)}
            style={[styles.actionBtn, styles.hintBtn]}
          >
            <Text style={styles.actionBtnText}>Show Me</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => speakItem(currentItem, languageMode)}
            style={[styles.actionBtn, styles.speakBtn]}
          >
            <Text style={styles.actionBtnText}>🔊 Say It</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleNext} style={styles.navBtn}>
            <Text style={styles.navBtnText}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Picker Strip */}
        <View style={styles.pickerContainer}>
          <ItemPicker
            items={items}
            selectedId={currentItem.id}
            completedIds={completedIds}
            onSelect={handleSelectItem}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TraceAndLearnScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F0F7FF',
  },
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 6,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 12,
    padding: 3,
    gap: 2,
  },
  langBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  langBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  langBtnTextActive: {
    color: '#2563EB',
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  catTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  catTabActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#2563EB',
  },
  catTabText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#334155',
  },
  catTabTextActive: {
    color: '#FFFFFF',
  },
  bilingualRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  wordCard: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 2,
  },
  wordCardEn: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  wordCardEs: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  wordLangTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.6,
  },
  wordText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 1,
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  canvasWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  crayonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 4,
  },
  crayonDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  crayonDotActive: {
    borderColor: '#0F172A',
    borderWidth: 3,
    transform: [{ scale: 1.18 }],
  },
  rainbowIcon: {
    fontSize: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  navBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#334155',
  },
  actionBtn: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eraseBtn: {
    backgroundColor: '#FEE2E2',
  },
  hintBtn: {
    backgroundColor: '#FEF3C7',
  },
  speakBtn: {
    backgroundColor: '#DBEAFE',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  pickerContainer: {
    height: 68,
    marginTop: 4,
  },
});
