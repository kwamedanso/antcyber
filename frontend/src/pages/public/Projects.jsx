import React, { useEffect } from 'react';
import { motion, MotionConfig, useScroll, useSpring, useTransform } from 'framer-motion';
import { LuArrowRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import styles from '../public/styles/Projects.module.css';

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

const wordReveal = {
  hidden: { y: '110%' },
  visible: { y: 0, transition: { duration: 0.9, ease: EASE } },
};

/* ---------- Content ---------- */
const projects = [
  {
    id: '01',
    tag: 'AI & Analytics',
    title: 'Multi-Model AI Comparison',
    description:
      'Our proprietary AI solution allowing real-time comparison of outputs from multiple models to empower smarter decision-making. We built this to solve the "black box" problem in institutional AI adoption.',
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'Discover Solution',
    reverse: false,
    buttonBg: 'accent',
  },
  {
    id: '02',
    tag: 'Education',
    title: 'Institutional Digital Shift',
    description:
      'Bridging the digital divide by implementing scalable LMS platforms and AI-powered learning analytics that provide educators with unprecedented insight into student engagement and success metrics.',
    image:
      'https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'View Case Study',
    reverse: true,
    buttonBg: 'dark',
  },
  {
    id: '03',
    tag: 'HealthTech',
    title: 'Clinical Training Ecosystem',
    description:
      'A comprehensive CPD ecosystem designed for medical practitioners. We utilize virtual simulations and automated certification tracking to ensure professional standards are met with zero friction.',
    image:
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'Learn More',
    reverse: false,
    buttonBg: 'accent',
  },
  {
    id: '04',
    tag: 'Strategic Integration',
    title: 'Kortext Digital Services',
    description:
      'Collaborating on specialized digital services that distribute interactive academic resources globally. Our focus remains on the seamless integration of AI within the digital reading experience.',
    image:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'Case Details',
    reverse: true,
    buttonBg: 'dark',
  },
  {
    id: '05',
    tag: 'Training',
    title: 'AI Governance Training',
    description:
      'Empowering C-suite executives with the technical and ethical governance frameworks required to manage predictive analytics and Generative AI at scale.',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'Program Info',
    reverse: false,
    buttonBg: 'accent',
  },
  {
    id: '06',
    tag: 'Consulting',
    title: 'Infrastructure Audit',
    description:
      'A rigorous approach to infrastructure health. We conduct deep-dive audits into existing digital ecosystems to ensure they are ready for future AI deployments and high-traffic loads.',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200',
    ctaText: 'Request Audit',
    reverse: true,
    buttonBg: 'dark',
  },
];

/* ---------- Project section ---------- */
const ProjectSection = ({ project }) => {
  const imageVariants = {
    hidden: { scale: 1 },
    visible: { scale: 1.05, transition: { duration: 1.2, ease: EASE } },
  };

  return (
    <section className={`${styles.projectSection} ${project.reverse ? styles.reverse : ''}`}>
      <div className={styles.stickyVisual}>
        <motion.div
          className={styles.visualContainer}
          variants={imageVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.3 }}
        >
          <img src={project.image} alt={project.title} />
          <div className={styles.imageOverlay} aria-hidden="true" />
        </motion.div>
      </div>

      <motion.div
        className={styles.projectContent}
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
      >
        <div className={styles.projectMeta}>
          <span className={styles.projectNumber}>{project.id}</span>
          <span className={styles.tagPill}>{project.tag}</span>
        </div>

        <h2 className={styles.projectTitle}>{project.title}</h2>
        <p className={styles.projectDescription}>{project.description}</p>

        <Link to={`/projects/${project.id}`} className={styles.projectLink}>
          <div className={`${styles.linkIcon} ${styles[`linkIconBg${project.buttonBg}`]}`}>
            <LuArrowRight size={20} className={styles.btnArrow} />
          </div>
          <span className={styles.linkText}>{project.ctaText}</span>
        </Link>
      </motion.div>
    </section>
  );
};

/* ---------- Page ---------- */
const Projects = () => {
  useEffect(() => {
    document.title = 'Our Projects | Ant Cyber Engineering Limited';
  }, []);

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div className={styles.progressBar} style={{ scaleX: progress }} aria-hidden="true" />

      <main className={styles.projects}>
        {/* ================= HERO ================= */}
        <section className={styles.hero}>
          <div className={styles.heroBackdropGrid} aria-hidden="true" />
          <motion.div className={styles.heroGlow} style={{ y: glowY }} aria-hidden="true" />

          <div className={styles.heroContainer}>
            <motion.div
              className={styles.heroContent}
              initial="hidden"
              animate="visible"
              variants={stagger(0.12, 0.05)}
            >
              <motion.div className={styles.heroPill} variants={fadeInUp}>
                <span className={styles.heroPillDot} />
                <span>Portfolio</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>Impactful tech</motion.span>
                </span>
                <span className={styles.titleLine}>
                  <motion.span className={styles.heroTitleAccent} variants={wordReveal}>
                    built for change.
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                Explore our track record of implementing cutting-edge technology in the Health
                and Education sectors. Our projects range from proprietary AI platforms to
                specialized professional development tools.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* ================= STICKY PROJECT SHOWCASE ================= */}
        <div className={styles.projectsContainer}>
          {projects.map((project) => (
            <ProjectSection key={project.id} project={project} />
          ))}
        </div>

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
                <h2 className={styles.ctaTitle}>Have a project in mind?</h2>
                <p className={styles.ctaSubtitle}>
                  Let&apos;s collaborate to implement cutting-edge AI and digital solutions for
                  your organization.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    Start a Conversation
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/about" className={styles.ctaSecondary}>
                    About Us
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

export default Projects;