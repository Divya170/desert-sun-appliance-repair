'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Recreates the prototype's scroll-reveal and sticky-header shadow.
 * Re-runs on navigation so newly mounted sections are observed.
 */
export default function RevealProvider() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const h = document.querySelector('header[data-site-header]') as HTMLElement | null;
      if (!h) return;
      const s = window.scrollY > 12;
      h.style.boxShadow = s ? '0 10px 30px -26px rgba(34,31,28,.7)' : 'none';
      h.style.borderBottomColor = s ? '#E0D4C3' : '#EDE4D8';
      h.style.background = s ? 'rgba(251,248,244,.97)' : 'rgba(251,248,244,.92)';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let io: IntersectionObserver | null = null;
    if (!reduced && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('is-visible');
              io?.unobserve(e.target);
            }
          }),
        { rootMargin: '0px 0px -8% 0px' },
      );
      document.querySelectorAll('.reveal').forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) io?.observe(el);
        else el.classList.add('is-visible');
      });
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      io?.disconnect();
    };
  }, [pathname]);

  return null;
}
