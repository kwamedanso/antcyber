// pages/leave/PublicHolidays.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast, Toaster } from 'sonner';
import {
  FiPlus, FiRefreshCw, FiEdit2, FiTrash2, FiCalendar,
  FiChevronLeft, FiChevronRight, FiSearch, FiFlag,
} from 'react-icons/fi';
import { createPortal } from 'react-dom';
import TextInput from '../../../components/ui/TextInput';
import SelectInput from '../../../components/ui/SelectInput';
import DatePickerInput from '../../../components/ui/DatePickerInput';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import usePermissions from '../../../hooks/usePermissions';
import styles from './styles/PublicHolidays.module.css';

// ----------------------------------------------------------------------------
// Validation
// ----------------------------------------------------------------------------
const holidaySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150, 'Max 150 characters'),
  holiday_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'A valid date is required'),
  country_code: z.string().trim().min(2, 'Country code is required').max(5, 'Max 5 characters'),
});

const COUNTRIES = [
  { value: 'GH', label: 'Ghana (GH)' },
  { value: 'NG', label: 'Nigeria (NG)' },
  { value: 'KE', label: 'Kenya (KE)' },
  { value: 'ZA', label: 'South Africa (ZA)' },
  { value: 'US', label: 'United States (US)' },
  { value: 'GB', label: 'United Kingdom (GB)' },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const EMPTY_FORM = { name: '', holiday_date: '', country_code: 'GH' };

// ----------------------------------------------------------------------------
// Holiday Form Modal  (create + edit)
// ----------------------------------------------------------------------------
const HolidayModal = ({ mode, initial, onClose, onSubmit, isSubmitting }) => {
  const [formData, setFormData] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = holidaySchema.safeParse(formData);
    if (!result.success) {
      const formatted = {};
      result.error.issues.forEach((i) => { formatted[i.path[0]] = i.message; });
      setErrors(formatted);
      return;
    }
    setErrors({});
    onSubmit(result.data);
  };

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div
        className={styles.modalContent}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.modalHeader}>
          <div className={styles.modalHeaderIcon}>
            <FiCalendar size={20} />
          </div>
          <div>
            <h3 className={styles.modalTitle}>
              {mode === 'create' ? 'Add Public Holiday' : 'Edit Public Holiday'}
            </h3>
            <p className={styles.modalSubtitle}>
              {mode === 'create'
                ? 'Holidays are excluded from working-day calculations on leave requests.'
                : 'Update the holiday details.'}
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.inputGroup}>
            <TextInput
              label="Holiday Name *"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
              placeholder="e.g. Independence Day"
            />
          </div>

          <div className={styles.modalRow}>
            <div className={styles.inputGroup}>
              <DatePickerInput
                label="Date *"
                value={formData.holiday_date}
                onChange={(v) => setFormData((p) => ({ ...p, holiday_date: v }))}
                error={errors.holiday_date}
              />
            </div>
            <div className={styles.inputGroup}>
              <SelectInput
                label="Country *"
                options={COUNTRIES}
                value={formData.country_code}
                onChange={(e) => setFormData((p) => ({ ...p, country_code: e.target.value }))}
                error={errors.country_code}
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.modalCancel} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              {mode === 'create' ? 'Add Holiday' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
};

// ----------------------------------------------------------------------------
// Delete Confirm Modal
// ----------------------------------------------------------------------------
const DeleteModal = ({ holiday, onClose, onConfirm, isDeleting }) => {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div
        className={styles.modalContent}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={styles.modalTitle}>Delete Holiday</h3>
        <p className={styles.modalText}>
          Remove <strong>{holiday.name}</strong> on{' '}
          <strong>{formatDateLong(holiday.holiday_date)}</strong>? Future leave requests will
          count this day as a working day again. Existing requests are unaffected.
        </p>
        <div className={styles.modalActions}>
          <button type="button" className={styles.modalCancel} onClick={onClose} disabled={isDeleting}>
            Cancel
          </button>
          <button type="button" className={styles.modalConfirm} onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete Holiday'}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
const formatDateLong = (iso) => {
  if (!iso) return '';
  const d = new Date(`${iso.split('T')[0]}T00:00:00`);
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

const groupByMonth = (holidays) => {
  const groups = {};
  holidays.forEach((h) => {
    const d = new Date(`${h.holiday_date.split('T')[0]}T00:00:00`);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!groups[key]) {
      groups[key] = { year: d.getFullYear(), month: d.getMonth(), items: [] };
    }
    groups[key].items.push(h);
  });
  return Object.values(groups);
};

// ----------------------------------------------------------------------------
// Main Component
// ----------------------------------------------------------------------------
const PublicHolidays = () => {
  const navigate = useNavigate();
  const { has } = usePermissions();
  const canCreate = has('leave_holiday', 'create');
  const canUpdate = has('leave_holiday', 'update');
  const canDelete = has('leave_holiday', 'delete');
  const [year, setYear] = useState(new Date().getFullYear());
  const [countryFilter, setCountryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => { document.title = 'Public Holidays | Ant Cyber Portal'; }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { setPage(1); }, [year, countryFilter, debouncedSearch, limit]);

  const queryParams = {
    year,
    country_code: countryFilter || undefined,
    page,
    limit,
  };

  const { data: response, isLoading, isFetching, refetch } = usePrivateQuery(
    ['public-holidays', queryParams],
    '/api/leave/holidays',
    queryParams,
    { keepPreviousData: true, staleTime: 30_000 }
  );

  const rawItems = response?.data?.results || [];
  const pagination = response?.data?.pagination || { page: 1, total_pages: 1, total: 0 };

  // Client-side search filter (the endpoint doesn't accept `search`)
  const items = debouncedSearch
    ? rawItems.filter((h) => h.name.toLowerCase().includes(debouncedSearch.toLowerCase()))
    : rawItems;

  // ---- Mutations ----
  const { mutate: create, isPending: isCreating } = usePrivateMutation({
    targetQueryKey: ['public-holidays'],
    onSuccess: () => {
      toast.success('Public holiday added.', { duration: 3000 });
      setCreateOpen(false);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to add holiday.', { duration: 4000 }),
  });

  const { mutate: update, isPending: isUpdating } = usePrivateMutation({
    targetQueryKey: ['public-holidays'],
    onSuccess: () => {
      toast.success('Public holiday updated.', { duration: 3000 });
      setEditTarget(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to update holiday.', { duration: 4000 }),
  });

  const { mutate: remove, isPending: isDeleting } = usePrivateMutation({
    targetQueryKey: ['public-holidays'],
    onSuccess: () => {
      toast.success('Public holiday deleted.', { duration: 3000 });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to delete holiday.', { duration: 4000 }),
  });

  const handleCreate = (data) => create({ url: '/api/leave/holidays', method: 'POST', data });
  const handleUpdate = (data) => update({ url: `/api/leave/holidays/${editTarget?.id}`, method: 'PATCH', data });
  const handleDelete = () => remove({ url: `/api/leave/holidays/${deleteTarget?.id}`, method: 'DELETE' });

  // Group by month for a nicer visual
  const grouped = groupByMonth(items);

  // Year selector: current year ± 3
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Public Holidays</h1>
            <p className={styles.subtitle}>
              Holidays are excluded when calculating working days for leave requests.
            </p>
          </div>
          {canCreate && (
            <Button onClick={() => setCreateOpen(true)}>
              <FiPlus size={16} style={{ marginRight: '6px' }} />
              Add Holiday
            </Button>
          )}
        </header>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by holiday name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.toolbarActions}>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className={styles.filterSelect}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">All Countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <button className={styles.iconBtn} onClick={() => refetch()} disabled={isFetching}>
                <FiRefreshCw size={16} className={isFetching ? styles.spin : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className={styles.emptyState}>Loading holidays...</div>
          ) : items.length === 0 ? (
            <div className={styles.emptyState}>
              <FiFlag size={32} style={{ color: '#d1d5db', marginBottom: '0.75rem' }} />
              <p>No public holidays found for {year}.</p>
              <p className={styles.emptyHint}>Add one to have it excluded from leave-day calculations.</p>
            </div>
          ) : (
            <div className={styles.groupsContainer}>
              {grouped.map((group) => (
                <section key={`${group.year}-${group.month}`} className={styles.monthGroup}>
                  <header className={styles.monthHeader}>
                    <span className={styles.monthName}>{MONTHS[group.month]}</span>
                    <span className={styles.monthYear}>{group.year}</span>
                    <span className={styles.monthCount}>{group.items.length} holiday{group.items.length === 1 ? '' : 's'}</span>
                  </header>
                  <ul className={styles.holidayList}>
                    {group.items.map((holiday) => {
                      const d = new Date(`${holiday.holiday_date.split('T')[0]}T00:00:00`);
                      return (
                        <li key={holiday.id} className={styles.holidayItem}>
                          <div className={styles.dateBadge}>
                            <span className={styles.dateDay}>{d.getDate()}</span>
                            <span className={styles.dateWeekday}>
                              {d.toLocaleDateString('en-GB', { weekday: 'short' })}
                            </span>
                          </div>
                          <div className={styles.holidayBody}>
                            <span className={styles.holidayName}>{holiday.name}</span>
                            <span className={styles.holidayMeta}>
                              <span className={styles.countryTag}>{holiday.country_code}</span>
                              <span>{formatDateLong(holiday.holiday_date)}</span>
                            </span>
                          </div>
                          <div className={styles.holidayActions}>
                            {canUpdate && (
                              <button
                                className={styles.iconActionBtn}
                                onClick={() => setEditTarget(holiday)}
                                title="Edit"
                              >
                                <FiEdit2 size={14} />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                className={`${styles.iconActionBtn} ${styles.iconActionDanger}`}
                                onClick={() => setDeleteTarget(holiday)}
                                title="Delete"
                              >
                                <FiTrash2 size={14} />
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {/* Pagination (only when many holidays for a big country / year) */}
          {pagination.total_pages > 1 && (
            <div className={styles.pagination}>
              <div className={styles.pageInfo}>
                Showing {(pagination.page - 1) * pagination.limit + 1}–
                {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} holidays
              </div>
              <div className={styles.pageControls}>
                <div className={styles.rowsPerPage}>
                  <span>Rows per page:</span>
                  <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className={styles.pageSelect}>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <div className={styles.pageNav}>
                  <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                    <FiChevronLeft size={16} />
                  </button>
                  <span className={styles.pageIndicator}>
                    Page {pagination.page} of {pagination.total_pages}
                  </span>
                  <button className={styles.pageBtn} disabled={page >= pagination.total_pages} onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}>
                    <FiChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {createOpen && (
        <HolidayModal
          mode="create"
          initial={{ ...EMPTY_FORM, holiday_date: `${year}-01-01` }}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
          isSubmitting={isCreating}
        />
      )}

      {editTarget && (
        <HolidayModal
          mode="edit"
          initial={{
            name: editTarget.name,
            holiday_date: editTarget.holiday_date.split('T')[0],
            country_code: editTarget.country_code,
          }}
          onClose={() => setEditTarget(null)}
          onSubmit={handleUpdate}
          isSubmitting={isUpdating}
        />
      )}

      {deleteTarget && (
        <DeleteModal
          holiday={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
};

export default PublicHolidays;