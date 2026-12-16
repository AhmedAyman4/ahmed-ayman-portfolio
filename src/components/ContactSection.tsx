"use client";

import React from "react";
import Link from "next/link";
// Icon imports
import { Mail, Linkedin, CalendarDays } from "lucide-react";
import GitHubIcon from '@mui/icons-material/GitHub';
import { FaInstagram } from "react-icons/fa";
import { AiFillSafetyCertificate } from "react-icons/ai";

// Component imports
import { SectionHeader } from "@/components/SectionHeader";
import FadeInSection from "@/components/FadeInSection";
import { playBookCallSound } from "@/lib/uiSounds";

// Styles
import "@/styles/components/ContactSection.css";

// Component definition
export function ContactSection() {
  // Contact links data
  const contactLinks = [
    {
      href: "mailto:ahmedalhofy42@gmail.com",
      icon: Mail,
      label: "Email",
    },
    {
      href: "https://www.linkedin.com/in/ahmed-alhofy/",
      icon: Linkedin,
      label: "LinkedIn",
    },
    {
      href: "https://github.com/AhmedAyman4",
      icon: GitHubIcon,
      label: "GitHub",
    },
    {
      href: "https://www.instagram.com/ahmedhofi_/",
      icon: FaInstagram,
      label: "Instagram",
    },
    {
      href: "https://www.credly.com/users/ahmedayman",
      icon: AiFillSafetyCertificate,
      label: "Credly",
    },
  ];

  // Render
  return (
    <div id="contact" className="contact-section">
      {/* Section Heading */}
      <SectionHeader
        label="Get In Touch"
        title="Contact"
        className="mb-4"
        avatar="/images/avatars/notionists/sections/contact-wave.svg"
      />

      {/* Primary Combined CTA Button linking to dedicated /contact page */}
      <FadeInSection>
        <div className="contact-actions-bar">
          <Link href="/contact" className="contact-main-cta-btn" onClick={playBookCallSound}>
            <CalendarDays className="w-4 h-4" />
            <span>Book a Call or Send Message</span>
          </Link>
        </div>
      </FadeInSection>

      {/* Description */}
      <FadeInSection>
        <p className="contact-description">
          I build Salesforce solutions and MuleSoft integrations that connect systems and keep data moving, and I bring AI into the mix wherever it adds real value.
          <br />
          Got an integration challenge or a project in mind? Let's connect!
        </p>
      </FadeInSection>

      {/* Email Display */}
      <FadeInSection>
        <p className="contact-email">
          ahmedalhofy42@gmail.com
        </p>
      </FadeInSection>

      {/* Social Links */}
      <FadeInSection>
        <div className="contact-icons">
          {contactLinks.map(({ href, icon: Icon, label }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-icon-link"
              aria-label={label}
            >
              <Icon 
                className="contact-icon" 
                {...(label === "GitHub" ? { sx: { fontSize: '1.25rem', transform: 'translateY(-1px)' } } : {})} 
              />
            </a>
          ))}
        </div>
      </FadeInSection>
    </div>
  );
}
