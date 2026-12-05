import { ProductScrollReveal } from '@/components/marketing/ProductScrollReveal';
import { getProductRevealStory } from '@/lib/marketing/product-scroll-reveals';
import type { Metadata } from 'next';
import Link from 'next/link';
import { HeaderConfig } from '@/components/layout/HeaderConfig';
import { RentIncreaseBridge } from '@/components/marketing/CommercialBridge';
import { GoldenPackProof } from '@/components/marketing/GoldenPackProof';
import { UniversalHero } from '@/components/landing/UniversalHero';
import { RentIncreaseChallengeChecker } from '@/components/tools/rent-checker';
import { FAQSection } from '@/components/seo/FAQSection';
import { RelatedLinks } from '@/components/seo/RelatedLinks';
import { SeoLandingWrapper } from '@/components/seo/SeoLandingWrapper';
import { Container } from '@/components/ui/Container';
import { getGoldenPackProofData } from '@/lib/marketing/golden-pack-proof';
import { getCanonicalUrl } from '@/lib/seo';
import { articleSchema, breadcrumbSchema, faqPageSchema, StructuredData } from '@/lib/seo/structured-data';
import type { RentIncreaseGuidePage, RentIncreaseGuideSection } from './content';

export function getRentIncreaseGuideMetadata(config: RentIncreaseGuidePage): Metadata {
  const canonical = getCanonicalUrl(config.path);

  return {
    title: config.metaTitle,
    description: config.metaDescription,
    keywords: [
      config.primaryKeyword,
      config.intentLabel,
      config.heroTitle,
      'section 13',
      'form 4a',
      'rent increase england',
      'section 13 notice',
      'form 4a rent increase',
      'market rent evidence',
      'tenant challenge rent increase',
      'landlord rent increase notice',
      'section 13 tribunal',
    ],
    alternates: { canonical },
    openGraph: {
      title: config.metaTitle,
      description: config.metaDescription,
      url: canonical,
      type: 'article',
    },
  };
}

function CtaBand({
  title,
  sourcePage,
  ctaPosition,
}: {
  title: string;
  sourcePage: string;
  ctaPosition: 'top' | 'mid' | 'bottom';
}) {
  return (
    <RentIncreaseBridge sourcePage={sourcePage} ctaPosition={ctaPosition} headline={title} />
  );
}

function SectionCard({ section }: { section: RentIncreaseGuideSection }) {
  return (
    <article id={section.id} className="scroll-mt-24 rounded-2xl border border-[#E6DBFF] bg-white p-6 md:p-8">
      <h2 className="text-3xl font-bold text-[#2a2161]">{section.title}</h2>
      <div className="mt-5 space-y-5 text-gray-700">
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className="leading-8">
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}

export function RentIncreaseGuidePageView({ config }: { config: RentIncreaseGuidePage }) {
  const canonical = getCanonicalUrl(config.path);
  const guideHubUrl = getCanonicalUrl(config.slug === 'hub' ? config.path : '/rent-increase');
  const sampleProof = config.samplePackKey ? getGoldenPackProofData(config.samplePackKey) : null;
  const jumpLinks = [
    { href: '#quick-answer', label: 'Quick answer' },
    ...config.sections.map((section) => ({ href: `#${section.id}`, label: section.title })),
    { href: '#faqs', label: 'FAQs' },
    { href: '#final-cta', label: 'Next steps' },
  ];

  return (
    <div className="min-h-screen bg-[#fcfaff]">
      <SeoLandingWrapper
        pagePath={config.path}
        pageTitle={config.metaTitle}
        pageType="guide"
        jurisdiction="england"
      />
      <HeaderConfig mode="autoOnScroll" />

      <StructuredData
        data={articleSchema({
          headline: config.heroTitle,
          description: config.metaDescription,
          url: canonical,
          datePublished: '2026-04-09',
          dateModified: config.slug === 'form-4a-guide' ? '2026-06-01' : '2026-04-09',
        })}
      />
      <StructuredData data={faqPageSchema(config.faqs)} />
      <StructuredData
        data={breadcrumbSchema([
          { name: 'Home', url: 'https://landlordheaven.co.uk' },
          { name: 'Rent Increase Guide', url: guideHubUrl },
          { name: config.heroTitle, url: canonical },
        ])}
      />

      <UniversalHero
        title={config.heroTitle}
        subtitle={config.heroSubtitle}
        primaryCta={{
          label: 'Check rent increase risk',
          href:
            config.slug === 'form-4a-guide'
              ? '#rent-increase-checker'
              : '/tools/rent-increase-challenge-checker',
        }}
        secondaryCta={config.secondaryCta}
        mediaSrc={config.heroImage}
        mediaAlt={config.heroAlt}
        showReviewPill
        showTrustPositioningBar
      >
        <ul className="mt-6 space-y-2 text-sm text-white/90 md:text-base">
          {config.heroBullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </UniversalHero>

      {config.path === '/products/rent-increase' ? <ProductScrollReveal story={{ ...getProductRevealStory('/products/section-13-standard')!, pagePath: config.path }} /> : null}

      <section className="border-b border-[#E6DBFF] bg-white py-8">
        <Container>
          <nav
            aria-labelledby="guide-links-heading"
            className="mx-auto max-w-5xl rounded-2xl border border-[#E6DBFF] bg-white p-6"
          >
            <h2 id="guide-links-heading" className="text-2xl font-semibold text-[#2a2161]">
              In This Guide
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {jumpLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-lg border border-[#E6DBFF] px-4 py-3 text-primary hover:bg-[#F8F4FF]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        </Container>
      </section>

      <section id="quick-answer" className="bg-white py-12">
        <Container>
          <div className="mx-auto max-w-5xl space-y-8">
            <article className="rounded-2xl border border-[#E6DBFF] bg-[#FCFAFF] p-6 md:p-8">
              <h2 className="text-3xl font-bold text-[#2a2161]">Quick Answer</h2>
              <p className="mt-4 rounded-lg border border-[#D8C8FF] bg-white px-4 py-3 text-sm font-semibold text-[#4f2f89]">
                {config.introAngle}
              </p>
              {config.aboveFoldNote ? (
                <p className="mt-3 rounded-lg border border-[#CBB4FF] bg-[#F5EEFF] px-4 py-3 text-sm font-semibold text-[#422575]">
                  {config.aboveFoldNote}
                </p>
              ) : null}
              {config.jurisdictionNote ? (
                <p className="mt-3 rounded-lg border border-[#E6DBFF] bg-white px-4 py-3 text-sm text-[#5a3a94]">
                  {config.jurisdictionNote}
                </p>
              ) : null}
              <div className="mt-5 space-y-5 text-gray-700">
                {config.slug === 'form-4a-guide' ? (
                  <p className="leading-8">
                    If you are ready to serve the notice after checking the rules,{' '}
                    <Link href="/products/section-13-standard" className="font-semibold text-primary hover:underline">
                      create your Section 13 rent increase notice
                    </Link>{' '}
                    with the Supported Rent Increase Pack. If the tenant is likely to challenge,{' '}
                    <Link href="/products/section-13-defence" className="font-semibold text-primary hover:underline">
                      prepare for a rent challenge
                    </Link>{' '}
                    instead.
                  </p>
                ) : null}
                {config.quickAnswer.map((paragraph) => (
                  <p key={paragraph} className="leading-8">
                    {paragraph}
                  </p>
                ))}
              </div>
            </article>

            <article className="rounded-2xl border border-[#E6DBFF] bg-white p-6 md:p-8">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Route fit and proof
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#2a2161]">
                Use this rent increase route when the proposed figure needs to stand up
              </h2>
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                <div className="rounded-xl border border-[#E6DBFF] bg-[#FCFAFF] p-4">
                  <h3 className="font-semibold text-[#2a2161]">When it fits</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    Use this page when the property is in England, the rent increase depends on
                    Section 13 or Form 4A timing, and you need to decide whether the Standard or
                    Defence route is safer.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E6DBFF] bg-[#FCFAFF] p-4">
                  <h3 className="font-semibold text-[#2a2161]">What to check</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    Check market evidence, proposed start date, service method, current tenancy
                    position, tenant challenge risk, and whether your comparables are strong enough.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E6DBFF] bg-[#FCFAFF] p-4">
                  <h3 className="font-semibold text-[#2a2161]">Next action</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    Start with the free checker, preview the sample proof where shown, then prepare
                    the rent increase pack that matches the risk level before you serve the notice.
                  </p>
                </div>
              </div>
            </article>

            {config.slug === 'form-4a-guide' ? (
              <RentIncreaseChallengeChecker
                mode="embedded"
                sourcePage={config.path}
                ctaPosition="top"
                introTitle="Check if your Form 4A rent is likely to be challenged"
                introCopy="Enter the proposed rent before you prepare the form. The checker reviews the market range, evidence strength, and challenge risk before recommending the Standard or Defence Section 13 route."
              />
            ) : (
              <CtaBand
                title={
                  config.slug === 'section-13-notice'
                    ? 'Check the rent first, then choose the Section 13 route'
                    : 'Before you serve a rent increase, check if it is supportable'
                }
                sourcePage={config.path}
                ctaPosition="top"
              />
            )}

            {sampleProof ? <GoldenPackProof data={sampleProof} /> : null}

            {config.sections.map((section, index) => (
              <div key={section.id} className="space-y-8">
                <SectionCard section={section} />
                {index === 2 ? (
                  <CtaBand
                    title={config.midCtaTitle}
                    sourcePage={config.path}
                    ctaPosition="mid"
                  />
                ) : null}
              </div>
            ))}

            <section id="final-cta">
              <CtaBand
                title={config.finalCtaTitle}
                sourcePage={config.path}
                ctaPosition="bottom"
              />
            </section>
          </div>
        </Container>
      </section>

      <section id="faqs" className="bg-[#f7f2ff] py-12">
        <Container>
          <div className="mx-auto max-w-5xl">
            <FAQSection
              faqs={config.faqs}
              title="FAQs for landlords"
              showContactCTA={false}
              variant="white"
              includeSchema={false}
            />
          </div>
        </Container>
      </section>

      <section className="bg-[#f3eeff] py-12">
        <Container>
          <div className="mx-auto max-w-5xl">
            <RelatedLinks
              title="Related Rent Increase Pages"
              links={config.relatedLinks.map((link) => ({
                href: link.href,
                title: link.label,
                description: 'Read the next page in the Section 13 rent increase journey.',
                icon: 'legal',
                type: 'guide',
              }))}
            />
          </div>
        </Container>
      </section>
    </div>
  );
}

