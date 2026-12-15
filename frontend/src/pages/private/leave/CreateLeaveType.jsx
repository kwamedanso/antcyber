// pages/leave/CreateLeaveType.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { FiArrowLeft, FiTag } from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import LeaveTypeForm, { leaveTypeSchema } from './LeaveTypeForm';
import styles from './styles/LeaveTypeForm.module.css';

const INITIAL_STATE = {
  code: '', name: '',
  is_paid: true, requires_approval: true, requires_document: false,
  accrual_method: 'annual_grant', reset_frequency: 'yearly',
  employment_types: 'full_time',
  carryover_allowed: false,
  entitlement_days: '0',
  max_carryover_days: '',
  max_consecutive_days: '',
  min_notice_days: '0',
  min_service_months: '0',
  gender_restriction: '',
};

const CreateLeaveType = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  useEffect(() => { document.title = 'Create Leave Type | Ant Cyber Portal'; }, []);

  const { mutate: create, isPending } = usePrivateMutation({
    targetQueryKey: ['leave-types'],
    onSuccess: () => {
      toast.success('Leave type created successfully.', { duration: 3000 });
      navigate('/admin/leave/types');
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to create leave type.', { duration: 4000 }),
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
      code: formData.code.trim().toUpperCase(),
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
    };

    create({ url: '/api/leave/types', method: 'POST', data: payload });
  };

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
              <h1 className={styles.title}>Create Leave Type</h1>
              <p className={styles.subtitle}>
                Define a new leave category, its rules, and eligibility criteria.
              </p>
            </div>
          </header>

          <form onSubmit={handleSubmit}>
            <div className={styles.tabContent}>
              <LeaveTypeForm
                mode="create"
                formData={formData}
                setFormData={setFormData}
                errors={errors}
              />
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.secondaryButton} onClick={() => navigate(-1)} disabled={isPending}>
                Cancel
              </button>
              <Button type="submit" isLoading={isPending}>Create Leave Type</Button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateLeaveType;