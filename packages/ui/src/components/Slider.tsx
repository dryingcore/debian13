import { useRef, type PointerEvent } from 'react';
import styles from './Slider.module.css';

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  label: string;
}

export function Slider({ value, min, max, step, onChange, label }: SliderProps) {
  const ref = useRef<HTMLDivElement>(null);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const percent = ((value - min) / (max - min)) * 100;

  const fromPointer = (event: PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    onChange(clamp(Math.round((min + ratio * (max - min)) / step) * step));
  };

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      className={styles.slider}
      onKeyDown={(event) => {
        const delta = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[
          event.key
        ];
        if (delta !== undefined) onChange(clamp(value + delta));
        else if (event.key === 'Home') onChange(min);
        else if (event.key === 'End') onChange(max);
        else return;
        event.preventDefault();
      }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        fromPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) fromPointer(event);
      }}
    >
      <div className={styles.track}>
        <div className={styles.fill} style={{ width: `${String(percent)}%` }} />
      </div>
      <div className={styles.thumb} style={{ left: `${String(percent)}%` }} />
    </div>
  );
}
