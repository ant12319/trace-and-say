import { LearningItem } from '../types/learning';
import { arc, join, line } from './geometry';

const PALETTE = [
  '#54A0FF',
  '#1DD1A1',
  '#FF9F43',
  '#FF6B6B',
  '#A55EEA',
  '#00D2D3',
  '#F368E0',
];

function lower(
  letter: string,
  index: number,
  strokes: LearningItem['strokes']
): LearningItem {
  return {
    id: `lower-${letter}`,
    category: 'lowercase',
    symbol: letter,
    nameEn: `Lowercase ${letter}`,
    speakEn: `Lowercase ${letter}`,
    nameEs: `${letter} minúscula`,
    speakEs: `${letter} minúscula`,
    accentColor: PALETTE[index % PALETTE.length],
    strokes,
  };
}

// Guidelines: ascender = 18, x-height = 46, baseline = 80, descender = 94
export const LOWERCASE_LETTERS: LearningItem[] = [
  lower('a', 0, [
    arc(47, 63, 18, 17, -20, -355, 32),
    line(65, 46, 65, 80),
  ]),
  lower('b', 1, [
    line(32, 18, 32, 80),
    arc(50, 63, 18, 17, -175, 175, 30),
  ]),
  lower('c', 2, [arc(52, 63, 18, 17, -42, -318, 28)]),
  lower('d', 3, [
    arc(48, 63, 18, 17, -15, -355, 30),
    line(66, 18, 66, 80),
  ]),
  lower('e', 4, [
    join(
      line(32, 62, 68, 62, 10),
      arc(50, 63, 18, 17, -5, -318, 30)
    ),
  ]),
  lower('f', 5, [
    join(
      arc(58, 28, 12, 10, -25, -180, 16),
      line(46, 28, 46, 80, 14)
    ),
    line(34, 46, 62, 46),
  ]),
  lower('g', 6, [
    arc(48, 62, 17, 16, -20, -355, 30),
    join(
      line(65, 46, 65, 82, 12),
      arc(49, 82, 16, 12, 0, 155, 18)
    ),
  ]),
  lower('h', 7, [
    line(32, 18, 32, 80),
    join(
      arc(50, 60, 18, 14, 180, 0, 18),
      line(68, 60, 68, 80, 10)
    ),
  ]),
  lower('i', 8, [
    line(50, 46, 50, 80),
    arc(50, 32, 2.5, 2.5, 0, 360, 10),
  ]),
  lower('j', 9, [
    join(
      line(56, 46, 56, 82, 12),
      arc(43, 82, 13, 12, 0, 165, 18)
    ),
    arc(56, 32, 2.5, 2.5, 0, 360, 10),
  ]),
  lower('k', 10, [
    line(34, 18, 34, 80),
    line(66, 46, 34, 64),
    line(46, 58, 68, 80),
  ]),
  lower('l', 11, [line(50, 18, 50, 80)]),
  lower('m', 12, [
    line(22, 46, 22, 80),
    join(
      arc(36, 58, 14, 12, 180, 0, 16),
      line(50, 58, 50, 80, 10)
    ),
    join(
      arc(64, 58, 14, 12, 180, 0, 16),
      line(78, 58, 78, 80, 10)
    ),
  ]),
  lower('n', 13, [
    line(32, 46, 32, 80),
    join(
      arc(50, 60, 18, 14, 180, 0, 18),
      line(68, 60, 68, 80, 10)
    ),
  ]),
  lower('o', 14, [arc(50, 63, 19, 17, -90, 270, 34)]),
  lower('p', 15, [
    line(34, 46, 34, 94),
    arc(51, 63, 17, 17, -175, 175, 30),
  ]),
  lower('q', 16, [
    arc(49, 63, 17, 17, -15, -355, 30),
    line(66, 46, 66, 94),
  ]),
  lower('r', 17, [
    line(38, 46, 38, 80),
    arc(54, 58, 16, 12, 180, -35, 16),
  ]),
  lower('s', 18, [
    join(
      arc(50, 54, 15, 9, -35, -268, 18),
      arc(50, 71, 16, 9, -90, 150, 18)
    ),
  ]),
  lower('t', 19, [
    join(
      line(48, 22, 48, 72, 14),
      arc(58, 72, 10, 8, 180, 40, 14)
    ),
    line(34, 46, 64, 46),
  ]),
  lower('u', 20, [
    join(
      line(32, 46, 32, 66, 10),
      arc(50, 66, 18, 14, 180, 0, 18),
      line(68, 46, 68, 80, 12)
    ),
  ]),
  lower('v', 21, [
    join(line(30, 46, 50, 80, 12), line(50, 80, 70, 46, 12)),
  ]),
  lower('w', 22, [
    join(
      line(20, 46, 34, 80, 10),
      line(34, 80, 50, 56, 8),
      line(50, 56, 66, 80, 8),
      line(66, 80, 80, 46, 10)
    ),
  ]),
  lower('x', 23, [
    line(32, 46, 68, 80),
    line(68, 46, 32, 80),
  ]),
  lower('y', 24, [
    line(32, 46, 50, 78),
    line(68, 46, 40, 94),
  ]),
  lower('z', 25, [
    join(
      line(32, 46, 68, 46, 10),
      line(68, 46, 32, 80, 14),
      line(32, 80, 68, 80, 10)
    ),
  ]),
];
