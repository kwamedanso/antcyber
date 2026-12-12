import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  LuArrowLeft,
  LuShieldAlert,
  LuCloud,
  LuFileCheck,
  LuCheck,
  LuArrowRight,
} from 'react-icons/lu';
import styles from './styles/CloudCybersecurity.module.css';
import Footer from '../../components/Footer';
import Header from '../../components/Header';

/* ---------- Motion presets (shared with Home & About) ---------- */
const EASE = [0.16, 1, 0.3, 1];
const VIEWPORT = { once: true, amount: 0.2 };

const fadeInUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger = (gap = 0.1, delay = 0.1) => ({
  hidden: {},
  visible: { transition: { staggerChildren: gap, delayChildren: delay } },
});

const cardVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.65, ease: EASE },
  },
};

const wordReveal = {
  hidden: { y: '110%' },
  visible: { y: 0, transition: { duration: 0.9, ease: EASE } },
};

const spotlight = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

const CloudCybersecurity = () => {
  useEffect(() => {
    document.title = 'Cloud & Cybersecurity Services | Ant Cyber';
  }, []);

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  const capabilities = [
    {
      icon: LuShieldAlert,
      iconBg: 'accent',
      title: 'Penetration Testing',
      description:
        'Ethical hacking and deep threat modeling designed to find systemic security vulnerabilities in web applications, APIs, and cloud perimeters before bad actors do.',
      features: ['Code Audits', 'System Spoofing', 'API Vulnerability Scanning'],
    },
    {
      icon: LuCloud,
      iconBg: 'dark',
      title: 'Secure Cloud Migration',
      description:
        'Transitioning legacy structures or databases safely into Amazon Web Services (AWS) or Google Cloud with zero operational downtime and hardened configurations.',
      features: [
        'Zero-Downtime Migration',
        'Database Hardening',
        'IAM Least Privilege Setup',
      ],
    },
    {
      icon: LuFileCheck,
      iconBg: 'accent',
      title: 'Compliance Audits',
      description:
        'Comprehensive mapping to regulatory frameworks. We prep educational, banking, and clinical systems for strict privacy reviews and standard compliance.',
      features: [
        'NIST Compliance',
        'OWASP Top-10 Audit',
        'Employee Security Training',
      ],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Discovery & Audit',
      description:
        'We deep-scan your active servers, APIs, and cloud resources to build a comprehensive risk matrix mapping every possible point of compromise.',
      progress: '33%',
    },
    {
      phase: '02',
      title: 'Hardening & Remediate',
      description:
        'Our cybersecurity architects actively patch application vulnerability points, restrict network access lists, and implement strict IAM privileges.',
      progress: '66%',
    },
    {
      phase: '03',
      title: 'Continuous Guard',
      description:
        'Deploying 24/7 automated perimeter monitoring with real-time alerting systems, securing your systems against future emerging cyber threats.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Ministry of Education, Ghana',
      title: 'E-Payment Security Architecture',
      description:
        "Implemented rigorous penetration testing and cloud perimeters to secure a digital teachers' allowance platform processing over thousands of banking records daily.",
    },
    {
      client: 'Ministry of Health, Ghana',
      title: 'Kortext Deployment Cloud Audit',
      description:
        'Configured secure cloud infrastructures and compliance paths to protect nationwide healthcare digital library access, ensuring strict access protocol controls.',
    },
  ];

  const techTags = [
    'NIST Cyber Framework',
    'OWASP Application Top 10',
    'OSSTMM Auditing',
  ];

  const terminalLines = [
    '// Initializing threat scanning...',
    '✓ Integrity check: OSSTMM compliant',
    '✓ SSL / TLS: Grade A Handshake verified',
    '✓ Encryption: AES-256 active',
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.cloudSecurity}>
        {/* ================= BACK NAV ================= */}
        <nav className={styles.nav}>
          <div className={styles.navContainer}>
            <Link to="/services" className={styles.backLink}>
              <LuArrowLeft size={16} className={styles.backIcon} />
              <span className={styles.backText}>Our Capabilities</span>
            </Link>
            <Link to="/contact" className={styles.auditButton}>
              Request Audit
            </Link>
          </div>
        </nav>

        {/* ================= HERO ================= */}
        <header className={styles.hero}>
          <div className={styles.heroBackdropGrid} aria-hidden="true" />
          <motion.div
            className={styles.heroGlow}
            style={{ y: glowY }}
            aria-hidden="true"
          />

          <div className={styles.heroContainer}>
            <div className={styles.heroGrid}>
              <motion.div
                className={styles.heroContent}
                initial="hidden"
                animate="visible"
                variants={stagger(0.12, 0.05)}
              >
                <motion.div className={styles.heroPill} variants={fadeInUp}>
                  <span className={styles.heroPillDot} />
                  <span>Critical Infrastructure</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Resilient Cloud
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      &amp; Cybersecurity.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  We build secure corporate perimeters and high-scale cloud
                  environments. Guarding patient data, educational networks, and
                  transaction platforms with uncompromising compliance
                  standardizations.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* Terminal Cyber Console */}
              <motion.div
                className={styles.cyberConsole}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.console}>
                  <div className={styles.consoleHeader}>
                    <div className={styles.consoleDots}>
                      <div className={styles.dotRed} />
                      <div className={styles.dotYellow} />
                      <div className={styles.dotGreen} />
                    </div>
                    <span className={styles.consoleTitle}>
                      ACTIVE PORTAL SHIELD
                    </span>
                  </div>
                  <div className={styles.consoleContent}>
                    {terminalLines.map((line, index) => (
                      <motion.p
                        key={index}
                        className={
                          line.includes('✓')
                            ? styles.consoleSuccess
                            : styles.consoleText
                        }
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1, ease: EASE }}
                      >
                        {line}
                      </motion.p>
                    ))}
                    <div className={styles.consoleFooter}>
                      <div>
                        <p className={styles.perimeterLabel}>Perimeter Guard</p>
                        <p className={styles.perimeterValue}>Zero Breach</p>
                      </div>
                      <div className={styles.pulseDot} />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </header>

        {/* ================= CAPABILITIES ================= */}
        <section className={styles.capabilitiesSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.sectionHeader}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <span className={styles.sectionTag}>Our Operations</span>
              <h2 className={styles.sectionTitle}>
                Full-Spectrum Cloud Protection.
              </h2>
              <p className={styles.sectionSubtitle}>
                How we keep institutional applications and digital assets
                completely secure.
              </p>
            </motion.div>

            <motion.div
              className={styles.capabilitiesGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.1, 0.1)}
            >
              {capabilities.map((cap, index) => (
                <motion.div
                  key={index}
                  className={styles.capabilityCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <div
                    className={`${styles.cardIcon} ${
                      styles[`iconBg${cap.iconBg}`]
                    }`}
                  >
                    <cap.icon size={22} />
                  </div>
                  <h3 className={styles.cardTitle}>{cap.title}</h3>
                  <p className={styles.cardDescription}>{cap.description}</p>
                  <ul className={styles.featuresList}>
                    {cap.features.map((feature, idx) => (
                      <li key={idx} className={styles.featureItem}>
                        <LuCheck size={14} className={styles.checkIcon} />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= ROADMAP ================= */}
        <section className={styles.roadmapSection}>
          <div className={styles.container}>
            <motion.div
              className={`${styles.sectionHeader} ${styles.centered}`}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <span className={styles.sectionTag}>The Protection Roadmap</span>
              <h2 className={styles.sectionTitle}>
                Path to Hardened Security
              </h2>
            </motion.div>

            <motion.div
              className={styles.roadmapGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.1)}
            >
              {roadmapPhases.map((phase, index) => (
                <motion.div
                  key={index}
                  className={styles.roadmapCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <span className={styles.phaseNumber}>
                    Phase {phase.phase}
                  </span>
                  <h3 className={styles.phaseTitle}>{phase.title}</h3>
                  <p className={styles.phaseDescription}>{phase.description}</p>
                  <div className={styles.phaseProgress}>
                    <motion.div
                      className={styles.phaseFill}
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{
                        duration: 1.1,
                        ease: EASE,
                        delay: 0.15 + index * 0.15,
                      }}
                      style={{ width: phase.progress }}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= SELECTED CASES ================= */}
        <section className={styles.casesSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.sectionHeader}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <span className={styles.sectionTag}>Selected Success Cases</span>
              <h2 className={styles.sectionTitle}>Security in Action.</h2>
            </motion.div>

            <motion.div
              className={styles.casesGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.1, 0.1)}
            >
              {caseStudies.map((study, index) => (
                <motion.div
                  key={index}
                  className={styles.caseCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <span className={styles.caseClient}>{study.client}</span>
                  <h3 className={styles.caseTitle}>{study.title}</h3>
                  <p className={styles.caseDescription}>
                    {study.description}
                  </p>
                  <Link to="#" className={styles.caseLink}>
                    Explore Case Study
                    <LuArrowRight size={16} className={styles.btnArrow} />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className={styles.ctaSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.ctaCard}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <div className={styles.ctaGridPattern} aria-hidden="true" />
              <div className={styles.ctaDecoration} aria-hidden="true" />
              <div className={styles.ctaDecorationSecondary} aria-hidden="true" />

              <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>
                  Ready to Harden Your <br />
                  Digital Perimeter?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Secure your system, standardize under global protocols, and
                  deploy resilient cloud pipelines. Get a direct architectural
                  security evaluation.
                </p>
                <div className={styles.ctaButtons}>
                  <button className={styles.ctaPrimary}>
                    Schedule Cloud/Security Audit
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </button>
                  <button className={styles.ctaSecondary}>
                    Our Compliance Specs
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </MotionConfig>
  );
};

export default CloudCybersecurity;