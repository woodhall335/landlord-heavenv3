import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createEmptySection13State } from '@/lib/section13/facts';
import { Section13WizardFlow } from '@/components/wizard/flows/Section13WizardFlow';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/components/wizard/ReviewIllustration', () => ({ ReviewIllustration: () => null }));
vi.mock('@/components/section13/RentJustificationBuilder', () => ({ RentJustificationBuilder: () => null }));
vi.mock('@/components/wizard/shared/useWizardStepViewTracking', () => ({ useWizardStepViewTracking: () => {} }));
vi.mock('@/lib/analytics', () => ({ trackWizardReviewViewWithAttribution: vi.fn(), trackWizardStepCompleteWithAttribution: vi.fn() }));
vi.mock('@/lib/wizard/wizardAttribution', () => ({ getWizardAttribution: () => ({}), markStepCompleted: () => false }));
vi.mock('@/components/wizard/shared/WizardShellV3', () => ({ WizardShellV3: (props: any) => <main>
  <nav>{props.tabs.map((tab: any) => <button key={tab.id} onClick={tab.onClick}>{tab.label}</button>)}</nav>
  <h1>{props.sectionTitle}</h1>{props.banner}{props.children}<footer>{props.navigation}</footer>
</main> }));

function data() {
  const state = createEmptySection13State();
  Object.assign(state.tenancy, { propertyAddressLine1: '12 Test Road', propertyTownCity: 'Leeds', postcodeRaw: 'LS1 1AA', bedrooms: 2,
    currentRentAmount: 1000, tenancyStartDate: '2024-01-01', tenantNames: ['Test Tenant'] });
  state.comparablesMeta.propertyType = 'flat';
  Object.assign(state.landlord, { landlordName: 'Test Landlord', landlordAddressLine1: '3 Owner Road', landlordTownCity: 'Leeds' });
  Object.assign(state.proposal, { proposedRentAmount: 1200, serviceDate: '2026-12-03', proposedStartDate: '2027-03-01', serviceMethod: 'post' });
  const comparables = [{ id: 'saved-listing', source: 'manual_linked', sourceUrl: 'https://example.com/rental',
    sourceDateKind: 'published', sourceDateValue: '2026-12-01', addressSnippet: 'Saved server listing', bedrooms: 2,
    propertyType: 'Flat', rawRentValue: 1200, rawRentFrequency: 'pcm', monthlyEquivalent: 1200,
    weeklyEquivalent: 276.92, adjustedMonthlyEquivalent: 1200, isManual: true, sortOrder: 0, adjustments: [] }];
  return { state, comparables };
}

describe('Section 13 draft recovery and checkout', () => {
  beforeEach(() => { localStorage.clear(); push.mockReset(); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('lets the landlord keep a higher rent and saves their explanation before checkout', async () => {
    const saved = data();
    saved.comparables = Array.from({ length: 3 }, (_, index) => ({ ...saved.comparables[0],
      id: `higher-${index}`, addressSnippet: `Higher rent listing ${index}`,
      sourceUrl: `https://example.com/higher/${index}`, sortOrder: index,
    }));
    const writes: any[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, options?: any) => {
      if (url.includes('recalculate')) return { ok: true, json: async () => saved };
      if (url.includes('save-step')) writes.push(JSON.parse(options.body));
      return { ok: true, json: async () => ({ paid: false, success: true }) };
    }));
    render(<Section13WizardFlow caseId="higher-rent-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    fireEvent.click(screen.getByRole('button', { name: 'Market evidence', exact: true }));
    const input = screen.getByLabelText('Your proposed rent (per month)');
    expect(input.hasAttribute('max')).toBe(false);
    fireEvent.change(input, { target: { value: '1800' } });
    await screen.findByRole('heading', { name: 'Your rent is above the comparable range' });
    expect(screen.getByText('Explain your proposed rent (optional)').closest('details')?.open).toBe(true);
    fireEvent.change(screen.getByLabelText('Why is this rent appropriate for your property?'),
      { target: { value: 'Larger garden; dated inspection photographs available.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Review & pack choice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to document preview', exact: true }));
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(writes.at(-1).state.proposal.proposedRentAmount).toBe(1800);
    expect(writes.at(-1).state.adjustments.manualJustification).toContain('Larger garden');
  });

  it('allows market research without a target and keeps charges within landlord details', async () => {
    const saved = data();
    saved.state.proposal.proposedRentAmount = null;
    saved.comparables = Array.from({ length: 3 }, (_, index) => ({ ...saved.comparables[0],
      id: `market-${index}`, addressSnippet: `Market listing ${index}`,
      sourceUrl: `https://example.com/rental/${index}`, sortOrder: index,
    }));
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true,
      json: async () => url.includes('recalculate') ? saved : { paid: false, success: true } })));
    render(<Section13WizardFlow caseId="market-first-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    expect((screen.getByLabelText('Target new rent amount (optional)') as HTMLInputElement).required).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Continue', exact: true }));
    await screen.findByRole('heading', { name: 'Choose your new rent' });
    expect(screen.queryByRole('heading', { name: 'Notice timing' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Use guide rent:/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Notice details', exact: true }));
    expect((screen.getByLabelText('New rent amount') as HTMLInputElement).value).toBe('1200');
    expect(screen.queryByRole('button', { name: 'Charges', exact: true })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Landlord', exact: true }));
    await screen.findByText('Bills or charges included in the rent (if any)');
  });

  it('preserves a saved custom date and updates dates only after selecting recommendation', async () => {
    const saved = data();
    saved.state.proposal.proposedStartDate = '2027-05-01';
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true,
      json: async () => url.includes('recalculate') ? saved : { paid: false, success: true } })));
    render(<Section13WizardFlow caseId="date-mode-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    fireEvent.click(screen.getByRole('button', { name: 'Notice details', exact: true }));
    expect((screen.getByLabelText('Start date choice') as HTMLSelectElement).value).toBe('custom');
    expect(screen.getByDisplayValue('2027-05-01')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Start date choice'), { target: { value: 'recommended' } });
    expect(screen.queryByDisplayValue('2027-05-01')).toBeNull();
    fireEvent.change(screen.getByLabelText('Proposed service date'), { target: { value: '2027-01-03' } });
    fireEvent.change(screen.getByLabelText('Start date choice'), { target: { value: 'custom' } });
    expect(screen.getByDisplayValue('2027-04-01')).toBeTruthy();
  });

  it('recovers server listings even when local storage is corrupt and does not overwrite them with an empty list', async () => {
    const saved = data();
    localStorage.setItem('section13-wizard-draft:recovery-case', '{broken');
    const writes: any[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, options?: any) => {
      if (url.includes('recalculate')) return { ok: true, json: async () => saved };
      if (url.includes('save-step')) { writes.push(JSON.parse(options.body)); return { ok: true, json: async () => ({ success: true }) }; }
      return { ok: true, json: async () => ({ paid: false }) };
    }));
    render(<Section13WizardFlow caseId="recovery-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    fireEvent.click(screen.getByRole('button', { name: 'Market evidence' }));
    await screen.findByDisplayValue('Saved server listing');
    await waitFor(() => expect(writes.length).toBeGreaterThan(0), { timeout: 2500 });
    expect(writes.every(write => write.comparables.length === 1)).toBe(true);
  });

  it('stays on the wizard if saving the latest answers before checkout fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('recalculate')) return { ok: true, json: async () => data() };
      if (url.includes('save-step')) return { ok: false, json: async () => ({ error: 'Save unavailable' }) };
      return { ok: true, json: async () => ({ paid: false }) };
    }));
    render(<Section13WizardFlow caseId="checkout-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    fireEvent.click(screen.getByRole('button', { name: 'Review & pack choice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to document preview', exact: true }));
    await screen.findByText('Your latest changes could not be saved. Please retry before continuing.');
    expect(push).not.toHaveBeenCalled();
  });

  it('takes the user back to notice details before checkout when dates are invalid', async () => {
    const saved = data();
    saved.state.proposal.proposedStartDate = '2026-12-04';
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true,
      json: async () => url.includes('recalculate') ? saved : { paid: false, success: true } })));
    render(<Section13WizardFlow caseId="invalid-date-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    fireEvent.click(screen.getByRole('button', { name: 'Review & pack choice' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to document preview', exact: true }));
    await screen.findByRole('heading', { name: 'Tenant and notice details', level: 1 });
    expect(push).not.toHaveBeenCalled();
  });

  it('serialises autosaves so an older request cannot finish after a newer request', async () => {
    const writes: any[] = [];
    let releaseFirst!: () => void;
    const pending = new Promise<void>(resolve => { releaseFirst = resolve; });
    vi.stubGlobal('fetch', vi.fn(async (url: string, options?: any) => {
      if (url.includes('recalculate')) return { ok: true, json: async () => data() };
      if (url.includes('save-step')) {
        writes.push(JSON.parse(options.body));
        if (writes.length === 1) await pending;
        return { ok: true, json: async () => ({ success: true }) };
      }
      return { ok: true, json: async () => ({ paid: false }) };
    }));
    render(<Section13WizardFlow caseId="save-order-case" jurisdiction="england" product="section13_standard" />);
    await screen.findByDisplayValue('12 Test Road');
    await waitFor(() => expect(writes.length).toBe(1), { timeout: 2500 });
    fireEvent.change(screen.getByDisplayValue('Leeds'), { target: { value: 'York' } });
    await new Promise(resolve => setTimeout(resolve, 900));
    expect(writes.length).toBe(1);
    releaseFirst();
    await waitFor(() => expect(writes.length).toBe(2));
    expect(writes[1].state.tenancy.propertyTownCity).toBe('York');
  });
});
