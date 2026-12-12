import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  MotionConfig,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { LuArrowRight, LuChevronUp, LuMail } from 'react-icons/lu';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import styles from './styles/Terms.module.css';

/* ---------- Motion presets (shared with Home & About) ---------- */
const EASE = [0.16, 1, 0.3, 1];
const VIEWPORT = { once: true, amount: 0.15 };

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
const SECTIONS = [
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By accessing or using any website, platform, application, or service (collectively, the "Services") operated by Ant Cyber Engineering Limited ("Ant Cyber", "we", "us", or "our"), you acknowledge that you have read, understood, and agree to be bound by these Terms & Conditions.',
      'If you are entering into these Terms on behalf of a company, government agency, or other legal entity, you represent and warrant that you have the authority to bind such entity to these Terms. If you do not agree with any part of these Terms, you must discontinue use of the Services immediately.',
    ],
  },
  {
    id: 'services',
    title: 'Description of Services',
    paragraphs: [
      'Ant Cyber provides technology consulting, AI orchestration, cybersecurity assessments, cloud engineering, custom software development, digital transformation, and related professional services to institutional and enterprise clients.',
      'Services are typically delivered under a separate Statement of Work, Service Agreement, or Master Services Agreement ("MSA"). In the event of any conflict between these Terms and a signed agreement, the signed agreement shall prevail.',
    ],
  },
  {
    id: 'eligibility',
    title: 'Eligibility & Account Registration',
    paragraphs: [
      'Certain features of the Services may require you to create an account and provide accurate, current, and complete information. You are responsible for maintaining the confidentiality of your credentials and for all activities that occur under your account.',
      'You agree to notify us immediately of any unauthorized use of your account or any other breach of security. Ant Cyber will not be liable for any loss or damage arising from your failure to safeguard your account credentials.',
      'You must be at least 18 years old to create an account or engage our services. Any use by minors must be supervised by an authorized parent or guardian.',
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable Use & Prohibited Conduct',
    paragraphs: [
      'You agree to use the Services only for lawful purposes and in accordance with these Terms. You are responsible for ensuring that your use of the Services complies with all applicable laws, regulations, and third-party agreements.',
      'You agree not to engage in any of the following:',
    ],
    list: [
      'Accessing or attempting to access systems, data, or networks without authorization.',
      'Introducing malware, viruses, or any code designed to interrupt, damage, or compromise the Services.',
      'Reverse engineering, decompiling, or attempting to derive source code from any proprietary software.',
      'Using the Services to transmit spam, phishing, or fraudulent content.',
      'Scraping, crawling, or automating access in a manner that degrades service performance.',
      'Infringing the intellectual property, privacy, or contractual rights of any third party.',
      'Using the Services to build a competing product or service.',
    ],
  },
  {
    id: 'ip',
    title: 'Intellectual Property Rights',
    paragraphs: [
      'Unless otherwise specified in a signed agreement, all content, materials, software, source code, designs, algorithms, documentation, trademarks, and trade secrets made available through the Services remain the exclusive property of Ant Cyber or its licensors.',
      'You are granted a limited, non-exclusive, non-transferable, revocable license to access and use the Services solely for their intended purposes. This license does not permit you to copy, modify, distribute, sell, sublicense, or create derivative works from any part of the Services without prior written consent.',
      'Any client-owned data, content, or materials you provide remain your property. By submitting such materials, you grant Ant Cyber a limited license to process them as necessary to deliver the Services.',
    ],
  },
  {
    id: 'client-data',
    title: 'Client Data & Privacy',
    paragraphs: [
      'Ant Cyber is committed to protecting your privacy and the confidentiality of any data you share with us. Our collection, use, and protection of personal data is governed by our Privacy Policy, which forms an integral part of these Terms.',
      'Where we process personal data on your behalf as a data processor, we will do so only in accordance with your documented instructions and applicable data protection laws, including the Ghana Data Protection Act, 2012 (Act 843), the UK GDPR, and the EU GDPR where applicable.',
      'You are responsible for ensuring that you have the necessary consents and legal basis to share any personal data with us.',
    ],
  },
  {
    id: 'payment',
    title: 'Payment Terms',
    paragraphs: [
      'Fees for professional services, licensing, subscriptions, or project engagements are set forth in the applicable proposal, Statement of Work, or invoice. Unless otherwise stated, invoices are payable within 30 days of receipt.',
      'All fees are exclusive of applicable taxes, duties, and levies unless expressly stated otherwise. You are responsible for any such charges.',
      'Late payments may be subject to interest at the rate of 1.5% per month or the maximum permitted by law, whichever is lower. We reserve the right to suspend Services if invoices remain unpaid beyond the stated terms.',
    ],
  },
  {
    id: 'confidentiality',
    title: 'Confidentiality',
    paragraphs: [
      'Each party may receive information that is confidential or proprietary to the other ("Confidential Information"). Each party agrees to (a) use Confidential Information solely for the purpose of performing under these Terms, (b) protect Confidential Information using reasonable care, and (c) not disclose Confidential Information to any third party without prior written consent.',
      'Confidential Information does not include information that is or becomes publicly available through no breach of these Terms, was already known to the receiving party, or is independently developed without reference to the disclosing party\'s Confidential Information.',
      'These obligations survive the termination of these Terms for a period of five (5) years.',
    ],
  },
  {
    id: 'third-party',
    title: 'Third-Party Services & Integrations',
    paragraphs: [
      'The Services may contain integrations, links, or references to third-party platforms, tools, or websites. Such third-party services are governed by their own terms and privacy policies, which you agree to review independently.',
      'Ant Cyber does not control and is not responsible for the availability, accuracy, content, or practices of any third-party service. Your interactions with third-party providers are solely between you and the provider.',
    ],
  },
  {
    id: 'warranties',
    title: 'Disclaimers',
    paragraphs: [
      'The Services are provided on an "as is" and "as available" basis. To the maximum extent permitted by law, Ant Cyber disclaims all warranties, whether express, implied, statutory, or otherwise, including but not limited to warranties of merchantability, fitness for a particular purpose, non-infringement, and accuracy.',
      'We do not warrant that the Services will be uninterrupted, error-free, or free from harmful components. You acknowledge that your use of the Services is at your sole risk.',
    ],
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    paragraphs: [
      'To the fullest extent permitted by applicable law, in no event shall Ant Cyber, its directors, employees, partners, agents, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, revenue, goodwill, or business interruption, arising out of or related to your use of the Services.',
      'Our total aggregate liability for any claim arising from or related to these Terms shall not exceed the total amount paid by you to Ant Cyber for the specific Service giving rise to the claim during the twelve (12) months preceding the event giving rise to the claim.',
      'Nothing in these Terms excludes or limits liability for death or personal injury caused by negligence, fraud, or any other liability that cannot be excluded by law.',
    ],
  },
  {
    id: 'indemnification',
    title: 'Indemnification',
    paragraphs: [
      'You agree to indemnify, defend, and hold harmless Ant Cyber, its officers, directors, employees, and affiliates from any claims, damages, losses, liabilities, and expenses (including reasonable legal fees) arising out of or related to (a) your use of the Services, (b) your breach of these Terms, or (c) your violation of any law or third-party right.',
    ],
  },
  {
    id: 'termination',
    title: 'Termination',
    paragraphs: [
      'We may suspend or terminate your access to the Services at any time, with or without notice, if we reasonably believe you have violated these Terms or engaged in conduct that may harm Ant Cyber, our clients, or third parties.',
      'You may terminate your account at any time by contacting us. Termination does not relieve you of any obligations accrued prior to termination, including payment of outstanding fees.',
      'Upon termination, we may delete or anonymize data associated with your account in accordance with our data retention policies and applicable law.',
    ],
  },
  {
    id: 'modifications',
    title: 'Modifications to the Terms',
    paragraphs: [
      'We reserve the right to update, modify, or replace these Terms at any time. When we make material changes, we will post the updated Terms on this page with a revised "Last updated" date and, where appropriate, notify registered users by email or through the Services.',
      'By continuing to access or use the Services after any changes become effective, you agree to be bound by the revised Terms. We encourage you to review this page periodically.',
    ],
  },
  {
    id: 'governing-law',
    title: 'Governing Law & Dispute Resolution',
    paragraphs: [
      'These Terms shall be governed by and construed in accordance with the laws of the Republic of Ghana, without regard to its conflict of law principles.',
      'Any dispute arising out of or relating to these Terms shall first be attempted to be resolved through good-faith negotiations. If the parties are unable to resolve the dispute within thirty (30) days, either party may submit the matter to the exclusive jurisdiction of the courts of Accra, Ghana.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact Information',
    paragraphs: [
      'If you have any questions, concerns, or requests regarding these Terms & Conditions, please contact our legal team using the details below.',
    ],
  },
];

const Terms = () => {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [showBack, setShowBack] = useState(false);
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.4,
  });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  useEffect(() => {
    document.title = 'Terms & Conditions | Ant Cyber Engineering';
  }, []);

  /* Scroll-spy: highlight active TOC link */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  /* Show back-to-top after scroll */
  useEffect(() => {
    const onScroll = () => setShowBack(window.scrollY > 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div
        className={styles.progressBar}
        style={{ scaleX: progress }}
        aria-hidden="true"
      />

      <main className={styles.terms}>
        {/* ================= HERO ================= */}
        <section className={styles.hero}>
          <div className={styles.heroBackdropGrid} aria-hidden="true" />
          <motion.div
            className={styles.heroGlow}
            style={{ y: glowY }}
            aria-hidden="true"
          />

          <div className={styles.heroContainer}>
            <motion.div
              className={styles.heroContent}
              initial="hidden"
              animate="visible"
              variants={stagger(0.12, 0.05)}
            >
              <motion.div className={styles.heroPill} variants={fadeInUp}>
                <span className={styles.heroPillDot} />
                <span>Legal</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>Terms &amp;</motion.span>
                </span>
                <span className={styles.titleLine}>
                  <motion.span
                    className={styles.heroTitleAccent}
                    variants={wordReveal}
                  >
                    Conditions.
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                These Terms &amp; Conditions govern your access to and use of
                the services, website, and digital products provided by Ant
                Cyber Engineering Limited.
              </motion.p>

              <motion.div className={styles.metaRow} variants={fadeInUp}>
                <span className={styles.metaItem}>
                  <span className={styles.metaLabel}>Effective</span>
                  <span className={styles.metaValue}>1 January 2025</span>
                </span>
                <span className={styles.metaDivider} aria-hidden="true" />
                <span className={styles.metaItem}>
                  <span className={styles.metaLabel}>Last updated</span>
                  <span className={styles.metaValue}>1 December 2026</span>
                </span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================= BODY ================= */}
        <section className={styles.contentSection}>
          <div className={styles.container}>
            <div className={styles.layout}>
              {/* ---------- TOC ---------- */}
              <aside className={styles.toc} aria-label="Table of contents">
                <div className={styles.tocSticky}>
                  <p className={styles.tocLabel}>On this page</p>
                  <nav>
                    <ul className={styles.tocList}>
                      {SECTIONS.map((s, i) => (
                        <li key={s.id}>
                          <a
                            href={`#${s.id}`}
                            onClick={scrollTo(s.id)}
                            className={`${styles.tocLink} ${
                              activeId === s.id ? styles.tocLinkActive : ''
                            }`}
                          >
                            <span className={styles.tocNumber}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className={styles.tocText}>{s.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              </aside>

              {/* ---------- ARTICLE ---------- */}
              <article className={styles.article}>
                <motion.div
                  className={styles.intro}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT}
                  variants={fadeInUp}
                >
                  <p>
                    Please read these Terms &amp; Conditions
                    (&ldquo;Terms&rdquo;) carefully before using any website,
                    platform, or service operated by Ant Cyber Engineering
                    Limited (&ldquo;Ant Cyber&rdquo;, &ldquo;we&rdquo;,
                    &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing or
                    using our services, you agree to be bound by these Terms.
                  </p>
                </motion.div>

                {SECTIONS.map((section, index) => (
                  <motion.section
                    key={section.id}
                    id={section.id}
                    className={styles.section}
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT}
                    variants={fadeInUp}
                  >
                    <div className={styles.sectionHeading}>
                      <span className={styles.sectionNumber}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className={styles.sectionTitle}>{section.title}</h2>
                    </div>

                    {section.paragraphs.map((p, i) => (
                      <p key={i} className={styles.paragraph}>
                        {p}
                      </p>
                    ))}

                    {section.list && (
                      <ul className={styles.list}>
                        {section.list.map((item, i) => (
                          <li key={i} className={styles.listItem}>
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.id === 'client-data' && (
                      <Link to="/privacy" className={styles.inlineCta}>
                        Read our Privacy Policy
                        <LuArrowRight size={16} className={styles.btnArrow} />
                      </Link>
                    )}

                    {section.id === 'contact' && (
                      <a
                        href="mailto:legal@antcyber.com"
                        className={styles.contactCard}
                      >
                        <span className={styles.contactIconWrap}>
                          <LuMail size={18} />
                        </span>
                        <span className={styles.contactText}>
                          <span className={styles.contactLabel}>
                            Legal Enquiries
                          </span>
                          <span className={styles.contactEmail}>
                            legal@antcyber.com
                          </span>
                        </span>
                        <LuArrowRight
                          size={18}
                          className={styles.contactArrow}
                        />
                      </a>
                    )}
                  </motion.section>
                ))}

                <motion.div
                  className={styles.outro}
                  initial="hidden"
                  whileInView="visible"
                  viewport={VIEWPORT}
                  variants={fadeInUp}
                >
                  <p>
                    Thank you for taking the time to read our Terms &amp;
                    Conditions. We are committed to being transparent about how
                    we operate, and we welcome any questions you may have.
                  </p>
                </motion.div>
              </article>
            </div>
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
              <div
                className={styles.ctaDecorationSecondary}
                aria-hidden="true"
              />

              <div className={styles.ctaContent}>
                <h2 className={styles.ctaTitle}>
                  Questions about our terms?
                </h2>
                <p className={styles.ctaSubtitle}>
                  Our legal and compliance team is available to clarify any
                  part of these Terms, discuss enterprise agreements, or
                  explore tailored service contracts.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    Contact Legal
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/privacy" className={styles.ctaSecondary}>
                    Privacy Policy
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Back to top */}
      {showBack && (
        <motion.button
          type="button"
          onClick={() =>
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
          className={styles.backToTop}
          aria-label="Back to top"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <LuChevronUp size={20} />
        </motion.button>
      )}

      <Footer />
    </MotionConfig>
  );
};

export default Terms;