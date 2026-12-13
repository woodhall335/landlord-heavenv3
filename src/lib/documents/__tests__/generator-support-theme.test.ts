import { describe, expect, it } from 'vitest';

import {
  applyPremiumSupportDocumentTheme,
  compileTemplate,
  isOfficialMappedTemplatePath,
  loadTemplate,
} from '../generator';

const fragment = '<h1>Example document</h1><p>Example content</p>';
const data = { jurisdiction: 'England', case_id: 'support-001' };

describe('branded document theming', () => {
  it.each([
    ['uk/england/templates/residential/agreement_document.hbs', 'tenancy', 'standard'],
    ['uk/wales/templates/premium/key_schedule.hbs', 'tenancy', 'standard'],
    ['uk/scotland/templates/prt_agreement.hbs', 'tenancy', 'standard'],
    ['uk/northern-ireland/templates/premium/key_schedule.hbs', 'tenancy', 'standard'],
    ['_shared/standalone/checklist_standalone.hbs', 'tenancy', 'standard'],
    ['shared/templates/eviction_case_summary.hbs', 'possession', 'standard'],
    ['uk/england/templates/eviction/what_happens_next_section_8.hbs', 'possession', 'standard'],
    ['uk/england/templates/eviction/hearing_checklist.hbs', 'possession', 'standard'],
    ['uk/england/templates/section13/tribunal_defence_guide.hbs', 'rent-increase', 'standard'],
    ['uk/england/templates/money_claims/pack_cover.hbs', 'money-claim', 'cover'],
    ['uk/scotland/templates/money_claims/schedule_of_arrears.hbs', 'money-claim', 'ledger'],
  ])('brands %s using the shared shell', (template, family, layout) => {
    const result = applyPremiumSupportDocumentTheme(fragment, template, data);
    expect(result).toMatch(new RegExp('<body[^>]*lh-support-doc--' + family));
    expect(result).toMatch(new RegExp('<body[^>]*lh-branded-document--' + layout));
    expect(result).toContain('class="lh-brand-logo"');
    expect(result).toContain('support-001');
    expect(result).toContain('Example content');
    expect(result).toContain('@page lh-branded');
    expect(result).not.toContain('<div class="lh-fragment-end-illustration"');
    expect(result).not.toContain('<img class="lh-family-artwork');
    expect(applyPremiumSupportDocumentTheme(result, template, data)).toBe(result);
  });

  it('styles a full template once and removes the older decorative image sources', () => {
    const html = '<html><head><style>.lh-pack-masthead { display: flex; }</style></head><body class="legacy"><h1>Guide</h1><img class="s8-artwork" src="support-illustration:tenancy" alt=""></body></html>';
    const template = 'uk/england/templates/eviction/court_filing_guide.hbs';
    const result = applyPremiumSupportDocumentTheme(html, template, data);

    expect(result).toContain('<body class="legacy lh-support-doc');
    expect(result).not.toContain('src="support-illustration:');
    expect(result.match(/<div class="lh-pack-masthead"/g)).toHaveLength(1);
    expect(applyPremiumSupportDocumentTheme(result, template, data)).toBe(result);
  });

  it('renders compact handover records with the shared fact block and plain section headings', () => {
    const path = 'uk/england/templates/residential/agreement_document.hbs';
    const html = compileTemplate(loadTemplate(path), {
      ...data,
      compact_support_record: true,
      title: 'Keys & Handover Record',
      property_address: '1 Example Street',
      landlord_name: 'Example Landlord',
      counterparty_label_display: 'Tenant',
      tenant_names: 'Example Tenant',
      sections: [{ heading: 'Handover Summary' }],
    });
    const rendered = applyPremiumSupportDocumentTheme(html, path, data);

    expect(rendered).toContain('<header class="lh-record-header">');
    expect(rendered).toContain('<dl class="lh-document-facts">');
    expect(rendered).toContain('<h2>Handover Summary</h2>');
    expect(rendered).not.toContain('<table class="cover-meta">');
  });

  it('uses a restrained layout without a logo image on witness evidence', () => {
    const result = applyPremiumSupportDocumentTheme(fragment, 'uk/wales/templates/eviction/witness-statement.hbs', data);
    expect(result).toMatch(/<body[^>]*lh-branded-document--evidence/);
    expect(result).not.toContain('<img class="lh-brand-logo"');
    expect(result).toContain('support-001');
  });

  it('flattens template gradients before PDF rendering', () => {
    const html = '<html><head><style>.header{background:linear-gradient(135deg,#5b36b3,#a080d0);color:white}</style></head><body><h1>Guide</h1></body></html>';
    const result = applyPremiumSupportDocumentTheme(html, 'uk/wales/templates/premium/key_schedule.hbs', data);
    expect(result).not.toContain('linear-gradient(');
    expect(result).toContain('background: #5b36b3;');
    expect(result).toContain('color:white');
  });

  it.each([
    'uk/england/templates/notice_only/form_3_section8/notice.hbs',
    'uk/england/templates/notice_only/form_6a_section21/notice.hbs',
    'uk/england/templates/eviction/n5_claim.hbs',
    'uk/england/templates/eviction/n119_particulars.hbs',
    'uk/england/templates/money_claims/n1_claim.hbs',
    'uk/england/templates/section13/form_4a_notice.hbs',
  ])('leaves the official template %s untouched', (template) => {
    expect(isOfficialMappedTemplatePath(template)).toBe(true);
    expect(applyPremiumSupportDocumentTheme(fragment, template, data)).toBe(fragment);
  });

  it.each([
    'uk/wales/templates/notice_only/rhw16_notice_termination_6_months/notice.hbs',
    'uk/scotland/templates/eviction/notice_to_leave_official.hbs',
    'uk/northern-ireland/templates/tenancy_information_notice.hbs',
    'uk/england/templates/money_claims/reply_form.hbs',
    'uk/england/templates/money_claims/financial_statement_form.hbs',
  ])('retains the existing rendering path for statutory HTML template %s', (template) => {
    const result = applyPremiumSupportDocumentTheme(fragment, template, data);
    expect(result).not.toContain('@page lh-branded');
    expect(result).toContain('<div class="lh-pack-masthead"');
    expect(result).toContain('Example content');
  });

  it('does not print YAML template metadata in the filing guide', () => {
    const template = loadTemplate('uk/england/templates/eviction/court_filing_guide.hbs');
    expect(template.trimStart()).toMatch(/^<!DOCTYPE html>/);
    expect(template).not.toContain('filename: court_filing_guide.pdf');
    expect(template).toContain('{{property_address}}');
  });
});
