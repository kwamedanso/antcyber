import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import { LuArrowLeft, LuBriefcase, LuMail } from 'react-icons/lu';
import { CiHome } from 'react-icons/ci';

import styles from '../public/styles/NotFound.module.css';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

/* ---------- Motion presets (shared with Home & About) ---------- */
const EASE = [0.16, 1, 0.3, 1];

const fadeInUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger = (gap = 0.12, delay = 0.15) => ({
  hidden: {},
  visible: { transition: { staggerChildren: gap, delayChildren: delay } },
});

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
  },
};

const spotlight = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

const NotFound = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = '404 - Page Not Found | Ant Cyber';
  }, []);

  const floatingAnimation = {
    y: [0, -10, 0],
    transition: {
      duration: 4,
      ease: 'easeInOut',
      repeat: Infinity,
      repeatType: 'loop',
    },
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const quickLinks = [
    {
      icon: LuBriefcase,
      title: 'Services',
      description: 'What we do',
      path: '/services',
    },
    {
      icon: LuMail,
      title: 'Support',
      description: 'Get in touch',
      path: '/contact',
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />

      <main className={styles.notFound}>
        {/* Ambient background (shared hero treatment) */}
        <div className={styles.heroBackdropGrid} aria-hidden="true" />
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroGlowAlt} aria-hidden="true" />

        <div className={styles.container}>
          <div className={styles.content}>
            {/* Pill */}
            <motion.div
              className={styles.heroPill}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
            >
              <span className={styles.heroPillDot} />
              <span>Error 404</span>
            </motion.div>

            {/* Ghost 404 with floating overlay title */}
            <motion.div
              className={styles.glitchWrapper}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
            >
              <h1 className={styles.errorCode} aria-hidden="true">
                404
              </h1>
              <motion.div
                className={styles.errorOverlay}
                animate={floatingAnimation}
              >
                <span className={styles.errorTitle}>Lost in the System.</span>
              </motion.div>
            </motion.div>

            <motion.p
              className={styles.errorMessage}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ delay: 0.2 }}
            >
              The page you&apos;re looking for has been moved, deleted, or
              never existed in our digital ecosystem. Let&apos;s get you back
              on track.
            </motion.p>

            {/* Action buttons */}
            <motion.div
              className={styles.actionButtons}
              initial="hidden"
              animate="visible"
              variants={stagger(0.1, 0.3)}
            >
              <motion.div variants={fadeInUp}>
                <Link to="/" className={styles.primaryButton}>
                  <CiHome size={16} />
                  Return Home
                </Link>
              </motion.div>
              <motion.div variants={fadeInUp}>
                <button
                  type="button"
                  onClick={handleGoBack}
                  className={styles.secondaryButton}
                >
                  <LuArrowLeft size={16} />
                  Go Back
                </button>
              </motion.div>
            </motion.div>

            {/* Quick Navigation Bento */}
            <motion.div
              className={styles.bentoGrid}
              initial="hidden"
              animate="visible"
              variants={stagger(0.1, 0.45)}
            >
              {quickLinks.map((link, index) => (
                <motion.div key={index} variants={cardVariants}>
                  <Link
                    to={link.path}
                    className={styles.bentoItem}
                    onMouseMove={spotlight}
                  >
                    <span className={styles.bentoIconWrap}>
                      <link.icon size={20} />
                    </span>
                    <h3 className={styles.bentoTitle}>{link.title}</h3>
                    <p className={styles.bentoDescription}>
                      {link.description}
                    </p>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </MotionConfig>
  );
};

export default NotFound;