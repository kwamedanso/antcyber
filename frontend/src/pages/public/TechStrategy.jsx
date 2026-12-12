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
  LuShieldCheck,
  LuLayers,
  LuCompass,
  LuCheck,
  LuArrowRight,
  LuGauge,
  LuTrendingUp,
} from 'react-icons/lu';
import styles from './styles/TechStrategy.module.css';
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

const TechStrategy = () => {
  useEffect(() => {
    document.title = 'Tech Strategy Services | Ant Cyber';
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
      icon: LuShieldCheck,
      iconBg: 'accent',
      title: 'Digital Governance',
      description:
        'Board-ready frameworks for AI ethics, data protection, procurement, and IT oversight — aligned with TOGAF, NIST CSF, and your local regulatory environment.',
      features: [
        'AI & Data Governance',
        'Compliance Roadmaps',
        'Board-Level Reporting',
      ],
    },
    {
      icon: LuLayers,
      iconBg: 'dark',
      title: 'Technology Maturity',
      description:
        'Structured maturity assessments across infrastructure, security, data, and talent — producing a prioritized roadmap that connects every initiative to a measurable business outcome.',
      features: [
        'Maturity Benchmarking',
        'Architecture Review',
        'Investment Prioritization',
      ],
    },
    {
      icon: LuCompass,
      iconBg: 'accent',
      title: 'Executive Leadership',
      description:
        'Direct advisory for CTOs, CIOs, and boards — transformation programs, technology due diligence, and executive coaching that turns strategy into sustained execution.',
      features: [
        'Board Advisory',
        'Transformation Programs',
        'CTO/CIO Coaching',
      ],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Assess & Benchmark',
      description:
        'We benchmark your current technology maturity against industry standards, peer institutions, and your own strategic objectives.',
      progress: '25%',
    },
    {
      phase: '02',
      title: 'Prioritize & Plan',
      description:
        'A sequenced roadmap that connects every initiative to measurable outcomes, with clear owners, budgets, and success criteria.',
      progress: '50%',
    },
    {
      phase: '03',
      title: 'Align & Mobilize',
      description:
        'Executive alignment workshops, governance structures, and change management plans that make the roadmap actually executable.',
      progress: '75%',
    },
    {
      phase: '04',
      title: 'Execute & Govern',
      description:
        'Ongoing oversight, quarterly reviews, and adaptive governance that keeps the roadmap on track as conditions evolve.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Ministry of Education, Ghana',
      title: 'National Digital Transformation Roadmap',
      description:
        'Advised on a multi-year digital transformation roadmap for the national education system — including IT governance structure, procurement frameworks, and change management for rolling out HRMIS and e-learning nationwide.',
    },
    {
      client: 'Lands Commission, Ghana',
      title: 'Technology Maturity & Governance Assessment',
      description:
        'Led a technology maturity and governance assessment for the national land administration agency, producing a prioritized roadmap that guided the subsequent ERP HR and payroll platform rollout.',
    },
  ];

  const techTags = [
    'TOGAF 10',
    'NIST CSF',
    'ITIL v4',
    'AI Governance',
  ];

  /* Radar chart coordinates
     viewBox="0 0 200 200", center (100,100), outer radius 70
     Angles: 0° (top), 60°, 120°, 180°, 240°, 300° (clockwise)
     Values: Gov=4/9, Sec=7/9, Infra=6/8, Data=5/9, Talent=6/8, Inn=5/9
  */
  const rings = [
    '100,76.67 120.21,88.33 120.21,111.67 100,123.33 79.79,111.67 79.79,88.33',
    '100,53.33 140.41,76.67 140.41,123.33 100,146.67 59.59,123.33 59.59,76.67',
    '100,30 160.62,65 160.62,135 100,170 39.38,135 39.38,65',
  ];

  const axes = [
    { x: 100, y: 30 },
    { x: 160.62, y: 65 },
    { x: 160.62, y: 135 },
    { x: 100, y: 170 },
    { x: 39.38, y: 135 },
    { x: 39.38, y: 65 },
  ];

  const currentPoints =
    '100,72 142.44,75.5 136.37,121 100,135 63.63,121 69.69,82.5';
  const targetPoints =
    '100,37 154.56,68.5 148.5,128 100,163 51.5,128 45.44,68.5';

  const targetDots = [
    { cx: 100, cy: 37 },
    { cx: 154.56, cy: 68.5 },
    { cx: 148.5, cy: 128 },
    { cx: 100, cy: 163 },
    { cx: 51.5, cy: 128 },
    { cx: 45.44, cy: 68.5 },
  ];

  const radarLabels = [
    { x: 100, y: 20, anchor: 'middle', text: 'Governance' },
    { x: 172, y: 68, anchor: 'start', text: 'Security' },
    { x: 172, y: 138, anchor: 'start', text: 'Infrastructure' },
    { x: 100, y: 188, anchor: 'middle', text: 'Data' },
    { x: 28, y: 138, anchor: 'end', text: 'Talent' },
    { x: 28, y: 68, anchor: 'end', text: 'Innovation' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.strategy}>
        {/* ================= BACK NAV ================= */}
        <nav className={styles.nav}>
          <div className={styles.navContainer}>
            <Link to="/services" className={styles.backLink}>
              <LuArrowLeft size={16} className={styles.backIcon} />
              <span className={styles.backText}>Our Capabilities</span>
            </Link>
            <Link to="/contact" className={styles.auditButton}>
              Book a Strategy Call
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
                  <span>Executive Advisory</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Sound Strategy,
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      Sharp Execution.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  Expert consulting on digital governance, technology maturity,
                  and executive leadership — ensuring your digital roadmap is
                  sound, prioritized, and ready for what&apos;s next.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ---------- Digital Maturity Assessment Card ---------- */}
              <motion.div
                className={styles.assessmentWrap}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.assessmentGlow} aria-hidden="true" />

                <div className={styles.assessmentCard}>
                  <div className={styles.assessmentBackdrop} aria-hidden="true" />

                  {/* Header */}
                  <div className={styles.assessmentHeader}>
                    <div className={styles.assessmentHeaderLeft}>
                      <span className={styles.assessmentIcon}>
                        <LuGauge size={14} />
                      </span>
                      <div className={styles.assessmentTitleBlock}>
                        <p className={styles.assessmentTitle}>
                          Digital Maturity Assessment
                        </p>
                        <p className={styles.assessmentSub}>
                          Q4 2026 · Board Review
                        </p>
                      </div>
                    </div>
                    <span className={styles.assessmentStatus}>
                      In Review
                    </span>
                  </div>

                  {/* Radar chart */}
                  <div className={styles.radarWrap}>
                    <svg
                      className={styles.radarSvg}
                      viewBox="0 0 200 200"
                      role="img"
                      aria-label="Digital maturity radar chart comparing current and target state"
                    >
                      {/* Rings */}
                      {rings.map((pts, i) => (
                        <polygon
                          key={i}
                          className={styles.radarRing}
                          points={pts}
                        />
                      ))}

                      {/* Axes */}
                      {axes.map((a, i) => (
                        <line
                          key={i}
                          className={styles.radarAxis}
                          x1="100"
                          y1="100"
                          x2={a.x}
                          y2={a.y}
                        />
                      ))}

                      {/* Current state polygon */}
                      <polygon
                        className={styles.radarCurrent}
                        points={currentPoints}
                      />

                      {/* Target state polygon */}
                      <polygon
                        className={styles.radarTarget}
                        points={targetPoints}
                      />

                      {/* Target state points */}
                      {targetDots.map((d, i) => (
                        <circle
                          key={i}
                          className={styles.radarPoint}
                          cx={d.cx}
                          cy={d.cy}
                          r="2.2"
                        />
                      ))}

                      {/* Labels */}
                      {radarLabels.map((l, i) => (
                        <text
                          key={i}
                          className={styles.radarLabel}
                          x={l.x}
                          y={l.y}
                          textAnchor={l.anchor}
                          fontSize="9"
                        >
                          {l.text}
                        </text>
                      ))}
                    </svg>
                  </div>

                  {/* Legend */}
                  <div className={styles.radarLegend}>
                    <span className={styles.legendItem}>
                      <span
                        className={`${styles.legendDot} ${styles.legendCurrent}`}
                      />
                      Current state
                    </span>
                    <span className={styles.legendItem}>
                      <span
                        className={`${styles.legendDot} ${styles.legendTarget}`}
                      />
                      Target state
                    </span>
                  </div>

                  {/* Score strip */}
                  <div className={styles.scoreStrip}>
                    <div className={styles.scoreTile}>
                      <span className={styles.scoreLabel}>Current</span>
                      <span className={styles.scoreValue}>54</span>
                      <span className={styles.scoreBand}>Developing</span>
                    </div>

                    <span className={styles.scoreArrow} aria-hidden="true">
                      →
                    </span>

                    <div className={styles.scoreTile}>
                      <span className={styles.scoreLabel}>Target</span>
                      <span
                        className={`${styles.scoreValue} ${styles.scoreTargetValue}`}
                      >
                        88
                      </span>
                      <span className={styles.scoreBand}>Optimized</span>
                    </div>

                    <div className={styles.scoreDelta}>
                      <LuTrendingUp size={11} />
                      +34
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
                Strategy that ships. Governance that holds.
              </h2>
              <p className={styles.sectionSubtitle}>
                We don&apos;t hand you a slide deck and disappear. We sit with
                your executives, structure the governance, and stay accountable
                through execution.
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
              <span className={styles.sectionTag}>The Consulting Path</span>
              <h2 className={styles.sectionTitle}>
                From Assessment to Execution
              </h2>
              <p className={styles.sectionSubtitle}>
                A four-phase engagement that turns strategy into a roadmap your
                organization can actually deliver on.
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
              <h2 className={styles.sectionTitle}>Strategy in Action.</h2>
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
                  Ready to future-proof your roadmap?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Bring our strategy team in for a maturity assessment,
                  governance review, or executive briefing. We&apos;ll help you
                  build a roadmap that actually delivers.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    Book a Strategy Call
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

export default TechStrategy;