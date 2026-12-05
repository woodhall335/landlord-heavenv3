'use client';

import Image from 'next/image';
import { ArrowDown, ArrowRight, Check, FileText, LockKeyhole } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { TrackedLink } from '@/components/analytics/TrackedLink';
import type { ProductRevealStory } from '@/lib/marketing/product-scroll-reveals';
import styles from './ProductScrollReveal.module.css';

/** A page-scroll reveal. The CTA and copy never depend on completing the animation. */
export function ProductScrollReveal({ story, homepage = false }: { story: ProductRevealStory; homepage?: boolean }) {
  const baseWidth = 235;
  const baseHeight = 550;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const refreshRef = useRef<() => void>(() => {});
  const photoFailed = useRef(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, copy = copyRef.current;
    const scene = sceneRef.current, device = deviceRef.current, focus = focusRef.current, portal = portalRef.current;
    if (!track || !stage || !copy || !scene || !device || !focus || !portal) return;
    if (typeof window.matchMedia !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, mounted = true, nearby = true, enabled = false;
    let geometry: { left: number; top: number; width: number; height: number; radius: number } | null = null;
    let pinTop = 92, distance = 1;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));

    function draw() {
      frame = 0;
      if (!mounted || !device || !track || !scene) return;
      const p = enabled ? clamp((pinTop - track.getBoundingClientRect().top) / distance) : 1;
      const zoom = clamp((p - .1) / .78);
      const t = zoom * zoom * (3 - 2 * zoom);
      // Animate the photograph independently. Phone text stays at its final size.
      if (geometry && portal && enabled) {
        portal.style.width = `${scene.clientWidth + (geometry.width - scene.clientWidth) * t}px`;
        portal.style.height = `${scene.clientHeight + (geometry.height - scene.clientHeight) * t}px`;
        portal.style.transform = `translate3d(${geometry.left * t}px, ${geometry.top * t}px, 0)`;
        portal.style.borderRadius = `${geometry.radius * t}px`;
        portal.style.opacity = String(1 - clamp((t - .92) / .08));
      }
      device.style.opacity = enabled ? String(clamp((t - .5) / .35)) : '1';
      track.style.setProperty('--reveal-progress', String(t));
      track.dataset.tone = enabled && t < .4 ? 'light' : 'dark';
    }

    function configure() {
      frame = 0;
      if (!mounted || !track || !stage || !copy || !scene || !device || !focus || !portal) return;
      const header = document.querySelector<HTMLElement>('header.site-header');
      pinTop = Math.max(0, header?.getBoundingClientRect().bottom ?? 80);
      const dock = document.querySelector<HTMLElement>('[data-product-mobile-dock]');
      const dockHeight = dock && getComputedStyle(dock).display !== 'none' ? dock.getBoundingClientRect().height : 0;
      const available = window.innerHeight - pinTop - dockHeight;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const copyHeight = copy.getBoundingClientRect().height;
      enabled = !preference.matches && !photoFailed.current && available >= (mobile ? copyHeight + 240 : Math.max(540, copyHeight + 32));
      const stageHeight = Math.max(1, available);
      distance = Math.max(1, stageHeight * 1.15);
      track.style.setProperty('--notice-pin-top', `${pinTop}px`);
      track.style.setProperty('--notice-stage-height', `${stageHeight}px`);
      track.style.setProperty('--notice-scroll-distance', `${distance}px`);
      track.dataset.motion = enabled ? 'on' : 'off';

      // Measure the final layout first, including the responsive screen inside the device.
      device.style.transform = 'none';
      const phoneAreaHeight = mobile && enabled ? Math.max(1, scene.clientHeight - copyHeight - 30) : scene.clientHeight;
      const width = Math.min(300, scene.clientWidth * (mobile ? .6 : .3), phoneAreaHeight * .87 * baseWidth / baseHeight);
      const height = width * baseHeight / baseWidth;
      const left = mobile ? (scene.clientWidth - width) / 2 : scene.clientWidth * .75 - width / 2;
      const top = mobile && enabled ? copyHeight + (scene.clientHeight - copyHeight - height) / 2 : (scene.clientHeight - height) / 2;
      device.style.width = `${width}px`;
      device.style.height = `${height}px`;
      device.style.left = `${left}px`;
      device.style.top = `${top}px`;
      device.style.setProperty('--notice-screen-scale', String(width / baseWidth));
      const a = focus.getBoundingClientRect(), b = scene.getBoundingClientRect();
      if (a.width > 0 && a.height > 0) {
        geometry = { left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height, radius: 10 * width / baseWidth };
      } else {
        geometry = null;
        enabled = false;
        track.dataset.motion = 'off';
      }
      draw();
    }

    const requestLayout = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(configure);
    };
    const onScroll = () => {
      if (enabled && nearby && !frame) frame = window.requestAnimationFrame(draw);
    };
    refreshRef.current = requestLayout;
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(requestLayout) : null;
    resize?.observe(copy);
    resize?.observe(scene);
    if (document.querySelector('header.site-header')) resize?.observe(document.querySelector('header.site-header')!);
    const visibility = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      if (nearby) onScroll();
    }, { rootMargin: '200px' }) : null;
    visibility?.observe(track);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', requestLayout);
    preference.addEventListener('change', requestLayout);
    document.fonts?.ready.then(() => { if (mounted) requestLayout(); });
    configure();
    return () => {
      mounted = false;
      refreshRef.current = () => {};
      if (frame) window.cancelAnimationFrame(frame);
      resize?.disconnect();
      visibility?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', requestLayout);
      preference.removeEventListener('change', requestLayout);
    };
  }, [baseWidth, baseHeight]);

  return (
    <section id={homepage ? 'section8-notice-reveal' : `product-reveal-${story.key}`} className={styles.section} aria-labelledby={`product-reveal-heading-${story.key}`} data-product-reveal={story.key}>
        <div ref={trackRef} className={styles.track} data-motion="off" data-format="phone" data-variant={story.variant}>
          <div ref={stageRef} className={styles.stage}>
            <div ref={copyRef} className={styles.copy}>
              <p className="public-eyebrow">{story.eyebrow}</p>
              <h2 id={`product-reveal-heading-${story.key}`}>{story.title}</h2>
              <p className={styles.description}>{story.description}</p>
              <TrackedLink href={story.href} pagePath={story.pagePath} pageType={homepage ? 'homepage' : 'product_page'} ctaLabel={story.cta} ctaPosition="section" eventName={homepage ? 'homepage_primary_cta_click' : 'entry_page_primary_cta_click'} routeIntent={homepage ? 'section8_scroll_reveal' : 'product_scroll_reveal'} product={story.key} className={`hero-btn-primary ${styles.cta}`}>
                {story.cta} <ArrowRight size={18} aria-hidden="true" />
              </TrackedLink>
              {story.secondary ? <TrackedLink className={styles.secondary} href={story.secondary.href} pagePath={story.pagePath} pageType="product_page" ctaLabel={story.secondary.label} ctaPosition="section" eventName="entry_page_secondary_cta_click" routeIntent="product_scroll_reveal" product={story.key}>{story.secondary.label} <ArrowRight size={15} aria-hidden="true" /></TrackedLink> : null}
              <p className={styles.price}>{story.priceNote ?? `${story.price} · Preview before payment`}</p>
              <div className={styles.proof}><Check size={15} aria-hidden="true" /> Guided questions. Documents built from your answers.</div>
            </div>
            <div ref={sceneRef} className={styles.scene} aria-hidden="true">
              <div ref={deviceRef} className={styles.device}>
                <div className={styles.screen}>
                  <div className={styles.browser}><LockKeyhole size={8} /> landlordheaven.co.uk</div>
                  <div className={styles.screenBody}>
                    <Image src="/images/logo.png" alt="" width={158} height={24} className={styles.logo} />
                    <span className={styles.eyebrow}>{story.eyebrow}</span>
                    <h3>{story.document}</h3>
                    <div ref={focusRef} className={styles.propertyPhoto}>
                      <Image src={story.photo} alt="" fill unoptimized className={styles.photo} onLoad={() => refreshRef.current()} onError={() => { photoFailed.current = true; refreshRef.current(); }} />
                    </div>
                    <div className={styles.steps}>{story.steps.map((step, index) => <div key={step}><span>{index + 1}</span>{step}</div>)}</div>
                    <div className={styles.document}><FileText size={23} /><div><strong>Prepared around your answers</strong><span>Review before payment</span></div></div>
                    <p className={styles.example}>Illustrative pack overview</p>
                  </div>
                </div>
              </div>
              <div ref={portalRef} className={styles.photoPortal}>
                <Image src={story.photo} alt="" fill unoptimized className={styles.photo} onLoad={() => refreshRef.current()} onError={() => { photoFailed.current = true; refreshRef.current(); }} />
              </div>
              <span className={styles.scrollCue}>Your next step, brought together <ArrowDown size={14} /></span>
              <span className={styles.finalCaption}>{story.document}</span>
            </div>
          </div>
        </div>
    </section>
  );
}
