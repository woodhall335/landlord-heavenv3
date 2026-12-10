/**
 * @vitest-environment jsdom
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getCaseFacts } from '@/lib/wizard/facts-client';

vi.mock('@/components/assisted-prep/AssistedPrepCTA', () => ({ AssistedPrepCTA: () => null }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock('@/lib/wizard/facts-client', () => ({
  getCaseFacts: vi.fn().mockResolvedValue({}),
  saveCaseFacts: vi.fn().mockResolvedValue({}),
}));

vi.mock('@/lib/analytics', () => ({
  trackWizardStepCompleteWithAttribution: vi.fn(),
  trackWizardStepViewWithAttribution: vi.fn(),
}));

vi.mock('@/lib/wizard/wizardAttribution', () => ({
  getWizardAttribution: () => ({}),
  markStepCompleted: () => true,
  markStepViewed: () => true,
}));

vi.mock('@/lib/arrears-engine', () => ({
  validateGround8Eligibility: () => ({ is_eligible: true, arrears_in_months: 3, threshold_label: '3 months' }),
}));

vi.mock('@/components/wizard/AskHeavenPanel', () => ({
  AskHeavenPanel: () => <div data-testid="ask-heaven-panel">Ask Heaven Panel</div>,
}));

import { EvictionSectionFlow } from '../EvictionSectionFlow';

const mockedGetCaseFacts = vi.mocked(getCaseFacts);

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', {
    value: vi.fn(),
    writable: true,
  });
});

beforeEach(() => {
  mockedGetCaseFacts.mockResolvedValue({});
});

function escapeStepLabel(label: string): string {
  return label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function stepButtonName(label: string): RegExp {
  return new RegExp(`^(?:\\d+\\s+)?${escapeStepLabel(label)}$`, 'i');
}

function getStepButton(label: string) {
  return screen.getByRole('button', { name: stepButtonName(label) });
}

const englandCompletePackProps = {
  caseId: 'test-complete-pack-england',
  jurisdiction: 'england' as const,
  initialFacts: {
    __meta: { product: 'complete_pack', jurisdiction: 'england' },
    eviction_route: 'section_8',
    landlord_full_name: 'Jane Landlord',
    landlord_address_line1: '1 Owner Road',
    landlord_address_town: 'London',
    landlord_address_postcode: 'SW1A 1AA',
    tenant_full_name: 'Tom Tenant',
    property_address_line1: '2 Example Street',
    property_address_town: 'London',
    property_address_postcode: 'E1 1AA',
    tenancy_start_date: '2024-01-01',
    rent_amount: 950,
    rent_frequency: 'monthly',
    rent_due_day: 1,
    section8_grounds: ['Ground 8 - Serious rent arrears', 'Ground 10 - Some rent arrears'],
    section8_details: 'The tenant has failed to pay rent falling due from January 2026 onwards.',
    notice_already_served: false,
    notice_served_date: '2026-04-20',
    notice_service_method: 'first_class_post',
    notice_service_location: 'usual_residence',
    notice_service_recipient_capacity: 'defendant',
    section_16e_duties_checked: true,
    breathing_space_checked: true,
    tenant_in_breathing_space: false,
    deposit_taken: false,
    epc_served: true,
    how_to_rent_served: true,
    has_gas_appliances: false,
    evidence_bundle_ready: true,
    communication_timeline: {
      total_attempts: 3,
      tenant_responsiveness: 'limited',
      log: '10 January 2026: reminder sent. 24 January 2026: chase call. 7 February 2026: final warning sent.',
    },
    tenant_disputes_claim: false,
    disrepair_complaints: false,
    previous_court_proceedings: false,
    tenant_vulnerability: false,
    tenant_counterclaim_likely: false,
    payment_plan_offered: false,
    benefit_type: 'none',
    arrears_items: [
      {
        period_start: '2026-01-01',
        period_end: '2026-01-31',
        rent_due: 950,
        rent_paid: 0,
        amount_owed: 950,
      },
      {
        period_start: '2026-02-01',
        period_end: '2026-02-28',
        rent_due: 950,
        rent_paid: 0,
        amount_owed: 950,
      },
      {
        period_start: '2026-03-01',
        period_end: '2026-03-31',
        rent_due: 950,
        rent_paid: 0,
        amount_owed: 950,
      },
    ],
    total_arrears: 2850,
    arrears_at_notice_date: 2850,
    court_name: 'Central London County Court',
    signatory_name: 'Jane Landlord',
    signature_date: '2026-04-26',
  },
};

describe('EvictionSectionFlow - England complete pack', () => {
  it('shows the complete-pack shell title and key court-ready steps', async () => {
    render(<EvictionSectionFlow {...englandCompletePackProps} />);

    await screen.findByRole('heading', { name: /Landlord and tenant/i });
    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();
    expect(screen.queryByText(/Pick the main reason you need possession/i)).toBeNull();
    expect(screen.queryByRole('region', { name: /Section 8 eviction journey timeline/i })).toBeNull();
    expect(screen.queryByRole('button', { name: stepButtonName("What's going on?") })).toBeNull();
    expect(getStepButton('Landlord and tenant')).toBeDefined();
    expect(getStepButton('Tenancy and rent')).toBeDefined();
    expect(getStepButton('Grounds and service')).toBeDefined();
    expect(getStepButton('Rent arrears')).toBeDefined();
    expect(getStepButton('Court evidence')).toBeDefined();
    expect(getStepButton('Court and signing')).toBeDefined();
    expect(getStepButton('Review and download')).toBeDefined();
  });

  it('surfaces the court-pack evidence and claim assembly checkpoints', async () => {
    render(<EvictionSectionFlow {...englandCompletePackProps} />);

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(screen.getAllByText(/Step 1 of 8/i).length).toBeGreaterThan(0);
    expect(getStepButton('Court and signing')).toBeDefined();
    expect(getStepButton('Review and download')).toBeDefined();
    expect(screen.getAllByTestId('ask-heaven-panel').length).toBeGreaterThan(0);
  });

  it('auto-seeds England to the Section 8 route when older complete-pack facts have no route', async () => {
    render(
      <EvictionSectionFlow
        caseId="test-complete-pack-route-seed"
        jurisdiction="england"
        initialFacts={{
          __meta: { product: 'complete_pack', jurisdiction: 'england' },
        }}
      />
    );

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();
    expect(screen.queryByRole('button', { name: stepButtonName("What's going on?") })).toBeNull();
    expect(getStepButton('Grounds and service')).toBeDefined();
  });

  it('skips ground details for arrears-only complete-pack cases', async () => {
    render(<EvictionSectionFlow {...englandCompletePackProps} />);

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(screen.queryByRole('button', { name: stepButtonName('Ground evidence') })).toBeNull();
    expect(getStepButton('Rent arrears')).toBeDefined();
  });

  it('shows ground details and skips arrears for specialist-only complete-pack cases', async () => {
    render(
      <EvictionSectionFlow
        {...englandCompletePackProps}
        initialFacts={{
          ...englandCompletePackProps.initialFacts,
          section8_grounds: ['Ground 1A - Sale of dwelling house'],
          section8_details: 'The landlord intends to sell the dwelling-house and has instructed agents.',
          arrears_items: [],
          total_arrears: 0,
          arrears_at_notice_date: 0,
        }}
      />
    );

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(screen.queryByRole('button', { name: stepButtonName('Rent arrears') })).toBeNull();
  });

  it('shows ground details for non-arrears breach complete-pack cases', async () => {
    render(
      <EvictionSectionFlow
        {...englandCompletePackProps}
        initialFacts={{
          ...englandCompletePackProps.initialFacts,
          section8_grounds: ['Ground 12 - Breach of tenancy'],
          section8_details: 'The tenant has kept a dog without consent.',
          arrears_items: [],
          total_arrears: 0,
          arrears_at_notice_date: 0,
        }}
      />
    );

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(screen.queryByRole('button', { name: stepButtonName('Rent arrears') })).toBeNull();
  });

  it('shows both ground details and arrears for mixed complete-pack cases', async () => {
    render(
      <EvictionSectionFlow
        {...englandCompletePackProps}
        initialFacts={{
          ...englandCompletePackProps.initialFacts,
          section8_grounds: ['Ground 8 - Serious rent arrears', 'Ground 1A - Sale of dwelling house'],
        }}
      />
    );

    await screen.findByRole('heading', { name: /Landlord and tenant/i });

    expect(getStepButton('Ground evidence')).toBeDefined();
    expect(getStepButton('Rent arrears')).toBeDefined();
  });

  it('review step keeps the readiness summary and issue lists for the England court pack', async () => {
    const user = userEvent.setup();

    render(<EvictionSectionFlow {...englandCompletePackProps} />);

    await screen.findByRole('heading', { name: /Landlord and tenant/i });
    await user.click(getStepButton('Review and download'));

    await screen.findByText(/This pack is ready for document preview|You still need to fix a few things before this pack is ready/i);
    expect(screen.getByText(/Final notice service details/i)).toBeDefined();
    expect(screen.getByText(/What must be fixed before you continue/i)).toBeDefined();
    expect(screen.getByText(/What could slow things down later/i)).toBeDefined();
    expect(screen.getByText(/Sections in this pack/i)).toBeDefined();
    expect(screen.queryByRole('button', { name: /Continue to generate the complete pack/i })).toBeNull();
  });

  it('keeps the generated notice step on grounds only before final service review', async () => {
    const user = userEvent.setup();

    render(<EvictionSectionFlow {...englandCompletePackProps} />);

    await screen.findByRole('heading', { name: /Landlord and tenant/i });
    await user.click(getStepButton('Grounds and service'));

    expect(screen.getByText(/Form 3A notice grounds/i)).toBeDefined();
    expect(screen.queryByText(/Notice details - Step/i)).toBeNull();
    expect(screen.queryByText(/Notice Service Details/i)).toBeNull();
    expect(screen.queryByText(/Notice Will Be Generated/i)).toBeNull();
  });

  it('opens court evidence and scrolls to an exact complete-pack blocker field', async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });

    render(
      <EvictionSectionFlow
        {...englandCompletePackProps}
        initialStep="evidence"
        initialFocusField="tenant_in_breathing_space"
        initialFacts={{
          ...englandCompletePackProps.initialFacts,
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

  it('upgrades a Stage 1 case into the first incomplete court-only step instead of restarting the flow', async () => {
    const user = userEvent.setup();

    mockedGetCaseFacts.mockResolvedValueOnce({
      __meta: { product: 'notice_only', jurisdiction: 'england' },
      eviction_route: 'section_8',
      landlord_full_name: 'Jane Landlord',
      landlord_address_line1: '1 Owner Road',
      landlord_address_town: 'London',
      landlord_address_postcode: 'SW1A 1AA',
      tenant_full_name: 'Tom Tenant',
      property_address_line1: '2 Example Street',
      property_address_town: 'London',
      property_address_postcode: 'E1 1AA',
      tenancy_start_date: '2024-01-01',
      rent_amount: 950,
      rent_frequency: 'monthly',
      rent_due_day: 1,
      section8_grounds: ['Ground 8 - Serious rent arrears'],
      section8_details: 'The tenant has failed to pay rent.',
      notice_served_date: '2026-04-20',
      notice_service_method: 'first_class_post',
      notice_service_location: 'usual_residence',
      notice_service_recipient_capacity: 'defendant',
      arrears_items: [
        {
          period_start: '2026-01-01',
          period_end: '2026-01-31',
          rent_due: 950,
          rent_paid: 0,
          amount_owed: 950,
        },
      ],
    });

    render(
      <EvictionSectionFlow
        caseId="upgrade-stage1-to-stage2"
        jurisdiction="england"
        upgradeFromNoticeOnly
      />
    );

    await screen.findByText(/Stage 1 upgraded into Stage 2/i);
    expect(screen.getByText(/court-only sections are already complete|You still need to complete:/i)).toBeDefined();
    expect(getStepButton('Court evidence')).toHaveAttribute('aria-current', 'step');
    expect(screen.queryByText(/Choose the main reason you need possession/i)).toBeNull();

    await user.click(getStepButton('Grounds and service'));
    expect(screen.getByText(/Have you already served a valid notice on the tenant/i)).toBeDefined();
    expect(screen.getByRole('radio', { name: /No, I need to generate a notice/i })).toBeChecked();
  });
});

