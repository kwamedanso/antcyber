import React, { useMemo } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { usePrivateQuery } from '../../hooks/usePrivateQuery';
import styles from './styles/StaffAssignmentsSection.module.css';

const StaffAssignmentsSection = ({
  assignments = [],
  onChange,
  currentStaffUuid = null,
}) => {
  const { data: unitsRes } = usePrivateQuery(
    ['org-units'],
    '/api/org-units',
    {},
    { staleTime: 60_000 }
  );

  const { data: staffRes } = usePrivateQuery(
    ['staff', { limit: 100, employment_status: 'active' }],
    '/api/staff',
    { limit: 100, employment_status: 'active' },
    { staleTime: 60_000 }
  );

  const orgUnits = useMemo(() => {
    const list = unitsRes?.data || [];
    const selectedIds = new Set(assignments.map((a) => a.org_unit_id).filter(Boolean));
    return list.filter((u) => u.is_active || selectedIds.has(u.id));
  }, [unitsRes, assignments]);

  const reportingHeads = useMemo(() => {
    const list = staffRes?.data?.results || [];
    return list.filter((s) => !currentStaffUuid || s.id !== currentStaffUuid);
  }, [staffRes, currentStaffUuid]);

  const handleAdd = () => {
    const hasActivePrimary = assignments.some((a) => a.is_primary && !a.effective_to);
    const today = new Date().toISOString().split('T')[0];

    onChange([
      ...assignments,
      {
        org_unit_id: '',
        reports_to_staff_id: '',
        is_primary: !hasActivePrimary,
        is_unit_lead: false,
        effective_from: today,
        effective_to: '',
      },
    ]);
  };

  const handleRemove = (idx) => {
    onChange(assignments.filter((_, i) => i !== idx));
  };

  const handleFieldChange = (idx, key, value) => {
    const next = assignments.map((item, i) => {
      if (i !== idx) {
        // Ensure at most one active primary assignment in the UI
        if (key === 'is_primary' && value === true && !assignments[idx]?.effective_to && !item.effective_to) {
          return { ...item, is_primary: false };
        }
        return item;
      }
      return { ...item, [key]: value };
    });
    onChange(next);
  };

  return (
    <div className={styles.sectionWrapper}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.sectionTitle}>Divisions & Reporting Structure</h3>
          <p className={styles.helper}>
            Assign this staff member to one or more organizational divisions/units and specify their reporting head.
          </p>
        </div>
        <button type="button" className={styles.addBtn} onClick={handleAdd}>
          <FiPlus /> Add Assignment
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className={styles.emptyState}>
          No division or reporting head assigned yet. Click &quot;Add Assignment&quot; to assign one.
        </div>
      ) : (
        assignments.map((assignment, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardLabel}>
                <span>Assignment #{idx + 1}</span>
                {assignment.is_primary && !assignment.effective_to && (
                  <span className={styles.primaryTag}>Primary</span>
                )}
                {assignment.is_unit_lead && (
                  <span className={styles.leadTag}>Unit Lead</span>
                )}
              </div>
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => handleRemove(idx)}
                title="Remove assignment"
              >
                <FiTrash2 size={14} />
              </button>
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.fieldCol}>
                <label className={styles.fieldLabel}>Division / Unit *</label>
                <select
                  className={styles.select}
                  value={assignment.org_unit_id}
                  onChange={(e) => handleFieldChange(idx, 'org_unit_id', e.target.value)}
                >
                  <option value="">Select division or unit...</option>
                  {orgUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      [{unit.code}] {unit.name} ({unit.unit_type})
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.fieldCol}>
                <label className={styles.fieldLabel}>Reports To (Reporting Head)</label>
                <select
                  className={styles.select}
                  value={assignment.reports_to_staff_id || ''}
                  onChange={(e) =>
                    handleFieldChange(idx, 'reports_to_staff_id', e.target.value)
                  }
                >
                  <option value="">None / Top-level</option>
                  {reportingHeads.map((head) => (
                    <option key={head.id} value={head.id}>
                      {head.full_name} ({head.staff_id})
                      {head.rank ? ` — ${head.rank}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.fieldCol}>
                <label className={styles.fieldLabel}>Effective From</label>
                <input
                  type="date"
                  className={styles.input}
                  value={assignment.effective_from || ''}
                  onChange={(e) =>
                    handleFieldChange(idx, 'effective_from', e.target.value)
                  }
                />
              </div>

              <div className={styles.fieldCol}>
                <label className={styles.fieldLabel}>Effective To (Optional)</label>
                <input
                  type="date"
                  className={styles.input}
                  value={assignment.effective_to || ''}
                  onChange={(e) =>
                    handleFieldChange(idx, 'effective_to', e.target.value)
                  }
                />
              </div>
            </div>

            <div className={styles.togglesRow}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={Boolean(assignment.is_primary)}
                  onChange={(e) =>
                    handleFieldChange(idx, 'is_primary', e.target.checked)
                  }
                />
                <span>Primary division/unit</span>
              </label>

              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={Boolean(assignment.is_unit_lead)}
                  onChange={(e) =>
                    handleFieldChange(idx, 'is_unit_lead', e.target.checked)
                  }
                />
                <span>Division / Unit Head (Lead)</span>
              </label>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default StaffAssignmentsSection;
