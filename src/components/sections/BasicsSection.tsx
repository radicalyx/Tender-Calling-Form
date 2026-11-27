import React from 'react';
import { BusinessUnit, ContractType, TenderOverview } from '../../types/tender';
import { FieldWrapper, baseInputClass } from '../FormControls';

interface BasicsSectionProps {
  value: TenderOverview;
  onChange: (next: TenderOverview) => void;
  errors: Record<string, string>;
}

const BUSINESS_UNITS: Array<{ value: Exclude<BusinessUnit, ''>; label: string }> = [
  { value: 'HBG', label: 'HBG' },
  { value: 'RBG', label: 'RBG' },
  { value: 'SLG', label: 'SLG' },
  { value: 'CED', label: 'CED' },
  { value: 'Other', label: 'Other' },
];

export const BasicsSection: React.FC<BasicsSectionProps> = ({
  value,
  onChange,
  errors,
}) => {
  const update = <K extends keyof TenderOverview>(key: K, fieldVal: TenderOverview[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">1. Basics &amp; Contacts</h2>
        <p className="mt-1 text-sm text-slate-600">
          Enter your project, site and contact details once — they are automatically reused
          across the Schedule of Works, PR checklist and Tenderer View.
        </p>
      </div>

      {/* Contract Type */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Contract Type</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose recurring maintenance (Term Contract) or a one-off project (Ad-hoc Works).
          </p>
        </div>
        <div
          className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
          role="radiogroup"
          aria-label="Contract type"
        >
          {(['Term Contract', 'Ad-hoc Works'] as ContractType[]).map((type) => {
            const active = value.contractType === type;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => update('contractType', type)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Project Identity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <FieldWrapper
            id="ov-tenderSubject"
            label="Tender Title / Subject"
            required
            error={errors.tenderSubject}
          >
            <input
              id="ov-tenderSubject"
              type="text"
              value={value.tenderSubject}
              onChange={(e) => update('tenderSubject', e.target.value)}
              placeholder="e.g., Chiller Plant Preventive Maintenance Term Contract"
              aria-invalid={Boolean(errors.tenderSubject)}
              className={baseInputClass(Boolean(errors.tenderSubject))}
            />
          </FieldWrapper>
        </div>

        <FieldWrapper
          id="ov-propertyName"
          label="Property / Building Name"
          required
          error={errors.propertyName}
        >
          <input
            id="ov-propertyName"
            type="text"
            value={value.propertyName}
            onChange={(e) => update('propertyName', e.target.value)}
            placeholder="e.g., Harbourfront Commercial Plaza"
            aria-invalid={Boolean(errors.propertyName)}
            className={baseInputClass(Boolean(errors.propertyName))}
          />
        </FieldWrapper>

        <FieldWrapper
          id="ov-employerName"
          label="Employer / Contracting Entity"
          required
          error={errors.employerName}
        >
          <input
            id="ov-employerName"
            type="text"
            value={value.employerName}
            onChange={(e) => update('employerName', e.target.value)}
            placeholder="e.g., Harbourfront Property Management Pte Ltd"
            aria-invalid={Boolean(errors.employerName)}
            className={baseInputClass(Boolean(errors.employerName))}
          />
        </FieldWrapper>

        <FieldWrapper
          id="ov-businessUnit"
          label="Business Unit"
          hint="Used internally for endorsement guidance (hidden from tenderers)."
          required
          error={errors.businessUnit}
        >
          <select
            id="ov-businessUnit"
            value={value.businessUnit}
            onChange={(e) => update('businessUnit', e.target.value as BusinessUnit)}
            aria-invalid={Boolean(errors.businessUnit)}
            className={baseInputClass(Boolean(errors.businessUnit))}
          >
            <option value="">Select business unit...</option>
            {BUSINESS_UNITS.map((bu) => (
              <option key={bu.value} value={bu.value}>
                {bu.label}
              </option>
            ))}
          </select>
        </FieldWrapper>

        <FieldWrapper
          id="ov-materialGroup"
          label="Material Group (Optional)"
          hint="Internal procurement code, if known."
        >
          <input
            id="ov-materialGroup"
            type="text"
            value={value.materialGroup}
            onChange={(e) => update('materialGroup', e.target.value)}
            placeholder="e.g., M&E Maintenance / ACMV"
            className={baseInputClass()}
          />
        </FieldWrapper>

        {value.businessUnit === 'Other' && (
          <div className="md:col-span-2">
            <FieldWrapper
              id="ov-businessUnitOther"
              label="Specify Business Unit Name"
              required
              error={errors.businessUnitOther}
            >
              <input
                id="ov-businessUnitOther"
                type="text"
                value={value.businessUnitOther}
                onChange={(e) => update('businessUnitOther', e.target.value)}
                placeholder="e.g., Industrial Logistics Division"
                aria-invalid={Boolean(errors.businessUnitOther)}
                className={baseInputClass(Boolean(errors.businessUnitOther))}
              />
            </FieldWrapper>
          </div>
        )}
      </div>

      {/* Contact & Site Address */}
      <div className="border-t border-slate-200 pt-6 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Contact Person &amp; Site Address
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FieldWrapper
            id="ov-contactPerson"
            label="Contact Person"
            required
            error={errors.contactPerson}
          >
            <input
              id="ov-contactPerson"
              type="text"
              value={value.contactPerson}
              onChange={(e) => update('contactPerson', e.target.value)}
              placeholder="e.g., Alex Tan"
              aria-invalid={Boolean(errors.contactPerson)}
              className={baseInputClass(Boolean(errors.contactPerson))}
            />
          </FieldWrapper>

          <FieldWrapper
            id="ov-contactPhone"
            label="Telephone Number"
            required
            error={errors.contactPhone}
          >
            <input
              id="ov-contactPhone"
              type="tel"
              value={value.contactPhone}
              onChange={(e) => update('contactPhone', e.target.value)}
              placeholder="e.g., +65 6123 4567"
              aria-invalid={Boolean(errors.contactPhone)}
              className={`${baseInputClass(Boolean(errors.contactPhone))} font-mono tabular-nums`}
            />
          </FieldWrapper>

          <FieldWrapper
            id="ov-contactEmail"
            label="Email Address"
            required
            error={errors.contactEmail}
          >
            <input
              id="ov-contactEmail"
              type="email"
              value={value.contactEmail}
              onChange={(e) => update('contactEmail', e.target.value)}
              placeholder="e.g., facilities@example.com"
              aria-invalid={Boolean(errors.contactEmail)}
              className={baseInputClass(Boolean(errors.contactEmail))}
            />
          </FieldWrapper>
        </div>

        <FieldWrapper
          id="ov-serviceSiteAddress"
          label="Service / Site Address"
          required
          error={errors.serviceSiteAddress}
        >
          <textarea
            id="ov-serviceSiteAddress"
            rows={2}
            value={value.serviceSiteAddress}
            onChange={(e) => update('serviceSiteAddress', e.target.value)}
            placeholder="e.g., 10 Maritime Square, Level 3 Plant Room, Singapore 099253"
            aria-invalid={Boolean(errors.serviceSiteAddress)}
            className={baseInputClass(Boolean(errors.serviceSiteAddress))}
          />
        </FieldWrapper>

        {/* Compact Showround Override Controls */}
        <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-800">
              Site Showround Details
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.showroundSameAsContact}
                  onChange={(e) => update('showroundSameAsContact', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>Same contact person</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={value.showroundSameAsSiteAddress}
                  onChange={(e) => update('showroundSameAsSiteAddress', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>Meet at site address</span>
              </label>
            </div>
          </div>

          {value.showroundSameAsContact && value.showroundSameAsSiteAddress ? (
            <p className="text-xs text-slate-500">
              Using primary contact and site address above for the site showround. Untick
              either box if different.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {!value.showroundSameAsContact && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FieldWrapper
                    id="ov-showroundContactPerson"
                    label="Showround Contact"
                    required
                    error={errors.showroundContactPerson}
                  >
                    <input
                      id="ov-showroundContactPerson"
                      type="text"
                      value={value.showroundContactPerson}
                      onChange={(e) => update('showroundContactPerson', e.target.value)}
                      placeholder="e.g., Siti Rahman"
                      className={baseInputClass(Boolean(errors.showroundContactPerson))}
                    />
                  </FieldWrapper>
                  <FieldWrapper id="ov-showroundContactPhone" label="Showround Phone">
                    <input
                      id="ov-showroundContactPhone"
                      type="tel"
                      value={value.showroundContactPhone}
                      onChange={(e) => update('showroundContactPhone', e.target.value)}
                      placeholder="e.g., +65 9876 5432"
                      className={`${baseInputClass()} font-mono tabular-nums`}
                    />
                  </FieldWrapper>
                </div>
              )}
              {!value.showroundSameAsSiteAddress && (
                <FieldWrapper
                  id="ov-showroundMeetingPoint"
                  label="Showround Meeting Point"
                  required
                  error={errors.showroundMeetingPoint}
                >
                  <input
                    id="ov-showroundMeetingPoint"
                    type="text"
                    value={value.showroundMeetingPoint}
                    onChange={(e) => update('showroundMeetingPoint', e.target.value)}
                    placeholder="e.g., Main Concierge Lobby, Level 1"
                    className={baseInputClass(Boolean(errors.showroundMeetingPoint))}
                  />
                </FieldWrapper>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
