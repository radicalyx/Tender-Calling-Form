import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import {
  ContractTerms,
  ContractType,
  LocalPdfAttachment,
  TechnicalScheduleItem,
} from '../../types/tender';
import {
  CURRENCY_OPTIONS,
  INSURANCE_PRESETS,
  createEmptyInsurance,
} from '../../schema/tenderSchema';
import { FieldWrapper, baseInputClass } from '../FormControls';

interface TermsSchedulesSectionProps {
  contractTerms: ContractTerms;
  schedules: TechnicalScheduleItem[];
  contractType: ContractType;
  attachments: LocalPdfAttachment[];
  onChangeTerms: (next: ContractTerms) => void;
  onChangeSchedules: (next: TechnicalScheduleItem[]) => void;
  errors: Record<string, string>;
}

export const TermsSchedulesSection: React.FC<TermsSchedulesSectionProps> = ({
  contractTerms,
  schedules,
  contractType,
  attachments,
  onChangeTerms,
  onChangeSchedules,
  errors,
}) => {
  const [showAdditionalClauses, setShowAdditionalClauses] = useState(false);
  const [showSchedulesChecklist, setShowSchedulesChecklist] = useState(
    schedules.some((s) => s.applicable === 'Applicable')
  );

  const update = <K extends keyof ContractTerms>(key: K, val: ContractTerms[K]) => {
    onChangeTerms({ ...contractTerms, [key]: val });
  };

  const addInsurance = (preset?: (typeof INSURANCE_PRESETS)[number]) => {
    update('clause22_1_insurances', [
      ...contractTerms.clause22_1_insurances,
      createEmptyInsurance(preset),
    ]);
  };

  const updateInsurance = (
    idx: number,
    patch: Partial<ContractTerms['clause22_1_insurances'][number]>
  ) => {
    update(
      'clause22_1_insurances',
      contractTerms.clause22_1_insurances.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      )
    );
  };

  const removeInsurance = (idx: number) => {
    update(
      'clause22_1_insurances',
      contractTerms.clause22_1_insurances.filter((_, i) => i !== idx)
    );
  };

  const toggleSchedule = (key: TechnicalScheduleItem['key'], checked: boolean) => {
    onChangeSchedules(
      schedules.map((s) =>
        s.key === key
          ? { ...s, applicable: checked ? 'Applicable' : 'Not applicable' }
          : s
      )
    );
  };

  const updateScheduleDetails = (key: TechnicalScheduleItem['key'], details: string) => {
    onChangeSchedules(
      schedules.map((s) => (s.key === key ? { ...s, details } : s))
    );
  };

  const toggleScheduleAttachment = (key: TechnicalScheduleItem['key'], attId: string) => {
    const item = schedules.find((s) => s.key === key);
    if (!item) return;
    const exists = item.attachmentIds.includes(attId);
    onChangeSchedules(
      schedules.map((s) =>
        s.key === key
          ? {
              ...s,
              attachmentIds: exists
                ? s.attachmentIds.filter((x) => x !== attId)
                : [...s.attachmentIds, attId],
            }
          : s
      )
    );
  };

  const visibleSchedules = schedules.filter(
    (s) => !(contractType === 'Ad-hoc Works' && s.termOnly)
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          3. Commercial Terms &amp; Schedules
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Only key commercial terms are shown upfront. Optional securities and less-common
          clauses stay tucked away unless you turn them on.
        </p>
      </div>

      {/* Essential Terms */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">Essential Contract Terms</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldWrapper
            id="ct-13-1-type"
            clauseRef="Cl. 13.1"
            label="Payment Terms"
            required
            error={errors.clause13_1_paymentType}
          >
            <select
              id="ct-13-1-type"
              value={contractTerms.clause13_1_paymentType}
              onChange={(e) =>
                update(
                  'clause13_1_paymentType',
                  e.target.value as ContractTerms['clause13_1_paymentType']
                )
              }
              className={baseInputClass(Boolean(errors.clause13_1_paymentType))}
            >
              <option value="">Select payment cycle...</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Milestone / Progress">Milestone / Progress</option>
              <option value="Lump Sum on Completion">Lump Sum on Completion</option>
              <option value="Other">Other</option>
            </select>
          </FieldWrapper>

          <FieldWrapper
            id="ct-13-1-details"
            label="Invoicing / Credit Notes (Optional)"
          >
            <input
              id="ct-13-1-details"
              type="text"
              value={contractTerms.clause13_1_frequencyDetails}
              onChange={(e) => update('clause13_1_frequencyDetails', e.target.value)}
              placeholder="e.g., Monthly in arrears, 30 days credit"
              className={baseInputClass()}
            />
          </FieldWrapper>

          <FieldWrapper
            id="ct-6-3"
            clauseRef="Cl. 6.3"
            label="bizSAFE Level 3 Required?"
            required
            error={errors.clause6_3_bizSafeRequired}
          >
            <select
              id="ct-6-3"
              value={contractTerms.clause6_3_bizSafeRequired}
              onChange={(e) =>
                update(
                  'clause6_3_bizSafeRequired',
                  e.target.value as ContractTerms['clause6_3_bizSafeRequired']
                )
              }
              className={baseInputClass(Boolean(errors.clause6_3_bizSafeRequired))}
            >
              <option value="">Select...</option>
              <option value="Yes">Yes — bizSAFE Level 3 or equivalent</option>
              <option value="No">No</option>
              <option value="Not applicable">Not applicable</option>
            </select>
          </FieldWrapper>

          <FieldWrapper
            id="ct-13-7"
            clauseRef="Cl. 13.7"
            label="SOP Act Applicable?"
          >
            <select
              id="ct-13-7"
              value={contractTerms.clause13_7_sopApplicable}
              onChange={(e) =>
                update(
                  'clause13_7_sopApplicable',
                  e.target.value as ContractTerms['clause13_7_sopApplicable']
                )
              }
              className={baseInputClass()}
            >
              <option value="">Select (optional)...</option>
              <option value="Applicable">Yes — SOP Act applies</option>
              <option value="Not applicable">Not applicable</option>
            </select>
          </FieldWrapper>

          <FieldWrapper
            id="ct-18-app"
            clauseRef="Cl. 18 & 18.1"
            label="Maintenance / Defects Liability Period"
          >
            <div className="flex gap-2">
              <select
                id="ct-18-app"
                value={contractTerms.clause18_maintenanceApplicable}
                onChange={(e) =>
                  update(
                    'clause18_maintenanceApplicable',
                    e.target.value as ContractTerms['clause18_maintenanceApplicable']
                  )
                }
                className={baseInputClass()}
              >
                <option value="">Select...</option>
                <option value="Applicable">Applicable</option>
                <option value="Not applicable">Not applicable</option>
              </select>
              {contractTerms.clause18_maintenanceApplicable === 'Applicable' && (
                <>
                  <input
                    aria-label="Maintenance duration value"
                    type="number"
                    min="0"
                    step="1"
                    value={contractTerms.clause18_1_durationValue}
                    onChange={(e) => update('clause18_1_durationValue', e.target.value)}
                    placeholder="12"
                    className={`${baseInputClass(Boolean(errors.clause18_1_durationValue))} w-20 font-mono tabular-nums`}
                  />
                  <select
                    aria-label="Maintenance duration unit"
                    value={contractTerms.clause18_1_durationUnit}
                    onChange={(e) =>
                      update(
                        'clause18_1_durationUnit',
                        e.target.value as ContractTerms['clause18_1_durationUnit']
                      )
                    }
                    className={`${baseInputClass()} w-28`}
                  >
                    <option value="months">Months</option>
                    <option value="days">Days</option>
                    <option value="years">Years</option>
                  </select>
                </>
              )}
            </div>
          </FieldWrapper>

          <FieldWrapper
            id="ct-33-app"
            clauseRef="Cl. 33"
            label="Option to Renew"
          >
            <select
              id="ct-33-app"
              value={contractTerms.clause33_applicable}
              onChange={(e) =>
                update(
                  'clause33_applicable',
                  e.target.value as ContractTerms['clause33_applicable']
                )
              }
              className={baseInputClass()}
            >
              <option value="">Select...</option>
              <option value="Applicable">Applicable (specify below)</option>
              <option value="Not applicable">Not applicable</option>
            </select>
          </FieldWrapper>

          {contractTerms.clause33_applicable === 'Applicable' && (
            <>
              <FieldWrapper id="ct-33-dur" label="Renewal Duration">
                <input
                  id="ct-33-dur"
                  type="text"
                  value={contractTerms.clause33_renewalDuration}
                  onChange={(e) => update('clause33_renewalDuration', e.target.value)}
                  placeholder="e.g., Option to extend 1 + 1 year"
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <FieldWrapper
                id="ct-33-notice"
                label="Renewal Notice Wording (Review Internally)"
              >
                <input
                  id="ct-33-notice"
                  type="text"
                  value={contractTerms.clause33_noticeRequirements}
                  onChange={(e) => update('clause33_noticeRequirements', e.target.value)}
                  placeholder="e.g., 2 months written notice before expiry"
                  className={baseInputClass()}
                />
              </FieldWrapper>
            </>
          )}

          {/* Termination Notice */}
          <FieldWrapper
            id="ct-25-1-val"
            clauseRef="Cl. 25.1"
            label="Employer Termination Notice"
            error={errors.clause25_1_noticeValue}
          >
            <div className="flex gap-2">
              <input
                id="ct-25-1-val"
                type="number"
                min="0"
                step="1"
                value={contractTerms.clause25_1_noticeValue}
                onChange={(e) => update('clause25_1_noticeValue', e.target.value)}
                placeholder="e.g., 30"
                className={`${baseInputClass(Boolean(errors.clause25_1_noticeValue))} font-mono tabular-nums`}
              />
              <select
                aria-label="Employer termination notice unit"
                value={contractTerms.clause25_1_noticeUnit}
                onChange={(e) =>
                  update(
                    'clause25_1_noticeUnit',
                    e.target.value as ContractTerms['clause25_1_noticeUnit']
                  )
                }
                className={`${baseInputClass()} w-32`}
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </select>
            </div>
          </FieldWrapper>

          <FieldWrapper
            id="ct-26-1-val"
            clauseRef="Cl. 26.1"
            label="Vendor Termination Notice"
            error={errors.clause26_1_noticeValue}
          >
            <div className="flex gap-2">
              <input
                id="ct-26-1-val"
                type="number"
                min="0"
                step="1"
                value={contractTerms.clause26_1_noticeValue}
                onChange={(e) => update('clause26_1_noticeValue', e.target.value)}
                placeholder="e.g., 60"
                className={`${baseInputClass(Boolean(errors.clause26_1_noticeValue))} font-mono tabular-nums`}
              />
              <select
                aria-label="Vendor termination notice unit"
                value={contractTerms.clause26_1_noticeUnit}
                onChange={(e) =>
                  update(
                    'clause26_1_noticeUnit',
                    e.target.value as ContractTerms['clause26_1_noticeUnit']
                  )
                }
                className={`${baseInputClass()} w-32`}
              >
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </select>
            </div>
          </FieldWrapper>
        </div>
      </div>

      {/* Financial Securities & Insurance (Compact Opt-in Toggles) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Securities, Liquidated Damages &amp; Insurance
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Tick only what applies to this tender; unchecked items automatically export as
            Not applicable.
          </p>
        </div>

        <div className="space-y-4 divide-y divide-slate-100">
          {/* Retention Cl. 13.2 */}
          <div className="pt-1 space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={!contractTerms.clause13_2_notApplicable}
                onChange={(e) => update('clause13_2_notApplicable', !e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>
                Retention Sum Applies{' '}
                <span className="font-mono text-blue-700 font-medium">(Cl. 13.2)</span>
              </span>
            </label>
            {!contractTerms.clause13_2_notApplicable && (
              <div className="max-w-xs">
                <FieldWrapper
                  id="ct-13-2-pct"
                  label="Retention Rate (%)"
                  error={errors.clause13_2_retentionRatePct}
                >
                  <input
                    id="ct-13-2-pct"
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={contractTerms.clause13_2_retentionRatePct}
                    onChange={(e) => update('clause13_2_retentionRatePct', e.target.value)}
                    placeholder="e.g., 5"
                    className={`${baseInputClass(Boolean(errors.clause13_2_retentionRatePct))} font-mono tabular-nums`}
                  />
                </FieldWrapper>
              </div>
            )}
          </div>

          {/* Performance Bond Cl. 20.1 & 20.3 */}
          <div className="pt-3 space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={!contractTerms.clause20_1_notApplicable}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  onChangeTerms({
                    ...contractTerms,
                    clause20_1_notApplicable: !enabled,
                    clause20_3_notApplicable: !enabled,
                  });
                }}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>
                Performance Bond Required{' '}
                <span className="font-mono text-blue-700 font-medium">
                  (Cl. 20.1 &amp; 20.3)
                </span>
              </span>
            </label>
            {!contractTerms.clause20_1_notApplicable && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FieldWrapper id="ct-20-1-basis" label="Basis">
                  <select
                    id="ct-20-1-basis"
                    value={contractTerms.clause20_1_quantumBasis}
                    onChange={(e) =>
                      update(
                        'clause20_1_quantumBasis',
                        e.target.value as ContractTerms['clause20_1_quantumBasis']
                      )
                    }
                    className={baseInputClass()}
                  >
                    <option value="percentage">% of Contract Sum</option>
                    <option value="fixed">Fixed Amount ({contractTerms.clause20_1_currency})</option>
                  </select>
                </FieldWrapper>
                <FieldWrapper
                  id="ct-20-1-val"
                  label={
                    contractTerms.clause20_1_quantumBasis === 'percentage'
                      ? 'Bond (%)'
                      : 'Bond Amount'
                  }
                  error={errors.clause20_1_quantumValue}
                >
                  <input
                    id="ct-20-1-val"
                    type="number"
                    min="0"
                    step="0.5"
                    value={contractTerms.clause20_1_quantumValue}
                    onChange={(e) => update('clause20_1_quantumValue', e.target.value)}
                    placeholder={
                      contractTerms.clause20_1_quantumBasis === 'percentage'
                        ? 'e.g., 5'
                        : 'e.g., 10000'
                    }
                    className={`${baseInputClass(Boolean(errors.clause20_1_quantumValue))} font-mono tabular-nums`}
                  />
                </FieldWrapper>
                <FieldWrapper id="ct-20-3-val" label="Bond Duration (Cl. 20.3)">
                  <input
                    id="ct-20-3-val"
                    type="text"
                    value={contractTerms.clause20_3_duration}
                    onChange={(e) => update('clause20_3_duration', e.target.value)}
                    placeholder="e.g., Contract + 3 months"
                    className={baseInputClass()}
                  />
                </FieldWrapper>
              </div>
            )}
          </div>

          {/* Liquidated Damages Cl. 21.1 */}
          <div className="pt-3 space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={!contractTerms.clause21_1_notApplicable}
                onChange={(e) => update('clause21_1_notApplicable', !e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-blue-700"
              />
              <span>
                Liquidated Damages Apply{' '}
                <span className="font-mono text-blue-700 font-medium">(Cl. 21.1)</span>
              </span>
            </label>
            {!contractTerms.clause21_1_notApplicable && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <FieldWrapper
                  id="ct-21-1-amt"
                  label={`Amount (${contractTerms.clause21_1_currency || 'SGD'})`}
                  error={errors.clause21_1_amount}
                >
                  <input
                    id="ct-21-1-amt"
                    type="number"
                    min="0"
                    step="1"
                    value={contractTerms.clause21_1_amount}
                    onChange={(e) => update('clause21_1_amount', e.target.value)}
                    placeholder="e.g., 500"
                    className={`${baseInputClass(Boolean(errors.clause21_1_amount))} font-mono tabular-nums`}
                  />
                </FieldWrapper>
                <FieldWrapper id="ct-21-1-basis" label="Basis">
                  <select
                    id="ct-21-1-basis"
                    value={contractTerms.clause21_1_basis}
                    onChange={(e) =>
                      update(
                        'clause21_1_basis',
                        e.target.value as ContractTerms['clause21_1_basis']
                      )
                    }
                    className={baseInputClass()}
                  >
                    <option value="">Select basis...</option>
                    <option value="Per calendar day">Per calendar day</option>
                    <option value="Per week">Per week</option>
                    <option value="Per incident / SLA breach">Per incident / SLA breach</option>
                    <option value="Other">Other</option>
                  </select>
                </FieldWrapper>
                <FieldWrapper id="ct-21-1-cap" label="Cap">
                  <input
                    id="ct-21-1-cap"
                    type="text"
                    value={contractTerms.clause21_1_cap}
                    onChange={(e) => update('clause21_1_cap', e.target.value)}
                    placeholder="e.g., 10% of contract sum"
                    className={baseInputClass()}
                  />
                </FieldWrapper>
              </div>
            )}
          </div>

          {/* Insurance Cl. 22.1 with 1-click presets */}
          <div className="pt-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                Required Insurances{' '}
                <span className="font-mono text-blue-700 font-medium">(Cl. 22.1)</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {INSURANCE_PRESETS.map((preset) => (
                  <button
                    key={preset.type}
                    type="button"
                    onClick={() => addInsurance(preset)}
                    className="rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    + {preset.type.split(' (')[0]}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => addInsurance()}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  Custom
                </button>
              </div>
            </div>

            {contractTerms.clause22_1_insurances.length === 0 ? (
              <p className="text-xs text-slate-500">
                Click a quick preset above to add standard insurance policies.
              </p>
            ) : (
              <div className="space-y-2.5">
                {contractTerms.clause22_1_insurances.map((ins, idx) => {
                  const amtErr = errors[`clause22_1_insurances.${idx}.coverageAmount`];
                  return (
                    <div
                      key={ins.id}
                      className="grid grid-cols-1 md:grid-cols-12 gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 items-start"
                    >
                      <div className="md:col-span-4">
                        <FieldWrapper id={`ins-type-${ins.id}`} label="Policy Type">
                          <input
                            id={`ins-type-${ins.id}`}
                            type="text"
                            value={ins.type}
                            onChange={(e) => updateInsurance(idx, { type: e.target.value })}
                            placeholder="e.g., Public Liability"
                            className={baseInputClass()}
                          />
                        </FieldWrapper>
                      </div>
                      <div className="md:col-span-2">
                        <FieldWrapper id={`ins-cur-${ins.id}`} label="Curr">
                          <select
                            id={`ins-cur-${ins.id}`}
                            value={ins.currency}
                            onChange={(e) => updateInsurance(idx, { currency: e.target.value })}
                            className={baseInputClass()}
                          >
                            {CURRENCY_OPTIONS.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </FieldWrapper>
                      </div>
                      <div className="md:col-span-3">
                        <FieldWrapper
                          id={`ins-amt-${ins.id}`}
                          label="Coverage"
                          error={amtErr}
                        >
                          <input
                            id={`ins-amt-${ins.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={ins.coverageAmount}
                            onChange={(e) =>
                              updateInsurance(idx, { coverageAmount: e.target.value })
                            }
                            placeholder="e.g., 2000000"
                            className={`${baseInputClass(Boolean(amtErr))} font-mono tabular-nums`}
                          />
                        </FieldWrapper>
                      </div>
                      <div className="md:col-span-2">
                        <FieldWrapper id={`ins-rem-${ins.id}`} label="Remarks">
                          <input
                            id={`ins-rem-${ins.id}`}
                            type="text"
                            value={ins.remarks}
                            onChange={(e) => updateInsurance(idx, { remarks: e.target.value })}
                            className={baseInputClass()}
                          />
                        </FieldWrapper>
                      </div>
                      <div className="md:col-span-1 flex md:justify-end md:pt-6">
                        <button
                          type="button"
                          onClick={() => removeInsurance(idx)}
                          aria-label={`Remove insurance ${idx + 1}`}
                          className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Additional Standard Clauses (7.1, 10.1, 12.1, 12.2.4, 14, 17, 19) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <button
          type="button"
          onClick={() => setShowAdditionalClauses((v) => !v)}
          className="w-full flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Additional Standard Clauses (Optional)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Programme deadline (Cl. 7.1), Warranties (Cl. 10.1 / 19), Variations &amp; O&amp;P %
              (Cl. 12.1 / 12.2.4), Site Control (Cl. 14), Completion Certificate (Cl. 17).
            </p>
          </div>
          {showAdditionalClauses ? (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showAdditionalClauses && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 pt-5">
            <FieldWrapper
              id="ct-7-1-val"
              clauseRef="Cl. 7.1"
              label="Programme Submission Deadline"
              error={errors.clause7_1_deadlineValue}
            >
              <div className="flex gap-2">
                <input
                  id="ct-7-1-val"
                  type="number"
                  min="0"
                  step="1"
                  value={contractTerms.clause7_1_deadlineValue}
                  onChange={(e) =>
                    onChangeTerms({
                      ...contractTerms,
                      clause7_1_deadlineValue: e.target.value,
                      clause7_1_notApplicable: !e.target.value.trim(),
                    })
                  }
                  placeholder="Leave blank if N/A (e.g., 14)"
                  className={`${baseInputClass(Boolean(errors.clause7_1_deadlineValue))} font-mono tabular-nums`}
                />
                <select
                  aria-label="Programme deadline unit"
                  value={contractTerms.clause7_1_deadlineUnit}
                  onChange={(e) =>
                    update(
                      'clause7_1_deadlineUnit',
                      e.target.value as ContractTerms['clause7_1_deadlineUnit']
                    )
                  }
                  className={`${baseInputClass()} w-28`}
                >
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                </select>
              </div>
            </FieldWrapper>

            <FieldWrapper
              id="ct-12-2-4-pct"
              clauseRef="Cl. 12.2.4"
              label="Overheads & Profits (%)"
              error={errors.clause12_2_4_overheadProfitPct}
            >
              <input
                id="ct-12-2-4-pct"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={contractTerms.clause12_2_4_overheadProfitPct}
                onChange={(e) =>
                  onChangeTerms({
                    ...contractTerms,
                    clause12_2_4_overheadProfitPct: e.target.value,
                    clause12_2_4_notApplicable: !e.target.value.trim(),
                  })
                }
                placeholder="Leave blank if N/A (e.g., 10)"
                className={`${baseInputClass(Boolean(errors.clause12_2_4_overheadProfitPct))} font-mono tabular-nums`}
              />
            </FieldWrapper>

            <FieldWrapper
              id="ct-19-dur"
              clauseRef="Cl. 19"
              label="Warranty Period"
              error={errors.clause19_durationValue}
            >
              <div className="flex gap-2">
                <input
                  id="ct-19-dur"
                  type="number"
                  min="0"
                  step="1"
                  value={contractTerms.clause19_durationValue}
                  onChange={(e) =>
                    onChangeTerms({
                      ...contractTerms,
                      clause19_durationValue: e.target.value,
                      clause19_notApplicable: !e.target.value.trim(),
                    })
                  }
                  placeholder="Leave blank if N/A (e.g., 12)"
                  className={`${baseInputClass(Boolean(errors.clause19_durationValue))} font-mono tabular-nums`}
                />
                <select
                  aria-label="Warranty period unit"
                  value={contractTerms.clause19_durationUnit}
                  onChange={(e) =>
                    update(
                      'clause19_durationUnit',
                      e.target.value as ContractTerms['clause19_durationUnit']
                    )
                  }
                  className={`${baseInputClass()} w-28`}
                >
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </FieldWrapper>

            <FieldWrapper id="ct-10-1-val" clauseRef="Cl. 10.1" label="List of Warranties">
              <input
                id="ct-10-1-val"
                type="text"
                value={contractTerms.clause10_1_warranties}
                onChange={(e) =>
                  onChangeTerms({
                    ...contractTerms,
                    clause10_1_warranties: e.target.value,
                    clause10_1_notApplicable: !e.target.value.trim(),
                  })
                }
                placeholder="Leave blank if N/A"
                className={baseInputClass()}
              />
            </FieldWrapper>

            <FieldWrapper id="ct-12-1-val" clauseRef="Cl. 12.1" label="Variation Notice">
              <input
                id="ct-12-1-val"
                type="text"
                value={contractTerms.clause12_1_noticeRequirements}
                onChange={(e) =>
                  onChangeTerms({
                    ...contractTerms,
                    clause12_1_noticeRequirements: e.target.value,
                    clause12_1_notApplicable: !e.target.value.trim(),
                  })
                }
                placeholder="e.g., Written approval required prior to works"
                className={baseInputClass()}
              />
            </FieldWrapper>

            <FieldWrapper id="ct-14-val" clauseRef="Cl. 14" label="Vendor's Control of Site">
              <input
                id="ct-14-val"
                type="text"
                value={contractTerms.clause14_controlOfSite}
                onChange={(e) =>
                  onChangeTerms({
                    ...contractTerms,
                    clause14_controlOfSite: e.target.value,
                    clause14_notApplicable: !e.target.value.trim(),
                  })
                }
                placeholder="e.g., Non-exclusive access; PTW required"
                className={baseInputClass()}
              />
            </FieldWrapper>

            <div className="md:col-span-2">
              <FieldWrapper
                id="ct-17-val"
                clauseRef="Cl. 17"
                label="Completion Certificate Requirements"
              >
                <input
                  id="ct-17-val"
                  type="text"
                  value={contractTerms.clause17_completionCertificate}
                  onChange={(e) =>
                    onChangeTerms({
                      ...contractTerms,
                      clause17_completionCertificate: e.target.value,
                      clause17_notApplicable: !e.target.value.trim(),
                    })
                  }
                  placeholder="e.g., Joint inspection, O&M manuals & test reports before handover"
                  className={baseInputClass()}
                />
              </FieldWrapper>
            </div>
          </div>
        )}
      </div>

      {/* Compact Supporting Schedules Checklist */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <button
          type="button"
          onClick={() => setShowSchedulesChecklist((v) => !v)}
          className="w-full flex items-center justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Supporting Schedules Checklist (Optional)
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Tick any supporting schedules (House Rules, Drawings, Existing Equipment,
              OEM info) you want listed for tenderers.
            </p>
          </div>
          {showSchedulesChecklist ? (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          )}
        </button>

        {showSchedulesChecklist && (
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-200 pt-2">
            {visibleSchedules.map((item) => {
              const checked = item.applicable === 'Applicable';
              return (
                <div key={item.key} className="py-3 space-y-2">
                  <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => toggleSchedule(item.key, e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>{item.label}</span>
                  </label>

                  {checked && (
                    <div className="pl-6 space-y-2">
                      <input
                        type="text"
                        aria-label={`${item.label} details`}
                        value={item.details}
                        onChange={(e) =>
                          updateScheduleDetails(item.key, e.target.value)
                        }
                        placeholder="Short note, brand/OEM info, or validity period (optional)"
                        className={baseInputClass()}
                      />
                      {attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {attachments.map((att) => (
                            <label
                              key={att.id}
                              className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={item.attachmentIds.includes(att.id)}
                                onChange={() =>
                                  toggleScheduleAttachment(item.key, att.id)
                                }
                                className="h-3 w-3 rounded border-slate-300 text-blue-700"
                              />
                              <span className="max-w-[180px] truncate">
                                {att.filename}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
