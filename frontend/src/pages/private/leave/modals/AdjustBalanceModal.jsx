// pages/leave/modals/AdjustBalanceModal.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast } from 'sonner';
import { FiX, FiSliders, FiInfo } from 'react-icons/fi';
import { createPortal } from 'react-dom';
import TextAreaInput from '../../../../components/ui/TextAreaInput';
import Button from '../../../../components/ui/Button';
import styles from './AdjustBalanceModal.module.css';

// Deltas — every field is optional; at least one must be filled.
const adjustSchema = z
  .object({
    adjustment_days: z.string(),
    entitlement_days: z.string(),
    carried_over_days: z.string(),
    reason: z.string().trim().min(1, 'A reason is required').max(500, 'Max 500 characters'),
  })
  .refine(
    (d) =>
      d.adjustment_days !== '' ||
      d.entitlement_days !== '' ||
      d.carried_over_days !== '',
    { message: 'Provide at least one adjustment', path: ['adjustment_days'] }
  )
  .refine((d) => d.adjustment_days === '' || !Number.isNaN(Number(d.adjustment_days)), {
    message: 'Must be a number',
    path: ['adjustment_days'],
  })
  .refine((d) => d.entitlement_days === '' || !Number.isNaN(Number(d.entitlement_days)), {
    message: 'Must be a number',
    path: ['entitlement_days'],
  })
  .refine((d) => d.carried_over_days === '' || !Number.isNaN(Number(d.carried_over_days)), {
    message: 'Must be a number',
    path: ['carried_over_days'],
  });

const fmt = (v) => Number(v ?? 0).toFixed(2);

/**
 * AdjustBalanceModal
 *
 * Props:
 *   balance   — the raw balance row from the API (must include id, entitlement_days,
 *               carried_over_days, used_days, pending_days, adjustment_days,
 *               leave_type_name, leave_type_code, available_days)
 *   onClose
 *   onSubmit  — receives { adjustment_days?, entitlement_days?, carried_over_days?, reason }
 *   isSubmitting
 */
const AdjustBalanceModal = ({ balance, onClose, onSubmit, isSubmitting }) => {
  const [form, setForm] = useState({
    adjustment_days: '',
    entitlement_days: '',
    carried_over_days: '',
    reason: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const patch = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = adjustSchema.safeParse(form);
    if (!result.success) {
      const formatted = {};
      result.error.issues.forEach((i) => { formatted[i.path[0]] = i.message; });
      setErrors(formatted);
      return;
    }
    setErrors({});

    const payload = { reason: form.reason.trim() };
    if (form.adjustment_days !== '') payload.adjustment_days = Number(form.adjustment_days);
    if (form.entitlement_days !== '') payload.entitlement_days = Number(form.entitlement_days);
    if (form.carried_over_days !== '') payload.carried_over_days = Number(form.carried_over_days);
    onSubmit(payload);
  };

  // Live preview of new totals
  const newEntitlement =
    Number(balance.entitlement_days || 0) + (form.entitlement_days !== '' ? Number(form.entitlement_days) : 0);
  const newCarried =
    Number(balance.carried_over_days || 0) + (form.carried_over_days !== '' ? Number(form.carried_over_days) : 0);
  const newAdjustment =
    Number(balance.adjustment_days || 0) + (form.adjustment_days !== '' ? Number(form.adjustment_days) : 0);
  const newAvailable =
    newEntitlement + newCarried + newAdjustment -
    Number(balance.used_days || 0) - Number(balance.pending_days || 0);

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div
        className={styles.modalContent}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.modalHeader}>
          <div className={styles.modalHeaderIcon}><FiSliders size={20} /></div>
          <div style={{ flex: 1 }}>
            <h3 className={styles.modalTitle}>Adjust Balance</h3>
            <p className={styles.modalSubtitle}>
              {balance.leave_type_name}
              {balance.leave_type_code && <> · <strong>{balance.leave_type_code}</strong></>}
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={isSubmitting}>
            <FiX size={18} />
          </button>
        </header>

        <div className={styles.currentState}>
          <div>
            <span className={styles.stateLabel}>Available Now</span>
            <span className={styles.stateValue}>{fmt(balance.available_days)} days</span>
          </div>
          <div>
            <span className={styles.stateLabel}>After Adjustment</span>
            <span className={`${styles.stateValue} ${newAvailable >= 0 ? styles.stateValueGood : styles.stateValueBad}`}>
              {newAvailable.toFixed(2)} days
            </span>
          </div>
        </div>

        <div className={styles.helpBanner}>
          <FiInfo size={14} />
          <span>
            Values are <strong>deltas</strong>, not absolutes. Use positive numbers to add,
            negative numbers to subtract.
          </span>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Adjustment (±)</label>
              <input
                type="number"
                step="0.5"
                className={styles.nativeInput}
                placeholder="e.g. 2.5 or -1"
                value={form.adjustment_days}
                onChange={(e) => patch('adjustment_days', e.target.value)}
              />
              {errors.adjustment_days && <span className={styles.errorText}>{errors.adjustment_days}</span>}
              <span className={styles.fieldHint}>General correction</span>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Entitlement (±)</label>
              <input
                type="number"
                step="0.5"
                className={styles.nativeInput}
                placeholder="e.g. 5"
                value={form.entitlement_days}
                onChange={(e) => patch('entitlement_days', e.target.value)}
              />
              {errors.entitlement_days && <span className={styles.errorText}>{errors.entitlement_days}</span>}
              <span className={styles.fieldHint}>Change granted days</span>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Carry-over (±)</label>
              <input
                type="number"
                step="0.5"
                className={styles.nativeInput}
                placeholder="e.g. 3"
                value={form.carried_over_days}
                onChange={(e) => patch('carried_over_days', e.target.value)}
              />
              {errors.carried_over_days && <span className={styles.errorText}>{errors.carried_over_days}</span>}
              <span className={styles.fieldHint}>Rollover from prior period</span>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <TextAreaInput
              label="Reason *"
              rows={3}
              placeholder="e.g. Granting 3 extra days for Q4 project extension"
              value={form.reason}
              onChange={(e) => patch('reason', e.target.value)}
              error={errors.reason}
            />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>Apply Adjustment</Button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
};

export default AdjustBalanceModal;