'use client';

import Image from 'next/image';
import { ArrowDown, ArrowRight, FileText, LockKeyhole, ListChecks, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { TrackedLink } from '@/components/analytics/TrackedLink';
import { getProductRevealFollowup, type ProductRevealStory } from '@/lib/marketing/product-scroll-reveals';
import { getProductRevealFrame } from '@/lib/marketing/product-reveal-timeline';
import styles from './ProductScrollReveal.module.css';

const STAGE_LABELS = ['Your next step', 'Guided questions', 'Review details', 'Pack preview'];

/** A page-scroll reveal. The CTA and copy never depend on completing the animation. */
export function ProductScrollReveal({ story, homepage = false }: { story: ProductRevealStory; homepage?: boolean }) {
  const baseWidth = 235;
  const baseHeight = 550;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyContentRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const paneRefs = useRef<Array<HTMLDivElement | null>>([]);
  const captionRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const deviceRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLDivElement>(null);
  const photoImageRef = useRef<HTMLImageElement>(null);
  const refreshRef = useRef<() => void>(() => {});
  const photoFailed = useRef(false);

  useEffect(() => {
    const track = trackRef.current, stage = stageRef.current, copy = copyRef.current;
    const copyContent = copyContentRef.current;
    const scene = sceneRef.current, device = deviceRef.current, focus = focusRef.current, photoImage = photoImageRef.current;
    if (!track || !stage || !copy || !scene || !device || !focus || !photoImage) return;
    if (typeof window.matchMedia !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, mounted = true, nearby = true, enabled = false;
    let geometry: {
      sourceWidth: number; sourceHeight: number; naturalWidth: number; naturalHeight: number;
      deviceLeft: number; deviceTop: number; screenOffsetX: number; screenOffsetY: number;
      screenWidth: number; screenHeight: number; baseScale: number;
      startScale: number; startX: number; startY: number; objectX: number; objectY: number;
      copyRight: number; copyBottom: number; mobile: boolean;
    } | null = null;
    let lastProgress = -1, lastLanding = -1, lastScene = -1;
    let pinTop = 92, distance = 1;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));

    function draw() {
      frame = 0;
      if (!mounted || !device || !track || !scene) return;
      const p = enabled ? clamp((pinTop - track.getBoundingClientRect().top) / distance) : 1;
      if (p === lastProgress) return;
      lastProgress = p;
      const pose = getProductRevealFrame(p);
      const landing = pose.launch;
      let clearance = 1;
      if (geometry && enabled && photoImage) {
        const g = geometry;
        const scale = g.startScale + (1 - g.startScale) * landing;
        const x = g.startX * (1 - landing), y = g.startY * (1 - landing);
        const phoneLeft = g.deviceLeft + x, phoneTop = g.deviceTop + y;
        clearance = g.mobile ? clamp((phoneTop - g.copyBottom - 12) / 24) : clamp((phoneLeft - g.copyRight) / 32);
        if (landing !== lastLanding) {
          // One physical phone moves with its photograph. There is no floating
          // image overlay and no transparent destination phone behind it.
          device.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
          const screenX = phoneLeft + g.screenOffsetX * scale;
          const screenY = phoneTop + g.screenOffsetY * scale;
          const visibleLeft = Math.max(0, screenX), visibleTop = Math.max(0, screenY);
          const visibleRight = Math.min(g.sourceWidth, screenX + g.screenWidth * scale);
          const visibleBottom = Math.min(g.sourceHeight, screenY + g.screenHeight * scale);
          const visibleWidth = Math.max(1, visibleRight - visibleLeft), visibleHeight = Math.max(1, visibleBottom - visibleTop);
          const fit = Math.max(visibleWidth / g.naturalWidth, visibleHeight / g.naturalHeight);
          const imageLeft = visibleLeft + (visibleWidth - g.naturalWidth * fit) * g.objectX;
          const imageTop = visibleTop + (visibleHeight - g.naturalHeight * fit) * g.objectY;
          const screenScale = g.baseScale * scale;
          photoImage.style.transform = `translate3d(${(imageLeft - screenX) / screenScale}px, ${(imageTop - screenY) / screenScale}px, 0) scale(${fit / screenScale})`;
          lastLanding = landing;
        }
      } else {
        device.style.transform = 'none';
      }
      device.style.opacity = '1';
      const copyOpacity = pose.tone === 'dark' && enabled ? Math.min(pose.copyOpacity, clearance) : pose.copyOpacity;
      if (copyContent) {
        copyContent.style.opacity = String(copyOpacity);
        copyContent.style.transform = `translate3d(0, ${(pose.tone === 'light' ? -8 : 8) * (1 - copyOpacity)}px, 0)`;
      }
      const messageProgress = enabled ? Math.max(0, Math.min(1, (p - .54) / .08)) : 0;
      const messageMix = messageProgress * messageProgress * (3 - 2 * messageProgress);
      messageRefs.current.forEach((message, index) => {
        if (!message) return;
        const opacity = index === 0 ? 1 - messageMix : messageMix;
        message.style.opacity = String(opacity);
        message.style.transform = `translate3d(0, ${(index === 0 ? -10 : 10) * (1 - opacity)}px, 0)`;
        message.setAttribute('aria-hidden', String(opacity < .5));
      });
      track.style.setProperty('--intro-scrim', String(pose.introScrim));
      track.style.setProperty('--details-opacity', String(pose.detailsOpacity));
      track.style.setProperty('--phone-progress', String(p >= .38 ? 1 : 0));
      if (track.dataset.tone !== pose.tone) track.dataset.tone = pose.tone;
      for (let i = 0; i < paneRefs.current.length; i++) {
        const pane = paneRefs.current[i];
        if (pane) {
          pane.style.opacity = String(pose.scenes[i]);
          pane.style.transform = `translate3d(0, ${pose.offsets[i]}px, 0)`;
        }
      }
      if (pose.scene !== lastScene) {
        track.dataset.scene = String(pose.scene);
        if (captionRef.current) captionRef.current.textContent = STAGE_LABELS[pose.scene];
        lastScene = pose.scene;
      }
    }

    function configure() {
      frame = 0;
      if (!mounted || !track || !stage || !copy || !scene || !device || !focus || !photoImage) return;
      // Re-measure the unscaled phone after a viewport or font change.
      device.style.transform = 'none';
      if (copyContent) copyContent.style.transform = 'none';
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
      const sourceImage = photoImage;
      const imageReady = Boolean(sourceImage?.naturalWidth && sourceImage.naturalHeight);
      enabled = !preference.matches && !photoFailed.current && imageReady && available >= (mobile ? copyHeight + 240 : Math.max(320, copyHeight + 24));
      const stageHeight = Math.max(1, available);
      distance = Math.max(1, stageHeight * 2.6);
      track.style.setProperty('--notice-pin-top', `${pinTop}px`);
      track.style.setProperty('--notice-stage-height', `${stageHeight}px`);
      track.style.setProperty('--notice-scroll-distance', `${distance}px`);
      track.dataset.motion = enabled ? 'on' : 'off';

      // Measure the final layout first, including the responsive screen inside the device.
      device.style.transform = 'none';
      const phoneAreaHeight = mobile && enabled ? Math.max(1, scene.clientHeight - copyHeight - 45) : scene.clientHeight;
      const width = Math.min(300, scene.clientWidth * (mobile ? .6 : .3), phoneAreaHeight * (mobile && enabled ? .95 : !mobile && available < 640 ? .84 : .87) * baseWidth / baseHeight);
      const height = width * baseHeight / baseWidth;
      const left = mobile ? (scene.clientWidth - width) / 2 : scene.clientWidth * .75 - width / 2;
      const top = mobile && enabled ? copyHeight + 12 : (scene.clientHeight - height) / 2;
      device.style.width = `${width}px`;
      device.style.height = `${height}px`;
      device.style.left = `${left}px`;
      device.style.top = `${top}px`;
      device.style.setProperty('--notice-screen-scale', String(width / baseWidth));
      const a = focus.getBoundingClientRect(), b = scene.getBoundingClientRect();
      if (a.width > 0 && a.height > 0 && sourceImage?.naturalWidth && sourceImage.naturalHeight) {
        const sceneWidth = b.width, sceneHeight = b.height;
        const deviceBounds = device.getBoundingClientRect();
        const copyBounds = copyContent?.getBoundingClientRect();
        const startScale = Math.max(sceneWidth / a.width, sceneHeight / a.height) * 1.025;
        const [objectX, objectY] = getComputedStyle(photoImage).objectPosition.split(' ').map(value => parseFloat(value) / 100);
        const deviceLeft = deviceBounds.left - b.left, deviceTop = deviceBounds.top - b.top;
        const offsetX = a.left - deviceBounds.left, offsetY = a.top - deviceBounds.top;
        geometry = {
          sourceWidth: sceneWidth, sourceHeight: sceneHeight,
          naturalWidth: sourceImage.naturalWidth, naturalHeight: sourceImage.naturalHeight,
          deviceLeft, deviceTop, screenOffsetX: offsetX, screenOffsetY: offsetY,
          screenWidth: a.width, screenHeight: a.height, baseScale: width / baseWidth,
          startScale, startX: sceneWidth / 2 - deviceLeft - (offsetX + a.width / 2) * startScale,
          startY: sceneHeight / 2 - deviceTop - (offsetY + a.height / 2) * startScale,
          objectX: Number.isFinite(objectX) ? objectX : .5, objectY: Number.isFinite(objectY) ? objectY : .5,
          copyRight: (copyBounds?.right ?? 0) - b.left, copyBottom: (copyBounds?.bottom ?? 0) - b.top, mobile,
        };
        if (enabled) {
          photoImage.style.width = `${sourceImage.naturalWidth}px`;
          photoImage.style.height = `${sourceImage.naturalHeight}px`;
          photoImage.style.maxWidth = 'none';
          photoImage.style.right = 'auto';
          photoImage.style.bottom = 'auto';
        }
      } else {
        geometry = null;
        enabled = false;
        track.dataset.motion = 'off';
      }
      lastProgress = -1;
      lastLanding = -1;
      lastScene = -1;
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
  }, [baseWidth, baseHeight, story.key]);

  const walkthrough = story.walkthrough;
  const followup = getProductRevealFollowup(story);
  const browserBar = <div className={styles.browser}><LockKeyhole size={7} /> landlordheaven.co.uk</div>;

  return (
    <section id={homepage ? 'section8-notice-reveal' : `product-reveal-${story.key}`} className={styles.section} aria-labelledby={`product-reveal-heading-${story.key}`} data-product-reveal={story.key} data-reveal-version="phone-sequence-4">
      <div ref={trackRef} className={styles.track} data-motion="off" data-compact="false" data-format="phone" data-scene="3">
        <div ref={stageRef} className={styles.stage}>
          <div ref={copyRef} className={styles.copy}>
            <div ref={copyContentRef} className={styles.copyContent}>
              <div ref={el => { messageRefs.current[0] = el; }} className={styles.copyMessage} data-reveal-message="0">
                <p className="public-eyebrow">{story.eyebrow}</p>
                <h2 id={`product-reveal-heading-${story.key}`}>{story.title}</h2>
                <p className={styles.description}>{story.description}</p>
              </div>
              <div ref={el => { messageRefs.current[1] = el; }} className={styles.copyMessage} data-reveal-message="1" aria-hidden="true">
                <p className="public-eyebrow">{followup.eyebrow}</p>
                <h3>{followup.title}</h3>
                <p className={styles.description}>{followup.description}</p>
              </div>
            </div>
            <div className={styles.actions}>
              <TrackedLink href={story.href} pagePath={story.pagePath} pageType={homepage ? 'homepage' : 'product_page'} ctaLabel={story.cta} ctaPosition="section" eventName={homepage ? 'homepage_primary_cta_click' : 'entry_page_primary_cta_click'} routeIntent={homepage ? 'section8_scroll_reveal' : 'product_scroll_reveal'} product={story.key} className={`hero-btn-primary ${styles.cta}`}>
                {story.cta} <ArrowRight size={18} aria-hidden="true" />
              </TrackedLink>
              {story.secondary ? <TrackedLink className={styles.secondary} href={story.secondary.href} pagePath={story.pagePath} pageType="product_page" ctaLabel={story.secondary.label} ctaPosition="section" eventName="entry_page_secondary_cta_click" routeIntent="product_scroll_reveal" product={story.key}>{story.secondary.label} <ArrowRight size={15} aria-hidden="true" /></TrackedLink> : null}
              <p className={styles.price}>{story.priceNote ?? `${story.price} \u00b7 Preview before payment`}</p>
            </div>
          </div>
          <div ref={sceneRef} className={styles.scene} aria-hidden="true">
            <div ref={deviceRef} className={styles.device}>
              <div className={styles.screen}>
                <div ref={focusRef} className={styles.propertyPhoto} data-phone-screen>
                  <div ref={el => { paneRefs.current[0] = el; }} className={`${styles.pane} ${styles.coverPane}`} data-phone-scene="0">
                    <Image ref={photoImageRef} src={story.photo} alt="" fill unoptimized loading="eager" fetchPriority="low" className={styles.photo} onLoad={() => refreshRef.current()} onError={() => { photoFailed.current = true; refreshRef.current(); }} />
                    <div className={styles.coverShade} />
                    <div className={styles.coverDetails}>
                    <div className={styles.coverCopy}><span>Your next step</span><h3>{story.document}</h3><p>A clearer file, built from your details.</p></div></div>
                  </div>
                  <div ref={el => { paneRefs.current[1] = el; }} className={styles.pane} data-phone-scene="1">
                    {browserBar}<div className={styles.paneBody}><span className={styles.eyebrow}>01 / Guided preparation</span><h3>{walkthrough.questionTitle}</h3><p className={styles.paneIntro}>A clear question at each step.</p>
                      <div className={styles.fields}>{walkthrough.fields.map((field, i) => <div className={styles.field} key={field}><span>{field}</span><div className={styles.fieldPlaceholder} style={{ width: `${65 - i * 8}%` }} /><ChevronRight size={12} /></div>)}</div>
                      <div className={styles.smallButton}>Continue <ArrowRight size={12} /></div>
                    </div>
                  </div>
                  <div ref={el => { paneRefs.current[2] = el; }} className={styles.pane} data-phone-scene="2">
                    {browserBar}<div className={styles.paneBody}><span className={styles.eyebrow}>02 / Review the information</span><h3>{walkthrough.reviewTitle}</h3><p className={styles.paneIntro}>Keep the important details together.</p>
                      <div className={styles.checkRows}>{walkthrough.checks.map((check) => <div className={styles.checkRow} key={check}><ListChecks size={17} /><span>{check}</span><ChevronRight size={11} /></div>)}</div>
                      <div className={styles.reviewNote}>Review your answers and any flagged issues before continuing.</div>
                      <div className={styles.smallButton}>Continue to preview <ArrowRight size={12} /></div>
                    </div>
                  </div>
                  <div ref={el => { paneRefs.current[3] = el; }} className={styles.pane} data-phone-scene="3">
                    {browserBar}<div className={styles.paneBody}><span className={styles.eyebrow}>03 / Your document file</span><h3>{walkthrough.previewTitle}</h3><p className={styles.paneIntro}>See the paperwork you are preparing.</p>
                      <div className={styles.documents}>{walkthrough.documents.map((document) => <div className={styles.document} key={document}><FileText size={20} /><strong>{document}</strong><span>PDF</span></div>)}</div>
                      <div className={styles.smallButton}>Review your documents <ArrowRight size={12} /></div>
                    </div>
                  </div>
                  <span className={styles.example}>Illustrative walkthrough</span>
                </div>
              </div>
              <div className={styles.sensor} />
            </div>
            <span className={styles.scrollCue}>Scroll to explore <ArrowDown size={14} /></span>
            <div className={styles.sequenceProgress}><div className={styles.progressBars}>{STAGE_LABELS.map((label, i) => <span key={label} data-step={i} />)}</div><span ref={captionRef}>Pack preview</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
