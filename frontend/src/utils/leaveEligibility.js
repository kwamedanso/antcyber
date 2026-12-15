export const isGenderEligible = (leaveType, gender) => {
  const restriction = leaveType?.gender_restriction?.trim().toLowerCase();
  if (!restriction) return true;
  const staffGender = typeof gender === 'string' ? gender.trim().toLowerCase() : '';
  return staffGender === restriction;
};
