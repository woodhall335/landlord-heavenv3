import { getGoldenPackProofData, type GoldenPackKey } from './golden-pack-proof';

export const regionalTenancySamples = [
  {
    jurisdiction: 'Wales',
    title: 'Fixed-term Standard Occupation Contract',
    description: 'Preview the generated Wales fixed-term contract before starting the Wales-specific wizard.',
    legacyFile: 'wales-fixed-standard-occupation-contract-sample.pdf',
    packKey: 'wales_fixed_standard_occupation_contract',
    documentType: 'wales_fixed_standard_occupation_contract',
    productHref: '/tenancy-agreements/wales',
  },
  {
    jurisdiction: 'Wales',
    title: 'Periodic Standard Occupation Contract',
    description: 'Preview the generated Wales periodic contract and its jurisdiction-specific structure.',
    legacyFile: 'wales-periodic-standard-occupation-contract-sample.pdf',
    packKey: 'wales_periodic_standard_occupation_contract',
    documentType: 'wales_periodic_standard_occupation_contract',
    productHref: '/tenancy-agreements/wales',
  },
  {
    jurisdiction: 'Scotland',
    title: 'Standard Private Residential Tenancy',
    description: 'Preview the generated open-ended Scotland PRT and supporting structure.',
    legacyFile: 'scotland-prt-sample.pdf',
    packKey: 'scotland_standard_prt',
    documentType: 'scotland_private_residential_tenancy_agreement',
    productHref: '/tenancy-agreements/scotland',
  },
  {
    jurisdiction: 'Northern Ireland',
    title: 'Standard Private Tenancy Agreement',
    description: 'Preview the generated Northern Ireland agreement before using the regional wizard.',
    legacyFile: 'northern-ireland-tenancy-agreement-sample.pdf',
    packKey: 'northern_ireland_standard_tenancy_agreement',
    documentType: 'northern_ireland_private_tenancy_agreement',
    productHref: '/tenancy-agreements/northern-ireland',
  },
] as const;

export function getRegionalTenancySamplePdfHref(sample: {
  packKey: GoldenPackKey;
  documentType: string;
}): string | undefined {
  return getGoldenPackProofData(sample.packKey)?.allEntries.find(
    (entry) => entry.documentType === sample.documentType
  )?.pdfHref;
}
