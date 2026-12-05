import { PUBLIC_PRODUCT_DESCRIPTORS, type PublicProductKey } from '@/lib/public-products';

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

export function getProductRevealStory(pagePath: string): ProductRevealStory | undefined {
  const descriptor = Object.values(PUBLIC_PRODUCT_DESCRIPTORS).find((item) => item.landingHref === pagePath);
  if (!descriptor) return undefined;
  const copy = copies[descriptor.key];
  const wizard = new URL(descriptor.wizardHref, 'https://landlordheaven.co.uk');
  wizard.searchParams.set('src', 'product_scroll_reveal');
  wizard.searchParams.set('jurisdiction', descriptor.jurisdiction);
  return {
    ...copy, key: descriptor.key, pagePath, eyebrow: descriptor.eyebrow,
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
    price, href, cta: jurisdiction === 'wales' ? 'Create a fixed-term contract' : jurisdiction === 'scotland' ? 'Create my Scottish PRT' : 'Create my NI agreement', variant: 'agreement',
  };
}

export function getAssistedRevealStory(service: 'section8' | 'possession' | 'money_claim' | 'overview', pagePath: string, href: string): ProductRevealStory {
  const baseKey = service === 'section8' ? 'notice_only' : service === 'money_claim' ? 'money_claim' : 'complete_pack';
  const copy = copies[baseKey];
  return {
    ...copy, key: `assisted_${service}`, pagePath, eyebrow: 'Assisted document preparation',
    photo: `/images/photography/${copy.photo}.webp`, price: '', priceNote: 'Free consultation · Scope confirmed before payment',
    href, cta: service === 'overview' ? 'Choose my preparation service' : 'Book my free consultation',
    title: service === 'section8' ? 'A helping hand with your notice.' : service === 'money_claim' ? 'Help bringing your rent claim together.' : service === 'possession' ? 'Your evidence. A structured court file.' : 'Your next step, prepared with care.',
    description: 'Start with a free consultation. We check the documents and agree the preparation work so you know what is included before you pay. This is document preparation, not legal representation.',
    document: service === 'overview' ? 'Assisted preparation' : copy.document,
    steps: ['Discuss your case and documents', 'Agree the preparation scope', 'Review your prepared paperwork'],
  };
}
