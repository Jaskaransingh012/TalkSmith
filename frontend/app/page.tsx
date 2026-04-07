"use client"
import TalkSmithLanding from "@/components/HomePage";
import { useEffect } from "react";



export default function Home() {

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

