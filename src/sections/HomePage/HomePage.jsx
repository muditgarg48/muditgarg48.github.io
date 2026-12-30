"use client";

import { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useSiteMode } from '../../context/SiteModeContext';
import { useScrollToTopOnModeSwitch } from '../../components/NavBar/NavBar';
import NavBar from '../../components/NavBar/NavBar';
import { SITE_SCROLL_ID } from '../../hooks/sitePane';
import WelcomeSection from '../WelcomeSection/WelcomeSection';
import AboutSection from '../AboutSection/AboutSection';
import SkillsSection from '../SkillsSection/SkillsSection';
import BlogsSection from '../BlogsSection/BlogsSection';
import Footer from '../Footer/Footer';
import FloatingButton from '../../components/FloatingButton/FloatingButton';
import AchievementNews from '../../components/AchievementNews/AchievementNews';
import AchievementPanel from '../../components/AchievementPanel/AchievementPanel';
import AlfredDock from '../../components/AlfredDock/AlfredDock';
import { usePageReady } from '../../components/LoadingScreen/loadingStore';
import Reveal from '../../components/Reveal/Reveal';
import StatusLine from '../../components/StatusLine/StatusLine';
import SectionRail from '../../components/SectionRail/SectionRail';
import BackdropFigures from '../../components/BackdropFigures/BackdropFigures';
import { toSlug, isFeatured, isBuilding } from '../ProjectsSection/projectUtils';
import './HomePage.css';

const ExperienceSection = dynamic(() => import('../ExperienceSection/ExperienceSection'));
const ProjectsSection = dynamic(() => import('../ProjectsSection/ProjectsSection'));
const WorksSection = dynamic(() => import('../WorksSection/WorksSection'));
const ServicesSection = dynamic(() => import('../ServicesSection/ServicesSection'));
const ProcessSection = dynamic(() => import('../ProcessSection/ProcessSection'));
const TestimonialsSection = dynamic(() => import('../TestimonialsSection/TestimonialsSection'));
const DibsSection = dynamic(() => import('../DibsSection/DibsSection'));
const FreelanceEnding = dynamic(() => import('../FreelanceEnding/FreelanceEnding'));
const ReceiptEgg = dynamic(() => import('../../components/ReceiptEgg/ReceiptEgg'), { ssr: false });

const CertificatesSection = dynamic(() => import('../CertificatesSection/CertificatesSection'), {
  ssr: false,
});

const loadChatWindowContainer = () => import('../ChatbotSection/ChatWindowContainer');

const ChatWindowContainer = dynamic(loadChatWindowContainer, {
  ssr: false,
});

const ALFRED_DOCK_WIDTH = 420;
const ALFRED_MIN_SITE_WIDTH = 480;

const HomePage = ({
  factsData,
  projectsData,
  certificatesData,
  experienceData,
  educationHistoryData,
  skillsData,
  aboutMeData,
  welcomeData,
  freelanceProjectsData,
  freelanceProcessData,
  freelanceAboutData,
  freelanceServicesData,
  freelanceWelcomeData,
  freelanceTestimonialsData,
  portfolioDataLastUpdated,
}) => {
  usePageReady();
  const [isAlfredOpen, setIsAlfredOpen] = useState(false);
  const [isAlfredMounted, setIsAlfredMounted] = useState(false);
  const [isAlfredFullscreen, setIsAlfredFullscreen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isEggOpen, setIsEggOpen] = useState(false);
  const eggButtonRef = useRef(null);
  const { isFreelance, mode } = useSiteMode();
  const prevModeRef = useRef(mode);
  const shouldUnmountAlfredRef = useRef(false);
  const openAlfredRafRef = useRef(0);

  useScrollToTopOnModeSwitch();

  useEffect(() => {
    const sync = () => {
      setIsAlfredFullscreen(window.innerWidth - ALFRED_DOCK_WIDTH < ALFRED_MIN_SITE_WIDTH);
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  useEffect(() => () => {
    if (openAlfredRafRef.current) {
      cancelAnimationFrame(openAlfredRafRef.current);
    }
  }, []);

  const direction = useMemo(() => {
    const dir = mode === 'freelance' ? 1 : -1;
    prevModeRef.current = mode;
    return dir;
  }, [mode]);

  const sectionVariants = {
    enter: (dir) => ({ x: dir * 120, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir * -120, opacity: 0 }),
  };

  const transition = { duration: 0.5, ease: 'easeInOut' };

  // Real counts shown beside each folder in the hero's `tree` pane, keyed by section id
  const treeCounts = {
    'skills-section': `${Object.values(skillsData?.skills ?? {}).flat().length} skills`,
    'experience-section': `${(experienceData?.length ?? 0) + (educationHistoryData?.length ?? 0)} entries`,
    'projects-section': `${projectsData?.length ?? 0} items`,
    'certificates-section': `${certificatesData?.length ?? 0} files`,
    'works-section': `${freelanceProjectsData?.length ?? 0} items`,
    'services-section': `${freelanceServicesData?.length ?? 0} services`,
    'process-section': `${freelanceProcessData?.length ?? 0} steps`,
    'testimonials-section': `${freelanceTestimonialsData?.length ?? 0} files`,
  };
  // The backdrop's drawings are built from the same counts
  const figureCounts = useMemo(() => ({
    'projects-section': projectsData?.length ?? 0,
    'certificates-section': certificatesData?.length ?? 0,
    'works-section': freelanceProjectsData?.length ?? 0,
    'services-section': freelanceServicesData?.length ?? 0,
    'process-section': freelanceProcessData?.length ?? 0,
    'testimonials-section': freelanceTestimonialsData?.length ?? 0,
  }), [projectsData, certificatesData, freelanceProjectsData, freelanceServicesData, freelanceProcessData, freelanceTestimonialsData]);
  const preloadAlfred = useCallback(() => {
    loadChatWindowContainer();
  }, []);

  const openAlfred = useCallback(() => {
    shouldUnmountAlfredRef.current = false;
    setIsAchievementsOpen(false);

    const reveal = () => {
      // Double rAF: paint the off-screen dock first, then slide in
      openAlfredRafRef.current = requestAnimationFrame(() => {
        openAlfredRafRef.current = requestAnimationFrame(() => {
          setIsAlfredOpen(true);
        });
      });
    };

    if (isAlfredMounted) {
      reveal();
      return;
    }

    setIsAlfredMounted(true);
    reveal();
  }, [isAlfredMounted]);

  // Same terminal in the hero (wide) and the hamburger menu (narrow)
  const terminal = {
    treeCounts,
    ctaLinks: { recruiter: welcomeData?.ctaLink, freelance: freelanceWelcomeData?.ctaLink },
    // `ls projects` / `open <project>`: short names as the projects section's links use them
    projects: (projectsData ?? []).map((project) => ({
      slug: toSlug(project.name),
      meta: isFeatured(project) ? '★' : isBuilding(project) ? 'building' : '',
    })),
    onAlfred: openAlfred,
  };

  // Yellow traffic light — hide dock, keep chat session mounted
  const minimizeAlfred = useCallback(() => {
    shouldUnmountAlfredRef.current = false;
    setIsAlfredOpen(false);
  }, []);

  const unmountAlfredSession = useCallback(() => {
    if (!shouldUnmountAlfredRef.current) return;
    shouldUnmountAlfredRef.current = false;
    setIsAlfredMounted(false);
  }, []);

  // Red traffic light — slide out, then tear down session after transform ends
  const closeAlfred = useCallback(() => {
    shouldUnmountAlfredRef.current = true;
    setIsAlfredOpen(false);

    // No transitionend when motion is reduced — unmount on the next frame
    if (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      requestAnimationFrame(unmountAlfredSession);
    }
  }, [unmountAlfredSession]);

  const handleAlfredPaneTransitionEnd = useCallback((event) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== 'transform') return;
    if (isAlfredOpen) return;
    unmountAlfredSession();
  }, [isAlfredOpen, unmountAlfredSession]);

  // Safety net if transitionend is skipped by the browser
  useEffect(() => {
    if (isAlfredOpen || !isAlfredMounted || !shouldUnmountAlfredRef.current) return undefined;
    const timeoutId = window.setTimeout(unmountAlfredSession, 400);
    return () => window.clearTimeout(timeoutId);
  }, [isAlfredOpen, isAlfredMounted, unmountAlfredSession]);

  // One panel docks at a time: the achievements tuck ALFRED's chat away without ending it
  const openAchievements = useCallback(() => {
    setIsAlfredOpen(false);
    setIsAchievementsOpen(true);
  }, []);

  const closeAchievements = useCallback(() => setIsAchievementsOpen(false), []);

  // The receipt easter egg: back to the page, focus where it was
  const closeEgg = useCallback(() => {
    setIsEggOpen(false);
    requestAnimationFrame(() => eggButtonRef.current?.focus());
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div
      className={[
        'app-layout',
        isAlfredOpen && 'alfred-open',
        isAchievementsOpen && 'achievements-open',
        (isAlfredOpen || isAchievementsOpen) && 'side-open',
        (isAlfredOpen || isAchievementsOpen) && isAlfredFullscreen && 'side-fullscreen',
      ].filter(Boolean).join(' ')}
    >
      <BackdropFigures counts={figureCounts} />
      <div className={`site-pane${isEggOpen ? ' is-egg' : ''}`} id={SITE_SCROLL_ID} inert={isEggOpen}>
        <NavBar terminal={terminal} />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={`welcome-${mode}`}
            custom={direction}
            variants={sectionVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
          >
            <WelcomeSection
              welcome_data={welcomeData}
              freelance_welcome_data={freelanceWelcomeData}
              terminal={terminal}
              titles={[...new Set((experienceData ?? []).map(item => item.role).filter(Boolean))]}
              forcedMode={mode}
            />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" custom={direction}>
          {isFreelance ? (
            <motion.div
              key="freelance-sections"
              custom={direction}
              variants={sectionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
            >
              <Reveal>
                <ServicesSection services={freelanceServicesData} />
              </Reveal>
              <Reveal>
                <WorksSection projects={freelanceProjectsData} />
              </Reveal>
              <Reveal>
                <TestimonialsSection
                  testimonials={freelanceTestimonialsData}
                  works={freelanceProjectsData}
                  experience={experienceData}
                />
              </Reveal>
              <Reveal>
                <ProcessSection steps={freelanceProcessData} />
              </Reveal>
              <Reveal>
                <AboutSection
                  facts={factsData}
                  about_me={aboutMeData}
                  freelance_about_me={freelanceAboutData}
                  forcedMode="freelance"
                />
              </Reveal>
              <Reveal>
                <DibsSection mode="freelance" whatsapp={freelanceWelcomeData?.ctaLink} />
              </Reveal>
              <FreelanceEnding />
            </motion.div>
          ) : (
            <motion.div
              key="recruiter-sections"
              custom={direction}
              variants={sectionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
            >
              <Reveal>
                <AboutSection
                  facts={factsData}
                  about_me={aboutMeData}
                  forcedMode="recruiter"
                />
              </Reveal>
              <Reveal>
                <SkillsSection skills={skillsData} />
              </Reveal>
              <Reveal>
                <ExperienceSection
                  experience_data={experienceData}
                  education_history={educationHistoryData}
                />
              </Reveal>
              <Reveal>
                <ProjectsSection projects_data={projectsData} />
              </Reveal>
              <Reveal>
                <CertificatesSection certificates_data={certificatesData} />
              </Reveal>
              <Reveal>
                <BlogsSection />
              </Reveal>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Each mode signs off under its ending; freelance in plain words (clients read it) */}
        <Footer
          dataLastUpdated={portfolioDataLastUpdated}
          aside={isFreelance ? "That's everything about me. Your turn." : '// end of the road. nice view, though.'}
        />

        {/* For whoever scrolls past everything: told not to, so of course they will (ReceiptEgg) */}
        <div className="egg-row">
          <button type="button" className="egg-button" ref={eggButtonRef} onClick={() => setIsEggOpen(true)}>
            Please don&apos;t press this.
          </button>
        </div>

        <StatusLine />
        <SectionRail />
        <FloatingButton
          onClick={openAlfred}
          onPointerEnter={preloadAlfred}
          onFocus={preloadAlfred}
          isVisible={!isAlfredOpen}
          text="alfred"
          hint={isFreelance ? 'ask me how mudit can help' : 'ask me about mudit'}
          title="Chat with A.L.F.R.E.D."
        />
        <AchievementNews hidden={isAchievementsOpen} onOpen={openAchievements} />
      </div>

      {isEggOpen && <ReceiptEgg onClose={closeEgg} />}

      <AchievementPanel open={isAchievementsOpen} onClose={closeAchievements} />

      <div
        className="side-panel alfred-pane"
        aria-hidden={!isAlfredOpen}
        onTransitionEnd={handleAlfredPaneTransitionEnd}
      >
        {isAlfredMounted && (
          <AlfredDock onMinimize={minimizeAlfred}>
            <ChatWindowContainer onMinimize={minimizeAlfred} onClose={closeAlfred} />
          </AlfredDock>
        )}
      </div>
    </div>
    </MotionConfig>
  );
};

export default HomePage;