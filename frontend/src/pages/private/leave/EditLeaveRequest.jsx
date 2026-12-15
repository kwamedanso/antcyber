// pages/leave/EditLeaveRequest.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast, Toaster } from 'sonner';
import {
  FiArrowLeft, FiCalendar, FiUploadCloud, FiFile, FiX,
  FiCheckCircle, FiAlertCircle, FiSave, FiSend, FiEye, FiRefreshCw,
} from 'react-icons/fi';
import TextAreaInput from '../../../components/ui/TextAreaInput';
import SelectInput from '../../../components/ui/SelectInput';
import DatePickerInput from '../../../components/ui/DatePickerInput';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import { isGenderEligible } from '../../../utils/leaveEligibility';
import styles from './styles/RequestLeave.module.css';

// ----------------------------------------------------------------------------
// Validation
// ----------------------------------------------------------------------------
const requestSchema = z.object({
  leave_type_id: z.string().min(1, 'Leave type is required'),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date is required'),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date is required'),
  reason: z.string().optional(),
});

const ACCEPT = '.jpg,.jpeg,.png,.webp,.pdf';
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const formatBytes = (b) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
};

// ----------------------------------------------------------------------------
// Component
// ----------------------------------------------------------------------------
const EditLeaveRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);
  const submitAfterSaveRef = useRef(false);

  useEffect(() => { document.title = 'Edit Leave Request | Ant Cyber Portal'; }, []);

  // --------------------------------------------------------------------------
  // Fetch the existing request
  // --------------------------------------------------------------------------
  const { data: res, isLoading, isError } = usePrivateQuery(
    ['leave-requests', id],
    `/api/leave/requests/${id}`,
    {},
    { enabled: Boolean(id) }
  );
  const request = res?.data || res;

  // --------------------------------------------------------------------------
  // Guard: only drafts are editable
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!request || isInitialized) return;
    if (request.status !== 'draft') {
      toast.error('Only draft requests can be edited.', { duration: 3500 });
      navigate(-1);
      return;
    }
    setFormData({
      staff_id: request.staff_id,
      leave_type_id: request.leave_type_id,
      start_date: request.start_date.split('T')[0],
      end_date: request.end_date.split('T')[0],
      reason: request.reason || '',
    });
    setIsInitialized(true);
  }, [request, isInitialized, navigate]);

  // --------------------------------------------------------------------------
  // Lookups
  // --------------------------------------------------------------------------
  const { data: typesRes, isLoading: typesLoading } = usePrivateQuery(
    ['leave-types', { activeOnly: true }],
    '/api/leave/types',
    { is_active: 'true', limit: 100 },
    { staleTime: 60_000 }
  );
  const leaveTypes = typesRes?.data?.results || [];
  const eligibleLeaveTypes = useMemo(
    () => leaveTypes.filter((t) => isGenderEligible(t, request?.staff_gender)),
    [leaveTypes, request?.staff_gender]
  );
  const selectedType = useMemo(
    () => leaveTypes.find((t) => t.id === formData?.leave_type_id),
    [leaveTypes, formData?.leave_type_id]
  );

  // Balance preview (same pattern as RequestLeave)
  const previewKey =
    formData?.staff_id && formData?.leave_type_id && formData?.start_date && formData?.end_date
      ? `${formData.staff_id}|${formData.leave_type_id}|${formData.start_date}|${formData.end_date}`
      : null;

  const { data: previewRes, isFetching: isPreviewing } = usePrivateQuery(
    ['balance-preview', previewKey],
    '/api/leave/balances/preview',
    previewKey
      ? {
          staff_id: formData.staff_id,
          leave_type_id: formData.leave_type_id,
          start: formData.start_date,
          end: formData.end_date,
        }
      : {},
    { enabled: Boolean(previewKey), staleTime: 0 }
  );
  const preview = previewRes?.data;

  // --------------------------------------------------------------------------
  // File handling
  // --------------------------------------------------------------------------
  const addFile = (file) => {
    if (!file) return;
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    const okTypes = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
    if (!okTypes.includes(ext)) {
      toast.error('Only JPG, PNG, WEBP, or PDF files are allowed.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error('File must be 10 MB or smaller.');
      return;
    }
    setDocumentFile(file);
  };

  // --------------------------------------------------------------------------
  // Mutations — update then (optionally) submit
  // --------------------------------------------------------------------------
  const { mutate: submit, isPending: isSubmitting } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => {
      toast.success('Leave request submitted.', { duration: 3000 });
      navigate(-1);
    },
    onError: (err) => {
      const data = err?.response?.data;
      if (data?.code === 'INSUFFICIENT_BALANCE') {
        toast.error(
          `Insufficient balance — ${data.available.toFixed(1)} available vs ${data.requested.toFixed(1)} requested.`,
          { duration: 5000 }
        );
      } else {
        toast.error(data?.message || 'Failed to submit.', { duration: 4000 });
      }
    },
  });

  const { mutate: update, isPending: isUpdating } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: () => {
      if (submitAfterSaveRef.current) {
        submitAfterSaveRef.current = false;
        submit({ url: `/api/leave/requests/${id}/submit`, method: 'PATCH' });
      } else {
        toast.success('Draft saved.', { duration: 3000 });
        navigate(-1);
      }
    },
    onError: (err) => {
      submitAfterSaveRef.current = false;
      toast.error(err?.response?.data?.message || 'Failed to save.', { duration: 4000 });
    },
  });

  const isPending = isUpdating || isSubmitting;

  // --------------------------------------------------------------------------
  // Submit handlers
  // --------------------------------------------------------------------------
  const validate = () => {
    const result = requestSchema.safeParse(formData);
    if (!result.success) {
      const formatted = {};
      result.error.issues.forEach((i) => { formatted[i.path[0]] = i.message; });
      setErrors(formatted);
      toast.error('Please fix the highlighted fields.');
      return false;
    }
    setErrors({});
    return true;
  };

  const buildFormData = () => {
    const data = new FormData();
    data.append('leave_type_id', formData.leave_type_id);
    data.append('start_date', formData.start_date);
    data.append('end_date', formData.end_date);
    if (formData.reason) data.append('reason', formData.reason);
    if (documentFile) data.append('document', documentFile);
    return data;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (selectedType && !isGenderEligible(selectedType, request?.staff_gender)) {
      toast.error(`This leave type is only available to ${selectedType.gender_restriction} staff.`);
      return;
    }
    submitAfterSaveRef.current = false;
    update({
      url: `/api/leave/requests/${id}`,
      method: 'PATCH',
      data: buildFormData(),
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

  const handleSaveAndSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (selectedType && !isGenderEligible(selectedType, request?.staff_gender)) {
      toast.error(`This leave type is only available to ${selectedType.gender_restriction} staff.`);
      return;
    }

    // Client-side gates on submit (backend re-checks)
    if (selectedType?.requires_document && !documentFile && !request?.document_url) {
      toast.error('A supporting document is required for this leave type.');
      return;
    }
    if (preview && !preview.unlimited && !preview.sufficient) {
      toast.error(
        `Insufficient leave balance. Available: ${Number(preview.available_days).toFixed(1)} day(s).`
      );
      return;
    }

    submitAfterSaveRef.current = true;
    update({
      url: `/api/leave/requests/${id}`,
      method: 'PATCH',
      data: buildFormData(),
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

  // --------------------------------------------------------------------------
  // Render guards
  // --------------------------------------------------------------------------
  if (isLoading || !isInitialized) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.card}>
            <div style={{ padding: '3rem', textAlign: 'center', color: '#6b7280', fontStyle: 'italic' }}>
              Loading draft...
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !request) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <button className={styles.backButton} onClick={() => navigate(-1)}>
            <FiArrowLeft size={14} /><span>Back</span>
          </button>
          <div className={styles.card}>
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <h2 style={{ marginBottom: '1rem' }}>Leave Request Not Found</h2>
              <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // Render
  // --------------------------------------------------------------------------
  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />
      <div className={styles.pageContainer}>
        <button type="button" className={styles.backButton} onClick={() => navigate(-1)}>
          <FiArrowLeft size={14} /><span>Back</span>
        </button>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <header className={styles.header}>
            <div className={styles.headerIcon}><FiCalendar size={24} /></div>
            <div>
              <h1 className={styles.title}>Edit Draft Leave Request</h1>
              <p className={styles.subtitle}>
                For <strong>{request.staff_name}</strong> · {request.leave_type_name}. Editing a draft does
                not affect balances until it is submitted.
              </p>
            </div>
          </header>

          <form className={styles.form} onSubmit={handleSave}>
            {/* Read-only staff display */}
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>Staff Member</label>
              <div
                style={{
                  padding: '0.5rem 0.75rem',
                  background: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  color: '#4b5563',
                }}
              >
                {request.staff_name} <span style={{ color: '#9ca3af' }}>({request.staff_id})</span>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.inputGroup}>
                <SelectInput
                  label="Leave Type *"
                  value={formData.leave_type_id}
                  onChange={(e) => setFormData((p) => ({ ...p, leave_type_id: e.target.value }))}
                  error={errors.leave_type_id}
                  options={[
                    { value: '', label: typesLoading ? 'Loading...' : 'Select a leave type' },
                    ...eligibleLeaveTypes.map((t) => ({
                      value: t.id,
                      label: t.requires_document ? `${t.name} (document required)` : t.name,
                    })),
                  ]}
                />
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.inputGroup}>
                <DatePickerInput
                  label="Start Date *"
                  value={formData.start_date}
                  onChange={(v) => setFormData((p) => ({ ...p, start_date: v }))}
                  error={errors.start_date}
                />
              </div>
              <div className={styles.inputGroup}>
                <DatePickerInput
                  label="End Date *"
                  value={formData.end_date}
                  onChange={(v) => setFormData((p) => ({ ...p, end_date: v }))}
                  error={errors.end_date}
                  min={formData.start_date || undefined}
                />
              </div>
            </div>

            {/* Balance preview */}
            {previewKey && (
              <motion.div
                className={styles.previewCard}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {isPreviewing ? (
                  <div className={styles.previewLoading}>Calculating working days...</div>
                ) : preview ? (
                  <>
                    <div className={styles.previewRow}>
                      <div>
                        <span className={styles.previewLabel}>Working Days Requested</span>
                        <span className={styles.previewValue}>{Number(preview.requested_days).toFixed(1)}</span>
                      </div>
                      <div>
                        <span className={styles.previewLabel}>Available Balance</span>
                        <span className={styles.previewValue}>
                          {preview.unlimited ? 'Unlimited' : Number(preview.available_days).toFixed(1)}
                        </span>
                      </div>
                      <div className={`${styles.previewStatus} ${preview.unlimited || preview.sufficient ? styles.previewOk : styles.previewBad}`}>
                        {preview.unlimited || preview.sufficient ? (
                          <><FiCheckCircle size={16} /><span>Sufficient</span></>
                        ) : (
                          <><FiAlertCircle size={16} /><span>Insufficient</span></>
                        )}
                      </div>
                    </div>
                  </>
                ) : null}
              </motion.div>
            )}

            <div className={styles.inputGroup}>
              <TextAreaInput
                label="Reason / Notes"
                rows={4}
                placeholder="Provide context for this leave request..."
                value={formData.reason}
                onChange={(e) => setFormData((p) => ({ ...p, reason: e.target.value }))}
              />
            </div>

            {/* Document: existing + optional new upload */}
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>
                Supporting Document
                {selectedType?.requires_document && <span className={styles.required}> *</span>}
              </label>

              {documentFile ? (
                <div className={styles.fileItem}>
                  <div className={styles.fileIcon}><FiFile size={16} /></div>
                  <div className={styles.fileDetails}>
                    <span className={styles.fileName}>{documentFile.name}</span>
                    <span className={styles.fileSize}>{formatBytes(documentFile.size)} · will replace existing</span>
                  </div>
                  <button type="button" className={styles.removeFileBtn} onClick={() => setDocumentFile(null)}>
                    <FiX size={16} />
                  </button>
                </div>
              ) : request.document_url ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.5rem 0.75rem',
                    background: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                  }}
                >
                  <div className={styles.fileIcon}><FiFile size={16} /></div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 500, color: '#1a1a1a' }}>
                      Existing document attached
                    </span>
                    <a
                      href={
                        request.document_url.startsWith('/uploads/')
                          ? `/public${request.document_url}`
                          : request.document_url
                      }
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: '0.75rem', color: '#2563eb', textDecoration: 'underline' }}
                    >
                      View current file
                    </a>
                  </div>
                  <button
                    type="button"
                    className={styles.removeFileBtn}
                    title="Replace document"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FiRefreshCw size={14} />
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept={ACCEPT}
                    onChange={(e) => {
                      if (e.target.files?.[0]) addFile(e.target.files[0]);
                      e.target.value = '';
                    }}
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div
                  className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''} ${selectedType?.requires_document ? styles.dropzoneRequired : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) addFile(e.dataTransfer.files[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept={ACCEPT}
                    onChange={(e) => {
                      if (e.target.files?.[0]) addFile(e.target.files[0]);
                      e.target.value = '';
                    }}
                    className={styles.fileInput}
                  />
                  <div className={styles.dropzoneContent}>
                    <div className={styles.uploadIcon}><FiUploadCloud size={22} /></div>
                    <p className={styles.dropzoneTitle}>Click to upload or drag and drop</p>
                    <p className={styles.dropzoneSub}>PDF, JPG, PNG or WEBP (max 10 MB)</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => navigate(-1)}
                disabled={isPending}
              >
                Cancel
              </button>
              <div className={styles.splitActions}>
                <button
                  type="button"
                  className={styles.draftButton}
                  onClick={handleSave}
                  disabled={isPending}
                >
                  <FiSave size={16} /> <span>Save Draft</span>
                </button>
                <Button type="button" onClick={handleSaveAndSubmit} isLoading={isPending}>
                  <FiSend size={16} style={{ marginRight: '6px' }} />
                  Save & Submit
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default EditLeaveRequest;