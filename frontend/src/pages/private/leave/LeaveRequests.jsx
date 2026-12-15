// pages/leave/LeaveRequests.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiPlus, FiSearch, FiRefreshCw, FiMoreVertical, FiEye, FiEdit2,
  FiSend, FiXCircle, FiClock, FiCheckCircle, FiX, FiSlash,
  FiChevronLeft, FiChevronRight, FiPaperclip,
} from 'react-icons/fi';
import { createPortal } from 'react-dom';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import useAuth from '../../../hooks/useAuth';
import usePermissions from '../../../hooks/usePermissions';
import styles from './styles/LeaveRequests.module.css';

// ----------------------------------------------------------------------------
// Status helpers
// ----------------------------------------------------------------------------
const STATUS_STYLE = {
  draft:     { color: '#6b7280', bg: '#f3f4f6', label: 'Draft',     icon: FiClock },
  pending:   { color: '#b45309', bg: '#fef3c7', label: 'Pending',   icon: FiClock },
  approved:  { color: '#16a34a', bg: '#dcfce7', label: 'Approved',  icon: FiCheckCircle },
  rejected:  { color: '#dc2626', bg: '#fee2e2', label: 'Rejected',  icon: FiXCircle },
  cancelled: { color: '#6b7280', bg: '#e5e7eb', label: 'Cancelled', icon: FiSlash },
};

const TABS = ['all', 'pending', 'approved', 'rejected', 'cancelled', 'draft'];

const fmt = (iso) => {
  if (!iso) return '—';
  return format(new Date(`${iso.split('T')[0]}T00:00:00`), 'dd MMM yyyy');
};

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
      setPos({ top: r.bottom + 4, left: r.right - 200 });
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
      <button ref={btnRef} className={styles.actionBtn} onClick={toggle}><FiMoreVertical size={18} /></button>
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
              <FiSend size={14} style={{ color: '#2563eb' }} /> <span>Submit Draft</span>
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
const LeaveRequests = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { auth } = useAuth();
  const { has, hasAny } = usePermissions();
  const canViewAll = has('leave_request', 'view_all');
  const canCreate = has('leave_request', 'create');
  const canUpdate = has('leave_request', 'update');
  const canCancel = has('leave_request', 'cancel');
  const canManage = canViewAll || hasAny([['leave_request', 'approve'], ['leave_request', 'reject']]);

  const activeTab = searchParams.get('status') || 'all';
  const scope = searchParams.get('scope') || (canViewAll ? 'all' : 'me');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [confirmCancel, setConfirmCancel] = useState(null);

  useEffect(() => { document.title = 'Leave Requests | Ant Cyber Portal'; }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { setPage(1); }, [activeTab, scope, debouncedSearch, limit]);

  const queryParams = {
    page, limit,
    scope: canViewAll ? scope : undefined,
    status: activeTab === 'all' ? undefined : activeTab,
    search: debouncedSearch || undefined,
  };

  const { data: res, isLoading, isFetching, refetch } = usePrivateQuery(
    ['leave-requests', queryParams],
    '/api/leave/requests',
    queryParams,
    { keepPreviousData: true, staleTime: 20_000 }
  );
  const items = res?.data?.results || [];
  const pagination = res?.data?.pagination || { page: 1, total_pages: 1, total: 0 };

  // Draft submit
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

  // Cancel
  const { mutate: cancelReq, isPending: isCancelling } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => {
      toast.success('Leave request cancelled.', { duration: 3000 });
      setConfirmCancel(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Could not cancel.', { duration: 4000 }),
  });

  const handleScopeChange = (next) => {
    const p = new URLSearchParams(searchParams);
    p.set('scope', next);
    p.delete('status');
    setSearchParams(p);
  };
  const handleTabChange = (next) => {
    const p = new URLSearchParams(searchParams);
    if (next === 'all') p.delete('status');
    else p.set('status', next);
    setSearchParams(p);
  };

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Leave Requests</h1>
            <p className={styles.subtitle}>
              {scope === 'all' ? 'Manage all leave requests across the organisation.' : 'Your leave requests.'}
            </p>
          </div>
          {canCreate && (
            <Button onClick={() => navigate('/admin/leave/requests/create')}>
              <FiPlus size={16} style={{ marginRight: '6px' }} />
              Request Leave
            </Button>
          )}
        </header>

        {canViewAll && (
          <div className={styles.scopeToggle}>
            <button
              className={`${styles.scopeBtn} ${scope === 'all' ? styles.scopeBtnActive : ''}`}
              onClick={() => handleScopeChange('all')}
            >
              All Requests
            </button>
            <button
              className={`${styles.scopeBtn} ${scope === 'me' ? styles.scopeBtnActive : ''}`}
              onClick={() => handleScopeChange('me')}
            >
              Mine
            </button>
          </div>
        )}

        <div className={styles.tabsContainer}>
          {TABS.map((t) => (
            <button
              key={t}
              className={`${styles.tab} ${activeTab === t ? styles.tabActive : ''}`}
              onClick={() => handleTabChange(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by staff, leave type or reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <button className={styles.iconBtn} onClick={() => refetch()} disabled={isFetching}>
              <FiRefreshCw size={16} className={isFetching ? styles.spin : ''} />
              <span>Refresh</span>
            </button>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan="6" className={styles.emptyState}>Loading leave requests...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan="6" className={styles.emptyState}>No leave requests found.</td></tr>
                ) : (
                  items.map((req) => {
                    const style = STATUS_STYLE[req.status] || STATUS_STYLE.pending;
                    const Icon = style.icon;
                    return (
                      <tr key={req.id} className={styles.tableRow}>
                        <td>
                          <div className={styles.staffCell}>
                            <div className={styles.staffAvatar}>{req.staff_name?.charAt(0) || '?'}</div>
                            <div>
                              <div className={styles.staffName}>{req.staff_name}</div>
                              <div className={styles.staffId}>{req.staff_id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={styles.typeBadge}>{req.leave_type_name}</span>
                          {req.document_url && (
                            <span className={styles.docIcon} title="Has document">
                              <FiPaperclip size={12} />
                            </span>
                          )}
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
                          <div className={styles.rowActions}>
                            <ActionMenu
                              req={req}
                              onView={() => navigate(`/admin/leave/requests/${req.id}`)}
                              onEdit={() => navigate(`/admin/leave/requests/${req.id}/edit`)}
                              onSubmit={() => submitDraft({ url: `/api/leave/requests/${req.id}/submit`, method: 'PATCH' })}
                              onCancel={() => setConfirmCancel(req)}
                              canEditDraft={
                                canUpdate &&
                                (canManage || req.staff_id === auth?.user?.staff_id || req.requested_by === auth?.user?.id)
                              }
                              canSubmitDraft={
                                (canCreate || canUpdate) &&
                                (canManage || req.staff_id === auth?.user?.staff_id || req.requested_by === auth?.user?.id)
                              }
                              canCancelReq={
                                canCancel &&
                                (canManage || req.staff_id === auth?.user?.staff_id || req.requested_by === auth?.user?.id)
                              }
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
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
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
        <div className={styles.modalOverlay}>
          <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <h3 className={styles.modalTitle}>Cancel Leave Request</h3>
            <p className={styles.modalText}>
              Cancel the leave request for <strong>{confirmCancel.staff_name}</strong> from{' '}
              <strong>{fmt(confirmCancel.start_date)}</strong> to <strong>{fmt(confirmCancel.end_date)}</strong>?
              {confirmCancel.status === 'approved' && ' The days will be returned to their balance.'}
            </p>
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setConfirmCancel(null)} disabled={isCancelling}>
                Keep Request
              </button>
              <button
                className={styles.modalConfirm}
                onClick={() => cancelReq({ url: `/api/leave/requests/${confirmCancel.id}/cancel`, method: 'PATCH', data: {} })}
                disabled={isCancelling}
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

export default LeaveRequests;