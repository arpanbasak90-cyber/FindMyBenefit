import { Badge } from '@/components/ui';
import type { CriterionAssessment, EligibilityBreakdown as BreakdownRow, MatchResult } from '@/types';

const ASSESSMENT_BADGE: Record<
  CriterionAssessment,
  { label: string; variant: 'success' | 'primary' | 'warning' | 'neutral' | 'error' }
> = {
  matched: { label: 'Matched', variant: 'success' },
  'not-met': { label: 'Not Matched', variant: 'error' },
  'missing-info': { label: 'Information Missing', variant: 'primary' },
  'needs-verification': { label: 'Needs Verification', variant: 'warning' },
  'not-available': { label: 'Not Available', variant: 'neutral' },
};

export interface EligibilityBreakdownProps {
  match: MatchResult;
  breakdownOverride?: BreakdownRow[];
}

export function EligibilityBreakdown({ match, breakdownOverride }: EligibilityBreakdownProps) {
  const rows = breakdownOverride ?? match.breakdown;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Requirement-by-Requirement Table */}
      <div className="flex flex-col gap-gutter-sm">
        <h3 className="font-headline text-headline-sm text-brand-navy">
          Requirement-by-Requirement Breakdown
        </h3>
        <div className="overflow-x-auto border border-light-outline-variant rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-3 px-4 font-label text-label-sm text-brand-navy">
                  Eligibility Requirement
                </th>
                <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Your Profile</th>
                <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Assessment</th>
                <th className="py-3 px-4 font-label text-label-sm text-brand-navy">Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
              {rows.map((row) => {
                const badge = ASSESSMENT_BADGE[row.assessment];
                return (
                  <tr key={row.id} className="bg-light-surface-container-lowest">
                    <td className="py-3 px-4 font-medium text-brand-navy">{row.requirement}</td>
                    <td
                      className={`py-3 px-4 ${
                        row.assessment === 'missing-info'
                          ? 'text-light-primary'
                          : 'text-brand-navy'
                      }`}
                    >
                      {row.userProfileValue}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">{row.explanation}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Why does this opportunity match you? */}
      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
        <h3 className="font-headline text-headline-sm text-brand-navy">
          Why does this opportunity match you?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-success">
              Matching qualifications
            </span>
            <p className="font-body text-body-sm text-brand-navy">
              {match.matchingQualifications.join(' ')}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-primary">
              Potential missing requirements
            </span>
            <p className="font-body text-body-sm text-brand-navy">
              {match.missingRequirements.length > 0
                ? match.missingRequirements.join(' ')
                : 'No missing requirements detected from listed summary.'}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-brand-navy">Documents to prepare</span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {match.documentsToPrepare.join(', ')}.
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-3 flex flex-col gap-1">
            <span className="font-label text-label-sm text-brand-navy">Recommended next steps</span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {match.recommendedNextSteps.join(' ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
