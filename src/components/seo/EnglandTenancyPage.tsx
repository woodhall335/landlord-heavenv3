import { ProductScrollReveal } from '@/components/marketing/ProductScrollReveal';
import { getProductRevealStory } from '@/lib/marketing/product-scroll-reveals';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck2,
  FileCheck2,
  FileText,
  GraduationCap,
  Home,
  KeyRound,
  ListChecks,
  MapPin,
  Settings2,
  ShieldCheck,
  UsersRound,
  Wrench,
} from 'lucide-react';
import { RiCheckboxCircleLine } from 'react-icons/ri';
import { UniversalHero } from '@/components/landing/UniversalHero';
import { ProductPageTracker } from '@/components/analytics/ProductPageTracker';
import { TrackedLink } from '@/components/analytics/TrackedLink';
import { FAQSection } from '@/components/seo/FAQSection';
import { SeoPageContextPanel } from '@/components/seo/SeoPageContextPanel';
import { Container } from '@/components/ui/Container';
import type {
  ProductSalesBreakdownItem,
  ProductSalesCard,
  ProductSalesStep,
} from '@/lib/marketing/product-sales-content';

interface EnglandTenancyFaq {
  question: string;
  answer: string;
}

interface EnglandTenancyPackHighlight {
  title: string;
  description: string;
  supportingLabel?: string;
}

interface EnglandTenancyRouteCard {
  title: string;
  description: string;
  href: string;
  ctaLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
  price?: string;
  details?: Array<{
    label: string;
    body: string;
  }>;
}

type EnglandTenancyCtaIcon =
  | 'calendar'
  | 'document'
  | 'graduation'
  | 'home'
  | 'key'
  | 'location'
  | 'management'
  | 'rules'
  | 'shield'
  | 'users'
  | 'validation'
  | 'repairs';

interface EnglandTenancyCtaVisual {
  eyebrow: string;
  highlightedText: string;
  artworkSrc: string;
  artworkAlt: string;
  features: Array<{
    icon: EnglandTenancyCtaIcon;
    title: string;
    body: string;
  }>;
}

interface EnglandTenancySalesContent {
  packIntro?: ReactNode;
  defaultPackItems?: ProductSalesBreakdownItem[];
  conditionalPackItems?: ProductSalesBreakdownItem[];
  conditionalTitle?: string;
  conditionalIntro?: ReactNode;
  sampleProof?: ReactNode;
  showPackBreakdown?: boolean;
  whyYouNeedThis: {
    title: string;
    intro: ReactNode;
    cards: ProductSalesCard[];
  };
  howThisHelps: {
    title: string;
    intro: ReactNode;
    cards: ProductSalesCard[];
  };
  howItWorks: {
    title: string;
    intro: ReactNode;
    steps: ProductSalesStep[];
    imageSrc?: string;
    imageAlt?: string;
    imageFit?: 'cover' | 'contain';
    imagePadding?: boolean;
  };
  ctaTitle: string;
  ctaBody: ReactNode;
  ctaVisual?: EnglandTenancyCtaVisual;
}

interface EnglandTenancyPageProps {
  pagePath?: string;
  title: string;
  subtitle: ReactNode;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  legacyNotice?: string;
  introTitle: string;
  introBody: ReactNode[];
  highlights: string[];
  compliancePoints: string[];
  keywordTargets?: string[];
  idealFor?: string[];
  notFor?: string[];
  packHighlights?: EnglandTenancyPackHighlight[];
  routeComparison?: EnglandTenancyRouteCard[];
  faqs?: EnglandTenancyFaq[];
  finalCtaBody?: ReactNode;
  salesContent?: EnglandTenancySalesContent;
  workflowImageLink?: {
    href: string;
    desktopSrc: string;
    mobileSrc: string;
    alt: string;
    width: number;
    height: number;
  };
  workflowSection?: ReactNode;
  showFitGuidance?: boolean;
  showCoverageSummary?: boolean;
  showVisualCtaPrimaryArrow?: boolean;
  heroPreTitleLabel?: string;
  heroBadge?: string;
  heroTrustText?: string;
  heroFeature?: string;
  heroMediaSrc?: string;
  heroMediaAlt?: string;
  showHeroTrustPositioningBar?: boolean;
  heroTrustPositioningHeadline?: string;
  afterHero?: ReactNode;
  productAnalytics?: {
    productId: string;
    productName: string;
    priceLabel: string;
    routeIntent?: string;
  };
}

const tenancyPositioningCards = [
  {
    title: 'Compared with a wording-only download',
    body:
      'A static download gives you a document to edit. Landlord Heaven asks for the property, occupier, rent, deposit, guarantor, and management facts, then builds the agreement and support pack around those answers.',
  },
  {
    title: 'Compared with using a solicitor',
    body:
      'A solicitor is the safer choice for complex dispute work. For routine tenancy setup, this fixed-price option gives landlords prepared documents without solicitor rates or delays.',
  },
  {
    title: 'Checked before preview',
    body:
      'The builder checks the agreement type, core tenancy facts, deposit and guarantor inputs where relevant, product fit, and setup details before the pack moves to preview.',
  },
] as const;

const tenancyCtaIcons: Record<EnglandTenancyCtaIcon, typeof FileText> = {
  calendar: CalendarCheck2,
  document: FileText,
  graduation: GraduationCap,
  home: Home,
  key: KeyRound,
  location: MapPin,
  management: Settings2,
  repairs: Wrench,
  rules: ListChecks,
  shield: ShieldCheck,
  users: UsersRound,
  validation: FileCheck2,
};

function RouteComparisonGrid({ routes }: { routes: EnglandTenancyRouteCard[] }) {
  const hasRichCards = routes.some(
    (route) => route.imageSrc || route.price || route.details?.length,
  );

  if (!hasRichCards) {
    return (
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {routes.map((route) => (
          <div
            key={route.title}
            className="flex h-full flex-col rounded-[1.8rem] border border-[#E5E8F0] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
          >
            <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">{route.title}</h3>
            <p className="mt-3 flex-1 text-base leading-7 text-[#546075]">{route.description}</p>
            <Link
              href={route.href}
              className="mt-5 inline-flex items-center text-sm font-semibold text-[#4A46C8] transition hover:text-[#2F2BA6]"
            >
              {route.ctaLabel || 'See agreement'}
            </Link>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
      {routes.map((route) => (
        <article
          key={route.title}
          className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#E8E1F8] bg-white shadow-[0_14px_34px_rgba(24,11,49,0.06)]"
        >
          {route.imageSrc ? (
            <div className="relative h-56 w-full overflow-hidden border-b border-[#E8E1F8]">
              <Image
                src={route.imageSrc}
                alt={route.imageAlt || route.title}
                fill
                sizes="(min-width: 1280px) 33vw, (min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-2xl font-semibold tracking-tight text-[#17142B]">
                {route.title}
              </h3>
              {route.price ? (
                <span className="rounded-full border border-[#D8C8FF] bg-[#F7F1FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#5E3E9A]">
                  {route.price}
                </span>
              ) : null}
            </div>
            {route.details?.length ? (
              <dl className="mt-5 flex-1 space-y-4 text-sm leading-7 text-[#4B5565] md:text-base">
                {route.details.map((detail) => (
                  <div key={`${route.title}-${detail.label}`}>
                    <dt className="font-semibold text-[#17142B]">{detail.label}</dt>
                    <dd>{detail.body}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 flex-1 text-base leading-7 text-[#4B5565]">{route.description}</p>
            )}
            <Link
              href={route.href}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#6D28D9] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B21B6]"
            >
              {route.ctaLabel || 'See agreement'}
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

function EnglandTenancyVisualCta({
  content,
  primaryCtaHref,
  primaryCtaLabel,
  secondaryCtaHref,
  secondaryCtaLabel,
  routes,
  showPrimaryCtaArrow,
}: {
  content: EnglandTenancySalesContent;
  primaryCtaHref: string;
  primaryCtaLabel: string;
  secondaryCtaHref?: string;
  secondaryCtaLabel?: string;
  routes: EnglandTenancyRouteCard[];
  showPrimaryCtaArrow: boolean;
}) {
  const visual = content.ctaVisual;

  if (!visual) return null;

  const highlightIndex = content.ctaTitle.indexOf(visual.highlightedText);
  const titleLead =
    highlightIndex >= 0 ? content.ctaTitle.slice(0, highlightIndex).trim() : content.ctaTitle;
  const titleHighlight = highlightIndex >= 0 ? visual.highlightedText : '';

  return (
    <section
      className="relative mt-12 isolate overflow-hidden rounded-[2.2rem] bg-[radial-gradient(circle_at_78%_36%,rgba(124,58,237,0.62),transparent_32%),linear-gradient(135deg,#170B35_0%,#281052_48%,#4514A1_100%)] text-white shadow-[0_30px_80px_rgba(46,29,86,0.34)]"
      data-tenancy-visual-cta
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(135deg,transparent_0%,transparent_48%,rgba(150,105,255,0.16)_48%,rgba(150,105,255,0.16)_62%,transparent_62%)]" />

      <div className="grid lg:min-h-[34rem] lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch">
        <div className="relative z-10 px-6 pb-8 pt-8 sm:px-9 sm:pt-10 lg:px-12 lg:py-12">
          <p className="inline-flex rounded-full border border-[#8D68E5]/60 bg-[#5C2DB2]/25 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#EEE7FF]">
            {visual.eyebrow}
          </p>
          <h2 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] lg:leading-[1.03]">
            <span className="block">{titleLead}</span>{' '}
            {titleHighlight ? (
              <span className="block bg-gradient-to-r from-[#E8D7FF] to-[#C49BFF] bg-clip-text text-transparent">
                {titleHighlight}
              </span>
            ) : null}
          </h2>
          <div className="mt-5 max-w-2xl text-base leading-7 text-[#E1DBF8] sm:text-lg sm:leading-8">
            {content.ctaBody}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {visual.features.map((feature) => {
              const Icon = tenancyCtaIcons[feature.icon];
              return (
                <div
                  key={feature.title}
                  className="flex min-h-20 items-center gap-3 rounded-2xl border border-white/20 bg-white/[0.07] p-3.5 backdrop-blur-sm"
                >
                  <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-[#B88BFF]" />
                  <span>
                    <strong className="block text-sm font-bold leading-5 text-white">
                      {feature.title}
                    </strong>
                    <span className="block text-xs leading-5 text-[#D8D0F2]">{feature.body}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href={primaryCtaHref}
              className={`hero-btn-primary relative inline-flex min-h-14 items-center justify-center rounded-xl px-5 py-3 text-center text-sm font-semibold sm:text-base ${showPrimaryCtaArrow ? 'pr-12' : ''}`}
            >
              {primaryCtaLabel}
              {showPrimaryCtaArrow ? (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute right-5 h-5 w-5 shrink-0"
                />
              ) : null}
            </Link>
            {secondaryCtaHref && secondaryCtaLabel ? (
              <Link
                href={secondaryCtaHref}
                className="inline-flex min-h-14 items-center justify-center rounded-xl border border-[#C9AEFF] bg-white/[0.06] px-5 py-3 text-center text-sm font-semibold text-white transition hover:border-white hover:bg-white/10 sm:text-base"
              >
                {secondaryCtaLabel}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="relative min-h-[23rem] overflow-hidden sm:min-h-[29rem] lg:min-h-full">
          <Image
            src={visual.artworkSrc}
            alt={visual.artworkAlt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-contain object-center p-3 sm:p-5 lg:p-2"
          />
        </div>
      </div>

      {routes.length ? (
        <div className="relative z-10 border-t border-white/15 px-6 py-6 sm:px-9 lg:px-12">
          <div className="flex items-center gap-5">
            <span className="h-px flex-1 bg-white/15" />
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#D8CDF5] sm:text-sm">
              Compare other England tenancy agreements
            </p>
            <span className="h-px flex-1 bg-white/15" />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
            {routes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] px-4 py-2 text-center text-sm font-medium leading-5 text-white transition hover:border-white/40 hover:bg-white/[0.14]"
              >
                {route.ctaLabel || route.title}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function EnglandTenancyPage({
  pagePath,
  title,
  subtitle,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  legacyNotice,
  introTitle,
  introBody,
  highlights,
  compliancePoints,
  keywordTargets = [],
  idealFor = [],
  notFor = [],
  packHighlights = [],
  routeComparison = [],
  faqs = [],
  finalCtaBody,
  salesContent,
  workflowImageLink,
  workflowSection,
  showFitGuidance = true,
  showCoverageSummary = true,
  showVisualCtaPrimaryArrow = true,
  heroPreTitleLabel = 'Landlord document preparation',
  heroBadge = 'England tenancy agreements',
  heroTrustText = 'Current England tenancy setup packs for landlords, updated for the post-May 2026 rules.',
  heroFeature = 'Create an England tenancy setup pack around your property, occupiers, rent, deposit, and management facts.',
  heroMediaSrc = '/images/illustrations/tenancy-jurisdictions/england-assured-periodic-waterbrush-v2.webp',
  heroMediaAlt = 'Waterbrush illustration of an England tenancy agreement and landlord paperwork',
  showHeroTrustPositioningBar = true,
  heroTrustPositioningHeadline = 'Build the agreement from your facts, check the setup, preview before payment, and keep the pack together.',
  afterHero,
  productAnalytics,
}: EnglandTenancyPageProps) {
  const isSalesMode = Boolean(salesContent);
  const revealStory = pagePath && isSalesMode ? getProductRevealStory(pagePath) : undefined;
  const shouldShowPackBreakdown =
    salesContent?.showPackBreakdown !== false &&
    Boolean(
      salesContent?.packIntro ||
        salesContent?.defaultPackItems?.length ||
        salesContent?.conditionalPackItems?.length,
    );

  return (
    <main className="min-h-screen bg-[#FCFBF8]">
      {pagePath && productAnalytics ? (
        <ProductPageTracker
          pagePath={pagePath}
          productId={productAnalytics.productId}
          productName={productAnalytics.productName}
          priceLabel={productAnalytics.priceLabel}
          routeIntent={productAnalytics.routeIntent}
        />
      ) : null}
      <UniversalHero
        badge={heroBadge}
        preTitleLabel={heroPreTitleLabel}
        trustText={heroTrustText}
        title={title}
        subtitle={subtitle}
        actionsSlot={
          pagePath && productAnalytics ? (
            <>
              <div className="w-full sm:w-auto">
                <TrackedLink
                  href={primaryCtaHref}
                  pagePath={pagePath}
                  pageType="product_page"
                  ctaLabel={primaryCtaLabel}
                  ctaPosition="hero"
                  eventName="entry_page_primary_cta_click"
                  routeIntent={productAnalytics.routeIntent || productAnalytics.productId}
                  product={productAnalytics.productId}
                  className="hero-btn-primary flex w-full justify-center text-center sm:w-auto"
                >
                  {primaryCtaLabel}
                </TrackedLink>
              </div>
              {secondaryCtaLabel && secondaryCtaHref ? (
                <div className="w-full sm:w-auto">
                  <TrackedLink
                    href={secondaryCtaHref}
                    pagePath={pagePath}
                    pageType="product_page"
                    ctaLabel={secondaryCtaLabel}
                    ctaPosition="hero"
                    eventName="entry_page_secondary_cta_click"
                    routeIntent={productAnalytics.routeIntent || productAnalytics.productId}
                    product={productAnalytics.productId}
                    className="hero-btn-secondary flex w-full justify-center text-center sm:w-auto"
                  >
                    {secondaryCtaLabel}
                  </TrackedLink>
                </div>
              ) : null}
            </>
          ) : undefined
        }
        primaryCta={
          pagePath && productAnalytics
            ? undefined
            : { label: primaryCtaLabel, href: primaryCtaHref }
        }
        secondaryCta={
          pagePath && productAnalytics
            ? undefined
            : secondaryCtaLabel && secondaryCtaHref
              ? { label: secondaryCtaLabel, href: secondaryCtaHref }
              : undefined
        }
        feature={heroFeature}
        mediaSrc={heroMediaSrc}
        mediaAlt={heroMediaAlt}
        showTrustPositioningBar={showHeroTrustPositioningBar}
        trustPositioningPreset="ast"
        trustPositioningHeadline={heroTrustPositioningHeadline}
      />
      {afterHero}
      {revealStory ? <ProductScrollReveal story={revealStory} /> : null}

      <Container className="py-12 md:py-16">
        {legacyNotice ? (
          <div className="mb-10 rounded-[1.8rem] border border-[#E8DCC0] bg-[#FFF8EA] p-6 text-[#5A4720] shadow-[0_12px_28px_rgba(43,33,12,0.06)]">
            <p className="text-sm font-semibold uppercase tracking-[0.12em]">If you searched using older wording</p>
            <p className="mt-2 text-base leading-7">{legacyNotice}</p>
          </div>
        ) : null}
        {pagePath && !isSalesMode ? <SeoPageContextPanel pathname={pagePath} className="mb-10" /> : null}

        {isSalesMode && salesContent ? (
          <>
            <section className="mb-12">
              <div className="max-w-4xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                  {introTitle}
                </h2>
                <div className="mt-4 space-y-4 text-lg leading-8 text-[#546075]">
                  <p>
                    Choose this agreement when it matches the occupiers, property setup, deposit position,
                    guarantor details and level of management detail you need.
                  </p>
                  {introBody.map((paragraph, index) => (
                    <p key={`sales-intro-${index}`}>{paragraph}</p>
                  ))}
                  <p>
                    Landlord Heaven is not selling a static wording-only form. It asks for the property, occupiers, rent, deposit, guarantor, and management facts, then builds a current England tenancy setup pack around those answers.
                  </p>
                </div>
              </div>
            </section>

            {workflowSection ? (
              workflowSection
            ) : workflowImageLink ? (
              <section className="mb-12">
                <Link href={workflowImageLink.href} className="block w-full">
                  <picture>
                    <source media="(max-width: 767px)" srcSet={workflowImageLink.mobileSrc} />
                    <Image
                      src={workflowImageLink.desktopSrc}
                      alt={workflowImageLink.alt}
                      width={workflowImageLink.width}
                      height={workflowImageLink.height}
                      className="h-auto w-full"
                      sizes="100vw"
                    />
                  </picture>
                </Link>
              </section>
            ) : (
              <>
                <section className="mb-12 rounded-[2rem] border border-[#D8C8FF] bg-[#F7F2FF] p-6 shadow-[0_14px_32px_rgba(91,86,232,0.08)] md:p-8">
                  <div className="max-w-3xl">
                    <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#7C3AED]">
                      Why landlords choose this
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                      Create the agreement from your facts, not from a static form
                    </h2>
                    <p className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                      This is fixed-price document preparation for routine landlord setup. It helps you follow the steps, check the key tenancy facts, and preview the agreement before payment.
                    </p>
                  </div>
                  <div className="mt-8 grid gap-5 md:grid-cols-3">
                    {tenancyPositioningCards.map((card) => (
                      <article key={card.title} className="rounded-[1.5rem] border border-[#E4DAFF] bg-white p-5">
                        <h3 className="text-lg font-semibold text-[#141B2D]">{card.title}</h3>
                        <p className="mt-3 text-sm leading-7 text-[#546075] md:text-base">{card.body}</p>
                      </article>
                    ))}
                  </div>
                </section>

                {showFitGuidance ? (
                <section className="mb-12 grid gap-8 lg:grid-cols-2">
                  <div className="rounded-[2rem] border border-[#D9EAD7] bg-[#F5FBF2] p-6 shadow-[0_14px_32px_rgba(29,92,54,0.06)]">
                    <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                      Choose this agreement if
                    </h2>
                    <ul className="mt-5 space-y-3 text-[#465066]">
                      {idealFor.map((item) => (
                        <li key={item} className="flex items-start gap-3 leading-7">
                          <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#2F855A]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-[2rem] border border-[#F0DCC7] bg-[#FFF8F1] p-6 shadow-[0_14px_32px_rgba(124,72,18,0.06)]">
                    <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                      Choose a different agreement if
                    </h2>
                    <ul className="mt-5 space-y-3 text-[#465066]">
                      {notFor.map((item) => (
                        <li key={item} className="flex items-start gap-3 leading-7">
                          <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#C26A1B]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
                ) : null}
              </>
            )}

            {(workflowImageLink || workflowSection) && showFitGuidance && (idealFor.length || notFor.length) ? (
              <section className="mb-12 grid gap-8 lg:grid-cols-2">
                <div className="rounded-[2rem] border border-[#D9EAD7] bg-[#F5FBF2] p-6 shadow-[0_14px_32px_rgba(29,92,54,0.06)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    Choose this agreement if
                  </h2>
                  <ul className="mt-5 space-y-3 text-[#465066]">
                    {idealFor.map((item) => (
                      <li key={item} className="flex items-start gap-3 leading-7">
                        <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#2F855A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[2rem] border border-[#F0DCC7] bg-[#FFF8F1] p-6 shadow-[0_14px_32px_rgba(124,72,18,0.06)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    Choose a different agreement if
                  </h2>
                  <ul className="mt-5 space-y-3 text-[#465066]">
                    {notFor.map((item) => (
                      <li key={item} className="flex items-start gap-3 leading-7">
                        <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#C26A1B]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}

            {showCoverageSummary ? (
            <section className="mb-12 grid gap-8 lg:grid-cols-2">
              <div className="rounded-[2rem] border border-[#E8E1D7] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]">
                <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                  What this agreement covers
                </h2>
                <ul className="mt-5 space-y-3 text-[#465066]">
                  {highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 leading-7">
                      <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#7C3AED]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2rem] border border-[#D9D7F7] bg-gradient-to-br from-[#F5F1FF] via-white to-[#F7F8FF] p-6 shadow-[0_14px_32px_rgba(91,86,232,0.08)]">
                <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                  How this fits the current England rules
                </h2>
                <ul className="mt-5 space-y-3 text-[#465066]">
                  {compliancePoints.map((item) => (
                    <li key={item} className="flex items-start gap-3 leading-7">
                      <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#7C3AED]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
            ) : null}

            {salesContent.sampleProof ? (
              <section className="mb-12">
                <div className="rounded-[2rem] border border-[#E8E1D7] bg-white p-4 shadow-[0_14px_32px_rgba(31,41,55,0.05)] md:p-6">
                  <div className="max-w-3xl">
                    <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                      See the actual pack before you pay
                    </h2>
                    <p className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                      The preview lets you inspect the actual agreement pack, not just read a promise about it. Use the sample proof to see the outputs, then build and preview your own agreement before checkout.
                    </p>
                  </div>
                  <div className="mt-6">{salesContent.sampleProof}</div>
                </div>
              </section>
            ) : null}

            {shouldShowPackBreakdown ? (
            <section className="mb-12">
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                  What you get
                </h2>
                {salesContent.packIntro ? (
                  <div className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                    {salesContent.packIntro}
                  </div>
                ) : null}
              </div>

              <div className="mt-8 grid gap-5 lg:grid-cols-2">
                {(salesContent.defaultPackItems ?? []).map((item) => (
                  <article
                    key={item.name}
                    className="rounded-[1.8rem] border border-[#E8E1D7] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
                  >
                    <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">{item.name}</h3>
                    <dl className="mt-4 space-y-3 text-sm leading-7 text-[#546075] md:text-base">
                      <div>
                        <dt className="font-semibold text-[#141B2D]">In plain English</dt>
                        <dd>{item.plainEnglish}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#141B2D]">What this covers</dt>
                        <dd>{item.function}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#141B2D]">What can go wrong without it</dt>
                        <dd>{item.riskIfMissing}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#141B2D]">How it helps you</dt>
                        <dd>{item.landlordOutcome}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>

              {salesContent.conditionalPackItems?.length ? (
                <div className="mt-10 rounded-[2rem] border border-[#E8E1D7] bg-[#FCFAFF] p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)] md:p-8">
                  <div className="max-w-3xl">
                    <h3 className="text-2xl font-semibold tracking-tight text-[#141B2D]">
                      {salesContent.conditionalTitle || 'Included when your answers require it'}
                    </h3>
                    {salesContent.conditionalIntro ? (
                      <div className="mt-3 text-base leading-8 text-[#546075]">
                        {salesContent.conditionalIntro}
                      </div>
                    ) : null}
                  </div>
                  <div className="mt-6 grid gap-5 lg:grid-cols-2">
                    {salesContent.conditionalPackItems.map((item) => (
                      <article
                        key={item.name}
                        className="rounded-[1.8rem] border border-[#E8E1D7] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
                      >
                        <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">{item.name}</h3>
                        <dl className="mt-4 space-y-3 text-sm leading-7 text-[#546075] md:text-base">
                          <div>
                            <dt className="font-semibold text-[#141B2D]">In plain English</dt>
                            <dd>{item.plainEnglish}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#141B2D]">What this covers</dt>
                            <dd>{item.function}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#141B2D]">What can go wrong without it</dt>
                            <dd>{item.riskIfMissing}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#141B2D]">How it helps you</dt>
                            <dd>{item.landlordOutcome}</dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
            ) : null}

            {routeComparison.length ? (
              <section className="mb-12">
                <div className="max-w-3xl">
                  <h2 className="text-3xl font-bold tracking-tight text-[#141B2D]">
                    Compare England agreement options
                  </h2>
                  <p className="mt-3 text-base leading-7 text-[#546075]">
                    Use the comparison below if you are still checking whether this is the right agreement before you start generating the pack.
                  </p>
                </div>
                <RouteComparisonGrid routes={routeComparison} />
              </section>
            ) : null}

            <section className="mb-12">
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                  {salesContent.whyYouNeedThis.title}
                </h2>
                <div className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                  {salesContent.whyYouNeedThis.intro}
                </div>
              </div>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {salesContent.whyYouNeedThis.cards.map((card) => (
                  <article
                    key={card.title}
                    className="overflow-hidden rounded-[1.8rem] border border-[#E8E1D7] bg-white shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
                  >
                    {card.imageSrc ? (
                      <div className="relative h-40 border-b border-[#E8E1D7] bg-[#FCFAFF]">
                        <Image
                          src={card.imageSrc}
                          alt={card.imageAlt || card.title}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover object-center"
                        />
                      </div>
                    ) : null}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-[#546075] md:text-base">{card.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="mb-12">
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                  {salesContent.howThisHelps.title}
                </h2>
                <div className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                  {salesContent.howThisHelps.intro}
                </div>
              </div>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {salesContent.howThisHelps.cards.map((card) => (
                  <article
                    key={card.title}
                    className="overflow-hidden rounded-[1.8rem] border border-[#E8E1D7] bg-[#FCFAFF] shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
                  >
                    {card.imageSrc ? (
                      <div className="relative h-40 border-b border-[#E8E1D7] bg-gradient-to-br from-white via-[#FBF9FF] to-[#F0E9FF]">
                        <Image
                          src={card.imageSrc}
                          alt={card.imageAlt || card.title}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className={
                            card.imageFit === 'cover'
                              ? 'object-cover object-center'
                              : 'object-contain object-center p-2'
                          }
                        />
                      </div>
                    ) : null}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">
                        {card.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-[#546075] md:text-base">{card.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="mb-12 rounded-[2rem] border border-[#D9D7F7] bg-gradient-to-br from-[#F5F1FF] via-white to-[#F7F8FF] p-6 shadow-[0_14px_32px_rgba(91,86,232,0.08)] md:p-8">
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                  {salesContent.howItWorks.title}
                </h2>
                <div className="mt-4 text-base leading-8 text-[#546075] md:text-lg">
                  {salesContent.howItWorks.intro}
                </div>
              </div>
              <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-stretch">
                <div className="space-y-5">
                  {salesContent.howItWorks.steps.map((step) => (
                    <article
                      key={step.step}
                      className="rounded-[1.8rem] border border-[#E8E1D7] bg-white p-6"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">
                        {step.step}
                      </p>
                      <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#141B2D]">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-[#546075] md:text-base">
                        {step.body}
                      </p>
                    </article>
                  ))}
                </div>
                <div className="relative min-h-[360px] overflow-hidden rounded-[1.8rem] border border-[#D8C8FF] bg-[radial-gradient(circle_at_50%_50%,rgba(167,139,250,0.18),transparent_55%),linear-gradient(145deg,#FFFFFF,#F4EFFF)] shadow-[0_16px_38px_rgba(91,33,182,0.1)] md:min-h-[440px] lg:min-h-full">
                  <Image
                    src={salesContent.howItWorks.imageSrc ?? '/tenancy-how-it-works.webp'}
                    alt={salesContent.howItWorks.imageAlt ?? 'Tenancy agreement steps preview'}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className={
                      salesContent.howItWorks.imageFit === 'cover'
                        ? 'object-cover object-center'
                        : salesContent.howItWorks.imagePadding === false
                          ? 'object-contain object-center'
                          : 'object-contain object-center p-4 sm:p-6'
                    }
                  />
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="mb-12 max-w-4xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#141B2D] md:text-4xl">
                {introTitle}
              </h2>
              <div className="mt-4 space-y-4 text-lg leading-8 text-[#546075]">
                <p>
                  Short answer: choose the agreement by property location and how the home will be occupied.
                  From there, compare the Standard, Premium, Student, HMO / Shared House and Lodger options,
                  or choose the separate agreement for Scotland, Wales or Northern Ireland.
                </p>
                {introBody.map((paragraph, index) => (
                  <p key={`intro-body-${index}`}>{paragraph}</p>
                ))}
              </div>
            </section>

            {keywordTargets.length ? (
              <section className="mb-12 rounded-[2rem] border border-[#E6E0D5] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)] md:p-8">
                <div className="max-w-3xl">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    Terms you may see used for this type of agreement
                  </h2>
                  <p className="mt-3 text-base leading-7 text-[#546075]">
                    Agreement names are not always used consistently. Whatever wording brought you here,
                    check that the document matches the property location, who lives there and how the
                    accommodation is shared.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  {keywordTargets.map((target) => (
                    <span
                      key={target}
                      className="rounded-full border border-[#D7DDF4] bg-[#F7F9FF] px-4 py-2 text-sm font-medium text-[#30446B]"
                    >
                      {target}
                    </span>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="mb-12 grid gap-8 lg:grid-cols-2">
              <div className="rounded-[2rem] border border-[#E8E1D7] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    What this agreement covers
                  </h2>
                <ul className="mt-5 space-y-3 text-[#465066]">
                  {highlights.map((item) => (
                    <li key={item} className="flex items-start gap-3 leading-7">
                      <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#7C3AED]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[2rem] border border-[#D9D7F7] bg-gradient-to-br from-[#F5F1FF] via-white to-[#F7F8FF] p-6 shadow-[0_14px_32px_rgba(91,86,232,0.08)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    How this fits the current England rules
                  </h2>
                <ul className="mt-5 space-y-3 text-[#465066]">
                  {compliancePoints.map((item) => (
                    <li key={item} className="flex items-start gap-3 leading-7">
                      <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#7C3AED]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {idealFor.length || notFor.length ? (
              <section className="mb-12 grid gap-8 lg:grid-cols-2">
                <div className="rounded-[2rem] border border-[#D9EAD7] bg-[#F5FBF2] p-6 shadow-[0_14px_32px_rgba(29,92,54,0.06)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    Choose this agreement if
                  </h2>
                  <ul className="mt-5 space-y-3 text-[#465066]">
                    {idealFor.map((item) => (
                      <li key={item} className="flex items-start gap-3 leading-7">
                        <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#2F855A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[2rem] border border-[#F0DCC7] bg-[#FFF8F1] p-6 shadow-[0_14px_32px_rgba(124,72,18,0.06)]">
                  <h2 className="text-2xl font-bold tracking-tight text-[#141B2D]">
                    Choose a different agreement if
                  </h2>
                  <ul className="mt-5 space-y-3 text-[#465066]">
                    {notFor.map((item) => (
                      <li key={item} className="flex items-start gap-3 leading-7">
                        <RiCheckboxCircleLine className="mt-1 h-5 w-5 shrink-0 text-[#C26A1B]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}

            {packHighlights.length ? (
              <section className="mb-12">
                <div className="max-w-3xl">
                  <h2 className="text-3xl font-bold tracking-tight text-[#141B2D]">
                    What comes with it
                  </h2>
                  <p className="mt-3 text-base leading-7 text-[#546075]">
                    The agreement is the main document, but we also include the practical paperwork
                    landlords usually need around it so the tenancy starts on a cleaner footing.
                  </p>
                </div>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {packHighlights.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-[1.8rem] border border-[#E8E1D7] bg-white p-6 shadow-[0_14px_32px_rgba(31,41,55,0.05)]"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-xl font-semibold tracking-tight text-[#141B2D]">
                          {item.title}
                        </h3>
                        {item.supportingLabel ? (
                          <span className="rounded-full bg-[#F2F4FA] px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#4E5A70]">
                            {item.supportingLabel}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-3 text-base leading-7 text-[#546075]">{item.description}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {routeComparison.length ? (
              <section className="mb-12">
                <div className="max-w-3xl">
                  <h2 className="text-3xl font-bold tracking-tight text-[#141B2D]">
                    Compare England tenancy agreement options
                  </h2>
                  <p className="mt-3 text-base leading-7 text-[#546075]">
                    Pick the agreement that matches the way the property is actually being let. That
                    matters more than old AST wording or a vague idea of what sounds more "premium".
                  </p>
                </div>
                <RouteComparisonGrid routes={routeComparison} />
              </section>
            ) : null}
          </>
        )}

        {faqs.length ? (
          <FAQSection
            title="England tenancy agreement FAQs"
            intro="Straight answers on which England agreement to use, what it includes, and how it fits the current rules."
            faqs={faqs}
            showContactCTA={false}
            variant="gray"
          />
        ) : null}

        {salesContent?.ctaVisual ? (
          <EnglandTenancyVisualCta
            content={salesContent}
            primaryCtaHref={primaryCtaHref}
            primaryCtaLabel={primaryCtaLabel}
            secondaryCtaHref={secondaryCtaHref}
            secondaryCtaLabel={secondaryCtaLabel}
            routes={isSalesMode ? routeComparison : []}
            showPrimaryCtaArrow={showVisualCtaPrimaryArrow}
          />
        ) : (
          <section className="mt-12 rounded-[2.2rem] bg-gradient-to-br from-[#201739] via-[#31205B] to-[#5641A4] p-8 text-center text-white shadow-[0_28px_72px_rgba(46,29,86,0.28)] md:p-10">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              {salesContent?.ctaTitle || 'Choose the England agreement that fits the let'}
            </h2>
            <div className="mx-auto mt-3 max-w-2xl text-base leading-8 text-[#E1DBF8] md:text-lg">
              {salesContent?.ctaBody ||
                finalCtaBody || (
                  <>
                    Start with the agreement that matches the property and the occupiers now, not
                    the label you may have used years ago. England now has separate options for
                    Standard, Premium, Student, HMO / Shared House, and Lodger agreements.
                  </>
                )}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={primaryCtaHref}
                className="hero-btn-primary inline-flex items-center rounded-xl px-6 py-3 font-semibold"
              >
                {primaryCtaLabel}
              </Link>
              {secondaryCtaHref && secondaryCtaLabel ? (
                <Link
                  href={secondaryCtaHref}
                  className="inline-flex items-center rounded-xl border border-white/20 bg-white/10 px-6 py-3 font-semibold text-white transition hover:border-white/40 hover:bg-white/15"
                >
                  {secondaryCtaLabel}
                </Link>
              ) : null}
            </div>
            {isSalesMode && routeComparison.length ? (
              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#D5CCF6]">
                  Compare other England tenancy agreements
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  {routeComparison.map((route) => (
                    <Link
                      key={route.href}
                      href={route.href}
                      className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/15"
                    >
                      {route.ctaLabel || route.title}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        )}
      </Container>
    </main>
  );
}
