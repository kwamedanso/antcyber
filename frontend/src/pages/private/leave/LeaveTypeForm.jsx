// pages/leave/forms/LeaveTypeForm.jsx
import React from 'react';
import { z } from 'zod';
import TextInput from '../../../components/ui/TextInput';
import SelectInput from '../../../components/ui/SelectInput';
import styles from './styles/LeaveTypeForm.module.css';

// ----------------------------------------------------------------------------
// Schema — validates the raw STRING-based formState; conversion happens in
// the parent (Create/Edit) before calling the service.
// ----------------------------------------------------------------------------
export const leaveTypeSchema = z.object({
  code: z.string().trim().min(1, 'Code is required').max(20, 'Max 20 characters'),
  name: z.string().trim().min(1, 'Name is required').max(100, 'Max 100 characters'),
  is_paid: z.boolean(),
  requires_approval: z.boolean(),
  requires_document: z.boolean(),
  accrual_method: z.enum(['annual_grant', 'monthly_accrual', 'unlimited']),
  reset_frequency: z.enum(['yearly', 'monthly', 'quarterly', 'never']),
  employment_types: z.enum(['full_time', 'part_time', 'contract', 'internship', 'national_service']),
  carryover_allowed: z.boolean(),
  entitlement_days: z.string(),
  max_carryover_days: z.string(),
  max_consecutive_days: z.string(),
  min_notice_days: z.string(),
  min_service_months: z.string(),
  gender_restriction: z.string(),
})
.refine((d) => {
  if (d.accrual_method !== 'unlimited') {
    const n = Number(d.entitlement_days);
    return !Number.isNaN(n) && n >= 0;
  }
  return true;
}, { message: 'Enter a valid number of entitlement days', path: ['entitlement_days'] })
.refine((d) => {
  if (d.carryover_allowed) {
    const n = Number(d.max_carryover_days);
    return !Number.isNaN(n) && n >= 0;
  }
  return true;
}, { message: 'Enter max carryover days when carryover is enabled', path: ['max_carryover_days'] })
.refine((d) => {
  if (d.max_consecutive_days !== '') {
    const n = Number(d.max_consecutive_days);
    return Number.isInteger(n) && n >= 1;
  }
  return true;
}, { message: 'Must be a positive integer', path: ['max_consecutive_days'] })
.refine((d) => {
  const n = Number(d.min_notice_days);
  return Number.isInteger(n) && n >= 0;
}, { message: 'Must be a non-negative integer', path: ['min_notice_days'] })
.refine((d) => {
  const n = Number(d.min_service_months);
  return Number.isInteger(n) && n >= 0;
}, { message: 'Must be a non-negative integer', path: ['min_service_months'] });

export const ACCRUAL_OPTIONS = [
  { value: 'annual_grant', label: 'Annual Grant' },
  { value: 'monthly_accrual', label: 'Monthly Accrual' },
  { value: 'unlimited', label: 'Unlimited' },
];
export const RESET_OPTIONS = [
  { value: 'yearly', label: 'Yearly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'never', label: 'Never' },
];
export const EMPLOYMENT_OPTIONS = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'national_service', label: 'National Service' },
];
export const GENDER_OPTIONS = [
  { value: '', label: 'No restriction' },
  { value: 'male', label: 'Male only' },
  { value: 'female', label: 'Female only' },
];

// ----------------------------------------------------------------------------
// Small internal toggle component — matches the EditStaff switch styling
// ----------------------------------------------------------------------------
const ToggleField = ({ label, description, checked, onChange }) => (
  <div className={styles.toggleField}>
    <div className={styles.toggleText}>
      <span className={styles.toggleLabel}>{label}</span>
      {description && <span className={styles.toggleDesc}>{description}</span>}
    </div>
    <label className={styles.toggleSwitch}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={styles.slider}></span>
    </label>
  </div>
);

// ----------------------------------------------------------------------------
// Form Body
// ----------------------------------------------------------------------------
const LeaveTypeForm = ({ formData, setFormData, errors, mode }) => {
  const patch = (key, value) => setFormData((p) => ({ ...p, [key]: value }));
  const isUnlimited = formData.accrual_method === 'unlimited';

  return (
    <>
      {/* BASIC INFO */}
      <h3 className={styles.sectionTitle}>Basic Information</h3>
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <TextInput
            label="Code *"
            value={formData.code}
            onChange={(e) => patch('code', e.target.value.toUpperCase())}
            error={errors.code}
            disabled={mode === 'edit'}
            placeholder="e.g. ANNUAL"
            maxLength={20}
          />
          {mode === 'edit' && <span className={styles.helperText}>Code cannot be changed after creation.</span>}
        </div>
        <div className={styles.inputGroup}>
          <TextInput
            label="Name *"
            value={formData.name}
            onChange={(e) => patch('name', e.target.value)}
            error={errors.name}
            placeholder="e.g. Annual Leave"
          />
        </div>
      </div>

      <div className={styles.toggleGrid}>
        <ToggleField
          label="Paid Leave"
          description="Staff continue to receive their salary."
          checked={formData.is_paid}
          onChange={(v) => patch('is_paid', v)}
        />
        <ToggleField
          label="Requires Approval"
          description="Manager must approve before the leave is granted."
          checked={formData.requires_approval}
          onChange={(v) => patch('requires_approval', v)}
        />
        <ToggleField
          label="Requires Document"
          description="Supporting document must be uploaded (e.g. medical certificate)."
          checked={formData.requires_document}
          onChange={(v) => patch('requires_document', v)}
        />
      </div>

      {/* ENTITLEMENT & ACCRUAL */}
      <h3 className={styles.sectionTitle}>Entitlement & Accrual</h3>
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <SelectInput
            label="Accrual Method *"
            options={ACCRUAL_OPTIONS}
            value={formData.accrual_method}
            onChange={(e) => patch('accrual_method', e.target.value)}
          />
        </div>
        <div className={styles.inputGroup}>
          <TextInput
            label={isUnlimited ? 'Entitlement Days (n/a)' : 'Entitlement Days *'}
            type="number"
            step="1"
            min="0"
            value={formData.entitlement_days}
            onChange={(e) => patch('entitlement_days', e.target.value)}
            error={errors.entitlement_days}
            disabled={isUnlimited}
            placeholder={isUnlimited ? 'Unlimited' : 'e.g. 20'}
          />
        </div>
        <div className={styles.inputGroup}>
          <SelectInput
            label="Reset Frequency *"
            options={RESET_OPTIONS}
            value={formData.reset_frequency}
            onChange={(e) => patch('reset_frequency', e.target.value)}
          />
        </div>
      </div>

      <div className={styles.toggleGrid}>
        <ToggleField
          label="Allow Carryover"
          description="Unused days can roll over into the next period."
          checked={formData.carryover_allowed}
          onChange={(v) => patch('carryover_allowed', v)}
        />
        {formData.carryover_allowed && (
          <div className={styles.inputGroup}>
            <TextInput
              label="Max Carryover Days *"
              type="number"
              step="1"
              min="0"
              value={formData.max_carryover_days}
              onChange={(e) => patch('max_carryover_days', e.target.value)}
              error={errors.max_carryover_days}
              placeholder="e.g. 5"
            />
          </div>
        )}
      </div>

      {/* REQUEST RULES */}
      <h3 className={styles.sectionTitle}>Request Rules</h3>
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <TextInput
            label="Min Notice Days"
            type="number"
            step="1"
            min="0"
            value={formData.min_notice_days}
            onChange={(e) => patch('min_notice_days', e.target.value)}
            error={errors.min_notice_days}
            placeholder="0"
          />
        </div>
        <div className={styles.inputGroup}>
          <TextInput
            label="Max Consecutive Days (optional)"
            type="number"
            step="1"
            min="1"
            value={formData.max_consecutive_days}
            onChange={(e) => patch('max_consecutive_days', e.target.value)}
            error={errors.max_consecutive_days}
            placeholder="Leave blank for no limit"
          />
        </div>
      </div>

      {/* ELIGIBILITY */}
      <h3 className={styles.sectionTitle}>Eligibility</h3>
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <TextInput
            label="Min Service Months"
            type="number"
            step="1"
            min="0"
            value={formData.min_service_months}
            onChange={(e) => patch('min_service_months', e.target.value)}
            error={errors.min_service_months}
            placeholder="0"
          />
        </div>
        <div className={styles.inputGroup}>
          <SelectInput
            label="Employment Type *"
            options={EMPLOYMENT_OPTIONS}
            value={formData.employment_types}
            onChange={(e) => patch('employment_types', e.target.value)}
          />
        </div>
        <div className={styles.inputGroup}>
          <SelectInput
            label="Gender Restriction"
            options={GENDER_OPTIONS}
            value={formData.gender_restriction}
            onChange={(e) => patch('gender_restriction', e.target.value)}
          />
        </div>
      </div>

      {/* STATUS — edit only */}
      {mode === 'edit' && (
        <>
          <h3 className={styles.sectionTitle}>Status</h3>
          <div className={styles.toggleGrid}>
            <ToggleField
              label="Active"
              description="Inactive types cannot be selected for new requests."
              checked={formData.is_active}
              onChange={(v) => patch('is_active', v)}
            />
          </div>
        </>
      )}
    </>
  );
};

export default LeaveTypeForm;