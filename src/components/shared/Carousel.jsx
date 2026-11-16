import { useCallback, useEffect, useRef, useState } from 'react';
import CarouselArrow from './CarouselArrow';

export default function Carousel({ children }) {
  const viewport = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const update = useCallback(() => {
    const element = viewport.current;
    if (!element) return;
    const left = element.scrollLeft > 1;
    const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
    setEdges((previous) =>
      previous.left === left && previous.right === right ? previous : { left, right },
    );
  }, []);
  useEffect(() => {
    const element = viewport.current;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    update();
    return () => observer.disconnect();
  }, [children, update]);
  function scroll(direction) {
    const element = viewport.current;
    const card = element.firstElementChild;
    const stride = card
      ? card.getBoundingClientRect().width +
        parseFloat(getComputedStyle(element).columnGap || 0)
      : element.clientWidth;
    const distance = Math.max(1, Math.floor(element.clientWidth / stride)) * stride;
    element.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }
  const mask = `linear-gradient(to right, ${edges.left ? 'transparent, black 48px' : 'black, black 0px'}, ${edges.right ? 'black calc(100% - 64px), transparent' : 'black 100%, black'})`;
  return (
    <div className="carousel relative min-w-0">
      <div
        ref={viewport}
        onScroll={update}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="carousel-viewport flex gap-4 overflow-x-auto overscroll-x-contain pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-6"
      >
        {children}
      </div>
      {['left', 'right'].map((direction) => (
        <CarouselArrow
          key={direction}
          direction={direction}
          disabled={!edges[direction]}
          onClick={() => scroll(direction)}
        />
      ))}
    </div>
  );
}
