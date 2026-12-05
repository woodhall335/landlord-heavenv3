import { describe, expect, it } from 'vitest';
import { PUBLIC_PRODUCT_DESCRIPTORS } from '@/lib/public-products';
import { getProductRevealStory, getRegionalTenancyReveal, getAssistedRevealStory } from './product-scroll-reveals';

describe('product reveal destinations', () => {
  for (const descriptor of Object.values(PUBLIC_PRODUCT_DESCRIPTORS)) {
    it(`keeps ${descriptor.key} linked to its own purchase route and current price`, () => {
      const story = getProductRevealStory(descriptor.landingHref)!;
      expect(story.key).toBe(descriptor.key);
      expect(story.price).toBe(descriptor.priceLabel);
      if (descriptor.key === 'ast') {
        expect(story.href).toBe('#tenancy-product-options');
      } else if (descriptor.key === 'england_standard_tenancy_agreement') {
        expect(story.href).toBe('#choose-jurisdiction');
      } else {
        const expected = new URL(descriptor.wizardHref, 'https://landlordheaven.co.uk');
        const actual = new URL(story.href, expected.origin);
        expect(actual.pathname).toBe(expected.pathname);
        expect(actual.searchParams.get('product')).toBe(expected.searchParams.get('product'));
        expect(actual.searchParams.get('type')).toBe(expected.searchParams.get('type'));
        expect(actual.searchParams.get('jurisdiction')).toBe('england');
        expect(actual.searchParams.get('src')).toBe('product_scroll_reveal');
      }
    });
  }
  it('does not add sales animations to unrelated SEO routes', () => {
    expect(getProductRevealStory('/section-8-notice')).toBeUndefined();
    expect(getProductRevealStory('/products/nonexistent')).toBeUndefined();
  });
  it('keeps complete-pack court paperwork distinct from notice-only service paperwork', () => {
    const notice = getProductRevealStory('/products/notice-only')!;
    const court = getProductRevealStory('/products/complete-pack')!;
    expect(court.photo).not.toBe(notice.photo);
    expect(court.steps.join(' ')).toContain('N119');
    expect(notice.steps.join(' ')).not.toContain('N119');
    expect(court.price).not.toBe(notice.price);
  });
  it('preserves a regional registry route including its contract type', () => {
    const href = '/wizard/flow?type=tenancy_agreement&jurisdiction=wales&agreement_type=periodic_standard_occupation_contract';
    expect(getRegionalTenancyReveal('wales', '/wales-tenancy-agreement-template', href, '£14.99').href).toBe(href);
  });
  it('takes assisted customers to consultation rather than a self-serve purchase', () => {
    const story = getAssistedRevealStory('possession', '/possession-claim-assisted-prep', '/assisted-prep/start?service=possession');
    expect(story.href).toBe('/assisted-prep/start?service=possession');
    expect(story.priceNote).toContain('Scope confirmed before payment');
    expect(story.description).toContain('not legal representation');
  });
});
