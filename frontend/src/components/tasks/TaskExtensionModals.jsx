import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { FiCalendar, FiClock, FiX, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import DatePickerInput from '../ui/DatePickerInput';
import TextAreaInput from '../ui/TextAreaInput';
import Button from '../ui/Button';
import { addDaysToDateOnly, toDateOnly } from '../../utils/taskDeadline';

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.45)',
  backdropFilter: 'blur(3px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem',
  zIndex: 9999,
};

const cardStyle = {
  width: '100%',
  maxWidth: '480px',
  backgroundColor: '#ffffff',
  borderRadius: '0.875rem',
  padding: '1.5rem',
  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.16)',
  border: '1px solid rgba(0, 0, 0, 0.08)',
};

const fmtDate = (iso) => {
  const clean = toDateOnly(iso);
  if (!clean) return '—';
  return format(new Date(`${clean}T00:00:00`), 'MMM d, yyyy');
};

export const RequestExtensionModal = ({ task, onClose, onSubmit, isSubmitting }) => {
  const currentDue = toDateOnly(task?.due_date);
  const minNewDate = addDaysToDateOnly(currentDue, 1);

  const [requestedDueDate, setRequestedDueDate] = useState(minNewDate);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, isSubmitting]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!requestedDueDate) {
      nextErrors.requested_due_date = 'New due date is required.';
    } else if (requestedDueDate <= currentDue) {
      nextErrors.requested_due_date = 'Must be after the current due date.';
    }
    if (!reason.trim()) {
      nextErrors.reason = 'Please provide a reason for the extension.';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSubmit({
      requested_due_date: requestedDueDate,
      reason: reason.trim(),
    });
  };

  return createPortal(
    <div style={overlayStyle} onClick={isSubmitting ? undefined : onClose}>
      <motion.div
        style={cardStyle}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: '8px', background: '#fef3c7', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FiClock size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#111827', margin: 0 }}>
                Request Deadline Extension
              </h3>
              <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: '0.125rem 0 0' }}>
                {task?.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '0.25rem' }}
          >
            <FiX size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '0.625rem 0.75rem', marginBottom: '1rem', fontSize: '0.8125rem', color: '#374151' }}>
          <FiCalendar size={14} style={{ color: '#6b7280' }} />
          <span>Current due date: <strong>{fmtDate(currentDue)}</strong></span>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <DatePickerInput
              id="requested_due_date"
              label="Requested New Due Date *"
              value={requestedDueDate}
              onChange={setRequestedDueDate}
              min={minNewDate}
              error={errors.requested_due_date}
            />
            {errors.requested_due_date && (
              <span style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.75rem', color: '#e11d48' }}>
                {errors.requested_due_date}
              </span>
            )}
          </div>

          <div>
            <TextAreaInput
              id="extension_reason"
              label="Reason for Extension *"
              rows={4}
              placeholder="Explain why more time is needed..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              error={errors.reason}
            />
            {errors.reason && (
              <span style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.75rem', color: '#e11d48' }}>
                {errors.reason}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              style={{
                padding: '0.55rem 1rem',
                borderRadius: '0.5rem',
                border: '1px solid #d1d5db',
                background: '#ffffff',
                color: '#374151',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
};

export const ReviewExtensionModal = ({ task, extension, onClose, onReview, isSubmitting }) => {
  const [reviewNotes, setReviewNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, isSubmitting]);

  const handleAction = (action) => {
    if (action === 'rejected' && !reviewNotes.trim()) {
      setError('Review notes are required when rejecting an extension request.');
      return;
    }
    setError('');
    onReview({
      action,
      review_notes: reviewNotes.trim() || null,
    });
  };

  return createPortal(
    <div style={overlayStyle} onClick={isSubmitting ? undefined : onClose}>
      <motion.div
        style={cardStyle}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem', gap: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#111827', margin: 0 }}>
              Review Extension Request
            </h3>
            <p style={{ fontSize: '0.8125rem', color: '#6b7280', margin: '0.2rem 0 0' }}>
              {task?.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', padding: '0.25rem' }}
          >
            <FiX size={18} />
          </button>
        </div>

        <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8125rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div>
            <span style={{ color: '#6b7280' }}>Requested by: </span>
            <strong>{extension?.requested_by_name || extension?.requested_by_email || 'Assignee'}</strong>
          </div>
          <div>
            <span style={{ color: '#6b7280' }}>Due date change: </span>
            <strong>{fmtDate(extension?.current_due_date)}</strong> →{' '}
            <strong style={{ color: '#2563eb' }}>{fmtDate(extension?.requested_due_date)}</strong>
          </div>
          <div style={{ marginTop: '0.25rem' }}>
            <span style={{ color: '#6b7280', display: 'block', marginBottom: '0.15rem' }}>Reason:</span>
            <p style={{ margin: 0, color: '#111827', whiteSpace: 'pre-wrap' }}>{extension?.reason}</p>
          </div>
        </div>

        <div>
          <TextAreaInput
            id="review_notes"
            label="Review Notes (required if rejecting)"
            rows={3}
            placeholder="Add notes for the assignee..."
            value={reviewNotes}
            onChange={(e) => {
              setReviewNotes(e.target.value);
              if (error) setError('');
            }}
            error={error}
          />
          {error && (
            <span style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.75rem', color: '#e11d48' }}>
              {error}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid #d1d5db',
              background: '#ffffff',
              color: '#374151',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => handleAction('rejected')}
            disabled={isSubmitting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.55rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid #fecaca',
              background: '#fef2f2',
              color: '#dc2626',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <FiXCircle size={15} />
            Reject
          </button>
          <button
            type="button"
            onClick={() => handleAction('approved')}
            disabled={isSubmitting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.55rem 1rem',
              borderRadius: '0.5rem',
              border: 'none',
              background: '#16a34a',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <FiCheckCircle size={15} />
            Approve
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};
