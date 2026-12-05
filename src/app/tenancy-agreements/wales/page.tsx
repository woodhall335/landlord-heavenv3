import { ProductScrollReveal } from '@/components/marketing/ProductScrollReveal';
import { getRegionalTenancyReveal } from '@/lib/marketing/product-scroll-reveals';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { HeaderConfig } from '@/components/layout/HeaderConfig';
import { UniversalHero } from '@/components/landing/UniversalHero';
import { TenancyConversionBanner } from '@/components/marketing/TenancyConversionBanner';
import { FAQSection } from '@/components/seo/FAQSection';
import { TenancyPackSection } from '@/components/value-proposition';
import { getCanonicalUrl } from '@/lib/seo/urls';
import { buildMerchantOffer } from '@/lib/seo/structured-data';
import {
  PRODUCT_PRICE_AMOUNT_STRINGS,
  PRODUCTS,
} from '@/lib/pricing/products';
import { isNonEnglandStandardTenancyPubliclyEnabled } from '@/lib/tenancy/non-england-rollout';
import { TENANCY_AGREEMENT_REGISTRY } from '@/lib/tenancy/agreement-registry';

const PRICE_VALID_UNTIL = '2026-12-31';
const standardPrice = PRODUCTS.ast_standard.displayPrice;
const isPubliclyEnabled = isNonEnglandStandardTenancyPubliclyEnabled('wales');
const fixedContractEntry = TENANCY_AGREEMENT_REGISTRY.find(
  (entry) =>
    entry.jurisdiction === 'wales' &&
    entry.agreementType === 'fixed_term_standard_occupation_contract'
);
const periodicContractEntry = TENANCY_AGREEMENT_REGISTRY.find(
  (entry) =>
    entry.jurisdiction === 'wales' &&
    entry.agreementType === 'periodic_standard_occupation_contract'
);
if (!fixedContractEntry || !periodicContractEntry) {
  throw new Error('Wales standard occupation-contract registry entries are missing');
}
const fixedContractHref = `${fixedContractEntry.startRoute}&src=wales_tenancy_hub&topic=tenancy`;
const periodicContractHref = `${periodicContractEntry.startRoute}&src=wales_tenancy_hub&topic=tenancy`;

export const metadata: Metadata = {
  title: 'Wales Occupation Contract 2026 | Template',
  description:
    'Plain-English landlord guide to creating a Wales Occupation Contract online, with Renting Homes Act wording and written statement support.',
  keywords: [
    'wales occupation contract',
    'occupation contract wales',
    'wales tenancy agreement',
    'wales tenancy agreement template',
    'welsh tenancy agreement',
    'welsh rental agreement',
    'standard occupation contract wales',
    'renting homes wales act 2016',
    'written statement wales',
    'wales landlord contract',
  ],
  openGraph: {
    title: 'Wales Occupation Contract 2026 | Template',
    description:
      'Landlord guide to creating a Wales Occupation Contract with jurisdiction-specific written statement wording and clearer route choice.',
    type: 'website',
    url: getCanonicalUrl('/wales-tenancy-agreement-template'),
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wales Occupation Contract 2026 | Template',
    description:
      'Create a Wales Occupation Contract online with jurisdiction-specific written statement wording and clearer landlord guidance.',
  },
  alternates: {
    canonical: getCanonicalUrl('/wales-tenancy-agreement-template'),
  },
  robots: {
    index: isPubliclyEnabled,
    follow: isPubliclyEnabled,
  },
};

export default function WalesOccupationContractPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What tenancy agreement do I need for a property in Wales?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'For a residential property in Wales, you usually need an Occupation Contract under the Renting Homes (Wales) Act 2016. Private landlords will generally use a Standard Occupation Contract rather than an English AST.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use an English AST for a property in Wales?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Since 1 December 2022, new Welsh tenancies use Occupation Contracts under Welsh law. An English AST is not the correct agreement for a property in Wales.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to provide a written statement in Wales?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Landlords must provide a written statement of the occupation contract within 14 days of the occupation date. Failing to do so can affect possession rights and compliance.',
        },
      },
      {
        '@type': 'Question',
        name: 'How much notice is required for a no-fault notice in Wales?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'For a Section 173 no-fault possession notice, landlords must usually give at least 6 months notice and cannot normally serve it during the first 6 months of occupation.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are deposits still protected in Wales?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Deposits must be protected in an authorised tenancy deposit scheme within 30 days, with the required prescribed information provided to the contract-holder.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between a Standard and Secure Occupation Contract?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard Occupation Contracts are generally used by private landlords. Secure Occupation Contracts are mainly used by local authorities and housing associations and usually provide stronger security of tenure.',
        },
      },
    ],
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Wales Occupation Contract Template',
    description:
      'Jurisdiction-specific Wales Occupation Contract template designed around the Renting Homes (Wales) Act 2016.',
    image: 'https://landlordheaven.co.uk/og-image.png',
    offers: [
      buildMerchantOffer({
        name: 'Standard Occupation Contract',
        price: PRODUCT_PRICE_AMOUNT_STRINGS.ast_standard,
        priceValidUntil: PRICE_VALID_UNTIL,
        url: getCanonicalUrl('/wales-tenancy-agreement-template'),
      }),
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: getCanonicalUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Tenancy Agreements',
        item: getCanonicalUrl('/standard-tenancy-agreement'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'Wales Occupation Contract',
        item: getCanonicalUrl('/wales-tenancy-agreement-template'),
      },
    ],
  };

  return (
    <>
      <HeaderConfig mode="autoOnScroll" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main className="regional-tenancy-page min-h-screen bg-gradient-to-br from-[#fbfaff] via-[#f4efff] to-[#fbfaff] text-[#20103f]">
        <UniversalHero
          variant="pastel"
          backgroundImageKey="tenancyWales"
          backgroundImageAlt="Watercolour illustration of a Welsh occupation contract and Cardiff landmarks"
          hideMedia
          preTitleLabel="Wales tenancy agreements"
          trustText="Standard occupation-contract routes based on the current Welsh model written statements."
          title="Standard Occupation Contracts for Wales"
          subtitle={
            <>
              Choose a <strong>Fixed-Term Standard Occupation Contract</strong> or a{' '}
              <strong>Periodic Standard Occupation Contract</strong>. The selected type is
              retained through the Wales-specific wizard.
            </>
          }
          primaryCta={{
            label: `Create Fixed-Term Contract - ${standardPrice}`,
            href: fixedContractHref,
          }}
          secondaryCta={{
            label: `Create Periodic Contract - ${standardPrice}`,
            href: periodicContractHref,
          }}
          feature="For Welsh residential property. Do not use an English tenancy agreement for a Welsh let."
          showTrustPositioningBar
        />

        {isPubliclyEnabled ? <ProductScrollReveal story={{ ...getRegionalTenancyReveal('wales', '/wales-tenancy-agreement-template', fixedContractHref, standardPrice), secondary: { label: 'Create a periodic contract', href: periodicContractHref } }} /> : null}

        <section className="container mx-auto px-4 py-12">
          <TenancyPackSection
            defaultJurisdiction="wales"
            lockJurisdiction
            intro="You get more than a Wales occupation contract. Landlord Heaven builds a practical Welsh tenancy pack with the contract, setup documents, and preview-before-payment flow so you are not left adapting a generic file by hand."
          />
        </section>

        {/* Intro / What is it */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              What is a Wales Occupation Contract Template?
            </h2>

            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                A <strong>Wales Occupation Contract</strong> is the legal agreement used for
                residential lettings in Wales. It replaced the old AST-based system for new Welsh
                tenancies when the <strong>Renting Homes (Wales) Act 2016</strong> came into force
                on <strong>1 December 2022</strong>.
              </p>

              <p>
                In Wales, tenants are called <strong>contract-holders</strong>. Private landlords
                will usually use a <strong>Standard Occupation Contract</strong>, while local
                authorities and housing associations more commonly use <strong>Secure Occupation
                Contracts</strong>.
              </p>

              <p>
                If you are looking for a <strong>tenancy agreement for a property in Wales</strong>,
                this is the correct legal framework. An English AST should not be used for a Welsh
                property.
              </p>
            </div>

            <div className="mt-8 border-l-4 border-[#7c3aed] bg-[#f5f1ff] p-6">
              <h3 className="mb-2 text-xl font-semibold text-[#20103f]">
                Key differences from England
              </h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>
                  <strong>Occupation Contracts</strong> are used in Wales instead of ASTs
                </li>
                <li>
                  <strong>Written statement required</strong> within 14 days of occupation
                </li>
                <li>
                  <strong>Section 173</strong> no-fault notice rules differ from England
                </li>
                <li>
                  <strong>Contract-holder</strong> terminology replaces tenant terminology
                </li>
                <li>
                  <strong>Fitness for human habitation</strong> duties are stronger and more explicit
                </li>
              </ul>
            </div>

            <div className="mt-8 grid overflow-hidden rounded-xl border border-[#e8e1f8] bg-[#faf8ff] lg:grid-cols-[1fr_0.9fr]">
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="public-eyebrow">Built for Wales</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#20103f]">
                  Start with the contract and setup documents together
                </h3>
                <p className="mt-4 leading-7 text-[#5d5672]">
                  The Wales route keeps the occupation contract, property details and practical
                  supporting records in one guided pack for you to review before payment.
                </p>
              </div>
              <div className="relative min-h-[18rem] bg-white sm:min-h-[22rem]">
                <Image
                  src="/images/illustrations/tenancy-jurisdictions/wales-occupation-contract-waterbrush-v2.webp"
                  alt="Watercolour illustration of a Wales occupation contract, property keys and landlord paperwork"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Who is this for */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Who needs this Wales tenancy agreement template?
            </h2>

            <div className="grid md:grid-cols-2 gap-6 text-gray-700">
              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Private landlords</h3>
                <p>
                  Suitable for landlords creating a new tenancy agreement for a residential property
                  in Wales, whether the arrangement is fixed-term or periodic.
                </p>
              </div>

              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Letting agents</h3>
                <p>
                  Useful for agents who need Welsh tenancy paperwork based on the correct
                  Occupation Contract model and written statement structure.
                </p>
              </div>

              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Landlords moving from ASTs</h3>
                <p>
                  Ideal if you previously used England-focused AST templates and now need a
                  Wales-specific contract for new Welsh tenancies.
                </p>
              </div>

              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Standard contract users</h3>
                <p>
                  Most private sector landlords in Wales need a <strong>Standard Occupation
                  Contract</strong>, which our wizard is designed to generate.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* When to use */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              When should you use a Wales Occupation Contract?
            </h2>

            <div className="grid md:grid-cols-2 gap-8">
              <ul className="list-disc list-inside text-gray-700 space-y-3">
                <li>Starting a new tenancy for a property in Wales</li>
                <li>Creating a fixed-term Standard Occupation Contract</li>
                <li>Creating a periodic Welsh tenancy agreement</li>
                <li>Replacing an outdated England AST workflow for Welsh properties</li>
              </ul>

              <ul className="list-disc list-inside text-gray-700 space-y-3">
                <li>Preparing the required written statement wording</li>
                <li>Setting out rent, deposit and occupation details clearly</li>
                <li>Making sure the contract reflects Welsh terminology and rules</li>
                <li>Reducing compliance mistakes before the tenancy starts</li>
              </ul>
            </div>

            <p className="mt-6 text-gray-700">
              You can also review our guidance on{' '}
              <Link
                href="/renting-homes-wales-written-statement"
                className="font-semibold text-[#6d28d9] hover:underline"
              >
                written statement requirements in Wales
              </Link>{' '}
              and our page on the{' '}
              <Link
                href="/standard-occupation-contract-wales"
                className="font-semibold text-[#6d28d9] hover:underline"
              >
                Standard Occupation Contract
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Wales vs England */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Wales Occupation Contract vs England AST
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300 bg-white">
                <thead>
                  <tr className="bg-[#6d28d9] text-white">
                    <th className="border border-gray-300 px-4 py-3 text-left text-white">Topic</th>
                    <th className="border border-gray-300 px-4 py-3 text-left text-white">England</th>
                    <th className="border border-gray-300 px-4 py-3 text-left text-white">Wales</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      Main agreement type
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Assured Shorthold Tenancy (AST)
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Occupation Contract
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      Private sector contract
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      AST
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Standard Occupation Contract
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      Written statement
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Not part of the Welsh Occupation Contract regime
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Mandatory within 14 days
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      No-fault possession route
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Different English framework
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Section 173 rules apply in Wales
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      Tenant terminology
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Tenant
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Contract-holder
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-gray-300 px-4 py-3 font-semibold text-gray-900">
                      Primary legislation
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      England housing legislation
                    </td>
                    <td className="border border-gray-300 px-4 py-3 text-gray-700">
                      Renting Homes (Wales) Act 2016
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-6 text-gray-700">
              If you need possession paperwork later, see our guide to{' '}
              <Link
                href="/wales-eviction-notices"
                className="font-semibold text-[#6d28d9] hover:underline"
              >
                Welsh eviction notices
              </Link>
              .
            </p>
          </div>
        </section>

        {/* What's included */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              What does this Wales Occupation Contract include?
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Core legal content</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Written statement wording</li>
                  <li>Fundamental terms</li>
                  <li>Supplementary terms</li>
                  <li>Rent and payment clauses</li>
                  <li>Deposit wording and key contract details</li>
                </ul>
              </div>

              <div className="rounded-lg border border-gray-200 p-6">
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">Practical landlord coverage</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Landlord and contract-holder details</li>
                  <li>Property and occupation date details</li>
                  <li>Clauses suitable for private Welsh lettings</li>
                  <li>Wording aligned with Welsh legal terminology</li>
                  <li>Instant downloadable output after completion</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 grid overflow-hidden rounded-2xl border border-[#e8e1f8] bg-[#faf8ff] md:grid-cols-[1.1fr_0.9fr]">
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="public-eyebrow">Designed for the whole setup</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#20103f]">
                  Keep the occupation contract and move-in details together
                </h3>
                <p className="mt-4 leading-7 text-[#5d5672]">
                  The agreement is easier to use when its core terms, written statement,
                  inventory prompts and practical records all reflect the same property and
                  contract-holder details from the start.
                </p>
              </div>
              <div className="relative min-h-[15rem] bg-white sm:min-h-[18rem]">
                <Image
                  src="/images/illustrations/tenancy-regions/wales-contract-contents-waterbrush-v1.webp"
                  alt="Waterbrush illustration of a Wales occupation contract, written statement checklist, inventory and keys"
                  fill
                  sizes="(max-width: 768px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#d8c8ff] bg-[#f5f1ff] p-6">
              <p className="font-semibold text-[#31224f]">
                Looking for more detail? See our{' '}
                <Link
                  href="/occupation-contract-template-wales"
                  className="underline hover:no-underline"
                >
                  Occupation Contract Template Wales
                </Link>{' '}
                guide for related information and terminology.
              </p>
            </div>
          </div>
        </section>

        {/* Common mistakes */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Common mistakes Welsh landlords make
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-lg border border-[#dccfff] bg-[#faf8ff] p-6">
                <h3 className="mb-3 text-xl font-semibold text-[#31224f]">
                  Using an English AST in Wales
                </h3>
                <p className="text-gray-700">
                  A property in Wales should not be documented with an England-focused AST template.
                  That is one of the most common avoidable compliance mistakes.
                </p>
              </div>

              <div className="rounded-lg border border-[#dccfff] bg-[#faf8ff] p-6">
                <h3 className="mb-3 text-xl font-semibold text-[#31224f]">
                  Missing the written statement deadline
                </h3>
                <p className="text-gray-700">
                  Landlords must provide the written statement within 14 days of the occupation
                  date. Delays can affect enforcement options later.
                </p>
              </div>

              <div className="rounded-lg border border-[#dccfff] bg-[#faf8ff] p-6">
                <h3 className="mb-3 text-xl font-semibold text-[#31224f]">
                  Assuming England notice rules apply
                </h3>
                <p className="text-gray-700">
                  Welsh possession routes, including Section 173 and Section 181, work differently
                  from England. The contract needs to reflect the Welsh legal framework.
                </p>
              </div>

              <div className="rounded-lg border border-[#dccfff] bg-[#faf8ff] p-6">
                <h3 className="mb-3 text-xl font-semibold text-[#31224f]">
                  Using blank forms with missing Welsh wording
                </h3>
                <p className="text-gray-700">
                  Generic tenancy agreement templates often fail to deal properly with
                  contract-holder terminology, written statements and Welsh-specific rules.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Documents landlords also need */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              What documents do landlords also need to provide in Wales?
            </h2>

            <p className="text-gray-700 mb-6">
              Your Occupation Contract is only part of the compliance picture. Depending on the
              property and circumstances, landlords may also need to provide:
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Written statement of the occupation contract</li>
                <li>Deposit protection prescribed information</li>
                <li>Energy Performance Certificate (EPC)</li>
              </ul>

              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Gas Safety Certificate where applicable</li>
                <li>Electrical safety documentation where required</li>
                <li>Any notices or compliance information relevant to the tenancy</li>
              </ul>
            </div>

            <div className="mt-8 grid overflow-hidden rounded-xl border border-[#e8e1f8] bg-[#faf8ff] lg:grid-cols-[1fr_0.9fr]">
              <div className="flex flex-col justify-center p-6 md:p-8">
                <p className="public-eyebrow">Keep the setup records together</p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#20103f]">
                  Make the contract easier to use after move-in
                </h3>
                <p className="mt-4 leading-7 text-[#5d5672]">
                  The occupation contract is the core document, but a clear inventory,
                  compliance records and handover notes make the tenancy easier to manage and
                  reconstruct later if a question arises.
                </p>
              </div>
              <div className="relative min-h-[17rem] bg-white sm:min-h-[21rem]">
                <Image
                  src="/images/illustrations/tenancy-regions/wales-occupation-contract-setup-waterbrush-v1.webp"
                  alt="Waterbrush illustration of a Wales occupation contract, written-statement checklist, calendar and keys"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="container mx-auto bg-[#f7f5fb] px-4 py-12">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
              Standard Wales Occupation Contract
            </h2>

            <div className="mx-auto max-w-2xl">
              <div className="rounded-xl border-2 border-[#d8c8ff] bg-white p-8 text-gray-900 shadow-lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Standard Contract</h3>
                <p className="mb-4 text-4xl font-bold text-[#6d28d9]">{standardPrice}</p>
                <ul className="space-y-2 text-gray-700 mb-6">
                  <li>Renting Homes (Wales) Act 2016 model-based wording</li>
                  <li>Written statement included</li>
                  <li>Fundamental and supplementary terms</li>
                  <li>Deposit wording</li>
                  <li>Designed for standard private Welsh occupation contracts</li>
                </ul>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Link
                    href={fixedContractHref}
                    className="block rounded-lg bg-[#6d28d9] px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-[#5b21b6]"
                  >
                    Fixed-Term
                  </Link>
                  <Link
                    href={periodicContractHref}
                    className="block rounded-lg bg-[#6d28d9] px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-[#5b21b6]"
                  >
                    Periodic
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <FAQSection
          showTrustPositioningBar
          title="FAQs For Landlords"
          faqs={[
            {
              question: 'What tenancy agreement do I need for a property in Wales?',
              answer:
                'For a property in Wales, private landlords will usually need a Standard Occupation Contract under the Renting Homes (Wales) Act 2016, rather than an English AST.',
            },
            {
              question: 'Can I use an AST for my Welsh property?',
              answer:
                'No. Since 1 December 2022, new Welsh tenancies use Occupation Contracts. ASTs are for England, not Wales.',
            },
            {
              question: 'Do I need to provide a written statement?',
              answer:
                'Yes. Landlords must provide a written statement of the occupation contract within 14 days of the occupation date. Failure to do so can affect compliance and possession rights.',
            },
            {
              question: 'What notice do I need to give to end a contract?',
              answer:
                'For a Section 173 no-fault notice, landlords must usually give at least 6 months notice and cannot normally serve it during the first 6 months of occupation.',
            },
            {
              question: 'What happens to existing ASTs in Wales?',
              answer:
                'ASTs that were already in place before 1 December 2022 converted into Occupation Contracts under Welsh law, with the Welsh legal framework then applying to them.',
            },
            {
              question: 'Are deposits still protected in Wales?',
              answer:
                'Yes. Deposits must still be protected in an authorised tenancy deposit scheme within 30 days, with prescribed information given to the contract-holder.',
            },
          ]}
          showContactCTA={false}
          variant="white"
        />

        {/* Related Links */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Related Links</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Link
                href="/occupation-contract-template-wales"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Occupation Contract Template Wales
              </Link>
              <Link
                href="/renting-homes-wales-written-statement"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Written Statement Guide
              </Link>
              <Link
                href="/standard-occupation-contract-wales"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Standard Occupation Contract
              </Link>
              <Link
                href="/wales-tenancy-agreement-template"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Wales Tenancy Template Guide
              </Link>
              <Link
                href="/wales-eviction-notices"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Wales eviction guide
              </Link>
              <Link
                href="/ask-heaven"
                className="block p-5 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                Ask Heaven (free landlord Q&amp;A)
              </Link>
            </div>
          </div>
        </section>

        {/* Other Jurisdictions */}
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Other UK Jurisdictions</h2>
            <p className="text-gray-700 mb-6">
              Each UK nation has its own tenancy legislation. Make sure you use the correct
              agreement for your property location.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <Link
                href="/assured-shorthold-tenancy-agreement-template"
                className="block p-6 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                <img src="/gb-eng.svg" alt="England" className="w-8 h-8 mb-2" />
                <h3 className="font-semibold text-gray-900">England</h3>
                <p className="text-sm text-gray-600">Assured Shorthold Tenancy (AST)</p>
              </Link>
              <Link
                href="/private-residential-tenancy-agreement-template"
                className="block p-6 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                <img src="/gb-sct.svg" alt="Scotland" className="w-8 h-8 mb-2" />
                <h3 className="font-semibold text-gray-900">Scotland</h3>
                <p className="text-sm text-gray-600">Private Residential Tenancy (PRT)</p>
              </Link>
              <Link
                href="/northern-ireland-tenancy-agreement-template"
                className="block p-6 border border-gray-200 rounded-lg text-gray-900 hover:shadow-md transition-shadow"
              >
                <img src="/gb-nir.svg" alt="Northern Ireland" className="w-8 h-8 mb-2" />
                <h3 className="font-semibold text-gray-900">Northern Ireland</h3>
                <p className="text-sm text-gray-600">Private Tenancy Agreement</p>
              </Link>
            </div>
          </div>
        </section>

        <TenancyConversionBanner
          eyebrow="Wales occupation contract"
          title="Create the Wales contract that fits the tenancy"
          highlightedText="that fits the tenancy"
          description="Choose a fixed-term or periodic Standard Occupation Contract built around the Renting Homes (Wales) Act 2016 and the information you provide."
          artworkSrc="/images/illustrations/tenancy-jurisdictions/wales-occupation-contract-pack-v1.webp"
          artworkAlt="Wales occupation contract pack with fixed-term, periodic, deposit and inventory documents"
          features={[
            { icon: 'jurisdiction', title: 'Wales-specific', body: 'Renting Homes Act route' },
            { icon: 'calendar', title: 'Choose the term', body: 'Fixed-term or periodic' },
            { icon: 'download', title: 'Ready together', body: 'Contract and supporting records' },
          ]}
          primary={{ label: `Create fixed-term contract — ${standardPrice}`, href: fixedContractHref }}
          secondary={{ label: `Create periodic contract — ${standardPrice}`, href: periodicContractHref }}
          footnote="Answer the guided questions, check the contract details, then download your completed Wales paperwork. No subscription required."
        />
      </main>
    </>
  );
}

