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
  LuSprout,
  LuWallet,
  LuStore,
  LuCheck,
  LuArrowRight,
  LuScanLine,
  LuTrendingUp,
  LuCloudSun,
  LuHouse,
  LuChartLine,
  LuUser,
} from 'react-icons/lu';
import styles from './styles/AgriTech.module.css';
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

const AgriTech = () => {
  useEffect(() => {
    document.title = 'AgriTech Solutions | Ant Cyber';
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
      icon: LuScanLine,
      iconBg: 'accent',
      title: 'AI Crop Monitoring',
      description:
        'Farmers snap a photo; our vision models detect pest damage, disease patterns, and nutrient deficiencies in seconds — then prescribe a treatment plan in their local language.',
      features: [
        'Photo-Based Diagnosis',
        'Pest & Disease Detection',
        'Localized Advisory',
      ],
    },
    {
      icon: LuStore,
      iconBg: 'dark',
      title: 'Market Access Platform',
      description:
        'A mobile marketplace that connects smallholder farmers directly to buyers, cooperatives, and aggregators — with live commodity prices and verified transaction records.',
      features: [
        'Direct Buyer Matching',
        'Live Commodity Prices',
        'Verified Transactions',
      ],
    },
    {
      icon: LuWallet,
      iconBg: 'accent',
      title: 'Inclusive Finance Tools',
      description:
        'Integrated mobile money, digital wallets, and AI-driven credit scoring that lets farmers with no formal credit history access loans, insurance, and savings products.',
      features: [
        'Mobile Money Integration',
        'AI Credit Scoring',
        'Micro-Insurance Access',
      ],
    },
  ];

  const roadmapPhases = [
    {
      phase: '01',
      title: 'Field Discovery',
      description:
        'We map farming communities, cooperatives, and buyer networks — understanding local crops, languages, and financial habits.',
      progress: '25%',
    },
    {
      phase: '02',
      title: 'Platform Design',
      description:
        'We architect a low-bandwidth, multilingual mobile experience designed for first-time smartphone users in rural areas.',
      progress: '50%',
    },
    {
      phase: '03',
      title: 'Deploy & Train',
      description:
        'On-the-ground training with community agents, offline-capable tools, and rapid onboarding for farmers, cooperatives, and buyers.',
      progress: '75%',
    },
    {
      phase: '04',
      title: 'Scale & Iterate',
      description:
        'Continuous feedback loops from real usage, AI model retraining on local data, and expansion to new crops and regions.',
      progress: '100%',
    },
  ];

  const caseStudies = [
    {
      client: 'Smallholder Cooperatives, Ghana',
      title: 'Farmer-to-Market Mobile Platform',
      description:
        'Deployed a mobile platform connecting over a thousand smallholder farmers to verified buyers — with AI-driven crop diagnosis and integrated mobile money payouts eliminating the middleman markup.',
    },
    {
      client: 'Regional Agri-Finance Partner',
      title: 'AI Credit Scoring for Rural Farmers',
      description:
        'Built an alternative credit-scoring engine that uses mobile transaction history, crop yield predictions, and weather data to extend micro-loans to farmers previously excluded from formal credit.',
    },
  ];

  const techTags = [
    'On-Device AI',
    'Mobile Money APIs',
    'Satellite Imagery',
    'Offline-First',
  ];

  const phoneCrop = {
    status: 'Healthy',
    crop: 'Maize',
    confidence: '94%',
    advisory: 'No action needed',
  };

  const marketPrices = [
    { commodity: 'Maize', price: 'GH₵ 4.20', change: '+3.2%', up: true },
    { commodity: 'Cassava', price: 'GH₵ 2.85', change: '-1.1%', up: false },
    { commodity: 'Cocoa', price: 'GH₵ 12.40', change: '+5.8%', up: true },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.agri}>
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
                  <span>Agricultural Intelligence</span>
                </motion.div>

                <h1 className={styles.heroTitle}>
                  <span className={styles.titleLine}>
                    <motion.span variants={wordReveal}>
                      Smarter Farming,
                    </motion.span>
                  </span>
                  <span className={styles.titleLine}>
                    <motion.span
                      className={styles.heroTitleAccent}
                      variants={wordReveal}
                    >
                      Fairer Markets.
                    </motion.span>
                  </span>
                </h1>

                <motion.p
                  className={styles.heroSubtitle}
                  variants={fadeInUp}
                >
                  Specialized mobile platforms connecting farmers to markets.
                  We use AI for crop monitoring and inclusive financial tool
                  integration — built for low-bandwidth, multilingual, and
                  first-time smartphone users.
                </motion.p>

                <motion.div className={styles.techTags} variants={fadeInUp}>
                  {techTags.map((tag, index) => (
                    <span key={index} className={styles.techTag}>
                      {tag}
                    </span>
                  ))}
                </motion.div>
              </motion.div>

              {/* ---------- Farmer Mobile App Preview ---------- */}
              <motion.div
                className={styles.phoneWrap}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
              >
                <div className={styles.phoneGlow} aria-hidden="true" />

                <div className={styles.phone}>
                  {/* Notch + status */}
                  <div className={styles.phoneTop}>
                    <span className={styles.phoneTime}>9:41</span>
                    <span className={styles.phoneNotch} aria-hidden="true" />
                    <div className={styles.phoneIcons}>
                      <span className={styles.signalBar} />
                      <span className={styles.signalBar} />
                      <span className={styles.signalBar} />
                    </div>
                  </div>

                  {/* App header */}
                  <div className={styles.appHeader}>
                    <div>
                      <p className={styles.appGreeting}>Good morning</p>
                      <p className={styles.appName}>Akosua Mensah</p>
                    </div>
                    <span className={styles.appAvatar}>
                      <LuUser size={14} />
                    </span>
                  </div>

                  {/* Weather strip */}
                  <div className={styles.weatherStrip}>
                    <LuCloudSun size={16} className={styles.weatherIcon} />
                    <span className={styles.weatherText}>
                      Kumasi · 28°C · Clear
                    </span>
                  </div>

                  {/* Crop scan card */}
                  <div className={styles.cropCard}>
                    <div className={styles.cropHeader}>
                      <span className={styles.cropBadge}>
                        <LuScanLine size={11} />
                        Crop Scan
                      </span>
                      <span className={styles.cropHealthy}>
                        ● {phoneCrop.status}
                      </span>
                    </div>
                    <div className={styles.cropBody}>
                      <div className={styles.cropScanArea} aria-hidden="true">
                        <span className={styles.scanLine} />
                        <LuSprout size={28} className={styles.cropPlant} />
                      </div>
                      <div className={styles.cropMeta}>
                        <p className={styles.cropName}>{phoneCrop.crop}</p>
                        <p className={styles.cropConfidence}>
                          {phoneCrop.confidence} confidence
                        </p>
                        <p className={styles.cropAdvisory}>
                          {phoneCrop.advisory}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Market prices */}
                  <div className={styles.marketCard}>
                    <div className={styles.marketHeader}>
                      <span className={styles.marketTitle}>
                        Market Prices
                      </span>
                      <LuTrendingUp size={13} className={styles.marketIcon} />
                    </div>
                    <ul className={styles.marketList}>
                      {marketPrices.map((item, i) => (
                        <li key={i} className={styles.marketRow}>
                          <span className={styles.marketName}>
                            {item.commodity}
                          </span>
                          <span className={styles.marketPrice}>
                            {item.price}
                          </span>
                          <span
                            className={`${styles.marketChange} ${
                              item.up
                                ? styles.marketUp
                                : styles.marketDown
                            }`}
                          >
                            {item.change}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Wallet card */}
                  <div className={styles.walletCard}>
                    <div className={styles.walletLeft}>
                      <span className={styles.walletLabel}>
                        Wallet Balance
                      </span>
                      <span className={styles.walletAmount}>GH₵ 1,240.50</span>
                    </div>
                    <span className={styles.walletIconWrap}>
                      <LuWallet size={16} />
                    </span>
                  </div>

                  {/* Bottom nav */}
                  <div className={styles.appNav}>
                    <span className={`${styles.navItem} ${styles.navActive}`}>
                      <LuHouse size={16} />
                    </span>
                    <span className={styles.navItem}>
                      <LuScanLine size={16} />
                    </span>
                    <span className={styles.navItem}>
                      <LuChartLine size={16} />
                    </span>
                    <span className={styles.navItem}>
                      <LuWallet size={16} />
                    </span>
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
                From the soil to the sale.
              </h2>
              <p className={styles.sectionSubtitle}>
                A single mobile platform that helps farmers grow more, earn
                more, and access the financial tools they&apos;ve been excluded
                from.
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
                From Field to Platform
              </h2>
              <p className={styles.sectionSubtitle}>
                A four-phase rollout grounded in the realities of rural
                connectivity, language diversity, and first-time smartphone use.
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
              <h2 className={styles.sectionTitle}>Harvests in Action.</h2>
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
                  Ready to empower your farming network?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Whether you&apos;re a cooperative, agri-lender, or ministry of
                  agriculture — we&apos;ll help you build the mobile and AI tools
                  that connect farmers to fairer markets.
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

export default AgriTech;