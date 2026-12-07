import { SEO_PRICES } from '@/lib/pricing/products';

export const PRODUCT_OWNER_METADATA = {
  noticeOnly: {
    path: '/products/notice-only',
    title: `Section 8 Notice Generator England | ${SEO_PRICES.evictionNotice.display}`,
    description:
      'Create a Section 8 notice for England with guided questions, Form 3A and service paperwork. Include arrears details where relevant. Preview before payment.',
  },
  completePack: {
    path: '/products/complete-pack',
    title: `Prepare Section 8 Court Papers | N5 & N119 | ${SEO_PRICES.evictionBundle.display}`,
    description:
      'Prepare England Section 8 court papers after notice, including N5 and N119, evidence prompts, witness statement support, and hearing preparation.',
  },
  moneyClaim: {
    path: '/products/money-claim',
    title: `Landlord Rent Arrears Money Claim Pack | ${SEO_PRICES.moneyClaim.display}`,
    description:
      'Prepare a landlord money claim for rent arrears or tenant debt, with a letter before claim, debt schedule and MCOL/N1 guidance. Preview before payment.',
  },
  section13Standard: {
    path: '/products/section-13-standard',
    title: `Form 4A Rent Increase Pack | Market Evidence | ${SEO_PRICES.section13Standard.display}`,
    description:
      'Create an England Section 13 Form 4A rent increase pack with market evidence, service record, cover letter, and supportable-rent summary.',
  },
  section13Defence: {
    path: '/products/section-13-defence',
    title: `Section 13 Rent Challenge Pack | Tribunal-Ready | ${SEO_PRICES.section13Defensive.display}`,
    description:
      'Prepare for a Section 13 rent challenge with Form 4A, market evidence, response wording, legal briefing, and tribunal bundle support.',
  },
  standardTenancy: {
    path: '/standard-tenancy-agreement',
    title: 'Standard Tenancy Agreement Template | Create Online | £14.99',
    description:
      'Create a standard tenancy agreement online for England, Wales, Scotland or Northern Ireland. Choose the property location and preview documents before payment.',
  },
  premiumTenancy: {
    path: '/premium-tenancy-agreement',
    title: 'Premium Tenancy Agreement Template | England | £24.99',
    description:
      'Create a premium England periodic tenancy agreement pack with stronger wording for access, repairs, keys, handover, and management control.',
  },
  studentTenancy: {
    path: '/student-tenancy-agreement',
    title: 'Student Tenancy Agreement Template | England Pack | £24.99',
    description:
      'Create an England student tenancy agreement pack with guarantor wording, sharer rules, replacement controls, and end-of-term handover records.',
  },
  hmoTenancy: {
    path: '/hmo-shared-house-tenancy-agreement',
    title: 'HMO Tenancy Agreement Template | Shared House Pack | £34.99',
    description:
      'Create an England HMO or shared-house tenancy agreement pack with house rules, communal-area wording, and shared occupation records.',
  },
  lodgerAgreement: {
    path: '/lodger-agreement',
    title: 'Lodger Agreement Template | Resident Landlords | £14.99',
    description:
      'Create a lodger agreement for resident landlords with room-let terms, shared-home rules, notice wording, and move-in records.',
  },
} as const;

export const PRODUCT_OWNER_METADATA_LIST = Object.values(PRODUCT_OWNER_METADATA);
