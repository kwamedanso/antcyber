// pages/leave/modals/ProcessYearRolloverModal.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { FiX, FiCalendar, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { createPortal } from 'react-dom';
import Button from '../../../../components/ui/Button';
import styles from './ProcessYearRolloverModal.module.css';

/**
 * ProcessYearRolloverModal
 *
 * Props:
 *   defaultFromYear — usually current year
 *   onClose
 *   onSubmit        — receives { from_year, to_year }
 *   isSubmitting
 *   result          — optional success payload to display post-submit:
 *                     { created, skipped, staff_count, leave_types, from_year, to_year }
 */
const ProcessYearRolloverModal = ({
  defaultFromYear,
  onClose,
  onSubmit,
  isSubmitting,
  result,
}) => {
  const [fromYear, setFromYear] = useState(defaultFromYear);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape' && !isSubmitting) onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose, isSubmitting]);

  const toYear = Number(fromYear) + 1;

  const fromYearOptions = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: 4 }, (_, i) => current - 2 + i);
  }, []);

  const handleConfirm = () => {
    onSubmit({ from_year: Number(fromYear), to_year: toYear });
  };

  // --- Success view ---------------------------------------------------------
  if (result) {
    return createPortal(
      <div className={styles.modalOverlay} onClick={onClose}>
        <div
          className={styles.modalContent}
          onClick={(e) => e.stopPropagation()}
        >
          <header className={styles.modalHeader}>
            <div className={`${styles.modalHeaderIcon} ${styles.iconSuccess}`}>
              <FiCheckCircle size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <h3 className={styles.modalTitle}>Rollover Complete</h3>
              <p className={styles.modalSubtitle}>
                {result.from_year} → {result.to_year}
              </p>
            </div>
          </header>

          <div className={styles.resultGrid}>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Created</span>
              <span className={`${styles.resultValue} ${styles.resultValueGood}`}>
                {result.created}
              </span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Already Existed</span>
              <span className={styles.resultValue}>{result.skipped}</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Carryover Updated</span>
              <span className={styles.resultValue}>{result.updated ?? 0}</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Ineligible Removed</span>
              <span className={styles.resultValue}>{result.removed ?? 0}</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Staff Processed</span>
              <span className={styles.resultValue}>{result.staff_count}</span>
            </div>
            <div className={styles.resultStat}>
              <span className={styles.resultLabel}>Leave Types</span>
              <span className={styles.resultValue}>{result.leave_types}</span>
            </div>
          </div>

          <p className={styles.resultNote}>
            {result.created === 0 && (result.updated ?? 0) === 0 && (result.removed ?? 0) === 0
              ? 'All eligible staff already had up-to-date balance rows for the target year.'
              : `Eligibility (including gender) and rollover balances have been synced for ${result.to_year}.`}
          </p>

          <div className={styles.actions}>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  // --- Confirmation view ----------------------------------------------------
  return createPortal(
    <div className={styles.modalOverlay} onClick={isSubmitting ? undefined : onClose}>
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.modalHeader}>
          <div className={styles.modalHeaderIcon}>
            <FiCalendar size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 className={styles.modalTitle}>Process Year Rollover</h3>
            <p className={styles.modalSubtitle}>
              Create new balance rows for the incoming year.
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={isSubmitting}>
            <FiX size={18} />
          </button>
        </header>

        <div className={styles.warningBanner}>
          <FiAlertTriangle size={16} />
          <span>
            This is <strong>safe to run more than once</strong> — existing eligible balances
            keep their usage, while eligibility (such as gender) is re-evaluated to add
            newly eligible rows and clean up unused ineligible rows.
          </span>
        </div>

        <div className={styles.yearSelector}>
          <div className={styles.yearField}>
            <label className={styles.yearLabel}>From Year</label>
            <select
              className={styles.yearSelect}
              value={fromYear}
              onChange={(e) => setFromYear(Number(e.target.value))}
              disabled={isSubmitting}
            >
              {fromYearOptions.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className={styles.yearArrow}>→</div>

          <div className={styles.yearField}>
            <label className={styles.yearLabel}>To Year</label>
            <div className={styles.yearReadonly}>{toYear}</div>
          </div>
        </div>

        <div className={styles.summaryBox}>
          <span className={styles.summaryTitle}>What will happen</span>
          <ul className={styles.summaryList}>
            <li>Every eligible active staff member gets a balance row for <strong>{toYear}</strong>.</li>
            <li>Eligibility rules (such as gender restriction and minimum service) are re-evaluated.</li>
            <li>Unused balance rows that are no longer eligible are cleaned up automatically.</li>
            <li>
              <strong>Carryover</strong> is applied only for types that allow it — unused days
              from {fromYear} move over, capped by each type&apos;s max carryover.
            </li>
            <li>Unlimited-type leaves and non-yearly types are skipped.</li>
          </ul>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <Button
            type="button"
            onClick={handleConfirm}
            isLoading={isSubmitting}
          >
            Process Rollover
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProcessYearRolloverModal;