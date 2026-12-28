import { Point, StrokePath } from '../types/learning';

export function pt(x: number, y: number): Point {
  return { x, y };
}

/**
 * Generates a polyline along a straight line segment.
 */
export function line(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  steps = 12
): StrokePath {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push({
      x: x1 + (x2 - x1) * t,
      y: y1 + (y2 - y1) * t,
    });
  }
  return points;
}

/**
 * Generates a polyline along an elliptical arc.
 * Angles are in degrees: 0 is right (3 o'clock), 90 is down (6 o'clock),
 * 180 is left (9 o'clock), 270 is up (12 o'clock).
 */
export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  steps = 28
): StrokePath {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const deg = startDeg + (endDeg - startDeg) * t;
    const rad = (deg * Math.PI) / 180;
    points.push({
      x: cx + rx * Math.cos(rad),
      y: cy + ry * Math.sin(rad),
    });
  }
  return points;
}

/**
 * Generates a polyline along a quadratic Bezier curve.
 */
export function quadBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  steps = 20
): StrokePath {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    points.push({
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    });
  }
  return points;
}

/**
 * Generates a polyline along a cubic Bezier curve.
 */
export function cubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps = 24
): StrokePath {
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    points.push({
      x:
        mt2 * mt * p0.x +
        3 * mt2 * t * p1.x +
        3 * mt * t2 * p2.x +
        t2 * t * p3.x,
      y:
        mt2 * mt * p0.y +
        3 * mt2 * t * p1.y +
        3 * mt * t2 * p2.y +
        t2 * t * p3.y,
    });
  }
  return points;
}

/**
 * Joins multiple contiguous stroke segments into a single stroke,
 * removing duplicate junction points.
 */
export function join(...segments: StrokePath[]): StrokePath {
  const merged: Point[] = [];
  for (const seg of segments) {
    for (let i = 0; i < seg.length; i++) {
      const p = seg[i];
      const prev = merged[merged.length - 1];
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 0.05) {
        merged.push(p);
      }
    }
  }
  return merged;
}

/**
 * Creates a closed regular polygon stroke.
 */
export function polygon(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  startDeg = -90
): StrokePath {
  const vertices: Point[] = [];
  for (let i = 0; i <= sides; i++) {
    const rad = ((startDeg + (360 / sides) * i) * Math.PI) / 180;
    vertices.push({
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    });
  }
  const segs: StrokePath[] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    segs.push(
      line(vertices[i].x, vertices[i].y, vertices[i + 1].x, vertices[i + 1].y, 12)
    );
  }
  return join(...segs);
}

/**
 * Creates a closed 5-point (or n-point) star stroke.
 */
export function star(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  pointsCount = 5
): StrokePath {
  const vertices: Point[] = [];
  const total = pointsCount * 2;
  for (let i = 0; i <= total; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const rad = ((-90 + (360 / total) * i) * Math.PI) / 180;
    vertices.push({
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    });
  }
  const segs: StrokePath[] = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    segs.push(
      line(vertices[i].x, vertices[i].y, vertices[i + 1].x, vertices[i + 1].y, 8)
    );
  }
  return join(...segs);
}

/**
 * Creates a closed heart shape stroke in 0..100 space.
 */
export function heart(): StrokePath {
  const topDip = pt(50, 32);
  const bottomTip = pt(50, 84);
  const leftCurve = cubicBezier(
    topDip,
    pt(34, 10),
    pt(8, 30),
    pt(22, 56),
    20
  );
  const leftBottom = quadBezier(pt(22, 56), pt(34, 72), bottomTip, 16);
  const rightBottom = quadBezier(bottomTip, pt(66, 72), pt(78, 56), 16);
  const rightCurve = cubicBezier(
    pt(78, 56),
    pt(92, 30),
    pt(66, 10),
    topDip,
    20
  );
  return join(leftCurve, leftBottom, rightBottom, rightCurve);
}

/**
 * Creates a closed crescent moon stroke in 0..100 space.
 */
export function crescentMoon(): StrokePath {
  const outer = arc(52, 50, 34, 34, -65, 245, 36);
  const inner = arc(64, 46, 26, 28, 225, -48, 28);
  return join(outer, inner, line(inner[inner.length - 1].x, inner[inner.length - 1].y, outer[0].x, outer[0].y, 4));
}

/**
 * Converts a polyline in 0..100 space into an SVG path `d` attribute string,
 * scaled to `size` pixels.
 */
export function strokeToSvgPath(stroke: StrokePath, size = 100): string {
  if (stroke.length === 0) return '';
  const scale = size / 100;
  const cmds = stroke.map((p, idx) => {
    const x = (p.x * scale).toFixed(2);
    const y = (p.y * scale).toFixed(2);
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  });
  return cmds.join(' ');
}

/**
 * Resamples a stroke into evenly spaced points for tracing checkpoints
 * and smooth hint animations.
 */
export function resampleStroke(stroke: StrokePath, spacing = 7): Point[] {
  if (stroke.length === 0) return [];
  if (stroke.length === 1) return [stroke[0]];

  const result: Point[] = [stroke[0]];
  let accum = 0;

  for (let i = 1; i < stroke.length; i++) {
    let prev = stroke[i - 1];
    const curr = stroke[i];
    let segLen = Math.hypot(curr.x - prev.x, curr.y - prev.y);

    while (accum + segLen >= spacing && segLen > 0.0001) {
      const remain = spacing - accum;
      const ratio = remain / segLen;
      const nextPt = {
        x: prev.x + (curr.x - prev.x) * ratio,
        y: prev.y + (curr.y - prev.y) * ratio,
      };
      result.push(nextPt);
      prev = nextPt;
      segLen = Math.hypot(curr.x - prev.x, curr.y - prev.y);
      accum = 0;
    }
    accum += segLen;
  }

  const last = stroke[stroke.length - 1];
  const lastAdded = result[result.length - 1];
  if (Math.hypot(last.x - lastAdded.x, last.y - lastAdded.y) > spacing * 0.4) {
    result.push(last);
  }
  return result;
}
