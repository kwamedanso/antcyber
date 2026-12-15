// pages/leave/MyLeaveRequests.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiPlus, FiRefreshCw, FiMoreVertical, FiEye, FiEdit2, FiSend,
  FiXCircle, FiClock, FiCheckCircle, FiSlash, FiPaperclip,
  FiChevronLeft, FiChevronRight, FiTrendingUp,
} from 'react-icons/fi';
import { createPortal } from 'react-dom';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import useAuth from '../../../hooks/useAuth';
import usePermissions from '../../../hooks/usePermissions';
import styles from './styles/MyLeaveRequests.module.css';

// ----------------------------------------------------------------------------
// Shared status styles
// ----------------------------------------------------------------------------
const STATUS_STYLE = {
  draft:     { color: '#6b7280', bg: '#f3f4f6', label: 'Draft',     icon: FiClock },
  pending:   { color: '#b45309', bg: '#fef3c7', label: 'Pending',   icon: FiClock },
  approved:  { color: '#16a34a', bg: '#dcfce7', label: 'Approved',  icon: FiCheckCircle },
  rejected:  { color: '#dc2626', bg: '#fee2e2', label: 'Rejected',  icon: FiXCircle },
  cancelled: { color: '#6b7280', bg: '#e5e7eb', label: 'Cancelled', icon: FiSlash },
};
const TABS = ['all', 'pending', 'approved', 'rejected', 'cancelled', 'draft'];

const fmt = (iso) => (iso ? format(new Date(`${iso.split('T')[0]}T00:00:00`), 'dd MMM yyyy') : '—');

// ----------------------------------------------------------------------------
// Action menu
// ----------------------------------------------------------------------------
const ActionMenu = ({ req, onView, onEdit, onSubmit, onCancel, canEditDraft, canSubmitDraft, canCancelReq }) => {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const ref = useRef(null);
  const btnRef = useRef(null);

  const toggle = (e) => {
    e.stopPropagation();
    if (!open) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.right - 180 });
    }
    setOpen(!open);
  };

  useEffect(() => {
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !btnRef.current.contains(e.target)) setOpen(false);
    };
    const s = () => setOpen(false);
    if (open) {
      document.addEventListener('mousedown', h);
      window.addEventListener('scroll', s, true);
    }
    return () => {
      document.removeEventListener('mousedown', h);
      window.removeEventListener('scroll', s, true);
    };
  }, [open]);

  const today = format(new Date(), 'yyyy-MM-dd');
  const isCancellable =
    req.status === 'pending' ||
    (req.status === 'approved' && req.start_date.split('T')[0] > today);

  return (
    <>
      <button ref={btnRef} className={styles.actionBtn} onClick={toggle}>
        <FiMoreVertical size={18} />
      </button>
      {open && createPortal(
        <div ref={ref} className={styles.actionDropdown} style={{ top: pos.top, left: pos.left, position: 'fixed' }}>
          <button className={styles.dropdownItem} onClick={() => { setOpen(false); onView(); }}>
            <FiEye size={14} /> <span>View</span>
          </button>
          {req.status === 'draft' && canEditDraft && (
            <button className={styles.dropdownItem} onClick={() => { setOpen(false); onEdit(); }}>
              <FiEdit2 size={14} /> <span>Edit Draft</span>
            </button>
          )}
          {req.status === 'draft' && canSubmitDraft && (
            <button className={styles.dropdownItem} onClick={() => { setOpen(false); onSubmit(); }}>
              <FiSend size={14} style={{ color: '#2563eb' }} /> <span>Submit</span>
            </button>
          )}
          {isCancellable && canCancelReq && (
            <button className={`${styles.dropdownItem} ${styles.dropdownDanger}`} onClick={() => { setOpen(false); onCancel(); }}>
              <FiXCircle size={14} /> <span>Cancel</span>
            </button>
          )}
        </div>,
        document.body
      )}
    </>
  );
};

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
const MyLeaveRequests = () => {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { has } = usePermissions();
  const selfStaffId = auth?.user?.staff_id;
  const canCreate = has('leave_request', 'create');
  const canUpdate = has('leave_request', 'update');
  const canCancel = has('leave_request', 'cancel');

  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [confirmCancel, setConfirmCancel] = useState(null);

  useEffect(() => { document.title = 'My Leave | Ant Cyber Portal'; }, []);
  useEffect(() => { setPage(1); }, [activeTab, limit]);

  // ---- Balances strip ----
  const { data: balRes } = usePrivateQuery(
    ['leave-balances', 'staff', selfStaffId],
    `/api/leave/balances/staff/${selfStaffId}`,
    {},
    { enabled: Boolean(selfStaffId), staleTime: 60_000 }
  );
  const balances = useMemo(() => {
    const rows = balRes?.data || [];
    // Sort by available desc, take top 4 that aren't zero-entitlement noise
    return [...rows]
      .filter((b) => Number(b.entitlement_days) > 0 || Number(b.available_days) > 0)
      .sort((a, b) => Number(b.available_days) - Number(a.available_days))
      .slice(0, 4);
  }, [balRes]);

  // ---- Requests ----
  const queryParams = {
    page, limit,
    scope: 'me',
    status: activeTab === 'all' ? undefined : activeTab,
  };

  const { data: res, isLoading, isFetching, refetch } = usePrivateQuery(
    ['leave-requests', 'me', queryParams],
    '/api/leave/requests',
    queryParams,
    { keepPopularData: true, keepPreviousData: true, staleTime: 20_000 }
  );
  const items = res?.data?.results || [];
  const pagination = res?.data?.pagination || { page: 1, total_pages: 1, total: 0 };

  // ---- Mutations ----
  const { mutate: submitDraft } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => toast.success('Leave request submitted.', { duration: 3000 }),
    onError: (err) => {
      const d = err?.response?.data;
      if (d?.code === 'INSUFFICIENT_BALANCE') {
        toast.error(`Insufficient balance (${d.available.toFixed(1)} available vs ${d.requested.toFixed(1)} requested).`);
      } else {
        toast.error(d?.message || 'Could not submit.', { duration: 4000 });
      }
    },
  });

  const { mutate: cancelReq, isPending: isCancelling } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => {
      toast.success('Leave request cancelled.', { duration: 3000 });
      setConfirmCancel(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Could not cancel.', { duration: 4000 }),
  });

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>My Leave</h1>
            <p className={styles.subtitle}>
              Request leave, track approvals, and manage your balances.
            </p>
          </div>
          {canCreate && (
            <Button onClick={() => navigate('/admin/leave/requests/create?from=my')}>
              <FiPlus size={16} style={{ marginRight: '6px' }} />
              Request Leave
            </Button>
          )}
        </header>

        {/* Balance strip */}
        {balances.length > 0 && (
          <motion.div
            className={styles.balanceStrip}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className={styles.balanceStripHeader}>
              <FiTrendingUp size={14} />
              <span>Your Balances</span>
            </div>
            <div className={styles.balanceChips}>
              {balances.map((b) => (
                <div key={b.id} className={styles.balanceChip}>
                  <span className={styles.chipLabel}>{b.leave_type_name}</span>
                  <span className={`${styles.chipValue} ${Number(b.available_days) <= 0 ? styles.chipLow : ''}`}>
                    {Number(b.available_days).toFixed(1)}
                    <span className={styles.chipUnit}>d</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <div className={styles.tabsContainer}>
          {TABS.map((t) => (
            <button
              key={t}
              className={`${styles.tab} ${activeTab === t ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className={styles.toolbar}>
            <div className={styles.toolbarTitle}>Your Leave Requests</div>
            <button className={styles.iconBtn} onClick={() => refetch()} disabled={isFetching}>
              <FiRefreshCw size={16} className={isFetching ? styles.spin : ''} />
              <span>Refresh</span>
            </button>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Reviewed</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan="6" className={styles.emptyState}>Loading your leave requests...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan="6" className={styles.emptyState}>
                    You have no leave requests {activeTab !== 'all' ? `with status "${activeTab}"` : ''}.
                  </td></tr>
                ) : (
                  items.map((req) => {
                    const style = STATUS_STYLE[req.status] || STATUS_STYLE.pending;
                    const Icon = style.icon;
                    return (
                      <tr key={req.id} className={styles.tableRow}>
                        <td>
                          <div className={styles.typeCell}>
                            <span className={styles.typeBadge}>{req.leave_type_name}</span>
                            {req.document_url && (
                              <span className={styles.docIcon} title="Has document">
                                <FiPaperclip size={12} />
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className={styles.datesCell}>
                            <span>{fmt(req.start_date)}</span>
                            <span className={styles.dateSep}>→</span>
                            <span>{fmt(req.end_date)}</span>
                          </div>
                        </td>
                        <td><span className={styles.daysCell}>{Number(req.total_days).toFixed(1)}</span></td>
                        <td>
                          <span className={styles.statusBadge} style={{ color: style.color, background: style.bg }}>
                            <Icon size={12} /> {style.label}
                          </span>
                        </td>
                        <td>
                          {req.reviewed_at ? (
                            <span className={styles.reviewedCell}>
                              {fmt(req.reviewed_at)}
                            </span>
                          ) : (
                            <span className={styles.mutedCell}>—</span>
                          )}
                        </td>
                        <td>
                          <div className={styles.rowActions}>
                            <ActionMenu
                              req={req}
                              onView={() => navigate(`/admin/leave/requests/${req.id}`)}
                              onEdit={() => navigate(`/admin/leave/requests/${req.id}/edit`)}
                              onSubmit={() => submitDraft({ url: `/api/leave/requests/${req.id}/submit`, method: 'PATCH' })}
                              onCancel={() => setConfirmCancel(req)}
                              canEditDraft={canUpdate}
                              canSubmitDraft={canCreate || canUpdate}
                              canCancelReq={canCancel}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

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
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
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

      {confirmCancel && createPortal(
        <div className={styles.modalOverlay} onClick={() => setConfirmCancel(null)}>
          <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Cancel Leave Request</h3>
            <p className={styles.modalText}>
              Cancel your leave from <strong>{fmt(confirmCancel.start_date)}</strong> to{' '}
              <strong>{fmt(confirmCancel.end_date)}</strong>?
              {confirmCancel.status === 'approved' && ' The days will be returned to your balance.'}
            </p>
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setConfirmCancel(null)} disabled={isCancelling}>
                Keep Request
              </button>
              <button
                className={styles.modalConfirm}
                disabled={isCancelling}
                onClick={() => cancelReq({ url: `/api/leave/requests/${confirmCancel.id}/cancel`, method: 'PATCH', data: {} })}
              >
                {isCancelling ? 'Cancelling...' : 'Cancel Request'}
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default MyLeaveRequests;