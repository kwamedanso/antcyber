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
  LuStethoscope,
  LuBookOpen,
  LuGlobe,
  LuCheck,
  LuArrowRight,
  LuHeartPulse,
  LuLibrary,
  LuShieldCheck,
} from 'react-icons/lu';
import styles from './styles/HealthEdTech.module.css';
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

const HealthEdTech = () => {
  useEffect(() => {
    document.title = 'Health & EdTech Services | Ant Cyber';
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
      icon: LuStethoscope,
      iconBg: 'accent',
      title: 'AI Diagnostics',
      description:
        'Clinical-grade diagnostic support that helps health workers triage patients, interpret imaging, and reach specialist consults — from any smartphone, in any region.',
      features: [
        'Image-Based Diagnosis',
        'Symptom Triage',
        'Specialist Teleconsult',
      ],
    },
    {
      icon: LuBookOpen,
      iconBg: 'dark',
      title: 'Digital Libraries',
      description:
        'Institutional textbook access for students, teachers, and clinicians — with adaptive curriculum, offline reading, and progress analytics that actually get used.',
      features: [
        'Offline-First Reading',
        'Adaptive Curriculum',
        'Progress Analytics',
      ],
    },
    {
      icon: LuGlobe,
      iconBg: 'accent',
      title: 'Accessible Infrastructure',
      description:
        'Every platform we build is engineered for low-bandwidth connectivity, multilingual content delivery, and accessibility on entry-level Android devices.',
      features: [
        'Low-Bandwidth Optimization',
        'Multilingual Content',
        'Local-Language AI',
      ],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Clinical & Curriculum Audit',
      description:
        'We audit existing diagnostic workflows and curriculum structures, identifying where digital tools can meaningfully extend institutional reach.',
      progress: '25%',
    },
    {
      phase: '02',
      title: 'Platform Architecture',
      description:
        'We design the diagnostic engine, content pipeline, and role-based access model — built for low-bandwidth deployment and clinical safety.',
      progress: '50%',
    },
    {
      phase: '03',
      title: 'Deployment & Training',
      description:
        'On-the-ground training for clinicians, teachers, and administrators, with offline-capable tools and rapid onboarding for new users.',
      progress: '75%',
    },
    {
      phase: '04',
      title: 'Continuous Learning',
      description:
        'Ongoing model retraining, curriculum updates, and clinical validation loops — ensuring every platform keeps pace with evolving standards.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Ministry of Health, Ghana',
      title: 'Kortext National Healthcare Library',
      description:
        'Deployed a nationwide digital library and CPD platform for healthcare institutions, giving clinicians across Ghana access to continuously updated medical references and training materials.',
    },
    {
      client: 'Ghana Education Service',
      title: 'Inclusive Adaptive Learning Platform',
      description:
        'Built a low-bandwidth adaptive learning platform for secondary schools, reaching students in low-connectivity regions with localized, curriculum-aligned content and teacher dashboards.',
    },
  ];

  const techTags = [
    'HIPAA & GDPR Ready',
    'Offline-First',
    'Low-Bandwidth',
    'Kortext Partner',
  ];

  const shelfBooks = [
    { title: 'Advanced Nursing Care', meta: 'Kortext · 2024' },
    { title: 'Pediatric Diagnostics', meta: 'Kortext · 2023' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.health}>
        {/* ================= BACK NAV ================= */}
        <nav className={styles.nav}>
          <div className={styles.navContainer}>
            <Link to="/services" className={styles.backLink}>
              <LuArrowLeft size={16} className={styles.backIcon} />
              <span className={styles.backText}>Our Capabilities</span>
            </Link>
            <Link to="/contact" className={styles.auditButton}>
              Book a Demo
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
          <div className={styles.heroGlowAlt} aria-hidden="true" />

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
                  <span>Health &amp; Education</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Diagnostics &amp;
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      Digital Libraries.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  Scaling health diagnostics and digital libraries. We build
                  platforms that make education and healthcare accessible
                  anywhere — from clinical triage on entry-level smartphones to
                  institutional libraries serving millions of learners.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ---------- Twin Platform Card ---------- */}
              <motion.div
                className={styles.platformWrap}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.platformGlow} aria-hidden="true" />

                <div className={styles.platform}>
                  {/* --- Health panel --- */}
                  <div className={styles.panelHealth}>
                    <div className={styles.panelHeader}>
                      <div className={styles.panelHeaderLeft}>
                        <span className={styles.panelIcon}>
                          <LuHeartPulse size={14} />
                        </span>
                        <span className={styles.panelTag}>
                          Diagnostic Session
                        </span>
                      </div>
                      <span className={styles.panelLive}>
                        <span className={styles.liveDot} />
                        Live
                      </span>
                    </div>

                    {/* ECG signature line */}
                    <div className={styles.ecgWrap} aria-hidden="true">
                      <svg
                        className={styles.ecgSvg}
                        viewBox="0 0 200 30"
                        preserveAspectRatio="none"
                      >
                        <path
                          className={styles.ecgPath}
                          d="M0,15 L30,15 L34,15 L38,6 L42,24 L46,15 L80,15 L84,15 L88,9 L92,21 L96,15 L130,15 L134,15 L138,6 L142,24 L146,15 L180,15 L184,15 L188,9 L192,21 L196,15 L200,15"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                    </div>

                    {/* Vitals row */}
                    <div className={styles.vitalsRow}>
                      <div className={styles.vitalTile}>
                        <span className={styles.vitalLabel}>BP</span>
                        <span className={styles.vitalValue}>120/80</span>
                      </div>
                      <div className={styles.vitalTile}>
                        <span className={styles.vitalLabel}>Temp</span>
                        <span className={styles.vitalValue}>37.2°C</span>
                      </div>
                      <div className={styles.vitalTile}>
                        <span className={styles.vitalLabel}>SpO₂</span>
                        <span className={styles.vitalValue}>98%</span>
                      </div>
                    </div>

                    {/* Diagnosis */}
                    <div className={styles.diagnosisRow}>
                      <div className={styles.diagnosisLeft}>
                        <span className={styles.diagnosisLabel}>
                          AI Assessment
                        </span>
                        <span className={styles.diagnosisName}>
                          Malaria Screen
                        </span>
                      </div>
                      <span className={styles.diagnosisResult}>
                        Negative
                      </span>
                    </div>

                    {/* Confidence bar */}
                    <div className={styles.confidenceRow}>
                      <span className={styles.confidenceLabel}>
                        Confidence
                      </span>
                      <div className={styles.confidenceTrack}>
                        <motion.span
                          className={styles.confidenceFill}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 0.96 }}
                          transition={{
                            delay: 1,
                            duration: 1.2,
                            ease: EASE,
                          }}
                        />
                      </div>
                      <span className={styles.confidenceValue}>96%</span>
                    </div>
                  </div>

                  <div className={styles.panelDivider} />

                  {/* --- Library panel --- */}
                  <div className={styles.panelLibrary}>
                    <div className={styles.panelHeader}>
                      <div className={styles.panelHeaderLeft}>
                        <span className={styles.panelIcon}>
                          <LuLibrary size={14} />
                        </span>
                        <span className={styles.panelTag}>Library Access</span>
                      </div>
                      <span className={styles.panelBadge}>2,400+</span>
                    </div>

                    {/* Reading card */}
                    <div className={styles.readingCard}>
                      <div className={styles.readingHeader}>
                        <span className={styles.readingLabel}>
                          Currently Reading
                        </span>
                        <span className={styles.readingProgress}>67%</span>
                      </div>
                      <span className={styles.readingTitle}>
                        Clinical Pharmacology, 5th Ed.
                      </span>
                      <div className={styles.readingBar}>
                        <motion.span
                          className={styles.readingFill}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 0.67 }}
                          transition={{
                            delay: 1.2,
                            duration: 1,
                            ease: EASE,
                          }}
                        />
                      </div>
                    </div>

                    {/* Shelf */}
                    <div className={styles.shelfList}>
                      {shelfBooks.map((book, i) => (
                        <motion.div
                          key={i}
                          className={styles.shelfItem}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 1.4 + i * 0.1,
                            duration: 0.4,
                            ease: EASE,
                          }}
                        >
                          <span className={styles.shelfSpine} />
                          <div className={styles.shelfMeta}>
                            <span className={styles.shelfTitle}>
                              {book.title}
                            </span>
                            <span className={styles.shelfAuthor}>
                              {book.meta}
                            </span>
                          </div>
                          <span className={styles.shelfBadge}>New</span>
                        </motion.div>
                      ))}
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
                Care and learning, at any scale.
              </h2>
              <p className={styles.sectionSubtitle}>
                Two pillars, one design philosophy: platforms that work on the
                devices people actually have, in the languages they actually
                speak.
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
                From Clinical Audit to Continuous Learning
              </h2>
              <p className={styles.sectionSubtitle}>
                A four-phase rollout designed to ship working platforms, not
                endless pilots.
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
              <h2 className={styles.sectionTitle}>Impact in Action.</h2>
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
                  Ready to extend access?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Whether you&apos;re a ministry, hospital network, or
                  university — we&apos;ll help you build platforms that serve
                  people traditional software has left behind.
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

export default HealthEdTech;