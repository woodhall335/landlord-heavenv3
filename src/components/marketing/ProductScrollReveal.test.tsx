/** @vitest-environment jsdom */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ProductScrollReveal } from './ProductScrollReveal';
import { getProductRevealStory } from '@/lib/marketing/product-scroll-reveals';

vi.mock('next/image', () => ({
  default: ({ fill, unoptimized, ...props }: React.ComponentProps<'img'> & { fill?: boolean; unoptimized?: boolean }) => {
    void fill; void unoptimized;
    return <img {...props} />;
  },
}));
vi.mock('@/components/analytics/TrackedLink', () => ({
  TrackedLink: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));

let reducedMotion = false;
beforeEach(() => {
  reducedMotion = false;
  document.body.innerHTML = '<header class="site-header"></header>';
  vi.stubGlobal('innerHeight', 600);
  vi.stubGlobal('innerWidth', 1280);
  vi.stubGlobal('matchMedia', vi.fn((query: string) => ({
    matches: query.includes('prefers-reduced-motion') && reducedMotion,
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1600);
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(900);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1280);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(508);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    if (this.matches('header.site-header')) return new DOMRect(0, 0, 1280, 92);
    if (this.className.toString().includes('copy')) return new DOMRect(0, 0, 600, 429);
    if (this.className.toString().includes('propertyPhoto')) return new DOMRect(970, 200, 200, 110);
    return new DOMRect(0, 0, 1280, 508);
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

function renderReveal() {
  const { container } = render(<ProductScrollReveal story={getProductRevealStory('/products/notice-only')!} />);
  return container.querySelector<HTMLElement>('[data-motion]')!;
}

describe('desktop reveal viewport regression', () => {
  it('animates in a 1280 by 600 laptop viewport with 508px below the header', () => {
    const track = renderReveal();
    expect(track.dataset.compact).toBe('true');
    expect(track.dataset.motion).toBe('on');
  });
  it('uses the regular layout in a tall desktop viewport', () => {
    vi.stubGlobal('innerHeight', 1000);
    const track = renderReveal();
    expect(track.dataset.compact).toBe('false');
    expect(track.dataset.motion).toBe('on');
  });
  it('continues to respect reduced motion on shorter desktops', () => {
    reducedMotion = true;
    expect(renderReveal().dataset.motion).toBe('off');
  });
  it('keeps a static accessible section when the window genuinely cannot fit the content', () => {
    vi.stubGlobal('innerHeight', 350);
    expect(renderReveal().dataset.motion).toBe('off');
  });
});
