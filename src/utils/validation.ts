import {
  LocalPdfAttachment,
  SectionId,
  TenderFormData,
  ValidationIssue,
} from '../types/tender';
import { getEffectiveFrequency, getEffectiveScope } from '../schema/tenderSchema';

export interface SectionProgress {
  section: SectionId;
  label: string;
  shortLabel: string;
  internalOnly?: boolean;
  completed: number;
  total: number;
  errorCount: number;
}

export interface ValidationSummary {
  issues: ValidationIssue[];
  issuesByField: Record<string, string>;
  sectionProgress: Record<SectionId, SectionProgress>;
  isFormComplete: boolean;
  hasNumericOrDateErrors: boolean;
}

function isNonNegativeNumber(val: string): boolean {
  if (!val.trim()) return true;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0;
}

function isValidPercentage(val: string): boolean {
  if (!val.trim()) return true;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 && n <= 100;
}

function isValidEmail(val: string): boolean {
  if (!val.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

export function validateTenderForm(
  data: TenderFormData,
  attachments: LocalPdfAttachment[]
): ValidationSummary {
  const issues: ValidationIssue[] = [];

  const addIssue = (section: SectionId, field: string, message: string) => {
    issues.push({
      id: `${section}:${field}`,
      section,
      field,
      message,
    });
  };

  const ov = data.overview;
  const ct = data.contractTerms;
  const pr = data.purchaseRequisition;
  const sow = data.scheduleOfWorks;
  const dec = data.declarations;

  // --- 1. Basics & Contacts ---
  if (!ov.propertyName.trim()) {
    addIssue('basics', 'propertyName', 'Name of property is required.');
  }
  if (!ov.tenderSubject.trim()) {
    addIssue('basics', 'tenderSubject', 'Tender subject / title is required.');
  }
  if (!ov.employerName.trim()) {
    addIssue('basics', 'employerName', 'Name of employer is required.');
  }
  if (!ov.businessUnit) {
    addIssue('basics', 'businessUnit', 'Select a business unit.');
  } else if (ov.businessUnit === 'Other' && !ov.businessUnitOther.trim()) {
    addIssue('basics', 'businessUnitOther', 'Specify the business unit name.');
  }
  if (!ov.contactPerson.trim()) {
    addIssue('basics', 'contactPerson', 'Primary contact person is required.');
  }
  if (!ov.contactPhone.trim()) {
    addIssue('basics', 'contactPhone', 'Telephone number is required.');
  }
  if (!ov.contactEmail.trim()) {
    addIssue('basics', 'contactEmail', 'Email address is required.');
  } else if (!isValidEmail(ov.contactEmail)) {
    addIssue('basics', 'contactEmail', 'Enter a valid email address.');
  }
  if (!ov.serviceSiteAddress.trim()) {
    addIssue('basics', 'serviceSiteAddress', 'Service / site address is required.');
  }
  if (!ov.showroundSameAsContact && !ov.showroundContactPerson.trim()) {
    addIssue(
      'basics',
      'showroundContactPerson',
      'Enter site showround contact or keep it same as primary contact.'
    );
  }
  if (!ov.showroundSameAsSiteAddress && !ov.showroundMeetingPoint.trim()) {
    addIssue(
      'basics',
      'showroundMeetingPoint',
      'Enter showround meeting point or keep it same as site address.'
    );
  }

  // --- 2. Scope & Schedule (Collates Clause 5.1, Clause 5.2, SOW A–E & Ad-hoc Specs) ---
  if (!ct.clause5_2_commencementDate) {
    addIssue(
      'scope-schedule',
      'clause5_2_commencementDate',
      'Contract start date (Clause 5.2) is required.'
    );
  }
  if (!ct.clause5_2_completionDate) {
    addIssue(
      'scope-schedule',
      'clause5_2_completionDate',
      'Contract end date (Clause 5.2) is required.'
    );
  }
  if (
    ct.clause5_2_commencementDate &&
    ct.clause5_2_completionDate &&
    ct.clause5_2_completionDate < ct.clause5_2_commencementDate
  ) {
    addIssue(
      'scope-schedule',
      'clause5_2_completionDate',
      'End date must be on or after the start date.'
    );
  }
  const effectiveScope = getEffectiveScope(data);
  if (!effectiveScope && sow.scopeItems.length === 0) {
    addIssue(
      'scope-schedule',
      'scopeDescription',
      'Describe the scope of work or add at least one scope item.'
    );
  }
  if (ov.contractType === 'Term Contract' && !getEffectiveFrequency(data)) {
    addIssue(
      'scope-schedule',
      'frequencyAndInterval',
      'Enter service frequency (e.g., Monthly / Quarterly) for a Term Contract.'
    );
  }
  if (sow.plannedServiceVisits.trim() && !isNonNegativeNumber(sow.plannedServiceVisits)) {
    addIssue(
      'scope-schedule',
      'plannedServiceVisits',
      'Planned service visits must be a non-negative number.'
    );
  }
  sow.sorRows.forEach((row, idx) => {
    if (row.quantity.trim() && !isNonNegativeNumber(row.quantity)) {
      addIssue(
        'scope-schedule',
        `sorRows.${idx}.quantity`,
        `SOR row #${idx + 1} quantity must be non-negative.`
      );
    }
    if (row.rate.trim() && !isNonNegativeNumber(row.rate)) {
      addIssue(
        'scope-schedule',
        `sorRows.${idx}.rate`,
        `SOR row #${idx + 1} rate must be non-negative.`
      );
    }
  });

  // --- 3. Commercial Terms & Supporting Schedules ---
  if (!ct.clause13_1_paymentType) {
    addIssue('terms-schedules', 'clause13_1_paymentType', 'Select payment terms (Clause 13.1).');
  }
  if (!ct.clause6_3_bizSafeRequired) {
    addIssue('terms-schedules', 'clause6_3_bizSafeRequired', 'Select bizSAFE requirement (Clause 6.3).');
  }
  if (!ct.clause7_1_notApplicable && ct.clause7_1_deadlineValue.trim() && !isNonNegativeNumber(ct.clause7_1_deadlineValue)) {
    addIssue('terms-schedules', 'clause7_1_deadlineValue', 'Programme deadline must be non-negative.');
  }
  if (!ct.clause12_2_4_notApplicable && ct.clause12_2_4_overheadProfitPct.trim() && !isValidPercentage(ct.clause12_2_4_overheadProfitPct)) {
    addIssue('terms-schedules', 'clause12_2_4_overheadProfitPct', 'Overheads & profits must be between 0% and 100%.');
  }
  if (!ct.clause13_2_notApplicable && ct.clause13_2_retentionRatePct.trim() && !isValidPercentage(ct.clause13_2_retentionRatePct)) {
    addIssue('terms-schedules', 'clause13_2_retentionRatePct', 'Retention rate must be between 0% and 100%.');
  }
  if (ct.clause18_maintenanceApplicable === 'Applicable' && ct.clause18_1_durationValue.trim() && !isNonNegativeNumber(ct.clause18_1_durationValue)) {
    addIssue('terms-schedules', 'clause18_1_durationValue', 'Maintenance period duration must be non-negative.');
  }
  if (!ct.clause19_notApplicable && ct.clause19_durationValue.trim() && !isNonNegativeNumber(ct.clause19_durationValue)) {
    addIssue('terms-schedules', 'clause19_durationValue', 'Warranty period must be non-negative.');
  }
  if (!ct.clause20_1_notApplicable && ct.clause20_1_quantumValue.trim()) {
    if (ct.clause20_1_quantumBasis === 'percentage' && !isValidPercentage(ct.clause20_1_quantumValue)) {
      addIssue('terms-schedules', 'clause20_1_quantumValue', 'Performance bond percentage must be between 0% and 100%.');
    } else if (!isNonNegativeNumber(ct.clause20_1_quantumValue)) {
      addIssue('terms-schedules', 'clause20_1_quantumValue', 'Performance bond amount must be non-negative.');
    }
  }
  if (!ct.clause21_1_notApplicable && ct.clause21_1_amount.trim() && !isNonNegativeNumber(ct.clause21_1_amount)) {
    addIssue('terms-schedules', 'clause21_1_amount', 'Liquidated damages amount must be non-negative.');
  }
  if (!ct.clause22_1_notApplicable) {
    ct.clause22_1_insurances.forEach((ins, idx) => {
      if (ins.coverageAmount.trim() && !isNonNegativeNumber(ins.coverageAmount)) {
        addIssue(
          'terms-schedules',
          `clause22_1_insurances.${idx}.coverageAmount`,
          `Insurance #${idx + 1} coverage amount must be non-negative.`
        );
      }
    });
  }
  if (ct.clause25_1_noticeValue.trim() && !isNonNegativeNumber(ct.clause25_1_noticeValue)) {
    addIssue('terms-schedules', 'clause25_1_noticeValue', 'Employer termination notice must be non-negative.');
  }
  if (ct.clause26_1_noticeValue.trim() && !isNonNegativeNumber(ct.clause26_1_noticeValue)) {
    addIssue('terms-schedules', 'clause26_1_noticeValue', 'Vendor termination notice must be non-negative.');
  }

  // --- 4. Budget & Approvals (Internal Only) ---
  if (pr.coveredByExistingContract === 'Yes' && !pr.existingContractJustification.trim()) {
    addIssue(
      'budget-approvals',
      'existingContractJustification',
      'Explain why a new PR is necessary when works are covered by an existing contract.'
    );
  }
  if (!pr.approvedBudgetAmount.trim()) {
    addIssue('budget-approvals', 'approvedBudgetAmount', 'Approved budget amount is required.');
  } else if (!isNonNegativeNumber(pr.approvedBudgetAmount)) {
    addIssue('budget-approvals', 'approvedBudgetAmount', 'Approved budget amount must be non-negative.');
  }
  if (!pr.latestBudgetChecked) {
    addIssue('budget-approvals', 'latestBudgetChecked', 'Confirm the latest approved budget has been checked.');
  }
  if (!pr.approvalStatus) {
    addIssue('budget-approvals', 'approvalStatus', 'Select internal endorsement / approval status.');
  }
  pr.referenceQuotations.forEach((q, idx) => {
    if (q.amount.trim() && !isNonNegativeNumber(q.amount)) {
      addIssue(
        'budget-approvals',
        `referenceQuotations.${idx}.amount`,
        `Reference quotation #${idx + 1} amount must be non-negative.`
      );
    }
  });
  if (!dec.requestorName.trim()) {
    addIssue('budget-approvals', 'requestorName', 'Requestor name is required.');
  }
  if (!dec.requestorConfirmedScopeComplete || !dec.requestorConfirmedBudgetAndApprovals) {
    addIssue(
      'budget-approvals',
      'requestorConfirmation',
      'Tick the requestor confirmation checkboxes before finalising.'
    );
  }

  // --- 5. Documents & Export ---
  const missingIncluded = attachments.filter(
    (a) => a.includeInCombinedPdf && a.status !== 'loaded'
  );
  if (missingIncluded.length > 0) {
    addIssue(
      'documents-export',
      'missingAttachments',
      `${missingIncluded.length} selected PDF attachment(s) must be reselected before combined PDF export.`
    );
  }

  const issuesByField: Record<string, string> = {};
  for (const issue of issues) {
    if (!issuesByField[issue.field]) {
      issuesByField[issue.field] = issue.message;
    }
  }

  const basicsChecks = [
    Boolean(ov.propertyName.trim()),
    Boolean(ov.tenderSubject.trim()),
    Boolean(ov.employerName.trim()),
    Boolean(ov.businessUnit),
    Boolean(ov.contactPerson.trim()),
    Boolean(ov.contactPhone.trim()),
    Boolean(ov.contactEmail.trim() && isValidEmail(ov.contactEmail)),
    Boolean(ov.serviceSiteAddress.trim()),
  ];

  const scopeChecks = [
    Boolean(ct.clause5_2_commencementDate),
    Boolean(ct.clause5_2_completionDate),
    Boolean(effectiveScope || sow.scopeItems.length > 0),
    ...(ov.contractType === 'Term Contract' ? [Boolean(getEffectiveFrequency(data))] : []),
  ];

  const termsChecks = [
    Boolean(ct.clause13_1_paymentType),
    Boolean(ct.clause6_3_bizSafeRequired),
  ];

  const budgetChecks = [
    Boolean(pr.approvedBudgetAmount.trim()),
    pr.latestBudgetChecked,
    Boolean(pr.approvalStatus),
    Boolean(dec.requestorName.trim()),
    dec.requestorConfirmedScopeComplete && dec.requestorConfirmedBudgetAndApprovals,
  ];

  const countErrors = (sec: SectionId) => issues.filter((i) => i.section === sec).length;

  const sectionProgress: Record<SectionId, SectionProgress> = {
    basics: {
      section: 'basics',
      label: '1. Basics & Contacts',
      shortLabel: 'Basics',
      completed: basicsChecks.filter(Boolean).length,
      total: basicsChecks.length,
      errorCount: countErrors('basics'),
    },
    'scope-schedule': {
      section: 'scope-schedule',
      label: '2. Scope & Schedule',
      shortLabel: 'Scope',
      completed: scopeChecks.filter(Boolean).length,
      total: scopeChecks.length,
      errorCount: countErrors('scope-schedule'),
    },
    'terms-schedules': {
      section: 'terms-schedules',
      label: '3. Terms & Schedules',
      shortLabel: 'Terms',
      completed: termsChecks.filter(Boolean).length,
      total: termsChecks.length,
      errorCount: countErrors('terms-schedules'),
    },
    'budget-approvals': {
      section: 'budget-approvals',
      label: '4. Budget & Approvals',
      shortLabel: 'Budget',
      internalOnly: true,
      completed: budgetChecks.filter(Boolean).length,
      total: budgetChecks.length,
      errorCount: countErrors('budget-approvals'),
    },
    'documents-export': {
      section: 'documents-export',
      label: '5. Documents & Export',
      shortLabel: 'Export',
      completed: issues.length === 0 ? 1 : 0,
      total: 1,
      errorCount: countErrors('documents-export'),
    },
  };

  const hasNumericOrDateErrors = issues.some(
    (i) =>
      i.message.includes('non-negative') ||
      i.message.includes('between 0') ||
      i.message.includes('End date must be') ||
      i.message.includes('valid email')
  );

  return {
    issues,
    issuesByField,
    sectionProgress,
    isFormComplete: issues.length === 0,
    hasNumericOrDateErrors,
  };
}
