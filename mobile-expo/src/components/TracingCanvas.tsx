import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GestureResponderEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { resampleStroke, strokeToSvgPath } from '../data/geometry';
import { RAINBOW_SEQUENCE } from '../data/items';
import { DrawnStroke, LearningItem, Point } from '../types/learning';
import { buildCheckpoints, evaluateTraceProgress } from '../utils/tracing';

interface TracingCanvasProps {
  item: LearningItem;
  size: number;
  selectedColor: string;
  clearTrigger: number;
  hintTrigger: number;
  onProgressChange: (ratio: number) => void;
  onComplete: () => void;
}

export const TracingCanvas: React.FC<TracingCanvasProps> = ({
  item,
  size,
  selectedColor,
  clearTrigger,
  hintTrigger,
  onProgressChange,
  onComplete,
}) => {
  const [drawnStrokes, setDrawnStrokes] = useState<DrawnStroke[]>([]);
  const [completed, setCompleted] = useState(false);
  const [hintPoint, setHintPoint] = useState<Point | null>(null);

  const drawnStrokesRef = useRef<DrawnStroke[]>([]);
  const completedRef = useRef(false);
  const rainbowIdxRef = useRef(0);
  const selectedColorRef = useRef(selectedColor);
  selectedColorRef.current = selectedColor;

  const checkpoints = useMemo(
    () => buildCheckpoints(item.strokes, 8),
    [item.id]
  );

  // Reset canvas whenever the selected letter/shape or clearTrigger changes
  useEffect(() => {
    drawnStrokesRef.current = [];
    completedRef.current = false;
    setDrawnStrokes([]);
    setCompleted(false);
    setHintPoint(null);
    onProgressChange(0);
  }, [item.id, clearTrigger]);

  // Animated tracing hint dot when the child taps "Show Me"
  useEffect(() => {
    if (hintTrigger === 0) return;

    const animPoints: Point[] = [];
    for (const stroke of item.strokes) {
      const sampled = resampleStroke(stroke, 2.5);
      animPoints.push(...sampled);
    }
    if (animPoints.length === 0) return;

    let idx = 0;
    setHintPoint(animPoints[0]);
    const interval = setInterval(() => {
      idx++;
      if (idx >= animPoints.length) {
        clearInterval(interval);
        setHintPoint(null);
        return;
      }
      setHintPoint(animPoints[idx]);
    }, 28);

    return () => clearInterval(interval);
  }, [hintTrigger, item.id]);

  const progress = useMemo(() => {
    const rawStrokes = drawnStrokes.map((s) => s.points);
    return evaluateTraceProgress(rawStrokes, checkpoints);
  }, [drawnStrokes, checkpoints]);

  useEffect(() => {
    onProgressChange(progress.ratio);
    if (progress.isComplete && !completedRef.current) {
      completedRef.current = true;
      setCompleted(true);
      onComplete();
    }
  }, [progress.ratio, progress.isComplete]);

  const toNormalizedPoint = (evt: GestureResponderEvent): Point => {
    const { locationX, locationY } = evt.nativeEvent;
    const x = Math.max(0, Math.min(100, (locationX / size) * 100));
    const y = Math.max(0, Math.min(100, (locationY / size) * 100));
    return { x, y };
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const p = toNormalizedPoint(evt);
          const color =
            selectedColorRef.current === 'RAINBOW'
              ? RAINBOW_SEQUENCE[rainbowIdxRef.current++ % RAINBOW_SEQUENCE.length]
              : selectedColorRef.current;

          const nextStrokes = [
            ...drawnStrokesRef.current,
            { points: [p], color },
          ];
          drawnStrokesRef.current = nextStrokes;
          setDrawnStrokes(nextStrokes);
        },
        onPanResponderMove: (evt) => {
          const p = toNormalizedPoint(evt);
          const current = drawnStrokesRef.current;
          if (current.length === 0) return;

          const lastStroke = current[current.length - 1];
          const prevPt = lastStroke.points[lastStroke.points.length - 1];
          if (prevPt && Math.hypot(p.x - prevPt.x, p.y - prevPt.y) < 1.2) {
            return;
          }

          const updatedLast: DrawnStroke = {
            ...lastStroke,
            points: [...lastStroke.points, p],
          };
          const nextStrokes = [...current.slice(0, -1), updatedLast];
          drawnStrokesRef.current = nextStrokes;
          setDrawnStrokes(nextStrokes);
        },
      }),
    [size]
  );

  const isLetter = item.category !== 'shapes';
  const scale = size / 100;

  return (
    <View
      style={[
        styles.canvasContainer,
        { width: size, height: size },
        completed && styles.canvasCompleted,
      ]}
      {...panResponder.panHandlers}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Primary-school writing guide lines for letters */}
        {isLetter && (
          <G opacity={0.45}>
            <Line
              x1={size * 0.06}
              y1={18 * scale}
              x2={size * 0.94}
              y2={18 * scale}
              stroke="#93C5FD"
              strokeWidth={1.5}
            />
            <Line
              x1={size * 0.06}
              y1={46 * scale}
              x2={size * 0.94}
              y2={46 * scale}
              stroke="#FCA5A5"
              strokeWidth={1.5}
              strokeDasharray="6,6"
            />
            <Line
              x1={size * 0.06}
              y1={80 * scale}
              x2={size * 0.94}
              y2={80 * scale}
              stroke="#93C5FD"
              strokeWidth={2}
            />
          </G>
        )}

        {/* Thick soft outline track ("road" for little fingers) */}
        {item.strokes.map((stroke, idx) => (
          <Path
            key={`track-${idx}`}
            d={strokeToSvgPath(stroke, size)}
            stroke={completed ? '#D1FAE5' : '#E2E8F0'}
            strokeWidth={size * 0.105}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}

        {/* Dashed center guide line */}
        {item.strokes.map((stroke, idx) => (
          <Path
            key={`dash-${idx}`}
            d={strokeToSvgPath(stroke, size)}
            stroke={completed ? '#10B981' : '#94A3B8'}
            strokeWidth={2.5}
            strokeDasharray="7,7"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}

        {/* Subtle checkpoint dots that light up gold when traced */}
        {checkpoints.map((cp, idx) => {
          const hit = progress.coveredMask[idx];
          return (
            <Circle
              key={`cp-${idx}`}
              cx={cp.x * scale}
              cy={cp.y * scale}
              r={hit ? 3.5 : 2}
              fill={hit ? '#F59E0B' : '#CBD5E1'}
              opacity={hit ? 0.9 : 0.45}
            />
          );
        })}

        {/* Child's drawn crayon strokes */}
        {drawnStrokes.map((stroke, idx) => (
          <Path
            key={`user-${idx}`}
            d={strokeToSvgPath(stroke.points, size)}
            stroke={stroke.color}
            strokeWidth={size * 0.075}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity={0.92}
          />
        ))}

        {/* Numbered green start dots for each stroke */}
        {item.strokes.map((stroke, idx) => {
          const start = stroke[0];
          if (!start) return null;
          return (
            <G key={`start-${idx}`}>
              <Circle
                cx={start.x * scale}
                cy={start.y * scale}
                r={size * 0.036}
                fill="#10B981"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <SvgText
                x={start.x * scale}
                y={start.y * scale + 4}
                fill="#FFFFFF"
                fontSize={11}
                fontWeight="bold"
                textAnchor="middle"
              >
                {idx + 1}
              </SvgText>
            </G>
          );
        })}

        {/* Animated guide dot when "Show Me" is active */}
        {hintPoint && (
          <G>
            <Circle
              cx={hintPoint.x * scale}
              cy={hintPoint.y * scale}
              r={size * 0.055}
              fill="#F59E0B"
              opacity={0.35}
            />
            <Circle
              cx={hintPoint.x * scale}
              cy={hintPoint.y * scale}
              r={size * 0.032}
              fill="#F59E0B"
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </G>
        )}
      </Svg>

      {completed && (
        <View style={styles.celebrationBadge} pointerEvents="none">
          <Text style={styles.celebrationText}>★ Great Job! / ¡Muy Bien! ★</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  canvasContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 4,
    borderColor: '#E0E7FF',
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  canvasCompleted: {
    borderColor: '#34D399',
    backgroundColor: '#F0FDF4',
  },
  celebrationBadge: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  celebrationText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
});
