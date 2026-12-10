/**
 * Notice Only Section Flow - England/Wales/Scotland
 *
 * Section-based wizard for generating eviction notices, matching the
 * EvictionSectionFlow design language for consistency.
 *
 * Flow Structure (England):
 * 1. Parties - Landlord(s) and Tenant(s) with joint support
 * 2. Property - Full address and postcode
 * 3. Tenancy - Start date, rent amount, frequency, due day
 * 4. Section 8 Compliance - Deposit, landlord duties, and wider compliance record
 * 5. Notice Details - Grounds and service details
 * 6. Section 8 Arrears - Arrears schedule for Grounds 8, 10, and 11 when relevant
 * 7. Review - Generate and download notice
 *
 * Flow Structure (Wales):
 * 1. Case Basics - Wales route selection
 * 2. Parties - Landlord(s) and contract-holder(s)
 * 3. Property - Full address and postcode
 * 4. Occupation Contract - Contract details and rent
 * 5. Compliance - Wales pre-service compliance requirements
 * 6. Notice Details - Section 173 service or fault-based grounds and service
 * 7. Review - Generate and download notice
 *
 * Flow Structure (Scotland):
 * 1. Case Basics - Jurisdiction (Scotland, PRT)
 * 2. Parties - Landlord and Tenant details
 * 3. Property - Full address and postcode
 * 4. Tenancy - Start date, rent amount, frequency (6-month rule validation)
 * 5. Grounds - Select eviction ground (ALL discretionary in Scotland)
 * 6. Notice - Notice to Leave details (6-month rule enforced)
 * 7. Review - Generate and download notice
 *
 * Scotland-specific rules:
 * - NO MANDATORY GROUNDS - All 18 grounds are discretionary
 * - 6-MONTH RULE - Notice cannot be served within first 6 months
 * - NOTICE PERIODS - 28 or 84 days from config (not hardcoded)
 *
 * Design: Matches EvictionSectionFlow UI exactly (gray-50 background, purple-600
 * primary #7C3AED, section tabs, progress bar, white card content area)
 */

'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { RiCheckLine, RiErrorWarningLine, RiArrowRightSLine } from 'react-icons/ri';

import { AskHeavenPanel } from '@/components/wizard/AskHeavenPanel';
import { AssistedPrepCTA } from '@/components/assisted-prep/AssistedPrepCTA';
import { WizardFlowShell } from '@/components/wizard/shared/WizardFlowShell';
import { WizardShellV3 } from '@/components/wizard/shared/WizardShellV3';
import { EnglandPossessionWorkspaceShell } from '@/components/wizard/shared/EnglandPossessionWorkspaceShell';
import { isWizardThemeV2 } from '@/components/wizard/shared/theme';
import { isWizardUiV3Enabled } from '@/components/wizard/shared/flags';
import { useWizardStepViewTracking } from '@/components/wizard/shared/useWizardStepViewTracking';

// Reuse section components from eviction flow
import { CaseBasicsSection } from '../sections/eviction/CaseBasicsSection';
import { PartiesSection } from '../sections/eviction/PartiesSection';
import { PropertySection } from '../sections/eviction/PropertySection';
import { TenancySection } from '../sections/eviction/TenancySection';
import { Section21ComplianceSection } from '../sections/eviction/Section21ComplianceSection';
import { Section8ComplianceSection } from '../sections/eviction/Section8ComplianceSection';
import { Section8ArrearsSection } from '../sections/eviction/Section8ArrearsSection';
import {
  NoticeSection,
  PlannedNoticeServiceReviewPanel,
  buildPlannedNoticeServiceDefaults,
  getPlannedNoticeExpiryBlocker,
  isPlannedNoticeServiceReady,
} from '../sections/eviction/NoticeSection';
import { GroundDetailsSection } from '../sections/eviction/GroundDetailsSection';

// Wales-specific section components
import { OccupationContractSection } from '../sections/wales/OccupationContractSection';
import { WalesNoticeSection } from '../sections/wales/WalesNoticeSection';
import { WalesCaseBasicsSection } from '../sections/wales/WalesCaseBasicsSection';
import { WalesComplianceSection } from '../sections/wales/WalesComplianceSection';

// Scotland-specific section components
import { ScotlandGroundsSection } from '../sections/eviction/ScotlandGroundsSection';
import { ScotlandNoticeSection } from '../sections/eviction/ScotlandNoticeSection';
import { ScotlandComplianceSection } from '../sections/eviction/ScotlandComplianceSection';

// Scotland utilities
import { validateSixMonthRule } from '@/lib/scotland/grounds';
import { calculateConsecutiveArrearsStreak } from '@/lib/scotland/notice-utils';

// Wales compliance schema for blocking violations and legacy migration
import {
  getBlockingViolations as getWalesBlockingViolations,
  migrateWalesLegacyFacts,
} from '@/lib/wales/compliance-schema';

// Types and validation
import type { WizardFacts } from '@/lib/case-facts/schema';
import { validateGround8Eligibility } from '@/lib/arrears-engine';
import { getCaseFacts, saveCaseFacts } from '@/lib/wizard/facts-client';

// Analytics and attribution
import { trackWizardStepCompleteWithAttribution } from '@/lib/analytics';
import { normalizeWizardStep } from '@/lib/analytics/wizard-step-taxonomy';
import { getWizardAttribution, markStepCompleted } from '@/lib/wizard/wizardAttribution';
import { hasCompleteDefenceRiskAnswers } from '@/lib/england-possession/defence-risk';
import {
  getEnglandGroundDefinition,
  normalizeEnglandGroundCode,
} from '@/lib/england-possession/ground-catalog';
import { getSelectedGrounds } from '@/lib/grounds';
import {
  getSelectedGroundDetailPanels,
  hasSelectedArrearsGrounds,
  hasSelectedGroundDetailPanels,
} from '../sections/eviction/ground-detail-config';

// Route types for England, Wales, and Scotland
type EnglandRoute = 'section_8';
type WalesRoute = 'section_173' | 'fault_based';
type ScotlandRoute = 'notice_to_leave';
type EvictionRoute = EnglandRoute | WalesRoute | ScotlandRoute;

interface NoticeOnlyUpgradePrompt {
  title: string;
  reason: string;
  benefits: string[];
}

export function getNoticeOnlyUpgradePrompt(facts: WizardFacts, jurisdiction: 'england' | 'wales' | 'scotland'): NoticeOnlyUpgradePrompt | null {
  if (jurisdiction !== 'england' || facts.eviction_route !== 'section_8') {
    return null;
  }

  const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
  const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
  const hasGround8 = selectedGrounds.some((ground) => normalizeEnglandGroundCode(ground) === '8');
  const hasArrearsGround = hasSelectedArrearsGrounds(selectedGrounds);
  const hasMultipleGrounds = selectedGrounds.length >= 2;
  const hasSpecialistGround = selectedGrounds.some((ground) =>
    ['Ground 1', 'Ground 1A', 'Ground 6', 'Ground 7B', 'Ground 9', 'Ground 12', 'Ground 13', 'Ground 14', 'Ground 14A', 'Ground 15', 'Ground 17'].some((code) => ground.includes(code))
  );
  const hasArrearsSchedule = Array.isArray(arrearsItems) && arrearsItems.length > 0;

  if (hasGround8 && hasArrearsSchedule) {
    return {
      title: 'This case looks ready for the full possession pack',
      reason:
        'You are already building this notice around Ground 8 arrears. If you expect to go to court after service, moving into the Stage 2 Court & Possession Pack now keeps the notice, arrears schedule, N5, N119, and witness statement aligned from the start.',
      benefits: [
        'Keeps the notice and court forms consistent from the same answers',
        'Adds the N5, N119, witness statement, and court bundle support',
        'Moves this same case into Stage 2 without re-entering the notice basics',
      ],
    };
  }

  if (hasMultipleGrounds || hasSpecialistGround || hasArrearsGround) {
    return {
      title: 'Consider upgrading if this is likely to reach court',
      reason:
        'This notice relies on multiple or more involved possession grounds. The Stage 2 Court & Possession Pack is a better fit when you want the notice, court forms, and supporting documents prepared together.',
      benefits: [
        'Adds the combined Stage 1 plus Stage 2 court claim file',
        'Helps keep evidence and particulars aligned with the notice',
        'Lets you continue from the first court-only step that still needs attention',
      ],
    };
  }

  return null;
}

// Section definition type
interface WizardSection {
  id: string;
  label: string;
  description: string;
  // Route-specific visibility (England only - Wales filters these out)
  routes?: EvictionRoute[];
  // Jurisdiction-specific visibility (for jurisdiction-only sections)
  jurisdiction?: 'england' | 'wales' | 'scotland';
  // Which jurisdictions this section applies to (for multi-jurisdiction sections)
  jurisdictions?: ('england' | 'wales' | 'scotland')[];
  // Validation function to check if section is complete
  isComplete: (facts: WizardFacts, jurisdiction?: 'england' | 'wales' | 'scotland') => boolean;
  // Check if section has blockers
  hasBlockers?: (facts: WizardFacts, jurisdiction?: 'england' | 'wales' | 'scotland') => string[];
  // Check if section has warnings
  hasWarnings?: (facts: WizardFacts, jurisdiction?: 'england' | 'wales' | 'scotland') => string[];
}

const ENGLAND_SECTION_LABELS: Record<string, string> = {
  parties: 'Landlord and tenant',
  property: 'Rental property',
  tenancy: 'Tenancy and rent',
  section8_compliance: 'Pre-notice checks',
  notice: 'Grounds and service',
  ground_details: 'Ground evidence',
  section8_arrears: 'Rent arrears',
  review: 'Review and download',
};

function relabelEnglandSection(section: WizardSection): WizardSection {
  const label = ENGLAND_SECTION_LABELS[section.id];
  return label ? { ...section, label } : section;
}

function normalizeNoticeOnlyFacts(
  facts: WizardFacts,
  jurisdiction: 'england' | 'wales' | 'scotland'
): WizardFacts {
  const normalizedFacts: WizardFacts = {
    ...facts,
    __meta: {
      ...(facts.__meta || {}),
      product: 'notice_only',
      original_product: facts.__meta?.original_product ?? facts.__meta?.product ?? 'notice_only',
      jurisdiction,
    },
  };

  if (jurisdiction === 'england') {
    normalizedFacts.eviction_route = 'section_8';
    normalizedFacts.selected_notice_route = 'section_8';
  }

  return normalizedFacts;
}

// Valid routes by jurisdiction
const ENGLAND_ROUTES = ['section_8'] as const;
const WALES_ROUTES = ['section_173', 'fault_based'] as const;
const SCOTLAND_ROUTES = ['notice_to_leave'] as const;

function getNoticeOnlyShellTitle(jurisdiction: 'england' | 'wales' | 'scotland'): string {
  if (jurisdiction === 'scotland') return 'Scotland Notice to Leave';
  if (jurisdiction === 'wales') return 'Wales Eviction Notice';
  return 'Stage 1: Section 8 Notice & Service Pack';
}

function hasCompleteCollectibleN215Facts(facts: WizardFacts): boolean {
  const serviceMethod = String(facts.notice_service_method || '').trim();
  const serviceLocation = String(facts.notice_service_location || 'usual_residence').trim();

  if (serviceMethod === 'email' && !String(facts.notice_service_recipient_email || facts.tenant_email || '').trim()) {
    return false;
  }

  if (serviceLocation === 'other' && !String(facts.notice_service_location_other || '').trim()) {
    return false;
  }

  return true;
}

function requiresPriorGroundNoticeConfirmation(facts: WizardFacts): boolean {
  const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
  return selectedGrounds.some((ground) => {
    const normalized = normalizeEnglandGroundCode(ground);
    return normalized ? getEnglandGroundDefinition(normalized)?.requiresPriorNotice === true : false;
  });
}

function hasRequiredPriorGroundNoticeConfirmation(facts: WizardFacts): boolean {
  return !requiresPriorGroundNoticeConfirmation(facts) || facts.ground_prerequisite_notice_served !== undefined;
}

function needsPlannedEnglandSection8ServiceReview(
  facts: WizardFacts,
  jurisdiction: 'england' | 'wales' | 'scotland'
): boolean {
  return jurisdiction === 'england' && facts.eviction_route === 'section_8';
}

function getNoticeOnlyReviewType(
  jurisdiction: 'england' | 'wales' | 'scotland',
  facts: WizardFacts
): string {
  if (jurisdiction === 'scotland') {
    return 'Notice to Leave (Scotland)';
  }

  if (jurisdiction === 'wales') {
    if (facts.eviction_route === 'section_173') {
      return 'Section 173 (No-fault)';
    }
    if (facts.eviction_route === 'fault_based') {
      return 'Fault-based (breach grounds)';
    }
    return 'Wales notice';
  }

  return 'Section 8 notice pack (Form 3A)';
}

/**
 * Normalize legacy Wales route values to canonical keys.
 * Handles backward compatibility for sessions saved with 'wales_' prefix.
 * Only applies to Wales routes - England routes pass through unchanged.
 */
const normalizeWalesRoute = (route: string | undefined): string | undefined => {
  if (!route) return route;
  if (route === 'wales_section_173') return 'section_173';
  if (route === 'wales_fault_based') return 'fault_based';
  return route;
};

// Define all sections with their visibility rules
const SECTIONS: WizardSection[] = [
  {
    id: 'case_basics',
    label: "What's going on?",
    description: 'Pick the main reason you need possession. You can confirm the legal grounds next.',
    isComplete: (facts, jurisdiction) => {
      const route = facts.eviction_route as string;
      if (!route) return false;
      // England routes
      if (jurisdiction === 'england') {
        return ENGLAND_ROUTES.includes(route as typeof ENGLAND_ROUTES[number]);
      }
      // Wales routes
      if (jurisdiction === 'wales') {
        return WALES_ROUTES.includes(route as typeof WALES_ROUTES[number]);
      }
      // Scotland routes - note: Scotland uses separate SCOTLAND_SECTIONS, but this fallback
      // handles edge cases where case_basics from SECTIONS array could be hit for Scotland
      if (jurisdiction === 'scotland') {
        return SCOTLAND_ROUTES.includes(route as typeof SCOTLAND_ROUTES[number]);
      }
      // Fallback: accept any valid route from any jurisdiction
      return [...ENGLAND_ROUTES, ...WALES_ROUTES, ...SCOTLAND_ROUTES].includes(route as any);
    },
  },
  {
    id: 'parties',
    label: 'Who and where?',
    description: 'Landlord, tenant, and notice service details',
    isComplete: (facts) =>
      Boolean(facts.landlord_full_name) &&
      Boolean(facts.landlord_address_line1) &&
      Boolean(facts.landlord_address_town) &&
      Boolean(facts.landlord_address_postcode) &&
      Boolean(facts.tenant_full_name),
  },
  {
    id: 'property',
    label: 'Property',
    description: 'The property address that appears on the notice',
    isComplete: (facts) =>
      Boolean(facts.property_address_line1) &&
      Boolean(facts.property_address_town) &&
      Boolean(facts.property_address_postcode),
  },
  {
    id: 'tenancy',
    label: 'Tenancy details',
    description: 'Tenancy dates, rent, and how rent is paid',
    isComplete: (facts) =>
      Boolean(facts.tenancy_start_date) &&
      Boolean(facts.rent_amount) &&
      Boolean(facts.rent_frequency) &&
      Boolean(facts.rent_due_day),
  },
  {
    id: 'wales_compliance',
    label: 'Quick checks',
    description: 'Wales pre-service compliance requirements',
    // Wales-only section - uses jurisdiction instead of routes to avoid route filtering
    jurisdiction: 'wales',
    isComplete: (facts, jurisdiction) => {
      if (jurisdiction !== 'wales') return true; // Not applicable to England

      const route = facts.eviction_route as string;
      const isFaultBased = route === 'fault_based';

      // Core compliance checks that apply to all Wales routes
      const coreCompliance =
        facts.rent_smart_wales_registered === true &&
        facts.written_statement_provided === true;

      // Deposit compliance (if deposit was taken)
      const depositCompliance =
        facts.deposit_taken !== true ||
        (facts.deposit_protected === true && facts.prescribed_info_served === true);

      // Safeguard checks (must be 'No' to proceed)
      const safeguardCompliance =
        facts.retaliatory_eviction_complaint === false &&
        facts.local_authority_investigation === false;

      // Declaration required
      const declarationComplete = facts.user_declaration === true;

      // For fault-based: check evidence_exists OR derive from actual data
      // This allows completion even before visiting Notice Details tab
      let evidenceCompliance = true;
      if (isFaultBased) {
        // Accept explicit evidence_exists = true
        if (facts.evidence_exists === true) {
          evidenceCompliance = true;
        } else {
          // Auto-derive from actual data: arrears schedule or breach description
          const selectedGrounds = (facts.wales_fault_grounds as string[]) || [];
          const hasArrearsGround = selectedGrounds.includes('rent_arrears_serious') ||
                                   selectedGrounds.includes('rent_arrears_other');
          const arrearsItems = facts.arrears_items || facts.issues?.rent_arrears?.arrears_items || [];
          const hasArrearsEvidence = !hasArrearsGround || (Array.isArray(arrearsItems) && arrearsItems.length > 0);
          const hasBreachDescription = Boolean(facts.breach_description);

          // Evidence is sufficient if arrears grounds have schedule AND we have breach description
          evidenceCompliance = hasArrearsEvidence && hasBreachDescription;
        }
      }

      return (
        coreCompliance &&
        depositCompliance &&
        safeguardCompliance &&
        declarationComplete &&
        evidenceCompliance
      );
    },
    hasBlockers: (facts, jurisdiction) => {
      if (jurisdiction !== 'wales') return [];

      // Get all blocking violations from the schema
      const allViolations = getWalesBlockingViolations(facts);

      // Always filter out categories handled by Notice Details tab (WalesNoticeSection)
      // This applies to BOTH section_173 and fault_based routes
      // - fault_based_grounds: Ground selection and arrears validation
      // - breach_evidence: evidence_exists, arrears_amount, arrears_weeks_unpaid (auto-derived)
      const categoriesHandledByNoticeDetails = ['fault_based_grounds', 'breach_evidence'];
      const relevantViolations = allViolations.filter(
        (v) => !categoriesHandledByNoticeDetails.includes(v.field.category)
      );

      return relevantViolations.map((v) => v.message);
    },
  },
  {
    id: 'section21_compliance',
    label: 'Quick checks',
    description: 'Compliance requirements for Section 21',
    // Retained only for historical saved-case compatibility. No current public route can reach it.
    routes: [] as EvictionRoute[],
    isComplete: (facts) => {
      const hasDeposit = facts.deposit_taken === true;
      if (hasDeposit) {
        if (!facts.deposit_protected) return false;
        if (!facts.prescribed_info_served) return false;
      }
      if (!facts.epc_served) return false;
      if (!facts.how_to_rent_served) return false;
      if (facts.has_gas_appliances === true && !facts.gas_safety_cert_served) return false;
      return true;
    },
    hasBlockers: (facts) => {
      const blockers: string[] = [];
      if (facts.deposit_taken === true) {
        if (facts.deposit_protected === false) {
          blockers.push('Deposit not protected - Section 21 cannot be used');
        }
        if (facts.prescribed_info_served === false) {
          blockers.push('Prescribed information not served - Section 21 cannot be used');
        }
      }
      if (facts.epc_served === false) {
        blockers.push('EPC not provided - Section 21 cannot be used');
      }
      if (facts.how_to_rent_served === false) {
        blockers.push("'How to Rent' guide not provided - Section 21 cannot be used");
      }
      if (facts.has_gas_appliances === true && facts.gas_safety_cert_served === false) {
        blockers.push('Gas Safety Certificate not provided - Section 21 cannot be used');
      }
      if (facts.licensing_required !== 'not_required' && facts.has_valid_licence === false) {
        blockers.push('Property requires licence but is unlicensed - Section 21 cannot be used');
      }
      return blockers;
    },
  },
  {
    id: 'notice',
    label: 'Your notice',
    description: 'Grounds, dates, and service details for the live notice',
    isComplete: (facts) => {
      const route = facts.eviction_route as string;

      // Wales: Section 173 (no-fault) - requires service method and date
      if (route === 'section_173') {
        const hasServiceMethod = Boolean(facts.notice_service_method);
        const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
        return hasServiceMethod && hasServiceDate;
      }

      // Wales: Fault-based - requires grounds, breach description, service method, and date
      if (route === 'fault_based') {
        const walesGrounds = (facts.wales_fault_grounds as string[]) || [];
        const hasGrounds = walesGrounds.length > 0;
        const hasBreachDescription = Boolean(facts.breach_description);
        const hasServiceMethod = Boolean(facts.notice_service_method);
        const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
        return hasGrounds && hasBreachDescription && hasServiceMethod && hasServiceDate;
      }

      // England: Section 21 - just need to confirm service method
      if (route === 'section_21') {
        return Boolean(facts.notice_service_method) && hasCompleteCollectibleN215Facts(facts);
      }

      // England: Section 8 - need grounds selected + service method
      if (route === 'section_8') {
        const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
        return selectedGrounds.length > 0 && hasRequiredPriorGroundNoticeConfirmation(facts);
      }

      return false;
    },
    hasBlockers: (facts, jurisdiction) => {
      if (jurisdiction !== 'england' || facts.eviction_route !== 'section_8') {
        return [];
      }

      const blocker = getPlannedNoticeExpiryBlocker(facts);
      return blocker ? [blocker] : [];
    },
  },
  {
    id: 'section8_compliance',
    label: 'Quick checks',
    description: 'Deposit, landlord duties, and wider tenancy compliance',
    routes: ['section_8'] as EvictionRoute[],
    isComplete: (facts) => {
      const depositTaken = facts.deposit_taken === true;
      const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
      const hasArrearsGround = hasSelectedArrearsGrounds(selectedGrounds);
      const depositQuestionsComplete =
        facts.deposit_taken !== undefined &&
        (!depositTaken ||
          (facts.deposit_protected !== undefined &&
            facts.deposit_protected_within_30_days !== undefined &&
            facts.prescribed_info_served !== undefined &&
            facts.deposit_returned !== undefined));

      const epcProvided = facts.epc_served ?? facts.epc_provided;
      const howToRentProvided = facts.how_to_rent_served ?? facts.how_to_rent_provided;
      const hasGasAppliances = facts.has_gas_appliances;
      const gasSafetyProvided = facts.gas_safety_cert_served ?? facts.gas_safety_cert_provided;

      const propertyComplianceQuestionsComplete =
        epcProvided !== undefined &&
        howToRentProvided !== undefined &&
        hasGasAppliances !== undefined &&
        (hasGasAppliances !== true || gasSafetyProvided !== undefined);

      return (
        depositQuestionsComplete &&
        propertyComplianceQuestionsComplete &&
        facts.section_16e_duties_checked !== undefined &&
        facts.breathing_space_checked !== undefined &&
        (facts.breathing_space_checked !== true || facts.tenant_in_breathing_space !== undefined) &&
        hasCompleteDefenceRiskAnswers(facts as Record<string, any>, {
          requireArrearsContext: hasArrearsGround,
        })
      );
    },
    hasBlockers: (facts) => {
      const blockers: string[] = [];
      const depositTaken = facts.deposit_taken === true;
      const depositResolved = facts.deposit_returned === true;

      if (facts.section_16e_duties_checked === false) {
        blockers.push('You must confirm the section 16E landlord duties have been checked before relying on this Form 3A route.');
      }

      if (facts.breathing_space_checked === false) {
        blockers.push('You must check whether the tenant is in a Debt Respite Scheme breathing space before relying on this notice route.');
      }

      if (facts.tenant_in_breathing_space === true) {
        blockers.push('The tenant is marked as being in an active breathing space, so the notice route should not proceed yet.');
      }

      if (depositTaken && !depositResolved && facts.deposit_protected === false) {
        blockers.push('Deposit protection still needs to be cured or the deposit returned before the possession notice is relied on.');
      }

      if (depositTaken && !depositResolved && facts.deposit_protected_within_30_days === false) {
        blockers.push('Late deposit protection still needs to be resolved or the deposit returned before relying on these grounds.');
      }

      if (depositTaken && !depositResolved && facts.prescribed_info_served === false) {
        blockers.push('Prescribed information still needs to be cured or the deposit returned before relying on these grounds.');
      }

      return blockers;
    },
    hasWarnings: (facts) => {
      const warnings: string[] = [];
      const epcProvided = facts.epc_served ?? facts.epc_provided;
      const howToRentProvided = facts.how_to_rent_served ?? facts.how_to_rent_provided;
      const hasGasAppliances = facts.has_gas_appliances;
      const gasSafetyProvided = facts.gas_safety_cert_served ?? facts.gas_safety_cert_provided;

      if (epcProvided === false) {
        warnings.push('EPC is currently marked as not provided. That does not automatically block a Form 3A route, but it weakens the wider compliance story if challenged.');
      }

      if (howToRentProvided === false) {
        warnings.push("The file currently records that the How to Rent guide was not given. That should be treated as a compliance risk if the tenant raises it.");
      }

      if (hasGasAppliances === true && gasSafetyProvided === false) {
        warnings.push('The property has gas appliances but the gas safety certificate is currently marked as not provided. That should be corrected or explained before the case reaches court.');
      }

      return warnings;
    },
  },
  {
    id: 'ground_details',
    label: 'Ground details',
    description: 'Facts and evidence for any selected specialist grounds',
    routes: ['section_8'] as EvictionRoute[],
    isComplete: (facts) => {
      const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
      const hasSpecialistGrounds = hasSelectedGroundDetailPanels(selectedGrounds);
      if (!hasSpecialistGrounds) return true;

      const panels = getSelectedGroundDetailPanels(selectedGrounds);
      const hasArrearsGround = hasSelectedArrearsGrounds(selectedGrounds);

      const specialistFactsComplete = panels.every((panel) =>
        panel.fields.some((field) => Boolean(String((facts as Record<string, any>)[field.field] || '').trim()))
      );

      if (!specialistFactsComplete) {
        return false;
      }

      return hasArrearsGround ? true : Boolean(String(facts.section8_details || '').trim());
    },
  },
  {
    id: 'section8_arrears',
    label: 'About the arrears',
    description: 'Rent arrears schedule and supporting particulars',
    // Only for England Section 8 - Wales arrears is handled inline in WalesNoticeSection
    routes: ['section_8'] as EvictionRoute[],
    isComplete: (facts) => {
      const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
      const hasArrearsGround = hasSelectedArrearsGrounds(selectedGrounds);

      if (!hasArrearsGround) return true;

      const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
      const hasArrearsItems = Array.isArray(arrearsItems) && arrearsItems.length > 0;
      const hasParticulars = Boolean(facts.section8_details);

      return hasArrearsItems && hasParticulars;
    },
    hasBlockers: (facts) => {
      const blockers: string[] = [];
      const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
      const hasGround8 = selectedGrounds.some((g) => normalizeEnglandGroundCode(g) === '8');

      if (hasGround8) {
        const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
        const rentAmount = facts.rent_amount || 0;
        const rentFrequency = facts.rent_frequency || 'monthly';

        if (!Array.isArray(arrearsItems) || arrearsItems.length === 0) {
          blockers.push('Ground 8 requires a detailed arrears schedule');
        } else {
          const validation = validateGround8Eligibility({
            arrears_items: arrearsItems,
            rent_amount: rentAmount,
            rent_frequency: rentFrequency,
            jurisdiction: 'england',
          });

          if (!validation.is_eligible) {
            blockers.push(
              `Ground 8 threshold not met: ${validation.arrears_in_months?.toFixed(2) || 0} months arrears (minimum ${validation.threshold_label || '3 months'} required)`
            );
          }
        }
      }
      return blockers;
    },
  },
  {
    id: 'review',
    label: 'Review your pack',
    description: 'Open the completed documents and check pack readiness',
    isComplete: () => false, // Always navigable
  },
];

// Scotland-specific sections for notice_only
// ALL GROUNDS IN SCOTLAND ARE DISCRETIONARY - no mandatory/discretionary split
const SCOTLAND_SECTIONS: WizardSection[] = [
  {
    id: 'scotland_basics',
    label: 'Case Basics',
    description: 'Private Residential Tenancy (Scotland)',
    jurisdiction: 'scotland',
    isComplete: () => true, // Auto-complete as Scotland is pre-selected
  },
  {
    id: 'parties',
    label: 'Parties',
    description: 'Landlord and tenant details',
    jurisdiction: 'scotland',
    isComplete: (facts) =>
      Boolean(facts.landlord_full_name) &&
      Boolean(facts.landlord_address_line1) &&
      Boolean(facts.landlord_address_town) &&
      Boolean(facts.landlord_address_postcode) &&
      Boolean(facts.tenant_full_name),
  },
  {
    id: 'property',
    label: 'Property',
    description: 'Property address',
    jurisdiction: 'scotland',
    isComplete: (facts) =>
      Boolean(facts.property_address_line1) &&
      Boolean(facts.property_address_town) &&
      Boolean(facts.property_address_postcode),
  },
  {
    id: 'tenancy',
    label: 'Tenancy',
    description: 'Tenancy details and rent',
    jurisdiction: 'scotland',
    isComplete: (facts) =>
      Boolean(facts.tenancy_start_date) &&
      Boolean(facts.rent_amount) &&
      Boolean(facts.rent_frequency),
    hasWarnings: (facts) => {
      const warnings: string[] = [];
      // Check 6-month rule
      if (facts.tenancy_start_date) {
        const validation = validateSixMonthRule(facts.tenancy_start_date as string);
        if (!validation.valid && validation.message) {
          warnings.push(validation.message);
        }
      }
      return warnings;
    },
  },
  {
    id: 'scotland_compliance',
    label: 'Compliance',
    description: 'Landlord registration and compliance checks',
    jurisdiction: 'scotland',
    isComplete: (facts) => {
      // Core requirements: landlord registration must be answered
      if (facts.landlord_registered === undefined) return false;

      // Deposit compliance (if deposit was taken)
      const depositTaken = facts.deposit_taken === true;
      if (depositTaken) {
        if (facts.deposit_protected === undefined) return false;
        if (facts.deposit_protected === true && !facts.deposit_scheme_name) return false;
      }

      // Gas safety (if gas appliances)
      const hasGas = facts.has_gas_appliances === true;
      if (hasGas && facts.gas_safety_cert_served === undefined) return false;

      // EPC and EICR
      if (facts.epc_served === undefined) return false;
      if (facts.eicr_served === undefined) return false;

      // Repairing standard
      if (facts.repairing_standard_met === undefined) return false;

      // HMO (if applicable)
      if (facts.is_hmo === true && facts.hmo_licensed === undefined) return false;

      return true;
    },
    hasWarnings: (facts) => {
      const warnings: string[] = [];

      // Landlord not registered
      if (facts.landlord_registered === false) {
        warnings.push('Unregistered landlords may face penalties and tribunal may view case unfavourably.');
      }

      // Deposit not protected
      if (facts.deposit_taken === true && facts.deposit_protected === false) {
        warnings.push('Unprotected deposit may result in penalties up to 3x deposit amount.');
      }

      // Gas safety missing
      if (facts.has_gas_appliances === true && facts.gas_safety_cert_served === false) {
        warnings.push('Missing gas safety certificate is a serious compliance issue.');
      }

      // EPC missing
      if (facts.epc_served === false) {
        warnings.push('Missing EPC can result in fines.');
      }

      // EICR missing
      if (facts.eicr_served === false) {
        warnings.push('Missing EICR can result in fines up to £5,000.');
      }

      // Repairing standard not met
      if (facts.repairing_standard_met === false) {
        warnings.push('Property not meeting repairing standard may face enforcement action.');
      }

      // HMO not licensed
      if (facts.is_hmo === true && facts.hmo_licensed === false) {
        warnings.push('Operating an unlicensed HMO can result in fines.');
      }

      return warnings;
    },
  },
  {
    id: 'scotland_grounds',
    label: 'Grounds',
    description: 'Select eviction ground (all discretionary)',
    jurisdiction: 'scotland',
    isComplete: (facts) => Boolean(facts.scotland_eviction_ground),
    hasWarnings: () => [
      'All grounds in Scotland are discretionary. The First-tier Tribunal may refuse eviction even if grounds are proven.',
    ],
  },
  {
    id: 'scotland_notice',
    label: 'Notice',
    description: 'Notice to Leave details',
    jurisdiction: 'scotland',
    isComplete: (facts) => {
      // Scotland notice_only is GENERATE ONLY - no notice_already_served question
      // Only require notice_service_method for generation
      if (!Boolean(facts.notice_service_method)) return false;

      // For Ground 18 (rent arrears), require arrears schedule
      const SCOTLAND_RENT_ARREARS_GROUND = 18;
      if (facts.scotland_eviction_ground === SCOTLAND_RENT_ARREARS_GROUND) {
        const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
        if (!Array.isArray(arrearsItems) || arrearsItems.length === 0) {
          return false;
        }
      }

      return true;
    },
    hasBlockers: (facts) => {
      const blockers: string[] = [];
      // 6-month rule blocker
      if (facts.tenancy_start_date) {
        const validation = validateSixMonthRule(facts.tenancy_start_date as string);
        if (!validation.valid && validation.message) {
          blockers.push(validation.message);
        }
      }
      return blockers;
    },
    hasWarnings: (facts) => {
      const warnings: string[] = [];
      // Warn if Ground 18 is selected but arrears schedule is missing or consecutive threshold not met
      const SCOTLAND_RENT_ARREARS_GROUND = 18;
      if (facts.scotland_eviction_ground === SCOTLAND_RENT_ARREARS_GROUND) {
        const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
        if (!Array.isArray(arrearsItems) || arrearsItems.length === 0) {
          warnings.push('Ground 18 requires a rent arrears schedule. Please complete the arrears schedule above.');
        } else {
          // Check if consecutive threshold is met (3 consecutive rent periods with arrears)
          const streakResult = calculateConsecutiveArrearsStreak(arrearsItems);
          const { maxConsecutiveStreak, periodsWithArrears } = streakResult;
          if (maxConsecutiveStreak < 3) {
            if (periodsWithArrears >= 3 && maxConsecutiveStreak < 3) {
              // User has enough periods but they're not consecutive
              warnings.push(
                `Ground 18 requires 3+ consecutive rent periods of arrears. Currently showing ${maxConsecutiveStreak} consecutive rent period(s) with arrears (${periodsWithArrears} total periods with arrears).`
              );
            } else {
              warnings.push(
                `Ground 18 requires 3+ consecutive rent periods of arrears. Currently showing ${maxConsecutiveStreak} consecutive rent period(s) with arrears.`
              );
            }
          }
        }
      }
      return warnings;
    },
  },
  {
    id: 'review',
    label: 'Review',
    description: 'Review and preview notice',
    jurisdiction: 'scotland',
    isComplete: () => false, // Always navigable for final review
  },
];

// Helper to get sections based on jurisdiction
function getSectionsForJurisdiction(jurisdiction: 'england' | 'wales' | 'scotland'): WizardSection[] {
  if (jurisdiction === 'scotland') {
    return SCOTLAND_SECTIONS;
  }
  return SECTIONS;
}

interface NoticeOnlySectionFlowProps {
  caseId: string;
  jurisdiction: 'england' | 'wales' | 'scotland';
  initialFacts?: WizardFacts;
  initialStep?: string | null;
  initialFocusField?: string | null;
}

export const NoticeOnlySectionFlow: React.FC<NoticeOnlySectionFlowProps> = ({
  caseId,
  jurisdiction,
  initialFacts,
  initialStep,
  initialFocusField,
}) => {
  const router = useRouter();

  // State
  const [facts, setFacts] = useState<WizardFacts>(
    normalizeNoticeOnlyFacts(
      initialFacts || { __meta: { product: 'notice_only', original_product: 'notice_only', jurisdiction } },
      jurisdiction
    )
  );
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  // Track the current question ID for Ask Heaven contextual help
  const [currentQuestionId, setCurrentQuestionId] = useState<string | undefined>(undefined);

  // Debounce ref for save operations to prevent excessive API calls
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingFactsRef = useRef<WizardFacts | null>(null);
  const saveResetTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load existing facts on mount
  useEffect(() => {
    const loadFacts = async () => {
      try {
        setLoading(true);
        const loadedFacts = await getCaseFacts(caseId);
        if (loadedFacts && Object.keys(loadedFacts).length > 0) {
          // FIX FOR ISSUE C: Apply legacy migration for Wales notice_only cases
          // This handles old cases with different fact keys and normalizes data structures
          let migratedFacts = migrateWalesLegacyFacts(
            loadedFacts,
            jurisdiction,
            'notice_only'
          );

          // Scotland notice_only backward compatibility migration:
          // Scotland notice_only is now GENERATE ONLY - we no longer ask "Have you already served?"
          // Old cases may have notice_already_served=true saved. We need to unset it so the
          // generate-only flow works correctly. The value is no longer used for Scotland notice_only.
          if (jurisdiction === 'scotland') {
            const scotlandFacts = { ...(migratedFacts as Record<string, any>) };
            delete scotlandFacts.notice_already_served;
            delete scotlandFacts.notice_served_date;
            // Remove already-served related fields - they no longer apply to Scotland notice_only
            migratedFacts = scotlandFacts as typeof migratedFacts;
          }

          setFacts((prev) =>
            normalizeNoticeOnlyFacts(
              {
                ...prev,
                ...migratedFacts,
                __meta: {
                  ...prev.__meta,
                  ...(migratedFacts as Record<string, any>).__meta,
                  product: 'notice_only',
                  jurisdiction,
                },
              },
              jurisdiction
            )
          );
        }
      } catch (err) {
        console.error('Failed to load facts:', err);
      } finally {
        setLoading(false);
      }
    };

    void loadFacts();
  }, [caseId, jurisdiction]);

  // Get visible sections based on jurisdiction and eviction route
  const visibleSections = useMemo(() => {
    const isWales = jurisdiction === 'wales';
    const isScotland = jurisdiction === 'scotland';

    // Scotland uses different sections entirely - no route-based filtering needed
    if (isScotland) {
      return getSectionsForJurisdiction('scotland');
    }

    // Normalize route for Wales to handle legacy prefixed values (wales_section_173 -> section_173)
    const rawRoute = facts.eviction_route as string | undefined;
    const route = isWales ? normalizeWalesRoute(rawRoute) : rawRoute;
    const selectedGrounds = getSelectedGrounds(facts as Record<string, any>);
    const hasSpecialistGrounds = hasSelectedGroundDetailPanels(selectedGrounds);
    const hasArrearsGround = hasSelectedArrearsGrounds(selectedGrounds);

    // Determine if route is valid for this jurisdiction
    const hasValidRoute = isWales
      ? route && WALES_ROUTES.includes(route as typeof WALES_ROUTES[number])
      : route && ENGLAND_ROUTES.includes(route as typeof ENGLAND_ROUTES[number]);

    const filteredSections = SECTIONS.filter((section) => {
      if (!isWales && section.id === 'ground_details') {
        return Boolean(route === 'section_8' && hasSpecialistGrounds);
      }

      if (!isWales && section.id === 'section8_arrears') {
        return Boolean(route === 'section_8' && hasArrearsGround);
      }

      // Route-specific sections (S21 compliance, S8 arrears) only apply to England
      if (section.routes) {
        // Wales doesn't use these England-specific sections
        if (isWales) return false;
        // England: only show if route matches
        if (!route) return false;
        return section.routes.includes(route as EvictionRoute);
      }

      // Jurisdiction-specific sections (e.g., Wales compliance)
      if (section.jurisdiction) {
        // Only show if jurisdiction matches
        if (section.jurisdiction !== jurisdiction) return false;
        // Also require valid route to be selected before showing
        if (!hasValidRoute) return false;
        return true;
      }

      if (!isWales && section.id === 'case_basics') {
        return false;
      }

      // Non-route-specific sections: Wales keeps case_basics until a route is selected.
      if (!hasValidRoute) return isWales && section.id === 'case_basics';
      return true;
    });

    // Override labels for Wales jurisdiction
    if (isWales) {
      return filteredSections.map((section) => {
        if (section.id === 'case_basics') {
          return {
            ...section,
            label: 'Case Basics',
            description: 'Jurisdiction and notice route',
          };
        }
        if (section.id === 'tenancy') {
          return {
            ...section,
            label: 'Occupation Contract',
            description: 'Contract details and rent',
          };
        }
        if (section.id === 'notice') {
          return {
            ...section,
            label: 'Notice Details',
            description: route === 'section_173'
              ? 'Section 173 notice service'
              : 'Fault-based notice and grounds',
          };
        }
        return section;
      });
    }

    const englandOrder = [
      'parties',
      'property',
      'tenancy',
      'section8_compliance',
      'notice',
      'ground_details',
      'section8_arrears',
      'review',
    ];

    return filteredSections
      .sort((left, right) => englandOrder.indexOf(left.id) - englandOrder.indexOf(right.id))
      .map(relabelEnglandSection);
  }, [
    jurisdiction,
    facts.eviction_route,
    facts.section8_grounds,
    facts.section8_grounds_selection,
    facts.selected_grounds,
    facts.ground_codes,
    facts.eviction_grounds,
    facts.issues?.section8_grounds?.selected_grounds,
  ]);

  const currentSection = visibleSections[currentSectionIndex];
  useWizardStepViewTracking({
    product: 'notice_only',
    jurisdiction,
    stepId: currentSection?.id,
    stepIndex: currentSectionIndex,
    totalSteps: visibleSections.length,
    caseId,
    enabled: !loading && visibleSections.length > 0,
  });

  useEffect(() => {
    if (currentSectionIndex >= visibleSections.length) {
      setCurrentSectionIndex(Math.max(visibleSections.length - 1, 0));
    }
  }, [currentSectionIndex, visibleSections.length]);

  useEffect(() => {
    if (!initialStep) return;
    const index = visibleSections.findIndex((section) => section.id === initialStep);
    if (index >= 0) {
      setCurrentSectionIndex(index);
    }
  }, [initialStep, visibleSections]);

  useEffect(() => {
    if (!initialFocusField || loading) return;
    const timer = window.setTimeout(() => {
      const escapedField = CSS.escape(initialFocusField);
      const target = document.querySelector<HTMLElement>(
        `[data-field-id="${escapedField}"], #${escapedField}, [name="${escapedField}"]`
      );
      const collapsedGroup = target?.closest('details');
      if (collapsedGroup instanceof HTMLDetailsElement) collapsedGroup.open = true;
      const scrollTarget = target || document.querySelector<HTMLElement>('[data-current-wizard-section]');
      scrollTarget?.scrollIntoView({ behavior: 'smooth', block: target ? 'center' : 'start' });
      const focusTarget = target?.matches('input, select, textarea, button')
        ? target
        : target?.querySelector<HTMLElement>('input, select, textarea, button');
      focusTarget?.focus?.({ preventScroll: true });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [currentSectionIndex, initialFocusField, loading]);

  // Save facts to backend
  const saveFactsToServer = useCallback(
    async (updatedFacts: WizardFacts) => {
      try {
        setSaving(true);
        setSaveState('saving');
        setError(null);

        await saveCaseFacts(caseId, updatedFacts, {
          jurisdiction,
          caseType: 'eviction',
          product: 'notice_only',
        });
        setSaveState('saved');
        if (saveResetTimeoutRef.current) clearTimeout(saveResetTimeoutRef.current);
        saveResetTimeoutRef.current = setTimeout(() => setSaveState('idle'), 1600);
      } catch (err) {
        console.error('Failed to save facts:', err);
        setError('Failed to save. Please try again.');
        setSaveState('idle');
      } finally {
        setSaving(false);
      }
    },
    [caseId, jurisdiction]
  );

  // P0-2 FIX: Retry save handler - allows users to retry failed saves
  const handleRetrySave = useCallback(() => {
    // Retry with current facts state
    saveFactsToServer(facts);
  }, [facts, saveFactsToServer]);

  // Update facts and save with debouncing to prevent excessive API calls
  const handleUpdate = useCallback(
    (updates: Record<string, any>) => {
      const updatedFacts = { ...facts, ...updates };
      setFacts(updatedFacts);

      // Store the latest facts to save
      pendingFactsRef.current = updatedFacts;

      // Clear any existing debounce timeout
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      setSaveState('saving');

      // Debounce the save by 500ms
      saveTimeoutRef.current = setTimeout(() => {
        if (pendingFactsRef.current) {
          saveFactsToServer(pendingFactsRef.current);
          pendingFactsRef.current = null;
        }
      }, 500);
    },
    [facts, saveFactsToServer]
  );

  const handleImmediateUpdate = useCallback(
    async (updates: Record<string, any>) => {
      const updatedFacts = { ...facts, ...updates };
      setFacts(updatedFacts);
      pendingFactsRef.current = updatedFacts;
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      await saveFactsToServer(updatedFacts);
      pendingFactsRef.current = null;
    },
    [facts, saveFactsToServer]
  );

  // Cleanup debounce timeout on unmount and flush pending saves
  // FIX: Previously only cleared timeout without flushing, causing data loss
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        // Flush any pending changes before unmount to prevent data loss
        if (pendingFactsRef.current) {
          saveFactsToServer(pendingFactsRef.current);
        }
      }
      if (saveResetTimeoutRef.current) {
        clearTimeout(saveResetTimeoutRef.current);
      }
    };
  }, [saveFactsToServer]);

  // Flush pending saves when the page is hidden or unloaded (reduces debounce loss window)
  useEffect(() => {
    const flushPendingSave = () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      if (pendingFactsRef.current) {
        void saveFactsToServer(pendingFactsRef.current);
        pendingFactsRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSave();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', flushPendingSave);
    window.addEventListener('beforeunload', flushPendingSave);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', flushPendingSave);
      window.removeEventListener('beforeunload', flushPendingSave);
    };
  }, [saveFactsToServer]);

  // Navigate to next section with step completion tracking
  const handleNext = useCallback(() => {
    if (currentSectionIndex < visibleSections.length - 1) {
      // Track step completion if the current section is complete
      const current = visibleSections[currentSectionIndex];
      if (current && current.isComplete(facts, jurisdiction)) {
        const normalizedStep = normalizeWizardStep(current.id);
        // Only fire if not already tracked for this step
        const shouldTrack = markStepCompleted(current.id, {
          caseId,
          product: 'notice_only',
          jurisdiction,
          stepGroup: normalizedStep.stepGroup,
        });
        if (shouldTrack) {
          const attribution = getWizardAttribution();
          trackWizardStepCompleteWithAttribution({
            product: 'notice_only',
            jurisdiction: jurisdiction,
            step: current.id,
            stepIndex: currentSectionIndex,
            totalSteps: visibleSections.length,
            caseId,
            src: attribution.src,
            topic: attribution.topic,
            utm_source: attribution.utm_source,
            utm_medium: attribution.utm_medium,
            utm_campaign: attribution.utm_campaign,
            landing_url: attribution.landing_url,
            first_seen_at: attribution.first_seen_at,
          });
        }
      }

      setCurrentSectionIndex(currentSectionIndex + 1);
    }
  }, [caseId, currentSectionIndex, visibleSections, facts, jurisdiction]);

  // Navigate to previous section
  const handleBack = useCallback(() => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
    }
  }, [currentSectionIndex]);

  // Jump to specific section
  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      const index = visibleSections.findIndex((s) => s.id === sectionId);
      if (index >= 0) {
        setCurrentSectionIndex(index);
      }
    },
    [visibleSections]
  );

  // Continue to review page for analysis before payment
  const handleGenerateNotice = useCallback(async () => {
    try {
      if (
        needsPlannedEnglandSection8ServiceReview(facts, jurisdiction) &&
        !isPlannedNoticeServiceReady(facts)
      ) {
        setError('Complete the final notice service details before continuing.');
        return;
      }

      setGenerating(true);
      setError(null);

      // Flush any pending debounced saves BEFORE navigating to review
      // This ensures all user edits are persisted to the database
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }

      // If there are pending facts to save, save them now and wait for completion
      const serviceDefaults = needsPlannedEnglandSection8ServiceReview(facts, jurisdiction)
        ? buildPlannedNoticeServiceDefaults(pendingFactsRef.current || facts)
        : {};
      const factsToSave = pendingFactsRef.current
        ? { ...pendingFactsRef.current, ...serviceDefaults }
        : Object.keys(serviceDefaults).length > 0
          ? { ...facts, ...serviceDefaults }
          : null;

      if (factsToSave) {
        try {
          await saveCaseFacts(caseId, factsToSave, {
            jurisdiction,
            caseType: 'eviction',
            product: 'notice_only',
          });
          pendingFactsRef.current = null;
          console.log('[Wizard] Pending facts flushed successfully before navigation to review');
        } catch (err) {
          console.error('[Wizard] Failed to flush pending facts before navigation:', err);
          // Continue with navigation even if save fails - user can retry from review page
        }
      }

      // Navigate to review page for compliance analysis
      router.push(`/wizard/review?case_id=${caseId}&product=notice_only`);
    } catch (err) {
      console.error('Failed to open notice review:', err);
      setError('Failed to open notice review. Please try again.');
    } finally {
      setGenerating(false);
    }
  }, [caseId, facts, jurisdiction, router]);

  const handleUpgradeToCompletePack = useCallback(() => {
    router.push(`/wizard/flow?type=eviction&product=complete_pack&case_id=${caseId}&entry=steps&upgrade_from=notice_only`);
  }, [caseId, router]);

  // Calculate progress
  const completedCount = visibleSections.filter((s) => s.isComplete(facts, jurisdiction)).length;
  const progress = Math.round((completedCount / visibleSections.length) * 100);

  // Get blockers and warnings for current section
  const currentBlockers = currentSection?.hasBlockers?.(facts, jurisdiction) || [];
  const currentWarnings = currentSection?.hasWarnings?.(facts) || [];

  // Check if all required sections are complete
  const plannedNoticeServiceReady =
    !needsPlannedEnglandSection8ServiceReview(facts, jurisdiction) || isPlannedNoticeServiceReady(facts);
  const allComplete = visibleSections
    .filter((s) => s.id !== 'review')
    .every((s) => s.isComplete(facts, jurisdiction)) && plannedNoticeServiceReady;
  const useVioletTone = isWizardUiV3Enabled || isWizardThemeV2;

  // Get overall blockers
  const getAllBlockers = useCallback(() => {
    const allBlockers: string[] = [];
    for (const section of visibleSections) {
      const sectionBlockers = section.hasBlockers?.(facts, jurisdiction) || [];
      allBlockers.push(...sectionBlockers);
    }
    return allBlockers;
  }, [visibleSections, facts, jurisdiction]);

  // Render section content
  const renderSection = () => {
    if (!currentSection) return null;

    const isWales = jurisdiction === 'wales';
    const isScotland = jurisdiction === 'scotland';

    // Type-narrowed props for England/Wales sections
    const englandWalesProps = {
      facts,
      jurisdiction: jurisdiction as 'england' | 'wales',
      onUpdate: handleUpdate,
    };

    switch (currentSection.id) {
      // Scotland-specific sections
      case 'scotland_basics':
        return (
          <div className="space-y-6">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold text-blue-800">Private Residential Tenancy (Scotland)</h4>
              <p className="text-blue-700 text-sm mt-2">
                This wizard is configured for Scottish law under the Private Housing (Tenancies) (Scotland) Act 2016.
              </p>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <h4 className="font-semibold text-amber-800">Important: All Grounds are Discretionary</h4>
              <p className="text-amber-700 text-sm mt-2">
                Unlike England, Scotland has <strong>no mandatory grounds</strong> for eviction.
                The First-tier Tribunal has discretion on all grounds and may refuse eviction
                even if you prove your case.
              </p>
            </div>
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-800">6-Month Rule</h4>
              <p className="text-gray-700 text-sm mt-2">
                A Notice to Leave cannot be served within the first 6 months of the tenancy.
                We will check this when you enter your tenancy details.
              </p>
            </div>
          </div>
        );
      case 'scotland_compliance':
        return <ScotlandComplianceSection facts={facts} onUpdate={handleUpdate} onSetCurrentQuestionId={setCurrentQuestionId} />;
      case 'scotland_grounds':
        return <ScotlandGroundsSection facts={facts} onUpdate={handleUpdate} onSetCurrentQuestionId={setCurrentQuestionId} caseId={caseId} />;
      case 'scotland_notice':
        return <ScotlandNoticeSection facts={facts} onUpdate={handleUpdate} onSetCurrentQuestionId={setCurrentQuestionId} caseId={caseId} />;

      // England/Wales sections
      case 'case_basics':
        // Use Wales-specific or England-specific case basics
        if (isWales) {
          return <WalesCaseBasicsSection {...englandWalesProps} />;
        }
        return <CaseBasicsSection {...englandWalesProps} flowProduct="notice_only" />;
      case 'parties':
        // Scotland uses the same Parties section - pass actual jurisdiction for type safety
        if (isScotland) {
          return <PartiesSection facts={facts} jurisdiction="scotland" onUpdate={handleUpdate} />;
        }
        return <PartiesSection {...englandWalesProps} />;
      case 'property':
        // Scotland uses the same Property section - pass actual jurisdiction for type safety
        if (isScotland) {
          return <PropertySection facts={facts} jurisdiction="scotland" onUpdate={handleUpdate} />;
        }
        return <PropertySection {...englandWalesProps} />;
      case 'tenancy':
        // Scotland uses TenancySection, Wales uses OccupationContractSection, England uses TenancySection
        if (isScotland) {
          return <TenancySection facts={facts} jurisdiction="scotland" onUpdate={handleUpdate} />;
        }
        return isWales
          ? <OccupationContractSection {...englandWalesProps} />
          : <TenancySection {...englandWalesProps} />;
      case 'wales_compliance':
        // Wales-only compliance section
        return <WalesComplianceSection {...englandWalesProps} onSetCurrentQuestionId={setCurrentQuestionId} />;
      case 'section21_compliance':
        return <Section21ComplianceSection {...englandWalesProps} />;
      case 'section8_compliance':
        return <Section8ComplianceSection facts={facts} onUpdate={handleUpdate} />;
      case 'ground_details':
        return (
          <GroundDetailsSection
            {...englandWalesProps}
            caseId={caseId}
            product="notice_only"
            onImmediateUpdate={handleImmediateUpdate}
          />
        );
      case 'section8_arrears':
        return <Section8ArrearsSection {...englandWalesProps} caseId={caseId} product="notice_only" onImmediateUpdate={handleImmediateUpdate} />;
      case 'notice':
        // Wales uses WalesNoticeSection, England uses NoticeSection
        return isWales
          ? <WalesNoticeSection {...englandWalesProps} mode="notice_only" />
          : <NoticeSection {...englandWalesProps} mode="notice_only" />;
      case 'review':
        return renderReviewSection();
      default:
        return <div>Unknown section: {currentSection.id}</div>;
    }
  };

  // Render review section
  const renderReviewSection = () => {
    const overallBlockers = getAllBlockers();
    const incompleteRequiredSections = visibleSections
      .filter((s) => s.id !== 'review' && !s.isComplete(facts, jurisdiction))
      .map((s) => s.label);
    if (needsPlannedEnglandSection8ServiceReview(facts, jurisdiction) && !isPlannedNoticeServiceReady(facts)) {
      incompleteRequiredSections.unshift('Final notice service details');
    }
    const upgradePrompt = getNoticeOnlyUpgradePrompt(facts, jurisdiction);

    return (
      <div className="space-y-6">
        {needsPlannedEnglandSection8ServiceReview(facts, jurisdiction) && (
          <PlannedNoticeServiceReviewPanel
            facts={facts}
            onUpdate={handleUpdate}
            title="When will you serve this Form 3A notice?"
            description="Confirm the planned service details before you continue to the locked document preview."
          />
        )}

        {/* What still needs attention */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">What still needs attention</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleSections
              .filter((s) => s.id !== 'review')
              .map((section) => {
                const complete = section.isComplete(facts, jurisdiction);
                const blockers = section.hasBlockers?.(facts, jurisdiction) || [];
                const hasBlocker = blockers.length > 0;

                return (
                  <button
                    key={section.id}
                    onClick={() => handleJumpToSection(section.id)}
                    className="flex items-center justify-between p-3 rounded-lg border text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {complete && !hasBlocker ? (
                        <RiCheckLine className={useVioletTone ? "w-5 h-5 text-violet-600" : "w-5 h-5 text-green-500"} />
                      ) : hasBlocker ? (
                        <RiErrorWarningLine className="w-5 h-5 text-red-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                      <span className="font-medium text-gray-900">{section.label}</span>
                    </div>
                    <RiArrowRightSLine className="w-4 h-4 text-gray-400" />
                  </button>
                );
              })}
          </div>
        </div>

        {/* Blockers */}
        {overallBlockers.length > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <h3 className="text-sm font-medium text-red-800 mb-2">You need to fix these before this pack is ready</h3>
            <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
              {overallBlockers.map((blocker, i) => (
                <li key={i}>{blocker}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Incomplete sections */}
        {incompleteRequiredSections.length > 0 && overallBlockers.length === 0 && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <h3 className="text-sm font-medium text-amber-800 mb-2">Finish these sections before you continue</h3>
            <p className="text-sm text-amber-700">
              Please complete: {incompleteRequiredSections.join(', ')}
            </p>
          </div>
        )}

        {/* Ready for preview */}
        {allComplete && overallBlockers.length === 0 && (
          <div className={useVioletTone ? "p-4 bg-violet-50 border border-violet-200 rounded-lg" : "p-4 bg-green-50 border border-green-200 rounded-lg"}>
            <h3 className={useVioletTone ? "text-sm font-medium text-violet-900 mb-2" : "text-sm font-medium text-green-800 mb-2"}>Your notice pack is ready</h3>
            <p className={useVioletTone ? "text-sm text-violet-700" : "text-sm text-green-700"}>
              All sections are complete. Continue to the locked document preview before payment.
            </p>
          </div>
        )}

        {/* Notice type summary */}
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h3 className="text-sm font-medium text-gray-900 mb-2">What you are preparing</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <strong>Type:</strong> {getNoticeOnlyReviewType(jurisdiction, facts)}
            </p>
            <p>
              <strong>Jurisdiction:</strong>{' '}
              {jurisdiction === 'england' ? 'England' : jurisdiction === 'wales' ? 'Wales' : 'Scotland'}
            </p>
            {jurisdiction === 'england' && (
              <p>
                <strong>Pack includes:</strong> Form 3A notice, service instructions, service and validity
                checklist, pre-service compliance declaration, Certificate of Service (Form N215), and the
                rent schedule / arrears statement where arrears are part of the case.
              </p>
            )}
            {/* England Section 8 grounds */}
            {jurisdiction === 'england' && facts.eviction_route === 'section_8' && (
              <p>
                <strong>Grounds:</strong>{' '}
                {getSelectedGrounds(facts as Record<string, any>).join(', ') || 'Not selected'}
              </p>
            )}
            {/* Wales fault-based grounds */}
            {jurisdiction === 'wales' && facts.eviction_route === 'fault_based' && (
              <p>
                <strong>Grounds:</strong>{' '}
                {((facts.wales_fault_grounds as string[]) || []).join(', ') || 'Not selected'}
              </p>
            )}
            {/* Scotland grounds */}
            {jurisdiction === 'scotland' && facts.scotland_eviction_ground && (
              <p>
                <strong>Ground:</strong> Ground {facts.scotland_eviction_ground}
              </p>
            )}
          </div>
        </div>

        {upgradePrompt ? (
          <div className="rounded-[1.4rem] border border-[#e4d7ff] bg-[linear-gradient(180deg,#fcfaff_0%,#f5eeff_100%)] px-4 py-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7b56d8]">Court-ready option</p>
            <h3 className="mt-2 text-base font-semibold tracking-tight text-[#241247]">{upgradePrompt.title}</h3>
            <p className="mt-2 text-sm leading-6 text-[#5f5877]">{upgradePrompt.reason}</p>
            <ul className="mt-3 space-y-1.5 text-sm leading-6 text-[#473d63]">
              {upgradePrompt.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <RiCheckLine className="mt-1 h-4 w-4 shrink-0 text-[#7c3aed]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleUpgradeToCompletePack}
                className="inline-flex items-center justify-center rounded-xl bg-[linear-gradient(135deg,#7c3aed,#5b21b6)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(91,33,182,0.24)] transition hover:brightness-105"
              >
                Switch to Stage 2 Court & Possession Pack
              </button>
              <p className="text-xs leading-5 text-[#6a627f]">
                We keep this case and move you into the first court-only step that still needs attention.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#7C3AED] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600">Loading wizard...</p>
        </div>
      </div>
    );
  }

  const ShellComponent: React.ComponentType<any> =
    isWizardUiV3Enabled && jurisdiction === 'england'
      ? EnglandPossessionWorkspaceShell
      : isWizardUiV3Enabled
        ? WizardShellV3
        : WizardFlowShell;

  return (
    <ShellComponent
      title={getNoticeOnlyShellTitle(jurisdiction)}
      completedCount={completedCount}
      totalCount={visibleSections.length}
      progress={progress}
      tabs={visibleSections.map((section, index) => ({
        id: section.id,
        label: section.label,
        isCurrent: index === currentSectionIndex,
        isComplete: section.isComplete(facts, jurisdiction),
        hasIssue: (section.hasBlockers?.(facts, jurisdiction) || []).length > 0,
        onClick: () => setCurrentSectionIndex(index),
      }))}
      sectionTitle={currentSection?.label ?? ''}
      sectionDescription={currentSection?.description}
      product="notice_only"
      jurisdiction={jurisdiction}
      currentStepId={currentSection?.id}
      saveState={saveState}
      banner={(
        <>
          {(facts.__meta as Record<string, unknown> | undefined)?.requires_review ||
          (facts.__meta as Record<string, unknown> | undefined)?.source_case_id ? (
            <div className="mb-6 rounded-lg border border-violet-200 bg-violet-50 p-4 text-sm leading-6 text-violet-950">
              <div className="font-semibold text-violet-800">Prefilled from your previous case</div>
              <p className="mt-1">Some answers were prefilled from your previous case. Please check them before continuing.</p>
            </div>
          ) : null}
          {error ? (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-red-700">{error}</span>
                <button
                  type="button"
                  onClick={handleRetrySave}
                  disabled={saving}
                  className="ml-4 px-3 py-1.5 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Retrying...' : 'Retry'}
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
      sidebar={(
        <div className="space-y-4">
          {jurisdiction === 'england' ? (
            <AssistedPrepCTA
              service="section8"
              variant="inline"
              caseId={caseId}
              product="notice_only"
              caseType="eviction"
              step={currentSection?.id}
              src="wizard_side_panel"
            />
          ) : null}
          <AskHeavenPanel
            caseId={caseId}
            caseType="eviction"
            jurisdiction={jurisdiction}
            product="notice_only"
            currentQuestionId={currentQuestionId}
          />
        </div>
      )}
            navigation={(
        <>
          <button
            onClick={handleBack}
            disabled={currentSectionIndex === 0}
            className={`
              px-4 py-2 text-sm font-medium rounded-xl border transition-colors
              ${currentSectionIndex === 0
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-violet-900 border-violet-200 hover:bg-violet-50'}
            `}
          >
            Back
          </button>

          <div className="flex min-w-0 items-center justify-end gap-2 sm:min-w-[220px]">
            {!isWizardUiV3Enabled && saving && <span className="text-sm text-gray-500 whitespace-nowrap">Auto-saving...</span>}

            {currentSection?.id === 'review' ? (
              <button
                onClick={handleGenerateNotice}
                disabled={!allComplete || getAllBlockers().length > 0 || generating}
                className={`
                  px-7 py-2.5 text-sm font-semibold rounded-xl transition-all min-w-[160px]
                  ${!allComplete || getAllBlockers().length > 0 || generating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-700 hover:to-fuchsia-700 shadow-[0_6px_16px_rgba(109,40,217,0.28)]'}
                `}
              >
                {generating ? 'Preparing preview...' : 'Continue to document preview'}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={currentSectionIndex === visibleSections.length - 1}
                className={`
                  px-7 py-2.5 text-sm font-semibold rounded-xl transition-all min-w-[128px]
                  ${currentSectionIndex === visibleSections.length - 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-700 hover:to-fuchsia-700 shadow-[0_6px_16px_rgba(109,40,217,0.28)]'}
                `}
              >
                Continue
              </button>
            )}
          </div>
        </>
      )}
    >
      {/* Blockers */}
      {currentBlockers.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-sm font-medium text-red-800 mb-2">Cannot Proceed - Blockers:</h3>
          <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
            {currentBlockers.map((blocker, i) => (
              <li key={i}>{blocker}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {currentWarnings.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <h3 className="text-sm font-medium text-amber-800 mb-2">Warnings:</h3>
          <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
            {currentWarnings.map((warning, i) => (
              <li key={i}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div data-current-wizard-section className="scroll-mt-28">
        {renderSection()}
      </div>
    </ShellComponent>
  );
};

export default NoticeOnlySectionFlow;


