import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';

import { generateEnglandN215PDF } from '@/lib/documents/england-n215-generator';
import { fillN5Form, fillN119Form, type CaseData } from '@/lib/documents/official-forms-filler';
import {
  N119_FIELD_MATRIX,
  N215_FIELD_MATRIX,
  N5_FIELD_MATRIX,
  buildFieldCoverageMatrix,
  listManualFields,
} from '@/lib/documents/eviction-official-form-matrix';

const BASE_CASE_DATA: CaseData = {
  jurisdiction: 'england',
  landlord_full_name: 'Daniel Mercer',
  landlord_address: '27 Rowan Avenue\nLeeds\nLS8 2PF',
  landlord_postcode: 'LS8 2PF',
  landlord_phone: '07123456789',
  landlord_email: 'alex@example.com',
  tenant_full_name: 'Ivy Carleton',
  property_address: '16 Willow Mews\nYork\nYO24 3HX',
  property_postcode: 'YO24 3HX',
  tenancy_start_date: '2024-01-01',
  tenancy_type: 'Assured Shorthold Tenancy',
  rent_amount: 1200,
  rent_frequency: 'monthly',
  claim_type: 'section_8',
  ground_numbers: 'Ground 8, Ground 10',
  ground_codes: ['8', '10'],
  section_8_notice_date: '2026-04-25',
  notice_served_date: '2026-04-25',
  notice_service_method: 'first_class_post',
  total_arrears: 3600,
  court_fee: 404,
  service_address_line1: '27 Rowan Avenue',
  service_address_line2: 'Leeds',
  service_postcode: 'LS8 2PF',
  court_name: 'York County Court and Family Court',
  signatory_name: 'Daniel Mercer',
  signature_date: '2026-04-25',
};

async function getFieldMap(pdfBytes: Uint8Array) {
  const pdf = await PDFDocument.load(pdfBytes);
  const form = pdf.getForm();
  const result = new Map<string, string | boolean>();

  for (const field of form.getFields()) {
    const type = field.constructor.name;
    if (type === 'PDFTextField') {
      result.set(field.getName(), field.getText() || '');
    } else if (type === 'PDFCheckBox') {
      result.set(field.getName(), field.isChecked());
    }
  }

  return result;
}

async function getFieldNames(pdfBytes: Uint8Array) {
  const pdf = await PDFDocument.load(pdfBytes);
  return pdf.getForm().getFields().map((field) => field.getName());
}

function getBlankFieldNames(fields: Map<string, string | boolean>) {
  return [...fields.entries()]
    .filter(([, value]) => value === '' || value === false)
    .map(([name]) => name);
}

function getFieldByNamePart(fields: Map<string, string | boolean>, ...parts: string[]) {
  const normalizedParts = parts.map((part) => part.toLowerCase());
  return [...fields.entries()].find(([name]) => {
    const normalizedName = name.toLowerCase();
    return normalizedParts.every((part) => normalizedName.includes(part));
  })?.[1];
}

function expectAutoFieldsPopulated(fields: Map<string, string | boolean>, fieldNames: string[], label: string) {
  for (const fieldName of fieldNames) {
    const value = fields.get(fieldName);
    expect(value, `Expected ${label} auto field "${fieldName}" to be populated`).not.toBe('');
    expect(value, `Expected ${label} auto field "${fieldName}" to be populated`).not.toBe(false);
    expect(value, `Expected ${label} auto field "${fieldName}" to be populated`).not.toBeUndefined();
  }
}

describe('England eviction official forms', () => {
  it('classifies every official field on N215, N5, and N119 as auto, conditional, or manual', () => {
    const matrices = [N215_FIELD_MATRIX, N5_FIELD_MATRIX, N119_FIELD_MATRIX];

    for (const matrix of matrices) {
      const coverage = buildFieldCoverageMatrix(matrix);
      const names = coverage.map((entry) => entry.name);
      const uniqueNames = new Set(names);

      expect(uniqueNames.size).toBe(matrix.allFields.length);
      expect(names).toEqual(matrix.allFields);
      expect(coverage.length).toBe(matrix.allFields.length);
      expect(listManualFields(matrix).length).toBeGreaterThanOrEqual(0);
    }
  });

  it('keeps the field matrix aligned with the live official PDFs', async () => {
    const n215Pdf = await generateEnglandN215PDF({
      court_name: 'York County Court and Family Court',
      claimant_name: 'Daniel Mercer',
      defendant_name: 'Ivy Carleton',
      signatory_name: 'Daniel Mercer',
      document_served: 'Form 3A notice',
      service_date: '2026-04-25',
      signature_date: '2026-04-25',
      service_method: 'first_class_post',
      service_address_line1: '16 Willow Mews',
      service_address_town: 'York',
      service_address_postcode: 'YO24 3HX',
      recipient_name: 'Ivy Carleton',
    });
    const n5Pdf = await fillN5Form(BASE_CASE_DATA);
    const n119Pdf = await fillN119Form(BASE_CASE_DATA);

    expect(await getFieldNames(n215Pdf)).toEqual(N215_FIELD_MATRIX.allFields);
    expect(await getFieldNames(n5Pdf)).toEqual(N5_FIELD_MATRIX.allFields);
    expect(await getFieldNames(n119Pdf)).toEqual(N119_FIELD_MATRIX.allFields);
  });

  it('prefills the core editable N215 fields that the packs rely on', async () => {
    const pdfBytes = await generateEnglandN215PDF({
      court_name: 'York County Court and Family Court',
      claimant_name: 'Daniel Mercer',
      defendant_name: 'Ivy Carleton',
      signatory_name: 'Daniel Mercer',
      document_served: 'Form 3A notice',
      service_date: '2026-04-25',
      signature_date: '2026-04-25',
      service_method: 'first_class_post',
      service_address_line1: '16 Willow Mews',
      service_address_town: 'York',
      service_address_postcode: 'YO24 3HX',
      recipient_name: 'Ivy Carleton',
    });

    const fields = await getFieldMap(pdfBytes);

    expect(fields.get('Text Field 1')).toBe('York County Court and Family Court');
    expect(fields.get('Text Field 3')).toBe('Daniel Mercer');
    expect(fields.get('Text Field 4')).toBe('Ivy Carleton');
    expect(fields.get('Text Field 93')).toBe('25042026');
    expect(fields.get('Text Field 94')).toBe('29042026');
    expect(String(fields.get('Text Field 93'))).not.toContain('/');
    expect(String(fields.get('Text Field 94'))).not.toContain('/');
    expect(fields.get('Text16')).toBe('YO243HX');
    expect(fields.get('Text Field 91')).toBe('Daniel Mercer');
    expect(fields.get('Text Field 87')).toBe('Daniel Mercer');
    expect(fields.get('Text Field 90')).toBe('25');
    expect(fields.get('Text Field 89')).toBe('04');
    expect(fields.get('Text Field 88')).toBe('2026');
    expect(fields.get('Check Box3')).toBe(true);
    expect(fields.get('Check Box22')).toBe(true);
    expect(fields.get('Check Box25')).toBe(true);
    expect(fields.get('Check Box40')).toBe(true);

    expectAutoFieldsPopulated(fields, N215_FIELD_MATRIX.autoFields, 'N215');
  });

  it('keeps legal representative fields blank when the claimant signs in person', async () => {
    const n215Pdf = await generateEnglandN215PDF({
      court_name: 'York County Court and Family Court',
      claimant_name: 'Daniel Mercer',
      defendant_name: 'Ivy Carleton',
      signatory_name: 'Daniel Mercer',
      signatory_capacity: 'claimant',
      signatory_firm: 'LS8 2PF',
      signatory_position: 'Solicitor',
      document_served: 'Form 3A notice',
      service_date: '2026-04-25',
      signature_date: '2026-07-06',
      service_method: 'first_class_post',
      service_address_line1: '16 Willow Mews',
      service_address_town: 'York',
      service_address_postcode: 'YO24 3HX',
      recipient_name: 'Ivy Carleton',
    });
    const n5Pdf = await fillN5Form({
      ...BASE_CASE_DATA,
      signatory_capacity: 'claimant',
      solicitor_firm: 'LS8 2PF',
      signature_date: '2026-07-06',
    });
    const n119Pdf = await fillN119Form({
      ...BASE_CASE_DATA,
      signatory_capacity: 'claimant',
      solicitor_firm: 'LS8 2PF',
      signature_date: '2026-07-06',
    });

    const n215Fields = await getFieldMap(n215Pdf);
    const n5Fields = await getFieldMap(n5Pdf);
    const n119Fields = await getFieldMap(n119Pdf);

    expect(n215Fields.get('Text Field 86')).toBe('');
    expect(n215Fields.get('Text Field 85')).toBe('');
    expect(n215Fields.get('Check Box40')).toBe(true);
    expect(n215Fields.get('Check Box43')).toBe(false);

    expect(getFieldByNamePart(n5Fields, 'legal representative', 'firm')).toBe('');
    expect(n5Fields.get('If signing on behalf of firm or company give position or office held')).toBe('');
    expect(n5Fields.get('Statement of Truth is signed by the Claimant')).toBe(true);
    expect(getFieldByNamePart(n5Fields, 'statement of truth', 'legal representative')).toBe(false);

    expect(n119Fields.get("Name of claimant’s legal representative’s firm")).toBe('');
    expect(n119Fields.get('If signing on behalf of firm or company give position or office held')).toBe('');
    expect(n119Fields.get('Statement of Truth signed by Claimant')).toBe(true);
    expect(n119Fields.get("Statement of Truth signed by Claimant’s legal representative (as defined by CPR 2.3(1))")).toBe(false);
  });

  it('rejects non-date Statement of Truth signing values before exporting forms', async () => {
    await expect(generateEnglandN215PDF({
      claimant_name: 'Daniel Mercer',
      defendant_name: 'Ivy Carleton',
      signatory_name: 'Daniel Mercer',
      signatory_capacity: 'claimant',
      signature_date: '39 Boundary Close',
      service_method: 'first_class_post',
      service_address_line1: '16 Willow Mews',
      recipient_name: 'Ivy Carleton',
    })).rejects.toThrow('Statement of Truth signing date');

    await expect(fillN5Form({
      ...BASE_CASE_DATA,
      signature_date: '39 Boundary Close',
    })).rejects.toThrow('Statement of Truth signing date');

    await expect(fillN119Form({
      ...BASE_CASE_DATA,
      signature_date: '39 Boundary Close',
    })).rejects.toThrow('Statement of Truth signing date');
  });

  it('leaves only explicitly classified non-auto blanks on the generated N215 sample', async () => {
    const pdfBytes = await generateEnglandN215PDF({
      court_name: 'York County Court and Family Court',
      claimant_name: 'Daniel Mercer',
      defendant_name: 'Ivy Carleton',
      signatory_name: 'Daniel Mercer',
      document_served: 'Form 3A notice',
      service_date: '2026-04-25',
      signature_date: '2026-04-25',
      service_method: 'first_class_post',
      service_address_line1: '16 Willow Mews',
      service_address_town: 'York',
      service_address_postcode: 'YO24 3HX',
      recipient_name: 'Ivy Carleton',
    });

    const fields = await getFieldMap(pdfBytes);
    const blanks = new Set(getBlankFieldNames(fields));
    const allowedBlankFields = new Set([...N215_FIELD_MATRIX.conditionalFields, ...listManualFields(N215_FIELD_MATRIX)]);

    expect([...blanks].sort()).toEqual([...allowedBlankFields].filter((name) => blanks.has(name)).sort());
  });

  it('fills the core N5 possession-claim fields and keeps the statement block populated', async () => {
    const pdfBytes = await fillN5Form(BASE_CASE_DATA);
    const fields = await getFieldMap(pdfBytes);

    expect(fields.get('In the court')).toBe('York County Court and Family Court');
    expect(fields.get("claimant's details")).toBe('Daniel Mercer\n27 Rowan Avenue\nLeeds\nLS8 2PF');
    expect(fields.get("defendant's details")).toBe('Ivy Carleton\n16 Willow Mews\nYork\nYO24 3HX');
    expect(fields.get('rent arrears - yes')).toBe(true);
    expect(fields.get('Statement of Truth is signed by the Claimant')).toBe(true);
    expect(fields.get('Full name of the person signing the Statement of Truth')).toBe('Daniel Mercer');
    expect(fields.get('Date the Statement of Truth is signed - DD')).toBe('25');
    expect(fields.get('Date the Statement of Truth is signed - MM')).toBe('04');
    expect(fields.get('Date the Statement of Truth is signed - YYYY')).toBe('2026');
    expect(
      fields.get("Postcode - Claimant’s or claimant’s legal representative’s address to which documents or payments should be sent")
    ).toBe('LS8 2PF');

    expectAutoFieldsPopulated(fields, N5_FIELD_MATRIX.autoFields, 'N5');
  });

  it('leaves only explicitly classified non-auto blanks on the generated N5 sample', async () => {
    const pdfBytes = await fillN5Form(BASE_CASE_DATA);
    const fields = await getFieldMap(pdfBytes);
    const blanks = new Set(getBlankFieldNames(fields));
    const allowedBlankFields = new Set([...N5_FIELD_MATRIX.conditionalFields, ...listManualFields(N5_FIELD_MATRIX)]);

    expect([...blanks].sort()).toEqual([...allowedBlankFields].filter((name) => blanks.has(name)).sort());
  });

  it('fills the core N119 particulars fields for an arrears-led Section 8 claim', async () => {
    const pdfBytes = await fillN119Form(BASE_CASE_DATA);
    const fields = await getFieldMap(pdfBytes);

    expect(fields.get('name of court')).toBe('York County Court and Family Court');
    expect(fields.get('name of claimant')).toBe('Daniel Mercer');
    expect(fields.get('name of defendant')).toBe('Ivy Carleton');
    expect(fields.get('3(b) The current rent is')).toBe('£1200.00');
    expect(fields.get('3(b) The current rent is payable each month')).toBe('X');
    expect(String(fields.get('6. Other type of notice'))).toContain('Form 3A notice served on 25 April 2026');
    expect(fields.get('6. Day and month notice served')).toBe('25 April');
    expect(fields.get('6. Year notice served')).toBe('26');
    expect(fields.get('Statement of Truth signed by Claimant')).toBe(true);
    expect(fields.get('Full name of person signing the Statement of Truth')).toBe('Daniel Mercer');

    const reasonA = String(fields.get('4. (a) The reason the claimant is asking for possession is:') || '');
    const reasonC = String(fields.get('4. (c) The reason the claimant is asking for possession is:') || '');
    expect(reasonA).toContain('£3600.00');
    expect(reasonC).toContain('Ground 8');

    expectAutoFieldsPopulated(fields, N119_FIELD_MATRIX.autoFields, 'N119');
    expect([...fields.keys()].some((name) => name.startsWith('N119 continuation'))).toBe(false);
  });

  it('preserves long answers to questions 4(b) and 7 on editable continuation pages', async () => {
    const otherBreaches = Array.from({ length: 84 }, (_, index) =>
      `Incident ${index + 1} was recorded in the claimant's log and reported to the managing agent.`,
    ).join(' ');
    const defendantCircumstances = Array.from({ length: 19 }, (_, index) =>
      `Update ${index + 1} records that the defendant advised the claimant about a delay in receiving benefits.`,
    ).join(' ');

    const pdf = await PDFDocument.load(await fillN119Form({
      ...BASE_CASE_DATA,
      other_breach_details: otherBreaches,
      tenant_vulnerability_details: defendantCircumstances,
    }));
    const form = pdf.getForm();

    expect(form.getTextField('4. (b) The reason the claimant is asking for possession is:').getText())
      .toBe('See the attached N119 continuation for question 4(b).');
    expect(form.getTextField('7. The following information is known about the defendant’s circumstances:').getText())
      .toBe('See the attached N119 continuation for question 7.');

    const breachContinuation = form.getFields()
      .filter((field) => field.getName().startsWith('N119 continuation 4(b) page '))
      .map((field) => form.getTextField(field.getName()));
    const circumstancesContinuation = form.getTextField('N119 continuation 7 page 1');
    expect(breachContinuation.length).toBeGreaterThan(1);
    expect(breachContinuation.map((field) => field.getText()).join(' ').replace(/\s+/g, ' '))
      .toBe(otherBreaches);
    expect(circumstancesContinuation.getText()?.replace(/\s+/g, ' ')).toContain(defendantCircumstances);
    for (const field of [...breachContinuation, circumstancesContinuation]) {
      expect(field.isReadOnly()).toBe(false);
      expect(field.acroField.getWidgets()[0].getAppearances()?.normal).toBeDefined();
    }
    expect(pdf.getPageCount()).toBe(5 + breachContinuation.length + 1);
  });

  it('leaves reported old notice facts and court signatures unconfirmed in a draft pack', async () => {
    const data = {
      ...BASE_CASE_DATA,
      notice_already_served: true,
      section_8_notice_date: '2026-04-29',
      notice_served_date: '2026-04-29',
      notice_service_method: 'email',
      tenant_vulnerability_details: 'The tenant has been identified as having vulnerabilities that may impact their ability to comply with tenancy obligations. Specific vulnerabilities include [insert known vulnerabilities, e.g. health issues]. The tenant has requested written correspondence.',
    };
    const options = { leaveStatementUnsigned: true };
    const [n5, n119] = await Promise.all([
      fillN5Form(data, options).then(getFieldMap),
      fillN119Form(data, options).then(getFieldMap),
    ]);
    expect(getFieldByNamePart(n119, '5. The following steps')).toBe('The claimant reports serving a Section 8 notice on 29 April 2026 by Email.');
    expect(getFieldByNamePart(n119, '6. Other type of notice')).toBe('Reported Section 8 notice');
    expect(getFieldByNamePart(n119, '6. Day and month notice served')).toBe('');
    const circumstances = String(getFieldByNamePart(n119, '7. The following information'));
    expect(circumstances).toContain('requested written correspondence');
    expect(circumstances).not.toMatch(/\[insert|identified as having vulnerabilities|health issues/);
    for (const fields of [n5, n119]) {
      expect(fields.get('Statement of Truth signature box')).toBe('');
      expect(getFieldByNamePart(fields, 'statement of truth is signed - dd')).toBe('');
    }

    const awaitingService = await getFieldMap(await fillN119Form({
      ...BASE_CASE_DATA,
      notice_already_served: false,
    }, options));
    expect(getFieldByNamePart(awaitingService, '5. The following steps')).toContain('A Form 3A has been prepared.');
    expect(getFieldByNamePart(awaitingService, '6. Other type of notice')).toBe('');
    expect(getFieldByNamePart(awaitingService, '6. Day and month notice served')).toBe('');
  });

  it('leaves only explicitly classified non-auto blanks on the generated N119 sample', async () => {
    const pdfBytes = await fillN119Form(BASE_CASE_DATA);
    const fields = await getFieldMap(pdfBytes);
    const blanks = new Set(getBlankFieldNames(fields));
    const allowedBlankFields = new Set([...N119_FIELD_MATRIX.conditionalFields, ...listManualFields(N119_FIELD_MATRIX)]);

    expect([...blanks].sort()).toEqual([...allowedBlankFields].filter((name) => blanks.has(name)).sort());
  });
});
