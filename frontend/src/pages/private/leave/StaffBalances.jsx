// pages/leave/StaffBalances.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { format } from 'date-fns';
import {
  FiArrowLeft, FiUser, FiSliders, FiCalendar, FiClock,
  FiTrendingUp, FiAlertCircle, FiPlus,
} from 'react-icons/fi';
import Button from '../../../components/ui/Button';
import { usePrivateQuery } from '../../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../../hooks/usePrivateMutation';
import usePermissions from '../../../hooks/usePermissions';
import AdjustBalanceModal from './modals/AdjustBalanceModal';
import styles from './styles/StaffBalances.module.css';

const fmtDate = (iso) => (iso ? format(new Date(`${iso.split('T')[0]}T00:00:00`), 'dd MMM yyyy') : '—');
const fmtNum = (n) => Number(n ?? 0).toFixed(2);

const BalanceCard = ({ balance, onAdjust, canAdjust }) => {
  const entitlement = Number(balance.entitlement_days || 0);
  const carried = Number(balance.carried_over_days || 0);
  const used = Number(balance.used_days || 0);
  const pending = Number(balance.pending_days || 0);
  const adjustment = Number(balance.adjustment_days || 0);
  const available = Number(balance.available_days || 0);

  const totalCap = entitlement + carried + adjustment;
  const usedPct = totalCap > 0 ? Math.min(100, (used / totalCap) * 100) : 0;
  const pendingPct = totalCap > 0 ? Math.min(100 - usedPct, (pending / totalCap) * 100) : 0;

  return (
    <motion.div
      className={styles.balanceCard}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <header className={styles.cardHeader}>
        <div>
          <h3 className={styles.cardTitle}>{balance.leave_type_name}</h3>
          <span className={styles.cardCode}>{balance.leave_type_code}</span>
        </div>
        {canAdjust && (
          <button className={styles.adjustBtn} onClick={() => onAdjust(balance)}>
            <FiSliders size={13} /> Adjust
          </button>
        )}
      </header>

      <div className={styles.availableBlock}>
        <span className={styles.availableLabel}>Available</span>
        <span className={`${styles.availableValue} ${available <= 0 ? styles.availableLow : ''}`}>
          {available.toFixed(2)}
          <span className={styles.availableUnit}>days</span>
        </span>
      </div>

      {totalCap > 0 ? (
        <div className={styles.barWrapper}>
          <div className={styles.barTrack}>
            <div className={styles.barUsed} style={{ width: `${usedPct}%` }} />
            <div className={styles.barPending} style={{ width: `${pendingPct}%`, left: `${usedPct}%` }} />
          </div>
          <div className={styles.barLegend}>
            <span className={styles.legendItem}><span className={styles.legendDotUsed} /> Used {fmtNum(used)}</span>
            <span className={styles.legendItem}><span className={styles.legendDotPending} /> Pending {fmtNum(pending)}</span>
            <span className={styles.legendItem}><span className={styles.legendDotFree} /> Free {fmtNum(available)}</span>
          </div>
        </div>
      ) : (
        <div className={styles.unlimitedNote}>No entitlement configured.</div>
      )}

      <div className={styles.metricsGrid}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Entitlement</span>
          <span className={styles.metricValue}>{fmtNum(entitlement)}</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Carried</span>
          <span className={styles.metricValue}>{fmtNum(carried)}</span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Adjustment</span>
          <span className={`${styles.metricValue} ${adjustment !== 0 ? styles.metricAccent : ''}`}>
            {adjustment > 0 ? '+' : ''}{fmtNum(adjustment)}
          </span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Period</span>
          <span className={styles.metricPeriod}>{fmtDate(balance.period_start)}</span>
        </div>
      </div>
    </motion.div>
  );
};

const StaffBalances = () => {
  const { staffId } = useParams();
  const navigate = useNavigate();
  const { hasAny } = usePermissions();
  const canAdjust = hasAny([['leave_balance', 'adjust'], ['leave_balance', 'update']]);
  const [adjustTarget, setAdjustTarget] = useState(null);

  useEffect(() => { document.title = 'Staff Balances | Ant Cyber Portal'; }, []);

  // Staff profile (for header display)
  const { data: staffRes } = usePrivateQuery(
    ['staff', staffId],
    `/api/staff/${staffId}`,
    {},
    { enabled: Boolean(staffId) }
  );
  const staff = staffRes?.data || staffRes;

  // Balances for this staff
  const { data: balRes, isLoading, isError, refetch } = usePrivateQuery(
    ['leave-balances', 'staff', staffId],
    `/api/leave/balances/staff/${staffId}`,
    {},
    { enabled: Boolean(staffId) }
  );
  const balances = balRes?.data || [];

  // Aggregate summary
  const totals = useMemo(() => {
    return balances.reduce(
      (acc, b) => {
        acc.entitlement += Number(b.entitlement_days || 0);
        acc.used += Number(b.used_days || 0);
        acc.pending += Number(b.pending_days || 0);
        acc.available += Number(b.available_days || 0);
        return acc;
      },
      { entitlement: 0, used: 0, pending: 0, available: 0 }
    );
  }, [balances]);

  const { mutate: adjustBalance, isPending: isAdjusting } = usePrivateMutation({
    targetQueryKey: ['leave-balances'],
    onSuccess: () => {
      toast.success('Balance adjusted.', { duration: 3000 });
      setAdjustTarget(null);
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to adjust.', { duration: 4000 }),
  });

  const handleSubmit = (payload) => {
    adjustBalance({
      url: `/api/leave/balances/${adjustTarget?.id}/adjust`,
      method: 'PATCH',
      data: payload,
    });
  };

  if (isLoading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.stateCard}>
            <div className={styles.spinner} />
            <p className={styles.stateText}>Loading balances...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <button className={styles.backButton} onClick={() => navigate('/admin/leave/balances')}>
            <FiArrowLeft size={14} /><span>Back to Balances</span>
          </button>
          <div className={styles.stateCard}>
            <FiAlertCircle size={28} style={{ color: '#e11d48' }} />
            <h2 className={styles.stateTitle}>Could Not Load Balances</h2>
            <Button onClick={() => navigate('/admin/leave/balances')}>Go to List</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />
      <div className={styles.pageContainer}>
        <button className={styles.backButton} onClick={() => navigate('/admin/leave/balances')}>
          <FiArrowLeft size={14} /><span>Back to Balances</span>
        </button>

        <motion.div className={styles.headerCard} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <div className={styles.headerMain}>
            <div className={styles.headerAvatar}>
              {staff?.full_name?.charAt(0)?.toUpperCase() || <FiUser size={20} />}
            </div>
            <div>
              <h1 className={styles.title}>{staff?.full_name || staffId}</h1>
              <p className={styles.subtitle}>
                {staff?.staff_id} {staff?.rank && <> · {staff.rank}</>}
              </p>
            </div>
          </div>

          <div className={styles.summaryStrip}>
            <div className={styles.summaryItem}>
              <FiTrendingUp size={14} className={styles.summaryIcon} />
              <div>
                <span className={styles.summaryLabel}>Total Available</span>
                <span className={styles.summaryValue}>{totals.available.toFixed(2)}</span>
              </div>
            </div>
            <div className={styles.summaryItem}>
              <FiClock size={14} className={styles.summaryIconPending} />
              <div>
                <span className={styles.summaryLabel}>Pending</span>
                <span className={styles.summaryValue}>{totals.pending.toFixed(2)}</span>
              </div>
            </div>
            <div className={styles.summaryItem}>
              <FiCalendar size={14} className={styles.summaryIconUsed} />
              <div>
                <span className={styles.summaryLabel}>Used</span>
                <span className={styles.summaryValue}>{totals.used.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {balances.length === 0 ? (
          <div className={styles.emptyState}>
            <FiAlertCircle size={32} style={{ color: '#d1d5db' }} />
            <h2 className={styles.stateTitle}>No Balance Records</h2>
            <p className={styles.stateText}>
              Balances are created automatically when this staff member submits their first leave request for a type.
            </p>
          </div>
        ) : (
          <div className={styles.cardsGrid}>
            {balances.map((b) => (
              <BalanceCard key={b?.id} balance={b} onAdjust={setAdjustTarget} canAdjust={canAdjust} />
            ))}
          </div>
        )}
      </div>

      {adjustTarget && (
        <AdjustBalanceModal
          balance={adjustTarget}
          onClose={() => setAdjustTarget(null)}
          onSubmit={handleSubmit}
          isSubmitting={isAdjusting}
        />
      )}
    </div>
  );
};

export default StaffBalances;