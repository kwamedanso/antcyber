import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  MotionConfig,
  animate,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  LuZap,
  LuShieldCheck,
  LuGlobe,
  LuAward,
  LuLaptop,
  LuLayers,
  LuPlay,
  LuStar,
  LuArrowRight,
  LuArrowUpRight,
} from 'react-icons/lu';
import { IoBarChartOutline } from 'react-icons/io5';
import { FaRegCheckCircle, FaUsers } from 'react-icons/fa';
import styles from '../public/styles/Home.module.css';
import Footer from '../../components/Footer';
import Header from '../../components/Header';

/* ---------- Motion presets (outside the component so they are created once) ---------- */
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

/* ---------- Small helpers ---------- */

// Animated number that counts up when it scrolls into view
const CountUp = ({ to, suffix = '', duration = 1.8 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduce) {
      setValue(to);
      return undefined;
    }
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to, duration, reduce]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
};

// Cursor-following spotlight for cards (sets --mx / --my CSS variables)
const spotlight = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
};

// Scroll-reveal wrapper
const Reveal = ({ children, className, delay = 0, as = 'div' }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Tag>
  );
};

const Home = () => {
  useEffect(() => {
    document.title = 'Ant Cyber | Institutional AI & Digital Engineering';
  }, []);

  // Scroll progress bar + hero parallax
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);
  const glowYAlt = useTransform(scrollY, [0, 700], [0, -90]);

  // Hero showcase: scales up into place and the photo drifts as you scroll
  const reduceMotion = useReducedMotion();
  const showcaseRef = useRef(null);
  const { scrollYProgress: showcaseProgress } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'start 25%'],
  });
  const { scrollYProgress: showcaseTravel } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'end start'],
  });
  const showcaseScale = useTransform(showcaseProgress, [0, 1], [0.9, 1]);
  const imageY = useTransform(showcaseTravel, [0, 1], ['-6%', '6%']);

  const marqueeItems = [
    'Google Cloud',
    'AWS',
    'Auraicons',
    'Nexmark',
    'Logolaze',
    'Primeark',
  ];

  const services = [
    {
      number: '01',
      icon: LuLaptop,
      title: 'Web Development',
      description:
        'Responsive, user-centric websites built with modern frameworks to deliver performance and brand impact.',
    },
    {
      number: '02',
      icon: IoBarChartOutline,
      title: 'Data Analytics',
      description:
        'Transform raw data into actionable insights that drive smarter decisions and business innovation.',
    },
    {
      number: '03',
      icon: LuLayers,
      title: 'Cloud Architecture',
      description:
        'Strategic guidance to align your technology stack with long-term business objectives and security.',
    },
  ];

  const advantages = [
    'Tailored Solutions',
    'Scalable & Future-Ready',
    'Client-Centric Approach',
  ];

  const features = [
    {
      index: '01',
      title: 'Seamless Integration',
      description:
        'Committing to the highest standards in our products to ensure your stack works in perfect harmony.',
    },
    {
      index: '02',
      title: 'Insightful Analytics',
      description:
        'Continuously evolving to meet challenges and opportunities with data-backed strategies.',
    },
    {
      index: '03',
      title: 'Effortless Collaboration',
      description:
        'Focusing on long-term impact and positive change through open communication channels.',
    },
    {
      index: '04',
      title: 'Security & Compliance',
      description:
        'Institutional-grade security protocols baked into every line of code we write.',
    },
  ];

  const projects = [
    {
      category: 'Fintech',
      title: 'Banking Transformation',
      image:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
    },
    {
      category: 'HealthTech',
      title: 'HealthCore Portal',
      image:
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800',
    },
    {
      category: 'AI / ML',
      title: 'Neural Insight Engine',
      image:
        'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
  ];

  const testimonials = [
    {
      initials: 'SP',
      name: 'Simon Pullar',
      role: 'Regional Director - West Africa, Kortext',
      text: 'Their team exceeded our expectations in every way. From cloud migration to custom software, they delivered fast and stayed ahead of every challenge.',
    },
    {
      initials: 'GT',
      name: 'Ghana TVET Service',
      role: 'Human Resources Directorate, Ghana TVET Service',
      text: "They didn't just build us an ERP Web Application, they helped us rethink how our tech supports our customer journey. Truly professional and reliable.",
    },
    {
      initials: 'AA',
      name: 'Alle-AI Ltd.',
      role: 'Senior Software Engineer, Alle-AI Ltd.',
      text: 'The ongoing support has made a real impact on our daily operations. Our infrastructure is now more secure and scalable than ever.',
    },
  ];

  const blogPosts = [
    {
      date: 'Feb 12, 2024',
      title: 'Boost Productivity with Automation',
      description:
        'Discover how workflow automation and DevOps tools can streamline operations and save your team valuable time.',
      image:
        'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800',
    },
    {
      date: 'Feb 08, 2024',
      title: 'Securing Data in the Cloud',
      description:
        'Learn the best practices for protecting sensitive data in cloud environments, including encryption and compliance.',
      image:
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800',
    },
    {
      date: 'Jan 29, 2024',
      title: 'Choosing the Right Tech Stack',
      description:
        'Explore a strategic approach to selecting software, frameworks, and tools that align with your business goals.',
      image:
        'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800',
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

      <main className={styles.home}>
        {/* ================= HERO ================= */}
        <section className={styles.hero}>
          <div className={styles.heroBackdropGrid} aria-hidden="true" />
          <motion.div
            className={styles.heroGlow}
            style={{ y: glowY }}
            aria-hidden="true"
          />
          <motion.div
            className={styles.heroGlowAlt}
            style={{ y: glowYAlt }}
            aria-hidden="true"
          />
          <div className={styles.heroRings} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className={styles.heroContainer}>
            {/* Centered headline block */}
            <motion.div
              className={styles.heroContent}
              initial="hidden"
              animate="visible"
              variants={stagger(0.12, 0.05)}
            >
              <motion.div className={styles.heroPill} variants={fadeInUp}>
                <span className={styles.heroPillDot} />
                <span>Institutional AI & Digital Engineering</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>
                    Technology{' '}
                    <span className={styles.heroTitleLight}>meets</span>
                  </motion.span>
                </span>
                <span className={`${styles.titleLine} ${styles.titleLineAccent}`}>
                  <motion.span
                    className={styles.accentWrap}
                    variants={wordReveal}
                  >
                    <span className={styles.heroTitleAccent}>Opportunity.</span>
                    <svg
                      className={styles.swoosh}
                      viewBox="0 0 300 20"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M3 14 C 60 3, 130 3, 190 9 S 272 15, 297 5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        variants={{
                          hidden: { pathLength: 0 },
                          visible: {
                            pathLength: 1,
                            transition: { duration: 1.1, delay: 0.9, ease: EASE },
                          },
                        }}
                      />
                    </svg>
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                We bridge the gap between complexity and efficiency, ensuring
                every organization can thrive in a digital-first world.
              </motion.p>

              <motion.div className={styles.heroButtons} variants={fadeInUp}>
                <button type="button" className={styles.heroPrimary}>
                  <span>View Our Expertise</span>
                  <LuArrowRight size={18} className={styles.btnArrow} />
                </button>
                <button type="button" className={styles.heroSecondary}>
                  <span className={styles.playIconWrap}>
                    <LuPlay size={14} />
                  </span>
                  <span>See it in action</span>
                </button>
              </motion.div>
            </motion.div>

            {/* Full-width showcase: grows into place as you scroll */}
            <motion.div
              className={styles.showcaseWrap}
              ref={showcaseRef}
              initial={{ opacity: 0, y: 70 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.55, ease: EASE }}
            >
              <motion.div
                className={styles.showcase}
                style={reduceMotion ? undefined : { scale: showcaseScale }}
              >
                <div className={styles.showcaseMedia}>
                  <motion.img
                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1600"
                    className={styles.showcaseImage}
                    style={reduceMotion ? undefined : { y: imageY }}
                    alt="Analytics dashboard showing growth metrics"
                  />
                  <div className={styles.showcaseOverlay} />
                </div>

                <motion.div
                  className={styles.chipLayer}
                  initial="hidden"
                  animate="visible"
                  variants={stagger(0.14, 1.1)}
                >
                  <motion.div
                    className={`${styles.chip} ${styles.chipSecurity}`}
                    variants={cardVariants}
                  >
                    <div className={`${styles.chipFloat} ${styles.floatA}`}>
                      <span className={styles.securityIconBox}>
                        <span className={styles.securityPulse} aria-hidden="true" />
                        <LuShieldCheck size={22} />
                      </span>
                      <div>
                        <p className={styles.chipTitle}>Security first</p>
                        <p className={styles.chipText}>Compliance built in</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`${styles.chip} ${styles.chipProjects}`}
                    variants={cardVariants}
                  >
                    <div className={`${styles.chipFloat} ${styles.floatB}`}>
                      <div className={styles.chipIconRow}>
                        <span className={styles.chipIcon}>
                          <LuZap size={18} />
                        </span>
                        <LuArrowUpRight size={18} className={styles.chipCorner} />
                      </div>
                      <div className={styles.bentoMetric}>
                        <CountUp to={5} suffix="k+" />
                      </div>
                      <p className={styles.chipLabel}>
                        Projects delivered successfully
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`${styles.chip} ${styles.chipVelocity}`}
                    variants={cardVariants}
                  >
                    <div className={`${styles.chipFloat} ${styles.floatC}`}>
                      <span className={styles.bentoTag}>Success metrics</span>
                      <h3 className={styles.bentoTitle}>
                        <CountUp to={90} suffix="%" /> faster deployments
                      </h3>
                      <div className={styles.bentoBar} aria-hidden="true">
                        <motion.span
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 0.9 }}
                          transition={{ duration: 1.6, delay: 1.6, ease: EASE }}
                        />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    className={`${styles.chip} ${styles.chipGlobal}`}
                    variants={cardVariants}
                  >
                    <div className={`${styles.chipFloat} ${styles.floatD}`}>
                      <span className={styles.globeIcon}>
                        <span className={styles.globeOrbit} aria-hidden="true" />
                        <LuGlobe size={22} />
                      </span>
                      <div>
                        <h4 className={styles.globeTitle}>Global Infrastructure</h4>
                        <p className={styles.globeText}>
                          Supporting institutions in 24 countries.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Trusted By Marquee */}
            <Reveal className={styles.marqueeSection}>
              <p className={styles.marqueeLabel}>Backed by the best</p>
              <div className={styles.marqueeWrapper}>
                <div className={styles.marquee}>
                  <div className={styles.marqueeContent}>
                    {marqueeItems.map((item) => (
                      <span key={item} className={styles.marqueeItem}>
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className={styles.marqueeContent} aria-hidden="true">
                    {marqueeItems.map((item) => (
                      <span key={item} className={styles.marqueeItem}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= ABOUT ================= */}
        <section className={styles.aboutSection}>
          <div className={styles.container}>
            <div className={styles.aboutGrid}>
              <Reveal className={styles.aboutContent}>
                <span className={styles.sectionTag}>About Ant Cyber</span>
                <h2 className={styles.sectionTitle}>
                  Engineering the next digital frontier.
                </h2>
                <p className={styles.bodyLarge}>
                  Ant Cyber was founded on a singular principle: that high-tier
                  digital engineering should be accessible to organizations
                  regardless of scale. We combine technical rigor with creative
                  strategy to build systems that don't just solve today's
                  problems but anticipate tomorrow's challenges.
                </p>
                <div className={styles.missionGrid}>
                  <div className={styles.missionCard} onMouseMove={spotlight}>
                    <span className={styles.missionIndex}>01</span>
                    <h3 className={styles.missionTitle}>Our Mission</h3>
                    <p className={styles.missionText}>
                      To empower institutional growth through resilient,
                      AI-driven digital ecosystems.
                    </p>
                  </div>
                  <div className={styles.missionCard} onMouseMove={spotlight}>
                    <span className={styles.missionIndex}>02</span>
                    <h3 className={styles.missionTitle}>Our Vision</h3>
                    <p className={styles.missionText}>
                      To be the global benchmark for secure and ethical digital
                      infrastructure.
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal className={styles.aboutRight} delay={0.15}>
                <div className={styles.excellenceSection}>
                  <h3 className={styles.excellenceTitle}>
                    A Legacy of Excellence
                  </h3>
                  <p className={styles.excellenceText}>
                    Our multidisciplinary team brings decades of combined
                    experience across cybersecurity, neural networks, and
                    scalable architecture. We operate at the intersection of
                    innovation and stability.
                  </p>
                </div>

                <div className={styles.featureList}>
                  <div className={styles.featureItem}>
                    <div className={styles.featureIcon}>
                      <FaUsers size={22} />
                    </div>
                    <div>
                      <h4 className={styles.featureTitle}>
                        Human-Centric Tech
                      </h4>
                      <p className={styles.featureText}>
                        We believe technology is a tool for human progress,
                        which is why our UX teams work alongside our data
                        scientists.
                      </p>
                    </div>
                  </div>

                  <div className={styles.featureItem}>
                    <div className={`${styles.featureIcon} ${styles.darkIcon}`}>
                      <LuAward size={22} />
                    </div>
                    <div>
                      <h4 className={styles.featureTitle}>Standard Bearers</h4>
                      <p className={styles.featureText}>
                        Setting the pace in industry compliance and ethical AI
                        implementations across the globe.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= WHO WE ARE ================= */}
        <section className={styles.whoWeAre}>
          <div className={styles.container}>
            <div className={styles.whoWeAreGrid}>
              <motion.div
                className={styles.whoWeAreImage}
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <div className={styles.imageFrame}>
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200"
                    alt="The Ant Cyber team collaborating"
                    loading="lazy"
                  />
                </div>
                <motion.div
                  className={styles.experienceBadge}
                  initial={{ opacity: 0, scale: 0.8, rotate: -6 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
                >
                  <span className={styles.experienceNumber}>
                    <CountUp to={6} suffix="y" />
                  </span>
                  <p className={styles.experienceText}>Industry Experience</p>
                </motion.div>
              </motion.div>

              <Reveal className={styles.whoWeAreContent} delay={0.1}>
                <span className={styles.sectionTag}>Who we are</span>
                <h2 className={styles.sectionTitle}>
                  Making software better for everyone.
                </h2>
                <p className={styles.bodyLarge}>
                  What began as a vision to simplify business operations has
                  grown into a platform trusted by teams worldwide. From our
                  humble beginnings to becoming a leader in SaaS innovation, our
                  journey has been fueled by passion, collaboration, and a
                  relentless drive to make a difference.
                </p>
                <p className={styles.bodyLarge}>
                  Our goal is to simplify complex processes, enabling businesses
                  to focus on what matters most—their goals and customers.
                </p>
                <div className={styles.statsGrid}>
                  <div className={styles.statBox}>
                    <span className={styles.statNumber}>
                      <CountUp to={95} suffix="%" />
                    </span>
                    <p className={styles.statLabel}>Client Satisfaction</p>
                  </div>
                  <div className={styles.statBox}>
                    <span className={styles.statNumber}>
                      <CountUp to={5} suffix="k+" />
                    </span>
                    <p className={styles.statLabel}>Total Deployments</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= SERVICES ================= */}
        <section className={styles.servicesSection}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Expertise</span>
              <h2 className={styles.sectionTitle}>
                Solutions built to accelerate your growth.
              </h2>
            </Reveal>

            <motion.div
              className={styles.servicesGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.05)}
            >
              {services.map((service) => (
                <motion.div
                  key={service.title}
                  className={styles.serviceCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <div className={styles.serviceCardTop}>
                    <div className={styles.serviceIconWrap}>
                      <service.icon size={26} />
                    </div>
                    <span className={styles.serviceNumber}>
                      {service.number}
                    </span>
                  </div>
                  <h3 className={styles.serviceTitle}>{service.title}</h3>
                  <p className={styles.serviceDescription}>
                    {service.description}
                  </p>
                  <a href="#" className={styles.serviceLink}>
                    <span>Learn more</span>
                    <LuArrowRight size={16} />
                  </a>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= WHY CHOOSE US ================= */}
        <section className={styles.whyChooseUs}>
          <div className={styles.container}>
            <div className={styles.whyChooseUsGrid}>
              <Reveal className={styles.whyChooseUsLeft}>
                <span className={styles.sectionTag}>Advantages</span>
                <h2 className={styles.sectionTitle}>
                  Built on trust, driven by results.
                </h2>
                <div className={styles.advantageList}>
                  {advantages.map((advantage) => (
                    <div key={advantage} className={styles.advantageItem}>
                      <div className={styles.checkIconWrap}>
                        <FaRegCheckCircle size={18} />
                      </div>
                      <span className={styles.advantageText}>{advantage}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <motion.div
                className={styles.whyChooseUsRight}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={stagger(0.1, 0.1)}
              >
                {features.map((feature) => (
                  <motion.div
                    key={feature.index}
                    className={styles.featureCard}
                    variants={cardVariants}
                    onMouseMove={spotlight}
                  >
                    <span className={styles.featureCardIndex}>
                      {feature.index}
                    </span>
                    <h3 className={styles.featureCardTitle}>{feature.title}</h3>
                    <p className={styles.featureCardText}>
                      {feature.description}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= WORK ================= */}
        <section className={styles.workSection}>
          <div className={styles.container}>
            <div className={styles.splitHeader}>
              <Reveal className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Work showcase</span>
                <h2 className={styles.sectionTitle}>Selected projects.</h2>
              </Reveal>
              <button type="button" className={styles.outlineButton}>
                <span>View all work</span>
                <LuArrowUpRight size={16} />
              </button>
            </div>

            <motion.div
              className={styles.workGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.14, 0.05)}
            >
              {projects.map((project) => (
                <motion.article
                  key={project.title}
                  className={styles.workCard}
                  variants={cardVariants}
                >
                  <div className={styles.workImage}>
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                    />
                    <div className={styles.workImageOverlay} />
                    <div className={styles.workArrowBadge}>
                      <LuArrowUpRight size={18} />
                    </div>
                  </div>
                  <div className={styles.workMeta}>
                    <span className={styles.workCategory}>
                      {project.category}
                    </span>
                    <h3 className={styles.workCardTitle}>{project.title}</h3>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= TESTIMONIALS ================= */}
        <section className={styles.testimonialsSection}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Testimonials</span>
              <h2 className={styles.sectionTitle}>
                Trusted by industry leaders.
              </h2>
            </Reveal>

            <motion.div
              className={styles.testimonialsGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.05)}
            >
              {testimonials.map((t) => (
                <motion.figure
                  key={t.name}
                  className={styles.testimonialCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <div>
                    <div className={styles.stars} aria-label="5 out of 5 stars">
                      {[...Array(5)].map((_, i) => (
                        <LuStar key={i} size={15} className={styles.starIcon} />
                      ))}
                    </div>
                    <blockquote className={styles.testimonialText}>
                      “{t.text}”
                    </blockquote>
                  </div>
                  <figcaption className={styles.testimonialAuthor}>
                    <div className={styles.authorAvatar}>{t.initials}</div>
                    <div>
                      <h5 className={styles.authorName}>{t.name}</h5>
                      <p className={styles.authorRole}>{t.role}</p>
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= BLOG ================= */}
        <section className={styles.blogSection}>
          <div className={styles.container}>
            <div className={styles.splitHeader}>
              <Reveal className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Journal</span>
                <h2 className={styles.sectionTitle}>Insights & updates.</h2>
              </Reveal>
              <a href="#" className={styles.blogLink}>
                <span>Read the blog</span>
                <LuArrowUpRight size={15} />
              </a>
            </div>

            <motion.div
              className={styles.blogGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.05)}
            >
              {blogPosts.map((post) => (
                <motion.article
                  key={post.title}
                  className={styles.blogCard}
                  variants={cardVariants}
                >
                  <div className={styles.blogImage}>
                    <img src={post.image} alt={post.title} loading="lazy" />
                  </div>
                  <div className={styles.blogBody}>
                    <span className={styles.blogDate}>{post.date}</span>
                    <h3 className={styles.blogPostTitle}>{post.title}</h3>
                    <p className={styles.blogDescription}>{post.description}</p>
                    <a href="#" className={styles.blogReadMore}>
                      <span>Read more</span>
                      <LuArrowRight size={14} />
                    </a>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className={styles.ctaSection}>
          <div className={styles.container}>
            <motion.div
              className={styles.ctaCard}
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <div className={styles.ctaGridPattern} aria-hidden="true" />
              <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>
                  Ready to take your business to the next level?
                </h2>
                <p className={styles.ctaSubtitle}>
                  With years of hands-on experience in SaaS development, cloud
                  architecture, and enterprise IT services, we empower
                  businesses to thrive.
                </p>
                <div className={styles.ctaButtons}>
                  <button type="button" className={styles.ctaPrimary}>
                    <span>Get a free consultation</span>
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </button>
                  <button type="button" className={styles.ctaSecondary}>
                    Our services
                  </button>
                </div>
              </div>
              <div className={styles.ctaDecoration} aria-hidden="true" />
              <div className={styles.ctaDecorationSecondary} aria-hidden="true" />
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </MotionConfig>
  );
};

export default Home;