import { LearningItem } from '../types/learning';
import { arc, join, line, pt, quadBezier } from './geometry';

const PALETTE = [
  '#FF6B6B',
  '#FF9F43',
  '#FECA57',
  '#1DD1A1',
  '#48DBFB',
  '#5F27CD',
  '#FF9FF3',
];

function upper(
  letter: string,
  index: number,
  strokes: LearningItem['strokes']
): LearningItem {
  return {
    id: `upper-${letter}`,
    category: 'uppercase',
    symbol: letter,
    nameEn: `Capital ${letter}`,
    speakEn: `Capital ${letter}`,
    nameEs: `${letter} mayúscula`,
    speakEs: `${letter} mayúscula`,
    accentColor: PALETTE[index % PALETTE.length],
    strokes,
  };
}

// Guidelines: top = 18, mid = 48, base = 80
export const UPPERCASE_LETTERS: LearningItem[] = [
  upper('A', 0, [
    line(50, 18, 24, 80),
    line(50, 18, 76, 80),
    line(33, 58, 67, 58),
  ]),
  upper('B', 1, [
    line(28, 18, 28, 80),
    join(
      line(28, 18, 54, 18, 8),
      arc(54, 33, 18, 15, -90, 90, 20),
      line(54, 48, 28, 48, 8)
    ),
    join(
      line(28, 48, 56, 48, 8),
      arc(56, 64, 20, 16, -90, 90, 20),
      line(56, 80, 28, 80, 8)
    ),
  ]),
  upper('C', 2, [arc(54, 49, 27, 31, -48, -312, 34)]),
  upper('D', 3, [
    line(28, 18, 28, 80),
    join(
      line(28, 18, 46, 18, 6),
      arc(46, 49, 28, 31, -90, 90, 28),
      line(46, 80, 28, 80, 6)
    ),
  ]),
  upper('E', 4, [
    line(28, 18, 28, 80),
    line(28, 18, 72, 18),
    line(28, 48, 64, 48),
    line(28, 80, 72, 80),
  ]),
  upper('F', 5, [
    line(30, 18, 30, 80),
    line(30, 18, 72, 18),
    line(30, 48, 64, 48),
  ]),
  upper('G', 6, [
    join(
      arc(52, 49, 28, 31, -42, -350, 34),
      line(79, 54, 52, 54, 10)
    ),
  ]),
  upper('H', 7, [
    line(28, 18, 28, 80),
    line(72, 18, 72, 80),
    line(28, 48, 72, 48),
  ]),
  upper('I', 8, [
    line(34, 18, 66, 18),
    line(50, 18, 50, 80),
    line(34, 80, 66, 80),
  ]),
  upper('J', 9, [
    line(34, 18, 70, 18),
    join(
      line(58, 18, 58, 62, 12),
      arc(42, 62, 16, 18, 0, 175, 20)
    ),
  ]),
  upper('K', 10, [
    line(28, 18, 28, 80),
    line(72, 18, 28, 50),
    line(42, 40, 74, 80),
  ]),
  upper('L', 11, [
    join(line(30, 18, 30, 80, 14), line(30, 80, 72, 80, 12)),
  ]),
  upper('M', 12, [
    line(22, 80, 22, 18),
    join(line(22, 18, 50, 56, 12), line(50, 56, 78, 18, 12)),
    line(78, 18, 78, 80),
  ]),
  upper('N', 13, [
    line(26, 80, 26, 18),
    line(26, 18, 74, 80),
    line(74, 80, 74, 18),
  ]),
  upper('O', 14, [arc(50, 49, 28, 31, -90, 270, 40)]),
  upper('P', 15, [
    line(30, 18, 30, 80),
    join(
      line(30, 18, 54, 18, 8),
      arc(54, 34, 20, 16, -90, 90, 22),
      line(54, 50, 30, 50, 8)
    ),
  ]),
  upper('Q', 16, [
    arc(50, 48, 27, 30, -90, 270, 40),
    line(58, 62, 78, 82),
  ]),
  upper('R', 17, [
    line(28, 18, 28, 80),
    join(
      line(28, 18, 54, 18, 8),
      arc(54, 34, 20, 16, -90, 90, 22),
      line(54, 50, 28, 50, 8)
    ),
    line(48, 50, 74, 80),
  ]),
  upper('S', 18, [
    join(
      arc(50, 33, 21, 15, -35, -268, 20),
      arc(50, 64, 22, 16, -90, 150, 22)
    ),
  ]),
  upper('T', 19, [
    line(22, 18, 78, 18),
    line(50, 18, 50, 80),
  ]),
  upper('U', 20, [
    join(
      line(26, 18, 26, 58, 12),
      arc(50, 58, 24, 22, 180, 0, 22),
      line(74, 58, 74, 18, 12)
    ),
  ]),
  upper('V', 21, [
    join(line(24, 18, 50, 80, 14), line(50, 80, 76, 18, 14)),
  ]),
  upper('W', 22, [
    join(
      line(16, 18, 32, 80, 12),
      line(32, 80, 50, 42, 10),
      line(50, 42, 68, 80, 10),
      line(68, 80, 84, 18, 12)
    ),
  ]),
  upper('X', 23, [
    line(26, 18, 74, 80),
    line(74, 18, 26, 80),
  ]),
  upper('Y', 24, [
    line(24, 18, 50, 48),
    line(76, 18, 50, 48),
    line(50, 48, 50, 80),
  ]),
  upper('Z', 25, [
    join(
      line(24, 18, 76, 18, 12),
      line(76, 18, 24, 80, 16),
      line(24, 80, 76, 80, 12)
    ),
  ]),
];

// Keep quadBezier import tree-shakeable if unused
void pt;
void quadBezier;
