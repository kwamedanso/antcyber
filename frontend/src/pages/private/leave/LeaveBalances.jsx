// pages/leave/LeaveBalances.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiSearch, FiRefreshCw, FiChevronLeft, FiChevronRight,
  FiSliders, FiEye, FiTrendingUp, FiUsers, FiCalendar,
} from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import usePermissions from '../../../hooks/usePermissions';
import AdjustBalanceModal from './modals/AdjustBalanceModal';
import ProcessYearRolloverModal from './modals/ProcessYearRolloverModal';
import styles from './styles/LeaveBalances.module.css';

const fmtDate = (iso) => (iso ? format(new Date(`${iso.split('T')[0]}T00:00:00`), 'dd MMM yyyy') : '—');
const fmtNum = (n) => Number(n ?? 0).toFixed(2);

const LeaveBalances = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasAny } = usePermissions();
  const canAdjust = hasAny([['leave_balance', 'adjust'], ['leave_balance', 'update']]);
  const canRollover = hasAny([['leave_balance', 'recalculate'], ['leave_balance', 'create']]);

  // Filters (URL-driven so refresh / bookmarks work)
  const staffId = searchParams.get('staff_id') || '';
  const leaveTypeId = searchParams.get('leave_type_id') || '';
  const periodYear = searchParams.get('year') || '';

  const [staffSearch, setStaffSearch] = useState('');
  const [debouncedStaffSearch, setDebouncedStaffSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [rolloverOpen, setRolloverOpen] = useState(false);
  const [rolloverResult, setRolloverResult] = useState(null);

  useEffect(() => { document.title = 'Leave Balances | Ant Cyber Portal'; }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedStaffSearch(staffSearch), 400);
    return () => clearTimeout(t);
  }, [staffSearch]);

  useEffect(() => { setPage(1); }, [staffId, leaveTypeId, periodYear, limit]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value);
    else p.delete(key);
    setSearchParams(p);
  };

  // -------- Lookups --------
  const { data: staffRes } = usePrivateQuery(
    ['staff-lookup', { q: debouncedStaffSearch }],
    '/api/staff',
    { search: debouncedStaffSearch || undefined, limit: 50, employment_status: 'active' },
    { staleTime: 60_000 }
  );
  const staffOptions = useMemo(() => staffRes?.data?.results || [], [staffRes]);

  const { data: typesRes } = usePrivateQuery(
    ['leave-types', 'all'],
    '/api/leave/types',
    { limit: 100 },
    { staleTime: 5 * 60_000 }
  );
  const leaveTypes = typesRes?.data?.results || [];

  // -------- Query --------
  const queryParams = {
    page, limit,
    staff_id: staffId || undefined,
    leave_type_id: leaveTypeId || undefined,
    period_start: periodYear ? `${periodYear}-01-01` : undefined,
  };

  const { data: res, isLoading, isFetching, refetch } = usePrivateQuery(
    ['leave-balances', queryParams],
    '/api/leave/balances',
    queryParams,
    { keepPreviousData: true, staleTime: 30_000 }
  );
  const items = res?.data?.results || [];
  const pagination = res?.data?.pagination || { page: 1, total_pages: 1, total: 0 };

  // -------- Adjust mutation --------
  const { mutate: adjustBalance, isPending: isAdjusting } = usePrivateMutation({
    targetQueryKey: ['leave-balances'],
    onSuccess: () => {
      toast.success('Balance adjusted successfully.', { duration: 3000 });
      setAdjustTarget(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to adjust balance.', { duration: 4000 }),
  });

  const handleAdjustSubmit = (payload) => {
    adjustBalance({
      url: `/api/leave/balances/${adjustTarget?.id}/adjust`,
      method: 'PATCH',
      data: payload,
    });
  };

  // -------- Rollover mutation --------
  const { mutate: processRollover, isPending: isRollingOver } = usePrivateMutation({
    targetQueryKey: ['leave-balances'],
    onSuccess: (resp) => {
      const data = resp?.data || resp;
      setRolloverResult(data);
      refetch();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Rollover failed.', { duration: 5000 });
    },
  });

  const handleRolloverSubmit = (payload) => {
    processRollover({
      url: '/api/leave/balances/rollover',
      method: 'POST',
      data: payload,
    });
  };

  const closeRollover = () => {
    setRolloverOpen(false);
    setRolloverResult(null);
  };

  const hasFilters = Boolean(staffId || leaveTypeId || periodYear);
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 7 }, (_, i) => currentYear - 3 + i);

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Leave Balances</h1>
            <p className={styles.subtitle}>
              Manage staff entitlements, used days, and manual adjustments.
            </p>
          </div>
          {canRollover && (
            <div className={styles.headerActions}>
              <button
                className={styles.rolloverBtn}
                onClick={() => setRolloverOpen(true)}
              >
                <FiCalendar size={15} />
                <span>Process Year Rollover</span>
              </button>
            </div>
          )}
        </header>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Toolbar */}
          <div className={styles.toolbar}>
            <div className={styles.filters}>
              <select
                className={styles.filterSelect}
                value={staffId}
                onChange={(e) => updateParam('staff_id', e.target.value)}
              >
                <option value="">All Staff</option>
                {staffOptions.map((s) => (
                  <option key={s.staff_id} value={s.staff_id}>
                    {s.full_name} ({s.staff_id})
                  </option>
                ))}
              </select>

              <select
                className={styles.filterSelect}
                value={leaveTypeId}
                onChange={(e) => updateParam('leave_type_id', e.target.value)}
              >
                <option value="">All Leave Types</option>
                {leaveTypes.map((t) => (
                  <option key={t?.id} value={t?.id}>{t.name}</option>
                ))}
              </select>

              <select
                className={styles.filterSelect}
                value={periodYear}
                onChange={(e) => updateParam('year', e.target.value)}
              >
                <option value="">All Years</option>
                {yearOptions.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              {hasFilters && (
                <button
                  className={styles.clearBtn}
                  onClick={() => setSearchParams({})}
                >
                  Clear
                </button>
              )}
            </div>

            <button className={styles.iconBtn} onClick={() => refetch()} disabled={isFetching}>
              <FiRefreshCw size={16} className={isFetching ? styles.spin : ''} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Table */}
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Leave Type</th>
                  <th>Period</th>
                  <th>Entitlement</th>
                  <th>Carried</th>
                  <th>Used</th>
                  <th>Pending</th>
                  <th>Adjust</th>
                  <th className={styles.colAvailable}>Available</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan="10" className={styles.emptyState}>Loading balances...</td></tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan="10" className={styles.emptyState}>
                      No balance records found.{hasFilters && ' Try clearing your filters.'}
                    </td>
                  </tr>
                ) : (
                  items.map((b) => {
                    const available = Number(b.available_days ?? 0);
                    const low = available <= 0;
                    return (
                      <tr key={b?.id} className={styles.tableRow}>
                        <td>
                          <div className={styles.staffCell}>
                            <div className={styles.staffAvatar}>
                              {b.staff_name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div>
                              <div className={styles.staffName}>{b.staff_name}</div>
                              <div className={styles.staffId}>{b.staff_id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={styles.typeBadge}>{b.leave_type_name}</span>
                          <div className={styles.typeCode}>{b.leave_type_code}</div>
                        </td>
                        <td>
                          <div className={styles.periodCell}>
                            <span>{fmtDate(b.period_start)}</span>
                            <span className={styles.periodSep}>→</span>
                            <span>{fmtDate(b.period_end)}</span>
                          </div>
                        </td>
                        <td><span className={styles.numCell}>{fmtNum(b.entitlement_days)}</span></td>
                        <td><span className={styles.numCell}>{fmtNum(b.carried_over_days)}</span></td>
                        <td><span className={styles.numCell}>{fmtNum(b.used_days)}</span></td>
                        <td>
                          <span className={`${styles.numCell} ${Number(b.pending_days) > 0 ? styles.numCellAmber : ''}`}>
                            {fmtNum(b.pending_days)}
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.numCell} ${Number(b.adjustment_days) !== 0 ? styles.numCellBlue : ''}`}>
                            {Number(b.adjustment_days) > 0 ? '+' : ''}{fmtNum(b.adjustment_days)}
                          </span>
                        </td>
                        <td className={styles.colAvailable}>
                          <span className={`${styles.availableCell} ${low ? styles.availableLow : styles.availableOk}`}>
                            {available.toFixed(2)}
                          </span>
                        </td>
                        <td>
                          <div className={styles.rowActions}>
                            <button
                              className={styles.actionIconBtn}
                              title="View staff balances"
                              onClick={() => navigate(`/admin/leave/balances/staff/${b.staff_id}`)}
                            >
                              <FiEye size={14} />
                            </button>
                            {canAdjust && (
                              <button
                                className={`${styles.actionIconBtn} ${styles.actionIconPrimary}`}
                                title="Adjust balance"
                                onClick={() => setAdjustTarget(b)}
                              >
                                <FiSliders size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className={styles.pagination}>
            <div className={styles.pageInfo}>
              {pagination.total === 0
                ? 'No results'
                : `Showing ${(pagination.page - 1) * pagination.limit + 1}–${Math.min(pagination.page * pagination.limit, pagination.total)} of ${pagination.total}`}
            </div>
            <div className={styles.pageControls}>
              <div className={styles.rowsPerPage}>
                <span>Rows:</span>
                <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className={styles.pageSelect}>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
              <div className={styles.pageNav}>
                <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  <FiChevronLeft size={16} />
                </button>
                <span className={styles.pageIndicator}>Page {pagination.page} of {pagination.total_pages}</span>
                <button className={styles.pageBtn} disabled={page >= pagination.total_pages} onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}>
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {adjustTarget && (
        <AdjustBalanceModal
          balance={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSubmit={handleAdjustSubmit}
          isSubmitting={isAdjusting}
        />
      )}

      {rolloverOpen && (
        <ProcessYearRolloverModal
          defaultFromYear={currentYear}
          onClose={closeRollover}
          onSubmit={handleRolloverSubmit}
          isSubmitting={isRollingOver}
          result={rolloverResult}
        />
      )}
    </div>
  );
};

export default LeaveBalances;