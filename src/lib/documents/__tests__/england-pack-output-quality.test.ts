import { describe, expect, test } from 'vitest';
import { PDFDocument } from 'pdf-lib';

import {
  generateMoneyClaimPack,
  type MoneyClaimCase,
} from '../money-claim-pack-generator';
import { __moneyClaimFillablePapTestUtils } from '../money-claim-fillable-pap';
import { generateResidentialLettingDocuments } from '../residential-letting-generator';

function buildMoneyClaimCase(overrides: Partial<MoneyClaimCase> = {}): MoneyClaimCase {
  return {
    jurisdiction: 'england',
    case_id: 'quality-money-claim-001',
    landlord_full_name: 'Alice Landlord',
    landlord_address: '1 High Street\nLondon',
    landlord_postcode: 'E1 1AA',
    landlord_email: 'alice@example.com',
    landlord_phone: '02070000001',
    payment_account_name: 'Alice Landlord',
    payment_sort_code: '10-20-30',
    payment_account_number: '12345678',
    payment_reference: 'E1 2BB arrears',
    tenant_full_name: 'Tom Tenant',
    property_address: '2 High Street\nLondon',
    property_postcode: 'E1 2BB',
    rent_amount: 950,
    rent_frequency: 'monthly',
    payment_day: 1,
    tenancy_start_date: '2024-01-01',
    tenancy_end_date: '2026-02-01',
    arrears_schedule: [
      { period: 'December 2025', due_date: '2025-12-01', amount_due: 950, amount_paid: 0, arrears: 950 },
      { period: 'January 2026', due_date: '2026-01-01', amount_due: 950, amount_paid: 0, arrears: 950 },
      { period: 'February 2026', due_date: '2026-02-01', amount_due: 950, amount_paid: 420, arrears: 530 },
    ],
    damage_items: [
      { description: 'Broken internal door', amount: 200 },
      { description: 'Professional clean due to excessive staining', amount: 180 },
    ],
    other_charges: [{ description: 'Locksmith call-out', amount: 80 }],
    claim_interest: true,
    interest_rate: 8,
    interest_start_date: '2026-02-02',
    court_fee: 205,
    solicitor_costs: 0,
    lba_date: '2026-02-10',
    lba_response_deadline: '2026-03-12',
    pap_documents_sent: ['Letter Before Claim', 'Information Sheet', 'Reply Form', 'Financial Statement Form'],
    lba_method: ['email', 'first_class_post'],
    pap_documents_served: true,
    pap_service_method: ['email', 'first_class_post'],
    pap_service_proof: 'Email copy and certificate of posting retained.',
    tenant_responded: false,
    preferred_issue_route: 'county_court_n1',
    claim_value_band: 'up_to_5000',
    enforcement_preferences: ['attachment_of_earnings'],
    evidence_types_available: ['tenancy_agreement', 'arrears_schedule'],
    evidence_items: [
      {
        type: 'tenancy_agreement',
        label: 'Tenancy agreement',
        available: true,
        description: 'Signed agreement showing the parties, rent and payment terms.',
      },
      {
        type: 'rent_schedule',
        label: 'Rent schedule / arrears ledger',
        available: true,
        description: 'Period-by-period record of rent due, payments made and arrears outstanding.',
      },
      {
        type: 'demand_letters',
        label: 'Rent demand letters',
        available: true,
        description: 'Messages and letters chasing payment before the claim was prepared.',
      },
    ],
    arrears_schedule_confirmed: true,
    particulars_of_claim:
      'The claimant seeks rent arrears, damage, and related charges arising from the tenancy, together with interest and court fees.',
    signatory_name: 'Alice Landlord',
    signature_date: '2026-04-16',
    ...overrides,
  };
}

function createBaseEnglandAssuredFacts(overrides: Record<string, any> = {}) {
  return {
    current_date: '2026-04-16',
    case_id: 'quality-tenancy-case-001',
    property_address_line1: '12 Example Street',
    property_address_town: 'London',
    property_address_postcode: 'SW1A 1AA',
    landlord_full_name: 'Jane Landlord',
    landlord_address_line1: '3 Owner Road',
    landlord_address_town: 'London',
    landlord_address_postcode: 'SW1A 2BB',
    landlord_email: 'jane@example.com',
    landlord_phone: '07123 456789',
    tenancy_start_date: '2026-05-02',
    tenancy_end_date: '2027-05-01',
    rent_amount: 1500,
    deposit_amount: 1500,
    rent_due_day: '1st of each month',
    tenants: [
      {
        full_name: 'Alice Tenant',
        email: 'alice@example.com',
        phone: '07000 111111',
        address: '12 Example Street, London, SW1A 1AA',
      },
    ],
    england_tenancy_purpose: 'new_agreement',
    rent_frequency: 'monthly',
    rent_due_day_of_month: '1st',
    rent_period: 'month',
    payment_method: 'bank_transfer',
    payment_account_name: 'Landlord Heaven Client Account',
    payment_sort_code: '12-34-56',
    payment_account_number: '12345678',
    deposit_reference_number: 'DPS-EXAMPLE-2026-0001',
    deposit_protection_date: '2026-05-02',
    prescribed_information_date: '2026-05-02',
    bills_included_in_rent: 'yes',
    included_bills: ['gas', 'electricity', 'internet_broadband'],
    separate_bill_payments_taken: false,
    tenant_notice_period: '2 months',
    rent_increase_method: 'Section 13 rent increase process',
    england_rent_in_advance_compliant: true,
    england_no_bidding_confirmed: true,
    england_no_discrimination_confirmed: true,
    tenant_improvements_allowed_with_consent: false,
    supported_accommodation_tenancy: false,
    relevant_gas_fitting_present: true,
    gas_safety_certificate: true,
    electrical_safety_certificate: true,
    smoke_alarms_fitted: true,
    carbon_monoxide_alarms: true,
    epc_rating: 'C',
    right_to_rent_check_date: '2026-04-25',
    how_to_rent_provided: true,
    deposit_scheme_name: 'DPS',
    furnished_status: 'furnished',
    ...overrides,
  };
}

function expectNoBrokenEncoding(content: string) {
  expect(content).not.toContain('â€œ');
  expect(content).not.toContain('â€');
  expect(content).not.toContain('â€”');
  expect(content).not.toContain('â€“');
  expect(content).not.toContain('âœ“');
  expect(content).not.toContain('Â£');
  expect(content).not.toContain('[INSERT');
}

function expectNoVisibleMojibake(content: string) {
  expect(content).not.toMatch(/[Ââ]/);
}

describe('England pack output quality', () => {
  test('renders money-claim particulars and PAP letter without mojibake or placeholder bank fields', async () => {
    const pack = await generateMoneyClaimPack(buildMoneyClaimCase());

    const particularsHtml = pack.documents.find((document) => document.document_type === 'particulars_of_claim')?.html;
    const letterHtml = pack.documents.find((document) => document.document_type === 'letter_before_claim')?.html;

    expect(particularsHtml).toBeTruthy();
    expect(letterHtml).toBeTruthy();

    expect(particularsHtml).toContain('Parties and tenancy');
    expect(particularsHtml).toContain('Breach and rent arrears');
    expect(particularsHtml).toContain('"Schedule of Rent Arrears"');
    expect(particularsHtml).toContain('Pre-action position');
    expect(particularsHtml).toContain('Evidence relied on');
    expect(particularsHtml).toContain('Tenancy agreement');
    expect(particularsHtml).toContain('Signed agreement showing the parties, rent and payment terms.');
    expect(particularsHtml).toContain('Rent schedule / arrears ledger');
    expect(particularsHtml).toContain('Period-by-period record of rent due, payments made and arrears outstanding.');
    expect(letterHtml).toContain('Sort code: 10-20-30');
    expect(letterHtml).toContain('Account number: 12345678');
    expect(letterHtml).toContain('Payment reference: E1 2BB arrears');
    expect(letterHtml).not.toContain('<p><ul>');
    expect(letterHtml).not.toContain('<p><ol>');
    expect(letterHtml).not.toContain('<p><p>');

    expectNoBrokenEncoding(particularsHtml!);
    expectNoBrokenEncoding(letterHtml!);
  });

  test('renders active money-claim support documents with plain court-pack headings', async () => {
    const pack = await generateMoneyClaimPack(buildMoneyClaimCase());
    const supportTypes = [
      'particulars_of_claim',
      'arrears_schedule',
      'interest_calculation',
      'letter_before_claim',
      'court_filing_guide',
      'enforcement_guide',
    ];

    for (const documentType of supportTypes) {
      const html = pack.documents.find((document) => document.document_type === documentType)?.html;

      expect(html, `${documentType} should render HTML`).toBeTruthy();
      expectNoBrokenEncoding(html!);
      expectNoVisibleMojibake(html!);
      expect(html).toContain('lh-branded-document');
      expect(html).not.toContain('<img class="lh-family-artwork');
      expect(html).not.toContain('<div class="lh-fragment-end-illustration"');
    }

    const particularsHtml = pack.documents.find((document) => document.document_type === 'particulars_of_claim')?.html;
    expect(particularsHtml).toContain('font-size: 11pt;');
    expect(particularsHtml).toContain('text-align: center;');
    expect(particularsHtml).toContain('border-bottom: 2px solid #1a1a1a;');
  });

  test('keeps joint claimants and defendants consistent across money-claim documents and N1', async () => {
    const pack = await generateMoneyClaimPack(
      buildMoneyClaimCase({
        landlord_full_name: 'Irfan Mansur',
        landlord_2_name: 'Najla Mansur Huasain',
        tenant_full_name: 'Dmitry Ivakin',
        tenant_2_name: 'Galina Ivaaina',
        has_joint_defendants: true,
      })
    );

    const particularsHtml = pack.documents.find((document) => document.document_type === 'particulars_of_claim')?.html;
    const scheduleHtml = pack.documents.find((document) => document.document_type === 'arrears_schedule')?.html;
    const filingGuideHtml = pack.documents.find((document) => document.document_type === 'court_filing_guide')?.html;
    const enforcementGuideHtml = pack.documents.find((document) => document.document_type === 'enforcement_guide')?.html;
    const n1Pdf = pack.documents.find((document) => document.document_type === 'n1_claim')?.pdf;

    for (const html of [particularsHtml, scheduleHtml, filingGuideHtml, enforcementGuideHtml]) {
      expect(html).toBeTruthy();
      expect(html).toContain('Irfan Mansur');
      expect(html).toContain('Najla Mansur Huasain');
      expect(html).toContain('Dmitry Ivakin');
      expect(html).toContain('Galina Ivaaina');
    }

    expect(n1Pdf).toBeTruthy();
    const n1 = await PDFDocument.load(n1Pdf!);
    const form = n1.getForm();
    const claimantDetails = form.getTextField('Text21').getText() || '';
    const defendantDetails = form.getTextField('Text22').getText() || '';
    const defendantServiceDetails = form.getTextField('Text Field 48').getText() || '';

    expect(claimantDetails).toContain('Irfan Mansur');
    expect(claimantDetails).toContain('Najla Mansur Huasain');
    expect(defendantDetails).toContain('Dmitry Ivakin');
    expect(defendantDetails).toContain('Galina Ivaaina');
    expect(defendantServiceDetails).toContain('Dmitry Ivakin');
    expect(defendantServiceDetails).toContain('Galina Ivaaina');

    expect(__moneyClaimFillablePapTestUtils.claimantName({
      landlord_full_name: 'Irfan Mansur',
      landlord_2_name: 'Najla Mansur Huasain',
    })).toBe('Irfan Mansur, Najla Mansur Huasain');
    expect(__moneyClaimFillablePapTestUtils.tenantName({
      tenant_full_name: 'Dmitry Ivakin',
      tenant_2_name: 'Galina Ivaaina',
    })).toBe('Dmitry Ivakin, Galina Ivaaina');
  });

  test('falls back to contact wording when money-claim bank details are missing', async () => {
    const pack = await generateMoneyClaimPack(
      buildMoneyClaimCase({
        payment_account_name: undefined,
        payment_sort_code: undefined,
        payment_account_number: undefined,
      })
    );

    const letterHtml = pack.documents.find((document) => document.document_type === 'letter_before_claim')?.html;

    expect(letterHtml).toBeTruthy();
    expect(letterHtml).toContain('Please contact me using the details shown at the top of this letter');
    expect(letterHtml).toContain('Quote');
    expect(letterHtml).not.toContain('Sort code:');
    expect(letterHtml).not.toContain('Account number:');
    expect(letterHtml).not.toContain('<p><ul>');
    expect(letterHtml).not.toContain('<p><ol>');
    expect(letterHtml).not.toContain('<p><p>');
    expectNoBrokenEncoding(letterHtml!);
  });

  test('does not let an empty generated ledger wipe an explicit rent arrears total', async () => {
    const pack = await generateMoneyClaimPack(
      buildMoneyClaimCase({
        arrears_total: 3900,
        total_claim_amount: 3900,
        claim_interest: false,
        interest_rate: undefined,
        interest_start_date: undefined,
        damage_items: [],
        other_charges: [],
        arrears_schedule: [
          {
            period: '13 May 2024 to 12 June 2024',
            due_date: '2024-05-15',
            amount_due: 1950,
            amount_paid: 1950,
            arrears: 0,
          },
        ],
      })
    );

    const particularsHtml = pack.documents.find((document) => document.document_type === 'particulars_of_claim')?.html;
    const scheduleHtml = pack.documents.find((document) => document.document_type === 'arrears_schedule')?.html;
    const interestHtml = pack.documents.find((document) => document.document_type === 'interest_calculation')?.html;
    const letterHtml = pack.documents.find((document) => document.document_type === 'letter_before_claim')?.html;
    const filingGuideHtml = pack.documents.find((document) => document.document_type === 'court_filing_guide')?.html;
    const n1Pdf = pack.documents.find((document) => document.document_type === 'n1_claim')?.pdf;

    expect(particularsHtml).toContain('&#163;3900.00');
    expect(particularsHtml).toContain('periodic tenancy agreement');
    expect(scheduleHtml).toContain('Total rent arrears entered by landlord');
    expect(scheduleHtml).toContain('&#163;3900.00');
    expect(scheduleHtml).toContain('Summary total');
    expect(interestHtml).toBeUndefined();
    expect(letterHtml).toContain('&#163;3900.00');
    expect(letterHtml).toContain('periodic tenancy agreement');
    expect(filingGuideHtml).toContain('resulting in arrears of &#163;3900.00');
    expect(filingGuideHtml).toContain('id="issue-by-post"');
    expect(filingGuideHtml).not.toContain('id="issue-online"');
    expect(particularsHtml).not.toContain('assured shorthold tenancy');
    expect(letterHtml).not.toContain('assured shorthold tenancy');
    expect(particularsHtml).not.toContain('the arrears total is\n  £0.00');
    expect(scheduleHtml).not.toContain('Total Arrears Outstanding</strong></td>\n      <td class="amount"><strong>£0.00');
  });

  test('presents the selected online filing route with working section targets', async () => {
    const pack = await generateMoneyClaimPack(buildMoneyClaimCase({ preferred_issue_route: 'mcol' }));
    const guide = pack.documents.find((document) => document.document_type === 'court_filing_guide')?.html;

    expect(guide).toContain('href="#issue-online"');
    expect(guide).toContain('id="issue-online"');
    expect(guide).toContain('id="after-issue"');
    expect(guide).not.toContain('id="issue-by-post"');
  });

  test('renders an interest calculation sheet when interest is claimed', async () => {
    const pack = await generateMoneyClaimPack(buildMoneyClaimCase());

    const interestDoc = pack.documents.find((document) => document.document_type === 'interest_calculation');

    expect(interestDoc).toBeTruthy();
    expect(interestDoc?.file_name).toBe('03-interest-calculation.pdf');
    expect(interestDoc?.title).toBe('Interest calculation');
    expect(interestDoc?.html).toContain('Interest rate:');
    expect(interestDoc?.html).toContain('Daily rate:');
    expect(interestDoc?.html).toContain('Interest continues to accrue');
    expect(interestDoc?.pdf).toBeTruthy();
  });

  test('renders detailed money-claim arrears rows instead of a summary fallback when rows exist', async () => {
    const pack = await generateMoneyClaimPack(
      buildMoneyClaimCase({
        rent_amount: 1950,
        arrears_total: 3900,
        total_claim_amount: 3900,
        claim_interest: false,
        interest_rate: undefined,
        interest_start_date: undefined,
        damage_items: [],
        other_charges: [],
        arrears_schedule: [
          {
            period: '13 March 2026 to 12 April 2026',
            due_date: '13 March 2026',
            amount_due: 1950,
            amount_paid: 1950,
            arrears: 0,
          },
          {
            period: '13 April 2026 to 12 May 2026',
            due_date: '13 April 2026',
            amount_due: 1950,
            amount_paid: 0,
            arrears: 1950,
          },
          {
            period: '13 May 2026 to 12 June 2026',
            due_date: '13 May 2026',
            amount_due: 1950,
            amount_paid: 0,
            arrears: 1950,
          },
        ],
      })
    );

    const scheduleHtml = pack.documents.find((document) => document.document_type === 'arrears_schedule')?.html;

    expect(scheduleHtml).toContain('13 March 2026 to 12 April 2026');
    expect(scheduleHtml).toContain('13 April 2026 to 12 May 2026');
    expect(scheduleHtml).toContain('13 May 2026 to 12 June 2026');
    expect(scheduleHtml).toContain('&#163;3900.00');
    expect(scheduleHtml).not.toContain('Total rent arrears entered by landlord');
    expect(scheduleHtml).not.toContain('Summary total');
  });

  test('fills the N1 money claim fields with current tenancy wording and useful particulars', async () => {
    const pack = await generateMoneyClaimPack(
      buildMoneyClaimCase({
        arrears_total: 3900,
        total_claim_amount: 3900,
        claim_interest: false,
        interest_rate: undefined,
        interest_start_date: undefined,
        damage_items: [],
        other_charges: [],
        arrears_schedule: [
          {
            period: 'Total entered by landlord',
            due_date: '2026-03-01',
            amount_due: 3900,
            amount_paid: 0,
            arrears: 3900,
          },
        ],
      })
    );

    const n1Pdf = pack.documents.find((document) => document.document_type === 'n1_claim')?.pdf;
    expect(n1Pdf).toBeTruthy();

    const n1 = await PDFDocument.load(n1Pdf!);
    const form = n1.getForm();
    const briefDetails = form.getTextField('Text23').getText() || '';
    const particulars = form.getTextField('Text30').getText() || '';

    expect(briefDetails).toContain('periodic tenancy agreement');
    expect(briefDetails).toContain('Particulars of Claim attached');
    expect(briefDetails).not.toContain('assured shorthold tenancy');
    expect(particulars).toContain('Full Particulars of Claim are attached');
    expect(particulars).toContain('periodic tenancy agreement');
    expect(particulars).toContain('The tenancy began on 1 January 2024');
    expect(particulars).not.toContain('The tenancy began on 2024-01-01');
    expect(particulars).toContain('2 High Street');
    expect(particulars).toContain('E1 2BB');
    expect(particulars).toContain('£3900.00');
    expect(particulars).toContain('A schedule of arrears is attached');
    expect(particulars).not.toContain('See attached Particulars of Claim document for full details');
  });

  test('carries recorded deposit and safety facts into the tenancy checklist without inventing protection', async () => {
    const facts = createBaseEnglandAssuredFacts();
    delete facts.deposit_protection_date;
    delete facts.prescribed_information_date;
    delete facts.deposit_paid_date;
    const pack = await generateResidentialLettingDocuments(
      'england_standard_tenancy_agreement', facts, { outputFormat: 'html' }
    );
    const checklist = pack.documents.find(d => d.document_type === 'pre_tenancy_checklist_england')?.html || '';
    const record = pack.documents.find(d => d.document_type === 'deposit_protection_certificate')?.html || '';
    const prescribed = pack.documents.find(d => d.document_type === 'tenancy_deposit_information')?.html || '';
    expect(checklist).toContain('Deposit recorded as taken');
    expect(checklist).not.toContain('No deposit recorded as taken');
    expect(checklist).toContain('DPS');
    expect(checklist).toContain('Recorded as supplied - verify the report');
    expect(checklist).toContain('Recorded as supplied - verify the certificate');
    expect(record).toContain('Not confirmed - check the scheme record');
    expect(record).not.toContain('(within 30 days of receipt)');
    expect(record).toContain('not a certificate issued by the deposit scheme');
    expect(prescribed).toContain('Not confirmed - check the scheme confirmation');
    expect(prescribed).not.toContain('Scheme Type:</strong> Insurance-based');
    expect(prescribed).not.toContain('The landlord holds the deposit but it is protected by insurance');
  });

  test('renders England deposit support documents with complete, readable wording', async () => {
    const pack = await generateResidentialLettingDocuments(
      'england_standard_tenancy_agreement',
      createBaseEnglandAssuredFacts(),
      { outputFormat: 'html' }
    );

    const certificateHtml = pack.documents.find((document) => document.document_type === 'deposit_protection_certificate')?.html;
    const prescribedHtml = pack.documents.find((document) => document.document_type === 'tenancy_deposit_information')?.html;

    expect(certificateHtml).toBeTruthy();
    expect(prescribedHtml).toBeTruthy();

    expect(certificateHtml).toContain('DPS-EXAMPLE-2026-0001');
    expect(certificateHtml).toContain('not a certificate issued by the deposit scheme');
    expect(certificateHtml).not.toContain('See scheme confirmation');

    expect(prescribedHtml).toContain('DPS-EXAMPLE-2026-0001');
    expect(prescribedHtml).toContain('Court fees (approx');
    expect(prescribedHtml).toContain('Pay rent on time');
    expect(prescribedHtml).not.toContain('See scheme confirmation');

    expectNoBrokenEncoding(certificateHtml!);
    expectNoBrokenEncoding(prescribedHtml!);
  });
});
