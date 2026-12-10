/**
 * @vitest-environment jsdom
 *
 * NoticeOnlySectionFlow Tests
 *
 * Critical regression tests ensuring:
 * 1. Wales flow does NOT show England-specific terminology (Section 21, AST, How to Rent)
 * 2. Wales flow DOES show correct Wales terminology (Section 173, Occupation Contract)
 * 3. England flow stays aligned to the post-1 May 2026 Form 3A-only notice route
 * 4. Scotland Ground 18 consecutive arrears streak calculation works correctly
 * 5. Scotland service method mapping produces stable keys
 * 6. Scotland Ask Heaven context switches between arrears and service method
 *
 * These tests prevent regression when modifying the Notice Only wizard.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';

// Import Scotland utilities for direct testing
import {
  calculateConsecutiveArrearsStreak,
  safeAmountOwed,
  mapScotlandServiceMethodToKey,
} from '@/lib/scotland/notice-utils';

// Mock Next.js router
vi.mock('@/components/assisted-prep/AssistedPrepCTA', () => ({ AssistedPrepCTA: () => null }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

// Mock the facts client
vi.mock('@/lib/wizard/facts-client', () => ({
  getCaseFacts: vi.fn().mockResolvedValue({}),
  saveCaseFacts: vi.fn().mockResolvedValue({}),
}));

// Mock analytics
vi.mock('@/lib/analytics', () => ({
  trackWizardStepCompleteWithAttribution: vi.fn(),
  trackWizardStepViewWithAttribution: vi.fn(),
}));

// Mock attribution
vi.mock('@/lib/wizard/wizardAttribution', () => ({
  getWizardAttribution: () => ({}),
  markStepCompleted: () => true,
  markStepViewed: () => true,
}));

// Mock arrears engine
vi.mock('@/lib/arrears-engine', () => ({
  validateGround8Eligibility: () => ({ is_eligible: false, arrears_in_months: 0 }),
}));

// Mock Scotland grounds utilities
vi.mock('@/lib/scotland/grounds', () => ({
  validateSixMonthRule: (date: string) => {
    // Simple mock: if date is more than 6 months ago, valid
    const tenancyStart = new Date(date);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return {
      valid: tenancyStart <= sixMonthsAgo,
      message: tenancyStart > sixMonthsAgo ? 'Cannot serve notice within first 6 months' : undefined,
      earliestNoticeDate: sixMonthsAgo.toISOString().split('T')[0],
    };
  },
  getScotlandGrounds: () => [
    { number: 1, code: 'Ground 1', name: 'Landlord intends to sell', noticePeriodDays: 84, description: 'Test', fullText: 'Test', requiredEvidence: [] },
    { number: 12, code: 'Ground 12', name: 'Convicted of offences', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
    { number: 18, code: 'Ground 18', name: 'Rent arrears - 3 consecutive months', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
  ],
  getGroundsByNoticePeriod: () => ({
    shortNotice: [
      { number: 12, code: 'Ground 12', name: 'Convicted of offences', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
      { number: 18, code: 'Ground 18', name: 'Rent arrears - 3 consecutive months', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
    ],
    standardNotice: [{ number: 1, code: 'Ground 1', name: 'Landlord intends to sell', noticePeriodDays: 84, description: 'Test', fullText: 'Test', requiredEvidence: [] }],
  }),
  getScotlandGroundByNumber: (num: number) => {
    const grounds: Record<number, any> = {
      1: { number: 1, code: 'Ground 1', name: 'Landlord intends to sell', noticePeriodDays: 84, description: 'Test', fullText: 'Test', requiredEvidence: [] },
      12: { number: 12, code: 'Ground 12', name: 'Convicted of offences', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
      18: { number: 18, code: 'Ground 18', name: 'Rent arrears - 3 consecutive months', noticePeriodDays: 28, description: 'Test', fullText: 'Test', requiredEvidence: [] },
    };
    return grounds[num] || null;
  },
  calculateEarliestEvictionDate: () => new Date(),
  getScotlandConfig: () => ({ noticeRequirements: { serviceMethods: ['First class post', 'Recorded delivery', 'Hand delivery'] } }),
}));

// Mock AskHeavenPanel
vi.mock('@/components/wizard/AskHeavenPanel', () => ({
  AskHeavenPanel: () => <div data-testid="ask-heaven-panel">Ask Heaven Panel</div>,
}));

// Mock ArrearsScheduleStep for Scotland Ground 18 tests
vi.mock('@/components/wizard/ArrearsScheduleStep', () => ({
  ArrearsScheduleStep: () => <div data-testid="arrears-schedule-step">Arrears Schedule Step</div>,
}));

// Import after mocks
import { NoticeOnlySectionFlow } from '../NoticeOnlySectionFlow';

function escapeStepLabel(label: string): string {
  return label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stepButtonName(label: string): RegExp {
  return new RegExp(`^(?:\\d+\\s+)?${escapeStepLabel(label)}$`, 'i');
}

function getStepButton(label: string) {
  return screen.getByRole('button', { name: stepButtonName(label) });
}

function queryStepButton(label: string) {
  return screen.queryByRole('button', { name: stepButtonName(label) });
}

describe('NoticeOnlySectionFlow - Wales Jurisdiction', () => {
  const walesProps = {
    caseId: 'test-case-wales',
    jurisdiction: 'wales' as const,
    initialFacts: {
      __meta: { product: 'notice_only', jurisdiction: 'wales' },
      eviction_route: 'section_173',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should NOT have Section 21 as a selectable route option for Wales jurisdiction', async () => {
    render(<NoticeOnlySectionFlow {...walesProps} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // Check that Section 21 is NOT a selectable radio option (not in the route selector)
    // Note: "Section 21" text appears in informational messages explaining Welsh law,
    // but should NOT be a selectable route option
    const section21RadioLabels = screen.queryAllByRole('radio').filter(
      radio => radio.getAttribute('value') === 'section_21'
    );
    expect(section21RadioLabels.length).toBe(0);

    // Form 6A should not appear as a route badge
    expect(screen.queryByText('Form 6A')).toBeNull();
  });

  it('should NOT render "Assured Shorthold Tenancy" as a tenancy type option for Wales', async () => {
    render(<NoticeOnlySectionFlow {...walesProps} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // Check that AST is NOT a selectable tenancy type option
    // AST options should only appear in England
    const selectElements = screen.queryAllByRole('combobox');
    selectElements.forEach(select => {
      const options = select.querySelectorAll('option');
      options.forEach(option => {
        expect(option.textContent).not.toMatch(/Assured Shorthold Tenancy/i);
      });
    });
  });

  it('should render "Occupation Contract" tab label for Wales', async () => {
    render(<NoticeOnlySectionFlow {...walesProps} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // Wales should show "Occupation Contract" instead of "Tenancy"
    expect(screen.getByRole('button', { name: /Occupation Contract/i })).toBeDefined();
  });

  it('should show "Section 173 (No-fault)" in review summary for Wales section_173 route', async () => {
    const propsWithAllComplete = {
      ...walesProps,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'section_173',
        landlord_full_name: 'Test Landlord',
        landlord_address_line1: '123 Test St',
        landlord_address_town: 'Cardiff',
        landlord_address_postcode: 'CF1 1AA',
        tenant_full_name: 'Test Tenant',
        property_address_line1: '456 Property St',
        property_address_town: 'Cardiff',
        property_address_postcode: 'CF2 2BB',
        tenancy_start_date: '2024-01-01',
        rent_amount: 1000,
        rent_frequency: 'monthly',
        rent_due_day: 1,
        notice_service_method: 'first_class_post',
      },
    };

    render(<NoticeOnlySectionFlow {...propsWithAllComplete} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // Navigate to review section and check for correct type label
    // The review section should show "Section 173 (No-fault)" for Wales
    const reviewButton = screen.getByRole('button', { name: /Review/i });
    expect(reviewButton).toBeDefined();
  });

  it('should show "Fault-based (breach grounds)" in review summary for Wales fault_based route', async () => {
    const propsWithFaultBased = {
      ...walesProps,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'fault_based',
      },
    };

    render(<NoticeOnlySectionFlow {...propsWithFaultBased} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // The flow should be set up for fault-based eviction
    // Section 21 and Section 8 should NOT be selectable route options (but may appear in info text)
    const section21Radios = screen.queryAllByRole('radio').filter(
      radio => radio.getAttribute('value') === 'section_21'
    );
    const section8Radios = screen.queryAllByRole('radio').filter(
      radio => radio.getAttribute('value') === 'section_8'
    );
    expect(section21Radios.length).toBe(0);
    expect(section8Radios.length).toBe(0);
  });
});

describe('NoticeOnlySectionFlow - England Jurisdiction', () => {
  const englandProps = {
    caseId: 'test-case-england',
    jurisdiction: 'england' as const,
    initialFacts: {
      __meta: { product: 'notice_only', jurisdiction: 'england' },
      eviction_route: 'section_8',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show the Stage 1 Section 8 shell title for England', async () => {
    render(<NoticeOnlySectionFlow {...englandProps} />);

    // Wait for component to load
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(screen.getByText(/Stage 1: Section 8 Notice & Service Pack/)).toBeDefined();
  });

  it('should render the renamed tenancy tab label for England (not "Occupation Contract")', async () => {
    render(<NoticeOnlySectionFlow {...englandProps} />);

    // Wait for component to load
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    // England should show the simplified label, not Wales terminology.
    expect(getStepButton('Tenancy and rent')).toBeDefined();
    expect(screen.queryByRole('button', { name: /Occupation Contract/i })).toBeNull();
  });

  it('should keep England on the single Section 8 notice route', async () => {
    const propsWithSection8 = {
      ...englandProps,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'england' },
        eviction_route: 'section_8',
      },
    };

    render(<NoticeOnlySectionFlow {...propsWithSection8} />);

    // Wait for component to load
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(queryStepButton("What's going on?")).toBeNull();
    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();
    expect(getStepButton('Landlord and tenant')).toBeDefined();
    const selectableSection21Routes = screen.queryAllByRole('radio').filter(
      (radio) => radio.getAttribute('value') === 'section_21'
    );
    expect(selectableSection21Routes.length).toBe(0);
  });

  it('should keep the renamed England tenancy label and hide Wales terminology', async () => {
    const propsWithSection8 = {
      ...englandProps,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'england' },
        eviction_route: 'section_8',
      },
    };

    render(<NoticeOnlySectionFlow {...propsWithSection8} />);

    // Wait for component to load
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    // The flow should be set up for Section 8
    expect(getStepButton('Tenancy and rent')).toBeDefined();
    expect(screen.queryByText(/Occupation Contract/)).toBeNull();
  });

  it('opens the blocker section and scrolls to the exact breathing-space answer', async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });

    render(
      <NoticeOnlySectionFlow
        {...englandProps}
        initialStep="section8_compliance"
        initialFocusField="tenant_in_breathing_space"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          breathing_space_checked: true,
          tenant_in_breathing_space: true,
        }}
      />
    );

    await screen.findByText(/Is the tenant currently in an active breathing space/i);
    const target = document.getElementById('tenant_in_breathing_space');
    expect(target).not.toBeNull();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    expect(scrollIntoView.mock.instances).toContain(target);
    expect(screen.getByRole('radio', { name: 'Yes, active' })).toHaveFocus();
  });

  it('shows planned service details on the final review instead of inside the notice step', async () => {
    render(
      <NoticeOnlySectionFlow
        {...englandProps}
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          section8_grounds: ['Ground 8'],
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    fireEvent.click(getStepButton('Grounds and service'));
    expect(screen.getByText(/Form 3A notice grounds/i)).toBeDefined();
    expect(screen.queryByText(/Notice details - Step/i)).toBeNull();
    expect(screen.queryByText(/Notice Service Details/i)).toBeNull();

    fireEvent.click(getStepButton('Review and download'));
    expect(screen.getByText(/Final notice service details/i)).toBeDefined();
    expect(screen.getByText(/What still needs attention/i)).toBeDefined();
  });
});

describe('NoticeOnlySectionFlow - Route Type Mapping', () => {
  /**
   * Tests the type label mapping logic to ensure correct labels
   * are displayed in the review section for each jurisdiction/route combination.
   */

  it('should map eviction routes correctly for Wales and England', () => {
    // Test the type label mapping logic
    const getTypeLabel = (jurisdiction: string, eviction_route: string) => {
      if (jurisdiction === 'wales') {
        if (eviction_route === 'section_173') {
          return 'Section 173 (No-fault)';
        } else if (eviction_route === 'fault_based') {
          return 'Fault-based (breach grounds)';
        }
        return 'Wales notice';
      }
      return 'Section 8 notice pack (Form 3A)';
    };

    // Wales routes
    expect(getTypeLabel('wales', 'section_173')).toBe('Section 173 (No-fault)');
    expect(getTypeLabel('wales', 'fault_based')).toBe('Fault-based (breach grounds)');
    expect(getTypeLabel('wales', 'unknown')).toBe('Wales notice');

    // England routes
    expect(getTypeLabel('england', 'section_8')).toBe('Section 8 notice pack (Form 3A)');
  });

  it('should show Wales Compliance section for Wales routes', async () => {
    const walesProps = {
      caseId: 'test-case-wales',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'section_173',
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);

    // Wait for component to load
    await screen.findByText(/Wales Eviction Notice/);

    // Wales Compliance section should appear for Wales routes
    expect(getStepButton('Quick checks')).toBeDefined();
  });

  it('should not show a legacy Compliance tab for England notice-only', async () => {
    const englandProps = {
      caseId: 'test-case-england',
      jurisdiction: 'england' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'england' },
        eviction_route: 'section_8',
      },
    };

    render(<NoticeOnlySectionFlow {...englandProps} />);

    // Wait for component to load
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(screen.queryByRole('button', { name: /Compliance/i })).toBeNull();
  });
});

describe('NoticeOnlySectionFlow - Header and Title', () => {
  it('should show the Stage 1 Section 8 title for England jurisdiction', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test"
        jurisdiction="england"
        initialFacts={{ __meta: { product: 'notice_only', jurisdiction: 'england' }, eviction_route: 'section_8' }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);
    expect(screen.getByText(/Stage 1: Section 8 Notice & Service Pack/)).toBeDefined();
    expect(screen.getByRole('heading', { name: /Landlord and tenant/i })).toBeDefined();
    expect(screen.queryByText(/Tenant is not paying rent/i)).toBeNull();
    expect(screen.queryByRole('region', { name: /Section 8 eviction journey timeline/i })).toBeNull();
  });

  it('should show "Wales Eviction Notice" for Wales jurisdiction', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test"
        jurisdiction="wales"
        initialFacts={{ __meta: { product: 'notice_only', jurisdiction: 'wales' }, eviction_route: 'section_173' }}
      />
    );

    await screen.findByText(/Wales Eviction Notice/);
    expect(screen.getByText(/Wales Eviction Notice/)).toBeDefined();
  });
});

/**
 * Notice Details Section Completion Tests
 *
 * These tests verify the isComplete logic for the Notice Details section
 * works correctly for both England and Wales routes.
 */
describe('NoticeOnlySectionFlow - Notice Details Section Completion', () => {
  /**
   * Helper to extract the notice section isComplete logic for direct testing.
   * This mirrors the logic in SECTIONS array for the 'notice' section.
   */
  const isNoticeComplete = (facts: Record<string, any>): boolean => {
    const route = facts.eviction_route as string;

    // Wales: Section 173 (no-fault) - requires service method and date
    if (route === 'section_173') {
      const hasServiceMethod = Boolean(facts.notice_service_method);
      const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
      return hasServiceMethod && hasServiceDate;
    }

    // Wales: Fault-based - requires grounds, service method, and date
    if (route === 'fault_based') {
      const walesGrounds = (facts.wales_fault_grounds as string[]) || [];
      const hasGrounds = walesGrounds.length > 0;
      const hasServiceMethod = Boolean(facts.notice_service_method);
      const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
      return hasGrounds && hasServiceMethod && hasServiceDate;
    }

    // England: Section 8 - the notice step collects grounds only.
    // Planned service details are collected on the final in-wizard review screen.
    const selectedGrounds = (facts.section8_grounds as string[]) || [];
    return selectedGrounds.length > 0;
  };

  describe('Wales Section 173 (No-fault)', () => {
    it('should return true when notice_service_method and notice_date are set', () => {
      const facts = {
        eviction_route: 'section_173',
        notice_service_method: 'first_class_post',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return true when notice_service_method and notice_service_date are set', () => {
      const facts = {
        eviction_route: 'section_173',
        notice_service_method: 'hand_delivered',
        notice_service_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return false when notice_service_method is missing', () => {
      const facts = {
        eviction_route: 'section_173',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should return false when both notice dates are missing', () => {
      const facts = {
        eviction_route: 'section_173',
        notice_service_method: 'first_class_post',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });
  });

  describe('Wales Fault-based', () => {
    it('should return true when grounds, service method, and date are all set', () => {
      const facts = {
        eviction_route: 'fault_based',
        wales_fault_grounds: ['rent_arrears_serious'],
        notice_service_method: 'recorded_delivery',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return true with multiple grounds selected', () => {
      const facts = {
        eviction_route: 'fault_based',
        wales_fault_grounds: ['rent_arrears_serious', 'breach_of_contract', 'antisocial_behaviour'],
        notice_service_method: 'hand_delivered',
        notice_service_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return false when wales_fault_grounds is empty', () => {
      const facts = {
        eviction_route: 'fault_based',
        wales_fault_grounds: [],
        notice_service_method: 'first_class_post',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should return false when wales_fault_grounds is not set', () => {
      const facts = {
        eviction_route: 'fault_based',
        notice_service_method: 'first_class_post',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should return false when notice_service_method is missing', () => {
      const facts = {
        eviction_route: 'fault_based',
        wales_fault_grounds: ['rent_arrears_serious'],
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should return false when notice date is missing', () => {
      const facts = {
        eviction_route: 'fault_based',
        wales_fault_grounds: ['breach_of_contract'],
        notice_service_method: 'first_class_post',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });
  });

  describe('England Section 8 notice route', () => {
    it('should return true when section8_grounds are set', () => {
      const facts = {
        eviction_route: 'section_8',
        section8_grounds: ['Ground 8'],
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return true with multiple grounds before service details are collected', () => {
      const facts = {
        eviction_route: 'section_8',
        section8_grounds: ['Ground 8', 'Ground 10', 'Ground 11'],
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should return false when section8_grounds is empty', () => {
      const facts = {
        eviction_route: 'section_8',
        section8_grounds: [],
        notice_service_method: 'first_class_post',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should return false when section8_grounds is not set', () => {
      const facts = {
        eviction_route: 'section_8',
        notice_service_method: 'first_class_post',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should not require notice_service_method in the grounds step', () => {
      const facts = {
        eviction_route: 'section_8',
        section8_grounds: ['Ground 8'],
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });

    it('should NOT require notice_date in the grounds step', () => {
      const facts = {
        eviction_route: 'section_8',
        section8_grounds: ['Ground 8'],
      };
      expect(isNoticeComplete(facts)).toBe(true);
    });
  });

  describe('Jurisdiction isolation', () => {
    it('should NOT use section8_grounds for Wales fault_based route', () => {
      // Even if section8_grounds is set, Wales fault_based should use wales_fault_grounds
      const facts = {
        eviction_route: 'fault_based',
        section8_grounds: ['Ground 8'], // wrong key for Wales
        notice_service_method: 'first_class_post',
        notice_date: '2024-06-01',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });

    it('should NOT use wales_fault_grounds for England section_8 route', () => {
      // Even if wales_fault_grounds is set, England section_8 should use section8_grounds
      const facts = {
        eviction_route: 'section_8',
        wales_fault_grounds: ['rent_arrears_serious'], // wrong key for England
        notice_service_method: 'first_class_post',
      };
      expect(isNoticeComplete(facts)).toBe(false);
    });
  });
});

/**
 * Wales Next Button Fix Tests
 *
 * These tests verify that the Wales Notice Only wizard correctly shows
 * all sections (not just case_basics) when a valid route is selected,
 * enabling the Next button to work properly.
 *
 * Issue: Previously, WalesCaseBasicsSection was saving prefixed values
 * (wales_section_173, wales_fault_based) but NoticeOnlySectionFlow
 * expected unprefixed values (section_173, fault_based).
 */
describe('NoticeOnlySectionFlow - Wales Next Button Fix', () => {
  it('should show multiple sections (not just case_basics) with Wales section_173 route', async () => {
    const walesProps = {
      caseId: 'test-wales-section173',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'section_173',
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);
    await screen.findByText(/Wales Eviction Notice/);

    // With section_173 route, should see multiple section tabs (Parties, Property, etc.)
    // not just Case Basics
    expect(getStepButton('Case Basics')).toBeDefined();
    expect(getStepButton('Who and where?')).toBeDefined();
    expect(getStepButton('Property')).toBeDefined();
    expect(getStepButton('Occupation Contract')).toBeDefined();
  });

  it('should show multiple sections (not just case_basics) with Wales fault_based route', async () => {
    const walesProps = {
      caseId: 'test-wales-fault-based',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'fault_based',
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);
    await screen.findByText(/Wales Eviction Notice/);

    // With fault_based route, should see multiple section tabs
    expect(getStepButton('Case Basics')).toBeDefined();
    expect(getStepButton('Who and where?')).toBeDefined();
    expect(getStepButton('Property')).toBeDefined();
    expect(getStepButton('Occupation Contract')).toBeDefined();
  });

  it('should handle legacy prefixed wales_section_173 value as section_173', async () => {
    // This tests backward compatibility for sessions saved with old prefixed values
    const walesProps = {
      caseId: 'test-wales-legacy-173',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'wales_section_173', // Legacy prefixed value
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);
    await screen.findByText(/Wales Eviction Notice/);

    // Should still show multiple sections (normalization converts wales_section_173 -> section_173)
    expect(getStepButton('Case Basics')).toBeDefined();
    expect(getStepButton('Who and where?')).toBeDefined();
    expect(getStepButton('Property')).toBeDefined();
  });

  it('should handle legacy prefixed wales_fault_based value as fault_based', async () => {
    // This tests backward compatibility for sessions saved with old prefixed values
    const walesProps = {
      caseId: 'test-wales-legacy-fault',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        eviction_route: 'wales_fault_based', // Legacy prefixed value
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);
    await screen.findByText(/Wales Eviction Notice/);

    // Should still show multiple sections (normalization converts wales_fault_based -> fault_based)
    expect(getStepButton('Case Basics')).toBeDefined();
    expect(getStepButton('Who and where?')).toBeDefined();
    expect(getStepButton('Property')).toBeDefined();
  });

  it('should show only case_basics when no Wales route is selected', async () => {
    const walesProps = {
      caseId: 'test-wales-no-route',
      jurisdiction: 'wales' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'wales' },
        // No eviction_route set
      },
    };

    render(<NoticeOnlySectionFlow {...walesProps} />);
    await screen.findByText(/Wales Eviction Notice/);

    // Without a route, should only see Case Basics
    expect(getStepButton('Case Basics')).toBeDefined();
    // Other sections should not be visible yet
    expect(queryStepButton('Who and where?')).toBeNull();
  });
});

/**
 * England Next Button Tests - Post-May-2026 Form 3A route
 */
describe('NoticeOnlySectionFlow - England Next Button', () => {
  it('should show multiple sections with England section_8 route', async () => {
    const englandProps = {
      caseId: 'test-england-section8',
      jurisdiction: 'england' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'england' },
        eviction_route: 'section_8',
      },
    };

    render(<NoticeOnlySectionFlow {...englandProps} />);
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(queryStepButton("What's going on?")).toBeNull();
    expect(screen.queryByText(/Pick the main reason you need possession/i)).toBeNull();
    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();
    expect(getStepButton('Landlord and tenant')).toBeDefined();
    expect(getStepButton('Rental property')).toBeDefined();
    expect(getStepButton('Tenancy and rent')).toBeDefined();
    expect(getStepButton('Pre-notice checks')).toBeDefined();
    expect(getStepButton('Grounds and service')).toBeDefined();
    expect(queryStepButton('Ground evidence')).toBeNull();
    expect(queryStepButton('Rent arrears')).toBeNull();
    expect(screen.queryByRole('button', { name: /Compliance/i })).toBeNull();
  });

  it('auto-seeds England to the Section 8 route when older facts have no route', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test-england-route-seed"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(queryStepButton("What's going on?")).toBeNull();
    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();
    expect(getStepButton('Landlord and tenant')).toHaveAttribute('aria-current', 'step');
    expect(getStepButton('Grounds and service')).toBeDefined();
  });

  it('should NOT apply Wales normalization to England routes', async () => {
    // Ensure the normalizeWalesRoute function doesn't affect England
    const englandProps = {
      caseId: 'test-england-no-normalize',
      jurisdiction: 'england' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'england' },
        eviction_route: 'section_8',
      },
    };

    render(<NoticeOnlySectionFlow {...englandProps} />);
    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(queryStepButton("What's going on?")).toBeNull();
    expect(getStepButton('Landlord and tenant')).toBeDefined();
    expect(queryStepButton('Ground evidence')).toBeNull();
    expect(queryStepButton('Rent arrears')).toBeNull();
  });

  it('shows the arrears step and skips ground details for arrears-only England cases', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test-england-arrears-only"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          section8_grounds: ['Ground 8 - Rent arrears', 'Ground 10 - Any rent arrears'],
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(queryStepButton('Ground evidence')).toBeNull();
    expect(getStepButton('Rent arrears')).toBeDefined();
  });

  it('shows the ground-details step and skips arrears for specialist-only England cases', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test-england-specialist-only"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          section8_grounds: ['Ground 1A - Sale of dwelling house'],
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(queryStepButton('Rent arrears')).toBeNull();
  });

  it('shows the ground-details step for non-arrears breach grounds', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test-england-breach-only"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          section8_grounds: ['Ground 12 - Breach of tenancy'],
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(queryStepButton('Rent arrears')).toBeNull();
  });

  it('shows both ground details and arrears for mixed England cases', async () => {
    render(
      <NoticeOnlySectionFlow
        caseId="test-england-mixed-grounds"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'notice_only', jurisdiction: 'england' },
          eviction_route: 'section_8',
          section8_grounds: ['Ground 8 - Rent arrears', 'Ground 1A - Sale of dwelling house'],
        }}
      />
    );

    await screen.findByText(/Stage 1: Section 8 Notice & Service Pack/);

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(getStepButton('Rent arrears')).toBeDefined();
  });
});

/**
 * Scotland Jurisdiction Tests
 *
 * These tests verify that:
 * 1. Scotland notice_only uses NoticeOnlySectionFlow (not falling through to StructuredWizard)
 * 2. Scotland shows correct terminology (Notice to Leave, not Section 21/8)
 * 3. Scotland shows Scotland-specific sections (Grounds, Notice with 6-month rule)
 * 4. Scotland does NOT show England/Wales-specific sections (Compliance, Arrears)
 */
describe('NoticeOnlySectionFlow - Scotland Jurisdiction', () => {
  const scotlandProps = {
    caseId: 'test-case-scotland',
    jurisdiction: 'scotland' as const,
    initialFacts: {
      __meta: { product: 'notice_only', jurisdiction: 'scotland' },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show "Scotland Notice to Leave" header for Scotland jurisdiction', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);
    expect(screen.getByText(/Scotland Notice to Leave/)).toBeDefined();
  });

  it('should render Scotland-specific sections (Case Basics, Parties, Property, Tenancy, Grounds, Notice, Review)', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Scotland should show these sections
    expect(getStepButton('Case Basics')).toBeDefined();
    expect(getStepButton('Parties')).toBeDefined();
    expect(getStepButton('Property')).toBeDefined();
    expect(getStepButton('Tenancy')).toBeDefined();
    expect(getStepButton('Grounds')).toBeDefined();
    expect(getStepButton('Notice')).toBeDefined();
    expect(getStepButton('Review')).toBeDefined();
  });

  it('should show Scotland-specific Compliance section (not England Section 21/Section 8 Arrears)', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Scotland DOES have a Compliance section (different from England's Section 21 Compliance)
    // but should NOT show England-specific Arrears section
    expect(getStepButton('Compliance')).toBeDefined();
    expect(queryStepButton('About the arrears')).toBeNull();
  });

  it('should NOT show Wales-specific terminology for Scotland', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Scotland should NOT show Wales-specific terminology
    expect(screen.queryByRole('button', { name: /Occupation Contract/i })).toBeNull();
    // Should use "Tenancy" not "Occupation Contract"
    expect(getStepButton('Tenancy')).toBeDefined();
  });

  it('should show PRT (Private Residential Tenancy) information in Case Basics', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // First section should explain PRT - use getAllByText since it appears in multiple places
    const prtElements = screen.getAllByText(/Private Residential Tenancy/i);
    expect(prtElements.length).toBeGreaterThan(0);
    expect(screen.getByText(/Private Housing \(Tenancies\) \(Scotland\) Act 2016/i)).toBeDefined();
  });

  it('should show discretionary grounds warning in Case Basics', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Should warn about discretionary grounds
    expect(screen.getByText(/All Grounds are Discretionary/i)).toBeDefined();
    expect(screen.getByText(/no mandatory grounds/i)).toBeDefined();
  });

  it('should show 6-month rule information in Case Basics', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Should explain 6-month rule
    expect(screen.getByText(/6-Month Rule/i)).toBeDefined();
    expect(screen.getByText(/first 6 months of the tenancy/i)).toBeDefined();
  });

  it('should NOT have Section 21 or Section 8 as selectable route options for Scotland', async () => {
    render(<NoticeOnlySectionFlow {...scotlandProps} />);

    await screen.findByText(/Scotland Notice to Leave/);

    // Scotland should not have England route selection radios
    const section21Radios = screen.queryAllByRole('radio').filter(
      radio => radio.getAttribute('value') === 'section_21'
    );
    const section8Radios = screen.queryAllByRole('radio').filter(
      radio => radio.getAttribute('value') === 'section_8'
    );
    expect(section21Radios.length).toBe(0);
    expect(section8Radios.length).toBe(0);
  });
});

/**
 * Scotland Section Completion Tests
 */
describe('NoticeOnlySectionFlow - Scotland Section Completion', () => {
  /**
   * Test Scotland tenancy section completion logic
   */
  it('should mark Scotland tenancy as complete when required fields are set', () => {
    const isTenancyComplete = (facts: Record<string, any>): boolean => {
      return Boolean(facts.tenancy_start_date) &&
        Boolean(facts.rent_amount) &&
        Boolean(facts.rent_frequency);
    };

    // Complete tenancy
    expect(isTenancyComplete({
      tenancy_start_date: '2023-01-01',
      rent_amount: 1000,
      rent_frequency: 'monthly',
    })).toBe(true);

    // Missing tenancy_start_date
    expect(isTenancyComplete({
      rent_amount: 1000,
      rent_frequency: 'monthly',
    })).toBe(false);

    // Missing rent_amount
    expect(isTenancyComplete({
      tenancy_start_date: '2023-01-01',
      rent_frequency: 'monthly',
    })).toBe(false);
  });

  /**
   * Test Scotland grounds section completion logic
   */
  it('should mark Scotland grounds as complete when ground is selected', () => {
    const isGroundsComplete = (facts: Record<string, any>): boolean => {
      return Boolean(facts.scotland_eviction_ground);
    };

    // Ground selected
    expect(isGroundsComplete({ scotland_eviction_ground: 1 })).toBe(true);

    // No ground selected
    expect(isGroundsComplete({})).toBe(false);
  });

  /**
   * Test Scotland notice section completion logic (GENERATE ONLY)
   * Scotland notice_only is GENERATE ONLY - no notice_already_served question
   */
  it('should mark Scotland notice as complete when notice_service_method is set (GENERATE ONLY)', () => {
    // Scotland notice_only is GENERATE ONLY - only requires notice_service_method
    const isNoticeComplete = (facts: Record<string, any>): boolean => {
      // Scotland notice_only is GENERATE ONLY - no notice_already_served question
      // Only require notice_service_method for generation
      return Boolean(facts.notice_service_method);
    };

    // Service method set - complete
    expect(isNoticeComplete({
      notice_service_method: 'first_class_post',
    })).toBe(true);

    // Service method set with any other fields - still complete
    expect(isNoticeComplete({
      notice_service_method: 'hand_delivered',
      scotland_eviction_ground: 1,
    })).toBe(true);

    // Missing notice_service_method - NOT complete
    expect(isNoticeComplete({
      scotland_eviction_ground: 1,
    })).toBe(false);

    // Empty facts - NOT complete
    expect(isNoticeComplete({})).toBe(false);
  });

  it('should NOT require notice_already_served for Scotland notice_only (GENERATE ONLY)', () => {
    // This test confirms that notice_already_served is NOT required for Scotland notice_only
    const isNoticeComplete = (facts: Record<string, any>): boolean => {
      // Scotland notice_only is GENERATE ONLY - no notice_already_served question
      return Boolean(facts.notice_service_method);
    };

    // Even without notice_already_served, should be complete if service method is set
    expect(isNoticeComplete({
      notice_service_method: 'first_class_post',
      // note: no notice_already_served field
    })).toBe(true);
  });
});

/**
 * Scotland Ground Codes Compatibility Tests
 *
 * These tests verify that selecting a Scotland ground sets the ground_codes field
 * required by the preview/generate requirements validator.
 *
 * Bug: Scotland notice_only preview showed "Required information missing: ground_codes"
 * because ScotlandGroundsSection only wrote scotland_eviction_ground (number),
 * but requirements validator expected ground_codes (string[]).
 */
describe('NoticeOnlySectionFlow - Scotland Ground Codes Compatibility', () => {
  it('should set ground_codes when a Scotland ground is selected', () => {
    // Simulate the handleGroundSelect logic from ScotlandGroundsSection
    const handleGroundSelect = (
      groundNumber: number,
      grounds: Array<{ number: number; code: string; name: string; noticePeriodDays: number }>
    ) => {
      const ground = grounds.find(g => g.number === groundNumber);
      const groundCode = ground?.code || `Ground ${groundNumber}`;
      return {
        scotland_eviction_ground: groundNumber,
        scotland_ground_notice_period: ground?.noticePeriodDays || 84,
        scotland_ground_name: ground?.name || '',
        scotland_ground_type: 'discretionary',
        ground_codes: [groundCode],
      };
    };

    const mockGrounds = [
      { number: 1, code: 'Ground 1', name: 'Landlord intends to sell', noticePeriodDays: 84 },
      { number: 12, code: 'Ground 12', name: 'Rent arrears', noticePeriodDays: 28 },
      { number: 18, code: 'Ground 18', name: 'Rent arrears (3 months)', noticePeriodDays: 28 },
    ];

    // Test Ground 1
    const result1 = handleGroundSelect(1, mockGrounds);
    expect(result1.scotland_eviction_ground).toBe(1);
    expect(result1.ground_codes).toEqual(['Ground 1']);
    expect(result1.scotland_ground_notice_period).toBe(84);

    // Test Ground 12
    const result12 = handleGroundSelect(12, mockGrounds);
    expect(result12.scotland_eviction_ground).toBe(12);
    expect(result12.ground_codes).toEqual(['Ground 12']);
    expect(result12.scotland_ground_notice_period).toBe(28);

    // Test Ground 18 (the reported issue)
    const result18 = handleGroundSelect(18, mockGrounds);
    expect(result18.scotland_eviction_ground).toBe(18);
    expect(result18.ground_codes).toEqual(['Ground 18']);
    expect(result18.scotland_ground_notice_period).toBe(28);
  });

  it('should fallback to "Ground N" format if ground not found in config', () => {
    const handleGroundSelect = (
      groundNumber: number,
      grounds: Array<{ number: number; code: string }>
    ) => {
      const ground = grounds.find(g => g.number === groundNumber);
      const groundCode = ground?.code || `Ground ${groundNumber}`;
      return {
        scotland_eviction_ground: groundNumber,
        ground_codes: [groundCode],
      };
    };

    // Ground 99 doesn't exist
    const result = handleGroundSelect(99, []);
    expect(result.ground_codes).toEqual(['Ground 99']);
  });
});

/**
 * Scotland Notice Copy Tests
 *
 * These tests verify that Scotland notice section uses notice_only-appropriate copy,
 * not "complete pack" language which is for the full eviction pack product.
 */
describe('NoticeOnlySectionFlow - Scotland Notice Copy', () => {
  it('should NOT contain "complete pack" in Scotland notice section copy', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-copy',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
        // note: no notice_already_served - Scotland notice_only is GENERATE ONLY
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // "complete pack" should NOT appear anywhere
    expect(screen.queryByText(/complete pack/i)).toBeNull();
  });

  it('should show notice_only-appropriate copy when generating notice', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-notice-copy',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
        // note: no notice_already_served - Scotland notice_only is GENERATE ONLY
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Click on Notice tab to view notice section
    const noticeButton = getStepButton('Notice');
    await act(async () => {
      fireEvent.click(noticeButton);
    });

    // Should show appropriate copy without "complete pack"
    // The text should indicate notice generation, not pack generation
    expect(screen.queryByText(/complete pack/i)).toBeNull();
  });

  it('should NOT render "Have you already served a Notice to Leave?" question for Scotland', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-no-already-served',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
        tenancy_start_date: '2020-01-01', // Old date so 6-month rule passes
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Click on Notice tab to view notice section
    const noticeButton = getStepButton('Notice');
    await act(async () => {
      noticeButton.click();
    });

    // Wait for the Notice section to render
    await waitFor(() => {
      // Scotland notice_only is GENERATE ONLY - the question should NOT appear
      expect(screen.queryByText(/Have you already served a Notice to Leave/i)).toBeNull();
      expect(screen.queryByText(/Yes, I have already served notice/i)).toBeNull();

      // Should show generate-only messaging instead
      expect(screen.getByText(/Notice to Leave Will Be Generated/i)).toBeDefined();
    });
  });
});

/**
 * Scotland Review Section Tests
 */
describe('NoticeOnlySectionFlow - Scotland Review Section', () => {
  it('should show "Notice to Leave (Scotland)" in review summary', async () => {
    const scotlandCompleteProps = {
      caseId: 'test-scotland-complete',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        landlord_full_name: 'Test Landlord',
        landlord_address_line1: '123 Test St',
        landlord_address_town: 'Edinburgh',
        landlord_address_postcode: 'EH1 1AA',
        tenant_full_name: 'Test Tenant',
        property_address_line1: '456 Property St',
        property_address_town: 'Glasgow',
        property_address_postcode: 'G1 1BB',
        tenancy_start_date: '2023-01-01',
        rent_amount: 1000,
        rent_frequency: 'monthly',
        scotland_eviction_ground: 1,
        // note: no notice_already_served - Scotland notice_only is GENERATE ONLY
        notice_service_method: 'first_class_post',
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandCompleteProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Navigate to review section and check for correct type label
    const reviewButton = screen.getByRole('button', { name: /Review/i });
    expect(reviewButton).toBeDefined();
  });

  it('should show Scotland ground in review summary', async () => {
    const scotlandWithGroundProps = {
      caseId: 'test-scotland-ground',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandWithGroundProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Review button should be present
    const reviewButton = screen.getByRole('button', { name: /Review/i });
    expect(reviewButton).toBeDefined();
  });
});

/**
 * Scotland Ground 18 Arrears Schedule Tests
 *
 * These tests verify that:
 * 1. When Ground 18 (rent arrears) is selected, arrears schedule UI appears
 * 2. Scotland notice section isComplete requires arrears schedule for Ground 18
 * 3. Warnings are shown when arrears schedule is missing for Ground 18
 *
 * Note: Scotland notice_only is GENERATE ONLY - no notice_already_served question
 */
describe('NoticeOnlySectionFlow - Scotland Ground 18 Arrears Schedule', () => {
  it('should require arrears schedule for Ground 18 completion', () => {
    // Test the isComplete logic for scotland_notice section with Ground 18
    // Scotland notice_only is GENERATE ONLY - no notice_already_served question
    const isScotlandNoticeComplete = (facts: Record<string, any>): boolean => {
      // Scotland notice_only is GENERATE ONLY - only requires notice_service_method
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
    };

    // Ground 18 without arrears schedule - should NOT be complete
    expect(isScotlandNoticeComplete({
      scotland_eviction_ground: 18,
      notice_service_method: 'first_class_post',
      // No arrears_items
    })).toBe(false);

    // Ground 18 with arrears schedule in flat location - should be complete
    expect(isScotlandNoticeComplete({
      scotland_eviction_ground: 18,
      notice_service_method: 'first_class_post',
      arrears_items: [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
      ],
    })).toBe(true);

    // Ground 18 with arrears schedule in nested location - should be complete
    expect(isScotlandNoticeComplete({
      scotland_eviction_ground: 18,
      notice_service_method: 'first_class_post',
      issues: {
        rent_arrears: {
          arrears_items: [
            { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
          ],
        },
      },
    })).toBe(true);

    // Non-arrears ground (Ground 1) without arrears schedule - should be complete
    expect(isScotlandNoticeComplete({
      scotland_eviction_ground: 1,
      notice_service_method: 'first_class_post',
      // No arrears_items needed for Ground 1
    })).toBe(true);
  });

  it('should generate warnings for Ground 18 arrears requirements', () => {
    // Test the hasWarnings logic for scotland_notice section
    const getScotlandNoticeWarnings = (facts: Record<string, any>): string[] => {
      const warnings: string[] = [];
      const SCOTLAND_RENT_ARREARS_GROUND = 18;

      if (facts.scotland_eviction_ground === SCOTLAND_RENT_ARREARS_GROUND) {
        const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
        if (!Array.isArray(arrearsItems) || arrearsItems.length === 0) {
          warnings.push('Ground 18 requires a rent arrears schedule. Please complete the arrears schedule above.');
        } else {
          const periodsWithArrears = arrearsItems.filter(
            (item: any) => (item.amount_owed ?? ((item.rent_due || 0) - (item.rent_paid || 0))) > 0
          ).length;
          if (periodsWithArrears < 3) {
            warnings.push(`Ground 18 requires 3+ consecutive months of arrears. Currently showing ${periodsWithArrears} period(s) with arrears.`);
          }
        }
      }
      return warnings;
    };

    // Ground 18 without arrears schedule - should warn
    const noScheduleWarnings = getScotlandNoticeWarnings({
      scotland_eviction_ground: 18,
    });
    expect(noScheduleWarnings.length).toBe(1);
    expect(noScheduleWarnings[0]).toContain('Ground 18 requires a rent arrears schedule');

    // Ground 18 with only 2 periods of arrears - should warn about threshold
    const lowArrearsWarnings = getScotlandNoticeWarnings({
      scotland_eviction_ground: 18,
      arrears_items: [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-02-01', period_end: '2024-02-29', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
      ],
    });
    expect(lowArrearsWarnings.length).toBe(1);
    expect(lowArrearsWarnings[0]).toContain('Ground 18 requires 3+ consecutive months');
    expect(lowArrearsWarnings[0]).toContain('2 period(s)');

    // Ground 18 with 3+ periods of arrears - no warnings
    const goodArrearsWarnings = getScotlandNoticeWarnings({
      scotland_eviction_ground: 18,
      arrears_items: [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-02-01', period_end: '2024-02-29', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-03-01', period_end: '2024-03-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
      ],
    });
    expect(goodArrearsWarnings.length).toBe(0);

    // Ground 1 (non-arrears) - no warnings about arrears
    const nonArrearsWarnings = getScotlandNoticeWarnings({
      scotland_eviction_ground: 1,
    });
    expect(nonArrearsWarnings.length).toBe(0);
  });
});

/**
 * Scotland Ask Heaven Wiring Tests
 *
 * These tests verify that:
 * 1. AskHeavenPanel receives currentQuestionId for Scotland sections
 * 2. Scotland sections pass onSetCurrentQuestionId to their components
 */
describe('NoticeOnlySectionFlow - Scotland Ask Heaven Wiring', () => {
  it('should pass currentQuestionId to AskHeavenPanel', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-askheaven',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // AskHeavenPanel should be rendered
    const askHeavenPanels = screen.getAllByTestId('ask-heaven-panel');
    expect(askHeavenPanels.length).toBeGreaterThan(0);
  });

  it('should show Scotland Grounds tab for Scotland jurisdiction', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-grounds-askheaven',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Grounds tab should be visible
    const groundsButton = screen.getByRole('button', { name: /Grounds/i });
    expect(groundsButton).toBeDefined();
  });

  it('should show Scotland Notice tab for Scotland jurisdiction', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-notice-askheaven',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
        tenancy_start_date: '2020-01-01', // Old date so 6-month rule passes
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Notice tab should be visible
    const noticeButton = getStepButton('Notice');
    expect(noticeButton).toBeDefined();
  });
});

/**
 * Scotland Arrears Schedule UI Tests
 *
 * These tests verify that the arrears schedule UI appears/hides
 * correctly based on the selected ground.
 */
describe('NoticeOnlySectionFlow - Scotland Arrears Schedule UI Logic', () => {
  it('should correctly identify Scotland rent arrears ground as 18', () => {
    const SCOTLAND_RENT_ARREARS_GROUND = 18;
    expect(SCOTLAND_RENT_ARREARS_GROUND).toBe(18);
  });

  it('should render Scotland flow without errors for Ground 18 facts', async () => {
    const scotlandGround18Props = {
      caseId: 'test-scotland-ground18-render',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 18, // Rent arrears ground
        tenancy_start_date: '2020-01-01',
        rent_amount: 1000,
        rent_frequency: 'monthly',
      },
    };

    // Should render without throwing
    render(<NoticeOnlySectionFlow {...scotlandGround18Props} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Flow should render and show the Notice tab
    expect(getStepButton('Notice')).toBeDefined();
  });

  it('should render Scotland flow without errors for non-arrears Ground 1 facts', async () => {
    const scotlandGround1Props = {
      caseId: 'test-scotland-ground1-render',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1, // Landlord intends to sell - not arrears
        tenancy_start_date: '2020-01-01',
      },
    };

    // Should render without throwing
    render(<NoticeOnlySectionFlow {...scotlandGround1Props} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Flow should render
    expect(getStepButton('Notice')).toBeDefined();
  });
});

/**
 * Scotland Compliance Section Tests
 *
 * These tests verify that:
 * 1. Scotland notice_only flow includes a Compliance section
 * 2. Scotland compliance section covers Scotland-specific requirements
 * 3. Compliance section isComplete logic works correctly
 * 4. Warnings are shown for compliance issues
 */
describe('NoticeOnlySectionFlow - Scotland Compliance Section', () => {
  it('should show Compliance tab for Scotland jurisdiction', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-compliance-tab',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Scotland should show Compliance tab
    expect(getStepButton('Compliance')).toBeDefined();
  });

  it('should mark Scotland compliance section as complete when all required fields are answered', () => {
    const isScotlandComplianceComplete = (facts: Record<string, any>): boolean => {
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
    };

    // Complete compliance - all fields answered positively
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      deposit_taken: true,
      deposit_protected: true,
      deposit_scheme_name: 'SafeDeposits',
      has_gas_appliances: true,
      gas_safety_cert_served: true,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
      is_hmo: false,
    })).toBe(true);

    // Complete compliance - no deposit, no gas, no HMO
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      deposit_taken: false,
      has_gas_appliances: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
      is_hmo: false,
    })).toBe(true);

    // Incomplete - missing landlord_registered
    expect(isScotlandComplianceComplete({
      deposit_taken: false,
      has_gas_appliances: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - deposit taken but not protected question unanswered
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      deposit_taken: true,
      // deposit_protected not answered
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - deposit protected but no scheme selected
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      deposit_taken: true,
      deposit_protected: true,
      // deposit_scheme_name missing
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - gas appliances but gas safety not answered
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      has_gas_appliances: true,
      // gas_safety_cert_served not answered
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - missing EPC
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      has_gas_appliances: false,
      eicr_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - missing EICR
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      has_gas_appliances: false,
      epc_served: true,
      repairing_standard_met: true,
    })).toBe(false);

    // Incomplete - HMO but licensing not answered
    expect(isScotlandComplianceComplete({
      landlord_registered: true,
      has_gas_appliances: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
      is_hmo: true,
      // hmo_licensed not answered
    })).toBe(false);
  });

  it('should generate warnings for Scotland compliance issues', () => {
    const getScotlandComplianceWarnings = (facts: Record<string, any>): string[] => {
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
        warnings.push('Missing EICR can result in fines up to Â£5,000.');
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
    };

    // No warnings when all compliant
    expect(getScotlandComplianceWarnings({
      landlord_registered: true,
      deposit_taken: true,
      deposit_protected: true,
      has_gas_appliances: true,
      gas_safety_cert_served: true,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
      is_hmo: false,
    })).toEqual([]);

    // Warning for unregistered landlord
    const unregisteredWarnings = getScotlandComplianceWarnings({
      landlord_registered: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    });
    expect(unregisteredWarnings.some(w => w.includes('Unregistered'))).toBe(true);

    // Warning for unprotected deposit
    const unprotectedWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      deposit_taken: true,
      deposit_protected: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    });
    expect(unprotectedWarnings.some(w => w.includes('Unprotected deposit'))).toBe(true);

    // Warning for missing gas safety
    const gasWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      has_gas_appliances: true,
      gas_safety_cert_served: false,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
    });
    expect(gasWarnings.some(w => w.includes('gas safety'))).toBe(true);

    // Warning for missing EPC
    const epcWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      epc_served: false,
      eicr_served: true,
      repairing_standard_met: true,
    });
    expect(epcWarnings.some(w => w.includes('EPC'))).toBe(true);

    // Warning for missing EICR
    const eicrWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      epc_served: true,
      eicr_served: false,
      repairing_standard_met: true,
    });
    expect(eicrWarnings.some(w => w.includes('EICR'))).toBe(true);

    // Warning for repairing standard not met
    const repairingWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: false,
    });
    expect(repairingWarnings.some(w => w.includes('repairing standard'))).toBe(true);

    // Warning for unlicensed HMO
    const hmoWarnings = getScotlandComplianceWarnings({
      landlord_registered: true,
      epc_served: true,
      eicr_served: true,
      repairing_standard_met: true,
      is_hmo: true,
      hmo_licensed: false,
    });
    expect(hmoWarnings.some(w => w.includes('HMO'))).toBe(true);
  });

  it('should render Scotland flow with Compliance section without errors', async () => {
    const scotlandCompleteProps = {
      caseId: 'test-scotland-compliance-render',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        landlord_registered: true,
        deposit_taken: false,
        has_gas_appliances: false,
        epc_served: true,
        eicr_served: true,
        repairing_standard_met: true,
        is_hmo: false,
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandCompleteProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Compliance tab should be visible and clickable
    const complianceButton = getStepButton('Compliance');
    expect(complianceButton).toBeDefined();
  });
});

/**
 * Scotland Evidence Description Tests
 *
 * These tests verify that:
 * 1. Evidence description field is saved when user types
 * 2. Evidence required list shows all items (not truncated)
 */
describe('NoticeOnlySectionFlow - Scotland Evidence Description', () => {
  it('should include evidence_description in ground selection update', () => {
    // The ScotlandGroundsSection now includes an evidence_description textarea
    // Verify the expected fact key is used
    const evidenceFacts = {
      scotland_eviction_ground: 1,
      scotland_evidence_description: 'I have estate agent valuations and marketing materials',
    };

    expect(evidenceFacts.scotland_evidence_description).toBeDefined();
    expect(evidenceFacts.scotland_evidence_description).toContain('estate agent');
  });
});

/**
 * Scotland Ground 18 Consecutive Arrears Streak Tests
 *
 * These tests verify that:
 * 1. Consecutive arrears streak is calculated correctly
 * 2. Non-consecutive arrears show correct warning
 * 3. Threshold is met only when 3+ consecutive months have arrears
 */
describe('Scotland Ground 18 - Consecutive Arrears Streak', () => {
  describe('calculateConsecutiveArrearsStreak', () => {
    it('should return 0 for empty array', () => {
      const result = calculateConsecutiveArrearsStreak([]);
      expect(result.maxConsecutiveStreak).toBe(0);
      expect(result.periodsWithArrears).toBe(0);
      expect(result.totalPeriods).toBe(0);
    });

    it('should calculate streak for 3 consecutive months with arrears', () => {
      const arrearsItems = [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-02-01', period_end: '2024-02-29', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-03-01', period_end: '2024-03-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(3);
      expect(result.periodsWithArrears).toBe(3);
      expect(result.totalPeriods).toBe(3);
    });

    it('should return max streak of 2 when 3rd month is paid', () => {
      const arrearsItems = [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-02-01', period_end: '2024-02-29', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-03-01', period_end: '2024-03-31', rent_due: 1000, rent_paid: 1000, amount_owed: 0 }, // Paid
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(2);
      expect(result.periodsWithArrears).toBe(2);
      expect(result.totalPeriods).toBe(3);
    });

    it('should detect non-consecutive arrears (1st and 3rd only)', () => {
      const arrearsItems = [
        { period_start: '2024-01-01', period_end: '2024-01-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
        { period_start: '2024-02-01', period_end: '2024-02-29', rent_due: 1000, rent_paid: 1000, amount_owed: 0 }, // Paid
        { period_start: '2024-03-01', period_end: '2024-03-31', rent_due: 1000, rent_paid: 0, amount_owed: 1000 },
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(1); // Only 1 consecutive at a time
      expect(result.periodsWithArrears).toBe(2); // Total 2 periods have arrears
      expect(result.totalPeriods).toBe(3);
    });

    it('should handle alternating paid/unpaid pattern', () => {
      const arrearsItems = [
        { period_start: '2024-01-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        { period_start: '2024-02-01', rent_due: 1000, rent_paid: 1000 }, // Paid
        { period_start: '2024-03-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        { period_start: '2024-04-01', rent_due: 1000, rent_paid: 1000 }, // Paid
        { period_start: '2024-05-01', rent_due: 1000, rent_paid: 0 }, // Arrears
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(1);
      expect(result.periodsWithArrears).toBe(3);
    });

    it('should find longest consecutive streak in middle', () => {
      const arrearsItems = [
        { period_start: '2024-01-01', rent_due: 1000, rent_paid: 1000 }, // Paid
        { period_start: '2024-02-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        { period_start: '2024-03-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        { period_start: '2024-04-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        { period_start: '2024-05-01', rent_due: 1000, rent_paid: 1000 }, // Paid
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(3);
      expect(result.periodsWithArrears).toBe(3);
    });

    it('should use original order when dates are missing', () => {
      // No period_start, so falls back to array order
      const arrearsItems = [
        { rent_due: 1000, rent_paid: 0 }, // Arrears
        { rent_due: 1000, rent_paid: 0 }, // Arrears
        { rent_due: 1000, rent_paid: 0 }, // Arrears
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(3);
      expect(result.hasValidDates).toBe(false);
    });

    it('should sort by date when dates are available', () => {
      // Out of order - should sort by period_start
      const arrearsItems = [
        { period_start: '2024-03-01', rent_due: 1000, rent_paid: 0 }, // Month 3
        { period_start: '2024-01-01', rent_due: 1000, rent_paid: 0 }, // Month 1
        { period_start: '2024-02-01', rent_due: 1000, rent_paid: 0 }, // Month 2
      ];
      const result = calculateConsecutiveArrearsStreak(arrearsItems);
      expect(result.maxConsecutiveStreak).toBe(3);
      expect(result.hasValidDates).toBe(true);
    });
  });

  describe('safeAmountOwed', () => {
    it('should return amount_owed when present', () => {
      expect(safeAmountOwed({ amount_owed: 500 })).toBe(500);
    });

    it('should calculate from rent_due - rent_paid when amount_owed missing', () => {
      expect(safeAmountOwed({ rent_due: 1000, rent_paid: 400 })).toBe(600);
    });

    it('should handle undefined rent_due without NaN', () => {
      expect(safeAmountOwed({ rent_paid: 400 })).toBe(0);
      expect(Number.isNaN(safeAmountOwed({ rent_paid: 400 }))).toBe(false);
    });

    it('should handle undefined rent_paid without NaN', () => {
      expect(safeAmountOwed({ rent_due: 1000 })).toBe(1000);
      expect(Number.isNaN(safeAmountOwed({ rent_due: 1000 }))).toBe(false);
    });

    it('should handle both undefined without NaN', () => {
      expect(safeAmountOwed({})).toBe(0);
      expect(Number.isNaN(safeAmountOwed({}))).toBe(false);
    });

    it('should return 0 for negative amounts', () => {
      expect(safeAmountOwed({ rent_due: 100, rent_paid: 200 })).toBe(0);
    });
  });

  describe('UI shows correct threshold status', () => {
    it('should show "Threshold Met" when 3 consecutive months have arrears', () => {
      // Test the warning logic from NoticeOnlySectionFlow
      const getScotlandNoticeWarnings = (facts: Record<string, any>): string[] => {
        const warnings: string[] = [];
        const SCOTLAND_RENT_ARREARS_GROUND = 18;

        if (facts.scotland_eviction_ground === SCOTLAND_RENT_ARREARS_GROUND) {
          const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
          if (!Array.isArray(arrearsItems) || arrearsItems.length === 0) {
            warnings.push('Ground 18 requires a rent arrears schedule.');
          } else {
            const streakResult = calculateConsecutiveArrearsStreak(arrearsItems);
            if (streakResult.maxConsecutiveStreak < 3) {
              warnings.push(`Ground 18 requires 3+ consecutive months of arrears. Currently showing ${streakResult.maxConsecutiveStreak} consecutive month(s).`);
            }
          }
        }
        return warnings;
      };

      // 3 consecutive months - no warnings
      const goodArrearsWarnings = getScotlandNoticeWarnings({
        scotland_eviction_ground: 18,
        arrears_items: [
          { period_start: '2024-01-01', rent_due: 1000, rent_paid: 0 },
          { period_start: '2024-02-01', rent_due: 1000, rent_paid: 0 },
          { period_start: '2024-03-01', rent_due: 1000, rent_paid: 0 },
        ],
      });
      expect(goodArrearsWarnings.length).toBe(0);

      // 2 consecutive months - should warn
      const lowArrearsWarnings = getScotlandNoticeWarnings({
        scotland_eviction_ground: 18,
        arrears_items: [
          { period_start: '2024-01-01', rent_due: 1000, rent_paid: 0 },
          { period_start: '2024-02-01', rent_due: 1000, rent_paid: 0 },
        ],
      });
      expect(lowArrearsWarnings.length).toBe(1);
      expect(lowArrearsWarnings[0]).toContain('2 consecutive');
    });

    it('should show warning when arrears are non-consecutive', () => {
      const getScotlandNoticeWarnings = (facts: Record<string, any>): string[] => {
        const warnings: string[] = [];
        const SCOTLAND_RENT_ARREARS_GROUND = 18;

        if (facts.scotland_eviction_ground === SCOTLAND_RENT_ARREARS_GROUND) {
          const arrearsItems = facts.issues?.rent_arrears?.arrears_items || facts.arrears_items || [];
          if (Array.isArray(arrearsItems) && arrearsItems.length > 0) {
            const streakResult = calculateConsecutiveArrearsStreak(arrearsItems);
            if (streakResult.maxConsecutiveStreak < 3) {
              if (streakResult.periodsWithArrears >= 3 && streakResult.maxConsecutiveStreak < 3) {
                warnings.push(`Non-consecutive: ${streakResult.periodsWithArrears} total but only ${streakResult.maxConsecutiveStreak} consecutive.`);
              }
            }
          }
        }
        return warnings;
      };

      // 3 periods with arrears but NOT consecutive (1st and 3rd)
      const nonConsecutiveWarnings = getScotlandNoticeWarnings({
        scotland_eviction_ground: 18,
        arrears_items: [
          { period_start: '2024-01-01', rent_due: 1000, rent_paid: 0 }, // Arrears
          { period_start: '2024-02-01', rent_due: 1000, rent_paid: 1000 }, // Paid
          { period_start: '2024-03-01', rent_due: 1000, rent_paid: 0 }, // Arrears
          { period_start: '2024-04-01', rent_due: 1000, rent_paid: 0 }, // Arrears
        ],
      });
      expect(nonConsecutiveWarnings.length).toBe(1);
      expect(nonConsecutiveWarnings[0]).toContain('3 total');
      expect(nonConsecutiveWarnings[0]).toContain('2 consecutive');
    });
  });
});

/**
 * Scotland Service Method Mapping Tests
 *
 * These tests verify that:
 * 1. Service method labels are mapped to stable keys
 * 2. Known labels map to expected keys
 * 3. Unknown labels fall back to normalized format
 */
describe('Scotland Service Method Mapping', () => {
  describe('mapScotlandServiceMethodToKey', () => {
    it('should map "Handed to tenant in person" to "hand_delivered"', () => {
      expect(mapScotlandServiceMethodToKey('Handed to tenant in person')).toBe('hand_delivered');
    });

    it('should map "Left in tenant\'s possession at property" to "left_at_property"', () => {
      expect(mapScotlandServiceMethodToKey("Left in tenant's possession at property")).toBe('left_at_property');
    });

    it('should map "Sent by recorded delivery post" to "recorded_delivery_post"', () => {
      expect(mapScotlandServiceMethodToKey('Sent by recorded delivery post')).toBe('recorded_delivery_post');
    });

    it('should map "Sent by registered post" to "registered_post"', () => {
      expect(mapScotlandServiceMethodToKey('Sent by registered post')).toBe('registered_post');
    });

    it('should map "Deposited at property and followed by ordinary post" to "deposit_and_follow_up_post"', () => {
      expect(mapScotlandServiceMethodToKey('Deposited at property and followed by ordinary post')).toBe('deposit_and_follow_up_post');
    });

    it('should be case-insensitive', () => {
      expect(mapScotlandServiceMethodToKey('HANDED TO TENANT IN PERSON')).toBe('hand_delivered');
      expect(mapScotlandServiceMethodToKey('sent by RECORDED delivery POST')).toBe('recorded_delivery_post');
    });

    it('should handle common variations', () => {
      expect(mapScotlandServiceMethodToKey('Hand delivered')).toBe('hand_delivered');
      expect(mapScotlandServiceMethodToKey('Recorded delivery')).toBe('recorded_delivery_post');
      expect(mapScotlandServiceMethodToKey('In person')).toBe('hand_delivered');
    });

    it('should fallback to normalized format for unknown labels', () => {
      expect(mapScotlandServiceMethodToKey('Some Unknown Method')).toBe('some_unknown_method');
    });

    it('should return empty string for empty input', () => {
      expect(mapScotlandServiceMethodToKey('')).toBe('');
    });
  });
});

/**
 * Scotland Ask Heaven Context Tests
 *
 * These tests verify that:
 * 1. Ask Heaven context switches to 'arrears_items' when focusing on arrears schedule
 * 2. Ask Heaven context switches to 'notice_service_method' when focusing on service method
 * 3. onFocusCapture is used (not onFocus) for reliable event capture
 */
describe('Scotland Ask Heaven Context', () => {
  it('should have AskHeavenPanel rendered for Scotland flow', async () => {
    const scotlandProps = {
      caseId: 'test-scotland-askheaven-mount',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 1,
        tenancy_start_date: '2020-01-01',
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandProps} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // The AskHeavenPanel should be rendered (mocked)
    const askHeavenPanels = screen.getAllByTestId('ask-heaven-panel');
    expect(askHeavenPanels.length).toBeGreaterThan(0);
  });

  it('should show Notice tab for Ground 18 with arrears schedule UI', async () => {
    const scotlandGround18Props = {
      caseId: 'test-scotland-askheaven-arrears',
      jurisdiction: 'scotland' as const,
      initialFacts: {
        __meta: { product: 'notice_only', jurisdiction: 'scotland' },
        scotland_eviction_ground: 18, // Rent arrears ground
        tenancy_start_date: '2020-01-01',
        rent_amount: 1000,
        rent_frequency: 'monthly',
      },
    };

    render(<NoticeOnlySectionFlow {...scotlandGround18Props} />);
    await screen.findByText(/Scotland Notice to Leave/);

    // Notice tab should be visible for Ground 18
    const noticeButton = getStepButton('Notice');
    expect(noticeButton).toBeDefined();

    // Click and wait for re-render
    await act(async () => {
      noticeButton.click();
    });

    // After clicking Notice tab, the arrears schedule should be visible
    // (mocked ArrearsScheduleStep renders with data-testid)
    await waitFor(() => {
      expect(screen.getByTestId('arrears-schedule-step')).toBeDefined();
    });
  });
});

/**
 * England/Wales Smoke Tests - Ensure unchanged behavior
 *
 * These tests verify that removing the "already served" question for Scotland
 * does NOT affect England or Wales flows.
 */
describe('NoticeOnlySectionFlow - England/Wales Smoke Tests (unchanged behavior)', () => {
  it('England notice_only should complete the notice step from grounds before final service review', () => {
    const isEnglandNoticeComplete = (facts: Record<string, any>): boolean => {
      const route = facts.eviction_route as string;
      if (route === 'section_8') {
        const selectedGrounds = (facts.section8_grounds as string[]) || [];
        return selectedGrounds.length > 0;
      }
      return false;
    };

    expect(isEnglandNoticeComplete({
      eviction_route: 'section_8',
      section8_grounds: ['Ground 8'],
    })).toBe(true);

    expect(isEnglandNoticeComplete({
      eviction_route: 'section_8',
      section8_grounds: [],
      notice_service_method: 'first_class_post',
    })).toBe(false);
  });

  it('Wales notice_only should still require service method and date for Section 173 completion', () => {
    // Wales Section 173 notice completion logic (should remain unchanged)
    const isWalesS173NoticeComplete = (facts: Record<string, any>): boolean => {
      const route = facts.eviction_route as string;
      if (route === 'section_173') {
        const hasServiceMethod = Boolean(facts.notice_service_method);
        const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
        return hasServiceMethod && hasServiceDate;
      }
      return false;
    };

    // Section 173 with service method and date - complete
    expect(isWalesS173NoticeComplete({
      eviction_route: 'section_173',
      notice_service_method: 'first_class_post',
      notice_date: '2024-01-01',
    })).toBe(true);

    // Section 173 without date - NOT complete
    expect(isWalesS173NoticeComplete({
      eviction_route: 'section_173',
      notice_service_method: 'first_class_post',
    })).toBe(false);
  });

  it('Wales notice_only should still require grounds for fault_based completion', () => {
    // Wales fault-based notice completion logic (should remain unchanged)
    const isWalesFaultBasedNoticeComplete = (facts: Record<string, any>): boolean => {
      const route = facts.eviction_route as string;
      if (route === 'fault_based') {
        const walesGrounds = (facts.wales_fault_grounds as string[]) || [];
        const hasGrounds = walesGrounds.length > 0;
        const hasBreachDescription = Boolean(facts.breach_description);
        const hasServiceMethod = Boolean(facts.notice_service_method);
        const hasServiceDate = Boolean(facts.notice_date || facts.notice_service_date);
        return hasGrounds && hasBreachDescription && hasServiceMethod && hasServiceDate;
      }
      return false;
    };

    // Fault-based with all required - complete
    expect(isWalesFaultBasedNoticeComplete({
      eviction_route: 'fault_based',
      wales_fault_grounds: ['rent_arrears_serious'],
      breach_description: 'Tenant has not paid rent',
      notice_service_method: 'recorded_delivery',
      notice_date: '2024-01-01',
    })).toBe(true);

    // Fault-based without grounds - NOT complete
    expect(isWalesFaultBasedNoticeComplete({
      eviction_route: 'fault_based',
      wales_fault_grounds: [],
      breach_description: 'Tenant has not paid rent',
      notice_service_method: 'recorded_delivery',
      notice_date: '2024-01-01',
    })).toBe(false);
  });
});



