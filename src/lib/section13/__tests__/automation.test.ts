import { describe, expect, it } from 'vitest';
import { createEmptySection13State } from '../facts';
import { applySection13DateRecommendation } from '../automation';

function fixture() {
  const state = createEmptySection13State();
  state.tenancy.tenancyStartDate = '2024-01-01';
  state.proposal.serviceDate = '2026-12-03';
  state.proposal.startDateMode = 'recommended';
  return state;
}

describe('Section 13 recommended dates', () => {
  it('recommends a date and recalculates after service changes without mutating input', () => {
    const state = fixture();
    expect(applySection13DateRecommendation(state).proposal.proposedStartDate).toBe('2027-03-01');
    expect(state.proposal.proposedStartDate).toBeNull();
    state.proposal.serviceDate = '2027-01-03';
    expect(applySection13DateRecommendation(state).proposal.proposedStartDate).toBe('2027-04-01');
  });
  it('preserves deliberate and legacy dates', () => {
    const state = fixture();
    state.proposal.proposedStartDate = '2027-05-01';
    state.proposal.startDateMode = 'custom';
    expect(applySection13DateRecommendation(state)).toBe(state);
    delete state.proposal.startDateMode;
    expect(applySection13DateRecommendation(state)).toBe(state);
  });
  it('clears a stale automatic date when required inputs disappear or history is invalid', () => {
    const state = applySection13DateRecommendation(fixture());
    state.proposal.serviceDate = null;
    expect(applySection13DateRecommendation(state).proposal.proposedStartDate).toBeNull();
    state.proposal.serviceDate = '2026-12-03';
    state.tenancy.lastRentIncreaseDate = '2026-02-31';
    expect(applySection13DateRecommendation(state).proposal.proposedStartDate).toBeNull();
  });
  it('respects the annual increase floor', () => {
    const state = fixture();
    state.tenancy.lastRentIncreaseDate = '2026-06-01';
    expect(applySection13DateRecommendation(state).proposal.proposedStartDate! >= '2027-06-01').toBe(true);
  });
});
