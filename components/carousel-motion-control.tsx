'use client';
import labels from '@/content/ui/widgets.json';
import type { Locale } from '@/lib/content-schema';
import { useCarouselMotion } from '@/lib/carousel-motion';
export function CarouselMotionControl({ locale }: { locale: Locale }) {
  const { paused, deviceReduced, toggle } = useCarouselMotion();
  const text = labels[locale];
  return (
    <button
      type="button"
      className="privacy-choices-button carousel-motion-control"
      onClick={toggle}
      disabled={deviceReduced}
    >
      {deviceReduced ? text.deviceMotionPaused : paused ? text.resumeSlides : text.pauseSlides}
    </button>
  );
}
