export const formatAssignmentDate = (value) => {
  if (!value) return '';
  return String(value).split('T')[0];
};

export const normalizeAssignmentsForForm = (assignments = []) =>
  (Array.isArray(assignments) ? assignments : []).map((a) => ({
    org_unit_id: a.org_unit_id || '',
    reports_to_staff_id: a.reports_to_staff_id || '',
    is_primary: a.is_primary !== undefined ? Boolean(a.is_primary) : true,
    is_unit_lead: Boolean(a.is_unit_lead),
    effective_from: formatAssignmentDate(a.effective_from),
    effective_to: formatAssignmentDate(a.effective_to),
  }));

export const validateStaffAssignments = (assignments = []) => {
  let activePrimaryCount = 0;
  for (let i = 0; i < assignments.length; i++) {
    const a = assignments[i];
    if (!a.org_unit_id) {
      return `Assignment #${i + 1} requires a division or unit.`;
    }
    if (a.effective_from && a.effective_to && a.effective_to < a.effective_from) {
      return `Assignment #${i + 1}: effective end date cannot precede start date.`;
    }
    if (a.is_primary && !a.effective_to) {
      activePrimaryCount++;
      if (activePrimaryCount > 1) {
        return 'Only one active primary division/unit assignment is allowed.';
      }
    }
  }
  return null;
};
