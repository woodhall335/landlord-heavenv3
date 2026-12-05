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
  const portalImageRef = useRef<HTMLImageElement>(null);
  const refreshRef = useRef<() => void>(() => {});
  const photoFailed = useRef(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, copy = copyRef.current;
    const scene = sceneRef.current, device = deviceRef.current, focus = focusRef.current, portal = portalRef.current, portalImage = portalImageRef.current;
    if (!track || !stage || !copy || !scene || !device || !focus || !portal || !portalImage) return;
    if (typeof window.matchMedia !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, mounted = true, nearby = true, enabled = false;
    let geometry: {
      left: number; top: number; right: number; bottom: number; radius: number;
      imageScale: number; imageX: number; imageY: number;
    } | null = null;
    let lastProgress = -1, lastLanding = -1;
    let pinTop = 92, distance = 1;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));

    // Zero velocity and acceleration at both ends avoids a visible stop at landing.
    const ease = (n: number) => n * n * n * (n * (n * 6 - 15) + 10);

    function draw() {
      frame = 0;
      if (!mounted || !device || !track || !scene) return;
      const p = enabled ? clamp((pinTop - track.getBoundingClientRect().top) / distance) : 1;
      if (p === lastProgress) return;
      lastProgress = p;
      const landing = ease(clamp((p - .1) / .74));
      // Keep the image layer at its full size. Only transforms and clipping change
      // during scrolling, so the phone interface and page layout stay stationary.
      if (geometry && portal && portalImage && enabled && landing !== lastLanding) {
        const { left, top, right, bottom, radius, imageScale, imageX, imageY } = geometry;
        portal.style.clipPath = `inset(${top * landing}px ${right * landing}px ${bottom * landing}px ${left * landing}px round ${radius * landing}px)`;
        portalImage.style.transform = `translate3d(${imageX * landing}px, ${imageY * landing}px, 0) scale(${1 + (imageScale - 1) * landing})`;
      }
      // Geometry is exact from 84%. Hold it, then crossfade identical crops.
      // Both scroll directions use the same timeline, including rapid reversals.
      if (portal) portal.style.opacity = String(enabled ? 1 - ease(clamp((p - .86) / .08)) : 0);
      device.style.opacity = enabled ? String(ease(clamp((p - .46) / .28))) : '1';
      if (landing !== lastLanding) {
        track.style.setProperty('--reveal-progress', String(landing));
        track.dataset.tone = enabled && landing < .4 ? 'light' : 'dark';
        lastLanding = landing;
      }
    }

    function configure() {
      frame = 0;
      if (!mounted || !track || !stage || !copy || !scene || !device || !focus || !portal || !portalImage) return;
      // Clear legacy inline geometry when the development preview refreshes.
      for (const property of ['width', 'height', 'transform', 'border-radius']) portal.style.removeProperty(property);
      portalImage.style.removeProperty('will-change');
      const header = document.querySelector<HTMLElement>('header.site-header');
      pinTop = Math.max(0, header?.getBoundingClientRect().bottom ?? 80);
      const dock = document.querySelector<HTMLElement>('[data-product-mobile-dock]');
      const dockHeight = dock && getComputedStyle(dock).display !== 'none' ? dock.getBoundingClientRect().height : 0;
      const available = window.innerHeight - pinTop - dockHeight;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      // Desktop browser zoom and laptop toolbars can leave less vertical space.
      // Adapt the copy before measuring it instead of disabling every reveal.
      track.dataset.compact = !mobile && available < 640 ? 'true' : 'false';
      const copyHeight = copy.getBoundingClientRect().height;
      // A hidden lazy image may not load yet; the phone uses the same photo.
      const sourceImage = portalImage.naturalWidth > 0 ? portalImage : focus.querySelector<HTMLImageElement>('img');
      const imageReady = Boolean(sourceImage?.naturalWidth && sourceImage.naturalHeight);
      enabled = !preference.matches && !photoFailed.current && imageReady && available >= (mobile ? copyHeight + 240 : Math.max(320, copyHeight + 24));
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
      if (a.width > 0 && a.height > 0 && sourceImage?.naturalWidth && sourceImage.naturalHeight) {
        const sceneWidth = b.width, sceneHeight = b.height;
        const sourceScale = Math.max(sceneWidth / sourceImage.naturalWidth, sceneHeight / sourceImage.naturalHeight);
        const targetScale = Math.max(a.width / sourceImage.naturalWidth, a.height / sourceImage.naturalHeight);
        const imageScale = targetScale / sourceScale;
        const [objectX, objectY] = getComputedStyle(portalImage).objectPosition.split(' ').map((value) => parseFloat(value) / 100);
        const left = a.left - b.left, top = a.top - b.top;
        geometry = {
          left, top, right: sceneWidth - left - a.width, bottom: sceneHeight - top - a.height,
          radius: 10 * width / baseWidth, imageScale,
          imageX: left + (a.width - sceneWidth * imageScale) * (Number.isFinite(objectX) ? objectX : .5),
          imageY: top + (a.height - sceneHeight * imageScale) * (Number.isFinite(objectY) ? objectY : .5),
        };
      } else {
        geometry = null;
        enabled = false;
        track.dataset.motion = 'off';
      }
      lastProgress = -1;
      lastLanding = -1;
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
    const dock = document.querySelector('[data-product-mobile-dock]');
    if (dock) resize?.observe(dock);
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
        <div ref={trackRef} className={styles.track} data-motion="off" data-compact="false" data-format="phone" data-variant={story.variant}>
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
                <Image ref={portalImageRef} src={story.photo} alt="" fill unoptimized className={styles.photo} onLoad={() => refreshRef.current()} onError={() => { photoFailed.current = true; refreshRef.current(); }} />
              </div>
              <span className={styles.scrollCue}>Your next step, brought together <ArrowDown size={14} /></span>
              <span className={styles.finalCaption}>{story.document}</span>
            </div>
          </div>
        </div>
    </section>
  );
}
