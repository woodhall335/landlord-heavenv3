import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { TrackedLink } from '@/components/analytics/TrackedLink';
import { PRODUCTS } from '@/lib/pricing/products';

/** Contextual product links keep the guide useful and distinguish debt from possession. */
export function RentArrearsNextSteps({ sourcePath, mode = 'choose' }: { sourcePath: string; mode?: 'notice' | 'money' | 'choose' }) {
  const routes = [
    { key: 'notice_only', goal: 'I want possession of the property', title: 'Prepare a Section 8 notice', description: 'For England landlords whose next step is serving notice. Prepare the notice and service paperwork, then review the details before payment.', image: '/images/blog/heroes/lh-blog-product-notice-wizard-v1.webp', alt: 'Section 8 notice preparation and service paperwork', href: '/products/notice-only', label: 'Section 8 notice generator', price: PRODUCTS.notice_only.displayPrice },
    { key: 'money_claim', goal: 'I want to recover the unpaid money', title: 'Prepare a rent arrears money claim', description: 'Bring the letter before claim, debt schedule and claim wording together. For tenant debt, including where the tenant has already left; this does not seek possession.', image: '/images/blog/heroes/lh-blog-product-money-claim-v1.webp', alt: 'Landlord money claim documents and rent arrears schedule', href: '/products/money-claim', label: 'Landlord money claim pack', price: PRODUCTS.money_claim.displayPrice },
  ].filter(route => mode === 'choose' || route.key === (mode === 'notice' ? 'notice_only' : 'money_claim'));
  return <section id="arrears-next-steps" data-arrears-next-steps={mode} className="not-prose my-8 scroll-mt-28" aria-label="Choose your next step for rent arrears">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6d28d9]">Your next step</p>
    <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#231833]">{mode === 'choose' ? 'Recover the money, or regain the property?' : mode === 'notice' ? 'Need to prepare your own Section 8 notice?' : 'Turn the arrears record into claim paperwork'}</h2>
    <p className="mt-3 text-sm leading-7 text-[#655b73]">{mode === 'choose' ? 'Choose the task you need help with. A money claim and a possession notice do different jobs.' : 'Read the guidance below, or inspect the preparation pack and its sample documents before you start.'}</p>
    <div className={`mt-5 grid gap-5 ${mode === 'choose' ? 'lg:grid-cols-2' : ''}`}>
      {routes.map(route => <article key={route.key} className={`overflow-hidden rounded-3xl border border-[#e8dff4] bg-[#fcfaff] shadow-sm ${mode !== 'choose' ? 'sm:grid sm:grid-cols-[0.4fr_0.6fr]' : ''}`}>
        <div className="relative min-h-44 bg-[#f4eef9]"><Image src={route.image} alt={route.alt} width={760} height={480} className="h-full w-full object-cover" sizes={mode === 'choose' ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 640px) 30vw, 100vw'} /></div>
        <div className="p-5 sm:p-6"><p className="text-xs font-semibold text-[#79549a]">{route.goal}</p><h3 className="mt-2 text-xl font-bold text-[#231833]">{route.title}</h3><p className="mt-3 text-sm leading-7 text-[#655b73]">{route.description}</p><p className="mt-3 text-sm font-semibold text-[#39234f]">{route.price} · Preview before payment</p>
          <TrackedLink href={`${route.href}?src=arrears_next_step`} pagePath={sourcePath} pageType={sourcePath.startsWith('/blog/') ? 'guide' : 'entry_page'} ctaLabel={route.label} ctaPosition="section" eventName="entry_page_primary_cta_click" routeIntent="arrears_next_step" product={route.key} className="mt-4 inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-[#6d28d9] hover:underline">{route.label}<ArrowRight size={16} aria-hidden="true" /></TrackedLink>
        </div>
      </article>)}
    </div>
    {mode === 'notice' ? <p className="mt-4 text-sm leading-7 text-[#655b73]">Already served notice and need court paperwork? <TrackedLink href="/products/complete-pack?src=arrears_next_step" pagePath={sourcePath} pageType="guide" ctaLabel="Explore possession claim preparation" ctaPosition="section" eventName="entry_page_secondary_cta_click" routeIntent="arrears_next_step" product="complete_pack" className="font-semibold text-[#6d28d9] hover:underline">Explore possession claim preparation with N5 and N119.</TrackedLink></p> : null}
  </section>;
}
