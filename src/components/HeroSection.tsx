"use client";

import Link from "next/link";
import { playSayHiSound } from "@/lib/uiSounds";
import { useState, useEffect } from "react";
import { Patrick_Hand } from "next/font/google";
import Image, { StaticImageData } from "next/image";
import { MdEmail } from "react-icons/md";
import { TypingEffect } from "@/components/typing-effect";
import FractalTree from "@/components/FractalTree";
import FadeInSection from "@/components/FadeInSection";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import "@/styles/components/HeroSection.css";

const patrickHand = Patrick_Hand({ weight: "400", subsets: ["latin"] });

interface HeroSectionProps {
  profileImage: string | StaticImageData;
  introComplete?: boolean;
}

export function HeroSection({ profileImage, introComplete = false }: HeroSectionProps) {
  const [startTyping, setStartTyping] = useState(false);

  useEffect(() => {
    if (introComplete) {
      const timer = setTimeout(() => setStartTyping(true), 300);
      return () => clearTimeout(timer);
    }
  }, [introComplete]);

  return (
    <section id="hero" className="hero-section">
      <FadeInSection className="relative z-10">
        <div className="profile-container relative mx-auto mb-4 w-[140px] h-[140px] md:w-[150px] md:h-[150px] group">
          <Avatar className="absolute inset-0 w-full h-full p-[3px] bg-gradient-to-b from-slate-200 to-slate-400 dark:from-slate-500 dark:to-slate-700 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.35)]">
            <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center overflow-hidden">
              <AvatarImage asChild src={typeof profileImage === 'string' ? profileImage : profileImage.src}>
                <Image
                  src={profileImage}
                  alt="Profile"
                  width={150}
                  height={150}
                  className="aspect-square object-cover"
                />
              </AvatarImage>
              <AvatarFallback>AA</AvatarFallback>
            </div>
          </Avatar>
          <div className="profile-pulse-overlay" />
        </div>

        <h1 className={`hero-title ${patrickHand.className}`}>
          <span className="hero-greeting">Hi,</span>
          {startTyping && (
            <TypingEffect
              words={[
                { text: "", color: "white" },
                { text: "Ahmed", className: "typing-word-ahmed" },
                { text: "here.", className: "typing-word-here" },
              ]}
              typingSpeed={130}
            />
          )}
        </h1>

        <p className="hero-subtitle">
          I create stuff sometimes.
        </p>

        <p className="hero-description">
          Motivated individual passionate about AI and Data Science. Currently an Associate
          Solutions Engineer at Arcsen, building Salesforce solutions and MuleSoft integrations while expanding expertise in 
          AI, automation, and data-driven solutions, continuously learning and staying up to date.
        </p>

        <div className="mt-0 flex justify-center">
          <div className="w-32 h-32">
            <FractalTree />
          </div>
        </div>

        <div className="mt-4 sm:mt-6">
          <Link href="/contact" className="contact-button" onClick={playSayHiSound}>
            <MdEmail className="contact-button-icon" />
            Say hi!
          </Link>
        </div>
      </FadeInSection>
    </section>
  );
}


