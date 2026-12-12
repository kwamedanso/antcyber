import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa';
import { LuArrowRight } from 'react-icons/lu';
import { NavLink, Link, useLocation } from 'react-router-dom';
import styles from '../components/styles/Header.module.css';
import logo from '../assets/logo.png';

const EASE = [0.16, 1, 0.3, 1];

/* ---------- Navigation data (single source for desktop + mobile) ---------- */
const serviceLinks = [
  {
    to: '/services',
    label: 'All services',
    desc: 'Everything we offer, in one place',
  },
  {
    to: '/services/web-engineering',
    label: 'Web development',
    desc: 'Fast, responsive websites and web apps',
  },
{
    to: '/services/erp-infrastructure',
    label: 'ERP Infrastructure',
    desc: 'Scalable, secure ERP solutions tailored to your business needs.',
},
//   {
//     to: '/services/tech-strategy',
//     label: 'Tech Strategy',
//     desc: 'Expert consulting on digital governance, technology maturity, and executive leadership to ensure your digital roadmap is sound.',
//   },
//   {
//     to: '/services/agritech',
//     label: 'Agritech',
//     desc: 'Transforming agriculture with cutting-edge technology — from precision farming to smart supply chains.',
//   },
  // { to: '/services', label: 'IT & Automation Helpdesk', desc: '' },
  // { to: '/services', label: 'Automation & Efficiency', desc: '' },
  {
    to: '/services/cloud-cybersecurity',
    label: 'Cloud & cybersecurity',
    desc: 'Secure, scalable infrastructure',
  },
];

const mainLinks = [
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

/* ---------- Motion presets ---------- */
const dropdownVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.25, ease: EASE },
  },
  exit: { opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.15 } },
};

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const sheetVariants = {
  hidden: { opacity: 0, y: -16, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: EASE, staggerChildren: 0.05, delayChildren: 0.08 },
  },
  exit: { opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

const hamburgerTop = { open: { rotate: 45, y: 8 }, closed: { rotate: 0, y: 0 } };
const hamburgerMid = { open: { opacity: 0, scaleX: 0 }, closed: { opacity: 1, scaleX: 1 } };
const hamburgerBottom = { open: { rotate: -45, y: -8 }, closed: { rotate: 0, y: 0 } };

// Sliding pill that follows the active link (shared layout animation)
const NavIndicator = () => (
  <motion.span
    layoutId="nav-indicator"
    className={styles.navIndicator}
    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
  />
);

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();

  const isServiceActive = location.pathname.startsWith('/services');

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  // Close menus when the route changes
  useEffect(() => {
    closeAllMenus();
  }, [location.pathname]);

  // Scroll state (setState bails out when the value is unchanged, so no throttle needed)
  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close on outside click + Escape
  useEffect(() => {
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeAllMenus();
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.classList.toggle(styles.scrollLock, isMobileMenuOpen);
    return () => document.body.classList.remove(styles.scrollLock);
  }, [isMobileMenuOpen]);

  const toggleDropdown = (name) =>
    setActiveDropdown((current) => (current === name ? null : name));

  return (
    <MotionConfig reducedMotion="user">
      <header
        ref={headerRef}
        className={`${styles.header} ${hasScrolled ? styles.scrolled : ''}`}
        id="header"
      >
        <div className={styles.header__container}>
          <Link
            to="/"
            className={styles.header__logo}
            aria-label="Ant Cyber Engineering Home"
          >
            <img src={logo} alt="Ant Cyber Engineering logo" />
          </Link>

          <nav className={styles.header__nav} aria-label="Main Navigation">
            <ul className={styles.header__navList}>
              <li className={styles.header__navItem}>
                <button
                  type="button"
                  className={`${styles.header__navLink} ${
                    isServiceActive ? styles.activeLink : ''
                  } ${activeDropdown === 'services' ? styles.isOpen : ''}`}
                  aria-expanded={activeDropdown === 'services'}
                  aria-haspopup="true"
                  aria-controls="services-menu"
                  onClick={() => toggleDropdown('services')}
                >
                  {isServiceActive && <NavIndicator />}
                  <span>Services</span>
                  <motion.span
                    className={styles.chevron}
                    animate={{ rotate: activeDropdown === 'services' ? 180 : 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    <FaChevronDown className={styles.header__dropdownIcon} />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {activeDropdown === 'services' && (
                    <motion.ul
                      id="services-menu"
                      className={styles.header__dropdown}
                      variants={dropdownVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      {serviceLinks.map((item) => (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end
                            className={({ isActive }) =>
                              `${styles.header__dropdownLink} ${
                                isActive ? styles.activeDropdownLink : ''
                              }`
                            }
                            onClick={closeAllMenus}
                          >
                            <span className={styles.dropdownText}>
                              <span className={styles.dropdownLabel}>{item.label}</span>
                              <span className={styles.dropdownDesc}>{item.desc}</span>
                            </span>
                            <LuArrowRight size={16} className={styles.dropdownArrow} />
                          </NavLink>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>

              {mainLinks.map((link) => (
                <li key={link.to} className={styles.header__navItem}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `${styles.header__navLink} ${isActive ? styles.activeLink : ''}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <NavIndicator />}
                        <span>{link.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.header_buttons}>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `${styles.btn} ${styles.signIn} ${isActive ? styles.activeButton : ''}`
              }
            >
              Sign in
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `${styles.btn} ${styles.contact} ${isActive ? styles.activeButton : ''}`
              }
            >
              <span>Contact us</span>
              <LuArrowRight size={16} className={styles.btnArrow} />
            </NavLink>
          </div>

          <motion.button
            type="button"
            className={styles.header__hamburger}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobileMenu"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            whileTap={{ scale: 0.92 }}
          >
            <motion.span
              className={styles.header__hamburgerLine}
              variants={hamburgerTop}
              animate={isMobileMenuOpen ? 'open' : 'closed'}
            />
            <motion.span
              className={styles.header__hamburgerLine}
              variants={hamburgerMid}
              animate={isMobileMenuOpen ? 'open' : 'closed'}
            />
            <motion.span
              className={styles.header__hamburgerLine}
              variants={hamburgerBottom}
              animate={isMobileMenuOpen ? 'open' : 'closed'}
            />
          </motion.button>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className={styles.mobileMenu}
            id="mobileMenu"
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={closeAllMenus}
          >
            <motion.nav
              className={styles.mobileMenu__nav}
              aria-label="Mobile Navigation"
              variants={sheetVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <ul className={styles.mobileMenu__list}>
                <motion.li className={styles.mobileMenu__group} variants={itemVariants}>
                  Services
                </motion.li>
                {serviceLinks.map((item) => (
                  <motion.li
                    key={item.to}
                    className={styles.mobileMenu__item}
                    variants={itemVariants}
                  >
                    <NavLink
                      to={item.to}
                      end
                      className={({ isActive }) =>
                        `${styles.mobileMenu__link} ${styles.mobileMenu__sublink} ${
                          isActive ? styles.activeMobileLink : ''
                        }`
                      }
                      onClick={closeAllMenus}
                    >
                      {item.label}
                    </NavLink>
                  </motion.li>
                ))}

                <motion.li className={styles.mobileMenu__divider} variants={itemVariants} />

                {mainLinks.map((link) => (
                  <motion.li
                    key={link.to}
                    className={styles.mobileMenu__item}
                    variants={itemVariants}
                  >
                    <NavLink
                      to={link.to}
                      className={({ isActive }) =>
                        `${styles.mobileMenu__link} ${
                          isActive ? styles.activeMobileLink : ''
                        }`
                      }
                      onClick={closeAllMenus}
                    >
                      {link.label}
                    </NavLink>
                  </motion.li>
                ))}

                <motion.li
                  className={`${styles.mobileMenu__item} ${styles.mobileMenu__actions}`}
                  variants={itemVariants}
                >
                  <NavLink
                    to="/login"
                    className={`${styles.btn} ${styles.signIn} ${styles.mobileMenu__cta}`}
                    onClick={closeAllMenus}
                  >
                    Sign in
                  </NavLink>
                  <NavLink
                    to="/contact"
                    className={`${styles.btn} ${styles.contact} ${styles.mobileMenu__cta}`}
                    onClick={closeAllMenus}
                  >
                    <span>Contact us</span>
                    <LuArrowRight size={16} className={styles.btnArrow} />
                  </NavLink>
                </motion.li>
              </ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default Header;