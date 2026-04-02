"use client"
import Image from "next/image";
import Hero from "./(components)/(Home)/Hero";
import FeatureDemo from "@/components/FeatureDemo";
import { useEffect, useRef, useState } from "react";

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import  {ScrollTimeLine}  from "@/components/lightswind/scroll-timeline";
// import Orb from "@/components/Orb/Orb";
import { LightRays } from "@/components/ui/light-rays";
import CreativeLabWrapper from "@/components/CreativeLabWrapper";
import CreativeLab from "@/components/CreativeLabSection";
import TalkSmithLanding from "@/components/HomePage";
// import CreativeLab from "@/components/CreativeLabSection";

gsap.registerPlugin(ScrollTrigger);

const events = [
  {
    year: "01",
    title: "AI Mock Interviews",
    subtitle: "Practice Like the Real Thing",
    description:
      "Simulate real interview environments with AI-driven questions tailored to your role, experience level, and company type."
  },
  {
    year: "02",
    title: "Real-Time Feedback",
    subtitle: "Clarity • Confidence • Structure",
    description:
      "Get instant feedback on your answers, including confidence level, clarity of thought, filler words, and overall communication quality."
  },
  {
    year: "03",
    title: "Voice & Delivery Analysis",
    subtitle: "Beyond Just Transcripts",
    description:
      "Analyze tone, pace, pauses, and nervousness from your voice to improve how you sound — not just what you say."
  },
  {
    year: "04",
    title: "Role-Specific Questioning",
    subtitle: "Tech • HR • Behavioral",
    description:
      "Practice interviews customized for software engineers, product roles, HR rounds, and behavioral assessments."
  },
  {
    year: "05",
    title: "AI Scorecards",
    subtitle: "Track Your Progress",
    description:
      "Receive detailed interview scorecards with strengths, weaknesses, and actionable suggestions after every session."
  },
  {
    year: "06",
    title: "Unlimited Practice",
    subtitle: "Train Anytime",
    description:
      "Practice interviews anytime, anywhere — no scheduling, no pressure, just consistent improvement."
  }
];



export default function Home() {

  const childRef = useRef(null);

  useEffect(() => {
    const element = childRef.current;

    gsap.to(element, {
      width: '90vw',
      borderRadius: '50px',
      left: '50%',
      xPercent: -50,
      overflow: 'hidden',
      scrollTrigger: {
        trigger: element,
        start: 'top top',
        end: '+=500',
        scrub: 1,
        pin:true,
        // markers:true
      }
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);



  return (
    // <div style={{
    //   background: "#e5e9eb",
    //   minHeight: '200vh',
    //   padding: '0'
    // }}>
    //   <div

    //     ref={childRef}

    //     className="bg-[#050505] relative">
    //     <div className="absolute inset-0 w-full overflow-hidden rounded-xl border">
    //       <LightRays />
    //     </div>

    //     <Hero />
    //   </div>

    //   <div className="bg-black w-[90vw] mx-auto rounded-[50px] mt-20">
    //     <FeatureDemo />
    //   </div>


    //   <div className="bg-black w-[90vw] mx-auto rounded-[50px] mt-20">
    //     <ScrollTimeLine />
    //   </div>


    //   <div className="bg-black w-[90vw] mx-auto rounded-[50px] mt-20">
    //     <CreativeLab/>
    //   </div>


    // </div>

    <TalkSmithLanding />
  );
}

