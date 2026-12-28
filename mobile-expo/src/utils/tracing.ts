import { Point, StrokePath } from '../types/learning';
import { resampleStroke } from '../data/geometry';

export interface TraceProgress {
  coveredCount: number;
  totalCount: number;
  ratio: number;
  coveredMask: boolean[];
  isComplete: boolean;
}

/**
 * Builds evenly spaced checkpoints along all strokes of a letter or shape.
 */
export function buildCheckpoints(
  strokes: StrokePath[],
  spacing = 8
): Point[] {
  const checkpoints: Point[] = [];
  for (const stroke of strokes) {
    const sampled = resampleStroke(stroke, spacing);
    checkpoints.push(...sampled);
  }
  return checkpoints;
}

/**
 * Evaluates how much of the outline has been traced by the child.
 * Uses a generous kid-friendly hit radius in normalized 0..100 coordinates.
 */
export function evaluateTraceProgress(
  userStrokes: StrokePath[],
  checkpoints: Point[],
  hitRadius = 11.5,
  completionThreshold = 0.78
): TraceProgress {
  const totalCount = checkpoints.length;
  if (totalCount === 0) {
    return {
      coveredCount: 0,
      totalCount: 0,
      ratio: 0,
      coveredMask: [],
      isComplete: false,
    };
  }

  const radiusSq = hitRadius * hitRadius;
  const coveredMask = new Array<boolean>(totalCount).fill(false);
  let coveredCount = 0;

  for (let c = 0; c < totalCount; c++) {
    const cp = checkpoints[c];
    let hit = false;

    for (let s = 0; s < userStrokes.length && !hit; s++) {
      const stroke = userStrokes[s];
      for (let p = 0; p < stroke.length; p++) {
        const dx = stroke[p].x - cp.x;
        const dy = stroke[p].y - cp.y;
        if (dx * dx + dy * dy <= radiusSq) {
          hit = true;
          break;
        }
      }
    }

    if (hit) {
      coveredMask[c] = true;
      coveredCount++;
    }
  }

  const ratio = coveredCount / totalCount;
  return {
    coveredCount,
    totalCount,
    ratio,
    coveredMask,
    isComplete: ratio >= completionThreshold,
  };
}
