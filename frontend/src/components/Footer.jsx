import React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { FaLinkedin, FaTwitter, FaFacebook, FaInstagram } from 'react-icons/fa';
import { LuMail, LuPhone, LuArrowUp } from 'react-icons/lu';
import styles from '../components/styles/Footer.module.css';
import logo from '../assets/logo.png';

const EASE = [0.16, 1, 0.3, 1];

const socials = [
  { label: 'LinkedIn', href: 'https://linkedin.com/company/antcyberengineering', icon: FaLinkedin },
  { label: 'Twitter', href: 'https://twitter.com/antcyberengineering', icon: FaTwitter },
  { label: 'Facebook', href: 'https://facebook.com/antcyberengineering', icon: FaFacebook },
  { label: 'Instagram', href: 'https://instagram.com/antcyberengineering', icon: FaInstagram },
];

// Service routes match the ones used in the Header
const serviceLinks = [
  { to: '/services', label: 'All services' },
  // { to: '/services/helpdesk', label: 'IT & Automation Helpdesk' },
  // { to: '/services/automation', label: 'Automation & Efficiency' },
  { to: '/services/cloud-cybersecurity', label: 'Cloud & cybersecurity' },
  { to: '/services/web-engineering', label: 'Web development' },
];

const companyLinks = [
  { to: '/about', label: 'About us' },
  { to: '/projects', label: 'Projects' },
  // { to: '/pricing', label: 'Pricing' },
  // { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

const legalLinks = [
  { to: '/legal/privacy', label: 'Privacy policy' },
  { to: '/legal/terms', label: 'Terms of service' },
];

const phones = [
  { region: 'GH', display: '+233 241 859 942', href: 'tel:+233241859942' },
  { region: 'UK', display: '+44 7793 169 550', href: 'tel:+447793169550' },
  { region: 'US', display: '+001 267 241 2075', href: 'tel:+12672412075' },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const scrollToTop = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
};

const Footer = () => (
  <MotionConfig reducedMotion="user">
    <footer className={styles.footer}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.gridPattern} aria-hidden="true" />

      <div className={styles.footerMain}>
        <div className={styles.container}>
          <motion.div
            className={styles.footerGrid}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={container}
          >
            {/* Brand */}
            <motion.div
              className={`${styles.footerColumn} ${styles.footerColumnBrand}`}
              variants={item}
            >
              <Link
                to="/"
                className={styles.footerLogo}
                aria-label="Ant Cyber Engineering Home"
              >
                <img src={logo} alt="Ant Cyber Engineering logo" />
              </Link>
              <p className={styles.footerTagline}>Automate. Secure. Simplify.</p>
              <p className={styles.footerDescription}>
                Operational IT, intelligent automation, and resilient cloud security for
                modern teams.
              </p>
              <div className={styles.footerSocial}>
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    className={styles.footerSocialLink}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </motion.div>

            {/* Services */}
            <motion.nav
              className={styles.footerColumn}
              aria-label="Services"
              variants={item}
            >
              <h4 className={styles.footerHeading}>Services</h4>
              <ul className={styles.footerLinks}>
                {serviceLinks.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={styles.footerLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.nav>

            {/* Company + Legal */}
            <motion.div className={styles.footerColumn} variants={item}>
              <nav aria-label="Company">
                <h4 className={styles.footerHeading}>Company</h4>
                <ul className={styles.footerLinks}>
                  {companyLinks.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className={styles.footerLink}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-label="Legal">
                <h4 className={`${styles.footerHeading} ${styles.footerHeadingMt}`}>Legal</h4>
                <ul className={styles.footerLinks}>
                  {legalLinks.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className={styles.footerLink}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>

            {/* Contact */}
            <motion.div className={styles.footerColumn} variants={item}>
              <h4 className={styles.footerHeading}>Contact</h4>
              <ul className={styles.footerContact}>
                <li>
                  <a href="mailto:info@antcyberengineering.com" className={styles.contactRow}>
                    <span className={styles.contactIcon}>
                      <LuMail size={16} />
                    </span>
                    <span className={styles.footerLink}>info@antcyberengineering.com</span>
                  </a>
                </li>
                {phones.map((phone) => (
                  <li key={phone.region}>
                    <a href={phone.href} className={styles.contactRow}>
                      <span className={styles.contactIcon}>
                        <LuPhone size={16} />
                      </span>
                      <span className={styles.footerLink}>
                        <span className={styles.region}>{phone.region}</span>
                        {phone.display}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <div className={`${styles.container} ${styles.bottomInner}`}>
          <p className={styles.footerCopyright}>
            &copy; {new Date().getFullYear()} Ant Cyber Engineering Ltd. All rights reserved.
          </p>
          <button type="button" className={styles.backToTop} onClick={scrollToTop}>
            <span>Back to top</span>
            <LuArrowUp size={16} className={styles.backToTopIcon} />
          </button>
        </div>
      </div>
    </footer>
  </MotionConfig>
);

export default Footer;