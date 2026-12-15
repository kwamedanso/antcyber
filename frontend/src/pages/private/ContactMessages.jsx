import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { format } from 'date-fns';
import { toast, Toaster } from 'sonner';
import {
  FiSearch,
  FiRefreshCw,
  FiEye,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiMail,
  FiX,
  FiExternalLink,
  FiInbox,
} from 'react-icons/fi';
import Button from '../../components/ui/Button';
import { usePrivateQuery } from '../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../hooks/usePrivateMutation';
import usePermissions from '../../hooks/usePermissions';
import styles from './styles/ContactMessages.module.css';

const STATUS_META = {
  new: { label: 'New', color: '#1d4ed8', bg: '#dbeafe' },
  in_progress: { label: 'In Progress', color: '#c2410c', bg: '#ffedd5' },
  resolved: { label: 'Resolved', color: '#15803d', bg: '#dcfce7' },
  archived: { label: 'Archived', color: '#4b5563', bg: '#f3f4f6' },
};

const SERVICE_OPTIONS = [
  'AI Orchestration',
  'EdTech Solutions',
  'HealthTech CPD',
  'Cybersecurity Audit',
  'Other / General Inquiry',
];

const fmtDateTime = (iso) => {
  if (!iso) return '—';
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? '—' : format(parsed, 'dd MMM yyyy, h:mm a');
};

const ContactMessages = () => {
  const { hasAny } = usePermissions();
  const canUpdate = hasAny([
    ['contact_messages', 'update'],
    ['roles', 'update'],
    ['staff', 'update'],
  ]);
  const canDelete = hasAny([
    ['contact_messages', 'delete'],
    ['roles', 'delete'],
    ['staff', 'delete'],
  ]);

  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  const [selectedId, setSelectedId] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    document.title = 'Contact Messages | Ant Cyber Portal';
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const queryParams = {
    page,
    limit,
    status: statusFilter || undefined,
    service_interest: serviceFilter || undefined,
    search: debouncedSearch || undefined,
  };

  const { data: res, isLoading, isFetching, refetch } = usePrivateQuery(
    ['contact-messages', queryParams],
    '/api/contact',
    queryParams,
    { keepPreviousData: true, staleTime: 20_000 }
  );

  const items = res?.data?.results || [];
  const counts = res?.data?.counts || { all: 0, new: 0, in_progress: 0, resolved: 0, archived: 0 };
  const pagination = res?.data?.pagination || { page: 1, limit: 20, total: 0, total_pages: 1 };

  const { data: detailRes, isLoading: isDetailLoading } = usePrivateQuery(
    ['contact-message', selectedId],
    `/api/contact/${selectedId}`,
    {},
    { enabled: Boolean(selectedId) }
  );

  const listFallbackItem = items.find((m) => m.id === selectedId) || null;
  const activeMessage = detailRes?.data || listFallbackItem;

  const openMessageModal = (msg) => {
    setSelectedId(msg.id);
    setEditStatus(msg.status || 'new');
    setEditNotes(msg.admin_notes || '');
  };

  const closeMessageModal = () => {
    setSelectedId(null);
  };

  const { mutate: updateMessage, isPending: isUpdating } = usePrivateMutation({
    targetQueryKey: ['contact-messages'],
    onSuccess: (updated) => {
      toast.success('Inquiry updated.');
      if (updated) {
        setEditStatus(updated.status || 'new');
        setEditNotes(updated.admin_notes || '');
      }
      refetch();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update inquiry.');
    },
  });

  const { mutate: deleteMessage, isPending: isDeleting } = usePrivateMutation({
    targetQueryKey: ['contact-messages'],
    onSuccess: () => {
      toast.success('Inquiry deleted.');
      if (deleteTarget?.id === selectedId) {
        setSelectedId(null);
      }
      setDeleteTarget(null);
      refetch();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete inquiry.');
    },
  });

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!activeMessage) return;
    updateMessage({
      url: `/api/contact/${activeMessage.id}`,
      method: 'PATCH',
      data: {
        status: editStatus,
        admin_notes: editNotes,
      },
    });
  };

  const statusTabs = [
    { key: '', label: 'All', count: counts.all },
    { key: 'new', label: 'New', count: counts.new },
    { key: 'in_progress', label: 'In Progress', count: counts.in_progress },
    { key: 'resolved', label: 'Resolved', count: counts.resolved },
    { key: 'archived', label: 'Archived', count: counts.archived },
  ];

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Contact Messages</h1>
            <p className={styles.subtitle}>
              Review and respond to inquiries submitted through the public Contact Us form.
            </p>
          </div>
        </header>

        <div className={styles.tabsContainer}>
          {statusTabs.map((tab) => (
            <button
              key={tab.key || 'all'}
              type="button"
              className={`${styles.tabBtn} ${
                statusFilter === tab.key ? styles.tabBtnActive : ''
              }`}
              onClick={() => {
                setStatusFilter(tab.key);
                setPage(1);
              }}
            >
              <span>{tab.label}</span>
              <span className={styles.tabCount}>{tab.count ?? 0}</span>
            </button>
          ))}
        </div>

        <div className={styles.card}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by name, email, service, or message..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className={styles.toolbarActions}>
              <select
                className={styles.filterSelect}
                value={serviceFilter}
                onChange={(e) => {
                  setServiceFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Services</option>
                {SERVICE_OPTIONS.map((svc) => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => refetch()}
                disabled={isFetching}
              >
                <FiRefreshCw size={15} className={isFetching ? styles.spin : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className={styles.stateBox}>
              <FiRefreshCw size={22} className={styles.spin} />
              <span>Loading inquiries...</span>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.stateBox}>
              <FiInbox size={28} />
              <strong>No contact messages found</strong>
              <span>
                {search || statusFilter || serviceFilter
                  ? 'Try adjusting your search or filter criteria.'
                  : 'New submissions from the Contact Us page will appear here.'}
              </span>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Service Interest</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Received</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((msg) => {
                    const meta = STATUS_META[msg.status] || STATUS_META.new;
                    return (
                      <tr
                        key={msg.id}
                        className={styles.row}
                        onClick={() => openMessageModal(msg)}
                      >
                        <td>
                          <div className={styles.senderName}>{msg.full_name}</div>
                          <div className={styles.senderEmail}>{msg.email}</div>
                        </td>
                        <td>
                          <span className={styles.servicePill}>{msg.service_interest}</span>
                        </td>
                        <td>
                          <div className={styles.messagePreview}>{msg.message}</div>
                        </td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{ color: meta.color, backgroundColor: meta.bg }}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className={styles.dateCell}>{fmtDateTime(msg.created_at)}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className={styles.rowActions}>
                            <button
                              type="button"
                              className={styles.viewBtn}
                              onClick={() => openMessageModal(msg)}
                            >
                              <FiEye size={14} /> View
                            </button>
                            {canDelete && (
                              <button
                                type="button"
                                className={styles.deleteIconBtn}
                                title="Delete inquiry"
                                onClick={() => setDeleteTarget(msg)}
                              >
                                <FiTrash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className={styles.pagination}>
            <div className={styles.pageInfo}>
              {pagination.total === 0
                ? 'No results'
                : `Showing ${(pagination.page - 1) * pagination.limit + 1}–${Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )} of ${pagination.total}`}
            </div>

            <div className={styles.pageControls}>
              <div className={styles.rowsPerPage}>
                <span>Rows:</span>
                <select
                  className={styles.pageSelect}
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <div className={styles.pageNav}>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <FiChevronLeft size={16} />
                </button>
                <span className={styles.pageIndicator}>
                  Page {pagination.page} of {pagination.total_pages}
                </span>
                <button
                  type="button"
                  className={styles.pageBtn}
                  disabled={page >= pagination.total_pages}
                  onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                >
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View & Manage Inquiry Modal */}
      {selectedId &&
        createPortal(
          <div className={styles.modalOverlay} onClick={closeMessageModal}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div>
                  <h2 className={styles.modalTitle}>
                    {activeMessage?.full_name || 'Contact Inquiry'}
                  </h2>
                  <p className={styles.modalSub}>
                    Received {fmtDateTime(activeMessage?.created_at)}
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={closeMessageModal}
                  aria-label="Close"
                >
                  <FiX size={18} />
                </button>
              </div>

              {isDetailLoading && !activeMessage ? (
                <div className={styles.stateBox}>
                  <FiRefreshCw size={20} className={styles.spin} />
                  <span>Loading inquiry details...</span>
                </div>
              ) : (
                activeMessage && (
                  <form onSubmit={handleSaveUpdate}>
                    <div className={styles.modalBody}>
                      <div className={styles.metaGrid}>
                        <div className={styles.metaBox}>
                          <span className={styles.metaLabel}>Email Address</span>
                          <span className={styles.metaValue}>
                            <a
                              href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                                `Re: ${activeMessage.service_interest}`
                              )}`}
                              className={styles.emailLink}
                            >
                              {activeMessage.email}
                            </a>
                          </span>
                        </div>
                        <div className={styles.metaBox}>
                          <span className={styles.metaLabel}>Service Interest</span>
                          <span className={styles.metaValue}>
                            {activeMessage.service_interest}
                          </span>
                        </div>
                        {activeMessage.responded_at && (
                          <div className={styles.metaBox}>
                            <span className={styles.metaLabel}>Last Handled By</span>
                            <span className={styles.metaValue}>
                              {activeMessage.responded_by_name || 'Staff'} •{' '}
                              {fmtDateTime(activeMessage.responded_at)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className={styles.fieldGroup}>
                        <span className={styles.fieldLabel}>Message</span>
                        <div className={styles.messageBox}>{activeMessage.message}</div>
                      </div>

                      <div className={styles.fieldGroup}>
                        <label htmlFor="inquiryStatus" className={styles.fieldLabel}>
                          Status
                        </label>
                        <select
                          id="inquiryStatus"
                          className={styles.selectInput}
                          value={editStatus}
                          disabled={!canUpdate || isUpdating}
                          onChange={(e) => setEditStatus(e.target.value)}
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>

                      <div className={styles.fieldGroup}>
                        <label htmlFor="inquiryNotes" className={styles.fieldLabel}>
                          Internal Notes
                        </label>
                        <textarea
                          id="inquiryNotes"
                          rows={3}
                          className={styles.textareaInput}
                          placeholder="Record follow-up notes or actions taken..."
                          value={editNotes}
                          disabled={!canUpdate || isUpdating}
                          onChange={(e) => setEditNotes(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className={styles.modalFooter}>
                      <a
                        href={`mailto:${activeMessage.email}?subject=${encodeURIComponent(
                          `Re: ${activeMessage.service_interest}`
                        )}`}
                        className={styles.replyBtn}
                      >
                        <FiMail size={14} />
                        <span>Reply via Email</span>
                        <FiExternalLink size={12} />
                      </a>

                      <div className={styles.modalFooterRight}>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={closeMessageModal}
                        >
                          Close
                        </button>
                        {canUpdate && (
                          <Button type="submit" isLoading={isUpdating}>
                            Save Changes
                          </Button>
                        )}
                      </div>
                    </div>
                  </form>
                )
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {deleteTarget &&
        createPortal(
          <div className={styles.modalOverlay} onClick={() => setDeleteTarget(null)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div>
                  <h2 className={styles.modalTitle}>Delete Inquiry</h2>
                  <p className={styles.modalSub}>
                    This permanently removes the message from {deleteTarget.full_name}.
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setDeleteTarget(null)}
                >
                  <FiX size={18} />
                </button>
              </div>
              <div className={styles.modalFooter}>
                <div />
                <div className={styles.modalFooterRight}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    disabled={isDeleting}
                    onClick={() => setDeleteTarget(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={styles.dangerBtn}
                    disabled={isDeleting}
                    onClick={() =>
                      deleteMessage({
                        url: `/api/contact/${deleteTarget.id}`,
                        method: 'DELETE',
                      })
                    }
                  >
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ContactMessages;
