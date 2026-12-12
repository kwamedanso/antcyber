import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  LuCpu,
  LuShieldCheck,
  LuDatabase,
  LuCode,
  LuSprout,
  LuHeartPulse,
  LuUsers,
  LuLandmark,
  LuGraduationCap,
  LuBanknote,
  LuCloud,
  LuServer,
  LuTerminal,
  LuZap,
  LuBox,
  LuCheck,
  LuArrowRight,
  LuArrowUpRight,
  LuPlus,
} from 'react-icons/lu';
import styles from '../public/styles/Services.module.css';
import Header from '../../components/Header';
import Footer from '../../components/Footer';

/* ---------- Motion presets ---------- */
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
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.65, ease: EASE } },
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

const Reveal = ({ children, className, delay = 0 }) => (
  <motion.div
    className={className}
    variants={fadeInUp}
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT}
    transition={delay ? { delay } : undefined}
  >
    {children}
  </motion.div>
);

/* ---------- Content ---------- */
const services = [
  {
    id: 'ai',
    icon: LuCpu,
    title: 'AI Orchestration',
    description:
      "We don't just implement AI; we orchestrate it. From predictive analytics for supply chains to automated customer engagement, we build systems that learn and adapt.",
    features: ['Predictive Insights', 'NLP & Chatbot Systems', 'Workflow Automation'],
    bestFor: 'Teams spending too much time on manual reporting and repetitive workflows.',
    to: '/services/ai',
    cta: 'Talk to us about AI',
  },
  {
    id: 'security',
    icon: LuShieldCheck,
    title: 'Cybersecurity',
    description:
      'Protecting your digital assets with rigorous testing and compliance. We align with global standards like NIST and OWASP to ensure your data remains your own.',
    features: ['Penetration Testing', 'Security Audits', 'Risk Assessment'],
    bestFor: 'Organizations preparing for an audit or handling sensitive data.',
    to: '/services/cloud-cybersecurity',
    cta: 'Explore cloud & cybersecurity',
  },
  {
    id: 'erp',
    icon: LuDatabase,
    title: 'ERP & Infrastructure',
    description:
      'Custom-built resource planning tools that manage your HR, payroll, and logistics in one unified dashboard, designed for operational excellence.',
    features: ['Custom HR Systems', 'Automated Payroll', 'Cloud Infrastructure'],
    bestFor: 'Institutions running HR, payroll or logistics across disconnected tools.',
    to: '/services/erp-infrastructure',
    cta: 'Talk to us about ERP',
  },
  {
    id: 'web',
    icon: LuCode,
    title: 'Web Engineering',
    description:
      'Responsive, user-centric websites and web applications built with modern frameworks to deliver performance and brand impact.',
    features: ['Responsive Websites', 'Web Applications', 'Modern Frameworks'],
    bestFor: 'Brands and institutions that need a fast, credible, easy-to-manage web presence.',
    to: '/services/web-engineering',
    cta: 'Explore web development',
  },
  {
    id: 'agri',
    icon: LuSprout,
    title: 'AgriTech Solutions',
    description:
      'Specialized mobile platforms connecting farmers to markets. We use AI for crop monitoring and inclusive financial tool integration.',
    features: ['Farmer Portals', 'Supply Chain Tracking', 'AI Yield Prediction'],
    bestFor: 'Agribusinesses and programmes that reach farmers primarily on mobile.',
    to: '/services/agritech',
    cta: 'Talk to us about AgriTech',
  },
  {
    id: 'health',
    icon: LuHeartPulse,
    title: 'Health & EdTech',
    description:
      'Scaling health diagnostics and digital libraries. We build platforms that make education and healthcare accessible anywhere.',
    features: ['E-Learning Platforms', 'Diagnostic Tools', 'Data Interoperability'],
    bestFor: 'Health and education bodies scaling digital delivery to more people.',
    to: '/services/health-edtech',
    cta: 'Talk to us about Health & EdTech',
  },
  {
    id: 'strategy',
    icon: LuUsers,
    title: 'Tech Strategy',
    description:
      'Expert consulting on digital governance, technology maturity, and executive leadership to ensure your digital roadmap is sound.',
    features: ['Digital Governance', 'Capacity Building', 'CIO Advisory'],
    bestFor: 'Leadership teams planning or re-planning a digital roadmap.',
    to: '/services/tech-strategy',
    cta: 'Talk to us about strategy',
  },
];

const industries = [
  { icon: LuLandmark, title: 'Public sector', text: 'HR, land administration and revenue platforms for government bodies.' },
  { icon: LuGraduationCap, title: 'Education', text: 'E-payment, e-learning and digital library platforms.' },
  { icon: LuHeartPulse, title: 'Healthcare', text: 'Learning platforms and diagnostic tools for health institutions.' },
  { icon: LuSprout, title: 'Agriculture', text: 'Mobile-first tools that connect farmers to markets.' },
  { icon: LuBanknote, title: 'Fintech', text: 'Secure payment and wallet integrations with banks and mobile money.' },
];

const processSteps = [
  {
    title: 'Discovery & audit',
    description:
      'We begin by understanding your current ecosystem, identifying gaps, and defining clear KPIs for transformation.',
  },
  {
    title: 'Architect & design',
    description:
      'Our team builds scalable, human-centered blueprints that prioritize security and user inclusivity.',
  },
  {
    title: 'Agile deployment',
    description:
      'Rapid implementation with continuous feedback loops ensuring the final product exceeds expectations.',
  },
  {
    title: 'Support & evolve',
    description:
      'Ongoing monitoring, training and improvements so your platform keeps pace with your organization.',
  },
];

const featuredWork = [
  {
    client: 'Ghana TVET Service',
    title: 'Human Resources Management Information System',
    description: 'An HRMIS that improves human resource management efficiency across the service.',
  },
  {
    client: 'Ministry of Education, Ghana',
    title: 'E-Payment Platform for Teachers',
    description: 'Digital wallets integrating banks and mobile money for allowance payments.',
  },
  {
    client: 'Alle-AI Ltd, UK',
    title: 'AI Comparison Platform',
    description: 'A generative AI output comparison tool for research and enterprise innovation.',
  },
];

const techGroups = [
  { label: 'Cloud', items: [{ name: 'Google Cloud', icon: LuCloud }, { name: 'AWS', icon: LuServer }] },
  { label: 'Frontend', items: [{ name: 'React', icon: LuCode }] },
  { label: 'Backend', items: [{ name: 'Python', icon: LuTerminal }, { name: 'FastAPI', icon: LuZap }] },
  { label: 'Data', items: [{ name: 'PostgreSQL', icon: LuBox }] },
];

const faqs = [
  {
    q: 'How do we get started?',
    a: 'Every engagement begins with a discovery and audit. We review your current systems, agree on clear goals and KPIs, and only then propose an approach, so you know what to expect before committing.',
  },
  {
    q: 'Can you work with the systems we already use?',
    a: 'Yes. Our ERP, automation and platform work is designed to integrate with your existing ecosystem rather than replace it unnecessarily.',
  },
  {
    q: 'Which security standards do you follow?',
    a: 'Our security work is aligned with global standards such as NIST and OWASP, covering penetration testing, audits and risk assessment.',
  },
  {
    q: 'Do you provide support after launch?',
    a: 'Yes. Ongoing support is part of how we work, covering monitoring, training and continuous improvement after go-live.',
  },
  {
    q: 'Where do you operate?',
    a: 'We have teams in Ghana and the UK, with a US contact line, and support organizations across Africa and the United Kingdom.',
  },
];

const capabilityMarquee = services.map((s) => s.title);

const Services = () => {
  const [activeId, setActiveId] = useState(services[0].id);
  const [openFaq, setOpenFaq] = useState(0);
  const tabRefs = useRef({});
  const processRef = useRef(null);

  const active = services.find((s) => s.id === activeId);

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  const { scrollYProgress: processProgress } = useScroll({
    target: processRef,
    offset: ['start 75%', 'end 60%'],
  });
  const lineScale = useSpring(processProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  useEffect(() => {
    document.title = 'Our Services | Ant Cyber Engineering Limited';
  }, []);

  // Arrow-key navigation for the service tabs
  const onTabKeyDown = (e, index) => {
    const last = services.length - 1;
    let next;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;
    e.preventDefault();
    const id = services[next].id;
    setActiveId(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div className={styles.progressBar} style={{ scaleX: progress }} aria-hidden="true" />

      <main className={styles.services}>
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
                <span>Our expertise</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>Digital solutions</motion.span>
                </span>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>crafted for</motion.span>{' '}
                  <motion.span className={styles.heroTitleAccent} variants={wordReveal}>
                    scale.
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                From AI orchestration to robust cybersecurity, we provide the technical foundations
                that empower organizations across Africa and the UK.
              </motion.p>

              <motion.div className={styles.heroButtons} variants={fadeInUp}>
                <a href="#explorer" className={styles.heroPrimary}>
                  <span>Explore our services</span>
                  <LuArrowRight size={18} className={styles.btnArrow} />
                </a>
                <Link to="/contact" className={styles.heroSecondary}>
                  Talk to our team
                </Link>
              </motion.div>
            </motion.div>

            <Reveal className={styles.marqueeSection}>
              <div className={styles.marqueeWrapper}>
                <div className={styles.marquee}>
                  {[0, 1].map((copy) => (
                    <div
                      key={copy}
                      className={styles.marqueeContent}
                      aria-hidden={copy === 1 ? 'true' : undefined}
                    >
                      {capabilityMarquee.map((item) => (
                        <span key={item} className={styles.marqueeItem}>
                          {item}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= SERVICE EXPLORER ================= */}
        <section className={styles.explorerSection} id="explorer">
          <div className={styles.container}>
            <Reveal className={styles.sectionHeader}>
              <span className={styles.sectionTag}>What we do</span>
              <h2 className={styles.sectionTitle}>Seven ways we help you move faster.</h2>
              <p className={styles.sectionSubtitle}>
                Pick a service to see what we build, what's included and who it's for.
              </p>
            </Reveal>

            <Reveal className={styles.explorer}>
              <div className={styles.tabList} role="tablist" aria-label="Services" aria-orientation="vertical">
                {services.map((service, index) => {
                  const isActive = service.id === activeId;
                  return (
                    <button
                      key={service.id}
                      ref={(el) => {
                        tabRefs.current[service.id] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${service.id}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${service.id}`}
                      tabIndex={isActive ? 0 : -1}
                      className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
                      onClick={() => setActiveId(service.id)}
                      onKeyDown={(e) => onTabKeyDown(e, index)}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="service-tab-indicator"
                          className={styles.tabIndicator}
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className={styles.tabIcon}>
                        <service.icon size={18} />
                      </span>
                      <span className={styles.tabLabel}>{service.title}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.panelWrap}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.id}
                    id={`panel-${active.id}`}
                    role="tabpanel"
                    aria-labelledby={`tab-${active.id}`}
                    className={styles.panel}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <div className={styles.panelGrid} aria-hidden="true" />
                    <div className={styles.panelGlow} aria-hidden="true" />

                    <div className={styles.panelContent}>
                      <div className={styles.panelIcon}>
                        <active.icon size={30} />
                      </div>
                      <h3 className={styles.panelTitle}>{active.title}</h3>
                      <p className={styles.panelDescription}>{active.description}</p>

                      <ul className={styles.featureList}>
                        {active.features.map((feature) => (
                          <li key={feature} className={styles.featureItem}>
                            <span className={styles.featureCheck}>
                              <LuCheck size={14} />
                            </span>
                            {feature}
                          </li>
                        ))}
                      </ul>

                      <p className={styles.bestFor}>
                        <span>Best for</span> {active.bestFor}
                      </p>

                      <Link to={active.to} className={styles.panelLink}>
                        <span>{active.cta}</span>
                        <LuArrowUpRight size={16} />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= INDUSTRIES ================= */}
        <section className={styles.industriesSection}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Industries</span>
              <h2 className={styles.sectionTitle}>Built for the sectors that shape communities.</h2>
            </Reveal>

            <motion.div
              className={styles.industriesGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.08, 0.05)}
            >
              {industries.map((industry) => (
                <motion.div
                  key={industry.title}
                  className={styles.industryCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <div className={styles.industryIcon}>
                    <industry.icon size={22} />
                  </div>
                  <h3 className={styles.industryTitle}>{industry.title}</h3>
                  <p className={styles.industryText}>{industry.text}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section className={styles.processSection}>
          <div className={styles.container}>
            <Reveal className={styles.sectionHeader}>
              <span className={styles.sectionTag}>How we deliver</span>
              <h2 className={styles.sectionTitle}>A clear path from first call to go-live and beyond.</h2>
            </Reveal>

            <div className={styles.process} ref={processRef}>
              <div className={styles.lineTrack} aria-hidden="true">
                <motion.div className={styles.lineFillX} style={{ scaleX: lineScale }} />
                <motion.div className={styles.lineFillY} style={{ scaleY: lineScale }} />
              </div>

              <motion.ol
                className={styles.processSteps}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={stagger(0.14, 0.05)}
              >
                {processSteps.map((step, index) => (
                  <motion.li key={step.title} className={styles.processStep} variants={cardVariants}>
                    <span className={styles.stepNumber}>{index + 1}</span>
                    <h3 className={styles.stepTitle}>{step.title}</h3>
                    <p className={styles.stepDescription}>{step.description}</p>
                  </motion.li>
                ))}
              </motion.ol>
            </div>
          </div>
        </section>

        {/* ================= SELECTED WORK ================= */}
        <section className={styles.workSection}>
          <div className={styles.container}>
            <div className={styles.splitHeader}>
              <Reveal className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Proven impact</span>
                <h2 className={styles.sectionTitle}>Services in action.</h2>
              </Reveal>
              <Link to="/projects" className={styles.outlineButton}>
                <span>View all projects</span>
                <LuArrowUpRight size={16} />
              </Link>
            </div>

            <motion.div
              className={styles.workGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.05)}
            >
              {featuredWork.map((work) => (
                <motion.article
                  key={work.title}
                  className={styles.workCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <span className={styles.workClient}>{work.client}</span>
                  <h3 className={styles.workTitle}>{work.title}</h3>
                  <p className={styles.workText}>{work.description}</p>
                  <span className={styles.workArrow} aria-hidden="true">
                    <LuArrowUpRight size={18} />
                  </span>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= TECH STACK ================= */}
        <section className={styles.techSection}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Technology</span>
              <h2 className={styles.sectionTitle}>Our technology ecosystem.</h2>
              <p className={styles.sectionSubtitle}>
                Proven, modern tools we use to build secure and scalable systems.
              </p>
            </Reveal>

            <motion.div
              className={styles.techGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.1, 0.05)}
            >
              {techGroups.map((group) => (
                <motion.div key={group.label} className={styles.techGroup} variants={cardVariants}>
                  <h3 className={styles.techLabel}>{group.label}</h3>
                  <ul className={styles.techList}>
                    {group.items.map((tech) => (
                      <li key={tech.name} className={styles.techItem}>
                        <span className={styles.techIcon}>
                          <tech.icon size={18} />
                        </span>
                        {tech.name}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className={styles.faqSection}>
          <div className={styles.container}>
            <div className={styles.faqGrid}>
              <Reveal className={styles.faqIntro}>
                <span className={styles.sectionTag}>FAQ</span>
                <h2 className={styles.sectionTitle}>Questions, answered.</h2>
                <p className={styles.sectionSubtitle}>
                  Can't find what you're looking for? Our team is happy to talk it through.
                </p>
                <Link to="/contact" className={styles.faqLink}>
                  <span>Contact us</span>
                  <LuArrowRight size={16} />
                </Link>
              </Reveal>

              <motion.div
                className={styles.faqList}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={stagger(0.08, 0.05)}
              >
                {faqs.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <motion.div
                      key={faq.q}
                      className={`${styles.faqItem} ${isOpen ? styles.faqOpen : ''}`}
                      variants={cardVariants}
                    >
                      <h3>
                        <button
                          type="button"
                          className={styles.faqQuestion}
                          aria-expanded={isOpen}
                          aria-controls={`faq-${index}`}
                          id={`faq-btn-${index}`}
                          onClick={() => setOpenFaq(isOpen ? null : index)}
                        >
                          <span>{faq.q}</span>
                          <span className={styles.faqIcon}>
                            <LuPlus size={18} />
                          </span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={`faq-${index}`}
                            role="region"
                            aria-labelledby={`faq-btn-${index}`}
                            className={styles.faqAnswerWrap}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                          >
                            <p className={styles.faqAnswer}>{faq.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= CTA (same as Home) ================= */}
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
                <h2 className={styles.ctaTitle}>Not sure which service fits? Let's find out.</h2>
                <p className={styles.ctaSubtitle}>
                  Tell us what you're trying to achieve and our team will recommend the right
                  starting point, with no obligation.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    <span>Get a free consultation</span>
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/projects" className={styles.ctaSecondary}>
                    See our projects
                  </Link>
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

export default Services;