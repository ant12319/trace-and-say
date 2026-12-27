export type Category = 'uppercase' | 'lowercase' | 'shapes';

export type LanguageMode = 'both' | 'en' | 'es';

export interface Point {
  x: number;
  y: number;
}

/**
 * A single continuous stroke represented as an ordered list of points
 * in a normalized 0..100 coordinate space.
 */
export type StrokePath = Point[];

export interface LearningItem {
  id: string;
  category: Category;
  symbol: string;
  nameEn: string;
  speakEn: string;
  nameEs: string;
  speakEs: string;
  accentColor: string;
  strokes: StrokePath[];
}

export interface DrawnStroke {
  points: Point[];
  color: string;
}
