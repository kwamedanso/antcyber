import React, { useState, useEffect } from 'react';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  LuMail,
  LuPhone,
  LuMapPin,
  LuSend,
  LuCheck,
  LuGlobe,
  LuLoader,
  LuRotateCcw,
} from 'react-icons/lu';
import styles from '../public/styles/Contact.module.css';
import axiosPublic from '../../api/axios';
import Footer from '../../components/Footer';
import Header from '../../components/Header';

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
const INITIAL_FORM = {
  fullName: '',
  email: '',
  serviceInterest: 'AI Orchestration',
  message: '',
};

const contactMethods = [
  {
    icon: LuMail,
    tone: 'accent',
    title: 'Email us',
    description: 'Our team typically responds within 24 hours.',
    contact: 'info@antcyberengineering.com',
    link: 'mailto:info@antcyberengineering.com',
  },
  {
    icon: LuPhone,
    tone: 'dark',
    title: 'Call us',
    description: 'Mon-Fri from 9am to 6pm.',
    contact: '+233 241 859 942',
    link: 'tel:+233241859942',
  },
  {
    icon: LuMapPin,
    tone: 'light',
    title: 'Global presence',
    description: 'Supporting organizations across Africa and the United Kingdom.',
    contact: null,
    link: null,
  },
];

const serviceOptions = [
  'AI Orchestration',
  'EdTech Solutions',
  'HealthTech CPD',
  'Cybersecurity Audit',
  'Other / General Inquiry',
];

const locations = ['Accra, GH', 'London, UK', 'Washington, US'];

const Contact = () => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  useEffect(() => {
    document.title = 'Contact Us | Ant Cyber Engineering Limited';
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);

    try {
      await axiosPublic.post('/api/contact', {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        serviceInterest: formData.serviceInterest,
        message: formData.message.trim(),
      });
      setIsSubmitted(true);
    } catch (error) {
      setSubmitError(
        error?.response?.data?.message ||
          'We could not send your message right now. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setSubmitError('');
    setIsSubmitted(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div className={styles.progressBar} style={{ scaleX: progress }} aria-hidden="true" />

      <main className={styles.contact}>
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
                <span>Get in touch</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>Let's build the</motion.span>
                </span>
                <span className={styles.titleLine}>
                  <motion.span className={styles.heroTitleAccent} variants={wordReveal}>
                    future together.
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                Have a project in mind or want to learn more about our AI solutions? Our team is
                ready to discuss how we can support your organization's digital journey.
              </motion.p>
            </motion.div>
          </div>
        </section>

        {/* ================= CONTACT ================= */}
        <section className={styles.contactSection}>
          <div className={styles.container}>
            <div className={styles.contactGrid}>
              {/* Contact methods */}
              <motion.div
                className={styles.contactMethods}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={stagger(0.12, 0.05)}
              >
                {contactMethods.map((method) => (
                  <motion.div
                    key={method.title}
                    className={styles.contactMethodCard}
                    variants={cardVariants}
                    onMouseMove={spotlight}
                  >
                    <div className={`${styles.methodIcon} ${styles[`tone_${method.tone}`]}`}>
                      <method.icon size={22} />
                    </div>
                    <div className={styles.methodBody}>
                      <h3 className={styles.methodTitle}>{method.title}</h3>
                      <p className={styles.methodDescription}>{method.description}</p>
                      {method.contact && (
                        <a href={method.link} className={styles.methodLink}>
                          {method.contact}
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              {/* Form */}
              <Reveal className={styles.contactFormWrapper} delay={0.15}>
                <div className={styles.formContainer}>
                  <AnimatePresence mode="wait" initial={false}>
                    {isSubmitted ? (
                      <motion.div
                        key="success"
                        className={styles.success}
                        role="status"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        <motion.div
                          className={styles.successIcon}
                          initial={{ scale: 0, rotate: -30 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
                        >
                          <LuCheck size={34} />
                        </motion.div>
                        <h2 className={styles.successTitle}>Message sent</h2>
                        <p className={styles.successText}>
                          Thanks{formData.fullName ? `, ${formData.fullName.split(' ')[0]}` : ''}.
                          We'll reply to {formData.email || 'your email'} within 24 hours.
                        </p>
                        <button type="button" className={styles.resetButton} onClick={resetForm}>
                          <LuRotateCcw size={16} />
                          <span>Send another message</span>
                        </button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        onSubmit={handleSubmit}
                        className={styles.form}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                      >
                        <div className={styles.formRow}>
                          <div className={styles.formGroup}>
                            <label htmlFor="fullName" className={styles.formLabel}>
                              Full name
                            </label>
                            <input
                              id="fullName"
                              type="text"
                              name="fullName"
                              autoComplete="name"
                              value={formData.fullName}
                              onChange={handleInputChange}
                              placeholder="John Doe"
                              className={styles.formInput}
                              required
                            />
                          </div>
                          <div className={styles.formGroup}>
                            <label htmlFor="email" className={styles.formLabel}>
                              Email address
                            </label>
                            <input
                              id="email"
                              type="email"
                              name="email"
                              autoComplete="email"
                              value={formData.email}
                              onChange={handleInputChange}
                              placeholder="john@company.com"
                              className={styles.formInput}
                              required
                            />
                          </div>
                        </div>

                        <div className={styles.formGroup}>
                          <label htmlFor="serviceInterest" className={styles.formLabel}>
                            Service of interest
                          </label>
                          <select
                            id="serviceInterest"
                            name="serviceInterest"
                            value={formData.serviceInterest}
                            onChange={handleInputChange}
                            className={styles.formSelect}
                          >
                            {serviceOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className={styles.formGroup}>
                          <label htmlFor="message" className={styles.formLabel}>
                            Message
                          </label>
                          <textarea
                            id="message"
                            name="message"
                            value={formData.message}
                            onChange={handleInputChange}
                            placeholder="Tell us about your project or inquiry..."
                            rows={5}
                            className={styles.formTextarea}
                            required
                          />
                        </div>

                        {submitError && (
                          <div className={styles.formError} role="alert">
                            {submitError}
                          </div>
                        )}

                        <button
                          type="submit"
                          className={styles.submitButton}
                          disabled={isSubmitting}
                          aria-busy={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <LuLoader size={18} className={styles.spinner} />
                              <span>Sending...</span>
                            </>
                          ) : (
                            <>
                              <span>Send message</span>
                              <LuSend size={16} className={styles.sendIcon} />
                            </>
                          )}
                        </button>
                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= REGION ================= */}
        <section className={styles.regionSection}>
          <div className={styles.container}>
            <div className={styles.regionGrid}>
              <Reveal className={styles.regionContent}>
                <span className={styles.sectionTag}>Where we work</span>
                <h2 className={styles.regionTitle}>
                  Serving the Africa-UK corridor.
                </h2>
                <p className={styles.regionDescription}>
                  Our dual-market expertise allows us to bridge the gap between global technology
                  standards and local operational realities. We maintain active support teams ready
                  to assist our partners across time zones.
                </p>
                <ul className={styles.locationTags}>
                  {locations.map((location) => (
                    <li key={location} className={styles.locationTag}>
                      <span className={styles.locationDot} aria-hidden="true" />
                      {location}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <motion.div
                className={styles.regionVisual}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
                aria-hidden="true"
              >
                <div className={styles.globeContainer}>
                  <div className={styles.globeGrid} />
                  <div className={styles.orbitOuter}>
                    <span className={styles.orbitDot} />
                  </div>
                  <div className={styles.orbitInner}>
                    <span className={styles.orbitDot} />
                  </div>
                  <div className={styles.globeCore}>
                    <LuGlobe size={44} />
                  </div>
                  <span className={`${styles.pin} ${styles.pinGh}`}>Accra</span>
                  <span className={`${styles.pin} ${styles.pinUk}`}>London</span>
                  <span className={`${styles.pin} ${styles.pinUs}`}>Washington</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </MotionConfig>
  );
};

export default Contact;