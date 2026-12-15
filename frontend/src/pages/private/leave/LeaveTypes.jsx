// pages/leave/LeaveTypes.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import {
  FiPlus, FiSearch, FiRefreshCw, FiMoreVertical, FiEdit2,
  FiChevronLeft, FiChevronRight, FiPower, FiCheckCircle,
} from 'react-icons/fi';
import { createPortal } from 'react-dom';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import usePermissions from '../../../hooks/usePermissions';
import styles from './styles/LeaveTypes.module.css';

const ActionMenu = ({ type, onEdit, onDeactivate, onActivate, canEdit, canDeactivate, canActivate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const menuRef = useRef(null);
  const btnRef = useRef(null);

  const toggle = (e) => {
    e.stopPropagation();
    if (!isOpen) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.right - 180 });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && !btnRef.current.contains(e.target)) setIsOpen(false);
    };
    const onScroll = () => setIsOpen(false);
    if (isOpen) {
      document.addEventListener('mousedown', onClick);
      window.addEventListener('scroll', onScroll, true);
    }
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [isOpen]);

  return (
    <>
      <button ref={btnRef} className={styles.actionBtn} onClick={toggle}>
        <FiMoreVertical size={18} />
      </button>
      {isOpen && createPortal(
        <div ref={menuRef} className={styles.actionDropdown} style={{ top: pos.top, left: pos.left, position: 'fixed' }}>
          {canEdit && (
            <button className={styles.dropdownItem} onClick={() => { setIsOpen(false); onEdit(); }}>
              <FiEdit2 size={14} /> <span>Edit</span>
            </button>
          )}
          {type.is_active && canDeactivate && (
            <button className={`${styles.dropdownItem} ${styles.dropdownDelete}`} onClick={() => { setIsOpen(false); onDeactivate(); }}>
              <FiPower size={14} /> <span>Deactivate</span>
            </button>
          )}
          {!type.is_active && canActivate && (
            <button className={styles.dropdownItem} onClick={() => { setIsOpen(false); onActivate(); }}>
              <FiCheckCircle size={14} style={{ color: '#16a34a' }} /> <span>Reactivate</span>
            </button>
          )}
        </div>,
        document.body
      )}
    </>
  );
};

const LeaveTypes = () => {
  const navigate = useNavigate();
  const { has, hasAny } = usePermissions();
  const canCreate = has('leave_type', 'create');
  const canEdit = has('leave_type', 'update');
  const canDeactivate = hasAny([['leave_type', 'delete'], ['leave_type', 'deactivate'], ['leave_type', 'update']]);
  const canActivate = hasAny([['leave_type', 'activate'], ['leave_type', 'update']]);
  const hasAnyRowAction = canEdit || canDeactivate || canActivate;
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [isActiveFilter, setIsActiveFilter] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typeToDeactivate, setTypeToDeactivate] = useState(null);

  useEffect(() => { document.title = 'Leave Types | Ant Cyber Portal'; }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { setPage(1); }, [debouncedSearch, isActiveFilter, limit]);

  const queryParams = {
    page, limit,
    search: debouncedSearch || undefined,
    is_active: isActiveFilter || undefined,
  };

  const { data: response, isLoading, isFetching, refetch } = usePrivateQuery(
    ['leave-types', queryParams],
    '/api/leave/types',
    queryParams,
    { keepPreviousData: true, staleTime: 30_000 }
  );

  const items = response?.data?.results || [];
  const pagination = response?.data?.pagination || { page: 1, total_pages: 1, total: 0 };

  const { mutate: deactivate, isPending: isDeactivating } = usePrivateMutation({
    targetQueryKey: ['leave-types'],
    onSuccess: () => {
      toast.success('Leave type deactivated.', { duration: 3000 });
      setConfirmOpen(false);
      setTypeToDeactivate(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to deactivate.', { duration: 4000 }),
  });

  const { mutate: reactivate } = usePrivateMutation({
    targetQueryKey: ['leave-types'],
    onSuccess: () => toast.success('Leave type reactivated.', { duration: 3000 }),
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to reactivate.', { duration: 4000 }),
  });

  const handleDeactivate = (type) => {
    setTypeToDeactivate(type);
    setConfirmOpen(true);
  };

  const handleReactivate = (type) => {
    reactivate({
      url: `/api/leave/types/${type.id}`,
      method: 'PATCH',
      data: { is_active: true },
    });
  };

  const formatDays = (n) => (n === null || n === undefined ? 'Unlimited' : `${Number(n)} day${Number(n) === 1 ? '' : 's'}`);

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Leave Types</h1>
            <p className={styles.subtitle}>Configure the catalogue of leave available to staff.</p>
          </div>
          {canCreate && (
            <Button onClick={() => navigate('/admin/leave/types/create')}>
              <FiPlus size={16} style={{ marginRight: '6px' }} />
              Create Leave Type
            </Button>
          )}
        </header>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by code or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.toolbarActions}>
              <select
                value={isActiveFilter}
                onChange={(e) => setIsActiveFilter(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="">All Statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <button className={styles.iconBtn} onClick={() => refetch()} disabled={isFetching}>
                <FiRefreshCw size={16} className={isFetching ? styles.spin : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Paid</th>
                  <th>Entitlement</th>
                  <th>Reset</th>
                  <th>Approval</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan="7" className={styles.emptyState}>Loading leave types...</td></tr>
                ) : items.length === 0 ? (
                  <tr><td colSpan="7" className={styles.emptyState}>No leave types found.</td></tr>
                ) : (
                  items.map((type) => (
                    <tr key={type.id} className={styles.tableRow}>
                      <td>
                        <div className={styles.staffNameCell}>
                          <div className={styles.codeBadge}>{type.code}</div>
                          <div>
                            <div className={styles.staffName}>{type.name}</div>
                            <div className={styles.staffTitle}>
                              {type.accrual_method.replace('_', ' ')}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`${styles.pill} ${type.is_paid ? styles.pillGreen : styles.pillGray}`}>
                          {type.is_paid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td><span className={styles.staffId}>{formatDays(type.entitlement_days)}</span></td>
                      <td><span className={styles.staffId}>{type.reset_frequency}</span></td>
                      <td>
                        <span className={`${styles.pill} ${type.requires_approval ? styles.pillBlue : styles.pillGray}`}>
                          {type.requires_approval ? 'Required' : 'Auto'}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.pill} ${type.is_active ? styles.pillGreen : styles.pillRed}`}>
                          {type.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          {hasAnyRowAction && (
                            <ActionMenu
                              type={type}
                              onEdit={() => navigate(`/admin/leave/types/${type.id}/edit`)}
                              onDeactivate={() => handleDeactivate(type)}
                              onActivate={() => handleReactivate(type)}
                              canEdit={canEdit}
                              canDeactivate={canDeactivate}
                              canActivate={canActivate}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.pagination}>
            <div className={styles.pageInfo}>
              Showing {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
            </div>
            <div className={styles.pageControls}>
              <div className={styles.rowsPerPage}>
                <span>Rows per page:</span>
                <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className={styles.pageSelect}>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <div className={styles.pageNav}>
                <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))}>
                  <FiChevronLeft size={16} />
                </button>
                {Array.from({ length: Math.min(5, pagination.total_pages || 1) }, (_, i) => {
                  let n = i + 1;
                  if (pagination.total_pages > 5 && page > 3) n = page - 2 + i;
                  if (n > pagination.total_pages) return null;
                  return (
                    <button key={n} className={`${styles.pageNum} ${page === n ? styles.pageNumActive : ''}`} onClick={() => setPage(n)}>
                      {n}
                    </button>
                  );
                })}
                <button className={styles.pageBtn} disabled={page >= pagination.total_pages} onClick={() => setPage(p => Math.min(pagination.total_pages, p + 1))}>
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {confirmOpen && createPortal(
        <div className={styles.modalOverlay}>
          <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <h3 className={styles.modalTitle}>Deactivate Leave Type</h3>
            <p className={styles.modalText}>
              Deactivate <strong>{typeToDeactivate?.name}</strong>? It will no longer be
              selectable in new leave requests. Existing requests are unaffected and can be reactivated at any time.
            </p>
            <div className={styles.modalActions}>
              <button type="button" className={styles.modalCancel} onClick={() => setConfirmOpen(false)} disabled={isDeactivating}>
                Cancel
              </button>
              <button
                type="button"
                className={styles.modalConfirm}
                onClick={() => deactivate({ url: `/api/leave/types/${typeToDeactivate.id}`, method: 'DELETE' })}
                disabled={isDeactivating}
              >
                {isDeactivating ? 'Deactivating...' : 'Deactivate'}
              </button>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default LeaveTypes;