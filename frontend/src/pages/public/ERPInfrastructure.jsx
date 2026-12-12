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
  LuLayers,
  LuDatabase,
  LuServer,
  LuCheck,
  LuArrowRight,
  LuShieldCheck,
  LuUsers,
  LuBox,
  LuActivity,
  LuWallet,
} from 'react-icons/lu';
import { IoBarChartOutline } from "react-icons/io5";

import styles from './styles/ERPInfrastructure.module.css';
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

const ERPInfrastructure = () => {
  useEffect(() => {
    document.title = 'ERP & Infrastructure Services | Ant Cyber';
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
      icon: LuLayers,
      iconBg: 'accent',
      title: 'ERP Implementation',
      description:
        'End-to-end deployment of unified HR, finance, inventory, payroll, and procurement modules — with organizational change management and hands-on staff training baked in.',
      features: [
        'Full-Suite Rollout',
        'Module Customization',
        'Change Management',
      ],
    },
    {
      icon: LuDatabase,
      iconBg: 'dark',
      title: 'Data Migration & Integration',
      description:
        'Zero-loss migration from legacy spreadsheets and ERPs, with API bridges that connect your existing finance, HR, and CRM tools into a single source of truth.',
      features: [
        'Legacy Data Audit',
        'API Bridge Engineering',
        'Cross-System Validation',
      ],
    },
    {
      icon: LuServer,
      iconBg: 'accent',
      title: 'Infrastructure & Support',
      description:
        'Hardened cloud hosting with 24/7 monitoring, automated backups, and rapid incident response — backed by SLAs tuned for mission-critical enterprise workloads.',
      features: ['24/7 Monitoring', 'Automated Backups', 'SLA-Backed Support'],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Discover & Assess',
      description:
        'We audit your existing systems, map every workflow, and identify gaps, redundancies, and integration points across departments.',
      progress: '25%',
    },
    {
      phase: '02',
      title: 'Architect & Design',
      description:
        'We design the module topology, data models, access roles, and security posture tailored to your operating environment.',
      progress: '50%',
    },
    {
      phase: '03',
      title: 'Migrate & Integrate',
      description:
        'Zero-downtime data migration with API bridges connecting legacy tools, followed by end-to-end validation across every system.',
      progress: '75%',
    },
    {
      phase: '04',
      title: 'Optimize & Support',
      description:
        'Post-launch performance tuning, user training, and continuous infrastructure hardening backed by our managed support team.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Ghana TVET Service',
      title: 'HR Management Information System',
      description:
        'Rolled out a national HRMIS across the Ghana Technical and Vocational Education and Training Service — unifying workforce records, leave tracking, and payroll across all regions.',
    },
    {
      client: 'Lands Commission, Ghana',
      title: 'ERP HR & Payroll Platform',
      description:
        'Deployed a fully integrated workforce and payroll solution for national land administration, replacing fragmented departmental tools with a single auditable system of record.',
    },
  ];

  const techTags = [
    'Odoo & ERPNext',
    'NIST Aligned',
    'ISO 27001',
    'ITIL v4',
  ];

  const modules = [
    { name: 'Finance', status: 'Live', icon: LuWallet },
    { name: 'HR & Payroll', status: 'Live', icon: LuUsers },
    { name: 'Inventory', status: 'Live', icon: LuBox },
    { name: 'CRM', status: 'Live', icon: LuActivity },
    { name: 'Analytics', status: 'Live', icon: IoBarChartOutline  },
    { name: 'Security', status: 'Sync', icon: LuShieldCheck },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.erp}>
        {/* ================= BACK NAV ================= */}
        <nav className={styles.nav}>
          <div className={styles.navContainer}>
            <Link to="/services" className={styles.backLink}>
              <LuArrowLeft size={16} className={styles.backIcon} />
              <span className={styles.backText}>Our Capabilities</span>
            </Link>
            <Link to="/contact" className={styles.auditButton}>
              Book Demo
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
                  <span>Enterprise Systems</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Integrated ERP
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      &amp; Infrastructure.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  Enterprise platforms that unify your people, processes, and
                  systems — from HR and payroll to procurement and analytics —
                  deployed on hardened, always-on cloud infrastructure.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* Live ERP Dashboard Preview */}
              <motion.div
                className={styles.dashboardPreview}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.dashboard}>
                  <div className={styles.dashboardHeader}>
                    <div className={styles.dashTabs}>
                      <span className={styles.dashTabActive}>Overview</span>
                      <span className={styles.dashTab}>Modules</span>
                      <span className={styles.dashTab}>Activity</span>
                    </div>
                    <span className={styles.dashLive}>
                      <span className={styles.liveDot} />
                      Live
                    </span>
                  </div>

                  <div className={styles.kpiGrid}>
                    <div className={styles.kpiTile}>
                      <span className={styles.kpiLabel}>Revenue MTD</span>
                      <span className={styles.kpiValue}>$2.4M</span>
                      <span className={styles.kpiTrend}>+12.4%</span>
                    </div>
                    <div className={styles.kpiTile}>
                      <span className={styles.kpiLabel}>Active Users</span>
                      <span className={styles.kpiValue}>1,248</span>
                      <span className={styles.kpiTrend}>+8.2%</span>
                    </div>
                    <div className={styles.kpiTile}>
                      <span className={styles.kpiLabel}>Uptime</span>
                      <span className={styles.kpiValue}>99.9%</span>
                      <span className={styles.kpiTrend}>+0.1%</span>
                    </div>
                  </div>

                  <div className={styles.moduleSection}>
                    <p className={styles.moduleLabel}>Active Modules</p>
                    <div className={styles.moduleList}>
                      {modules.map((m, i) => (
                        <motion.div
                          key={i}
                          className={styles.moduleChip}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: 0.7 + i * 0.08,
                            duration: 0.4,
                            ease: EASE,
                          }}
                        >
                          <span className={styles.moduleCheck}>
                            <LuCheck size={11} />
                          </span>
                          <m.icon size={13} className={styles.moduleIcon} />
                          <span className={styles.moduleName}>{m.name}</span>
                          <span
                            className={`${styles.moduleStatus} ${
                              m.status === 'Live'
                                ? styles.moduleStatusLive
                                : styles.moduleStatusSync
                            }`}
                          >
                            {m.status}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className={styles.dashFooter}>
                    <span className={styles.dashStatus}>
                      All systems operational
                    </span>
                    <div className={styles.dashProgress}>
                      <div className={styles.dashProgressFill} />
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
                One platform. Every department.
              </h2>
              <p className={styles.sectionSubtitle}>
                How we replace fragmented tools with a single, hardened
                enterprise system.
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
              <span className={styles.sectionTag}>The Deployment Path</span>
              <h2 className={styles.sectionTitle}>
                From Audit to Always-On
              </h2>
              <p className={styles.sectionSubtitle}>
                A proven four-phase rollout that keeps your operations running
                while your new platform comes online.
              </p>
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
              <h2 className={styles.sectionTitle}>Systems in Action.</h2>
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
                  <Link to="/projects" className={styles.caseLink}>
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
                  Ready to unify your enterprise systems?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Replace fragmented tools with a single, hardened ERP platform.
                  Get a tailored infrastructure assessment from our enterprise
                  architecture team.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    Book a Demo
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/services" className={styles.ctaSecondary}>
                    All Services
                  </Link>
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

export default ERPInfrastructure;