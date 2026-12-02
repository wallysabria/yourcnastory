'use client';
import {
  useEffect,
  useLayoutEffect,
  useCallback,
  useId,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
import { useCarouselMotion } from '@/lib/carousel-motion';
import labels from '@/content/ui/widgets.json';
import type { Locale } from '@/lib/content-schema';
function Glyph({ kind }: { kind: 'previous' | 'next' | 'pause' | 'play' | 'close' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {kind === 'previous' ? (
        <path d="m15 5-7 7 7 7" />
      ) : kind === 'next' ? (
        <path d="m9 5 7 7-7 7" />
      ) : kind === 'close' ? (
        <path d="m5 5 14 14M19 5 5 19" />
      ) : kind === 'pause' ? (
        <path d="M8 4v16M16 4v16" />
      ) : (
        <path d="m8 4 12 8-12 8Z" />
      )}
    </svg>
  );
}
export function AccordionItem({
  className,
  titleId,
  panelId,
  title,
  children,
}: {
  className: string;
  titleId: string;
  panelId: string;
  title: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={className}>
      <button
        type="button"
        id={titleId}
        className={'elementor-tab-title' + (open ? ' elementor-active' : '')}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {title}
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={titleId}
        hidden={!open}
        className={'elementor-tab-content elementor-clearfix' + (open ? ' elementor-active' : '')}
      >
        {children}
      </div>
    </div>
  );
}
export function Carousel({
  label,
  className,
  locale,
  columns,
  tablet,
  mobile,
  gap,
  interval,
  children,
}: {
  label?: string;
  className: string;
  locale: Locale;
  columns: number;
  tablet: number;
  mobile: number;
  gap: number;
  interval: number;
  children: ReactNode[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [height, setHeight] = useState<number>();
  const [visible, setVisible] = useState(children.length);
  const moving = useRef(false);
  const previous = useRef(false);
  const inView = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { paused, deviceReduced } = useCarouselMotion();
  const count = children.length;
  const t = labels[locale];
  const step = useCallback(() => {
    const el = track.current;
    return el ? (el.firstElementChild?.getBoundingClientRect().width || el.clientWidth) + gap : 0;
  }, [gap]);
  const settle = useCallback(() => {
    const el = track.current;
    if (!el || !count) return;
    const shifts = Math.round(el.scrollLeft / step());
    // Rotate the real slides after movement, then reset the viewport in the same paint.
    // No cloned links, duplicate IDs, or backwards scroll across the entire collection.
    if (shifts) setRotation((value) => (value + shifts) % count);
    moving.current = false;
  }, [count, step]);
  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    if (previous.current) {
      previous.current = false;
      el.scrollTo({ left: step(), behavior: 'instant' });
      const frame = requestAnimationFrame(() => {
        el.scrollTo({ left: 0, behavior: deviceReduced ? 'instant' : 'smooth' });
      });
      return () => cancelAnimationFrame(frame);
    }
    el.scrollTo({ left: 0, behavior: 'instant' });
  }, [rotation, step, deviceReduced]);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const currentStep = step();
      const shown = Math.max(1, Math.round((el.clientWidth + gap) / currentStep));
      setVisible(shown);
      const first = Math.floor(el.scrollLeft / currentStep);
      const items = Array.from(el.children).slice(
        first,
        first + shown + (el.scrollLeft % currentStep > 1 ? 1 : 0),
      );
      setHeight(Math.max(0, ...items.map((item) => item.getBoundingClientRect().height)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    Array.from(el.children).forEach((item) => observer.observe(item));
    const view = new IntersectionObserver((entries) => {
      inView.current = entries[0].isIntersecting;
    });
    view.observe(el);
    el.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      view.disconnect();
      el.removeEventListener('scroll', measure);
    };
  }, [rotation, step, gap]);
  useEffect(() => () => clearTimeout(settleTimer.current), []);
  const move = useCallback(
    (direction: number) => {
      const el = track.current;
      if (!el || moving.current || count <= visible) return;
      moving.current = true;
      if (direction < 0) {
        previous.current = true;
        setRotation((value) => (value - 1 + count) % count);
      } else {
        el.scrollTo({ left: step(), behavior: deviceReduced ? 'instant' : 'smooth' });
      }
    },
    [count, visible, step, deviceReduced],
  );
  useEffect(() => {
    if (paused || hover || focused || count <= visible) return;
    const id = setInterval(
      () => {
        if (inView.current && !document.hidden) move(1);
      },
      Math.max(4000, interval || 6000),
    );
    return () => clearInterval(id);
  }, [paused, hover, focused, count, visible, interval, move]);
  const style = {
    '--native-columns': columns,
    '--native-tablet-columns': tablet,
    '--native-mobile-columns': mobile,
    '--native-gap': gap + 'px',
  } as CSSProperties;
  return (
    <div
      className={className + ' native-carousel owl-loaded owl-drag'}
      style={style}
      role="region"
      aria-roledescription={t.carousel}
      aria-label={label || t.carousel}
      data-carousel-paused={paused || hover || focused}
      data-carousel-index={rotation}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="owl-stage-outer" style={height ? { height } : undefined}>
        <div
          className="owl-stage"
          ref={track}
          tabIndex={0}
          aria-label={t.carousel}
          onScroll={() => {
            clearTimeout(settleTimer.current);
            settleTimer.current = setTimeout(settle, 140);
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault();
              move(event.key === 'ArrowRight' ? 1 : -1);
            }
          }}
        >
          {children.map((_, position) => {
            const index = (position + rotation) % count;
            return (
              <div key={index} className="owl-item active" data-slide-index={index}>
                {children[index]}
              </div>
            );
          })}
        </div>
      </div>
      <div className="owl-nav" data-content-control data-pagefind-ignore>
        <button
          type="button"
          className="owl-prev"
          aria-label={t.previous}
          disabled={count <= visible}
          onClick={() => move(-1)}
        >
          <Glyph kind="previous" />
        </button>
        <button
          type="button"
          className="owl-next"
          aria-label={t.next}
          disabled={count <= visible}
          onClick={() => move(1)}
        >
          <Glyph kind="next" />
        </button>
      </div>
    </div>
  );
}
export function BackgroundVideo({
  src,
  locale,
  playOnMobile = false,
}: {
  src: string;
  locale: Locale;
  playOnMobile?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null),
    [paused, setPaused] = useState(true);
  const t = labels[locale];
  useEffect(() => {
    if (
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      (playOnMobile || !matchMedia('(max-width: 767px)').matches)
    )
      ref.current
        ?.play()
        .then(() => setPaused(false))
        .catch(() => setPaused(true));
  }, [playOnMobile]);
  return (
    <div
      className={playOnMobile ? 'native-video-media' : 'native-video-media native-desktop-video'}
    >
      <div className="elementor-background-video-container native-background-video">
        <video
          ref={ref}
          src={src}
          className="elementor-background-video-hosted"
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      </div>
      <button
        type="button"
        className="native-motion-toggle native-video-toggle"
        data-content-control
        data-pagefind-ignore
        aria-label={paused ? t.play : t.pause}
        onClick={() => {
          if (paused)
            ref.current
              ?.play()
              .then(() => setPaused(false))
              .catch(() => setPaused(true));
          else {
            ref.current?.pause();
            setPaused(true);
          }
        }}
      >
        <Glyph kind={paused ? 'play' : 'pause'} />
      </button>
    </div>
  );
}
export function VideoTrigger({
  url,
  locale,
  className,
  children,
  id,
}: {
  url: string;
  locale: Locale;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    [playing, setPlaying] = useState(false);
  const t = labels[locale];
  const dialogId = useId();
  useEffect(() => {
    if (!playing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [playing]);
  function close() {
    dialog.current?.close();
  }
  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        className={(className || '') + ' native-video-trigger'}
        aria-label={t.playVideo}
        aria-haspopup="dialog"
        aria-controls={dialogId}
        aria-expanded={playing}
        onClick={() => {
          setPlaying(true);
          dialog.current?.showModal();
        }}
      >
        {children}
      </button>
      {
        <dialog
          ref={dialog}
          id={dialogId}
          aria-modal="true"
          className="native-video-dialog"
          aria-label={t.video}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          onClose={() => {
            setPlaying(false);
            trigger.current?.focus();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <button
            type="button"
            className="native-dialog-close"
            aria-label={t.closeVideo}
            onClick={close}
          >
            <Glyph kind="close" />
          </button>
          {playing && (
            <iframe
              title={t.video}
              src={(() => {
                const playback = new URL(url);
                if (
                  [
                    'www.youtube.com',
                    'www.youtube-nocookie.com',
                    'player.vimeo.com',
                    'play.vidyard.com',
                  ].includes(playback.hostname)
                )
                  playback.searchParams.set('autoplay', '1');
                return playback.href;
              })()}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          )}
        </dialog>
      }
    </>
  );
}

export function TableOfContents({
  className,
  title,
  id,
  items,
  locale,
}: {
  className: string;
  title: string;
  id: string;
  items: { id: string; text: string; level: number }[];
  locale: Locale;
}) {
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const query = matchMedia('(min-width:768px)');
    const update = () => {
      setOpen(query.matches);
      setReady(true);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const t = labels[locale];
  return (
    <nav
      className={
        className + (open ? '' : ' elementor-toc--collapsed') + (ready ? '' : ' native-toc-initial')
      }
      aria-label={title.trim()}
    >
      <div className="elementor-widget-container">
        <div className="elementor-toc__header">
          <h4 className="elementor-toc__header-title">{title}</h4>
          <button
            type="button"
            className="elementor-toc__toggle-button native-toc-toggle"
            aria-controls={id}
            aria-expanded={open}
            aria-label={open ? t.collapseContents : t.expandContents}
            onClick={() => setOpen(!open)}
          >
            <Glyph kind={open ? 'previous' : 'next'} />
          </button>
        </div>
        <div className="elementor-toc__body" id={id} hidden={!open}>
          <ol className="elementor-toc__list-wrapper" data-content-control data-pagefind-ignore>
            {items.map((item) => (
              <li className="elementor-toc__list-item" key={item.id}>
                <div className="elementor-toc__list-item-text-wrapper">
                  <a className="elementor-toc__list-item-text" href={'#' + item.id}>
                    {item.text}
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </nav>
  );
}
