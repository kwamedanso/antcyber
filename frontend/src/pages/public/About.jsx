import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  animate,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  LuTarget,
  LuEye,
  LuShieldCheck,
  LuLayers,
  LuSprout,
  LuActivity,
  LuCpu,
  LuBriefcase,
  LuLinkedin,
  LuTwitter,
  LuArrowRight,
  LuArrowUpRight,
} from 'react-icons/lu';
import { FaRegCheckCircle } from 'react-icons/fa';
import { LiaInfoSolid } from 'react-icons/lia';
import { Link } from 'react-router-dom';
import ceoProfile from '../../assets/antwi.jpg';
import legalProfile from '../../assets/legal.jpeg';
// import developerProfile from '../../assets/developer.jpeg';
import rolandProfile from '../../assets/roland.JPG';
import claudetteProfile from '../../assets/claudette.jpeg';
// import strategyProfile from "../../assets/strategy.jpg"
// import operationsProfile from "../../assets/operations.jpg"

import styles from './styles/About.module.css';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import TeamMember from '../../components/TeamMember';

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

/* ---------- Helpers ---------- */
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
  { icon: LuCpu, title: 'AI Orchestration', description: 'Proprietary platforms for real-time insights, predictive analytics, and workflow automation.' },
  { icon: LuShieldCheck, title: 'Cybersecurity', description: 'Full-spectrum security: penetration testing, audits, and compliance aligned with NIST & OWASP.' },
  { icon: LuLayers, title: 'ERP & Automation', description: 'Tailored systems for HR, payroll, and logistics integrated seamlessly with your ecosystem.' },
  { icon: LuSprout, title: 'AgriTech', description: 'Mobile-first platforms for farmer engagement, market access, and AI crop monitoring.' },
  { icon: LuActivity, title: 'Health & EdTech', description: 'AI-driven diagnostics, e-learning platforms, and adaptive content delivery for scaling impact.' },
  { icon: LuBriefcase, title: 'Capacity Building', description: 'Executive leadership programs, technology governance, and community-based user training.' },
];

const projects = [
  { client: 'Ghana TVET Service', title: 'Human Resources Management Information System (HRMIS)', description: 'Development of an HRMIS for the Ghana Technical and Vocational Education and Training Service, enhancing human resource management efficiency.' },
  { client: 'Ministry of Education, Ghana', title: 'E-Payment Platform for Teachers', description: 'Automated digital wallet system integrating banks and mobile money for allowance payments.' },
  { client: 'Lands Commission, Ghana', title: 'ERP HR Management System', description: 'Fully integrated workforce and payroll solution for national land administration.' },
  { client: 'Ministry of Health, Ghana', title: 'Kortext E-Learning Deployment', description: 'Nationwide digital library and learning platform for healthcare institutions.' },
  { client: 'Alle-AI Ltd, UK', title: 'AI Comparison Platform', description: 'Generative AI output comparison tool for research and enterprise innovation.' },
];

const partners = ['Ministry of Education', 'Lands Commission', 'Ministry of Health', 'Alle-AI Ltd', 'Kortext'];

const whyUsItems = [
  { title: 'Human-Centered Design', text: 'We design for youth, women, and people with disabilities, ensuring technology is inclusive.' },
  { title: 'Cross-Country Scalability', text: 'Our platforms are built to scale across geographies, languages, and various mobile access conditions.' },
  { title: 'AgriTech Readiness', text: 'Deep expertise in building AI-driven, multilingual platforms for rural and agricultural inclusion.' },
];

const team = [
  {
    id: 1,
    name: 'Antwi Boasiako Boateng',
    title: 'Chief Executive Officer',
    socialLinks: { linkedin: 'https://gh.linkedin.com/in/antwi-boasiako-boateng-26091a2ab', twitter: '#', info: '#' },
    image: ceoProfile,
    education: [
      { degree: 'M. Eng.', institution: 'Swiss Business School, Zurich, Switzerland', year: '2014' },
      { degree: 'B. Sc.', institution: 'Kwame Nkrumah University of Science & Technology, Kumasi', year: '2013' },
    ],
    bio: `With over 13 years of extensive experience in cybersecurity, software engineering, and digital transformation, I have established myself as a seasoned Technology Executive within Ghana’s public and private sectors. My career is marked by significant contributions to national-scale projects, including the deployment of e-commerce tax platforms and electronic registries, which have notably enhanced public revenue collection and regulatory efficiency.
        Currently, I serve as the Co-Founder, Managing Director, and Chief Operations Officer (COO) of Ant Cyber Engineering Ltd. In this role, I leverage my deep technical expertise and strategic leadership to deliver secure, scalable, and innovative IT solutions. I am recognized for my ability to lead high-impact projects, drive operational excellence, and mentor cross-functional teams, all while aligning technology initiatives with national objectives.
        `,
    bio2: `Cybersecurity & Risk Management: Expertise in protecting digital assets and effectively managing risks.
        Digital Transformation & Innovation: Leading modernization initiatives to enhance technological capabilities.
        Software Engineering & Deployment: Proven track record in developing and deploying robust software solutions.
        Regulatory Compliance & Tax Technology: Ensuring compliance with legal standards and improving tax systems.
        IT Operations & Service Delivery: Efficient management of IT operations for reliable service delivery.
        E-Government & Fintech Solutions: Developing solutions that facilitate government operations and financial technologies.
        Network Infrastructure & Support: Comprehensive knowledge of building and maintaining network systems.
        Data Analytics & Statistical Reporting: Utilizing data for strategic decision-making and performance improvement.
        Strategic Leadership & Team Management: Leading teams focused on innovation and continuous development.`,
    bio3: `MSc in Artificial Intelligence for Business
        Swiss Business School, Zurich, Switzerland
        BSc in Computer Science
        Kwame Nkrumah University of Science & Technology, Kumasi
        Certifications
        PRINCE2 Practitioner – Sterling Group, United Kingdom
        Cisco Certified Network Associate (CCNA)
        Awards & Recognition
        Employee Recognition Award (SGS GCNET – Two Star Category, Aug 2013)
        Seniority Award (SGS GCNET – For 5 years of dedicated service, Jan 2019)`,
    competencies: ['Fullstack Development', 'AI Integration', 'FinTech', 'EdTech', 'Product Ideation'],
    email: null,
    location: null,
    setInfoCard: false,
  },
  {
    id: 2,
    name: 'Christie-Pearl Sabaa',
    title: 'Corporate Legal Services',
    socialLinks: { linkedin: '#', twitter: '#', info: '#' },
    image: legalProfile,
    education: [
      { degree: 'LL.M', institution: 'Kwame Nkrumah University of Science and Technology', year: '2019' },
    ],
    bio: `A highly accomplished and dedicated Legal Counsel with extensive experience in managing corporate legal affairs, ensuring compliance with the Companies Act 2019 (Act 992) and other relevant local and international legislations. This professional holds a Professional Law Certificate from the Ghana School of Law and an LLB from Kwame Nkrumah University of Science and Technology (KNUST). Additionally, they have completed multiple certifications in Project Management, Business Management, Monitoring and Evaluation, Proposal Development, and Financial Management.`,
    competencies: ['Corporate Law & Governance', 'Regulatory Compliance', 'Contract Negotiation', 'Risk Management', 'Legal Strategy'],
    email: null,
    location: null,
    setInfoCard: false,
  },
  //     { id: 3,
  //       name: 'Pascal Osei-Wusu',
  //       title: 'Senior Software Engineer',
  //       socialLinks: {linkedin: "#",twitter: "#",info: "#"},
  //       image: developerProfile,
  //       education: [
  //         { degree: "B. Sc.", institution: "Kwame Nkrumah University of Science and Technology", year: "2017" }
  //       ],
  //       bio: `Pascal Osei-Wusu is a dynamic and innovative professional with a Bachelor of Science degree in Petroleum Engineering from Kwame Nkrumah University of Science and Technology, Ghana. He possesses a strong foundation in both engineering and technology, demonstrating a commitment to developing technology-driven solutions for the energy sector and beyond.
  // Projects
  // E-commerce Website (January 2024 - February 2024): Developed a fully functional e-commerce site featuring user authentication, product search, and payment integration.
  // Open Source Contribution (March 2022 - Present): Actively contributed to open-source projects by fixing bugs and adding new features, enhancing software quality.
  // Chatbot Development (June 2023 - Present): Designed an NLP-based chatbot to assist users with common queries, improving user experience.
  // Key Achievements
  // Data Security Enhancement: Successfully identified and resolved a critical authentication bug, ensuring data security for over 2,000 users.
  // Project Deployment Success: Led the deployment of a CRM web application, resulting in a 20% increase in user engagement and a 30% reduction in customer support tickets.`,
  //       competencies: [
  //         "AI Technology",
  //         "Web Development",
  //         "Cloud Computing",
  //         "Petroleum Engineering"
  //       ],
  //       email: null,
  //       location: null,
  //       setInfoCard: false,
  //     },
  {
    id: 4,
    name: 'Roland Krieger',
    title: 'Chief Technical Officer',
    image: rolandProfile,
    education: [
      { degree: 'M. Eng.', institution: 'Cornell University', year: '2014' },
      { degree: 'B. Sc.', institution: 'Cornell University', year: '2013' },
    ],
    bio: `Roland Krieger is a Software Engineer with several years of experience building apps in various 
      industries including fintech, edtech and transportation. He graduated with an M. Eng. (2014) and B. Sc. (2013) 
      in Electrical & Computer Engineering from Cornell University. He is well versed in backend and frontend development 
      and has developed several products from ideation to deployment. He is also an expert in integrating AI into everyday 
      applications. He is passionate about using his technical expertise to solve problems that are impactful to society.`,
    competencies: ['Fullstack Development', 'AI Integration', 'FinTech', 'EdTech', 'Product Ideation'],
    socialLinks: { linkedin: '#', twitter: '#', github: '#' },
    email: null,
    location: null,
    setInfoCard: false,
  },
  {
    id: 5,
    name: 'Claudette Boa Amponsem',
    title: 'Executive Director',
    image: claudetteProfile,
    education: [
      { degree: 'M. Eng.', institution: 'Keele University, Merit', year: '2014' },
      { degree: 'B. Sc.', institution: 'Royal Holloway University of London', year: '2013' },
    ],
    bio: `Claudette Boa Amponsem is a dynamic and results-driven technology executive with over 13 years of 
      extensive experience in product ownership and management, specializing in Agile product development, cybersecurity, 
      and digital transformation. As the Co-Founder and Executive Director  of Ant Cyber Engineering Ltd London , United Kingdom , 
      she leads strategic operations and product innovation, driving impactful initiatives in cybersecurity, software development,
       and IT consultancy.
Claudette has a proven track record of translating complex business needs into actionable product roadmaps and managing cross-functional 
teams to deliver user-focused software solutions. Her expertise spans various sectors, including healthcare, e-commerce, and public sector 
initiatives, with significant experience in Electronic Patient Records (EPR), NHS Digital Platforms, and regulatory compliance.
Key Competencies:
Agile Delivery & Product Management: Proficient in Agile methodologies (Scrum, Kanban, Lean), Claudette excels in backlog prioritization and user story development.
Data-Driven Decision Making: She leverages data and customer insights to guide product strategy and roadmaps, ensuring alignment with business goals.
Stakeholder Engagement: Claudette effectively collaborates with both technical and non-technical stakeholders, fostering seamless communication and collaboration.
`,
    bio2: `Education:
Master's in Health Policy Ethics and Law (Keele University, Merit)
Bachelor's in Biomedical Science (Royal Holloway University of London, Second Class Honours)
Certifications:
Certified Scrum Product Owner
PRINCE2® Foundation and Practitioner
Databricks Lakehouse Fundamentals
PG Program in Data Science, Machine Learning & Neural Networks
Professional Experience:
Co-Founder and CEO, Ant Cyber Engineering (Mar 2024 – Present)
Chief Product Technology and Strategy Officer, Alle-AI (Feb 2024 – Present)
AI Product Manager, CK Hutchison Holdings (Sept 2023 – Nov 2024)
Product Manager, NHS Digital (Nov 2021 – Feb 2023)
Data Product Owner, Public Health England (Feb 2020 – Oct 2021)
Claudette's technical skills are complemented by her proficiency 
in tools such as Jira, Confluence, Power BI, and various cloud-based 
solutions. Her commitment to continuous learning and innovation positions 
her as a leader in driving technological advancements and operational excellence across 
high-impact technology initiatives. Passionate about improving customer experiences, 
Claudette excels at optimizing product strategies and fostering collaboration to achieve measurable results.`,
    competencies: ['Fullstack Development', 'AI Integration', 'FinTech', 'EdTech', 'Product Ideation'],
    socialLinks: { linkedin: '#', twitter: '#', github: '#' },
    email: null,
    location: null,
    setInfoCard: false,
  },
];

const About = () => {
  const [infoCard, setInfoCard] = useState(false);
  const [teamMember, setTeamMember] = useState({});

  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const glowY = useTransform(scrollY, [0, 700], [0, 140]);

  useEffect(() => {
    document.title = 'About | Ant Cyber Engineering';
  }, []);

  // Modal: Escape to close + lock page scroll while open
  useEffect(() => {
    if (!infoCard) return undefined;
    const onKey = (e) => e.key === 'Escape' && setInfoCard(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [infoCard]);

  const openMember = (member) => {
    setTeamMember({ ...member });
    setInfoCard(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.div className={styles.progressBar} style={{ scaleX: progress }} aria-hidden="true" />

      <main className={styles.about}>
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
                <span>About Ant Cyber Engineering</span>
              </motion.div>

              <h1 className={styles.heroTitle}>
                <span className={styles.titleLine}>
                  <motion.span variants={wordReveal}>Where intelligence meets</motion.span>
                </span>
                <span className={styles.titleLine}>
                  <motion.span className={styles.heroTitleAccent} variants={wordReveal}>
                    infrastructure.
                  </motion.span>
                </span>
              </h1>

              <motion.p className={styles.heroSubtitle} variants={fadeInUp}>
                Established in 2021, Ant Cyber Engineering Limited is an innovative IT powerhouse
                delivering transformative digital solutions across Africa and beyond.
              </motion.p>
            </motion.div>

            <motion.div
              className={styles.heroGrid}
              initial="hidden"
              animate="visible"
              variants={stagger(0.12, 0.4)}
            >
              <motion.div className={styles.heroMain} variants={cardVariants}>
                <img
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200"
                  alt="Ant Cyber team members working on a healthcare platform"
                />
                <div className={styles.imageOverlay} />
                <div className={styles.imageContent}>
                  <p className={styles.imageLabel}>Since 2021</p>
                  <h2 className={styles.imageTitle}>
                    Pioneering Digital Transformation in Ghana & UK
                  </h2>
                </div>
              </motion.div>

              <motion.div className={styles.heroStats} variants={cardVariants}>
                <div className={styles.statNumber}>
                  <CountUp to={100} suffix="%" />
                </div>
                <div>
                  <h3 className={styles.statTitle}>Independent & Innovative</h3>
                  <p className={styles.statDescription}>
                    Specializing in AI, Cybersecurity, and Agritech to foster inclusive growth.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ================= MISSION & VISION ================= */}
        <section className={styles.missionVision}>
          <div className={styles.container}>
            <div className={styles.mvGrid}>
              <Reveal className={styles.mvContent}>
                <span className={styles.sectionTag}>Who we are</span>
                <h2 className={styles.sectionTitle}>
                  Empowering organizations with AI-driven digital solutions.
                </h2>
                <div className={styles.mvItems}>
                  <div className={styles.mvItem} onMouseMove={spotlight}>
                    <div className={styles.mvIcon}>
                      <LuTarget size={20} />
                    </div>
                    <div>
                      <h3 className={styles.mvItemTitle}>Our Mission</h3>
                      <p className={styles.mvItemText}>
                        To deliver transformative AI-driven and digital solutions that empower
                        organizations across sectors to achieve sustainable growth, improve
                        operational effectiveness, and foster inclusive innovation.
                      </p>
                    </div>
                  </div>
                  <div className={styles.mvItem} onMouseMove={spotlight}>
                    <div className={styles.mvIcon}>
                      <LuEye size={20} />
                    </div>
                    <div>
                      <h3 className={styles.mvItemTitle}>Our Vision</h3>
                      <p className={styles.mvItemText}>
                        To be a global leader in sector-specific digital transformation, providing
                        cutting-edge technology solutions in AI, cybersecurity, and consulting to
                        create meaningful and lasting impact.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              <motion.div
                className={styles.statsGrid}
                initial="hidden"
                whileInView="visible"
                viewport={VIEWPORT}
                variants={stagger(0.1, 0.1)}
              >
                <motion.div className={styles.statCard} variants={cardVariants}>
                  <div className={styles.statCardValue}>2021</div>
                  <p className={styles.statCardLabel}>Founded</p>
                </motion.div>
                <motion.div className={styles.statCard} variants={cardVariants}>
                  <div className={styles.statCardValue}>UK</div>
                  <p className={styles.statCardLabel}>Global entity</p>
                </motion.div>
                <motion.div className={styles.statCard} variants={cardVariants}>
                  <div className={styles.statCardValue}>AI</div>
                  <p className={styles.statCardLabel}>Focused</p>
                </motion.div>
                <motion.div className={styles.statCard} variants={cardVariants}>
                  <div className={styles.statCardValue}>
                    <CountUp to={15} suffix="+" />
                  </div>
                  <p className={styles.statCardLabel}>Major projects</p>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ================= CORE EXPERTISE ================= */}
        <section className={styles.services}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Expertise</span>
              <h2 className={styles.sectionTitle}>Core expertise</h2>
              <p className={styles.sectionSubtitle}>
                We bridge the gap between complex technology and real-world operational efficiency.
              </p>
            </Reveal>

            <motion.div
              className={styles.servicesGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.1, 0.05)}
            >
              {services.map((service) => (
                <motion.div
                  key={service.title}
                  className={styles.serviceCard}
                  variants={cardVariants}
                  onMouseMove={spotlight}
                >
                  <div className={styles.serviceIcon}>
                    <service.icon size={24} />
                  </div>
                  <h3 className={styles.serviceTitle}>{service.title}</h3>
                  <p className={styles.serviceDescription}>{service.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= PARTNERS ================= */}
        <section className={styles.partners}>
          <div className={styles.container}>
            <Reveal>
              <p className={styles.partnersLabel}>Trusted by global organizations & governments</p>
              <div className={styles.marqueeWrapper}>
                <div className={styles.marquee}>
                  <div className={styles.marqueeContent}>
                    {partners.map((partner) => (
                      <span key={partner} className={styles.marqueeItem}>
                        {partner}
                      </span>
                    ))}
                  </div>
                  <div className={styles.marqueeContent} aria-hidden="true">
                    {partners.map((partner) => (
                      <span key={partner} className={styles.marqueeItem}>
                        {partner}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= PROJECTS ================= */}
        <section className={styles.projects}>
          <div className={styles.container}>
            <Reveal className={styles.sectionHeader}>
              <span className={styles.sectionTag}>Track record</span>
              <h2 className={styles.sectionTitle}>Proven impact</h2>
              <p className={styles.sectionSubtitle}>
                A track record of delivering high-impact technology solutions across Africa.
              </p>
            </Reveal>

            <motion.div
              className={styles.projectsList}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              variants={stagger(0.1, 0.05)}
            >
              {projects.map((project) => (
                <motion.article
                  key={project.title}
                  className={styles.projectItem}
                  variants={cardVariants}
                >
                  <div className={styles.projectMain}>
                    <span className={styles.projectClient}>{project.client}</span>
                    <h3 className={styles.projectTitle}>{project.title}</h3>
                  </div>
                  <p className={styles.projectDescription}>{project.description}</p>
                  <span className={styles.projectArrow} aria-hidden="true">
                    <LuArrowUpRight size={18} />
                  </span>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= TEAM ================= */}
        <section className={styles.team}>
          <div className={styles.container}>
            <Reveal className={`${styles.sectionHeader} ${styles.centered}`}>
              <span className={styles.sectionTag}>Our people</span>
              <h2 className={styles.sectionTitle}>Meet the team</h2>
              <p className={styles.sectionSubtitle}>
                Behind every great solution is a team of passionate innovators, problem-solvers, and
                visionaries.
              </p>
            </Reveal>

            <motion.div
              className={styles.teamGrid}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={stagger(0.12, 0.05)}
            >
              {team.map((member) => (
                <motion.article key={member.id} className={styles.teamCard} variants={cardVariants}>
                  <div className={styles.teamImage}>
                    <img src={member.image} alt={member.name} loading="lazy" />
                    <div className={styles.teamSocial}>
                      {member.socialLinks?.linkedin && (
                        <a
                          href={member.socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.socialIcon}
                          aria-label={`${member.name} on LinkedIn`}
                        >
                          <LuLinkedin size={16} />
                        </a>
                      )}
                      {member.socialLinks?.twitter && (
                        <a
                          href={member.socialLinks.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.socialIcon}
                          aria-label={`${member.name} on Twitter`}
                        >
                          <LuTwitter size={16} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className={styles.teamMeta}>
                    <div>
                      <h3 className={styles.teamName}>{member.name}</h3>
                      <p className={styles.teamRole}>{member.title}</p>
                    </div>
                    <button
                      type="button"
                      className={styles.infoBtn}
                      onClick={() => openMember(member)}
                      aria-label={`View profile of ${member.name}`}
                    >
                      <LiaInfoSolid size={26} />
                    </button>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ================= WHY US ================= */}
        <section className={styles.whyUs}>
          <div className={styles.whyUsOverlay} aria-hidden="true" />
          <div className={`${styles.container} ${styles.whyUsContainer}`}>
            <div className={styles.whyUsGrid}>
              <Reveal className={styles.whyUsContent}>
                <span className={styles.sectionTag}>Why us</span>
                <h2 className={styles.whyUsTitle}>Why Ant Cyber Engineering?</h2>
                <div className={styles.whyUsItems}>
                  {whyUsItems.map((item) => (
                    <div key={item.title} className={styles.whyUsItem}>
                      <span className={styles.whyUsCheck}>
                        <FaRegCheckCircle size={18} />
                      </span>
                      <div>
                        <h3 className={styles.whyUsItemTitle}>{item.title}</h3>
                        <p className={styles.whyUsItemText}>{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal className={styles.whyUsQuote} delay={0.2}>
                <p className={styles.quoteText}>
                  “Our mission is to bridge the complexity of emerging technologies with the
                  simplicity of user-centered digital tools that create lasting social impact.”
                </p>
                <div className={styles.quoteAuthor}>
                  <div className={styles.quoteAvatar}>AC</div>
                  <div>
                    <p className={styles.quoteName}>Executive Leadership</p>
                    <p className={styles.quoteTitle}>Ant Cyber Engineering Limited</p>
                  </div>
                </div>
              </Reveal>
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
                <h2 className={styles.ctaTitle}>Ready to transform your digital landscape?</h2>
                <p className={styles.ctaSubtitle}>
                  Connect with our team in Ghana or the UK to explore innovative solutions for your
                  organization.
                </p>
                <div className={styles.ctaButtons}>
                  <Link to="/contact" className={styles.ctaPrimary}>
                    <span>Get in touch</span>
                    <LuArrowRight size={18} className={styles.btnArrow} />
                  </Link>
                  <Link to="/services" className={styles.ctaSecondary}>
                    Our services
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

      {/* Team member modal: backdrop click or Escape closes it */}
      <AnimatePresence>
        {infoCard && (
          <motion.div
            className={styles.modalLayer}
            role="dialog"
            aria-modal="true"
            aria-label={teamMember?.name ? `${teamMember.name} profile` : 'Team member profile'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setInfoCard(false)}
          >
            <motion.div
              className={styles.modalInner}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <TeamMember {...teamMember} setInfoCard={setInfoCard} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default About;