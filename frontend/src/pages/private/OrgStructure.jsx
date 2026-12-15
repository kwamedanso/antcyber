import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { toast, Toaster } from 'sonner';
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiUsers,
  FiChevronDown,
  FiChevronRight,
  FiGitBranch,
  FiList,
  FiX,
  FiAward,
} from 'react-icons/fi';
import Button from '../../components/ui/Button';
import { usePrivateQuery } from '../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../hooks/usePrivateMutation';
import usePermissions from '../../hooks/usePermissions';
import styles from './styles/OrgStructure.module.css';

const UNIT_TYPE_META = {
  tier: { label: 'Tier', color: '#6d28d9', bg: '#ede9fe' },
  division: { label: 'Division', color: '#1d4ed8', bg: '#dbeafe' },
  department: { label: 'Department', color: '#0f766e', bg: '#ccfbf1' },
  unit: { label: 'Unit', color: '#4d631d', bg: '#f1f5e9' },
};

const EMPTY_FORM = {
  code: '',
  name: '',
  unit_type: 'division',
  parent_id: '',
  description: '',
  is_active: true,
};

const collectDescendantIds = (units, rootId) => {
  const result = new Set();
  const stack = [rootId];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const u of units) {
      if (u.parent_id === current && !result.has(u.id)) {
        result.add(u.id);
        stack.push(u.id);
      }
    }
  }
  return result;
};

const OrgStructure = () => {
  const navigate = useNavigate();
  const { hasAny } = usePermissions();

  const canCreate = hasAny([['org_units', 'create'], ['staff', 'create'], ['roles', 'create']]);
  const canUpdate = hasAny([['org_units', 'update'], ['staff', 'update'], ['roles', 'update']]);
  const canDelete = hasAny([['org_units', 'delete'], ['staff', 'delete'], ['roles', 'delete']]);

  const [viewMode, setViewMode] = useState('tree');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [collapsedNodes, setCollapsedNodes] = useState({});

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [membersUnitId, setMembersUnitId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    document.title = 'Organization Structure | Ant Cyber Portal';
  }, []);

  const { data: res, isLoading, isFetching, refetch } = usePrivateQuery(
    ['org-units'],
    '/api/org-units',
    {},
    { staleTime: 30_000 }
  );

  const allUnits = useMemo(() => res?.data || [], [res]);

  const { data: detailRes, isLoading: isDetailLoading } = usePrivateQuery(
    ['org-unit', membersUnitId],
    `/api/org-units/${membersUnitId}`,
    {},
    { enabled: Boolean(membersUnitId) }
  );
  const activeUnitDetail = detailRes?.data || null;

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUnits.filter((u) => {
      if (typeFilter && u.unit_type !== typeFilter) return false;
      if (statusFilter === 'active' && !u.is_active) return false;
      if (statusFilter === 'inactive' && u.is_active) return false;
      if (q) {
        const matches =
          u.code?.toLowerCase().includes(q) ||
          u.name?.toLowerCase().includes(q) ||
          u.description?.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allUnits, search, typeFilter, statusFilter]);

  const treeData = useMemo(() => {
    const visibleIds = new Set(filteredUnits.map((u) => u.id));
    const childrenByParent = new Map();

    for (const u of filteredUnits) {
      const key = u.parent_id && visibleIds.has(u.parent_id) ? u.parent_id : '__root__';
      if (!childrenByParent.has(key)) childrenByParent.set(key, []);
      childrenByParent.get(key).push(u);
    }

    return {
      roots: childrenByParent.get('__root__') || [],
      childrenByParent,
    };
  }, [filteredUnits]);

  const stats = useMemo(() => {
    const byType = { tier: 0, division: 0, department: 0, unit: 0 };
    for (const u of allUnits) {
      if (byType[u.unit_type] !== undefined) byType[u.unit_type]++;
    }
    return { total: allUnits.length, ...byType };
  }, [allUnits]);

  const availableParents = useMemo(() => {
    if (!editingUnit) return allUnits;
    const blocked = collectDescendantIds(allUnits, editingUnit.id);
    blocked.add(editingUnit.id);
    return allUnits.filter((u) => !blocked.has(u.id));
  }, [allUnits, editingUnit]);

  const { mutate: saveUnit, isPending: isSaving } = usePrivateMutation({
    targetQueryKey: ['org-units'],
    onSuccess: () => {
      toast.success(
        editingUnit
          ? 'Organization unit updated successfully.'
          : 'Organization unit created successfully.'
      );
      setFormModalOpen(false);
      setEditingUnit(null);
      setFormData(EMPTY_FORM);
      refetch();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to save organization unit.');
    },
  });

  const { mutate: deleteUnit, isPending: isDeleting } = usePrivateMutation({
    targetQueryKey: ['org-units'],
    onSuccess: () => {
      toast.success('Organization unit deleted.');
      setDeleteTarget(null);
      refetch();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Cannot delete organization unit.');
    },
  });

  const openCreateModal = (parentUnit = null) => {
    const defaultChildType =
      parentUnit?.unit_type === 'tier'
        ? 'division'
        : parentUnit?.unit_type === 'division'
        ? 'department'
        : parentUnit?.unit_type === 'department'
        ? 'unit'
        : 'division';

    setEditingUnit(null);
    setFormData({
      ...EMPTY_FORM,
      unit_type: parentUnit ? defaultChildType : 'tier',
      parent_id: parentUnit?.id || '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (unit) => {
    setEditingUnit(unit);
    setFormData({
      code: unit.code || '',
      name: unit.name || '',
      unit_type: unit.unit_type || 'division',
      parent_id: unit.parent_id || '',
      description: unit.description || '',
      is_active: Boolean(unit.is_active),
    });
    setFormModalOpen(true);
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!formData.code.trim() || !formData.name.trim()) {
      toast.error('Unit code and name are required.');
      return;
    }

    const payload = {
      code: formData.code.trim().toUpperCase(),
      name: formData.name.trim(),
      unit_type: formData.unit_type,
      parent_id: formData.parent_id || null,
      description: formData.description?.trim() || null,
      is_active: Boolean(formData.is_active),
    };

    if (editingUnit) {
      saveUnit({
        url: `/api/org-units/${editingUnit.id}`,
        method: 'PATCH',
        data: payload,
      });
    } else {
      saveUnit({
        url: '/api/org-units',
        method: 'POST',
        data: payload,
      });
    }
  };

  const toggleExpand = (id) => {
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTreeNode = (unit) => {
    const children = treeData.childrenByParent.get(unit.id) || [];
    const hasChildren = children.length > 0;
    const isExpanded = !collapsedNodes[unit.id];
    const meta = UNIT_TYPE_META[unit.unit_type] || UNIT_TYPE_META.unit;

    return (
      <div key={unit.id} className={styles.treeBranch}>
        <div
          className={`${styles.treeNode} ${
            !unit.is_active ? styles.treeNodeInactive : ''
          }`}
        >
          <div className={styles.treeLeft}>
            {hasChildren ? (
              <button
                type="button"
                className={styles.expandToggle}
                onClick={() => toggleExpand(unit.id)}
                aria-label={isExpanded ? 'Collapse sub-units' : 'Expand sub-units'}
              >
                {isExpanded ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
              </button>
            ) : (
              <span className={styles.expandPlaceholder} />
            )}

            <div className={styles.nodeInfo}>
              <div className={styles.nodeTitleRow}>
                <span className={styles.codeBadge}>{unit.code}</span>
                <span className={styles.nodeName}>{unit.name}</span>
                <span
                  className={styles.typeBadge}
                  style={{ color: meta.color, backgroundColor: meta.bg }}
                >
                  {meta.label}
                </span>
                {!unit.is_active && <span className={styles.inactivePill}>Inactive</span>}
              </div>

              <div className={styles.nodeMeta}>
                <span>
                  {unit.member_count || 0} active staff
                  {hasChildren ? ` • ${children.length} sub-unit${children.length === 1 ? '' : 's'}` : ''}
                </span>
                {Array.isArray(unit.leads) &&
                  unit.leads.map((lead) => (
                    <span key={lead.id} className={styles.leadChip}>
                      <FiAward size={12} />
                      Lead: {lead.full_name}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          <div className={styles.treeActions}>
            <button
              type="button"
              className={styles.actionPill}
              onClick={() => setMembersUnitId(unit.id)}
            >
              <FiUsers size={13} /> Members
            </button>
            {canCreate && (
              <button
                type="button"
                className={styles.actionPill}
                onClick={() => openCreateModal(unit)}
              >
                <FiPlus size={13} /> Sub-unit
              </button>
            )}
            {canUpdate && (
              <button
                type="button"
                className={styles.actionIconBtn}
                onClick={() => openEditModal(unit)}
                title="Edit unit"
              >
                <FiEdit2 size={14} />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                className={styles.deleteIconBtn}
                onClick={() => setDeleteTarget(unit)}
                title="Delete unit"
              >
                <FiTrash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className={styles.treeChildren}>
            {children.map((child) => renderTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />

      <div className={styles.pageContainer}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>Organization Structure</h1>
            <p className={styles.subtitle}>
              Manage organizational tiers, divisions, departments, units, and reporting leads.
            </p>
          </div>
          {canCreate && (
            <Button type="button" onClick={() => openCreateModal(null)}>
              <FiPlus size={16} style={{ marginRight: '6px' }} />
              Add Organization Unit
            </Button>
          )}
        </header>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Total Units</span>
            <span className={styles.statValue}>{stats.total}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Tiers</span>
            <span className={styles.statValue}>{stats.tier}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Divisions</span>
            <span className={styles.statValue}>{stats.division}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Departments</span>
            <span className={styles.statValue}>{stats.department}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Units</span>
            <span className={styles.statValue}>{stats.unit}</span>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by code, name, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className={styles.toolbarActions}>
              <div className={styles.viewSwitcher}>
                <button
                  type="button"
                  className={`${styles.viewBtn} ${
                    viewMode === 'tree' ? styles.viewBtnActive : ''
                  }`}
                  onClick={() => setViewMode('tree')}
                >
                  <FiGitBranch size={14} /> Tree
                </button>
                <button
                  type="button"
                  className={`${styles.viewBtn} ${
                    viewMode === 'table' ? styles.viewBtnActive : ''
                  }`}
                  onClick={() => setViewMode('table')}
                >
                  <FiList size={14} /> List
                </button>
              </div>

              <select
                className={styles.filterSelect}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="tier">Tier</option>
                <option value="division">Division</option>
                <option value="department">Department</option>
                <option value="unit">Unit</option>
              </select>

              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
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
              <span>Loading organization structure...</span>
            </div>
          ) : filteredUnits.length === 0 ? (
            <div className={styles.stateBox}>
              <FiGitBranch size={28} />
              <strong>No organization units found</strong>
              <span>
                {search || typeFilter || statusFilter
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first tier or division to establish your organizational hierarchy.'}
              </span>
            </div>
          ) : viewMode === 'tree' ? (
            <div className={styles.treeContainer}>
              {treeData.roots.map((root) => renderTreeNode(root))}
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Parent Unit</th>
                    <th>Unit Lead(s)</th>
                    <th>Active Staff</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUnits.map((unit) => {
                    const meta = UNIT_TYPE_META[unit.unit_type] || UNIT_TYPE_META.unit;
                    return (
                      <tr key={unit.id}>
                        <td>
                          <span className={styles.codeBadge}>{unit.code}</span>
                        </td>
                        <td>
                          <strong>{unit.name}</strong>
                        </td>
                        <td>
                          <span
                            className={styles.typeBadge}
                            style={{ color: meta.color, backgroundColor: meta.bg }}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td>
                          {unit.parent_name ? `${unit.parent_name} (${unit.parent_code})` : '—'}
                        </td>
                        <td>
                          {Array.isArray(unit.leads) && unit.leads.length > 0
                            ? unit.leads.map((l) => l.full_name).join(', ')
                            : '—'}
                        </td>
                        <td>{unit.member_count || 0}</td>
                        <td>
                          {unit.is_active ? (
                            <span
                              className={styles.typeBadge}
                              style={{ color: '#15803d', backgroundColor: '#dcfce7' }}
                            >
                              Active
                            </span>
                          ) : (
                            <span className={styles.inactivePill}>Inactive</span>
                          )}
                        </td>
                        <td>
                          <div className={styles.treeActions}>
                            <button
                              type="button"
                              className={styles.actionPill}
                              onClick={() => setMembersUnitId(unit.id)}
                            >
                              <FiUsers size={13} /> Members
                            </button>
                            {canUpdate && (
                              <button
                                type="button"
                                className={styles.actionIconBtn}
                                onClick={() => openEditModal(unit)}
                              >
                                <FiEdit2 size={14} />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                className={styles.deleteIconBtn}
                                onClick={() => setDeleteTarget(unit)}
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
        </div>
      </div>

      {/* Create / Edit Unit Modal */}
      {formModalOpen &&
        createPortal(
          <div className={styles.modalOverlay} onClick={() => !isSaving && setFormModalOpen(false)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div>
                  <h2 className={styles.modalTitle}>
                    {editingUnit ? 'Edit Organization Unit' : 'Create Organization Unit'}
                  </h2>
                  <p className={styles.modalSub}>
                    Configure the unit code, hierarchy parent, and status.
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => !isSaving && setFormModalOpen(false)}
                >
                  <FiX size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmitForm}>
                <div className={styles.modalBody}>
                  <div className={styles.formRow}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="unitCode" className={styles.fieldLabel}>
                        Unit Code *
                      </label>
                      <input
                        id="unitCode"
                        className={styles.input}
                        placeholder="e.g. FIN-DIV"
                        maxLength={30}
                        value={formData.code}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                        }
                        required
                      />
                    </div>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="unitType" className={styles.fieldLabel}>
                        Unit Type *
                      </label>
                      <select
                        id="unitType"
                        className={styles.select}
                        value={formData.unit_type}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, unit_type: e.target.value }))
                        }
                      >
                        <option value="tier">Tier (e.g. Management / Staff)</option>
                        <option value="division">Division</option>
                        <option value="department">Department</option>
                        <option value="unit">Unit</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="unitName" className={styles.fieldLabel}>
                      Unit Name *
                    </label>
                    <input
                      id="unitName"
                      className={styles.input}
                      placeholder="e.g. Finance Division"
                      maxLength={150}
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="parentUnit" className={styles.fieldLabel}>
                      Parent Unit (Optional)
                    </label>
                    <select
                      id="parentUnit"
                      className={styles.select}
                      value={formData.parent_id}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, parent_id: e.target.value }))
                      }
                    >
                      <option value="">None (Top-Level Root)</option>
                      {availableParents.map((u) => (
                        <option key={u.id} value={u.id}>
                          [{u.code}] {u.name} ({u.unit_type})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="unitDesc" className={styles.fieldLabel}>
                      Description
                    </label>
                    <textarea
                      id="unitDesc"
                      rows={3}
                      className={styles.textarea}
                      placeholder="Optional mandate or scope description..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, description: e.target.value }))
                      }
                    />
                  </div>

                  <label className={styles.checkboxRow}>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, is_active: e.target.checked }))
                      }
                    />
                    <span>Unit is active for staff assignments</span>
                  </label>
                </div>

                <div className={styles.modalFooter}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    disabled={isSaving}
                    onClick={() => setFormModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <Button type="submit" isLoading={isSaving}>
                    {editingUnit ? 'Save Changes' : 'Create Unit'}
                  </Button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Unit Members & Details Modal */}
      {membersUnitId &&
        createPortal(
          <div className={styles.modalOverlay} onClick={() => setMembersUnitId(null)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div>
                  <h2 className={styles.modalTitle}>
                    {activeUnitDetail
                      ? `${activeUnitDetail.name} (${activeUnitDetail.code})`
                      : 'Unit Members'}
                  </h2>
                  <p className={styles.modalSub}>
                    {activeUnitDetail?.parent_name
                      ? `Reports under ${activeUnitDetail.parent_name}`
                      : 'Top-level unit'}
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setMembersUnitId(null)}
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className={styles.modalBody}>
                {isDetailLoading ? (
                  <div className={styles.stateBox}>
                    <FiRefreshCw size={20} className={styles.spin} />
                    <span>Loading members...</span>
                  </div>
                ) : activeUnitDetail?.members?.length ? (
                  <div className={styles.membersList}>
                    {activeUnitDetail.members.map((m) => (
                      <div key={m.id} className={styles.memberItem}>
                        <div>
                          <div className={styles.memberName}>
                            {m.full_name} ({m.staff_id})
                          </div>
                          <div className={styles.memberSub}>
                            {m.rank || 'No rank'}
                            {m.reports_to_name ? ` • Reports to ${m.reports_to_name}` : ''}
                          </div>
                        </div>
                        <div className={styles.memberBadges}>
                          {m.is_unit_lead && <span className={styles.leadBadge}>Unit Lead</span>}
                          {m.is_primary && <span className={styles.primaryBadge}>Primary</span>}
                          <button
                            type="button"
                            className={styles.editLinkBtn}
                            onClick={() => {
                              setMembersUnitId(null);
                              navigate(`/admin/staff/${m.staff_id}/edit`);
                            }}
                          >
                            Edit Staff
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.stateBox}>
                    <FiUsers size={24} />
                    <span>No active staff assigned to this unit yet.</span>
                  </div>
                )}
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setMembersUnitId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {deleteTarget &&
        createPortal(
          <div className={styles.modalOverlay} onClick={() => !isDeleting && setDeleteTarget(null)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <div>
                  <h2 className={styles.modalTitle}>Delete Organization Unit</h2>
                  <p className={styles.modalSub}>
                    Delete <strong>{deleteTarget.name}</strong> ({deleteTarget.code})? Units with
                    child units or staff assignments must be reassigned first.
                  </p>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => !isDeleting && setDeleteTarget(null)}
                >
                  <FiX size={18} />
                </button>
              </div>
              <div className={styles.modalFooter}>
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
                    deleteUnit({
                      url: `/api/org-units/${deleteTarget.id}`,
                      method: 'DELETE',
                    })
                  }
                >
                  {isDeleting ? 'Deleting...' : 'Delete Unit'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default OrgStructure;
