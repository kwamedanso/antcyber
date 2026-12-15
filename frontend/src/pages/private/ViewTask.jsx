// pages/tasks/ViewTask.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiArrowLeft,
  FiEdit2,
  FiCalendar,
  FiFolder,
  FiUsers,
  FiFileText,
  FiClock,
  FiCheckSquare,
  FiXCircle,
} from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import usePermissions from '../../hooks/usePermissions';
import Button from '../../components/ui/Button';
import { usePrivateQuery } from '../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../hooks/usePrivateMutation';
import { RequestExtensionModal, ReviewExtensionModal } from '../../components/tasks/TaskExtensionModals';
import { getTaskDeadlineMeta, toDateOnly } from '../../utils/taskDeadline';
import styles from './styles/ViewTask.module.css';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do', color: '#ea580c' },
  { value: 'in_progress', label: 'In Progress', color: '#2563eb' },
  { value: 'blocked', label: 'Blocked', color: '#dc2626' },
  { value: 'done', label: 'Done', color: '#16a34a' },
  { value: 'cancelled', label: 'Cancelled', color: '#6b7280' },
];

const getStatusStyle = (status) => {
  switch (status) {
    case 'done': return { color: '#16a34a', bg: '#dcfce7' };
    case 'in_progress': return { color: '#2563eb', bg: '#dbeafe' };
    case 'blocked': return { color: '#dc2626', bg: '#fee2e2' };
    case 'cancelled': return { color: '#6b7280', bg: '#f3f4f6' };
    default: return { color: '#ea580c', bg: '#ffedd5' };
  }
};

const getPriorityStyle = (priority) => {
  switch (priority) {
    case 'urgent': return { color: '#e11d48', bg: '#ffe4e6' };
    case 'high': return { color: '#ea580c', bg: '#ffedd5' };
    case 'medium': return { color: '#ca8a04', bg: '#fef9c3' };
    case 'low': return { color: '#16a34a', bg: '#dcfce7' };
    default: return { color: '#6b7280', bg: '#f3f4f6' };
  }
};

const getExtStatusStyle = (status) => {
  switch (status) {
    case 'approved': return { color: '#16a34a', bg: '#dcfce7' };
    case 'rejected': return { color: '#dc2626', bg: '#fee2e2' };
    case 'cancelled': return { color: '#6b7280', bg: '#e5e7eb' };
    default: return { color: '#1d4ed8', bg: '#dbeafe' };
  }
};

const formatDateOnly = (iso) => {
  const clean = toDateOnly(iso);
  if (!clean) return 'No date set';
  return format(new Date(`${clean}T00:00:00`), 'MMMM d, yyyy');
};

const ViewTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { has } = usePermissions();
  const currentUserId = auth?.user?.id;
  const canUpdateTask = has('tasks', 'update');

  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'View Task | Ant Cyber Portal';
  }, []);

  // --- Fetch Task ---
  const { data: response, isLoading, isError, refetch } = usePrivateQuery(
    ['task', id],
    `/api/tasks/${id}`,
    {},
    { enabled: Boolean(id) }
  );

  const task = response?.data?.id ? response.data : response;
  const isCreator = Boolean(currentUserId) && task?.created_by === currentUserId;
  const isAssignee = Boolean(currentUserId) && task?.assignees?.some((a) => a.user_id === currentUserId);
  const canChangeStatus = isCreator || isAssignee || canUpdateTask;

  // --- Mutations ---
  const { mutate: updateStatus, isPending: isUpdating } = usePrivateMutation({
    cacheConfig: { queryKey: ['tasks'], action: 'edit' },
    targetQueryKey: ['task', id],
    onSuccess: () => {
      toast.success('Task status updated successfully.', { duration: 3000 });
      refetch();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Failed to update status.', { duration: 4000 });
    },
  });

  const { mutate: requestExtension, isPending: isRequestingExt } = usePrivateMutation({
    targetQueryKey: ['tasks'],
    onSuccess: () => {
      toast.success('Extension request submitted.', { duration: 3000 });
      setRequestModalOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Could not submit extension request.', { duration: 4000 });
    },
  });

  const { mutate: reviewExtension, isPending: isReviewingExt } = usePrivateMutation({
    targetQueryKey: ['tasks'],
    onSuccess: (_data, vars) => {
      toast.success(
        vars.data?.action === 'approved' ? 'Extension approved and due date updated.' : 'Extension request rejected.',
        { duration: 3000 }
      );
      setReviewModalOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Could not review extension request.', { duration: 4000 });
    },
  });

  const { mutate: cancelExtension, isPending: isCancellingExt } = usePrivateMutation({
    targetQueryKey: ['tasks'],
    onSuccess: () => {
      toast.success('Extension request cancelled.', { duration: 3000 });
      refetch();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Could not cancel extension request.', { duration: 4000 });
    },
  });

  const handleStatusChange = (nextStatus) => {
    updateStatus({
      url: `/api/tasks/${id}`,
      method: 'PATCH',
      data: { status: nextStatus },
    });
  };

  // --- Loading / Error States ---
  if (isLoading || !task?.status) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          {isError ? (
            <div className={styles.stateCard}>
              <h2 className={styles.stateTitle}>Error Loading Task</h2>
              <p className={styles.stateText}>There was a problem loading this task.</p>
              <Button onClick={() => navigate('/admin/tasks')}>Go to Tasks</Button>
            </div>
          ) : (
            <div className={styles.stateCard}>
              <div className={styles.spinner} />
              <p className={styles.stateText}>Loading task details...</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const statusStyle = getStatusStyle(task.status);
  const priorityStyle = getPriorityStyle(task.priority);
  const deadlineMeta = getTaskDeadlineMeta(task);
  const pendingExt = task.pending_extension;
  const extensionHistory = (task.extension_requests || []).filter((e) => e.status !== 'pending');
  const canRequestExt =
    isAssignee &&
    task.status !== 'done' &&
    task.status !== 'cancelled' &&
    !pendingExt;

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          <FiArrowLeft size={14} />
          <span>Back</span>
        </button>

        <motion.div
          className={styles.card}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Header */}
          <header className={styles.header}>
            <div className={styles.headerMain}>
              <h1 className={styles.title}>{task.title}</h1>
              <div className={styles.metaBadges}>
                <span
                  className={styles.priorityBadge}
                  style={{ color: priorityStyle.color, backgroundColor: priorityStyle.bg }}
                >
                  {task.priority?.toUpperCase() || 'MEDIUM'} PRIORITY
                </span>
                {deadlineMeta && (
                  <span
                    className={styles.priorityBadge}
                    style={{ color: deadlineMeta.color, backgroundColor: deadlineMeta.bg }}
                  >
                    {deadlineMeta.label.toUpperCase()}
                  </span>
                )}
              </div>
            </div>

            {/* Status Control */}
            <div className={styles.statusControl}>
              <label className={styles.statusLabel}>Status</label>
              {canChangeStatus ? (
                <div className={styles.statusSelectWrapper}>
                  <span className={styles.statusIndicator} style={{ backgroundColor: statusStyle.color }} />
                  <select
                    className={styles.statusSelect}
                    value={task.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={isUpdating}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className={styles.staticStatusBadge} style={{ color: statusStyle.color, backgroundColor: statusStyle.bg }}>
                  {task.status.replace('_', ' ').toUpperCase()}
                </div>
              )}
            </div>
          </header>

          <div className={styles.divider} />

          {/* Details Grid */}
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <div className={styles.detailIcon}><FiFolder /></div>
              <div>
                <span className={styles.detailLabel}>Project</span>
                <span className={styles.detailValue}>{task.project_name || 'Unknown'}</span>
              </div>
            </div>

            <div className={styles.detailItem}>
              <div className={styles.detailIcon}><FiCalendar /></div>
              <div>
                <span className={styles.detailLabel}>Due Date</span>
                <div className={styles.deadlineRow}>
                  <span className={styles.detailValue}>{formatDateOnly(task.due_date)}</span>
                  {deadlineMeta && (
                    <span
                      className={styles.deadlineBadge}
                      style={{ color: deadlineMeta.color, backgroundColor: deadlineMeta.bg }}
                    >
                      {deadlineMeta.label}
                    </span>
                  )}
                </div>
                {task.original_due_date && (
                  <span className={styles.originalDue}>
                    Original due date: {formatDateOnly(task.original_due_date)}
                  </span>
                )}
              </div>
            </div>

            <div className={`${styles.detailItem} ${styles.fullWidth}`}>
              <div className={styles.detailIcon}><FiUsers /></div>
              <div>
                <span className={styles.detailLabel}>Assignees</span>
                <div className={styles.assigneesList}>
                  {task.assignees?.length > 0 ? (
                    task.assignees.map((assignee) => (
                      <div key={assignee.user_id} className={styles.assigneeChip}>
                        <div className={styles.avatar}>
                          {assignee.full_name ? assignee.full_name.charAt(0) : '?'}
                        </div>
                        <span>{assignee.full_name || assignee.email}</span>
                      </div>
                    ))
                  ) : (
                    <span className={styles.detailValueEmpty}>Unassigned</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pending Extension Request Callout */}
          {pendingExt && (
            <div className={styles.extensionBanner}>
              <div className={styles.extensionBannerHeader}>
                <span className={styles.extensionBannerTitle}>
                  <FiClock size={16} /> Pending Deadline Extension Request
                </span>
                <div className={styles.extensionBannerActions}>
                  {isCreator && (
                    <button
                      type="button"
                      className={styles.reviewExtBtn}
                      onClick={() => setReviewModalOpen(true)}
                    >
                      <FiCheckSquare size={14} /> Review Request
                    </button>
                  )}
                  {pendingExt.requested_by === currentUserId && (
                    <button
                      type="button"
                      className={styles.cancelExtBtn}
                      disabled={isCancellingExt}
                      onClick={() =>
                        cancelExtension({
                          url: `/api/tasks/${task.id}/extensions/${pendingExt.id}/cancel`,
                          method: 'PATCH',
                          data: {},
                        })
                      }
                    >
                      <FiXCircle size={14} /> {isCancellingExt ? 'Cancelling...' : 'Cancel Request'}
                    </button>
                  )}
                </div>
              </div>
              <div className={styles.extensionBannerBody}>
                <div>
                  <strong>{pendingExt.requested_by_name || pendingExt.requested_by_email}</strong> requested extending the deadline from{' '}
                  <strong>{formatDateOnly(pendingExt.current_due_date)}</strong> to{' '}
                  <strong>{formatDateOnly(pendingExt.requested_due_date)}</strong>.
                </div>
                <div>
                  <strong>Reason:</strong> {pendingExt.reason}
                </div>
              </div>
            </div>
          )}

          <div className={styles.divider} />

          {/* Description */}
          <div className={styles.descriptionSection}>
            <div className={styles.descriptionHeader}>
              <FiFileText />
              <h3>Description</h3>
            </div>
            <div className={styles.descriptionBody}>
              {task.description ? (
                task.description.split('\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))
              ) : (
                <span className={styles.detailValueEmpty}>No description provided.</span>
              )}
            </div>
          </div>

          {/* Extension History */}
          {extensionHistory.length > 0 && (
            <>
              <div className={styles.divider} />
              <div className={styles.descriptionSection}>
                <div className={styles.descriptionHeader}>
                  <FiClock />
                  <h3>Extension History</h3>
                </div>
                <div className={styles.extensionHistoryList}>
                  {extensionHistory.map((ext) => {
                    const extStyle = getExtStatusStyle(ext.status);
                    return (
                      <div key={ext.id} className={styles.extensionHistoryItem}>
                        <div className={styles.extensionHistoryTop}>
                          <div>
                            <strong>{ext.requested_by_name || ext.requested_by_email}</strong> ·{' '}
                            {formatDateOnly(ext.current_due_date)} → <strong>{formatDateOnly(ext.requested_due_date)}</strong>
                          </div>
                          <span className={styles.extStatusPill} style={{ color: extStyle.color, backgroundColor: extStyle.bg }}>
                            {ext.status}
                          </span>
                        </div>
                        <div>
                          <strong>Reason:</strong> {ext.reason}
                        </div>
                        {ext.review_notes && (
                          <div style={{ color: '#4b5563' }}>
                            <strong>Review notes ({ext.reviewed_by_name || 'Reviewer'}):</strong> {ext.review_notes}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Footer Actions */}
          <div className={styles.footer}>
            <div className={styles.footerMeta}>
              Created {task.created_at ? format(new Date(task.created_at), 'MMM d, yyyy') : 'Unknown'}
            </div>
            <div className={styles.footerActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => navigate(-1)}
              >
                Close
              </button>
              {canRequestExt && (
                <button
                  type="button"
                  className={styles.extensionBtn}
                  onClick={() => setRequestModalOpen(true)}
                >
                  <FiClock size={14} /> Request Extension
                </button>
              )}
              {isCreator && canUpdateTask && (
                <Button onClick={() => navigate(`/admin/tasks/${task.id}/edit`)}>
                  <FiEdit2 size={14} style={{ marginRight: '6px' }} />
                  Edit Task
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {requestModalOpen && (
        <RequestExtensionModal
          task={task}
          onClose={() => setRequestModalOpen(false)}
          isSubmitting={isRequestingExt}
          onSubmit={(payload) =>
            requestExtension({
              url: `/api/tasks/${task.id}/extensions`,
              method: 'POST',
              data: payload,
            })
          }
        />
      )}

      {reviewModalOpen && pendingExt && (
        <ReviewExtensionModal
          task={task}
          extension={pendingExt}
          onClose={() => setReviewModalOpen(false)}
          isSubmitting={isReviewingExt}
          onReview={(payload) =>
            reviewExtension({
              url: `/api/tasks/${task.id}/extensions/${pendingExt.id}/review`,
              method: 'PATCH',
              data: payload,
            })
          }
        />
      )}
    </div>
  );
};

export default ViewTask;
