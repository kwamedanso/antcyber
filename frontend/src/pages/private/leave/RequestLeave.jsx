// pages/leave/RequestLeave.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { toast, Toaster } from 'sonner';
import {
  FiArrowLeft, FiCalendar, FiUploadCloud, FiFile, FiX,
  FiCheckCircle, FiAlertCircle, FiSave, FiSend,
} from 'react-icons/fi';
import TextAreaInput from '../../../components/ui/TextAreaInput';
import SelectInput from '../../../components/ui/SelectInput';
import DatePickerInput from '../../../components/ui/DatePickerInput';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import useAuth from '../../../hooks/useAuth';
import usePermissions from '../../../hooks/usePermissions';
import { isGenderEligible } from '../../../utils/leaveEligibility';
import styles from './styles/RequestLeave.module.css';

// ----------------------------------------------------------------------------
// Validation (surfaced client-side; backend is authoritative)
// ----------------------------------------------------------------------------
const requestSchema = z.object({
  staff_id: z.string().min(1, 'Staff member is required'),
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

const RequestLeave = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromMy = searchParams.get('from') === 'my';
  const fileInputRef = useRef(null);
  const { auth } = useAuth();
  const { has } = usePermissions();
  const canManage = has('leave_request', 'view_all');
  const selfStaffId = auth?.user?.staff_id;

  // Admin can pass ?staff_id=X to pre-fill; otherwise they choose.
  const presetStaffId = searchParams.get('staff_id') || '';

  useEffect(() => { document.title = 'Request Leave | Ant Cyber Portal'; }, []);

  // --------------------------------------------------------------------------
  // Form state
  // --------------------------------------------------------------------------
  const [formData, setFormData] = useState({
    staff_id: presetStaffId || (canManage ? '' : selfStaffId || ''),
    leave_type_id: '',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [documentFile, setDocumentFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});

  const [staffSearch, setStaffSearch] = useState('');
  const effectiveStaffId = canManage ? formData.staff_id : (formData.staff_id || selfStaffId || '');
  // --------------------------------------------------------------------------
  // Lookups
  // --------------------------------------------------------------------------
  // Active leave types
  const { data: typesRes, isLoading: typesLoading } = usePrivateQuery(
    ['leave-types', { activeOnly: true }],
    '/api/leave/types',
    { is_active: 'true', limit: 100 },
    { staleTime: 60_000 }
  );
  const leaveTypes = typesRes?.data?.results || [];
  const selectedType = useMemo(
    () => leaveTypes.find((t) => t.id === formData.leave_type_id),
    [leaveTypes, formData.leave_type_id]
  );

  // Staff lookup (admin only)
  const { data: staffRes, isLoading: staffLoading } = usePrivateQuery(
    ['staff-lookup', { q: staffSearch }],
    '/api/staff',
    { search: staffSearch || undefined, limit: 50, employment_status: 'active' },
    { enabled: canManage, staleTime: 30_000 }
  );
  const staffRows = staffRes?.data?.results || [];
  const staffOptions = useMemo(
    () => staffRows.map((s) => ({ value: s.staff_id, label: `${s.full_name} (${s.staff_id})` })),
    [staffRows]
  );

  const selectedStaff = useMemo(
    () => staffRows.find((s) => s.staff_id === effectiveStaffId) || null,
    [staffRows, effectiveStaffId]
  );
  const targetGender = canManage ? selectedStaff?.gender : auth?.user?.gender;

  const eligibleLeaveTypes = useMemo(() => {
    if (canManage && !effectiveStaffId) return leaveTypes;
    return leaveTypes.filter((t) => isGenderEligible(t, targetGender));
  }, [leaveTypes, targetGender, canManage, effectiveStaffId]);

  // --------------------------------------------------------------------------
  // Balance preview — debounced whenever staff/type/dates complete
  // --------------------------------------------------------------------------
  const previewKey =
    effectiveStaffId && formData.leave_type_id && formData.start_date && formData.end_date
      ? `${effectiveStaffId}|${formData.leave_type_id}|${formData.start_date}|${formData.end_date}`
      : null;

  const { data: previewRes, isFetching: isPreviewing } = usePrivateQuery(
    ['balance-preview', previewKey],
    '/api/leave/balances/preview',
    previewKey
      ? {
          staff_id: effectiveStaffId,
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

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) addFile(f);
  };

  // --------------------------------------------------------------------------
  // Submit
  // --------------------------------------------------------------------------
  const { mutate: submit, isPending } = usePrivateMutation({
    targetQueryKey: ['leave-requests'],
    onSuccess: (_, variables) => {
    const isDraft = variables.data.get('status') === 'draft';
    toast.success(
    isDraft ? 'Leave request saved as draft.' : 'Leave request submitted.',
    { duration: 3000 }
  );
  navigate(fromMy || !canManage ? '/admin/leave/requests/my-leave' : '/admin/leave/requests');
},
    onError: (err) => {
      const data = err?.response?.data;
      if (data?.code === 'INSUFFICIENT_BALANCE') {
        toast.error(`Insufficient balance — you have ${data.available.toFixed(1)} day(s) available but requested ${data.requested.toFixed(1)}.`, { duration: 5000 });
      } else {
        toast.error(data?.message || 'Could not submit leave request.', { duration: 4000 });
      }
    },
  });

  const handleSubmit = (e, status) => {
    e.preventDefault();

    const payloadToValidate = { ...formData, staff_id: effectiveStaffId };
    const result = requestSchema.safeParse(payloadToValidate);
    if (!result.success) {
      const formatted = {};
      result.error.issues.forEach((i) => { formatted[i.path[0]] = i.message; });
      setErrors(formatted);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setErrors({});

    // Gender eligibility guard
    if (selectedType && !isGenderEligible(selectedType, targetGender)) {
      toast.error(`This leave type is only available to ${selectedType.gender_restriction} staff.`);
      return;
    }

    // Required-document guard
    if (status === 'pending' && selectedType?.requires_document && !documentFile) {
      toast.error('A supporting document is required for this leave type.');
      return;
    }

    // Strict balance guard (client-side gate; backend re-checks)
    if (status === 'pending' && preview && !preview.unlimited && !preview.sufficient) {
      toast.error(`Insufficient leave balance. Available: ${preview.available_days.toFixed(1)} day(s).`);
      return;
    }

    const data = new FormData();
    data.append('staff_id', effectiveStaffId);
    data.append('leave_type_id', formData.leave_type_id);
    data.append('start_date', formData.start_date);
    data.append('end_date', formData.end_date);
    if (formData.reason) data.append('reason', formData.reason);
    data.append('status', status);
    if (documentFile) data.append('document', documentFile);

    submit({
      url: '/api/leave/requests',
      method: 'POST',
      data,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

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
              <h1 className={styles.title}>Request Leave</h1>
              <p className={styles.subtitle}>
                Submit a new leave request. Working days exclude weekends and public holidays.
              </p>
            </div>
          </header>

          <form onSubmit={(e) => handleSubmit(e, 'pending')} className={styles.form}>
            {/* Section: Request details */}
            <h3 className={styles.sectionTitle}>Request Details</h3>

            {canManage && (
              <div className={styles.inputGroup}>
                <label className={styles.fieldLabel}>Staff Member *</label>
                <select
                  className={styles.nativeSelect}
                  value={formData.staff_id}
                  onChange={(e) => {
                    const nextStaffId = e.target.value;
                    const nextStaff = staffRows.find((s) => s.staff_id === nextStaffId);
                    setFormData((p) => {
                      const currentType = leaveTypes.find((t) => t.id === p.leave_type_id);
                      const keepType =
                        !currentType || !nextStaffId || isGenderEligible(currentType, nextStaff?.gender);
                      return {
                        ...p,
                        staff_id: nextStaffId,
                        leave_type_id: keepType ? p.leave_type_id : '',
                      };
                    });
                  }}
                >
                  <option value="">{staffLoading ? 'Loading staff...' : 'Select staff member...'}</option>
                  {staffOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {errors.staff_id && <span className={styles.errorText}>{errors.staff_id}</span>}
              </div>
            )}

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

            {/* Balance Preview */}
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
                          <><FiCheckCircle size={16} /> <span>Sufficient</span></>
                        ) : (
                          <><FiAlertCircle size={16} /> <span>Insufficient</span></>
                        )}
                      </div>
                    </div>
                    {preview.gender_eligible === false && (
                      <div className={styles.previewWarning}>
                        This leave type is restricted to {preview.gender_restriction} staff.
                      </div>
                    )}
                    {preview.leave_type?.requires_document && !documentFile && (
                      <div className={styles.previewWarning}>
                        This leave type requires a supporting document.
                      </div>
                    )}
                  </>
                ) : null}
              </motion.div>
            )}

            {/* Reason */}
            <div className={styles.inputGroup}>
              <TextAreaInput
                label="Reason / Notes"
                rows={4}
                placeholder="Provide context for this leave request..."
                value={formData.reason}
                onChange={(e) => setFormData((p) => ({ ...p, reason: e.target.value }))}
              />
            </div>

            {/* Document Upload */}
            <div className={styles.inputGroup}>
              <label className={styles.fieldLabel}>
                Supporting Document
                {selectedType?.requires_document && <span className={styles.required}> *</span>}
              </label>

              {!documentFile ? (
                <div
                  className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''} ${selectedType?.requires_document ? styles.dropzoneRequired : ''}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                  onDrop={onDrop}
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
              ) : (
                <div className={styles.fileItem}>
                  <div className={styles.fileIcon}><FiFile size={16} /></div>
                  <div className={styles.fileDetails}>
                    <span className={styles.fileName}>{documentFile.name}</span>
                    <span className={styles.fileSize}>{formatBytes(documentFile.size)}</span>
                  </div>
                  <button type="button" className={styles.removeFileBtn} onClick={() => setDocumentFile(null)}>
                    <FiX size={16} />
                  </button>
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
                  onClick={(e) => handleSubmit(e, 'draft')}
                  disabled={isPending}
                >
                  <FiSave size={16} /> <span>Save as Draft</span>
                </button>
                <Button type="button" onClick={(e) => handleSubmit(e, 'pending')} isLoading={isPending}>
                  <FiSend size={16} style={{ marginRight: '6px' }} />
                  Submit Request
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default RequestLeave;