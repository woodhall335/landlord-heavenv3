/**
 * Centralized internal link definitions for consistent linking across the site
 *
 * Use these with the RelatedLinks component for SEO-optimized internal linking
 *
 * IMPORTANT: Generic informational links should point to the chosen SEO owner for
 * each cluster. Product links stay transactional.
 */

const dedupeLinksByHref = <T extends { href: string }>(links: readonly T[]): T[] =>
  links.filter(
    (link, index) => links.findIndex((candidate) => candidate.href === link.href) === index
  );


export const productLinks = {
  noticeOnly: {
    href: '/products/notice-only',
    title: 'Section 8 Notice Generator for England',
    description:
      'Section 8 notice product for landlords in England, with checks on grounds, dates, and service before you serve.',
    icon: 'document' as const,
    type: 'product' as const,
  },
  completePack: {
    href: '/products/complete-pack',
    title: 'Complete Eviction Pack',
    description:
      'Court possession pack for landlords in England, with the Section 8 route, N5, N119, and filing guidance.',
    icon: 'legal' as const,
    type: 'product' as const,
  },
  moneyClaim: {
    href: '/products/money-claim',
    title: 'Landlord Rent Arrears Money Claim Pack',
    description: 'Start a landlord money claim pack for rent, damage, and tenant debts.',
    icon: 'document' as const,
    type: 'product' as const,
  },
  tenancyAgreement: {
    href: '/products/ast',
    title: 'England Tenancy Agreements for Landlords',
    description: 'Compare and start the right England tenancy agreement route for the let.',
    icon: 'document' as const,
    type: 'product' as const,
  },
  premiumTenancyAgreement: {
    href: '/premium-tenancy-agreement',
    title: 'Premium Tenancy Agreement & Management Pack',
    description: 'Fuller ordinary-residential drafting with broader management schedules and support documents.',
    icon: 'document' as const,
    type: 'product' as const,
  },
};

export const toolLinks = {
  section21Generator: {
    href: '/eviction-notice-england',
    title: 'Current England Notice Workflow',
    description: 'Start the current England notice generator route.',
    icon: 'document' as const,
    type: 'tool' as const,
  },
  section8Generator: {
    href: '/products/notice-only',
    title: 'Section 8 Notice Generator',
    description: 'Start the current England Form 3A Section 8 notice route.',
    icon: 'document' as const,
    type: 'tool' as const,
  },
  section21Validator: {
    href: '/eviction-notice-template',
    title: 'England Notice Hub',
    description: 'Review the current England notice route and next steps.',
    icon: 'legal' as const,
    type: 'tool' as const,
  },
  section8Validator: {
    href: '/section-8-notice',
    title: 'Section 8 Notice Guide',
    description: 'Read the current grounds, notice periods, and possession workflow.',
    icon: 'legal' as const,
    type: 'tool' as const,
  },
  rentDemandLetter: {
    href: '/tools/free-rent-demand-letter',
    title: 'Free Rent Demand Letter',
    description: 'Generate rent arrears letter',
    icon: 'document' as const,
    type: 'tool' as const,
  },
  rentArrearsCalculator: {
    href: '/tools/rent-arrears-calculator',
    title: 'Rent Arrears Calculator',
    description: 'Calculate total owed with interest',
    icon: 'calculator' as const,
    type: 'tool' as const,
  },
  section8NoticeDateCalculator: {
    href: '/tools/section-8-notice-date-calculator',
    title: 'Section 8 Notice Date Calculator',
    description: 'Calculate notice periods, deemed service dates, and earliest court-paper dates',
    icon: 'calculator' as const,
    type: 'tool' as const,
  },
  hmoChecker: {
    href: '/tools/hmo-license-checker',
    title: 'HMO License Checker',
    description: 'Check if you need an HMO license',
    icon: 'home' as const,
    type: 'tool' as const,
  },
};

export const blogLinks = {
  whatIsSection21: {
    href: '/section-21-notice',
    title: 'Historical notice transition guide',
    description: 'Understand older notice terminology and move to the current England route',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  section21VsSection8: {
    href: '/section-21-vs-section-8',
    title: 'Historical comparison transition guide',
    description: 'Translate older comparison searches into the current England route',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  howToServeNotice: {
    href: '/blog/how-to-serve-eviction-notice',
    title: 'How to Serve an Eviction Notice',
    description: 'Step-by-step serving guide',
    icon: 'document' as const,
    type: 'guide' as const,
  },
  evictionTimeline: {
    href: '/blog/how-long-does-eviction-take-uk',
    title: 'How Long Does Eviction Take?',
    description: 'UK eviction timeline explained',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  rentArrearsEviction: {
    href: '/blog/rent-arrears-eviction-guide',
    title: 'Rent Arrears Eviction Guide',
    description: 'Evicting for unpaid rent',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

export const landingPageLinks = {
  section21Template: {
    href: '/products/notice-only',
    title: 'Eviction Notice Pack for Landlords',
    description: 'Broad England notice owner for landlords who need to evict a tenant legally.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  evictionTemplate: {
    href: '/products/notice-only',
    title: 'Eviction Notice Pack',
    description: 'Broad pre-court eviction owner for landlords who need the right notice.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  section8Template: {
    href: '/form-3-section-8',
    title: 'Form 3A Guide',
    description: 'Current England Form 3A notice guidance',
    icon: 'document' as const,
    type: 'page' as const,
  },
  rentArrearsTemplate: {
    href: '/rent-arrears-letter-template',
    title: 'Rent Arrears Letter Template',
    description: 'Demand letter template',
    icon: 'document' as const,
    type: 'page' as const,
  },
  tenancyTemplate: {
    href: '/tenancy-agreement-template',
    title: 'England Tenancy Agreement Example',
    description: 'Support page with a real England example and a route into the product pages.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  walesEvictionTemplate: {
    href: '/products/notice-only',
    title: 'England Eviction Notice Generator',
    description: 'Compare the England notice product and the paperwork it includes.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  scotlandNoticeToLeaveTemplate: {
    href: '/products/notice-only',
    title: 'England Eviction Notice Generator',
    description: 'Compare the England notice product and the paperwork it includes.',
    icon: 'document' as const,
    type: 'page' as const,
  },
};

export const residentialDocumentLinks = {
  documentsHub: {
    href: '/landlord-documents-england',
    title: 'England landlord documents',
    description: 'Bridge page linking only to surviving tenancy and arrears routes.',
    icon: 'document' as const,
    type: 'page' as const,
  },
};

// New guide pages for SEO authority
export const guideLinks = {
  howToEvictTenant: {
    href: '/how-to-evict-tenant',
    title: 'How to Evict a Tenant UK',
    description: 'UK comparison guide that routes England landlords into the current framework.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  evictionProcessUk: {
    href: '/eviction-process-uk',
    title: 'Eviction Process UK',
    description: 'UK process overview that routes England cases into the post-1 May 2026 workflow.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  rentersRightsActEvictionRules: {
    href: '/renters-rights-act-eviction-rules',
    title: "Renters' Rights Act Eviction Rules",
    description: 'Current England eviction rules after 1 May 2026.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  section8Notice: {
    href: '/section-8-notice',
    title: 'Section 8 Notice',
    description: 'Section 8 notice guidance covering grounds, evidence and service.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  form3aSection8: {
    href: '/form-3-section-8',
    title: 'Form 3A',
    description: 'England guidance for Form 3A and the Section 8 notice route.',
    icon: 'document' as const,
    type: 'guide' as const,
  },
  howToEvictTenantEngland: {
    href: '/how-to-evict-a-tenant-england',
    title: 'How to Evict a Tenant in England',
    description: 'Current England step-by-step guide for landlords after 1 May 2026.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  evictionProcessEngland: {
    href: '/eviction-process-england',
    title: 'Eviction Process in England',
    description: 'Current England notice-to-court possession process for landlords.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  section21Notice: {
    href: '/section-21-notice',
    title: 'England Transition Guide',
    description: 'Historical transition guide for older notice terminology',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  section21BanUk: {
    href: '/section-21-ban-uk',
    title: 'England Framework Change Guide',
    description: 'Current framework overview for landlords moving into live England rules',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  walesEviction: {
    href: '/products/notice-only',
    title: 'England Eviction Notice Generator',
    description: 'Compare the public notice product for landlords in England.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  scotlandEviction: {
    href: '/products/notice-only',
    title: 'England Eviction Notice Generator',
    description: 'Compare the public notice product for landlords in England.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  moneyClaimGuide: {
    href: '/products/money-claim',
    title: 'Landlord Money Claim Pack',
    description:
      'Recover unpaid rent, damage, and tenant debt with the landlord money claim pack.',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  tenantWontLeave: {
    href: '/tenant-wont-leave',
    title: 'Tenant Won\'t Leave Guide',
    description: 'What to do when tenant refuses',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  tenantNotPayingRent: {
    href: '/tenant-not-paying-rent',
    title: 'Tenant Not Paying Rent',
    description: 'Rent arrears solutions',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  possessionClaimGuide: {
    href: '/possession-claim-guide',
    title: 'Possession Claim Guide',
    description: 'Court possession process',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  evictionCostUk: {
    href: '/eviction-cost-uk',
    title: 'Eviction Costs UK',
    description: 'Full cost breakdown',
    icon: 'calculator' as const,
    type: 'guide' as const,
  },
  n5bFormGuide: {
    href: '/n5-n119-possession-claim',
    title: 'N5 and N119 Possession Claim Guide',
    description: 'Current possession claim guidance for England',
    icon: 'document' as const,
    type: 'guide' as const,
  },
  warrantOfPossession: {
    href: '/warrant-of-possession',
    title: 'Warrant of Possession',
    description: 'Bailiff enforcement guide',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

export const currentEnglandFrameworkLinks = dedupeLinksByHref([
  guideLinks.rentersRightsActEvictionRules,
  guideLinks.section8Notice,
  guideLinks.form3aSection8,
  guideLinks.howToEvictTenantEngland,
  guideLinks.evictionProcessEngland,
]);

export function getCurrentEnglandFrameworkLinks(currentPathname?: string) {
  return currentEnglandFrameworkLinks.filter((link) => link.href !== currentPathname);
}

// Money Claim SEO Landing Pages (Q1 2026 Expansion)
export const moneyClaimGuides = {
  // Core hub pages (6 existing)
  unpaidRent: {
    href: '/money-claim-unpaid-rent',
    title: 'Claim Unpaid Rent Guide',
    description: 'MCOL process for rent arrears',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  rentArrearsFromTenant: {
    href: '/money-claim-unpaid-rent',
    title: 'Claim Rent Arrears from Tenant',
    description: 'Step-by-step rent recovery guide',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  sueTenantUnpaidRent: {
    href: '/money-claim-unpaid-rent',
    title: 'How to Sue Tenant for Unpaid Rent',
    description: 'Court action for rent recovery',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  propertyDamage: {
    href: '/money-claim-property-damage',
    title: 'Property Damage Claims',
    description: 'Recover tenant damage costs',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  cleaningCosts: {
    href: '/money-claim-cleaning-costs',
    title: 'Cleaning Cost Claims',
    description: 'End-of-tenancy cleaning recovery',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  unpaidUtilities: {
    href: '/money-claim-unpaid-utilities',
    title: 'Unpaid Utilities Claims',
    description: 'Recover utility bills from tenant',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  // Damage-focused pages (6)
  gardenDamage: {
    href: '/money-claim-garden-damage',
    title: 'Garden Damage Claims',
    description: 'Claim for garden neglect & damage',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  carpetDamage: {
    href: '/money-claim-carpet-damage',
    title: 'Carpet Damage Claims',
    description: 'Stains, burns & carpet replacement',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  applianceDamage: {
    href: '/money-claim-appliance-damage',
    title: 'Appliance Damage Claims',
    description: 'Damaged kitchen appliances',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  wallDamage: {
    href: '/money-claim-wall-damage',
    title: 'Wall & Door Damage Claims',
    description: 'Holes, dents & fixture damage',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  bathroomDamage: {
    href: '/money-claim-bathroom-damage',
    title: 'Bathroom Damage Claims',
    description: 'Limescale, mould & fitting damage',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  abandonedGoods: {
    href: '/money-claim-abandoned-goods',
    title: 'Abandoned Goods Removal',
    description: 'Dispose of tenant belongings legally',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  // Debt-focused pages (6)
  councilTax: {
    href: '/money-claim-council-tax',
    title: 'Council Tax Claims',
    description: 'Recover unpaid council tax',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  breakClause: {
    href: '/money-claim-early-termination',
    title: 'Early Termination Claims',
    description: 'Tenant left before end of term',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  unpaidBills: {
    href: '/money-claim-unpaid-bills',
    title: 'Unpaid Bills Recovery',
    description: 'Gas, electric & water arrears',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  guarantorClaims: {
    href: '/money-claim-guarantor',
    title: 'Claims Against Guarantor',
    description: 'Sue guarantor for tenant debt',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  formerTenant: {
    href: '/money-claim-former-tenant',
    title: 'Claims Against Former Tenant',
    description: 'Trace & claim from ex-tenant',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  depositShortfall: {
    href: '/money-claim-deposit-shortfall',
    title: 'Deposit Shortfall Claims',
    description: 'When deposit doesn\'t cover damage',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  // Process pages (4)
  mcolProcess: {
    href: '/money-claim-online-mcol',
    title: 'MCOL Step-by-Step Guide',
    description: 'Money Claim Online walkthrough',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  ccjEnforcement: {
    href: '/money-claim-ccj-enforcement',
    title: 'CCJ Enforcement Options',
    description: 'Bailiffs, wages & charging orders',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  smallClaimsCourt: {
    href: '/money-claim-small-claims-landlord',
    title: 'Small Claims for Landlords',
    description: 'Claims under £10,000 explained',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  defendedClaims: {
    href: '/money-claim-tenant-defends',
    title: 'When Tenant Defends Claim',
    description: 'Prepare for disputed claims',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// Money Claim Form/Template Pages
export const moneyClaimForms = {
  n1Form: {
    href: '/money-claim-n1-claim-form',
    title: 'N1 Claim Form Template',
    description: 'Blank court claim form (England)',
    icon: 'document' as const,
    type: 'page' as const,
  },
  letterBeforeAction: {
    href: '/money-claim-letter-before-action',
    title: 'Letter Before Action Template',
    description: 'Pre-action protocol letter',
    icon: 'document' as const,
    type: 'page' as const,
  },
  scheduleOfDebt: {
    href: '/money-claim-schedule-of-debt',
    title: 'Schedule of Debt Template',
    description: 'Itemised rent arrears schedule',
    icon: 'document' as const,
    type: 'page' as const,
  },
  financialStatement: {
    href: '/money-claim-pap-financial-statement',
    title: 'PAP Financial Statement',
    description: 'Pre-action protocol reply form',
    icon: 'document' as const,
    type: 'page' as const,
  },
};

// Money Claim Blog Posts (Informational)
// Note: Some blog posts are planned but not yet created - commented out to prevent 404s
export const moneyClaimBlogs = {
  // evidenceGuide: {
  //   href: '/blog/money-claim-evidence-guide',
  //   title: 'What Evidence You Need for a Money Claim',
  //   description: 'Essential documents & photos',
  //   icon: 'legal' as const,
  //   type: 'guide' as const,
  // },
  fairWearAndTear: {
    href: '/blog/fair-wear-tear-vs-tenant-damage',
    title: 'Fair Wear and Tear Explained',
    description: 'What you can and cannot claim',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  letterBeforeActionGuide: {
    href: '/blog/how-to-write-letter-before-action-unpaid-rent',
    title: 'Letter Before Action Guide',
    description: 'How to write a proper LBA',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  // mcolVsSolicitor: {
  //   href: '/blog/mcol-vs-solicitor-comparison',
  //   title: 'MCOL vs Solicitor: Which is Better?',
  //   description: 'Cost & time comparison',
  //   icon: 'legal' as const,
  //   type: 'guide' as const,
  // },
  ccjConsequences: {
    href: '/blog/what-is-county-court-judgment-landlords',
    title: 'What Happens When Tenant Gets CCJ',
    description: 'Credit impact & enforcement',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  interestCalculation: {
    href: '/blog/calculating-interest-tenant-debt',
    title: 'Calculating Interest on Rent Arrears',
    description: 'Statutory 8% interest explained',
    icon: 'calculator' as const,
    type: 'guide' as const,
  },
  // depositVsCourt: {
  //   href: '/blog/deposit-dispute-vs-court-claim',
  //   title: 'Deposit Dispute vs Court Claim',
  //   description: 'Which route to take',
  //   icon: 'legal' as const,
  //   type: 'guide' as const,
  // },
  // enforcingJudgment: {
  //   href: '/blog/enforcing-money-judgment',
  //   title: 'Enforcing a Money Judgment',
  //   description: 'Post-CCJ collection options',
  //   icon: 'legal' as const,
  //   type: 'guide' as const,
  // },
  // tenantTracingGuide: {
  //   href: '/blog/tracing-former-tenant',
  //   title: 'How to Trace a Former Tenant',
  //   description: 'Find tenants who left owing money',
  //   icon: 'legal' as const,
  //   type: 'guide' as const,
  // },
  courtHearingPrep: {
    href: '/blog/small-claims-court-tips-landlords',
    title: 'Preparing for Small Claims Hearing',
    description: 'What to expect on the day',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// Pre-built link groups for common use cases
export const evictionRelatedLinks = dedupeLinksByHref([
  productLinks.noticeOnly,
  ...currentEnglandFrameworkLinks,
  landingPageLinks.evictionTemplate,
  guideLinks.section21Notice,
  guideLinks.howToEvictTenant,
  productLinks.completePack,
  guideLinks.walesEviction,
  guideLinks.scotlandEviction,
]);

export const section21RelatedLinks = dedupeLinksByHref([
  productLinks.noticeOnly,
  ...currentEnglandFrameworkLinks,
  landingPageLinks.evictionTemplate,
  guideLinks.section21Notice,
  guideLinks.section21BanUk,
  blogLinks.whatIsSection21,
  productLinks.completePack,
]);

export const section8RelatedLinks = dedupeLinksByHref([
  productLinks.noticeOnly,
  ...currentEnglandFrameworkLinks,
  toolLinks.section8NoticeDateCalculator,
  landingPageLinks.evictionTemplate,
  guideLinks.section21Notice,
  productLinks.completePack,
  toolLinks.section8Validator,
  toolLinks.section8Generator,
  blogLinks.rentArrearsEviction,
]);

export const rentArrearsRelatedLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidRent,
  productLinks.moneyClaim,
  toolLinks.section8NoticeDateCalculator,
  toolLinks.rentDemandLetter,
  toolLinks.rentArrearsCalculator,
  landingPageLinks.rentArrearsTemplate,
]);

export const tenancyRelatedLinks = [
  productLinks.tenancyAgreement,
  landingPageLinks.tenancyTemplate,
];

// Ask Heaven - Free Q&A tool (defined early so it can be used in jurisdiction link groups)
export const askHeavenLink = {
  href: '/ask-heaven',
  title: 'Ask Heaven',
  description: 'Free UK landlord Q&A tool',
  icon: 'legal' as const,
  type: 'tool' as const,
};

// Jurisdiction-specific link groups (with Ask Heaven for uncertainty resolution)
export const walesRelatedLinks = [
  askHeavenLink,
  guideLinks.walesEviction,
  landingPageLinks.walesEvictionTemplate,
  guideLinks.howToEvictTenant,
  productLinks.noticeOnly,
];

export const scotlandRelatedLinks = [
  askHeavenLink,
  guideLinks.scotlandEviction,
  landingPageLinks.scotlandNoticeToLeaveTemplate,
  guideLinks.howToEvictTenant,
  productLinks.noticeOnly,
];

export const moneyClaimRelatedLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidRent,
  moneyClaimForms.letterBeforeAction,
  moneyClaimGuides.mcolProcess,
  productLinks.moneyClaim,
  toolLinks.rentArrearsCalculator,
  toolLinks.rentDemandLetter,
]);

// Ask Heaven related links group
export const askHeavenRelatedLinks = [
  askHeavenLink,
  guideLinks.howToEvictTenant,
  guideLinks.moneyClaimGuide,
  guideLinks.walesEviction,
  guideLinks.scotlandEviction,
  toolLinks.rentArrearsCalculator,
  toolLinks.section21Validator,
  toolLinks.section8Validator,
  toolLinks.section21Generator,
  toolLinks.section8Generator,
];

// Updated eviction links to include Ask Heaven
export const evictionWithAdviceLinks = [
  askHeavenLink,
  guideLinks.howToEvictTenant,
  productLinks.noticeOnly,
  productLinks.completePack,
  guideLinks.walesEviction,
  guideLinks.scotlandEviction,
];

// Updated rent arrears links to include Ask Heaven
export const rentArrearsWithAdviceLinks = dedupeLinksByHref([
  askHeavenLink,
  guideLinks.moneyClaimGuide,
  productLinks.moneyClaim,
  toolLinks.rentDemandLetter,
  toolLinks.rentArrearsCalculator,
  landingPageLinks.rentArrearsTemplate,
]);

// SEO page related link groups (Q1/Q2 2026)
export const tenantWontLeaveRelatedLinks = [
  guideLinks.howToEvictTenant,
  guideLinks.evictionProcessUk,
  productLinks.completePack,
  guideLinks.section21BanUk,
  guideLinks.section8Notice,
  toolLinks.section21Generator,
  toolLinks.section8Generator,
  guideLinks.possessionClaimGuide,
];

export const tenantNotPayingRentRelatedLinks = dedupeLinksByHref([
  guideLinks.tenantNotPayingRent,
  guideLinks.section8Notice,
  guideLinks.section21BanUk,
  productLinks.moneyClaim,
  productLinks.completePack,
  landingPageLinks.section8Template,
  toolLinks.section8NoticeDateCalculator,
  toolLinks.section8Generator,
  toolLinks.rentDemandLetter,
  toolLinks.rentArrearsCalculator,
]);

export const possessionClaimRelatedLinks = dedupeLinksByHref([
  productLinks.completePack,
  productLinks.noticeOnly,
  guideLinks.n5bFormGuide,
  guideLinks.warrantOfPossession,
  landingPageLinks.section21Template,
  landingPageLinks.section8Template,
]);

export const evictionCostRelatedLinks = dedupeLinksByHref([
  guideLinks.howToEvictTenant,
  guideLinks.evictionProcessUk,
  guideLinks.section8Notice,
  guideLinks.section21BanUk,
  productLinks.moneyClaim,
  guideLinks.possessionClaimGuide,
  guideLinks.moneyClaimGuide,
  toolLinks.rentArrearsCalculator,
]);

export const n5bFormRelatedLinks = dedupeLinksByHref([
  productLinks.completePack,
  guideLinks.possessionClaimGuide,
  guideLinks.warrantOfPossession,
  landingPageLinks.section21Template,
  toolLinks.section21Validator,
]);

export const warrantOfPossessionRelatedLinks = [
  productLinks.completePack,
  guideLinks.possessionClaimGuide,
  guideLinks.n5bFormGuide,
  guideLinks.evictionCostUk,
  guideLinks.howToEvictTenant,
];

// ============================================
// MONEY CLAIM SEO LINK GROUPS (Q1 2026)
// ============================================

// General money claim links (for hub pages)
export const moneyClaimHubLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidRent,
  moneyClaimGuides.unpaidBills,
  moneyClaimGuides.propertyDamage,
  moneyClaimGuides.cleaningCosts,
  moneyClaimGuides.mcolProcess,
  productLinks.moneyClaim,
  moneyClaimGuides.unpaidUtilities,
  toolLinks.rentArrearsCalculator,
  toolLinks.rentDemandLetter,
]);

// Property damage focused links
export const moneyClaimDamageLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.propertyDamage,
  moneyClaimGuides.carpetDamage,
  moneyClaimGuides.wallDamage,
  moneyClaimGuides.bathroomDamage,
  moneyClaimGuides.applianceDamage,
  moneyClaimGuides.gardenDamage,
  moneyClaimGuides.depositShortfall,
  productLinks.moneyClaim,
  moneyClaimBlogs.fairWearAndTear,
]);

// Cleaning focused links
export const moneyClaimCleaningLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.cleaningCosts,
  moneyClaimGuides.abandonedGoods,
  moneyClaimGuides.gardenDamage,
  moneyClaimGuides.depositShortfall,
  productLinks.moneyClaim,
  moneyClaimBlogs.fairWearAndTear,
  // moneyClaimBlogs.evidenceGuide, // Blog post not yet published
]);

// Utilities and bills focused links
export const moneyClaimUtilitiesLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidBills,
  moneyClaimGuides.unpaidUtilities,
  moneyClaimGuides.formerTenant,
  productLinks.moneyClaim,
  moneyClaimGuides.councilTax,
  // moneyClaimBlogs.evidenceGuide, // Blog post not yet published
]);

// Rent arrears focused links
export const moneyClaimRentLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidRent,
  moneyClaimGuides.formerTenant,
  moneyClaimGuides.guarantorClaims,
  toolLinks.rentArrearsCalculator,
  productLinks.moneyClaim,
  moneyClaimGuides.rentArrearsFromTenant,
  moneyClaimGuides.sueTenantUnpaidRent,
  moneyClaimGuides.breakClause,
  toolLinks.rentDemandLetter,
  moneyClaimBlogs.interestCalculation,
]);

// Court process focused links
export const moneyClaimProcessLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.mcolProcess,
  moneyClaimForms.n1Form,
  moneyClaimForms.letterBeforeAction,
  moneyClaimGuides.ccjEnforcement,
  productLinks.moneyClaim,
  moneyClaimGuides.smallClaimsCourt,
  moneyClaimGuides.defendedClaims,
  moneyClaimBlogs.courtHearingPrep,
]);

// Enforcement focused links
export const moneyClaimEnforcementLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.ccjEnforcement,
  moneyClaimGuides.formerTenant,
  productLinks.moneyClaim,
  // moneyClaimBlogs.enforcingJudgment, // Blog post not yet published
  moneyClaimBlogs.ccjConsequences,
  // moneyClaimBlogs.tenantTracingGuide, // Blog post not yet published
]);

// Form page focused links
export const moneyClaimFormLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimForms.letterBeforeAction,
  moneyClaimForms.scheduleOfDebt,
  moneyClaimForms.n1Form,
  moneyClaimGuides.mcolProcess,
  productLinks.moneyClaim,
  moneyClaimForms.financialStatement,
  moneyClaimBlogs.letterBeforeActionGuide,
]);

// Blog post sidebar links
export const moneyClaimBlogSidebarLinks = dedupeLinksByHref([
  guideLinks.moneyClaimGuide,
  moneyClaimGuides.unpaidRent,
  moneyClaimGuides.propertyDamage,
  moneyClaimGuides.cleaningCosts,
  moneyClaimGuides.mcolProcess,
  productLinks.moneyClaim,
  toolLinks.rentArrearsCalculator,
  moneyClaimForms.letterBeforeAction,
]);

// ============================================
// TENANCY AGREEMENT SEO LINK GROUPS (Q1 2026)
// ============================================

// Individual tenancy agreement page links
export const tenancyAgreementPageLinks = {
  // England
  astTemplate: {
    href: '/assured-shorthold-tenancy-agreement-template',
    title: 'AST Template 2026',
    description: 'Assured Shorthold Tenancy agreement',
    icon: 'document' as const,
    type: 'page' as const,
  },
  astTemplateEngland: {
    href: '/assured-shorthold-tenancy-agreement-template',
    title: 'AST Legacy Guide',
    description: 'Legacy AST terminology explained for England landlords',
    icon: 'document' as const,
    type: 'page' as const,
  },
  tenancyAgreementFree: {
    href: '/tenancy-agreement-template',
    title: 'England Agreement Example',
    description: 'Real example and guide for the main England tenancy route',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  jointTenancy: {
    href: '/joint-tenancy-agreement-template',
    title: 'Joint Tenancy Template',
    description: 'Multiple tenant agreements',
    icon: 'document' as const,
    type: 'page' as const,
  },
  // Wales
  occupationContractWales: {
    href: '/occupation-contract-template-wales',
    title: 'Wales Occupation Contract',
    description: 'Renting Homes Act 2016 compliant',
    icon: 'document' as const,
    type: 'page' as const,
  },
  rentingHomesWrittenStatement: {
    href: '/renting-homes-wales-written-statement',
    title: 'Written Statement Wales',
    description: 'Required landlord documentation',
    icon: 'document' as const,
    type: 'page' as const,
  },
  standardOccupationContract: {
    href: '/standard-occupation-contract-wales',
    title: 'Standard Occupation Contract',
    description: 'Wales SOC template',
    icon: 'document' as const,
    type: 'page' as const,
  },
  walesTenancyTemplate: {
    href: '/wales-tenancy-agreement-template',
    title: 'Wales Tenancy Template',
    description: 'Occupation contract guide',
    icon: 'document' as const,
    type: 'page' as const,
  },
  // Scotland
  prtTemplate: {
    href: '/private-residential-tenancy-agreement-template',
    title: 'PRT Template 2026',
    description: 'Scotland Private Residential Tenancy',
    icon: 'document' as const,
    type: 'page' as const,
  },
  prtTemplateScotland: {
    href: '/prt-template-scotland',
    title: 'Scotland PRT Template',
    description: 'Private Housing Act 2016 compliant',
    icon: 'document' as const,
    type: 'page' as const,
  },
  scottishTenancyTemplate: {
    href: '/scottish-tenancy-agreement-template',
    title: 'Scottish Tenancy Template',
    description: 'PRT agreement guide',
    icon: 'document' as const,
    type: 'page' as const,
  },
  scotlandModelAgreement: {
    href: '/scotland-prt-model-agreement-guide',
    title: 'Model PRT Agreement Guide',
    description: 'Scottish Government model vs custom',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  // Northern Ireland
  niTenancyTemplate: {
    href: '/northern-ireland-tenancy-agreement-template',
    title: 'NI Tenancy Template',
    description: 'Private Tenancies Act 2022 compliant',
    icon: 'document' as const,
    type: 'page' as const,
  },
  niPrivateTenancy: {
    href: '/ni-private-tenancy-agreement',
    title: 'Private Tenancy Agreement NI',
    description: 'Complete NI tenancy guide',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  niNoticeToQuit: {
    href: '/notice-to-quit-northern-ireland-guide',
    title: 'Notice to Quit NI Guide',
    description: 'NI eviction notice process',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  niTenancyFree: {
    href: '/ni-tenancy-agreement-template-free',
    title: 'Free NI Templates Comparison',
    description: 'Risks of free templates',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// England tenancy agreement links
export const tenancyAgreementEnglandLinks = [
  productLinks.tenancyAgreement,
  {
    href: '/standard-tenancy-agreement',
    title: 'Standard Tenancy Agreement & Setup Pack',
    description: 'Baseline England residential route for straightforward whole-property lets.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  {
    href: '/premium-tenancy-agreement',
    title: 'Premium Tenancy Agreement & Management Pack',
    description:
      'Ordinary-residential premium route with fuller management and operational detail.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  {
    href: '/student-tenancy-agreement',
    title: 'Student Tenancy Agreement',
    description: 'England student-focused route with guarantor and end-of-term detail.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  {
    href: '/hmo-shared-house-tenancy-agreement',
    title: 'HMO / Shared House Tenancy Agreement & House Management Pack',
    description: 'England shared-house route with communal-area controls and sharer drafting.',
    icon: 'home' as const,
    type: 'page' as const,
  },
  {
    href: '/lodger-agreement',
    title: 'Room Let / Lodger Agreement & Shared Home Pack',
    description:
      'Resident-landlord room-let route kept separate from the assured-tenancy products.',
    icon: 'home' as const,
    type: 'page' as const,
  },
  tenancyAgreementPageLinks.astTemplate,
  landingPageLinks.tenancyTemplate,
  {
    href: '/assured-periodic-tenancy-agreement',
    title: 'Assured Periodic Guide',
    description: 'Support page explaining newer England terminology',
    icon: 'document' as const,
    type: 'page' as const,
  },
  askHeavenLink,
];

// Wales tenancy agreement links
export const tenancyAgreementWalesLinks = [
  productLinks.tenancyAgreement,
  tenancyAgreementPageLinks.occupationContractWales,
  tenancyAgreementPageLinks.rentingHomesWrittenStatement,
  tenancyAgreementPageLinks.standardOccupationContract,
  tenancyAgreementPageLinks.walesTenancyTemplate,
  guideLinks.walesEviction,
  askHeavenLink,
];

// Scotland tenancy agreement links
export const tenancyAgreementScotlandLinks = [
  productLinks.tenancyAgreement,
  tenancyAgreementPageLinks.prtTemplate,
  tenancyAgreementPageLinks.prtTemplateScotland,
  tenancyAgreementPageLinks.scottishTenancyTemplate,
  tenancyAgreementPageLinks.scotlandModelAgreement,
  guideLinks.scotlandEviction,
  askHeavenLink,
];

// Northern Ireland tenancy agreement links
export const tenancyAgreementNILinks = [
  productLinks.tenancyAgreement,
  tenancyAgreementPageLinks.niTenancyTemplate,
  tenancyAgreementPageLinks.niPrivateTenancy,
  tenancyAgreementPageLinks.niNoticeToQuit,
  tenancyAgreementPageLinks.niTenancyFree,
  askHeavenLink,
];

// ============================================
// TENANCY AGREEMENT SEO LANDING PAGE LINKS (Q1 2026)
// ============================================

// England AST SEO Pages
export const tenancySeoEnglandPages = {
  astMain: {
    href: '/assured-shorthold-tenancy-agreement-template',
    title: 'AST Legacy Guide',
    description: 'Legacy AST terminology routed into the main England agreement example page',
    icon: 'document' as const,
    type: 'page' as const,
  },
  astTemplate: {
    href: '/assured-shorthold-tenancy-agreement-template',
    title: 'AST Tenancy Agreement Template',
    description: 'Older AST template terminology explained for England',
    icon: 'document' as const,
    type: 'page' as const,
  },
  fixedTermPeriodic: {
    href: '/fixed-term-periodic-tenancy-england',
    title: 'Fixed Term vs Periodic Tenancy',
    description: 'Which tenancy type to use (England)',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  jointTenancy: {
    href: '/joint-tenancy-agreement-england',
    title: 'Joint Tenancy Agreement England',
    description: 'Agreements for multiple tenants',
    icon: 'document' as const,
    type: 'page' as const,
  },
  renewUpdate: {
    href: '/renew-tenancy-agreement-england',
    title: 'Renewing a Tenancy Agreement',
    description: 'How to renew or update an AST',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

export const tenancyFunnelPages = {
  englandHub: {
    href: '/products/ast',
    title: 'England Tenancy Agreements for Landlords',
    description:
      'Compare the current England agreements and choose the one that fits the property and occupiers.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  standardTenancyAgreement: {
    href: '/standard-tenancy-agreement',
    title: 'Standard Tenancy Agreement & Setup Pack',
    description: 'For straightforward whole-property residential lets in England.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  premiumTenancyAgreement: {
    href: '/premium-tenancy-agreement',
    title: 'Premium Tenancy Agreement & Management Pack',
    description: 'For ordinary residential lets that need fuller management and operational detail.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  studentTenancyAgreement: {
    href: '/student-tenancy-agreement',
    title: 'Student Tenancy Agreement',
    description: 'England student-focused route with guarantor and end-of-term detail.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  hmoSharedHouseTenancyAgreement: {
    href: '/hmo-shared-house-tenancy-agreement',
    title: 'HMO / Shared House Tenancy Agreement & House Management Pack',
    description: 'England shared-house route with communal-area controls and sharer drafting.',
    icon: 'home' as const,
    type: 'page' as const,
  },
  lodgerAgreement: {
    href: '/lodger-agreement',
    title: 'Room Let / Lodger Agreement & Shared Home Pack',
    description: 'Resident-landlord room-let route kept separate from the assured-tenancy products.',
    icon: 'home' as const,
    type: 'page' as const,
  },
  astAgreementTemplate: {
    href: '/assured-shorthold-tenancy-agreement-template',
    title: 'AST Legacy Guide',
    description: 'Older AST terminology explained with a route to the current England agreement example.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  tenancyAgreementTemplateUk: {
    href: '/tenancy-agreement-template-uk',
    title: 'Tenancy Agreement Template UK',
    description: 'Thin jurisdiction router for England, Wales, Scotland, and Northern Ireland.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  tenancyAgreementEngland2026: {
    href: '/tenancy-agreement-england-2026',
    title: 'England Tenancy Agreement 2026',
    description: 'Transition guide for landlords after 1 May 2026.',
    icon: 'legal' as const,
    type: 'page' as const,
  },
  assuredPeriodicTenancyAgreement: {
    href: '/assured-periodic-tenancy-agreement',
    title: 'Assured Periodic Tenancy Agreement',
    description: 'Plain-English explainer for the current England route.',
    icon: 'document' as const,
    type: 'page' as const,
  },
  hmoTenancyAgreementTemplate: {
    href: '/hmo-tenancy-agreement-template',
    title: 'HMO Tenancy Agreement Template',
    description: 'Dedicated England HMO / Shared House entry page for sharers and communal-house lets.',
    icon: 'home' as const,
    type: 'page' as const,
  },
  rentersRightsInformationSheet2026: {
    href: '/renters-rights-act-information-sheet-2026',
    title: "Renters' Rights Act Information Sheet 2026",
    description: 'Free PDF download page for the official England tenant information sheet.',
    icon: 'document' as const,
    type: 'page' as const,
  },
};

// Scotland PRT SEO Pages
export const tenancySeoScotlandPages = {
  prtMain: {
    href: '/private-residential-tenancy-agreement-scotland',
    title: 'Private Residential Tenancy Agreement',
    description: 'Create a legally valid PRT for Scotland',
    icon: 'document' as const,
    type: 'page' as const,
  },
  prtTemplate: {
    href: '/prt-tenancy-agreement-template-scotland',
    title: 'PRT Template Scotland',
    description: 'Court-ready PRT template',
    icon: 'document' as const,
    type: 'page' as const,
  },
  jointPrt: {
    href: '/joint-prt-tenancy-agreement-scotland',
    title: 'Joint PRT Agreement Scotland',
    description: 'Multiple tenant PRT agreements',
    icon: 'document' as const,
    type: 'page' as const,
  },
  updatePrt: {
    href: '/update-prt-tenancy-agreement-scotland',
    title: 'Updating a PRT Agreement',
    description: 'How to update PRT terms',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  prtMistakes: {
    href: '/common-prt-tenancy-mistakes-scotland',
    title: 'Common PRT Mistakes',
    description: 'Avoid costly landlord errors',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// Wales Occupation Contract SEO Pages
export const tenancySeoWalesPages = {
  occupationContractMain: {
    href: '/standard-occupation-contract-wales',
    title: 'Standard Occupation Contract Wales',
    description: 'Create a valid occupation contract',
    icon: 'document' as const,
    type: 'page' as const,
  },
  occupationContractTemplate: {
    href: '/occupation-contract-template-wales',
    title: 'Occupation Contract Template Wales',
    description: 'Renting Homes Act compliant template',
    icon: 'document' as const,
    type: 'page' as const,
  },
  fixedTermPeriodicWales: {
    href: '/fixed-term-periodic-occupation-contract-wales',
    title: 'Fixed Term vs Periodic Wales',
    description: 'Occupation contract types explained',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
  jointOccupationContract: {
    href: '/joint-occupation-contract-wales',
    title: 'Joint Occupation Contract Wales',
    description: 'Contracts for multiple holders',
    icon: 'document' as const,
    type: 'page' as const,
  },
  updateOccupationContract: {
    href: '/update-occupation-contract-wales',
    title: 'Updating an Occupation Contract',
    description: 'How to update contract terms',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// Northern Ireland Tenancy SEO Pages
export const tenancySeoNIPages = {
  niTenancyMain: {
    href: '/tenancy-agreement-northern-ireland',
    title: 'Tenancy Agreement Northern Ireland',
    description: 'Create a legally valid NI tenancy',
    icon: 'document' as const,
    type: 'page' as const,
  },
  niTenancyTemplate: {
    href: '/northern-ireland-tenancy-agreement-template',
    title: 'NI Tenancy Agreement Template',
    description: 'Private Tenancies Act compliant',
    icon: 'document' as const,
    type: 'page' as const,
  },
  niFixedTerm: {
    href: '/fixed-term-tenancy-agreement-northern-ireland',
    title: 'Fixed Term Tenancy NI',
    description: 'Fixed term agreements in NI',
    icon: 'document' as const,
    type: 'page' as const,
  },
  niJointTenancy: {
    href: '/joint-tenancy-agreement-northern-ireland',
    title: 'Joint Tenancy Agreement NI',
    description: 'Multiple tenant agreements NI',
    icon: 'document' as const,
    type: 'page' as const,
  },
  niUpdateTenancy: {
    href: '/update-tenancy-agreement-northern-ireland',
    title: 'Updating a Tenancy Agreement NI',
    description: 'How to renew or update NI tenancy',
    icon: 'legal' as const,
    type: 'guide' as const,
  },
};

// Related link groups for each jurisdiction's tenancy pages

// England AST Related Links
export const astMainRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancySeoEnglandPages.astTemplate,
  tenancySeoEnglandPages.fixedTermPeriodic,
  tenancySeoEnglandPages.jointTenancy,
  landingPageLinks.section21Template,
  guideLinks.howToEvictTenant,
  askHeavenLink,
];

export const astTemplateRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancySeoEnglandPages.astMain,
  tenancySeoEnglandPages.fixedTermPeriodic,
  tenancySeoEnglandPages.renewUpdate,
  landingPageLinks.section21Template,
  guideLinks.section21Notice,
  askHeavenLink,
];

export const fixedTermPeriodicEnglandRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancySeoEnglandPages.astMain,
  tenancySeoEnglandPages.astTemplate,
  tenancySeoEnglandPages.renewUpdate,
  landingPageLinks.section21Template,
  blogLinks.evictionTimeline,
  askHeavenLink,
];

export const jointTenancyEnglandRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancySeoEnglandPages.astMain,
  tenancySeoEnglandPages.astTemplate,
  toolLinks.hmoChecker,
  landingPageLinks.section21Template,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const renewUpdateEnglandRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancySeoEnglandPages.astMain,
  tenancySeoEnglandPages.astTemplate,
  tenancySeoEnglandPages.fixedTermPeriodic,
  productLinks.premiumTenancyAgreement,
  residentialDocumentLinks.documentsHub,
  landingPageLinks.section21Template,
  guideLinks.howToEvictTenant,
  askHeavenLink,
];

export const tenancyProductMoneyPageLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.standardTenancyAgreement,
  tenancyFunnelPages.premiumTenancyAgreement,
  tenancyFunnelPages.studentTenancyAgreement,
  tenancyFunnelPages.hmoSharedHouseTenancyAgreement,
  tenancyFunnelPages.lodgerAgreement,
  tenancyFunnelPages.astAgreementTemplate,
  tenancyFunnelPages.assuredPeriodicTenancyAgreement,
];

export const astAgreementTemplateRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.assuredPeriodicTenancyAgreement,
  productLinks.tenancyAgreement,
  askHeavenLink,
];

export const tenancyAgreementTemplateUkRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.assuredPeriodicTenancyAgreement,
  productLinks.tenancyAgreement,
  askHeavenLink,
];

export const tenancyAgreementEngland2026RelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.astAgreementTemplate,
  tenancyFunnelPages.assuredPeriodicTenancyAgreement,
  askHeavenLink,
];

export const assuredPeriodicTenancyAgreementRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.astAgreementTemplate,
  productLinks.tenancyAgreement,
  askHeavenLink,
];

export const hmoTenancyAgreementTemplateRelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.astAgreementTemplate,
  toolLinks.hmoChecker,
  askHeavenLink,
];

export const rentersRightsInformationSheet2026RelatedLinks = [
  tenancyFunnelPages.englandHub,
  tenancyFunnelPages.standardTenancyAgreement,
  tenancyFunnelPages.studentTenancyAgreement,
  tenancyFunnelPages.hmoSharedHouseTenancyAgreement,
  tenancyFunnelPages.lodgerAgreement,
  tenancyFunnelPages.assuredPeriodicTenancyAgreement,
  residentialDocumentLinks.documentsHub,
];

// Scotland PRT Related Links
export const prtMainRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoScotlandPages.prtTemplate,
  tenancySeoScotlandPages.jointPrt,
  tenancySeoScotlandPages.prtMistakes,
  guideLinks.scotlandEviction,
  landingPageLinks.scotlandNoticeToLeaveTemplate,
  askHeavenLink,
];

export const prtTemplateRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoScotlandPages.prtMain,
  tenancySeoScotlandPages.updatePrt,
  tenancySeoScotlandPages.prtMistakes,
  guideLinks.scotlandEviction,
  landingPageLinks.scotlandNoticeToLeaveTemplate,
  askHeavenLink,
];

export const jointPrtRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoScotlandPages.prtMain,
  tenancySeoScotlandPages.prtTemplate,
  tenancySeoScotlandPages.prtMistakes,
  guideLinks.scotlandEviction,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const updatePrtRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoScotlandPages.prtMain,
  tenancySeoScotlandPages.prtTemplate,
  tenancySeoScotlandPages.prtMistakes,
  guideLinks.scotlandEviction,
  landingPageLinks.scotlandNoticeToLeaveTemplate,
  askHeavenLink,
];

export const prtMistakesRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoScotlandPages.prtMain,
  tenancySeoScotlandPages.prtTemplate,
  tenancySeoScotlandPages.updatePrt,
  guideLinks.scotlandEviction,
  landingPageLinks.scotlandNoticeToLeaveTemplate,
  askHeavenLink,
];

// Wales Occupation Contract Related Links
export const occupationContractMainRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoWalesPages.occupationContractTemplate,
  tenancySeoWalesPages.fixedTermPeriodicWales,
  tenancySeoWalesPages.jointOccupationContract,
  guideLinks.walesEviction,
  landingPageLinks.walesEvictionTemplate,
  askHeavenLink,
];

export const occupationContractTemplateRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoWalesPages.occupationContractMain,
  tenancySeoWalesPages.updateOccupationContract,
  tenancySeoWalesPages.fixedTermPeriodicWales,
  guideLinks.walesEviction,
  landingPageLinks.walesEvictionTemplate,
  askHeavenLink,
];

export const fixedTermPeriodicWalesRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoWalesPages.occupationContractMain,
  tenancySeoWalesPages.occupationContractTemplate,
  tenancySeoWalesPages.updateOccupationContract,
  guideLinks.walesEviction,
  landingPageLinks.walesEvictionTemplate,
  askHeavenLink,
];

export const jointOccupationContractRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoWalesPages.occupationContractMain,
  tenancySeoWalesPages.occupationContractTemplate,
  guideLinks.walesEviction,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const updateOccupationContractRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoWalesPages.occupationContractMain,
  tenancySeoWalesPages.occupationContractTemplate,
  tenancySeoWalesPages.fixedTermPeriodicWales,
  guideLinks.walesEviction,
  landingPageLinks.walesEvictionTemplate,
  askHeavenLink,
];

// Northern Ireland Tenancy Related Links
export const niTenancyMainRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoNIPages.niTenancyTemplate,
  tenancySeoNIPages.niFixedTerm,
  tenancySeoNIPages.niJointTenancy,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const niTenancyTemplateRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoNIPages.niTenancyMain,
  tenancySeoNIPages.niUpdateTenancy,
  tenancySeoNIPages.niFixedTerm,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const niFixedTermRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoNIPages.niTenancyMain,
  tenancySeoNIPages.niTenancyTemplate,
  tenancySeoNIPages.niUpdateTenancy,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const niJointTenancyRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoNIPages.niTenancyMain,
  tenancySeoNIPages.niTenancyTemplate,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];

export const niUpdateTenancyRelatedLinks = [
  productLinks.tenancyAgreement,
  tenancySeoNIPages.niTenancyMain,
  tenancySeoNIPages.niTenancyTemplate,
  tenancySeoNIPages.niFixedTerm,
  guideLinks.moneyClaimGuide,
  askHeavenLink,
];
