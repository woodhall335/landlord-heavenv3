import { validateSection13StartDate } from './rules';
import type { Section13State } from './types';

/** Only explicitly automatic dates may change; historical and custom dates stay intact. */
export function applySection13DateRecommendation(state: Section13State): Section13State {
  if (state.proposal.startDateMode !== 'recommended') return state;
  const input = {
    tenancyStartDate: state.tenancy.tenancyStartDate,
    currentRentFrequency: state.tenancy.currentRentFrequency,
    serviceDate: state.proposal.serviceDate,
    lastRentIncreaseDate: state.tenancy.lastRentIncreaseDate,
    firstIncreaseAfter2003Date: state.tenancy.firstIncreaseAfter2003Date,
  };
  const candidate = input.tenancyStartDate && input.serviceDate
    ? validateSection13StartDate(input).earliestValidStartDate : null;
  const proposedStartDate = candidate && validateSection13StartDate({ ...input, proposedStartDate: candidate }).isValid
    ? candidate : null;
  return { ...state, proposal: { ...state.proposal, proposedStartDate } };
}
