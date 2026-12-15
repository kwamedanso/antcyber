import React, { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { toast, Toaster } from 'sonner';
import {
  FiUser,
  FiPhone,
  FiCreditCard,
  FiMapPin,
  FiLock,
  FiMail,
  FiPlus,
  FiTrash2,
  FiCheckCircle,
  FiCalendar,
  FiBriefcase,
  FiAlertCircle,
} from 'react-icons/fi';
import TextInput from '../../components/ui/TextInput';
import SelectInput from '../../components/ui/SelectInput';
import DatePickerInput from '../../components/ui/DatePickerInput';
import PasswordInput from '../../components/ui/PasswordInput';
import Button from '../../components/ui/Button';
import useAuth from '../../hooks/useAuth';
import { usePrivateQuery } from '../../hooks/usePrivateQuery';
import { usePrivateMutation } from '../../hooks/usePrivateMutation';
import styles from './styles/Profile.module.css';

const CONTACT_TYPES = [
  { value: 'phone', label: 'Phone' },
  { value: 'email', label: 'Secondary Email' },
  { value: 'postal_address', label: 'Postal Address' },
  { value: 'digital', label: 'Digital (e.g. LinkedIn)' },
];

const ID_TYPES = [
  { value: 'ghana_card', label: 'Ghana Card' },
  { value: 'ssnit', label: 'SSNIT' },
  { value: 'passport', label: 'Passport' },
  { value: 'voters_id', label: "Voter's ID" },
  { value: 'drivers_license', label: "Driver's License" },
  { value: 'tax_id', label: 'Tax ID' },
  { value: 'other', label: 'Other' },
];

const ADDRESS_TYPES = [
  { value: 'residential', label: 'Residential' },
  { value: 'postal', label: 'Postal' },
  { value: 'work', label: 'Work' },
];

const personalSchema = z.object({
  first_name: z.string().trim().min(1, 'First name is required'),
  middle_name: z.string().optional(),
  last_name: z.string().trim().min(1, 'Last name is required'),
  title: z.string().optional(),
  rank: z.string().optional(),
  gender: z.enum(['', 'male', 'female']).optional(),
  date_of_birth: z.string().optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

const formatDateInput = (value) => {
  if (!value) return '';
  return String(value).split('T')[0];
};

const getInitials = (user) => {
  const f = user?.first_name?.[0] || '';
  const l = user?.last_name?.[0] || '';
  if (f || l) return `${f}${l}`.toUpperCase();
  return (user?.email?.[0] || 'U').toUpperCase();
};

const buildFormFromProfile = (profile) => {
  if (!profile) {
    return {
      first_name: '',
      middle_name: '',
      last_name: '',
      title: '',
      rank: '',
      gender: '',
      date_of_birth: '',
      contacts: [],
      identifications: [],
      addresses: [],
    };
  }

  const editableContacts = (profile.contacts || [])
    .filter((c) => !(c.contact_type === 'email' && c.is_primary))
    .map((c) => ({
      contact_type: c.contact_type || 'phone',
      value: c.value || '',
      is_verified: Boolean(c.is_verified),
    }));

  const normalizedIds = (profile.identifications || []).map((idn) => ({
    id_type: idn.id_type || 'ghana_card',
    id_number: idn.id_number || '',
    issue_date: formatDateInput(idn.issue_date),
    expiry_date: formatDateInput(idn.expiry_date),
    notes: idn.notes || '',
    is_verified: Boolean(idn.is_verified),
  }));

  const normalizedAddresses = (profile.addresses || []).map((addr) => ({
    address_type: addr.address_type || 'residential',
    address: addr.address || '',
    city: addr.city || '',
    region: addr.region || '',
    country: addr.country || 'Ghana',
    postal_code: addr.postal_code || '',
    notes: addr.notes || '',
  }));

  return {
    first_name: profile.first_name || '',
    middle_name: profile.middle_name || '',
    last_name: profile.last_name || '',
    title: profile.title || '',
    rank: profile.rank || '',
    gender: profile.gender || '',
    date_of_birth: formatDateInput(profile.date_of_birth),
    contacts: editableContacts,
    identifications: normalizedIds,
    addresses: normalizedAddresses,
  };
};

const Profile = () => {
  const { auth, setAuth } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [draft, setDraft] = useState(null);
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    document.title = 'My Profile | Ant Cyber Portal';
  }, []);

  const {
    data: profileResponse,
    isLoading,
    isError,
    error: profileError,
    refetch,
  } = usePrivateQuery(['own-profile'], '/api/staff/me', {}, { retry: false });

  const profile = profileResponse?.data || profileResponse;
  const isStaffMissing =
    isError && profileError?.response?.status === 404;

  const baseFormData = useMemo(() => buildFormFromProfile(profile), [profile]);
  const formData = draft ?? baseFormData;
  const effectiveTab = isStaffMissing ? 'password' : activeTab;

  const updateForm = (updater) => {
    setDraft((prev) => updater(prev ?? baseFormData));
  };

  const { mutate: updateProfile, isPending: isSavingProfile } =
    usePrivateMutation({
      targetQueryKey: ['own-profile'],
      onSuccess: (updated) => {
        toast.success('Profile updated successfully.');
        setDraft(null);
        refetch();
        if (updated) {
          setAuth((prev) => ({
            ...prev,
            user: {
              ...prev?.user,
              first_name: updated.first_name ?? prev?.user?.first_name,
              middle_name: updated.middle_name ?? prev?.user?.middle_name,
              last_name: updated.last_name ?? prev?.user?.last_name,
              full_name: updated.full_name ?? prev?.user?.full_name,
            },
          }));
        }
      },
      onError: (err) => {
        toast.error(
          err?.response?.data?.message || 'Failed to update profile.'
        );
      },
    });

  const { mutate: submitPasswordChange, isPending: isChangingPassword } =
    usePrivateMutation({
      onSuccess: () => {
        toast.success('Password changed successfully.');
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setPasswordErrors({});
      },
      onError: (err) => {
        toast.error(
          err?.response?.data?.message || 'Failed to change password.'
        );
      },
    });

  const addItem = (field, template) => {
    updateForm((prev) => ({
      ...prev,
      [field]: [...prev[field], template],
    }));
  };

  const updateItem = (field, index, key, value) => {
    updateForm((prev) => {
      const updated = [...prev[field]];
      updated[index] = { ...updated[index], [key]: value };
      return { ...prev, [field]: updated };
    });
  };

  const removeItem = (field, index) => {
    updateForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const parsed = personalSchema.safeParse(formData);
    if (!parsed.success) {
      const formatted = {};
      parsed.error.issues.forEach((issue) => {
        formatted[issue.path[0]] = issue.message;
      });
      setErrors(formatted);
      setActiveTab('personal');
      toast.error('Please fix the highlighted personal details.');
      return;
    }

    for (let i = 0; i < formData.contacts.length; i++) {
      if (!formData.contacts[i].value?.trim()) {
        setActiveTab('contact');
        toast.error(`Contact #${i + 1} requires a value.`);
        return;
      }
    }

    const seenIdTypes = new Set();
    for (let i = 0; i < formData.identifications.length; i++) {
      const idn = formData.identifications[i];
      if (!idn.id_number?.trim()) {
        setActiveTab('identifications');
        toast.error(`Identification #${i + 1} requires an ID number.`);
        return;
      }
      if (seenIdTypes.has(idn.id_type)) {
        setActiveTab('identifications');
        toast.error('Each identification type can only appear once.');
        return;
      }
      seenIdTypes.add(idn.id_type);
    }

    const seenAddrTypes = new Set();
    for (let i = 0; i < formData.addresses.length; i++) {
      const addr = formData.addresses[i];
      if (
        !addr.address?.trim() ||
        !addr.city?.trim() ||
        !addr.region?.trim() ||
        !addr.country?.trim() ||
        !addr.postal_code?.trim()
      ) {
        setActiveTab('addresses');
        toast.error(
          `Address #${i + 1} requires street address, city, region, country, and postal code.`
        );
        return;
      }
      if (addr.postal_code.trim().length > 10) {
        setActiveTab('addresses');
        toast.error(`Address #${i + 1} postal code must be 10 characters or fewer.`);
        return;
      }
      if (seenAddrTypes.has(addr.address_type)) {
        setActiveTab('addresses');
        toast.error('Each address type can only appear once.');
        return;
      }
      seenAddrTypes.add(addr.address_type);
    }

    setErrors({});

    // Never include staff_id or email in profile update payload
    updateProfile({
      url: '/api/staff/me',
      method: 'PATCH',
      data: {
        first_name: formData.first_name.trim(),
        middle_name: formData.middle_name?.trim() || '',
        last_name: formData.last_name.trim(),
        title: formData.title?.trim() || '',
        rank: formData.rank?.trim() || '',
        gender: formData.gender || null,
        date_of_birth: formData.date_of_birth || null,
        contacts: formData.contacts.map((c) => ({
          contact_type: c.contact_type,
          value: c.value.trim(),
        })),
        identifications: formData.identifications.map((idn) => ({
          id_type: idn.id_type,
          id_number: idn.id_number.trim(),
          issue_date: idn.issue_date || null,
          expiry_date: idn.expiry_date || null,
          notes: idn.notes?.trim() || null,
        })),
        addresses: formData.addresses.map((addr) => ({
          address_type: addr.address_type,
          address: addr.address.trim(),
          city: addr.city.trim(),
          region: addr.region.trim(),
          country: addr.country.trim(),
          postal_code: addr.postal_code.trim(),
          notes: addr.notes?.trim() || null,
        })),
      },
    });
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const parsed = passwordSchema.safeParse(passwordForm);
    if (!parsed.success) {
      const formatted = {};
      parsed.error.issues.forEach((issue) => {
        formatted[issue.path[0]] = issue.message;
      });
      setPasswordErrors(formatted);
      return;
    }

    setPasswordErrors({});
    submitPasswordChange({
      url: '/api/auth/change-password',
      method: 'POST',
      data: {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
    });
  };

  if (isLoading) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.stateCard}>
            <div className={styles.spinner} />
            <p className={styles.subtitle}>Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError && !isStaffMissing) {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.pageContainer}>
          <div className={styles.stateCard}>
            <FiAlertCircle size={28} color="#e11d48" />
            <h2 className={styles.title}>Unable to load profile</h2>
            <p className={styles.subtitle}>
              {profileError?.response?.data?.message ||
                'An unexpected error occurred while loading your profile.'}
            </p>
            <Button type="button" onClick={() => refetch()}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const displayName =
    profile?.full_name ||
    [auth?.user?.first_name, auth?.user?.last_name].filter(Boolean).join(' ') ||
    auth?.user?.email ||
    'User Profile';
  const displayEmail = profile?.email || auth?.user?.email || '—';
  const displayStaffId = profile?.staff_id || auth?.user?.staff_id || 'N/A';

  const tabs = isStaffMissing
    ? [{ id: 'password', label: 'Password', icon: FiLock }]
    : [
        { id: 'personal', label: 'Personal Details', icon: FiUser },
        { id: 'contact', label: 'Contact Details', icon: FiPhone },
        { id: 'identifications', label: 'Identifications', icon: FiCreditCard },
        { id: 'addresses', label: 'Addresses', icon: FiMapPin },
        { id: 'password', label: 'Change Password', icon: FiLock },
      ];

  return (
    <div className={styles.pageWrapper}>
      <Toaster position="top-right" richColors />
      <div className={styles.pageContainer}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div className={styles.headerMain}>
              <div className={styles.headerAvatar}>
                {getInitials(profile || auth?.user)}
              </div>
              <div>
                <h1 className={styles.title}>{displayName}</h1>
                <p className={styles.subtitle}>
                  Manage your personal information, contact records, identifications, addresses, and password.
                </p>
              </div>
            </div>
            <div className={styles.headerBadges}>
              <span className={styles.badge}>ID: {displayStaffId}</span>
              {profile?.employment_status && (
                <span className={`${styles.badge} ${styles.badgeActive}`}>
                  {profile.employment_status.replace('_', ' ')}
                </span>
              )}
            </div>
          </div>

          <div className={styles.tabsContainer}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`${styles.tab} ${
                    effectiveTab === tab.id ? styles.tabActive : ''
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {effectiveTab !== 'password' ? (
            <form onSubmit={handleSaveProfile}>
              {effectiveTab === 'personal' && (
                <div className={styles.tabContent}>
                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Account & Employment Identity</h3>
                    <p className={styles.sectionHint}>
                      Staff ID and login email are managed by administrators and cannot be edited here.
                    </p>
                  </div>

                  <div className={styles.readOnlyBanner}>
                    <div className={styles.readOnlyCard}>
                      <span className={styles.readOnlyLabel}>
                        <FiLock size={12} /> Staff ID (Read-only)
                      </span>
                      <div className={styles.readOnlyValue}>
                        <span>{displayStaffId}</span>
                      </div>
                    </div>
                    <div className={styles.readOnlyCard}>
                      <span className={styles.readOnlyLabel}>
                        <FiMail size={12} /> Login Email (Read-only)
                      </span>
                      <div className={styles.readOnlyValue}>
                        <span>{displayEmail}</span>
                      </div>
                    </div>
                    <div className={styles.readOnlyCard}>
                      <span className={styles.readOnlyLabel}>
                        <FiCalendar size={12} /> Employment Date
                      </span>
                      <div className={styles.readOnlyValue}>
                        <span>
                          {formatDateInput(profile?.employment_date) || '—'}
                        </span>
                      </div>
                    </div>
                    <div className={styles.readOnlyCard}>
                      <span className={styles.readOnlyLabel}>
                        <FiBriefcase size={12} /> Employment Status
                      </span>
                      <div className={styles.readOnlyValue}>
                        <span>
                          {profile?.employment_status?.replace('_', ' ') || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.sectionHeader}>
                    <h3 className={styles.sectionTitle}>Personal Details</h3>
                  </div>

                  <div className={styles.row}>
                    <TextInput
                      label="First Name *"
                      value={formData.first_name}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, first_name: e.target.value }))
                      }
                      error={errors.first_name}
                    />
                    <TextInput
                      label="Middle Name"
                      value={formData.middle_name}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, middle_name: e.target.value }))
                      }
                    />
                    <TextInput
                      label="Last Name *"
                      value={formData.last_name}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, last_name: e.target.value }))
                      }
                      error={errors.last_name}
                    />
                  </div>

                  <div className={styles.row}>
                    <TextInput
                      label="Title"
                      placeholder="e.g. Mr., Ms., Dr."
                      value={formData.title}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                    <TextInput
                      label="Rank / Position"
                      value={formData.rank}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, rank: e.target.value }))
                      }
                    />
                    <SelectInput
                      label="Gender"
                      options={[
                        { value: 'male', label: 'Male' },
                        { value: 'female', label: 'Female' },
                      ]}
                      value={formData.gender}
                      onChange={(e) =>
                        updateForm((p) => ({ ...p, gender: e.target.value }))
                      }
                    />
                    <DatePickerInput
                      label="Date of Birth"
                      value={formData.date_of_birth}
                      onChange={(v) =>
                        updateForm((p) => ({ ...p, date_of_birth: v }))
                      }
                    />
                  </div>
                </div>
              )}

              {effectiveTab === 'contact' && (
                <div className={styles.tabContent}>
                  <div className={styles.sectionHeader}>
                    <div>
                      <h3 className={styles.sectionTitle}>Contact Details</h3>
                      <p className={styles.sectionHint}>
                        Primary login email is locked. Add or update phone numbers, secondary emails, or digital contacts.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() =>
                        addItem('contacts', { contact_type: 'phone', value: '' })
                      }
                    >
                      <FiPlus size={14} /> Add Contact
                    </button>
                  </div>

                  <div className={styles.readOnlyCard}>
                    <span className={styles.readOnlyLabel}>
                      <FiLock size={12} /> Primary Login Email (Cannot be modified)
                    </span>
                    <div className={styles.readOnlyValue}>
                      <FiMail size={16} color="#6b7280" />
                      <span>{displayEmail}</span>
                    </div>
                  </div>

                  {formData.contacts.length === 0 ? (
                    <div className={styles.emptyState}>
                      No additional contact records yet. Click &quot;Add Contact&quot; to add one.
                    </div>
                  ) : (
                    formData.contacts.map((contact, idx) => (
                      <div key={idx} className={styles.itemCard}>
                        <div className={styles.itemCardHeader}>
                          <span className={styles.itemIndex}>
                            Contact #{idx + 1}
                            {contact.is_verified && (
                              <span className={styles.verifiedPill}>
                                <FiCheckCircle size={11} /> Verified
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() => removeItem('contacts', idx)}
                          >
                            <FiTrash2 size={13} /> Remove
                          </button>
                        </div>
                        <div className={styles.inlineRow}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Type</label>
                            <select
                              className={styles.inlineSelect}
                              value={contact.contact_type}
                              onChange={(e) =>
                                updateItem('contacts', idx, 'contact_type', e.target.value)
                              }
                            >
                              {CONTACT_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Value *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Phone number, email, or handle"
                              value={contact.value}
                              onChange={(e) =>
                                updateItem('contacts', idx, 'value', e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {effectiveTab === 'identifications' && (
                <div className={styles.tabContent}>
                  <div className={styles.sectionHeader}>
                    <div>
                      <h3 className={styles.sectionTitle}>Identification Details</h3>
                      <p className={styles.sectionHint}>
                        Only one record per identification type is allowed. Updating an ID number resets its verification badge.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() =>
                        addItem('identifications', {
                          id_type: 'ghana_card',
                          id_number: '',
                          issue_date: '',
                          expiry_date: '',
                          notes: '',
                        })
                      }
                    >
                      <FiPlus size={14} /> Add Identification
                    </button>
                  </div>

                  {formData.identifications.length === 0 ? (
                    <div className={styles.emptyState}>
                      No identification documents added yet. Click &quot;Add Identification&quot; to add one.
                    </div>
                  ) : (
                    formData.identifications.map((idn, idx) => (
                      <div key={idx} className={styles.itemCard}>
                        <div className={styles.itemCardHeader}>
                          <span className={styles.itemIndex}>
                            Identification #{idx + 1}
                            {idn.is_verified && (
                              <span className={styles.verifiedPill}>
                                <FiCheckCircle size={11} /> Verified
                              </span>
                            )}
                          </span>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() => removeItem('identifications', idx)}
                          >
                            <FiTrash2 size={13} /> Remove
                          </button>
                        </div>

                        <div className={styles.gridTwo}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>ID Type *</label>
                            <select
                              className={styles.inlineSelect}
                              value={idn.id_type}
                              onChange={(e) =>
                                updateItem('identifications', idx, 'id_type', e.target.value)
                              }
                            >
                              {ID_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>ID Number *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Enter identification number"
                              value={idn.id_number}
                              onChange={(e) =>
                                updateItem('identifications', idx, 'id_number', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className={styles.gridThree}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Issue Date</label>
                            <input
                              type="date"
                              className={styles.inlineInput}
                              value={idn.issue_date || ''}
                              onChange={(e) =>
                                updateItem('identifications', idx, 'issue_date', e.target.value)
                              }
                            />
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Expiry Date</label>
                            <input
                              type="date"
                              className={styles.inlineInput}
                              value={idn.expiry_date || ''}
                              onChange={(e) =>
                                updateItem('identifications', idx, 'expiry_date', e.target.value)
                              }
                            />
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Notes</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Optional notes"
                              value={idn.notes || ''}
                              onChange={(e) =>
                                updateItem('identifications', idx, 'notes', e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {effectiveTab === 'addresses' && (
                <div className={styles.tabContent}>
                  <div className={styles.sectionHeader}>
                    <div>
                      <h3 className={styles.sectionTitle}>Address Details</h3>
                      <p className={styles.sectionHint}>
                        Only one record per address type is allowed. Street address, city, region, country, and postal code are required.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() =>
                        addItem('addresses', {
                          address_type: 'residential',
                          address: '',
                          city: '',
                          region: '',
                          country: 'Ghana',
                          postal_code: '',
                          notes: '',
                        })
                      }
                    >
                      <FiPlus size={14} /> Add Address
                    </button>
                  </div>

                  {formData.addresses.length === 0 ? (
                    <div className={styles.emptyState}>
                      No addresses added yet. Click &quot;Add Address&quot; to add one.
                    </div>
                  ) : (
                    formData.addresses.map((addr, idx) => (
                      <div key={idx} className={styles.itemCard}>
                        <div className={styles.itemCardHeader}>
                          <span className={styles.itemIndex}>Address #{idx + 1}</span>
                          <button
                            type="button"
                            className={styles.removeBtn}
                            onClick={() => removeItem('addresses', idx)}
                          >
                            <FiTrash2 size={13} /> Remove
                          </button>
                        </div>

                        <div className={styles.gridTwo}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Address Type *</label>
                            <select
                              className={styles.inlineSelect}
                              value={addr.address_type}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'address_type', e.target.value)
                              }
                            >
                              {ADDRESS_TYPES.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Street / Digital Address *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="e.g. 14 Independence Ave / GA-123-4567"
                              value={addr.address}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'address', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className={styles.gridThree}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>City *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="City"
                              value={addr.city}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'city', e.target.value)
                              }
                            />
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Region *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Region / State"
                              value={addr.region}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'region', e.target.value)
                              }
                            />
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Country *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Country"
                              value={addr.country}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'country', e.target.value)
                              }
                            />
                          </div>
                        </div>

                        <div className={styles.gridTwo}>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Postal Code *</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Max 10 characters"
                              maxLength={10}
                              value={addr.postal_code}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'postal_code', e.target.value)
                              }
                            />
                          </div>
                          <div className={styles.fieldCol}>
                            <label className={styles.fieldLabel}>Notes</label>
                            <input
                              className={styles.inlineInput}
                              placeholder="Optional landmark or notes"
                              value={addr.notes || ''}
                              onChange={(e) =>
                                updateItem('addresses', idx, 'notes', e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              <div className={styles.actions}>
                <Button type="submit" isLoading={isSavingProfile}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit}>
              <div className={styles.tabContent}>
                <div className={styles.sectionHeader}>
                  <div>
                    <h3 className={styles.sectionTitle}>Change Password</h3>
                    <p className={styles.sectionHint}>
                      Choose a strong password of at least 8 characters. Changing your password keeps this session signed in and logs out other devices.
                    </p>
                  </div>
                </div>

                {isStaffMissing && (
                  <div className={styles.noticeBox}>
                    <FiAlertCircle size={18} />
                    <span>
                      Your account ({displayEmail}) does not have an employee staff profile record attached, so only password management is available here.
                    </span>
                  </div>
                )}

                <div className={styles.passwordBox}>
                  <PasswordInput
                    id="currentPassword"
                    label="Current Password *"
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        currentPassword: e.target.value,
                      }))
                    }
                    error={passwordErrors.currentPassword}
                  />
                  <PasswordInput
                    id="newPassword"
                    label="New Password *"
                    autoComplete="new-password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        newPassword: e.target.value,
                      }))
                    }
                    error={passwordErrors.newPassword}
                  />
                  <PasswordInput
                    id="confirmPassword"
                    label="Confirm New Password *"
                    autoComplete="new-password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((p) => ({
                        ...p,
                        confirmPassword: e.target.value,
                      }))
                    }
                    error={passwordErrors.confirmPassword}
                  />
                </div>
              </div>

              <div className={styles.actions}>
                <Button type="submit" isLoading={isChangingPassword}>
                  Update Password
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
