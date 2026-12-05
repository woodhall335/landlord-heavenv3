import { PUBLIC_PRODUCT_DESCRIPTORS, type PublicProductKey } from '@/lib/public-products';

export interface ProductRevealWalkthrough {
  questionTitle: string;
  fields: [string, string, string];
  reviewTitle: string;
  checks: [string, string, string];
  previewTitle: string;
  documents: [string, string, string];
}

export interface ProductRevealStory {
  key: string;
  pagePath: string;
  eyebrow: string;
  title: string;
  description: string;
  photo: string;
  document: string;
  steps: [string, string, string];
  cta: string;
  href: string;
  price: string;
  variant: 'phone' | 'file' | 'ledger' | 'market' | 'agreement';
  walkthrough: ProductRevealWalkthrough;
  priceNote?: string;
  secondary?: { label: string; href: string };
}

type StoryCopy = Pick<ProductRevealStory, 'title' | 'description' | 'photo' | 'document' | 'steps' | 'cta' | 'variant'>;
const copies: Record<PublicProductKey, StoryCopy> = {
  notice_only: {
    title: 'Your notice. Your next step.',
    description: 'Start with your tenancy facts. Check the grounds, preview your Section 8 notice and keep the service steps together.',
    photo: 'section8-london-terraces', document: 'Notice & service file',
    steps: ['Tenancy and grounds', 'Section 8 notice', 'Service instructions'],
    cta: 'Create my Section 8 notice', variant: 'phone',
  },
  complete_pack: {
    title: 'From notice to court file.',
    description: 'Prepare the notice and possession paperwork in one guided file, with practical instructions for service, filing and the hearing.',
    photo: 'product-court-file', document: 'Possession preparation file',
    steps: ['Notice and service record', 'N5, N119 and witness statement', 'Evidence index and hearing guide'],
    cta: 'Prepare my complete pack', variant: 'file',
  },
  money_claim: {
    title: 'Turn unpaid rent into a clear claim.',
    description: 'Bring the figures, correspondence and claim wording together. Follow a guided route from the letter before claim to your filing steps.',
    photo: 'product-money-claim', document: 'Rent debt claim file',
    steps: ['Rent and payment history', 'Letter before claim', 'Claim wording and filing guide'],
    cta: 'Prepare my money claim', variant: 'ledger',
  },
  section13_standard: {
    title: 'A clearer route to your new rent.',
    description: 'Review the market evidence, choose your proposed rent and prepare your Section 13 notice with the supporting service records.',
    photo: 'product-rent-street', document: 'Rent increase preparation',
    steps: ['Property and current rent', 'Market evidence and proposed rent', 'Form 4A and service guidance'],
    cta: 'Prepare my rent increase', variant: 'market',
  },
  section13_defensive: {
    title: 'Your rent figure. Its supporting evidence.',
    description: 'Organise your rent justification, comparable evidence and response paperwork so you can prepare for a tenant challenge.',
    photo: 'product-rent-evidence', document: 'Rent challenge preparation',
    steps: ['Proposed rent and market evidence', 'Rent justification and response', 'Tribunal preparation bundle'],
    cta: 'Build my defence pack', variant: 'file',
  },
  ast: {
    title: 'The right agreement starts here.',
    description: 'Compare the agreement options for your letting, then answer guided questions about the property and the people moving in.',
    photo: 'product-tenancy-keys', document: 'Choose your tenancy route',
    steps: ['Property location', 'Type of letting', 'Agreement and setup records'],
    cta: 'Compare agreement options', variant: 'agreement',
  },
  england_standard_tenancy_agreement: {
    title: 'Start your tenancy on clear terms.',
    description: 'Choose where the property is, add your tenancy details and review the agreement and practical setup records before payment.',
    photo: 'product-tenancy-keys', document: 'Tenancy setup pack',
    steps: ['Property location and occupiers', 'Rent, deposit and tenancy details', 'Agreement and supporting records'],
    cta: 'Choose my property location', variant: 'agreement',
  },
  england_premium_tenancy_agreement: {
    title: 'More detail for the way you let.',
    description: 'Build your premium agreement around your property and management arrangements, with supporting records kept in the same pack.',
    photo: 'product-lodger-room', document: 'Premium tenancy setup',
    steps: ['Property and occupiers', 'Detailed letting arrangements', 'Agreement and management records'],
    cta: 'Create my premium agreement', variant: 'agreement',
  },
  england_student_tenancy_agreement: {
    title: 'A fresh start for your student let.',
    description: 'Set out the student letting details, occupiers and rent in a guided agreement pack tailored to your answers.',
    photo: 'product-student-room', document: 'Student tenancy setup',
    steps: ['Student property and occupiers', 'Rent and household arrangements', 'Agreement and move-in records'],
    cta: 'Create my student agreement', variant: 'agreement',
  },
  england_hmo_shared_house_tenancy_agreement: {
    title: 'Shared home. Clear arrangements.',
    description: 'Bring the rooms, shared spaces and household arrangements into a guided agreement pack for your shared-house letting.',
    photo: 'product-shared-kitchen', document: 'Shared-house tenancy setup',
    steps: ['Rooms and shared spaces', 'Occupiers and household details', 'Agreement and setup records'],
    cta: 'Create my shared-house agreement', variant: 'agreement',
  },
  england_lodger_agreement: {
    title: 'Welcome a lodger with confidence.',
    description: 'Explain the room, shared facilities and living arrangements in a guided agreement for a resident landlord and their lodger.',
    photo: 'product-lodger-room', document: 'Resident landlord & lodger',
    steps: ['Your home and the room', 'Rent and shared facilities', 'Lodger agreement and records'],
    cta: 'Create my lodger agreement', variant: 'agreement',
  },
};

function walkthrough(fields: ProductRevealWalkthrough['fields'], checks: ProductRevealWalkthrough['checks'], documents: ProductRevealWalkthrough['documents'], questionTitle = 'Tell us about your letting'): ProductRevealWalkthrough {
  return { questionTitle, fields, reviewTitle: 'Review the details', checks, previewTitle: 'Preview your pack', documents };
}

const tenancyChecks: ProductRevealWalkthrough['checks'] = ['Property location', 'People, rent and deposit', 'Supporting setup records'];
const agreementWalkthroughs: Partial<Record<PublicProductKey, ProductRevealWalkthrough>> = {
  ast: walkthrough(['Property location', 'Type of letting', 'Agreement options'], tenancyChecks, ['Agreement options', 'Setup checklist', 'Supporting records'], 'Find your agreement'),
  england_standard_tenancy_agreement: walkthrough(['Property nation', 'Landlord and occupiers', 'Rent and deposit'], tenancyChecks, ['Tenancy agreement', 'Setup checklist', 'Handover records']),
  england_premium_tenancy_agreement: walkthrough(['Property and occupiers', 'Management arrangements', 'Rent and deposit'], tenancyChecks, ['Premium agreement', 'Management records', 'Setup documents']),
  england_student_tenancy_agreement: walkthrough(['Student property', 'Occupiers and rent', 'Household arrangements'], tenancyChecks, ['Student tenancy agreement', 'Move-in checklist', 'Supporting records'], 'Set up your student let'),
  england_hmo_shared_house_tenancy_agreement: walkthrough(['Rooms and shared spaces', 'Occupiers', 'Household arrangements'], tenancyChecks, ['Shared-house agreement', 'Household records', 'Setup checklist'], 'Set up your shared house'),
  england_lodger_agreement: walkthrough(['Resident landlord', 'Room and shared facilities', 'Rent arrangements'], ['Living arrangements', 'House rules', 'Handover details'], ['Lodger agreement', 'House rules', 'Keys and handover'], 'Set out your lodger arrangement'),
};

function productWalkthrough(key: PublicProductKey): ProductRevealWalkthrough {
  if (agreementWalkthroughs[key]) return agreementWalkthroughs[key]!;
  switch (key) {
    case 'notice_only': return walkthrough(['Property and tenant', 'Reason for notice', 'Rent and tenancy dates'], ['Grounds and notice dates', 'Service details', 'Rent arrears record'], ['Section 8 notice', 'N215 service record', 'Service instructions'], 'Tell us about your tenancy');
    case 'complete_pack': return walkthrough(['Notice status', 'Tenancy details', 'Available evidence'], ['Notice and service record', 'Forms and statements', 'Evidence index'], ['N5 claim form', 'N119 particulars', 'Witness statement'], 'Bring your case together');
    case 'money_claim': return walkthrough(['Amount owed', 'Payments received', 'Debt breakdown'], ['Debt totals', 'Correspondence', 'Claim wording'], ['Letter before claim', 'Debt schedule', 'Particulars of claim'], 'Set out the unpaid rent');
    case 'section13_standard': return walkthrough(['Current rent', 'Proposed rent', 'Property details'], ['Notice timing', 'Rent justification', 'Service details'], ['Form 4A notice', 'Rent increase summary', 'Service record'], 'Plan your rent increase');
    case 'section13_defensive': return walkthrough(['Proposed rent', 'Comparable evidence', 'Challenge details'], ['Rent rationale', 'Comparable evidence', 'Response paperwork'], ['Market evidence summary', 'Response wording', 'Tribunal preparation'], 'Explain your proposed rent');
    default: return walkthrough(['Property details', 'Occupiers', 'Rent and deposit'], tenancyChecks, ['Agreement', 'Setup checklist', 'Supporting records']);
  }
}

export function getProductRevealStory(pagePath: string): ProductRevealStory | undefined {
  const descriptor = Object.values(PUBLIC_PRODUCT_DESCRIPTORS).find((item) => item.landingHref === pagePath);
  if (!descriptor) return undefined;
  const copy = copies[descriptor.key];
  const wizard = new URL(descriptor.wizardHref, 'https://landlordheaven.co.uk');
  wizard.searchParams.set('src', 'product_scroll_reveal');
  wizard.searchParams.set('jurisdiction', descriptor.jurisdiction);
  return {
    ...copy, key: descriptor.key, pagePath, eyebrow: descriptor.eyebrow, walkthrough: productWalkthrough(descriptor.key),
    photo: `/images/photography/${copy.photo}.webp`, price: descriptor.priceLabel,
    href: descriptor.key === 'ast' ? '#tenancy-product-options' : descriptor.key === 'england_standard_tenancy_agreement' ? '#choose-jurisdiction' : `${wizard.pathname}?${wizard.searchParams.toString()}`,
  };
}

export function getRegionalTenancyReveal(jurisdiction: 'wales' | 'scotland' | 'northern-ireland', pagePath: string, href: string, price: string): ProductRevealStory {
  const regional = {
    wales: { title: 'Your Welsh letting. The right contract.', document: 'Wales occupation contract', photo: 'product-tenancy-keys', steps: ['Choose fixed-term or periodic', 'Property and contract-holder details', 'Contract and supporting records'] },
    scotland: { title: 'A clear start for your Scottish let.', document: 'Private Residential Tenancy', photo: 'product-student-room', steps: ['Property and tenant details', 'Rent and tenancy arrangements', 'PRT and supporting notes'] },
    'northern-ireland': { title: 'Set up your Northern Ireland tenancy.', document: 'Private Tenancy Agreement', photo: 'product-lodger-room', steps: ['Property and tenant details', 'Rent, deposit and setup questions', 'Agreement and practical records'] },
  }[jurisdiction];
  return {
    ...regional, key: `tenancy_${jurisdiction}`, pagePath, eyebrow: 'Tenancy agreement preparation',
    description: 'Follow the questions for your property location and review the agreement and supporting records before payment.',
    steps: regional.steps as [string, string, string], photo: `/images/photography/${regional.photo}.webp`,
    walkthrough: jurisdiction === 'wales' ? walkthrough(['Fixed-term or periodic', 'Contract-holder details', 'Rent and deposit'], ['Contract type', 'Property and people', 'Supporting records'], ['Occupation contract', 'Setup documents', 'Supporting records'], 'Choose your Welsh contract') : jurisdiction === 'scotland' ? walkthrough(['Property details', 'Tenant details', 'Rent arrangements'], ['PRT details', 'People and rent', 'Supporting notes'], ['Private Residential Tenancy', 'Supporting notes', 'Setup records'], 'Set up your Scottish let') : walkthrough(['Property and tenants', 'Rent and deposit', 'Tenancy information'], ['Agreement details', 'Tenancy information', 'Supporting records'], ['Private Tenancy Agreement', 'Tenancy information', 'Rent records'], 'Set up your NI tenancy'),
    price, href, cta: jurisdiction === 'wales' ? 'Create a fixed-term contract' : jurisdiction === 'scotland' ? 'Create my Scottish PRT' : 'Create my NI agreement', variant: 'agreement',
  };
}

export function getAssistedRevealStory(service: 'section8' | 'possession' | 'money_claim' | 'overview', pagePath: string, href: string): ProductRevealStory {
  const baseKey = service === 'section8' ? 'notice_only' : service === 'money_claim' ? 'money_claim' : 'complete_pack';
  const copy = copies[baseKey];
  return {
    ...copy, key: `assisted_${service}`, pagePath, eyebrow: 'Assisted document preparation',
    walkthrough: { ...productWalkthrough(baseKey), questionTitle: 'Start with your situation', fields: ['Your situation', 'Existing paperwork', 'Preparation requested'], reviewTitle: 'Agree the preparation', checks: ['Documents reviewed', 'Scope discussed', 'Preparation agreed'], previewTitle: 'Review your prepared pack' },
    photo: `/images/photography/${copy.photo}.webp`, price: '', priceNote: 'Free consultation · Scope confirmed before payment',
    href, cta: service === 'overview' ? 'Choose my preparation service' : 'Book my free consultation',
    title: service === 'section8' ? 'A helping hand with your notice.' : service === 'money_claim' ? 'Help bringing your rent claim together.' : service === 'possession' ? 'Your evidence. A structured court file.' : 'Your next step, prepared with care.',
    description: 'Start with a free consultation. We check the documents and agree the preparation work so you know what is included before you pay. This is document preparation, not legal representation.',
    document: service === 'overview' ? 'Assisted preparation' : copy.document,
    steps: ['Discuss your case and documents', 'Agree the preparation scope', 'Review your prepared paperwork'],
  };
}

/** The second left-hand message accompanies the settled phone and pack review. */
export function getProductRevealFollowup(story: ProductRevealStory): { eyebrow: string; title: string; description: string } {
  if (story.key.startsWith('assisted_')) return {
    eyebrow: 'Preparation agreed with you', title: 'Your paperwork, brought together.',
    description: 'Once the scope is agreed, we prepare the documents around your information and evidence, with practical instructions for your next step. You review and sign the paperwork yourself.',
  };
  if (story.variant === 'agreement') return {
    eyebrow: 'Review your tenancy setup', title: 'Clear terms. A practical start.',
    description: `Review your ${story.document.toLowerCase()} and supporting records together. Check the details before payment, then keep the documents ready for your tenancy.`,
  };
  if (story.variant === 'market' || story.key === 'section13_defensive') return {
    eyebrow: 'From rent details to paperwork', title: 'A clearer basis for your next step.',
    description: 'Bring your proposed rent, supporting information and relevant checks together. Review the wording and any flagged issues before paying for your pack.',
  };
  if (story.variant === 'ledger') return {
    eyebrow: 'From unpaid rent to a clear file', title: 'The figures. The records. The next step.',
    description: 'Keep the debt breakdown, payments and supporting paperwork together. Review the claim details and any flagged issues before payment.',
  };
  if (story.variant === 'file') return {
    eyebrow: 'Your possession paperwork', title: 'One structured file to work through.',
    description: 'Bring the notice, court forms and supporting evidence into one preparation flow. Review the details and use the instructions to guide service, filing and the hearing.',
  };
  return {
    eyebrow: 'Your notice and service file', title: 'Know what to serve. Keep the record.',
    description: 'Review your Section 8 notice alongside the service paperwork and next-step instructions. Check the details and any flagged issues before payment.',
  };
}
