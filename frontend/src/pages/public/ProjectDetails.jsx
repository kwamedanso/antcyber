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
  LuShieldCheck,
  LuActivity,
  LuLock,
  LuCpu,
  LuArrowRight,
} from 'react-icons/lu';
import styles from '../public/styles/ProjectDetails.module.css';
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

const statVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.55, ease: EASE } },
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

const ProjectDetails = () => {
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });
  const heroParallax = useTransform(scrollY, [0, 900], [0, 270]);

  useEffect(() => {
    document.title = 'Multi-Model AI Comparison | Project Details';
  }, []);

  const projectStats = [
    { label: 'Client', value: 'HealthCore Global' },
    { label: 'Industry', value: 'Medical Technology' },
    { label: 'Timeline', value: '6 Months' },
    { label: 'Services', value: 'AI Architecture, UI/UX' },
  ];

  const approachSteps = [
    {
      title: 'Unified API Layer',
      description:
        'We engineered a robust middleware that standardizes complex prompts across four distinct AI architectures simultaneously, ensuring uniform testing environments.',
      icon: LuCpu,
      tag: 'Architect',
    },
    {
      title: 'Conflict Detection',
      description:
        'An automated divergence detection system that flags discrepancies between model outputs, prioritizing high-risk variations for human expert review.',
      icon: LuActivity,
      tag: 'Analyze',
    },
    {
      title: 'Privacy-First Core',
      description:
        'Localized data anonymization protocols ensure zero patient-identifiable information leaks to public training sets while maintaining context integrity.',
      icon: LuLock,
      tag: 'Secure',
    },
  ];

  const impactStats = [
    { value: '40%', label: 'Reduction in Diagnostic Review Time' },
    { value: '100%', label: 'HIPAA Compliance Adherence' },
    { value: '2.4x', label: 'Increase in Staff AI Tool Usage' },
  ];

  const galleryImages = [
    {
      src: 'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&q=80&w=1200',
      title: 'Comparative Analysis Dashboard',
      category: 'Interface',
      span: 'large',
    },
    {
      src: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800',
      title: 'Response Loop Tracking',
      category: 'Detail',
      span: 'small',
    },
    {
      src: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1000',
      title: 'Latency Monitoring',
      category: 'Back-end',
      span: 'medium',
    },
    {
      src: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1400',
      title: 'Encryption Protocols',
      category: 'Security',
      span: 'wide',
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.projectDetails}>
        {/* ================= HERO (parallax) ================= */}
        <header className={styles.hero}>
          <div className={styles.heroImageContainer}>
            <motion.img
              src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=2000"
              className={styles.heroImage}
              alt=""
              style={{ y: heroParallax }}
            />
            <div className={styles.heroGradient} aria-hidden="true" />
          </div>

          <div className={styles.heroContent}>
            <div className={styles.heroContainer}>
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger(0.12, 0.05)}
              >
                <motion.div className={styles.heroPill} variants={fadeInUp}>
                  <span className={styles.heroPillDot} />
                  <span>AI &amp; Analytics</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Multi-Model
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      AI Comparison.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  A proprietary benchmarking engine designed to solve the
                  transparency crisis in institutional AI adoption.
                </motion.p>
              </motion.div>
            </div>
          </div>
        </header>

        {/* ================= META ================= */}
        <section className={styles.metaSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.statsGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.08, 0.1)}
            >
              {projectStats.map((stat, index) => (
                <motion.div
                  key={index}
                  className={styles.statItem}
                  variants={fadeInUp}
                >
                  <span className={styles.statLabel}>{stat.label}</span>
                  <span className={styles.statValue}>{stat.value}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= DEEP DIVE ================= */}
        <section className={styles.deepDive}>
          <div className={styles.container}>
            <div className={styles.deepDiveGrid}>
              <motion.div
                className={styles.challengeContent}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={fadeInUp}
              >
                <span className={styles.sectionTag}>The Challenge</span>
                <h2 className={styles.challengeTitle}>
                  Trust through <br />
                  verifiable data.
                </h2>
                <p className={styles.challengeText}>
                  Our client faced a critical roadblock: their medical staff was
                  hesitant to trust AI-generated diagnostic summaries. With
                  multiple LLMs available, there was no objective way to verify
                  accuracy or bias across different patient demographics.
                </p>
                <p className={styles.challengeText}>
                  They needed a tool that didn&apos;t just provide an answer, but
                  showed the &ldquo;work&rdquo; behind it, comparing outputs from
                  GPT-4, Claude, and proprietary medical models in a single
                  unified dashboard.
                </p>
              </motion.div>

              <motion.div
                className={styles.integrityCard}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={fadeInUp}
                transition={{ delay: 0.15 }}
              >
                <div className={styles.integrityIconWrap}>
                  <LuShieldCheck size={32} />
                </div>
                <h4 className={styles.integrityTitle}>Integrity First</h4>
                <p className={styles.integrityText}>
                  We focused on building a &ldquo;Human-in-the-loop&rdquo;
                  architecture where AI assists but never overrides clinical
                  judgement without explicit verification.
                </p>
              </motion.div>
            </div>

            {/* Approach */}
            <motion.div
              className={styles.approachSection}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <div className={styles.approachHeader}>
                <span className={styles.sectionTag}>Our Approach</span>
                <h2 className={styles.sectionTitle}>
                  How we built the engine.
                </h2>
              </div>

              <motion.div
                className={styles.approachGrid}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={stagger(0.1, 0.1)}
              >
                {approachSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    className={styles.approachCard}
                    variants={cardVariants}
                    onMouseMove={spotlight}
                  >
                    <div className={styles.approachIconWrap}>
                      <step.icon size={22} />
                    </div>
                    <span className={styles.approachNumber}>
                      0{index + 1} / {step.tag.toUpperCase()}
                    </span>
                    <h4 className={styles.approachTitle}>{step.title}</h4>
                    <p className={styles.approachDescription}>
                      {step.description}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================= GALLERY (dark) ================= */}
        <section className={styles.gallerySection}>
          <div className={styles.galleryGrid_backdrop} aria-hidden="true" />
          <div className={styles.container}>
            <div className={styles.galleryHeader}>
              <motion.div
                className={styles.galleryHeaderContent}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={fadeInUp}
              >
                <span className={styles.galleryTag}>Visual System</span>
                <h2 className={styles.galleryTitle}>
                  The Interface of Insight.
                </h2>
              </motion.div>
              <motion.p
                className={styles.galleryDescription}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={fadeInUp}
              >
                A visual journey through the design and technical architecture
                of the benchmarking engine.
              </motion.p>
            </div>

            <motion.div
              className={styles.galleryGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.1, 0.1)}
            >
              {galleryImages.map((image, index) => (
                <motion.div
                  key={index}
                  className={`${styles.galleryItem} ${
                    styles[`span${image.span}`]
                  }`}
                  variants={cardVariants}
                >
                  <img src={image.src} alt={image.title} />
                  <div className={styles.imageOverlay}>
                    <div className={styles.overlayContent}>
                      <p className={styles.overlayCategory}>
                        {image.category}
                      </p>
                      <h4 className={styles.overlayTitle}>{image.title}</h4>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= RESULTS ================= */}
        <section className={styles.resultsSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.resultsContent}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={fadeInUp}
            >
              <span className={styles.resultsTag}>The Impact</span>
              <h2 className={styles.resultsTitle}>
                Trust established through <br />
                radical transparency.
              </h2>

              <motion.div
                className={styles.resultsGrid}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={stagger(0.12, 0.15)}
              >
                {impactStats.map((stat, index) => (
                  <motion.div
                    key={index}
                    className={styles.resultCard}
                    variants={statVariants}
                  >
                    <span className={styles.resultValue}>{stat.value}</span>
                    <p className={styles.resultLabel}>{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================= CTA (shared dark card) ================= */}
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
              <div
                className={styles.ctaDecorationSecondary}
                aria-hidden="true"
              />

              <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>Ready for a similar shift?</h2>
                <p className={styles.ctaSubtitle}>
                  Let&apos;s collaborate to implement cutting-edge AI and
                  digital solutions for your organization.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    Start a Conversation
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/services" className={styles.ctaSecondary}>
                    Our Services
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

export default ProjectDetails;