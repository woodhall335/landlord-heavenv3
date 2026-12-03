import React from 'react';
import type { Section13Findings } from '@/lib/section13/findings';

export function Section13FindingsPanel({ findings, onReview, onUseMedian, marketOnly = false }: {
  findings: Section13Findings;
  onReview: (step: 'proposal' | 'comparables') => void;
  onUseMedian?: () => void;
  marketOnly?: boolean;
}) {
  const actions = marketOnly ? findings.actions.filter(action => action.step === 'comparables') : findings.actions;
  return <section aria-label="Your automatic findings" className="rounded-3xl border border-violet-200 bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-700">Your automatic findings</p>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${marketOnly ? 'bg-violet-50 text-violet-800' : findings.status === 'ready' ? 'bg-emerald-50 text-emerald-800' : findings.status === 'needs_details' ? 'bg-rose-50 text-rose-800' : 'bg-amber-50 text-amber-900'}`}>
        {marketOnly ? 'Market check' : findings.status === 'ready' ? 'Final checks' : findings.status === 'needs_evidence' ? 'Evidence needed' : 'Action needed'}
      </span>
    </div>
    <h2 className="mt-2 text-xl font-semibold text-[#291d38]">{marketOnly ? 'Choose your rent using local evidence' : findings.headline}</h2>
    <div className={`mt-5 grid gap-4 ${marketOnly ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
      {([['Notice timing', findings.timing], ['Proposed rent', findings.market], ['Evidence', findings.evidence]] as const).filter(([title]) => !marketOnly || title !== 'Notice timing').map(([title, text]) =>
        <div key={title} className="rounded-2xl bg-violet-50/60 p-4">
          <h3 className="text-sm font-semibold text-violet-950">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-gray-700">{text}</p>
        </div>)}
    </div>
    {actions.length ? <div className="mt-4 flex flex-wrap gap-3">
      {actions.map(action => <button type="button" key={action.label} onClick={() => onReview(action.step)}
        className="min-h-11 rounded-xl border border-violet-200 px-4 py-2 text-left text-sm font-semibold text-violet-800 hover:bg-violet-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500">{action.label}</button>)}
    </div> : null}
    {onUseMedian && findings.suggestedRentAmount != null ? <button type="button" onClick={onUseMedian}
      className="mt-4 min-h-11 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800">
      Use median: {new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(findings.suggestedRentAmount)} {findings.rentFrequencyLabel}
    </button> : null}
    <details className="mt-4 rounded-xl border border-violet-100 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-violet-950">Read your automatic rent explanation</summary>
      <p className="mt-3 text-sm leading-6 text-gray-700">{findings.rentJustification}</p>
      <p className="mt-2 text-xs text-gray-500">We include this analysis in your supporting report. Review the source listings and add optional notes only where a difference needs explaining.</p>
    </details>
    <p className="mt-4 text-xs leading-5 text-gray-500">These findings update as you edit. We carry the recorded analysis into your supporting documents. Check the evidence and any tribunal directions before using them.</p>
  </section>;
}
