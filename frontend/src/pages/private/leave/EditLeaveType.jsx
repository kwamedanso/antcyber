// pages/leave/EditLeaveType.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { FiArrowLeft, FiTag } from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import LeaveTypeForm, { leaveTypeSchema } from './LeaveTypeForm';
import styles from './styles/LeaveTypeForm.module.css';

const toStr = (v) => (v === null || v === undefined ? '' : String(v));

const EditLeaveType = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => { document.title = 'Edit Leave Type | Ant Cyber Portal'; }, []);

  const { data: response, isLoading, isError } = usePrivateQuery(
    ['leave-types', id],
    `/api/leave/types/${id}`,
    {},
    { enabled: Boolean(id) }
  );
  const leaveType = response?.data || response;

  useEffect(() => {
    if (leaveType && !isInitialized) {
      setFormData({
        code: leaveType.code || '',
        name: leaveType.name || '',
        is_paid: leaveType.is_paid ?? true,
        requires_approval: leaveType.requires_approval ?? true,
        requires_document: leaveType.requires_document ?? false,
        accrual_method: leaveType.accrual_method || 'annual_grant',
        reset_frequency: leaveType.reset_frequency || 'yearly',
        employment_types: leaveType.employment_types || 'full_time',
        carryover_allowed: leaveType.carryover_allowed ?? false,
        entitlement_days: toStr(leaveType.entitlement_days),
        max_carryover_days: toStr(leaveType.max_carryover_days),
        max_consecutive_days: toStr(leaveType.max_consecutive_days),
        min_notice_days: toStr(leaveType.min_notice_days ?? 0),
        min_service_months: toStr(leaveType.min_service_months ?? 0),
        gender_restriction: leaveType.gender_restriction || '',
        is_active: leaveType.is_active ?? true,
      });
      setIsInitialized(true);
    }
  }, [leaveType, isInitialized]);

  const { mutate: update, isPending } = usePrivateMutation({
    targetQueryKey: ['leave-types'],
    onSuccess: () => {
      toast.success('Leave type updated.', { duration: 3000 });
      navigate('/admin/leave/types');
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to update leave type.', { duration: 4000 }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = leaveTypeSchema.safeParse(formData);
    if (!result.success) {
      const formatted = {};
      result.error.issues.forEach((i) => { formatted[i.path[0]] = i.message; });
      setErrors(formatted);
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setErrors({});

    const payload = {
      name: formData.name.trim(),
      is_paid: formData.is_paid,
      requires_approval: formData.requires_approval,
      requires_document: formData.requires_document,
      accrual_method: formData.accrual_method,
      reset_frequency: formData.reset_frequency,
      employment_types: formData.employment_types,
      carryover_allowed: formData.carryover_allowed,
      entitlement_days:
        formData.accrual_method === 'unlimited' ? null : Number(formData.entitlement_days),
      max_carryover_days:
        formData.carryover_allowed && formData.max_carryover_days !== ''
          ? Number(formData.max_carryover_days)
          : null,
      max_consecutive_days:
        formData.max_consecutive_days !== '' ? Number(formData.max_consecutive_days) : null,
      min_notice_days: Number(formData.min_notice_days) || 0,
      min_service_months: Number(formData.min_service_months) || 0,
      gender_restriction: formData.gender_restriction || null,
      is_active: formData.is_active,
    };

    update({ url: `/api/leave/types/${id}`, method: 'PATCH', data: payload });
  };

  if (isLoading || !isInitialized) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.stateCard}>
            <div className={styles.spinner} />
            <p className={styles.stateText}>Loading leave type...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError || (!isLoading && !leaveType)) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <button type="button" className={styles.backButton} onClick={() => navigate('/admin/leave/types')}>
            <FiArrowLeft size={14} /><span>Back to Leave Types</span>
          </button>
          <div className={styles.stateCard}>
            <h2 className={styles.stateTitle}>Leave Type Not Found</h2>
            <Button onClick={() => navigate('/admin/leave/types')}>Go to Leave Types</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />
      <div className={styles.pageContainer}>
        <button type="button" className={styles.backButton} onClick={() => navigate(-1)}>
          <FiArrowLeft size={14} /><span>Back</span>
        </button>

        <motion.div className={styles.card} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <header className={styles.header}>
            <div className={styles.headerIcon}><FiTag size={24} /></div>
            <div>
              <h1 className={styles.title}>{leaveType.name}</h1>
              <p className={styles.subtitle}>Code: {leaveType.code}</p>
            </div>
          </header>

          <form onSubmit={handleSubmit}>
            <div className={styles.tabContent}>
              <LeaveTypeForm
                mode="edit"
                formData={formData}
                setFormData={setFormData}
                errors={errors}
              />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.secondaryButton} onClick={() => navigate(-1)} disabled={isPending}>
                Cancel
              </button>
              <Button type="submit" isLoading={isPending}>Save Changes</Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default EditLeaveType;