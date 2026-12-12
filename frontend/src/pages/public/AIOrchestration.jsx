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
  LuActivity,
  LuSparkles,
  LuWorkflow,
  LuCheck,
  LuArrowRight,
  LuCpu,
} from 'react-icons/lu';
import styles from './styles/AIOrchestration.module.css';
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

const AIOrchestration = () => {
  useEffect(() => {
    document.title = 'AI Orchestration Services | Ant Cyber';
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
      icon: LuActivity,
      iconBg: 'accent',
      title: 'Predictive Analytics',
      description:
        "Forecast demand, optimize inventory, and anticipate supply chain disruptions before they happen. Our models ingest live operational data to give you a real-time pulse on what's coming next.",
      features: [
        'Demand Forecasting',
        'Inventory Optimization',
        'Anomaly Detection',
      ],
    },
    {
      icon: LuSparkles,
      iconBg: 'dark',
      title: 'Generative AI Pipelines',
      description:
        'Custom LLM orchestration that routes each query to the right model — OpenAI, Anthropic, or open-source — using RAG, tool use, and structured outputs tuned for institutional scale.',
      features: [
        'Multi-Model Routing',
        'RAG Architecture',
        'Tool & Function Calling',
      ],
    },
    {
      icon: LuWorkflow,
      iconBg: 'accent',
      title: 'Adaptive Automation',
      description:
        'Customer engagement agents and workflow automation that learn from every interaction. From conversational support to back-office operations, your systems get smarter over time.',
      features: [
        'Conversational Agents',
        'Workflow Orchestration',
        'Continuous Learning',
      ],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Discover & Map',
      description:
        'We audit your data sources, catalog high-value use cases, and map where intelligence can move the needle across your operations.',
      progress: '25%',
    },
    {
      phase: '02',
      title: 'Design & Orchestrate',
      description:
        'We select and route the right models for each job, architecting the orchestration layer that will connect them to your systems.',
      progress: '50%',
    },
    {
      phase: '03',
      title: 'Deploy & Integrate',
      description:
        'Zero-downtime rollout with API bridges into your live data, ensuring every agent and analytics pipeline runs against real, current signals.',
      progress: '75%',
    },
    {
      phase: '04',
      title: 'Monitor & Adapt',
      description:
        'Continuous evaluation loops, drift detection, and human-in-the-loop review keep your models accurate as your business evolves.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Alle-AI Ltd, UK',
      title: 'Multi-Model AI Comparison Platform',
      description:
        'Built a proprietary benchmarking engine that routes prompts across multiple LLMs simultaneously, giving enterprise users transparency into accuracy and bias — solving the "black box" problem in institutional AI adoption.',
    },
    {
      client: 'Ministry of Education, Ghana',
      title: 'AI-Powered Learning Intelligence',
      description:
        'Deployed adaptive learning analytics and content recommendation pipelines that personalize digital education across national scale — reaching hundreds of thousands of learners without losing institutional oversight.',
    },
  ];

  const techTags = [
    'OpenAI & Anthropic',
    'LangChain & LlamaIndex',
    'Pinecone & Weaviate',
    'NIST AI RMF',
  ];

  const satelliteModels = [
    { name: 'GPT-4', sub: 'Generative', position: 'node1' },
    { name: 'Claude', sub: 'Reasoning', position: 'node2' },
    { name: 'Gemini', sub: 'Multimodal', position: 'node3' },
    { name: 'Custom ML', sub: 'Predictive', position: 'node4' },
  ];

  const canvasMetrics = [
    { label: 'Requests / sec', value: '12.4K' },
    { label: 'Avg Latency', value: '284ms' },
    { label: 'Accuracy', value: '98.2%' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.ai}>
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
                  <span>Intelligence Layer</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Adaptive AI
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      Orchestration.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  We don&apos;t just implement AI; we orchestrate it. From
                  predictive analytics for supply chains to automated customer
                  engagement, we build systems that learn and adapt.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ---------- Orchestration Canvas ---------- */}
              <motion.div
                className={styles.orchestrationWrap}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.canvas}>
                  <div className={styles.canvasGrid} aria-hidden="true" />

                  {/* Flow lines */}
                  <svg
                    className={styles.canvasSvg}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M 50 50 L 15 15" className={styles.flowLine} />
                    <path
                      d="M 50 50 L 85 15"
                      className={styles.flowLine}
                      style={{ animationDelay: '-0.75s' }}
                    />
                    <path
                      d="M 50 50 L 15 85"
                      className={styles.flowLine}
                      style={{ animationDelay: '-1.5s' }}
                    />
                    <path
                      d="M 50 50 L 85 85"
                      className={styles.flowLine}
                      style={{ animationDelay: '-2.25s' }}
                    />
                  </svg>

                  {/* Central orchestrator */}
                  <div className={styles.orchCenter}>
                    <span className={styles.orchPulse} aria-hidden="true" />
                    <span className={styles.orchPulse2} aria-hidden="true" />
                    <div className={styles.orchIcon}>
                      <LuCpu size={26} />
                    </div>
                    <span className={styles.orchLabel}>Orchestrator</span>
                  </div>

                  {/* Satellite model nodes */}
                  {satelliteModels.map((m, i) => (
                    <motion.div
                      key={m.name}
                      className={`${styles.modelNode} ${styles[m.position]}`}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{
                        delay: 0.7 + i * 0.1,
                        duration: 0.5,
                        ease: EASE,
                      }}
                    >
                      <span className={styles.nodeStatus} aria-hidden="true" />
                      <span className={styles.nodeName}>{m.name}</span>
                      <span className={styles.nodeSub}>{m.sub}</span>
                    </motion.div>
                  ))}

                  {/* Metrics strip */}
                  <div className={styles.canvasMetrics}>
                    {canvasMetrics.map((metric, i) => (
                      <div key={i} className={styles.canvasMetric}>
                        <span className={styles.metricValue}>
                          {metric.value}
                        </span>
                        <span className={styles.metricLabel}>
                          {metric.label}
                        </span>
                      </div>
                    ))}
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
                Systems that think, route, and adapt.
              </h2>
              <p className={styles.sectionSubtitle}>
                How we take AI from isolated experiments to a coordinated
                intelligence layer running your operations.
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
              <span className={styles.sectionTag}>The Orchestration Path</span>
              <h2 className={styles.sectionTitle}>
                From Data to Autonomous Action
              </h2>
              <p className={styles.sectionSubtitle}>
                A four-phase methodology that turns scattered data into a
                coordinated system that learns with every cycle.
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
              <h2 className={styles.sectionTitle}>Intelligence in Action.</h2>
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
                  Ready to orchestrate your intelligence?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Bring predictive analytics, generative AI, and adaptive
                  automation into one coherent system. Get a tailored AI
                  orchestration blueprint from our intelligence team.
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

export default AIOrchestration;