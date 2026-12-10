type IssueLike = {
  route?: string;
  code?: string;
  issue?: string;
  fields?: string[];
  affected_question_id?: string;
  target_step?: string;
  field_id?: string;
  fieldId?: string;
  target_field?: string;
};

export type WizardIssueRoutingContext = {
  product?: string | null;
  jurisdiction?: string | null;
};

const NOTICE_FIELDS = new Set([
  'notice_expiry_date',
  'notice_service_date',
  'notice_served_date',
  'notice_date',
  'service_date',
  'notice_service_method',
]);

const COMPLIANCE_FIELDS = new Set([
  'deposit_and_compliance',
  'section8_compliance',
  'section_16e_duties_checked',
  'section16e_duties_checked',
  'breathing_space_checked',
  'tenant_in_breathing_space',
  'deposit_taken',
  'deposit_protected',
  'deposit_protected_within_30_days',
  'prescribed_info_served',
  'deposit_returned',
  'epc_served',
  'epc_provided',
  'how_to_rent_served',
  'how_to_rent_provided',
  'has_gas_appliances',
  'gas_safety_cert_served',
  'gas_safety_cert_provided',
]);

const COMPLIANCE_FIELD_ALIASES: Record<string, string> = {
  deposit_and_compliance: 'deposit_taken',
  section8_compliance: 'section_16e_duties_checked',
  prescribed_info_given: 'prescribed_info_served',
  epc_provided: 'epc_served',
  how_to_rent_provided: 'how_to_rent_served',
  gas_safety_cert_provided: 'gas_safety_cert_served',
};

export type WizardIssueFixTarget = {
  step: string;
  field?: string;
};

const DECISION_ISSUE_FIELDS: Record<string, string> = {
  deposit_not_protected: 'deposit_protected',
  prescribed_info_not_given: 'prescribed_info_served',
  gas_safety_not_provided: 'gas_safety_cert_served',
  how_to_rent_not_provided: 'how_to_rent_served',
  epc_not_provided: 'epc_served',
  hmo_not_licensed: 'property_licensing',
  retaliatory_eviction: 'recent_repair_complaints',
  contract_type_incompatible: 'wales_contract_category',
  rent_smart_not_registered: 'rent_smart_wales_registered',
  pre_action_not_met: 'scotland_pre_action_confirmed',
  ni_not_supported: 'jurisdiction',
};

function complianceStep(context: WizardIssueRoutingContext): string {
  if (context.product === 'complete_pack') return 'evidence';
  if (context.jurisdiction === 'wales') return 'notice';
  if (context.jurisdiction === 'scotland') return 'scotland_compliance';
  return 'section8_compliance';
}

function firstMatchingField(fields: string[], matcher: (field: string) => boolean): string | undefined {
  return fields.find((field) => matcher(field));
}

export function getWizardFixTargetForIssue(
  issue: IssueLike | null | undefined,
  context: WizardIssueRoutingContext = {},
): WizardIssueFixTarget | null {
  if (!issue) return null;

  const explicitField = issue.target_field || issue.field_id || issue.fieldId;
  if (typeof issue.target_step === 'string' && issue.target_step.trim()) {
    return {
      step: issue.target_step,
      field: explicitField || issue.affected_question_id || issue.fields?.[0],
    };
  }

  const issueKey = String(issue.code || issue.issue || '').toUpperCase();
  const normalizedIssueKey = issueKey.toLowerCase();
  const fields = Array.isArray(issue.fields) ? issue.fields : [];
  const affected = issue.affected_question_id ? [issue.affected_question_id] : [];
  const allTargets = [...fields, ...affected].filter(Boolean);

  // Review-page decision-engine issues predate structured fields. Give every
  // known blocker an explicit section and focus field instead of falling back
  // to the beginning of the wizard.
  const decisionField = DECISION_ISSUE_FIELDS[normalizedIssueKey];
  if (decisionField) {
    if (normalizedIssueKey === 'contract_type_incompatible') return { step: 'tenancy', field: decisionField };
    if (normalizedIssueKey === 'rent_smart_not_registered') return { step: 'notice', field: decisionField };
    if (normalizedIssueKey === 'pre_action_not_met') return { step: 'scotland_grounds', field: decisionField };
    if (normalizedIssueKey === 'ni_not_supported') return { step: 'case_basics', field: decisionField };
    if (issue.route === 'section_21' && context.product !== 'complete_pack') {
      return { step: 'section21_compliance', field: decisionField };
    }
    return { step: complianceStep(context), field: decisionField };
  }

  if (normalizedIssueKey === 'section_21_abolished') {
    return { step: 'notice', field: 'selected_notice_route' };
  }

  if (/^GROUND_.+_LANDLORD_PROFILE$/.test(issueKey) || issueKey === 'GROUND_LANDLORD_PROFILE_MISMATCH') {
    return { step: 'notice', field: 'section8_grounds' };
  }

  if (issueKey === 'UNKNOWN_FORM3A_GROUND') {
    return { step: 'notice', field: 'section8_grounds' };
  }

  if (/^GROUND_.+_TIMING$/.test(issueKey)) {
    return {
      step: context.product === 'complete_pack' ? 'notice' : 'review',
      field: 'notice_expiry_date',
    };
  }

  if (issueKey === 'GROUND_PRIOR_NOTICE_MISSING') {
    return { step: 'notice', field: 'ground_prerequisite_notice_served' };
  }

  if (issueKey === 'EVIDENCE_BUNDLE_INCOMPLETE' || issueKey === 'EVIDENCE_BUNDLE_CONFIRMATION_REQUIRED') {
    return { step: 'evidence', field: 'evidence_bundle_ready' };
  }

  const noticeField = firstMatchingField(allTargets, (field) => NOTICE_FIELDS.has(field));
  if (issueKey === 'NOTICE_PERIOD_TOO_SHORT' || noticeField) {
    return {
      step: context.product === 'complete_pack' ? 'notice' : 'review',
      field: noticeField || 'notice_expiry_date',
    };
  }

  const groundsField = firstMatchingField(
    allTargets,
    (field) => field === 'section8_grounds' || field === 'section8_grounds_selection' || field === 'selected_grounds'
  );
  if (groundsField) {
    return { step: 'notice', field: groundsField };
  }

  const groundDetailField = firstMatchingField(allTargets, (field) => field.startsWith('ground_') || field === 'section8_details');
  if (groundDetailField) {
    return { step: 'ground_details', field: groundDetailField };
  }

  const complianceField = firstMatchingField(allTargets, (field) => COMPLIANCE_FIELDS.has(field));
  if (complianceField) {
    return {
      step: complianceStep(context),
      field: COMPLIANCE_FIELD_ALIASES[complianceField] || complianceField,
    };
  }

  // Generic structured-validation fallback. This covers required/missing field
  // blockers without needing a code entry for every validator rule.
  const firstTarget = allTargets[0];
  if (firstTarget) {
    if (/^(landlord|tenant|agent|parties)[._\[]|^(landlord|tenant|agent)_/.test(firstTarget)) {
      return { step: 'parties', field: firstTarget };
    }
    if (/^property[._\[]|^property_/.test(firstTarget)) {
      return { step: 'property', field: firstTarget };
    }
    if (/^(arrears|rent_arrears|payment_history|late_payment|current_arrears)/.test(firstTarget)) {
      return { step: 'section8_arrears', field: firstTarget };
    }
    if (/^(court|signature|signatory)/.test(firstTarget)) {
      return {
        step: context.jurisdiction === 'scotland' ? 'scotland_tribunal' : 'court_signing',
        field: firstTarget,
      };
    }
    if (/^(evidence|uploaded_documents|required_evidence)/.test(firstTarget)) {
      return { step: context.product === 'complete_pack' ? 'evidence' : 'review', field: firstTarget };
    }
    if (/^(tenancy|rent_|deposit_amount|agreement_date|term_)/.test(firstTarget)) {
      return { step: 'tenancy', field: firstTarget };
    }
    if (/^(eviction_route|selected_notice_route|jurisdiction)/.test(firstTarget)) {
      return {
        step: context.jurisdiction === 'scotland' ? 'scotland_basics' : 'case_basics',
        field: firstTarget,
      };
    }
  }

  return null;
}

export function getNoticeOnlyFixStepForIssue(issue: IssueLike | null | undefined): string | null {
  return getWizardFixTargetForIssue(issue)?.step || null;
}
