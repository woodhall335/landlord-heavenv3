import { describe, expect, it } from 'vitest';

import { getWizardFixTargetForIssue } from '../notice-only-issue-routing';

describe('wizard issue routing', () => {
  it('routes notice expiry blockers to the notice service review field', () => {
    expect(
      getWizardFixTargetForIssue({
        code: 'NOTICE_PERIOD_TOO_SHORT',
        fields: ['notice_expiry_date'],
      }),
    ).toEqual({ step: 'review', field: 'notice_expiry_date' });
  });

  it('routes ground detail blockers to ground evidence and preserves the field', () => {
    expect(
      getWizardFixTargetForIssue({
        code: 'GROUND_DETAIL_MISSING',
        fields: ['ground_1a.decision_date'],
      }),
    ).toEqual({ step: 'ground_details', field: 'ground_1a.decision_date' });
  });

  it('routes compliance blockers to pre-notice checks', () => {
    expect(
      getWizardFixTargetForIssue({
        code: 'COMPLIANCE_FIELD_MISSING',
        fields: ['breathing_space_checked'],
      }),
    ).toEqual({ step: 'section8_compliance', field: 'breathing_space_checked' });
  });

  it('routes an active breathing-space legal block to the exact answer', () => {
    expect(
      getWizardFixTargetForIssue({
        code: 'TENANT_IN_BREATHING_SPACE',
        fields: ['tenant_in_breathing_space'],
        affected_question_id: 'tenant_in_breathing_space',
      }),
    ).toEqual({ step: 'section8_compliance', field: 'tenant_in_breathing_space' });
  });

  it.each([
    ['deposit_not_protected', 'section_21', {}, { step: 'section21_compliance', field: 'deposit_protected' }],
    ['prescribed_info_not_given', 'section_21', {}, { step: 'section21_compliance', field: 'prescribed_info_served' }],
    ['gas_safety_not_provided', 'section_21', {}, { step: 'section21_compliance', field: 'gas_safety_cert_served' }],
    ['how_to_rent_not_provided', 'section_21', {}, { step: 'section21_compliance', field: 'how_to_rent_served' }],
    ['epc_not_provided', 'section_21', {}, { step: 'section21_compliance', field: 'epc_served' }],
    ['hmo_not_licensed', 'section_21', {}, { step: 'section21_compliance', field: 'property_licensing' }],
    ['retaliatory_eviction', 'section_21', {}, { step: 'section21_compliance', field: 'recent_repair_complaints' }],
    ['contract_type_incompatible', 'wales_section_173', { jurisdiction: 'wales' }, { step: 'tenancy', field: 'wales_contract_category' }],
    ['rent_smart_not_registered', 'wales_section_173', { jurisdiction: 'wales' }, { step: 'notice', field: 'rent_smart_wales_registered' }],
    ['pre_action_not_met', 'notice_to_leave', { jurisdiction: 'scotland' }, { step: 'scotland_grounds', field: 'scotland_pre_action_confirmed' }],
    ['ni_not_supported', 'all', {}, { step: 'case_basics', field: 'jurisdiction' }],
    ['section_21_abolished', 'section_21', {}, { step: 'notice', field: 'selected_notice_route' }],
    ['ground_1_timing', 'section_8', { product: 'notice_only' }, { step: 'review', field: 'notice_expiry_date' }],
    ['ground_1_landlord_profile', 'section_8', {}, { step: 'notice', field: 'section8_grounds' }],
  ] as const)(
    'routes decision blocker %s to an actionable field',
    (issue, route, context, expected) => {
      expect(getWizardFixTargetForIssue({ issue, route }, context)).toEqual(expected);
    },
  );

  it.each([
    ['UNKNOWN_FORM3A_GROUND', ['section8_grounds'], { product: 'notice_only' }, { step: 'notice', field: 'section8_grounds' }],
    ['GROUND_LANDLORD_PROFILE_MISMATCH', ['landlord_profile', 'section8_grounds'], { product: 'notice_only' }, { step: 'notice', field: 'section8_grounds' }],
    ['GROUND_PRIOR_NOTICE_MISSING', ['ground_prerequisite_notice_served'], { product: 'notice_only' }, { step: 'notice', field: 'ground_prerequisite_notice_served' }],
    ['GROUND_TIMING_RESTRICTION', ['tenancy_start_date', 'notice_expiry_date'], { product: 'notice_only' }, { step: 'review', field: 'notice_expiry_date' }],
    ['SECTION_16E_CONFIRMATION_REQUIRED', ['section_16e_duties_checked'], { product: 'notice_only' }, { step: 'section8_compliance', field: 'section_16e_duties_checked' }],
    ['BREATHING_SPACE_CHECK_REQUIRED', ['breathing_space_checked'], { product: 'notice_only' }, { step: 'section8_compliance', field: 'breathing_space_checked' }],
    ['TENANT_IN_BREATHING_SPACE', ['tenant_in_breathing_space'], { product: 'complete_pack' }, { step: 'evidence', field: 'tenant_in_breathing_space' }],
    ['EVIDENCE_BUNDLE_INCOMPLETE', ['evidence_bundle_ready'], { product: 'complete_pack' }, { step: 'evidence', field: 'evidence_bundle_ready' }],
    ['EVIDENCE_BUNDLE_CONFIRMATION_REQUIRED', ['evidence_bundle_ready'], { product: 'complete_pack' }, { step: 'evidence', field: 'evidence_bundle_ready' }],
  ] as const)(
    'routes structured blocker %s to an actionable field',
    (code, fields, context, expected) => {
      expect(getWizardFixTargetForIssue({ code, fields: [...fields] }, context)).toEqual(expected);
    },
  );

  it('preserves the exact affected field when an API supplies target_step', () => {
    expect(getWizardFixTargetForIssue({
      code: 'NOTICE_PERIOD_TOO_SHORT',
      fields: ['notice_expiry_date'],
      affected_question_id: 'notice_expiry_date',
      target_step: 'review',
    })).toEqual({ step: 'review', field: 'notice_expiry_date' });
  });

  it.each([
    ['tenant_full_name', {}, 'parties'],
    ['property_address_postcode', {}, 'property'],
    ['tenancy_start_date', {}, 'tenancy'],
    ['arrears_items', {}, 'section8_arrears'],
    ['evidence_bundle_file', { product: 'complete_pack' }, 'evidence'],
    ['signatory_name', { product: 'complete_pack' }, 'court_signing'],
    ['signatory_name', { product: 'complete_pack', jurisdiction: 'scotland' }, 'scotland_tribunal'],
  ] as const)('routes generic missing field %s to %s', (field, context, step) => {
    expect(getWizardFixTargetForIssue({ code: 'MISSING_REQUIRED_FIELD', fields: [field] }, context))
      .toEqual({ step, field });
  });
});
