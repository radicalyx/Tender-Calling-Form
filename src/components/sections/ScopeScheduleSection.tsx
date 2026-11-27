import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import {
  AdhocSpecifications,
  ContractTerms,
  ContractType,
  LocalPdfAttachment,
  ScheduleOfWorks,
} from '../../types/tender';
import {
  CURRENCY_OPTIONS,
  calculateContractDuration,
  createEmptyScopeItem,
  createEmptySorRow,
  createEmptySpecificationItem,
} from '../../schema/tenderSchema';
import { FieldWrapper, NaCheckboxRow, baseInputClass } from '../FormControls';

interface ScopeScheduleSectionProps {
  contractType: ContractType;
  contractTerms: ContractTerms;
  scheduleOfWorks: ScheduleOfWorks;
  adhocSpecs: AdhocSpecifications;
  attachments: LocalPdfAttachment[];
  onChangeContractTerms: (next: ContractTerms) => void;
  onChangeScheduleOfWorks: (next: ScheduleOfWorks) => void;
  onChangeAdhocSpecs: (next: AdhocSpecifications) => void;
  onJumpToDocuments: () => void;
  errors: Record<string, string>;
}

export const ScopeScheduleSection: React.FC<ScopeScheduleSectionProps> = ({
  contractType,
  contractTerms,
  scheduleOfWorks,
  adhocSpecs,
  attachments,
  onChangeContractTerms,
  onChangeScheduleOfWorks,
  onChangeAdhocSpecs,
  onJumpToDocuments,
  errors,
}) => {
  const [showManpowerExtras, setShowManpowerExtras] = useState(
    Boolean(
      scheduleOfWorks.plannedServiceVisits ||
        scheduleOfWorks.minManpowerAndRoles ||
        scheduleOfWorks.workingDaysAndHours ||
        scheduleOfWorks.additionalDeploymentReqs
    )
  );

  const duration = calculateContractDuration(
    contractTerms.clause5_2_commencementDate,
    contractTerms.clause5_2_completionDate
  );

  const updateSow = <K extends keyof ScheduleOfWorks>(
    key: K,
    val: ScheduleOfWorks[K]
  ) => {
    const nextSow = { ...scheduleOfWorks, [key]: val };
    onChangeScheduleOfWorks(nextSow);
    // Keep Clause 5.1 automatically synced so there is zero double entry
    if (key === 'scopeDescription') {
      onChangeContractTerms({
        ...contractTerms,
        clause5_1_scopeSummary: val as string,
      });
    } else if (key === 'frequencyAndInterval') {
      onChangeContractTerms({
        ...contractTerms,
        clause5_1_serviceFrequency: val as string,
      });
    }
  };

  const updateDates = (
    key: 'clause5_2_commencementDate' | 'clause5_2_completionDate',
    val: string
  ) => {
    onChangeContractTerms({ ...contractTerms, [key]: val });
  };

  const addScopeItem = () => {
    updateSow('scopeItems', [
      ...scheduleOfWorks.scopeItems,
      createEmptyScopeItem(scheduleOfWorks.scopeItems.length + 1),
    ]);
  };

  const updateScopeItem = (
    idx: number,
    patch: Partial<ScheduleOfWorks['scopeItems'][number]>
  ) => {
    updateSow(
      'scopeItems',
      scheduleOfWorks.scopeItems.map((it, i) => (i === idx ? { ...it, ...patch } : it))
    );
  };

  const removeScopeItem = (idx: number) => {
    updateSow(
      'scopeItems',
      scheduleOfWorks.scopeItems.filter((_, i) => i !== idx)
    );
  };

  const addSorRow = () => {
    updateSow('sorRows', [...scheduleOfWorks.sorRows, createEmptySorRow()]);
  };

  const updateSorRow = (
    idx: number,
    patch: Partial<ScheduleOfWorks['sorRows'][number]>
  ) => {
    updateSow(
      'sorRows',
      scheduleOfWorks.sorRows.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const removeSorRow = (idx: number) => {
    updateSow(
      'sorRows',
      scheduleOfWorks.sorRows.filter((_, i) => i !== idx)
    );
  };

  const addSpecItem = () => {
    onChangeAdhocSpecs({
      ...adhocSpecs,
      items: [...adhocSpecs.items, createEmptySpecificationItem()],
    });
  };

  const updateSpecItem = (
    idx: number,
    patch: Partial<AdhocSpecifications['items'][number]>
  ) => {
    onChangeAdhocSpecs({
      ...adhocSpecs,
      items: adhocSpecs.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    });
  };

  const removeSpecItem = (idx: number) => {
    onChangeAdhocSpecs({
      ...adhocSpecs,
      items: adhocSpecs.items.filter((_, i) => i !== idx),
    });
  };

  const toggleAppendix = (id: string) => {
    const exists = scheduleOfWorks.appendixAttachmentIds.includes(id);
    updateSow(
      'appendixAttachmentIds',
      exists
        ? scheduleOfWorks.appendixAttachmentIds.filter((x) => x !== id)
        : [...scheduleOfWorks.appendixAttachmentIds, id]
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">2. Scope &amp; Schedule</h2>
        <p className="mt-1 text-sm text-slate-600">
          Set the contract dates and describe what needs to be done. Entered once here and
          shared automatically across Clause 5.1, Schedule of Works and the Tenderer View.
        </p>
      </div>

      {/* Contract Period (Clause 5.2) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Contract Period
            <span className="ml-2 font-mono text-xs font-medium text-blue-700">
              Clause 5.2
            </span>
          </h3>
          {duration.valid && (
            <span className="text-xs font-semibold text-slate-800 font-mono tabular-nums">
              {duration.formatted}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FieldWrapper
            id="ct-5-2-start"
            label="Start Date (Commencement)"
            required
            error={errors.clause5_2_commencementDate}
          >
            <input
              id="ct-5-2-start"
              type="date"
              value={contractTerms.clause5_2_commencementDate}
              onChange={(e) => updateDates('clause5_2_commencementDate', e.target.value)}
              className={`${baseInputClass(Boolean(errors.clause5_2_commencementDate))} font-mono tabular-nums`}
            />
          </FieldWrapper>

          <FieldWrapper
            id="ct-5-2-end"
            label="End Date (Completion)"
            required
            error={errors.clause5_2_completionDate}
          >
            <input
              id="ct-5-2-end"
              type="date"
              value={contractTerms.clause5_2_completionDate}
              onChange={(e) => updateDates('clause5_2_completionDate', e.target.value)}
              className={`${baseInputClass(Boolean(errors.clause5_2_completionDate))} font-mono tabular-nums`}
            />
          </FieldWrapper>
        </div>

        <p className="text-xs text-slate-500">{duration.conventionNote}</p>
      </div>

      {/* Scope of Work & Service Frequency (Collated Clause 5.1 + SOW C & D) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Scope of Work &amp; Service Schedule
            <span className="ml-2 font-mono text-xs font-medium text-blue-700">
              Clause 5.1 · SOW
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Summarise the work required here. Detailed drawings or technical specifications
            can simply be attached as PDFs in Step 5.
          </p>
        </div>

        <FieldWrapper
          id="sow-scope-desc"
          label="Scope of Work Description"
          required={scheduleOfWorks.scopeItems.length === 0}
          error={errors.scopeDescription}
        >
          <textarea
            id="sow-scope-desc"
            rows={4}
            value={scheduleOfWorks.scopeDescription}
            onChange={(e) => updateSow('scopeDescription', e.target.value)}
            placeholder="e.g., Preventive and corrective maintenance of water-cooled chiller plant, cooling towers and associated pumps, including chemical water treatment and 24/7 emergency call-out."
            className={baseInputClass(Boolean(errors.scopeDescription))}
          />
        </FieldWrapper>

        <FieldWrapper
          id="sow-freq"
          label={
            contractType === 'Term Contract'
              ? 'Service Frequency & Interval'
              : 'Work Schedule / Milestones (Optional)'
          }
          required={contractType === 'Term Contract'}
          error={errors.frequencyAndInterval}
        >
          <input
            id="sow-freq"
            type="text"
            value={scheduleOfWorks.frequencyAndInterval}
            onChange={(e) => updateSow('frequencyAndInterval', e.target.value)}
            placeholder={
              contractType === 'Term Contract'
                ? 'e.g., Monthly preventive servicing, quarterly overhaul, 24/7 emergency call-out'
                : 'e.g., Night works over 3 weekends; handover within 4 weeks of award'
            }
            className={baseInputClass(Boolean(errors.frequencyAndInterval))}
          />
        </FieldWrapper>

        {/* Optional Manpower / Visits / Hours Accordion */}
        <div className="border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={() => setShowManpowerExtras((v) => !v)}
            className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            {showManpowerExtras ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Manpower, Working Hours &amp; Planned Service Visits (Optional)</span>
          </button>

          {showManpowerExtras && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldWrapper
                id="sow-visits"
                label="Planned Service Visits (Count)"
                hint="Not inferred automatically from dates."
                error={errors.plannedServiceVisits}
              >
                <input
                  id="sow-visits"
                  type="number"
                  min="0"
                  step="1"
                  value={scheduleOfWorks.plannedServiceVisits}
                  onChange={(e) => updateSow('plannedServiceVisits', e.target.value)}
                  placeholder="e.g., 24"
                  className={`${baseInputClass(Boolean(errors.plannedServiceVisits))} font-mono tabular-nums`}
                />
              </FieldWrapper>
              <FieldWrapper id="sow-hours" label="Working Days & Hours">
                <input
                  id="sow-hours"
                  type="text"
                  value={scheduleOfWorks.workingDaysAndHours}
                  onChange={(e) => updateSow('workingDaysAndHours', e.target.value)}
                  placeholder="e.g., Mon–Fri 8:30 AM – 5:30 PM"
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <FieldWrapper id="sow-manpower" label="Minimum Manpower & Roles">
                <input
                  id="sow-manpower"
                  type="text"
                  value={scheduleOfWorks.minManpowerAndRoles}
                  onChange={(e) => updateSow('minManpowerAndRoles', e.target.value)}
                  placeholder="e.g., 1 Certified Technician + 1 Assistant per visit"
                  className={baseInputClass()}
                />
              </FieldWrapper>
              <FieldWrapper id="sow-deploy-req" label="Additional Site / Deployment Notes">
                <input
                  id="sow-deploy-req"
                  type="text"
                  value={scheduleOfWorks.additionalDeploymentReqs}
                  onChange={(e) => updateSow('additionalDeploymentReqs', e.target.value)}
                  placeholder="e.g., 2-hour emergency response; security pass required"
                  className={baseInputClass()}
                />
              </FieldWrapper>
            </div>
          )}
        </div>

        {/* Optional Line-Item Breakdown */}
        <div className="border-t border-slate-200 pt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-slate-800">
                Line-Item Scope Breakdown (Optional)
              </span>
              <p className="text-xs text-slate-500">
                Add individual task lines if not already listed in an attached PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={addScopeItem}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Scope Item
            </button>
          </div>

          {scheduleOfWorks.scopeItems.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 items-start"
            >
              <div className="md:col-span-2">
                <FieldWrapper id={`sc-no-${item.id}`} label="No.">
                  <input
                    id={`sc-no-${item.id}`}
                    type="text"
                    value={item.itemNo}
                    onChange={(e) => updateScopeItem(idx, { itemNo: e.target.value })}
                    className={`${baseInputClass()} font-mono`}
                  />
                </FieldWrapper>
              </div>
              <div className="md:col-span-5">
                <FieldWrapper id={`sc-desc-${item.id}`} label="Task Description">
                  <input
                    id={`sc-desc-${item.id}`}
                    type="text"
                    value={item.description}
                    onChange={(e) =>
                      updateScopeItem(idx, { description: e.target.value })
                    }
                    placeholder="e.g., Clean condenser tubes and verify approach temp"
                    className={baseInputClass()}
                  />
                </FieldWrapper>
              </div>
              <div className="md:col-span-4">
                <FieldWrapper id={`sc-freq-${item.id}`} label="Frequency / Notes">
                  <input
                    id={`sc-freq-${item.id}`}
                    type="text"
                    value={item.frequencyOrSpec}
                    onChange={(e) =>
                      updateScopeItem(idx, { frequencyOrSpec: e.target.value })
                    }
                    placeholder="e.g., Semi-annually"
                    className={baseInputClass()}
                  />
                </FieldWrapper>
              </div>
              <div className="md:col-span-1 flex md:justify-end md:pt-6">
                <button
                  type="button"
                  onClick={() => removeScopeItem(idx)}
                  aria-label={`Remove scope item ${idx + 1}`}
                  className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Linked PDF quick-selector (only shown when PDFs exist) */}
        {attachments.length > 0 && (
          <div className="border-t border-slate-200 pt-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Link Technical PDF Appendices
              </span>
              <button
                type="button"
                onClick={onJumpToDocuments}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Manage PDFs
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {attachments.map((att) => (
                <label
                  key={att.id}
                  className="inline-flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 cursor-pointer hover:bg-slate-100"
                >
                  <input
                    type="checkbox"
                    checked={scheduleOfWorks.appendixAttachmentIds.includes(att.id)}
                    onChange={() => toggleAppendix(att.id)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                  />
                  <span className="max-w-[220px] truncate">{att.filename}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ad-hoc Specifications (only shown for Ad-hoc Works) */}
      {contractType === 'Ad-hoc Works' && (
        <div className="rounded-lg border border-blue-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Equipment &amp; Material Specifications (Ad-hoc Works)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                List required equipment specs and preferred brands, or tick N.A. if not
                needed.
              </p>
            </div>
            <NaCheckboxRow
              id="adhoc-spec-na"
              checked={adhocSpecs.notApplicable}
              onChange={(checked) =>
                onChangeAdhocSpecs({ ...adhocSpecs, notApplicable: checked })
              }
              label="N.A. — No specifications"
            />
          </div>

          {!adhocSpecs.notApplicable && (
            <div className="space-y-3">
              {adhocSpecs.items.map((spec, idx) => (
                <div
                  key={spec.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 items-start"
                >
                  <div className="md:col-span-3">
                    <FieldWrapper id={`sp-title-${spec.id}`} label="Item / Equipment">
                      <input
                        id={`sp-title-${spec.id}`}
                        type="text"
                        value={spec.itemTitle}
                        onChange={(e) =>
                          updateSpecItem(idx, { itemTitle: e.target.value })
                        }
                        placeholder="e.g., VSD Controller"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-4">
                    <FieldWrapper id={`sp-req-${spec.id}`} label="Key Requirement">
                      <input
                        id={`sp-req-${spec.id}`}
                        type="text"
                        value={spec.technicalRequirements}
                        onChange={(e) =>
                          updateSpecItem(idx, { technicalRequirements: e.target.value })
                        }
                        placeholder="Capacity, rating, standard"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-3">
                    <FieldWrapper id={`sp-brand-${spec.id}`} label="Preferred Brand / Model">
                      <input
                        id={`sp-brand-${spec.id}`}
                        type="text"
                        value={spec.preferredBrandModel}
                        onChange={(e) =>
                          updateSpecItem(idx, { preferredBrandModel: e.target.value })
                        }
                        placeholder="e.g., ABB / Danfoss"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-1">
                    <FieldWrapper id={`sp-qty-${spec.id}`} label="Qty">
                      <input
                        id={`sp-qty-${spec.id}`}
                        type="text"
                        value={spec.quantityOrUnit}
                        onChange={(e) =>
                          updateSpecItem(idx, { quantityOrUnit: e.target.value })
                        }
                        placeholder="2 sets"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-1 flex md:justify-end md:pt-6">
                    <button
                      type="button"
                      onClick={() => removeSpecItem(idx)}
                      aria-label={`Remove specification ${idx + 1}`}
                      className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={addSpecItem}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Specification Item
              </button>
            </div>
          )}
        </div>
      )}

      {/* Schedule of Rates (Opt-in Toggle) */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Schedule of Rates (Optional)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enable only if you need tenderers to price unit rates for ad-hoc repairs or
              parts.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={scheduleOfWorks.sorApplicable === 'Applicable'}
              onChange={(e) =>
                updateSow(
                  'sorApplicable',
                  e.target.checked ? 'Applicable' : 'Not applicable'
                )
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Include Schedule of Rates</span>
          </label>
        </div>

        {scheduleOfWorks.sorApplicable === 'Applicable' && (
          <div className="space-y-4 pt-1">
            <FieldWrapper
              id="sow-sor-val"
              label="Rate Validity Period (Guidance)"
            >
              <input
                id="sow-sor-val"
                type="text"
                value={scheduleOfWorks.sorValidityPeriod}
                onChange={(e) => updateSow('sorValidityPeriod', e.target.value)}
                placeholder="e.g., Valid throughout contract period"
                className={baseInputClass()}
              />
            </FieldWrapper>

            {scheduleOfWorks.sorRows.map((row, idx) => {
              const qErr = errors[`sorRows.${idx}.quantity`];
              const rErr = errors[`sorRows.${idx}.rate`];
              return (
                <div
                  key={row.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 items-start"
                >
                  <div className="md:col-span-5">
                    <FieldWrapper id={`sor-desc-${row.id}`} label="Description">
                      <input
                        id={`sor-desc-${row.id}`}
                        type="text"
                        value={row.description}
                        onChange={(e) =>
                          updateSorRow(idx, { description: e.target.value })
                        }
                        placeholder="e.g., Replace 50mm isolation valve"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-2">
                    <FieldWrapper id={`sor-unit-${row.id}`} label="Unit">
                      <input
                        id={`sor-unit-${row.id}`}
                        type="text"
                        value={row.unit}
                        onChange={(e) => updateSorRow(idx, { unit: e.target.value })}
                        placeholder="Nos / Lot"
                        className={baseInputClass()}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-2">
                    <FieldWrapper id={`sor-qty-${row.id}`} label="Est. Qty" error={qErr}>
                      <input
                        id={`sor-qty-${row.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.quantity}
                        onChange={(e) => updateSorRow(idx, { quantity: e.target.value })}
                        placeholder="Optional"
                        className={`${baseInputClass(Boolean(qErr))} font-mono tabular-nums`}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-2">
                    <FieldWrapper id={`sor-rate-${row.id}`} label={`Rate (${row.currency || 'SGD'})`} error={rErr}>
                      <input
                        id={`sor-rate-${row.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.rate}
                        onChange={(e) => updateSorRow(idx, { rate: e.target.value })}
                        placeholder="Leave blank if quoted"
                        className={`${baseInputClass(Boolean(rErr))} font-mono tabular-nums`}
                      />
                    </FieldWrapper>
                  </div>
                  <div className="md:col-span-1 flex md:justify-end md:pt-6">
                    <button
                      type="button"
                      onClick={() => removeSorRow(idx)}
                      aria-label={`Remove rate row ${idx + 1}`}
                      className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={addSorRow}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Rate Item
              </button>
              <span className="text-xs text-slate-500">
                Currency defaults to {CURRENCY_OPTIONS[0]}. Leave Rate blank for tenderers to
                quote.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
