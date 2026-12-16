"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FolderGit2,
  FolderUp,
  ArrowRight,
  Play,
  Pause,
} from "lucide-react";
import GitHubIcon from '@mui/icons-material/GitHub';
import { Button } from "@/components/ui/button";
import FadeInSection from "@/components/FadeInSection";
import { SectionHeader } from "@/components/SectionHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { spotlightProjects, otherProjects, type Project } from "@/lib/projectsData";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import "@/styles/components/ProjectsComponent.css";

// ============================================================================
// Shared Components
// ============================================================================

interface ProjectLinkProps {
  href?: string;
  children: React.ReactNode;
  className: string;
  label?: string;
}

const ProjectLink = ({ href, children, className, label }: ProjectLinkProps) =>
  href?.trim() ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={label}
      title={label}
    >
      {children}
    </a>
  ) : null;

// ============================================================================
// Carousel Components
// ============================================================================

const MAX_VISIBLE_TECH = 4;
const AUTOPLAY_DELAY_MS = 15000;

const TechTags = ({ tech }: { tech: string[] }) => {
  const visible = tech.slice(0, MAX_VISIBLE_TECH);
  const hidden = tech.slice(MAX_VISIBLE_TECH);

  return (
    <div className="carousel-tech-list">
      {visible.map((t) => (
        <span key={t} className="carousel-tech-badge">
          {t}
        </span>
      ))}
      {hidden.length > 0 && (
        <span className="carousel-tech-badge carousel-tech-more" title={hidden.join(", ")}>
          +{hidden.length}
        </span>
      )}
    </div>
  );
};

interface ProjectCarouselItemProps {
  project: Project;
  isActive: boolean;
  priority?: boolean;
  isPlayingAudio?: boolean;
  onToggleAudio?: () => void;
}

const ProjectCarouselItem = ({
  project,
  isActive,
  priority,
  isPlayingAudio,
  onToggleAudio,
}: ProjectCarouselItemProps) => (
  <div className={`group carousel-item ${isActive ? "is-active" : ""}`}>
    {/* Click blocker/scroll trigger overlay for inactive slides */}
    {!isActive && (
      <div className="absolute inset-0 bg-black/5 dark:bg-transparent z-30 cursor-pointer rounded-3xl" />
    )}

    <div className="carousel-image-container">
      <Image
        src={project.image}
        alt={project.title}
        width={1200}
        height={800}
        className="carousel-image"
        priority={priority}
        sizes="(max-width: 768px) 90vw, (max-width: 1200px) 75vw, 1024px"
      />
      <div className="carousel-overlay" />

      <div className="carousel-content">
        <h3 className="carousel-title">{project.title}</h3>
        <p className="carousel-description">{project.description}</p>
        <div className="carousel-footer">
          <TechTags tech={project.tech} />
          <div className="carousel-links">
            {project.audioUrl && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAudio?.();
                }}
                className={`carousel-link carousel-audio-link ${
                  isPlayingAudio ? "carousel-audio-playing" : ""
                }`}
                title={
                  isPlayingAudio
                    ? "Pause Audio Overview"
                    : "Listen to Audio Overview"
                }
                aria-label={
                  isPlayingAudio
                    ? "Pause Audio Overview"
                    : "Listen to Audio Overview"
                }
              >
                {isPlayingAudio ? (
                  <Pause className="w-3.5 h-3.5 md:w-4 md:h-4 text-white fill-white" />
                ) : (
                  <Play className="w-3.5 h-3.5 md:w-4 md:h-4 text-white fill-white ml-0.5" />
                )}
              </button>
            )}
            <ProjectLink
              href={project.demoLink}
              className="carousel-link carousel-demo-link"
            >
              Live Demo
            </ProjectLink>
            <ProjectLink
              href={project.repoLink}
              className="carousel-link carousel-repo-link"
            >
              Code Repo
            </ProjectLink>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const BACKGROUND_MUSIC_PATH = "/audios/Olexandr Ignatov - Echoes.mp3";

const ProjectsCarousel = ({ projects }: { projects: Project[] }) => {
  const plugin = useRef(Autoplay({ delay: AUTOPLAY_DELAY_MS, stopOnInteraction: true, playOnInit: false }));
  const containerRef = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  // Autoplay timer state drives the progress fill in the active indicator
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerKey, setTimerKey] = useState(0);

  const [playingAudioUrl, setPlayingAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (bgMusicRef.current) {
      bgMusicRef.current.pause();
      bgMusicRef.current.currentTime = 0;
      bgMusicRef.current = null;
    }
    setPlayingAudioUrl(null);
  }, []);

  const toggleAudio = useCallback(
    (url: string) => {
      if (playingAudioUrl === url) {
        stopAllAudio();
      } else {
        stopAllAudio();

        // 1. Voice overview audio track
        const newVoiceAudio = new Audio(url);
        newVoiceAudio.volume = 0.2;
        audioRef.current = newVoiceAudio;

        // 2. Background music audio track (played softly in the background)
        const newBgMusic = new Audio(BACKGROUND_MUSIC_PATH);
        newBgMusic.volume = 0.04;
        newBgMusic.loop = true;
        bgMusicRef.current = newBgMusic;

        setPlayingAudioUrl(url);

        Promise.all([newVoiceAudio.play(), newBgMusic.play()]).catch((err) => {
          console.error("Audio playback error:", err);
          stopAllAudio();
        });

        newVoiceAudio.onended = () => {
          stopAllAudio();
        };
      }
    },
    [playingAudioUrl, stopAllAudio]
  );

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
      stopAllAudio();
    });
  }, [api, stopAllAudio]);

  useEffect(() => {
    if (!api) return;

    const onTimerSet = () => {
      setTimerRunning(true);
      setTimerKey((k) => k + 1);
    };
    const onTimerStopped = () => setTimerRunning(false);

    api.on("autoplay:timerset", onTimerSet);
    api.on("autoplay:timerstopped", onTimerStopped);

    return () => {
      api.off("autoplay:timerset", onTimerSet);
      api.off("autoplay:timerstopped", onTimerStopped);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;

    const onScroll = () => {
      const slides = api.slideNodes();
      const viewport = api.rootNode();
      if (!viewport) return;

      const viewportRect = viewport.getBoundingClientRect();
      const viewportCenter = viewportRect.left + viewportRect.width / 2;

      // Determine responsive maxShift to keep cards close together
      const width = window.innerWidth;
      let maxShift = 70;
      if (width < 768) {
        maxShift = 25;
      } else if (width < 1024) {
        maxShift = 45;
      }

      // Step 1: Read all layout properties in a single batch (prevents layout thrashing)
      const updates = slides.map((slide) => {
        const anchor = slide.querySelector(".carousel-anchor") as HTMLElement;
        const inner = slide.querySelector(".carousel-item-inner-wrapper") as HTMLElement;
        if (!anchor || !inner) return null;

        const anchorRect = anchor.getBoundingClientRect();
        return {
          slide,
          inner,
          anchorRect,
        };
      });

      // Step 2: Write all style updates in a single batch (prevents layout thrashing)
      updates.forEach((update) => {
        if (!update) return;
        const { slide, inner, anchorRect } = update;
        
        const anchorCenter = anchorRect.left + anchorRect.width / 2;
        const slideWidth = anchorRect.width;

        if (!slideWidth) return;

        const distance = anchorCenter - viewportCenter;
        const normalizedDistance = distance / slideWidth;
        const absDist = Math.abs(normalizedDistance);

        // 1. Scale: Continuous from 1.0 (active center) to 0.88 (adjacent/next)
        const scale = 1.0 - Math.min(1.0, absDist) * (1.0 - 0.88);

        // 2. Shift/Translation: Bring adjacent slides closer to center symmetrically
        const direction = Math.sign(normalizedDistance);
        const shift = -direction * Math.min(1.0, absDist) * maxShift;

        // 3. Opacity: 1.0 at active center, 0.35 at next/prev, fade to 0.0 further away
        let opacity = 1.0;
        if (absDist <= 1.0) {
          opacity = 1.0 - absDist * (1.0 - 0.35);
        } else {
          const t = Math.min(1.0, (absDist - 1.0) / 0.5);
          opacity = 0.35 * (1.0 - t);
        }

        // 4. z-Index: Ensure active slide stays on top
        let zIndex = 1;
        if (absDist < 0.5) {
          zIndex = 10;
        } else if (absDist < 1.5) {
          zIndex = 5;
        } else {
          zIndex = 0;
        }

        // Apply styles directly (transition: none is used in CSS for drag responsiveness)
        inner.style.transform = `translateX(${shift}px) scale(${scale})`;
        inner.style.opacity = opacity.toString();
        slide.style.zIndex = zIndex.toString();
      });
    };

    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        onScroll();
        rafId = null;
      });
    };

    // Run once on load/render
    onScroll();

    // Listen to Embla movements
    api.on("scroll", handleScroll);
    api.on("reInit", onScroll);
    window.addEventListener("resize", handleScroll);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      api.off("scroll", handleScroll);
      api.off("reInit", onScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;

    const rootNode = api.rootNode();
    if (!rootNode) return;

    let isScrolling = false;
    let scrollTimeout: NodeJS.Timeout;

    const onWheel = (e: WheelEvent) => {
      const { deltaX, deltaY, shiftKey } = e;
      
      const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
      const isShiftScroll = shiftKey && Math.abs(deltaY) > 0;

      if (isHorizontal || isShiftScroll) {
        // Prevent default browser horizontal page swipe behaviors
        e.preventDefault();

        if (isScrolling) return;

        const delta = isHorizontal ? deltaX : deltaY;
        if (Math.abs(delta) > 10) {
          isScrolling = true;
          if (delta > 0) {
            api.scrollNext();
          } else {
            api.scrollPrev();
          }

          clearTimeout(scrollTimeout);
          scrollTimeout = setTimeout(() => {
            isScrolling = false;
          }, 250);
        }
      }
    };

    rootNode.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      rootNode.removeEventListener("wheel", onWheel);
      clearTimeout(scrollTimeout);
    };
  }, [api]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          plugin.current.play();
        } else {
          plugin.current.stop();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="carousel-container">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        className="carousel-main group"
        onMouseEnter={plugin.current.stop}
        onMouseLeave={plugin.current.reset}
        opts={{
          loop: true,
          align: "center",
          duration: 20, // Fast, responsive snap duration
        }}
      >
        <CarouselContent className="ml-0 gap-2">
          {projects.map((project, index) => {
            const len = projects.length;
            const diff = (index - current + len) % len;
            const isActive = index === current;
            const isNext = diff === 1;
            const isPrev = diff === len - 1;

            let slideClass = "carousel-slide-inactive";
            if (isActive) slideClass = "carousel-slide-active";
            else if (isNext) slideClass = "carousel-slide-next";
            else if (isPrev) slideClass = "carousel-slide-prev";

            return (
              <CarouselItem
                key={index}
                className={`basis-[85%] md:basis-[75%] lg:basis-[73%] select-none pl-0 relative ${slideClass}`}
                onClick={() => {
                  if (!isActive && api) {
                    api.scrollTo(index);
                  }
                }}
              >
                {/* Invisible layout anchor to measure position without being affected by transforms */}
                <div className="carousel-anchor absolute inset-0 pointer-events-none" />

                {/* Inner wrapper for continuous scroll-based scale/transform animations */}
                <div className="carousel-item-inner-wrapper w-full h-full">
                  <ProjectCarouselItem
                    project={project}
                    isActive={isActive}
                    priority={index === 0}
                    isPlayingAudio={
                      !!project.audioUrl && playingAudioUrl === project.audioUrl
                    }
                    onToggleAudio={() =>
                      project.audioUrl && toggleAudio(project.audioUrl)
                    }
                  />
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        {/* Navigation buttons: placed inside the carousel box */}
        <div className="hidden md:block">
          <CarouselPrevious className="carousel-nav-button carousel-nav-left" />
          <CarouselNext className="carousel-nav-button carousel-nav-right" />
        </div>
      </Carousel>

      {/* Slide indicators; the active one fills up while autoplay counts down */}
      <div className="carousel-indicators">
        {projects.map((_, index) => {
          const isActive = index === current;
          return (
            <button
              key={index}
              onClick={() => api?.scrollTo(index)}
              className={`carousel-indicator ${isActive ? "active" : "inactive"}`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={isActive ? "true" : undefined}
            >
              {isActive && (
                <span
                  key={timerRunning ? `run-${timerKey}` : "idle"}
                  className={`carousel-indicator-fill ${timerRunning ? "is-running" : ""}`}
                  style={timerRunning ? { animationDuration: `${AUTOPLAY_DELAY_MS}ms` } : undefined}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// Project Card Component
// ============================================================================

export const ProjectCard = ({ project }: { project: Project }) => {
  const visibleTech = project.tech.slice(0, MAX_VISIBLE_TECH);
  const hiddenTech = project.tech.slice(MAX_VISIBLE_TECH);

  return (
    <Card className="project-card group rounded-3xl border-black/[0.06] dark:border-white/[0.08] shadow-none">
      {/* Project Image - Visible only on mobile */}
      <div className="project-card-image-container md:hidden">
        <Image
          src={project.image}
          alt={project.title}
          width={400}
          height={250}
          className="project-card-image"
          sizes="(max-width: 768px) 90vw, 400px"
        />
        <div className="project-card-image-overlay" />
      </div>

      <CardHeader className="pb-2">
        <div className="flex items-center justify-between mb-3">
          <FolderGit2 className="project-folder-icon" />
          <div className="project-card-links">
            <ProjectLink href={project.repoLink} className="project-card-link" label="View code on GitHub">
              <GitHubIcon sx={{ fontSize: "1.1rem" }} />
            </ProjectLink>
            <ProjectLink href={project.demoLink} className="project-card-link" label="Open live demo">
              <FolderUp className="h-[1.1rem] w-[1.1rem]" />
            </ProjectLink>
          </div>
        </div>
        <CardTitle className="project-card-title">{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-5">
        <CardDescription className="project-card-description">
          {project.description}
        </CardDescription>
      </CardContent>
      <CardFooter>
        <div className="project-card-tech">
          {visibleTech.map((tech) => (
            <span key={tech} className="project-card-tech-item">
              {tech}
            </span>
          ))}
          {hiddenTech.length > 0 && (
            <span
              className="project-card-tech-item project-card-tech-more"
              title={hiddenTech.join(", ")}
            >
              +{hiddenTech.length}
            </span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

// ============================================================================
// Projects Grid
// ============================================================================

const ProjectsGrid = ({ projects }: { projects: Project[] }) => (
  <div className="projects-grid">
    <div className="projects-grid-container">
      {projects.map((project, i) => (
        <FadeInSection
          key={project.title}
          className="h-full"
        >
          <div className="h-full">
            <ProjectCard project={project} />
          </div>
        </FadeInSection>
      ))}
    </div>
  </div>
);

// ============================================================================
// Main Component
// ============================================================================

export const ProjectsComponent = () => (
  <FadeInSection>
    <section id="projects" className="mb-16">
      <SectionHeader
        label="Portfolio"
        title="Featured Projects"
        avatar="/images/avatars/notionists/sections/projects-point.svg"
      />
      <ProjectsCarousel projects={spotlightProjects} />
      <ProjectsGrid projects={otherProjects.slice(0, 3)} />
      {otherProjects.length > 3 && (
        <FadeInSection>
          <div className="projects-view-all-container">
            <Link
              href="/projects"
              className="group projects-view-all-link"
            >
              View All Projects
              <ArrowRight className="projects-view-all-icon" />
            </Link>
          </div>
        </FadeInSection>
      )}
    </section>
  </FadeInSection>
);

export default ProjectsComponent;
