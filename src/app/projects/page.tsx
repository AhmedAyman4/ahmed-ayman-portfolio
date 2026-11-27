"use client";

import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import FadeInSection from "@/components/FadeInSection";
import { otherProjects } from "@/lib/projectsData";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectsComponent";

export default function ProjectsPage() {
  return (
    <div className="layout-container">
      <Navbar
        links={[
          { href: "/", label: "Home" },
          { href: "/#experience", label: "Experience" },
          { href: "/#projects", label: "Projects" },
          { href: "/#certifications", label: "Certifications" },
          { href: "/#skills", label: "Skills" },
          { href: "/#contact", label: "Contact" },
        ]}
      />
      
      <main className="main-content py-20 mt-10">
        <div className="w-full relative">
          <FadeInSection>
            <div className="flex flex-col items-center justify-center gap-4 mb-12">
              <SectionHeader
                label="Portfolio"
                title="All Projects"
                className="mb-0"
              />
              <Link
                href="/"
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-900/70 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 text-sm font-normal hover:bg-gray-200 dark:hover:bg-gray-800 transition-all duration-300 w-fit"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Back to Home
              </Link>
            </div>
          </FadeInSection>

          <div className="projects-grid">
            <div className="projects-grid-container">
              {otherProjects.map((project, i) => (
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
