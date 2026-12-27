import { Category, LearningItem } from '../types/learning';
import { LOWERCASE_LETTERS } from './lowercaseLetters';
import { SHAPES } from './shapes';
import { UPPERCASE_LETTERS } from './uppercaseLetters';

export const ITEMS_BY_CATEGORY: Record<Category, LearningItem[]> = {
  uppercase: UPPERCASE_LETTERS,
  lowercase: LOWERCASE_LETTERS,
  shapes: SHAPES,
};

export const ALL_ITEMS: LearningItem[] = [
  ...UPPERCASE_LETTERS,
  ...LOWERCASE_LETTERS,
  ...SHAPES,
];

export const CRAYON_COLORS = [
  { id: 'red', label: 'Red', value: '#FF4757' },
  { id: 'orange', label: 'Orange', value: '#FF9F1A' },
  { id: 'yellow', label: 'Gold', value: '#FECA57' },
  { id: 'green', label: 'Green', value: '#2ED573' },
  { id: 'blue', label: 'Blue', value: '#1E90FF' },
  { id: 'purple', label: 'Purple', value: '#9B59B6' },
  { id: 'pink', label: 'Pink', value: '#FF6B81' },
  { id: 'rainbow', label: 'Rainbow', value: 'RAINBOW' },
] as const;

export const RAINBOW_SEQUENCE = [
  '#FF4757',
  '#FF9F1A',
  '#FECA57',
  '#2ED573',
  '#1E90FF',
  '#9B59B6',
  '#FF6B81',
];
