'use client';

import Image from 'next/image';
import { ArrowDown, ArrowRight, Check, FileText, LockKeyhole } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { TrackedLink } from '@/components/analytics/TrackedLink';
import { Container } from '@/components/ui/Container';
import { PUBLIC_PRODUCT_DESCRIPTORS } from '@/lib/public-products';
import styles from './Section8NoticeReveal.module.css';

const descriptor = PUBLIC_PRODUCT_DESCRIPTORS.notice_only;
const wizard = new URL(descriptor.wizardHref, 'https://landlordheaven.co.uk');
wizard.searchParams.set('src', 'homepage_section8_reveal');
wizard.searchParams.set('jurisdiction', 'england');
const wizardHref = `${wizard.pathname}?${wizard.searchParams.toString()}`;
const photo = '/images/photography/section8-london-terraces.webp';

/** A page-scroll reveal. The CTA and copy never depend on completing the animation. */
export function Section8NoticeReveal() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLDivElement>(null);
  const refreshRef = useRef<() => void>(() => {});
  const photoFailed = useRef(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, copy = copyRef.current;
    const scene = sceneRef.current, device = deviceRef.current, focus = focusRef.current;
    if (!track || !stage || !copy || !scene || !device || !focus) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, mounted = true, nearby = true, enabled = false;
    let geometry: { scale: number; x: number; y: number } | null = null;
    let pinTop = 92, distance = 1;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));

    function draw() {
      frame = 0;
      if (!mounted || !device || !track || !scene) return;
      const p = enabled ? clamp((pinTop - track.getBoundingClientRect().top) / distance) : 1;
      const t = p * p * (3 - 2 * p);
      const scale = geometry && enabled ? geometry.scale + (1 - geometry.scale) * t : 1;
      const x = geometry && enabled ? geometry.x * (1 - t) : 0;
      const y = geometry && enabled ? geometry.y * (1 - t) : 0;
      device.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      scene.style.setProperty('--reveal-progress', String(p));
    }

    function configure() {
      frame = 0;
      if (!mounted || !track || !stage || !copy || !scene || !device || !focus) return;
      const header = document.querySelector<HTMLElement>('header.site-header');
      pinTop = Math.max(0, header?.getBoundingClientRect().bottom ?? 80) + 12;
      const available = window.innerHeight - pinTop - 16;
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      const copyHeight = copy.getBoundingClientRect().height;
      enabled = !preference.matches && !photoFailed.current && available >= (mobile ? copyHeight + 280 : Math.max(540, copyHeight + 32));
      const stageHeight = Math.min(700, available);
      distance = Math.max(1, stageHeight * .85);
      track.style.setProperty('--notice-pin-top', `${pinTop}px`);
      track.style.setProperty('--notice-stage-height', `${stageHeight}px`);
      track.style.setProperty('--notice-scroll-distance', `${distance}px`);
      track.dataset.motion = enabled ? 'on' : 'off';

      // Measure the final layout first, including the responsive screen inside the device.
      device.style.transform = 'none';
      const width = Math.min(260, scene.clientWidth * .54, scene.clientHeight * .88 * 235 / 505);
      const height = width * 505 / 235;
      const left = (scene.clientWidth - width) / 2, top = (scene.clientHeight - height) / 2;
      device.style.width = `${width}px`;
      device.style.height = `${height}px`;
      device.style.left = `${left}px`;
      device.style.top = `${top}px`;
      device.style.setProperty('--notice-screen-scale', String(width / 235));
      const a = focus.getBoundingClientRect(), b = device.getBoundingClientRect();
      if (a.width > 0 && a.height > 0) {
        const scale = Math.max(scene.clientWidth / a.width, scene.clientHeight / a.height) * 1.025;
        geometry = { scale, x: scene.clientWidth / 2 - left - (a.left - b.left + a.width / 2) * scale, y: scene.clientHeight / 2 - top - (a.top - b.top + a.height / 2) * scale };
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
  }, []);

  return (
    <section id="section8-notice-reveal" className={styles.section} aria-labelledby="section8-reveal-heading">
      <Container>
        <div ref={trackRef} className={styles.track} data-motion="off">
          <div ref={stageRef} className={styles.stage}>
            <div ref={copyRef} className={styles.copy}>
              <p className="public-eyebrow">Section 8 notices · England</p>
              <h2 id="section8-reveal-heading">Prepare your<br />Section 8 notice.</h2>
              <p className={styles.description}>Tell us about your tenancy. Follow guided checks and preview your notice before payment.</p>
              <TrackedLink
                href={wizardHref}
                pagePath="/"
                pageType="homepage"
                ctaLabel="Create my Section 8 notice"
                ctaPosition="section"
                eventName="homepage_primary_cta_click"
                routeIntent="section8_scroll_reveal"
                product="notice_only"
                className={`hero-btn-primary ${styles.cta}`}
              >
                Create my Section 8 notice <ArrowRight size={18} aria-hidden="true" />
              </TrackedLink>
              <p className={styles.price}>Preview before payment. Notice &amp; service pack {descriptor.priceLabel}.</p>
              <div className={styles.proof}><Check size={15} aria-hidden="true" /> Guided questions, grounds and service steps</div>
            </div>
            <div ref={sceneRef} className={styles.scene} aria-hidden="true">
              <div ref={deviceRef} className={styles.device}>
                <div className={styles.screen}>
                  <div className={styles.browser}><LockKeyhole size={8} /> landlordheaven.co.uk</div>
                  <div className={styles.screenBody}>
                    <Image src="/images/logo.png" alt="" width={158} height={24} className={styles.logo} />
                    <span className={styles.eyebrow}>SECTION 8 NOTICE · ENGLAND</span>
                    <h3>Your next step,<br />in focus.</h3>
                    <div ref={focusRef} className={styles.propertyPhoto}>
                      <Image src={photo} alt="" fill unoptimized className={styles.photo} onLoad={() => refreshRef.current()} onError={() => { photoFailed.current = true; refreshRef.current(); }} />
                    </div>
                    <div className={styles.steps}>
                      <div><span>1</span> Tenancy &amp; property details</div>
                      <div><span>2</span> Grounds &amp; notice checks</div>
                      <div><span>3</span> Review your notice</div>
                    </div>
                    <div className={styles.document}><FileText size={23} /><div><strong>Section 8 notice</strong><span>Built around your answers</span></div></div>
                    <p className={styles.example}>Illustrative website preview</p>
                  </div>
                </div>
              </div>
              <span className={styles.scrollCue}>From your property to your notice <ArrowDown size={14} /></span>
              <span className={styles.finalCaption}>One guided notice &amp; service file.</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
