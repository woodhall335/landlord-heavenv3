import { ProductScrollReveal } from '@/components/marketing/ProductScrollReveal';
import { getProductRevealStory } from '@/lib/marketing/product-scroll-reveals';

export function Section8NoticeReveal() {
  const story = getProductRevealStory('/products/notice-only')!;
  const wizard = new URL(story.href, 'https://landlordheaven.co.uk');
  wizard.searchParams.set('src', 'homepage_section8_reveal');
  return <ProductScrollReveal homepage story={{
    ...story, pagePath: '/', title: 'Prepare your Section 8 notice.',
    description: 'Tell us about your tenancy. Follow guided checks and preview your notice before payment.',
    href: `${wizard.pathname}?${wizard.searchParams.toString()}`,
  }} />;
}
