// pages/leave/LeaveRequestDetail.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiArrowLeft, FiCalendar, FiFileText, FiClock, FiUser,
  FiCheckCircle, FiXCircle, FiX, FiPaperclip, FiDownload,
  FiSlash, FiAlertTriangle,
} from 'react-icons/fi';
import { createPortal } from 'react-dom';
import TextAreaInput from '../../../components/ui/TextAreaInput';
import DatePickerInput from '../../../components/ui/DatePickerInput';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import useAuth from '../../../hooks/useAuth';
import usePermissions from '../../../hooks/usePermissions';
import styles from './styles/LeaveRequestDetail.module.css';

const STATUS_STYLE = {
  draft:     { color: '#6b7280', bg: '#f3f4f6', label: 'Draft',     icon: FiClock },
  pending:   { color: '#b45309', bg: '#fef3c7', label: 'Pending',   icon: FiClock },
  approved:  { color: '#16a34a', bg: '#dcfce7', label: 'Approved',  icon: FiCheckCircle },
  rejected:  { color: '#dc2626', bg: '#fee2e2', label: 'Rejected',  icon: FiXCircle },
  cancelled: { color: '#6b7280', bg: '#e5e7eb', label: 'Cancelled', icon: FiSlash },
};

const fmt = (iso) => (iso ? format(new Date(`${iso.split('T')[0]}T00:00:00`), 'dd MMM yyyy') : '—');
const fmtLong = (iso) => (iso ? format(new Date(`${iso.split('T')[0]}T00:00:00`), 'EEEE, dd MMM yyyy') : '—');

// ----------------------------------------------------------------------------
// Review Modal
// ----------------------------------------------------------------------------
const ReviewModal = ({ action, request, onClose, onConfirm, isSubmitting }) => {
  const [notes, setNotes] = useState('');
  const isReject = action === 'rejected';

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.modalTitle}>
          {isReject ? 'Reject Leave Request' : 'Approve Leave Request'}
        </h3>
        <p className={styles.modalText}>
          {isReject
            ? <>Reject this request from <strong>{request.staff_name}</strong>? Please provide a reason — it will be shown to the staff member.</>
            : <>Approve this request from <strong>{request.staff_name}</strong> for <strong>{Number(request.total_days).toFixed(1)} working day(s)</strong>?</>}
        </p>
        <TextAreaInput
          label={isReject ? 'Reason for rejection *' : 'Notes (optional)'}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={isReject ? 'Explain why this request cannot be approved...' : 'Any additional notes...'}
        />
        <div className={styles.modalActions}>
          <button className={styles.modalCancel} onClick={onClose} disabled={isSubmitting}>Back</button>
          <button
            className={isReject ? styles.modalDanger : styles.modalSuccess}
            disabled={isSubmitting || (isReject && !notes.trim())}
            onClick={() => onConfirm(notes.trim() || null)}
          >
            {isSubmitting ? 'Processing...' : isReject ? 'Reject Request' : 'Approve Request'}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

// ----------------------------------------------------------------------------
// Terminate Modal
// ----------------------------------------------------------------------------
const TerminateModal = ({ request, onClose, onConfirm, isSubmitting }) => {
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeaderInline}>
          <FiAlertTriangle size={20} style={{ color: '#b45309' }} />
          <h3 className={styles.modalTitle}>Terminate Leave Early</h3>
        </div>
        <p className={styles.modalText}>
          Record that this staff member returned to work before the planned end date.
          The unused days will be automatically returned to their balance.
        </p>
        <div className={styles.modalFieldRow}>
          <DatePickerInput
            label="Actual Return-to-Work Date *"
            value={endDate}
            onChange={setEndDate}
            max={request.end_date.split('T')[0]}
            min={request.start_date.split('T')[0]}
          />
        </div>
        <TextAreaInput
          label="Notes (optional)"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Reason for early return..."
        />
        <div className={styles.modalActions}>
          <button className={styles.modalCancel} onClick={onClose} disabled={isSubmitting}>Cancel</button>
          <button
            className={styles.modalWarning}
            disabled={isSubmitting || !endDate}
            onClick={() => onConfirm(endDate, notes.trim() || null)}
          >
            {isSubmitting ? 'Processing...' : 'Terminate & Return Days'}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
const LeaveRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { has, hasAny } = usePermissions();
  const canApprove = has('leave_request', 'approve');
  const canReject = has('leave_request', 'reject');
  const canReview = canApprove || canReject;
  const canCancelPerm = has('leave_request', 'cancel');
  const canManage =
    has('leave_request', 'view_all') ||
    hasAny([['leave_request', 'approve'], ['leave_request', 'reject']]);

  const [modal, setModal] = useState(null); // null | 'approved' | 'rejected' | 'terminate'
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => { document.title = 'Leave Request | Ant Cyber Portal'; }, []);

  const { data: res, isLoading, isError, refetch } = usePrivateQuery(
    ['leave-requests', id],
    `/api/leave/requests/${id}`,
    {},
    { enabled: Boolean(id) }
  );
  const request = res?.data || res;

  const { mutate: review, isPending: isReviewing } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: (_, vars) => {
      toast.success(vars.data.action === 'approved' ? 'Request approved.' : 'Request rejected.', { duration: 3000 });
      setModal(null);
      refetch();
    },
    onError: (err) => {
      const d = err?.response?.data;
      if (d?.code === 'INSUFFICIENT_BALANCE_ON_APPROVAL') {
        toast.error('Cannot approve — the staff balance is insufficient.', { duration: 5000 });
      } else {
        toast.error(d?.message || 'Failed to review.', { duration: 4000 });
      }
    },
  });

  const { mutate: cancel, isPending: isCancelling } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => {
      toast.success('Request cancelled.', { duration: 3000 });
      setConfirmCancel(false);
      refetch();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to cancel.', { duration: 4000 }),
  });

  const { mutate: terminate, isPending: isTerminating } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: (data) => {
      const returnedDays = data?.returned_days ?? data?.data?.returned_days ?? 0;
      toast.success(`Leave terminated. ${Number(returnedDays).toFixed(1)} day(s) returned to balance.`, { duration: 4000 });
      setModal(null);
      refetch();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to terminate.', { duration: 4000 }),
  });

  if (isLoading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.stateCard}><div className={styles.spinner} /><p className={styles.stateText}>Loading leave request...</p></div>
        </div>
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <button
            className={styles.backButton}
            onClick={() => navigate(has('leave_request', 'view_all') ? '/admin/leave/requests' : '/admin/leave/requests/my-leave')}
          >
            <FiArrowLeft size={14} /><span>Back to Leave Requests</span>
          </button>
          <div className={styles.stateCard}>
            <h2 className={styles.stateTitle}>Leave Request Not Found</h2>
            <Button onClick={() => navigate(has('leave_request', 'view_all') ? '/admin/leave/requests' : '/admin/leave/requests/my-leave')}>
              Go to List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const statusStyle = STATUS_STYLE[request.status] || STATUS_STYLE.pending;
  const StatusIcon = statusStyle.icon;
  const today = format(new Date(), 'yyyy-MM-dd');
  const startStr = request.start_date.split('T')[0];
  const endStr = request.end_date.split('T')[0];

  const isOwner = auth?.user?.staff_id === request.staff_id || auth?.user?.id === request.requested_by;
  const isCancellable =
    canCancelPerm &&
    (request.status === 'pending' || (request.status === 'approved' && startStr > today)) &&
    (isOwner || canManage);
  const canTerminate =
    (canCancelPerm || canManage) &&
    request.status === 'approved' &&
    startStr <= today &&
    today <= endStr &&
    (isOwner || canManage);
  const canReviewNow = canReview && request.status === 'pending';

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />
      <div className={styles.pageContainer}>
        <button className={styles.backButton} onClick={() => navigate(-1)}>
          <FiArrowLeft size={14} /><span>Back</span>
        </button>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <header className={styles.header}>
            <div className={styles.headerLeft}>
              <div className={styles.headerIcon}><FiCalendar size={24} /></div>
              <div>
                <h1 className={styles.title}>Leave Request</h1>
                <p className={styles.subtitle}>
                  {request.staff_name} · {request.leave_type_name}
                </p>
              </div>
            </div>
            <span className={styles.statusBadge} style={{ color: statusStyle.color, background: statusStyle.bg }}>
              <StatusIcon size={14} /> {statusStyle.label}
            </span>
          </header>

          <div className={styles.body}>
            {/* Summary cards */}
            <div className={styles.summaryGrid}>
              <div className={styles.summaryCard}>
                <FiUser size={16} className={styles.summaryIcon} />
                <div>
                  <span className={styles.summaryLabel}>Staff Member</span>
                  <span className={styles.summaryValue}>{request.staff_name}</span>
                  <span className={styles.summarySub}>{request.staff_id}</span>
                </div>
              </div>
              <div className={styles.summaryCard}>
                <FiCalendar size={16} className={styles.summaryIcon} />
                <div>
                  <span className={styles.summaryLabel}>Period</span>
                  <span className={styles.summaryValue}>{fmt(startStr)} → {fmt(endStr)}</span>
                  <span className={styles.summarySub}>{Number(request.total_days).toFixed(1)} working day(s)</span>
                </div>
              </div>
              <div className={styles.summaryCard}>
                <FiClock size={16} className={styles.summaryIcon} />
                <div>
                  <span className={styles.summaryLabel}>Submitted</span>
                  <span className={styles.summaryValue}>{fmt(request.created_at)}</span>
                  <span className={styles.summarySub}>
                    Requested by {request.requested_by === auth?.user?.id && isOwner ? 'self' : 'HR'}
                  </span>
                </div>
              </div>
            </div>

            {/* Details */}
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Details</h3>
              <dl className={styles.detailGrid}>
                <div><dt>Leave Type</dt><dd>{request.leave_type_name}</dd></div>
                <div><dt>Paid</dt><dd>{request.leave_type_is_paid ? 'Yes' : 'No'}</dd></div>
                <div><dt>Start</dt><dd>{fmtLong(startStr)}</dd></div>
                <div><dt>End</dt><dd>{fmtLong(endStr)}</dd></div>
                <div className={styles.fullRow}><dt>Reason</dt><dd>{request.reason || <em className={styles.muted}>No reason provided</em>}</dd></div>
              </dl>
            </section>

            {/* Document */}
            {request.document_url && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Supporting Document</h3>
                <a
                  href={
                    request.document_url.startsWith('/uploads/')
                      ? `/public${request.document_url}`
                      : request.document_url
                  }
                  target="_blank"
                  rel="noreferrer"
                  className={styles.documentLink}
                >
                  <FiPaperclip size={16} />
                  <span>View document</span>
                  <FiDownload size={14} />
                </a>
              </section>
            )}

            {/* Review */}
            {['approved', 'rejected'].includes(request.status) && (
              <section className={styles.section}>
                <h3 className={styles.sectionTitle}>Review</h3>
                <dl className={styles.detailGrid}>
                  <div><dt>Reviewed</dt><dd>{fmt(request.reviewed_at)}</dd></div>
                  <div><dt>Decision</dt><dd className={request.status === 'approved' ? styles.textSuccess : styles.textDanger}>{statusStyle.label}</dd></div>
                  {request.review_notes && (
                    <div className={styles.fullRow}><dt>Notes</dt><dd className={styles.whitespace}>{request.review_notes}</dd></div>
                  )}
                </dl>
              </section>
            )}

            {/* Actions */}
            <div className={styles.actions}>
              {canReviewNow && (
                <>
                  {canReject && (
                    <button className={styles.rejectBtn} onClick={() => setModal('rejected')}>
                      <FiXCircle size={16} /> Reject
                    </button>
                  )}
                  {canApprove && (
                    <button className={styles.approveBtn} onClick={() => setModal('approved')}>
                      <FiCheckCircle size={16} /> Approve
                    </button>
                  )}
                </>
              )}
              {!canReviewNow && canTerminate && (
                <button className={styles.terminateBtn} onClick={() => setModal('terminate')}>
                  <FiAlertTriangle size={16} /> Terminate Early
                </button>
              )}
              {!canReviewNow && !canTerminate && isCancellable && (
                <button className={styles.cancelBtn} onClick={() => setConfirmCancel(true)}>
                  <FiX size={16} /> Cancel Request
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {modal === 'approved' || modal === 'rejected' ? (
        <ReviewModal
          action={modal}
          request={request}
          onClose={() => setModal(null)}
          isSubmitting={isReviewing}
          onConfirm={(notes) => review({
            url: `/api/leave/requests/${id}/review`,
            method: 'PATCH',
            data: { action: modal, notes },
          })}
        />
      ) : null}

      {modal === 'terminate' && (
        <TerminateModal
          request={request}
          onClose={() => setModal(null)}
          isSubmitting={isTerminating}
          onConfirm={(endDate, notes) => terminate({
            url: `/api/leave/requests/${id}/terminate`,
            method: 'PATCH',
            data: { actual_end_date: endDate, notes },
          })}
        />
      )}

      {confirmCancel && createPortal(
        <div className={styles.modalOverlay} onClick={() => setConfirmCancel(false)}>
          <motion.div className={styles.modalContent} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Cancel Request</h3>
            <p className={styles.modalText}>Cancel this leave request? {request.status === 'approved' && 'The days will be returned to the balance.'}</p>
            <div className={styles.modalActions}>
              <button className={styles.modalCancel} onClick={() => setConfirmCancel(false)} disabled={isCancelling}>Keep</button>
              <button className={styles.modalDanger} disabled={isCancelling} onClick={() => cancel({ url: `/api/leave/requests/${id}/cancel`, method: 'PATCH', data: {} })}>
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

export default LeaveRequestDetail;