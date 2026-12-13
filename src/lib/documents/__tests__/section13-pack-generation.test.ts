import JSZip from 'jszip';
import fs from 'fs/promises';
import path from 'path';

import { describe, expect, it } from 'vitest';
import { PDFArray, PDFCheckBox, PDFDict, PDFDocument, PDFName, PDFTextField } from 'pdf-lib';

import {
  FORM_4A_OFFICIAL_FIELD_NAMES,
  generateSection13CoreDocuments,
  generateSection13Pack,
  generateSection13TribunalBundle,
  SECTION13_BUNDLE_DOCUMENT_TYPES,
  SECTION13_DEFENSIVE_DOCUMENT_TYPES,
} from '@/lib/documents/section13-generator';
import { extractPdfText } from '@/lib/evidence/extract-pdf-text';
import { createEmptySection13State } from '@/lib/section13/facts';
import { computeSection13Preview } from '@/lib/section13/rules';
import type { Section13Comparable } from '@/lib/section13/types';

function buildComparable(index: number, monthlyEquivalent: number): Section13Comparable {
  const localComparables = [
    { address: 'Flat 2, The Calls, Leeds LS1', postcode: 'LS1 7BR', distance: 0.2 },
    { address: 'Apartment 14, Sovereign Street, Leeds LS1', postcode: 'LS1 4BA', distance: 0.3 },
    { address: 'Flat 5, Brewery Wharf, Leeds LS10', postcode: 'LS10 1NE', distance: 0.4 },
    { address: 'Apartment 8, Park Row, Leeds LS1', postcode: 'LS1 5HD', distance: 0.4 },
    { address: 'Flat 11, Riverside Court, Leeds LS1', postcode: 'LS1 4AW', distance: 0.5 },
    { address: 'Apartment 6, Wellington Street, Leeds LS1', postcode: 'LS1 2DE', distance: 0.5 },
    { address: 'Flat 3, Dock Street, Leeds LS10', postcode: 'LS10 1JF', distance: 0.5 },
    { address: 'Apartment 21, East Parade, Leeds LS1', postcode: 'LS1 2BH', distance: 0.5 },
  ];
  const comparable = localComparables[index] ?? localComparables[0];

  return {
    source: 'scraped',
    sourceUrl: `https://example.com/leeds-rent-comparable-${index + 1}`,
    sourceDateKind: 'published',
    sourceDateValue: '2026-03-15',
    addressSnippet: comparable.address,
    postcodeNormalized: comparable.postcode,
    distanceMiles: comparable.distance,
    bedrooms: 2,
    rawRentValue: monthlyEquivalent,
    rawRentFrequency: 'pcm',
    monthlyEquivalent,
    weeklyEquivalent: Number(((monthlyEquivalent * 12) / 52).toFixed(2)),
    adjustedMonthlyEquivalent: monthlyEquivalent,
    isManual: false,
    sortOrder: index,
    adjustments: [],
    metadata: {},
  };
}

function buildState() {
  const state = createEmptySection13State();
  state.selectedPlan = 'section13_defensive';
  state.tenancy.tenantNames = ['Alex Tenant', 'Jordan Tenant'];
  state.tenancy.propertyAddressLine1 = '10 Sample Road';
  state.tenancy.propertyTownCity = 'Leeds';
  state.tenancy.postcodeRaw = 'LS1 1AA';
  state.tenancy.postcodeNormalized = 'LS1 1AA';
  state.tenancy.bedrooms = 2;
  state.tenancy.tenancyStartDate = '2025-03-01';
  state.tenancy.currentRentAmount = 1200;
  state.tenancy.currentRentFrequency = 'monthly';
  state.tenancy.lastRentIncreaseDate = '2025-04-01';
  state.tenancy.firstIncreaseAfter2003Date = '2025-04-01';
  state.landlord.landlordName = 'Taylor Landlord';
  state.landlord.landlordAddressLine1 = '1 Landlord Terrace';
  state.landlord.landlordTownCity = 'Leeds';
  state.landlord.landlordPostcodeRaw = 'LS2 2BB';
  state.landlord.landlordPostcodeNormalized = 'LS2 2BB';
  state.landlord.landlordPhone = '01130000000';
  state.landlord.landlordEmail = 'landlord@example.com';
  state.proposal.proposedRentAmount = 1285;
  state.proposal.proposedStartDate = '2026-06-01';
  state.proposal.serviceDate = '2026-03-25';
  state.proposal.serviceMethod = 'post';
  state.comparablesMeta.postcodeRaw = 'LS1 1AA';
  state.comparablesMeta.postcodeNormalized = 'LS1 1AA';
  state.comparablesMeta.bedrooms = 2;
  state.adjustments.manualJustification =
    'The proposed rent reflects recent local listings and the improved condition of the property.';
  state.adjustments.justificationFactors = ['excellent_condition', 'recent_refurbishment', 'parking_or_garage'];

  const comparables = [
    buildComparable(0, 1240),
    buildComparable(1, 1265),
    buildComparable(2, 1275),
    buildComparable(3, 1290),
    buildComparable(4, 1305),
    buildComparable(5, 1315),
    buildComparable(6, 1330),
    buildComparable(7, 1345),
  ];

  state.preview = computeSection13Preview(state, comparables, new Date('2026-04-08T00:00:00.000Z'));
  return { state, comparables };
}

function getFieldRectangle(pdfDoc: PDFDocument, fieldName: string) {
  const form = pdfDoc.getForm();
  const field = form.getField(fieldName) as PDFTextField | PDFCheckBox;
  const widget = field.acroField.getWidgets()[0];
  return widget.getRectangle();
}

function listFieldNames(pdfDoc: PDFDocument): string[] {
  return pdfDoc
    .getForm()
    .getFields()
    .map((field) => field.getName())
    .sort();
}

function expectFieldMatchesSource(
  sourcePdf: PDFDocument,
  fieldName: string,
  renderedPdf: PDFDocument
) {
  expect(getFieldRectangle(renderedPdf, fieldName)).toEqual(getFieldRectangle(sourcePdf, fieldName));
}

function getNormalizedTextFieldValue(pdfDoc: PDFDocument, fieldName: string): string {
  return pdfDoc.getForm().getTextField(fieldName).getText() ?? '';
}

const MAY_OFFICIAL_FORM_4A_FIELD_NAMES = [
  ...Object.values(FORM_4A_OFFICIAL_FIELD_NAMES.text),
  ...Object.values(FORM_4A_OFFICIAL_FIELD_NAMES.checkboxes),
  ...FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows.flatMap(({ current, proposed }) => [current, proposed]),
].sort();

describe('Section 13 document generation hardening', () => {
  it('pins the May official Form 4A field inventory for the live asset', async () => {
    const sourcePath = path.join(process.cwd(), 'public', 'official-forms', 'Form_4A.pdf');
    const sourceBytes = await fs.readFile(sourcePath);
    const sourcePdf = await PDFDocument.load(sourceBytes);

    expect(sourcePdf.getPageCount()).toBe(9);
    expect(listFieldNames(sourcePdf)).toEqual(MAY_OFFICIAL_FORM_4A_FIELD_NAMES);
  });

  it.each(['section13_standard', 'section13_defensive'] as const)('preserves a higher chosen rent and explanation throughout %s', async productType => {
    const { state, comparables } = buildState();
    state.selectedPlan = productType;
    state.proposal.proposedRentAmount = 1550;
    state.adjustments.conditionScenario = 'excellent';
    state.adjustments.manualJustification = 'Refurbished kitchen; dated inspection photographs available.';
    state.preview = computeSection13Preview(state, comparables, new Date('2026-04-08T00:00:00Z'));
    const docs = await generateSection13CoreDocuments({
      caseId: `higher-rent-${productType}`, productType, state, comparables, evidenceFiles: [],
    });
    const form = await PDFDocument.load(docs.find(doc => doc.document_type === 'section13_form_4a')!.pdf);
    expect(form.getForm().getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentAmount).getText()).toBe('1550.00');
    const types = ['section13_justification_report', ...(productType === 'section13_defensive'
      ? ['section13_tribunal_argument_summary', 'section13_landlord_response_template'] : [])];
    for (const type of types) {
      const text = (await extractPdfText(docs.find(doc => doc.document_type === type)!.pdf)).text.replace(/\s+/g, ' ');
      expect(text).toContain('1550.00');
      expect(text).toContain(state.adjustments.manualJustification);
      if (type === 'section13_tribunal_argument_summary') expect(text).toContain('above this range');
    }
  }, 120000);

  it('keeps Defensive pack generation to core documents only', async () => {
    const { state, comparables } = buildState();

    const pack = await generateSection13Pack({
      caseId: 'case-section13-test',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    const documentTypes = pack.documents.map((doc) => doc.document_type);

    expect(documentTypes).toEqual(expect.arrayContaining([...SECTION13_DEFENSIVE_DOCUMENT_TYPES]));
    expect(documentTypes).not.toEqual(expect.arrayContaining([...SECTION13_BUNDLE_DOCUMENT_TYPES]));
    expect(pack.workflowStatus).toBe('fulfilled');
  });

  it('puts the new rent increase summary first in both Section 13 pack variants', async () => {
    const { state, comparables } = buildState();

    const standardDocs = await generateSection13CoreDocuments({
      caseId: 'case-section13-standard-summary-order',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });

    const defensiveDocs = await generateSection13CoreDocuments({
      caseId: 'case-section13-defensive-summary-order',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    expect(standardDocs[0]?.document_type).toBe('section13_rent_increase_summary');
    expect(defensiveDocs[0]?.document_type).toBe('section13_rent_increase_summary');
    for (const { pdf } of [standardDocs[0], defensiveDocs[0]]) {
      expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);
      const { text } = await extractPdfText(pdf);
      expect(text).toContain('Shaded range: middle half of adjusted rents.');
    }
  });

  it('shows the rent summary without a market graphic when no listings were recorded', async () => {
    const { state } = buildState();
    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-summary-without-market-data',
      productType: 'section13_standard',
      state: { ...state, preview: undefined },
      comparables: [],
    });
    const { pdf } = docs[0];
    const text = (await extractPdfText(pdf)).text.replace(/\s+/g, ' ');

    expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);
    expect(text).toContain('Add at least three usable comparable listings');
    expect(text).not.toContain('Shaded range:');
  });

  it('renders Form 4A with the expected page count, editable fields, and injected case text', async () => {
    const { state, comparables } = buildState();
    const sourcePath = path.join(process.cwd(), 'public', 'official-forms', 'Form_4A.pdf');
    const sourceBytes = await fs.readFile(sourcePath);
    const sourcePdf = await PDFDocument.load(sourceBytes);

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-test',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });

    const form4A = docs.find((doc) => doc.document_type === 'section13_form_4a');
    expect(form4A).toBeDefined();

    const renderedPdf = await PDFDocument.load(form4A!.pdf);
    expect(renderedPdf.getPageCount()).toBe(sourcePdf.getPageCount());
    expect(listFieldNames(renderedPdf)).toEqual(MAY_OFFICIAL_FORM_4A_FIELD_NAMES);

    const form = renderedPdf.getForm();
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.tenantNames).getText()).toContain('Alex Tenant');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.tenantNames).getText()).toContain('Jordan Tenant');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyAddressLine1).getText()).toBe('10 Sample Road');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyPostcode).getText()).toBe('LS11AA');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordName).getText()).toBe('Taylor Landlord');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentAmount).getText()).toBe('1200.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentFrequency).getText()).toBe('Monthly');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.firstIncreaseDate).getText()).toBe('01042025');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentAmount).getText()).toBe('1285.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentFrequency).getText()).toBe('Monthly');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.printName).getText()).toBe('Taylor Landlord');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.signatureDate).getText()).toBe('25032026');
    expect(form.getCheckBox(FORM_4A_OFFICIAL_FIELD_NAMES.checkboxes.signAsLandlord).isChecked()).toBe(true);
    expect(form.getCheckBox(FORM_4A_OFFICIAL_FIELD_NAMES.checkboxes.signAsAgent).isChecked()).toBe(false);
    expect(form.getFieldMaybe('form4a_service_method')).toBeUndefined();
    expect(form.getFieldMaybe('form4a_supporting_reference')).toBeUndefined();
    expect(form.getFieldMaybe('form4a_final_signature')).toBeUndefined();
  }, 120000);

  it('maps every native Form 4A field from the Section 13 state into the official May PDF', async () => {
    const { state, comparables } = buildState();
    state.tenancy.propertyAddressLine2 = 'Flat 2';
    state.landlord.landlordAddressLine2 = 'Suite 4';
    state.landlord.agentName = 'Priya Agent';
    state.landlord.agentAddressLine1 = '99 Agency Parade';
    state.landlord.agentAddressLine2 = 'Floor 3';
    state.landlord.agentTownCity = 'Leeds';
    state.landlord.agentPostcodeRaw = 'LS3 3CC';
    state.landlord.agentPostcodeNormalized = 'LS3 3CC';
    state.landlord.agentPhone = '01135550999';
    state.landlord.agentEmail = 'agent@example.com';
    state.includedCharges = [
      { key: 'council_tax', label: 'Council tax', included: true, currentAmount: 150, proposedAmount: 165 },
      { key: 'water', label: 'Water', included: false, currentAmount: null, proposedAmount: null },
      {
        key: 'electricity_gas_fuel',
        label: 'Electricity / gas / fuel',
        included: true,
        currentAmount: 95.5,
        proposedAmount: 98.25,
      },
      { key: 'communication_services', label: 'Communication services', included: false, currentAmount: null, proposedAmount: null },
      { key: 'fixed_service_charges', label: 'Fixed service charges', included: true, currentAmount: 45, proposedAmount: 45 },
    ];

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-full-field-audit',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });

    const form4A = docs.find((doc) => doc.document_type === 'section13_form_4a');
    expect(form4A).toBeDefined();

    const pdfDoc = await PDFDocument.load(form4A!.pdf);
    const form = pdfDoc.getForm();

    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.tenantNames).getText()).toBe('Alex Tenant\nJordan Tenant');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyAddressLine1).getText()).toBe('10 Sample Road');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyAddressLine2).getText()).toBe('Flat 2');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyTownCity).getText()).toBe('Leeds');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyCounty)).toBe('');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.propertyPostcode).getText()).toBe('LS11AA');

    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordName).getText()).toBe('Taylor Landlord');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordAddressLine1).getText()).toBe('1 Landlord Terrace');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordAddressLine2).getText()).toBe('Suite 4');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordTownCity).getText()).toBe('Leeds');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordCounty)).toBe('');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordPostcode).getText()).toBe('LS22BB');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordPhone).getText()).toBe('01130000000');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.landlordEmail).getText()).toBe('landlord@example.com');

    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentName).getText()).toBe('Priya Agent');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentAddressLine1).getText()).toBe('99 Agency Parade');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentAddressLine2).getText()).toBe('Floor 3');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentTownCity).getText()).toBe('Leeds');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.agentCounty)).toBe('');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentPostcode).getText()).toBe('LS33CC');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentPhone).getText()).toBe('01135550999');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.agentEmail).getText()).toBe('agent@example.com');

    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentAmount).getText()).toBe('1200.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentFrequency).getText()).toBe('Monthly');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.tenancyStartDate).getText()).toBe('01032025');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.lastIncreaseDate).getText()).toBe('01042025');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.firstIncreaseDate).getText()).toBe('01042025');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentAmount).getText()).toBe('1285.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentFrequency).getText()).toBe('Monthly');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedStartDate).getText()).toBe('01062026');

    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[0].current).getText()).toBe('150.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[0].proposed).getText()).toBe('165.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[1].current).getText()).toBe('nil');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[1].proposed).getText()).toBe('nil');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[2].current).getText()).toBe('95.50');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[2].proposed).getText()).toBe('98.25');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[3].current).getText()).toBe('nil');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[3].proposed).getText()).toBe('nil');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[4].current).getText()).toBe('45.00');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows[4].proposed).getText()).toBe('45.00');

    expect(form.getCheckBox(FORM_4A_OFFICIAL_FIELD_NAMES.checkboxes.signAsLandlord).isChecked()).toBe(false);
    expect(form.getCheckBox(FORM_4A_OFFICIAL_FIELD_NAMES.checkboxes.signAsAgent).isChecked()).toBe(true);
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.signature).getText()).toBe('Priya Agent');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.printName).getText()).toBe('Priya Agent');
    expect(form.getTextField(FORM_4A_OFFICIAL_FIELD_NAMES.text.signatureDate).getText()).toBe('25032026');

    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.jointSignatory1)).toBe('');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.jointSignatory2)).toBe('');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.jointSignatory3)).toBe('');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.continuationText)).toBe('');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.continuationSignature)).toBe('');
    expect(getNormalizedTextFieldValue(pdfDoc, FORM_4A_OFFICIAL_FIELD_NAMES.text.continuationDate)).toBe('');
  }, 120000);

  it('keeps native May Form 4A widgets aligned with the source official PDF', async () => {
    const { state, comparables } = buildState();
    const sourcePath = path.join(process.cwd(), 'public', 'official-forms', 'Form_4A.pdf');
    const sourceBytes = await fs.readFile(sourcePath);
    const sourcePdf = await PDFDocument.load(sourceBytes);

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-page4-validation',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });

    const form4A = docs.find((doc) => doc.document_type === 'section13_form_4a');
    expect(form4A).toBeDefined();

    const renderedPdf = await PDFDocument.load(form4A!.pdf);

    [
      FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentAmount,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.currentRentFrequency,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.tenancyStartDate,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.lastIncreaseDate,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.firstIncreaseDate,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentAmount,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedRentFrequency,
      FORM_4A_OFFICIAL_FIELD_NAMES.text.proposedStartDate,
      ...FORM_4A_OFFICIAL_FIELD_NAMES.includedChargeRows.flatMap(({ current, proposed }) => [current, proposed]),
    ].forEach((fieldName) => {
      expectFieldMatchesSource(sourcePdf, fieldName, renderedPdf);
    });
  }, 120000);

  it('uses tribunal-ready empty-evidence wording and Section 13 proof-of-service branding', async () => {
    const { state, comparables } = buildState();

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-defensive-test',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    const proofOfService = docs.find((doc) => doc.document_type === 'section13_proof_of_service_record');

    expect(docs.some((doc) => doc.document_type === 'section13_evidence_checklist')).toBe(false);
    expect(docs.some((doc) => doc.document_type === 'section13_negotiation_email_template')).toBe(false);
    expect(proofOfService).toBeDefined();

    const proofText = (await extractPdfText(proofOfService!.pdf)).text.replace(/\s+/g, ' ').trim();
    expect(proofText).toContain('Generated by Landlord Heaven');
    expect(proofText).toContain('Section 13 Service Record');
    expect(proofText).toContain('Service evidence support record for the Form 4A notice');
    expect(proofText).toContain('Check the recorded details before relying on them');
    expect(proofText).not.toContain('Generated by Landlord Heaven Court Pack');
    expect(proofText).not.toContain('Landlord/Claimant');
    expect(proofText).not.toContain('Tenant/Defendant');
    expect(proofText).not.toContain('rejected by the court');

    const proofPdf = await PDFDocument.load(proofOfService!.pdf);
    const proofForm = proofPdf.getForm();
    expect(proofForm.getTextField('landlord_name').getText()).toBe('Taylor Landlord');
    expect(proofForm.getTextField('tenant_name').getText()).toBe('Alex Tenant, Jordan Tenant');
    expect(proofForm.getTextField('property_address').getText()).toBe('10 Sample Road, Leeds, LS1 1AA');
    expect(proofForm.getTextField('document_served').getText()).toBe(
      "Form 4A - Landlord's notice proposing a new rent"
    );
    expect(proofForm.getTextField('service_date').getText()).toBe('25/03/2026');
    expect(proofForm.getTextField('service_address').getText()).toBe('10 Sample Road, Leeds, LS1 1AA');
    expect(proofForm.getCheckBox('method_post').isChecked()).toBe(true);
  }, 120000);

  it('elevates the Standard cover letter with a tenant-facing service summary', async () => {
    const { state, comparables } = buildState();

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-standard-cover-letter',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });

    const coverLetter = docs.find((doc) => doc.document_type === 'section13_cover_letter');
    expect(coverLetter).toBeDefined();

    const coverText = (await extractPdfText(coverLetter!.pdf)).text.replace(/\s+/g, ' ').trim();
    expect(coverText).toContain('Please find enclosed Form 4A for 10 Sample Road, Leeds, LS1 1AA');
    expect(coverText).toContain(
      'This proposal is grounded in 8 comparable two-bedroom homes used in the market calculation'
    );
    expect(coverText).toContain('together with the rent increase report and service record');
    expect(coverText).toContain('planned service method is First class post');
    expect(coverText).toContain('actual delivery details after service');
    expect(coverText).toContain('may be higher or lower than the figure proposed');
    expect(coverText).toContain('will not be required to pay more than the amount first proposed in Form 4A');
    expect(coverText).not.toContain('not higher than the rent proposed');
    expect(coverText).not.toContain('What to do now');
    expect(coverText).not.toContain('This tool provides assistance only');
  }, 120000);

  it('shows used, context, and excluded comparables separately in Section 13 reports', async () => {
    const { state } = buildState();
    const comparables = [
      buildComparable(0, 1240),
      buildComparable(1, 1265),
      buildComparable(2, 1275),
      buildComparable(3, 1290),
      buildComparable(4, 1305),
      buildComparable(5, 1315),
      {
        ...buildComparable(6, 1500),
        addressSnippet: 'Older context listing, Leeds LS1',
        sourceDateValue: '2025-12-10',
      },
      {
        ...buildComparable(7, 2200),
        addressSnippet: 'Excluded five-bed outlier, Leeds LS1',
        bedrooms: 5,
      },
    ];

    state.preview = computeSection13Preview(state, comparables, new Date('2026-04-08T00:00:00.000Z'));

    const standardDocs = await generateSection13CoreDocuments({
      caseId: 'case-section13-standard-comparable-transparency',
      productType: 'section13_standard',
      state,
      comparables,
      evidenceFiles: [],
    });
    const defensiveDocs = await generateSection13CoreDocuments({
      caseId: 'case-section13-defensive-comparable-transparency',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    const justificationReport = standardDocs.find((doc) => doc.document_type === 'section13_justification_report');
    const tribunalArgumentSummary = defensiveDocs.find(
      (doc) => doc.document_type === 'section13_tribunal_argument_summary'
    );

    expect(justificationReport).toBeDefined();
    expect(tribunalArgumentSummary).toBeDefined();

    const justificationText = (await extractPdfText(justificationReport!.pdf)).text.replace(/\s+/g, ' ').trim();
    const tribunalText = (await extractPdfText(tribunalArgumentSummary!.pdf)).text.replace(/\s+/g, ' ').trim();

    expect(justificationText).toContain('Used in market calculation');
    expect(justificationText).toContain('Context only');
    expect(justificationText).toContain('Excluded / outlier');
    expect(justificationText).toContain('Median basis');
    expect(justificationText).toContain('adjusted');

    expect(tribunalText).toContain('Use the justification report for the source links, individual adjustments and reasons for excluding listings.');
    expect(tribunalText).not.toContain('Excluded / outlier');
  }, 120000);

  it('adds the new defensive support documents and keeps them in the merged tribunal bundle order', async () => {
    const { state, comparables } = buildState();

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-defensive-bundle',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    const rentIncreaseSummary = docs.find((doc) => doc.document_type === 'section13_rent_increase_summary');
    const propertyConditionSheet = docs.find(
      (doc) => doc.document_type === 'section13_property_condition_comparison_sheet'
    );
    const tenantArgumentGuide = docs.find(
      (doc) => doc.document_type === 'section13_tenant_argument_response_guide'
    );
    const argumentSummary = docs.find((doc) => doc.document_type === 'section13_tribunal_argument_summary');

    expect(rentIncreaseSummary).toBeDefined();
    expect(propertyConditionSheet).toBeDefined();
    expect(tenantArgumentGuide).toBeDefined();
    expect(argumentSummary).toBeDefined();

    const summaryText = (await extractPdfText(rentIncreaseSummary!.pdf)).text.replace(/\s+/g, ' ').trim();
    const propertyConditionText = (await extractPdfText(propertyConditionSheet!.pdf)).text
      .replace(/\s+/g, ' ')
      .trim();
    const tenantArgumentText = (await extractPdfText(tenantArgumentGuide!.pdf)).text
      .replace(/\s+/g, ' ')
      .trim();
    const argumentText = (await extractPdfText(argumentSummary!.pdf)).text.replace(/\s+/g, ' ').trim();

    expect(summaryText).toContain('Rent Increase Summary');
    expect(summaryText).toContain('Rent and notice dates');
    expect(summaryText).toContain('Market evidence');
    expect(summaryText).toContain('Notice timing');
    expect(summaryText).not.toContain('What this file does');
    expect(propertyConditionText).toContain('Property Condition Comparison Sheet');
    expect(propertyConditionText).toContain('Subject property condition');
    expect(propertyConditionText).toContain('Adjustment and reason');
    expect(tenantArgumentText).toContain('Tenant Argument and Landlord Response Guide');
    expect(tenantArgumentText).toContain('Rent increase is too high');
    expect(tenantArgumentText).toContain('Property condition is worse than comparables');
    expect(tenantArgumentText).toContain('Notice served incorrectly');
    expect(tenantArgumentText).toContain('Tenant cannot afford it');
    expect(argumentText).toContain('Tribunal Argument Summary');
    expect(argumentText).toContain('Private hearing notes for');
    expect(argumentText).toContain('1285.00 per month');
    expect(argumentText).toContain('Points to cover if challenged');
    expect(argumentText).toContain('1. Anchor to evidence');
    expect(argumentText).toContain('2. Position in the range');
    expect(argumentText).toContain('3. Strength of evidence');
    expect(argumentText).toContain('4. Bundle integrity');

    const bundle = await generateSection13TribunalBundle({
      caseId: 'case-section13-defensive-bundle',
      state,
      evidenceFiles: [],
      sourceDocuments: docs.map((doc) => ({
        title: doc.title,
        description: doc.description,
        document_type: doc.document_type,
        file_name: doc.file_name,
        pdf: doc.pdf,
      })),
    });

    const mergedTitles = bundle.bundleAssets
      .filter((asset) => asset.includeInMerged)
      .map((asset) => asset.title);
    const mergedDocumentTypes = bundle.bundleAssets
      .filter((asset) => asset.includeInMerged)
      .map((asset) => asset.metadata?.document_type)
      .filter((value): value is string => typeof value === 'string');

    expect(mergedTitles).toContain('Rent increase justification report');
    expect(mergedDocumentTypes).toEqual([
      'section13_form_4a',
      'section13_justification_report',
      'section13_proof_of_service_record',
    ]);
    const mergedBundle = bundle.documents.find((doc) => doc.document_type === 'section13_tribunal_bundle');
    const mergedPdf = await PDFDocument.load(mergedBundle!.pdf);
    const outline = mergedPdf.catalog.lookup(PDFName.of('Outlines'), PDFDict);
    const firstBookmark = outline.lookup(PDFName.of('First'), PDFDict);
    const lastBookmark = outline.lookup(PDFName.of('Last'), PDFDict);
    expect(firstBookmark.lookup(PDFName.of('Dest'), PDFArray).get(0)).toBe(mergedPdf.getPage(0).ref);
    expect(lastBookmark.lookup(PDFName.of('Dest'), PDFArray).get(0)).toBe(
      mergedPdf.getPage(mergedPdf.getPageCount() - 1).ref,
    );
    const bundleText = (await extractPdfText(mergedBundle!.pdf)).text.replace(/\s+/g, ' ').trim();
    expect(bundleText).toContain('Check the notice and service record against the signed notice actually served.');
    expect(bundleText).not.toContain('Tenant Argument and Landlord Response Guide');
    expect(bundleText).not.toContain('Landlord Response Template');

    const archive = bundle.documents.find((doc) => doc.document_type === 'section13_tribunal_bundle_zip');
    const zip = await JSZip.loadAsync(archive!.pdf);
    expect(zip.file('landlord-working-papers/' + tenantArgumentGuide!.file_name)).not.toBeNull();
    expect(zip.file(tenantArgumentGuide!.file_name)).toBeNull();
    expect(bundleText).not.toContain('This bundle brings together');
    expect(bundleText).not.toContain('This tool provides assistance only');
  }, 120000);

  it('adds practical Section 13 wording across the defensive narrative documents', async () => {
    const { state, comparables } = buildState();

    const docs = await generateSection13CoreDocuments({
      caseId: 'case-section13-premium-phrasing',
      productType: 'section13_defensive',
      state,
      comparables,
      evidenceFiles: [],
    });

    const coverLetter = docs.find((doc) => doc.document_type === 'section13_cover_letter');
    const justificationReport = docs.find((doc) => doc.document_type === 'section13_justification_report');
    const argumentSummary = docs.find((doc) => doc.document_type === 'section13_tribunal_argument_summary');
    const defenceGuide = docs.find((doc) => doc.document_type === 'section13_tribunal_defence_guide');
    const legalBriefing = docs.find((doc) => doc.document_type === 'section13_legal_briefing');
    const responseTemplate = docs.find((doc) => doc.document_type === 'section13_landlord_response_template');

    expect(coverLetter).toBeDefined();
    expect(justificationReport).toBeDefined();
    expect(argumentSummary).toBeDefined();
    expect(defenceGuide).toBeDefined();
    expect(legalBriefing).toBeDefined();
    expect(responseTemplate).toBeDefined();

    const coverText = (await extractPdfText(coverLetter!.pdf)).text.replace(/\s+/g, ' ').trim();
    const justificationText = (await extractPdfText(justificationReport!.pdf)).text.replace(/\s+/g, ' ').trim();
    const argumentText = (await extractPdfText(argumentSummary!.pdf)).text.replace(/\s+/g, ' ').trim();
    const defenceText = (await extractPdfText(defenceGuide!.pdf)).text.replace(/\s+/g, ' ').trim();
    const legalText = (await extractPdfText(legalBriefing!.pdf)).text.replace(/\s+/g, ' ').trim();
    const responseText = (await extractPdfText(responseTemplate!.pdf)).text.replace(/\s+/g, ' ').trim();

    expect(justificationText).toContain('Key points');
    expect(justificationText).toContain('Comparable overview');
    expect(justificationText).toContain('Comparable rent register');
    expect(justificationText).toContain('Recorded / month');
    expect(justificationText).toContain('Adjusted / month');
    expect(justificationText).not.toContain('Recorded listing cards');
    expect(justificationText).toContain('Comparable calculation and property context');
    expect(justificationText).toContain('Recorded property features: Excellent condition, Recent refurbishment, Parking or garage.');
    expect(justificationText).toContain('No automatic percentage premium');
    expect(justificationText).toContain('Raw comparable range');
    expect(justificationText).toContain('Adjusted supportable range');
    expect(justificationText).toContain('Statutory and tribunal framing');
    expect(justificationText).toContain(
      'Housing Act 1988 section 13(2) and section 13(4), as amended for assured tenancies from 1 May 2026'
    );
    expect(justificationText).toContain(
      'served with at least two months notice, aligned to the tenancy period, and timed so that the 52-week / 53-week anti-drift rule is satisfied'
    );
    expect(justificationText).toContain(
      'the open-market rent for the property on comparable terms rather than the size of the increase from the previous rent alone'
    );
    expect(justificationText).toContain(
      'Unsupported or stale comparables weaken the landlord position even where the notice itself is valid'
    );
    expect(justificationText).toContain(
      'Comparable base: 8 comparable two-bedroom properties used in the market calculation'
    );
    expect(justificationText).toContain('Flat 2, The Calls, Leeds LS1');
    expect(justificationText).toContain('Condition and adjustment check');
    expect(justificationText).toContain('Final checks before service or filing');
    expect(justificationText).toContain('If the tenant queries the increase, respond using the same market evidence.');
    expect(justificationText).not.toContain('This tool provides assistance only');

    expect(coverText).toContain(
      'This proposal is grounded in 8 comparable two-bedroom homes used in the market calculation'
    );
    expect(coverText).toContain('together with the rent increase report and service record');
    expect(coverText).not.toContain('What to do now');
    expect(justificationText).toContain(
      'The recorded comparables support the proposed rent and place it below the adjusted median'
    );
    expect(argumentText).toContain('1285.00 per month');
    expect(argumentText).toContain('The comparable median is');
    expect(defenceText).toContain('1285.00 per month');
    expect(defenceText).toContain(
      'should be judged against that market evidence, not against the size of the increase alone.'
    );
    expect(defenceText).toContain('Negotiation and settlement');
    expect(defenceText).toContain('Check the dates on Form 4A against the delivery evidence and rent periods.');
    expect(legalText).toContain('Points the file still has to prove');
    expect(legalText).toContain('Common weakness points');
    expect(legalText).toContain(
      'If service is not valid or cannot be proved, the tribunal may reject or discount the notice file before considering market rent.'
    );
    expect(responseText).toContain(
      'Suggested wording for a landlord reply if the tenant asks the tribunal to determine the market rent.'
    );
    expect(responseText).toContain('Points to confirm in any witness statement or reply');
    expect(responseText).toContain('Evidence to attach');
    expect(responseText).not.toContain('Use this template');
    expect(coverText).not.toContain(
      'The recorded comparables support the proposed rent and place it below the adjusted median'
    );
    expect(justificationText).not.toContain(
      'This proposed rent is supported by 8 comparable two-bedroom properties within 0.5 miles'
    );
  }, 120000);
});
