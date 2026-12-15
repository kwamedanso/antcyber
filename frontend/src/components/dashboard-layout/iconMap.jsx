// utils/iconMap.util.js
import {
  FiInbox, FiMail, FiUser, FiUsers, FiUserPlus, FiShield, FiGitBranch,
  FiBriefcase, FiFileText, FiClipboard,
  FiAward, FiCheckSquare, FiAlertCircle, FiCalendar,
  FiGrid, FiLayers, FiDollarSign, FiMapPin,
  FiTool, FiGlobe, FiCreditCard, FiHome, FiSettings,
  FiClock, FiUserCheck, FiBarChart2, FiSun
} from 'react-icons/fi';

import { FaTasks,FaProjectDiagram  } from 'react-icons/fa';
import { HiOutlineDocumentReport } from "react-icons/hi";
import { CgNotes } from "react-icons/cg";
import {
  LuCalendarClock,
  LuClipboardCheck,
  LuCalendarRange,
  LuSlidersHorizontal,
  LuCalendarPlus,
} from "react-icons/lu";



const ICON_MAP = {
  dashboard:  FiInbox,
  mail:       FiMail,
  org:        FiGitBranch,
  user:       FiUser,
  users:      FiUsers,
  user_plus:  FiUserPlus,
  shield:     FiShield,
  briefcase:  FiBriefcase,
  file:       FiFileText,
  clipboard:  FiClipboard,
  award:      FiAward,
  check:      FiCheckSquare,
  alert:      FiAlertCircle,
  calendar:   FiCalendar,
  grid:       FiGrid,
  layers:     FiLayers,
  banknote:   FiCreditCard,
  location:   FiMapPin,
  tool:       FiTool,
  globe:      FiGlobe,
  building:   FiHome,
  settings:   FiSettings,
  tasks:      FaTasks,
  project_diagram: FaProjectDiagram,
  report: CgNotes,
  attendance: FiClock,
  my_attendance: FiUserCheck,
  staff_attendance: LuClipboardCheck,
  leave: LuCalendarClock,
  staff_leave: LuCalendarRange,
  leave_types: LuSlidersHorizontal,
  leave_balances: FiBarChart2,
  my_leave: LuCalendarPlus,
  public_holidays: FiSun
};

/**
 * Accepts either a string key ("users") or a component (FiUsers).
 * Returns a component or null.
 */
export const resolveIcon = (icon) => {
  if (!icon) return null;
  if (typeof icon === 'string') return ICON_MAP[icon] || null;
  return icon;   // already a component
};