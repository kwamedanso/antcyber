export const toDateOnly = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value.split('T')[0];
  const y = value.getFullYear();
  const m = String(value.getMonth() + 1).padStart(2, '0');
  const d = String(value.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const addDaysToDateOnly = (dateStr, days = 1) => {
  if (!dateStr) return '';
  const clean = toDateOnly(dateStr);
  const d = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(d.getTime())) return '';
  d.setDate(d.getDate() + days);
  return toDateOnly(d);
};

export const getTaskDeadlineMeta = (task) => {
  if (!task?.due_date) return null;
  if (task.status === 'done' || task.status === 'cancelled') return null;

  const dueStr = toDateOnly(task.due_date);
  const todayStr = toDateOnly(new Date());

  const dueMs = new Date(`${dueStr}T00:00:00`).getTime();
  const todayMs = new Date(`${todayStr}T00:00:00`).getTime();
  const diffDays = Math.round((dueMs - todayMs) / 86400000);

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return {
      isOverdue: true,
      isDueSoon: false,
      diffDays,
      label: abs === 1 ? '1d overdue' : `${abs}d overdue`,
      color: '#dc2626',
      bg: '#fee2e2',
    };
  }

  if (diffDays <= 2) {
    return {
      isOverdue: false,
      isDueSoon: true,
      diffDays,
      label: diffDays === 0 ? 'Due today' : diffDays === 1 ? 'Due tomorrow' : 'Due in 2d',
      color: '#b45309',
      bg: '#fef3c7',
    };
  }

  return null;
};
