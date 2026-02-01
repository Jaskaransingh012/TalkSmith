import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface CardData {
  id: number;
  title: string;
  category: string;
  color: string;
  initialX: number;
  initialY: number;
  width: number;
  height: number;
  rotation: number;
}

const CreativeLab: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  
  const engineRef = useRef<Matter.Engine | null>(null);
  const worldRef = useRef<Matter.World | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const bodiesRef = useRef<Matter.Body[]>([]);
  const mouseConstraintRef = useRef<Matter.MouseConstraint | null>(null);
  const animationFrameRef = useRef<number>(0);
  const isActiveRef = useRef(false);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  // Track if we're currently dragging to prevent scroll
  const isDraggingRef = useRef(false);

  const cards: CardData[] = [
    { id: 1, title: "Brand Identity", category: "Visual Design", color: "#f8f6f3", initialX: 15, initialY: -10, width: 180, height: 220, rotation: -12 },
    { id: 2, title: "UI Components", category: "Interface", color: "#f5f3f0", initialX: 85, initialY: -5, width: 200, height: 160, rotation: 8 },
    { id: 3, title: "Motion Study", category: "Animation", color: "#faf8f5", initialX: 25, initialY: -25, width: 160, height: 200, rotation: -5 },
    { id: 4, title: "User Research", category: "Strategy", color: "#f7f5f2", initialX: 75, initialY: -20, width: 190, height: 140, rotation: 15 },
    { id: 5, title: "Wireframes", category: "UX Design", color: "#f9f7f4", initialX: 40, initialY: -15, width: 170, height: 190, rotation: -8 },
    { id: 6, title: "Prototypes", category: "Interaction", color: "#f6f4f1", initialX: 60, initialY: -30, width: 150, height: 150, rotation: 12 },
  ];

  useEffect(() => {
    if (!sectionRef.current || !canvasContainerRef.current) return;

    const section = sectionRef.current;
    const container = canvasContainerRef.current;
    const { Engine, World, Bodies, Runner, Mouse, MouseConstraint, Events } = Matter;

    const engine = Engine.create();
    engine.gravity.y = 0;
    engineRef.current = engine;
    worldRef.current = engine.world;

    const width = container.offsetWidth;
    const height = container.offsetHeight;

    // Boundaries
    const wallThickness = 100;
    const boundaries = [
      Bodies.rectangle(width / 2, height + wallThickness / 2, width, wallThickness, { 
        isStatic: true, 
        render: { visible: false },
        friction: 0.8,
        restitution: 0.2,
        label: 'floor'
      }),
      Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height * 2, { 
        isStatic: true,
        render: { visible: false },
        label: 'wall-left'
      }),
      Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height * 2, { 
        isStatic: true,
        render: { visible: false },
        label: 'wall-right'
      }),
    ];

    World.add(engine.world, boundaries);

    // Create card bodies
    const cardBodies = cards.map((card, index) => {
      const x = (card.initialX / 100) * width;
      const y = ((card.initialY - 20) / 100) * height;
      
      const body = Bodies.rectangle(x, y, card.width, card.height, {
        restitution: 0.3,
        friction: 0.6,
        frictionAir: 0.02,
        density: 0.002,
        angle: (card.rotation * Math.PI) / 180,
        chamfer: { radius: 8 },
        label: `card-${index}`,
        inertia: Infinity, // Prevent rotation when dragging starts (optional)
      });
      
      return body;
    });

    bodiesRef.current = cardBodies;
    World.add(engine.world, cardBodies);

    // Mouse setup with scroll fix
    const mouse = Mouse.create(container);
    
    // CRITICAL FIX: Prevent Matter.js from blocking scroll
    // Matter.js adds wheel listeners by default - we need to remove them
    mouse.element.removeEventListener("mousewheel", (mouse as any).mousewheel);
    mouse.element.removeEventListener("DOMMouseScroll", (mouse as any).mousewheel);
    
    // Also disable touch action to allow scroll
    (mouse.element as HTMLElement).style.touchAction = 'pan-y';
    
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false },
      },
    });
    
    mouseConstraintRef.current = mouseConstraint;
    World.add(engine.world, mouseConstraint);

    // Track dragging state to temporarily disable scroll
    Events.on(mouseConstraint, 'startdrag', () => {
      isDraggingRef.current = true;
      container.style.touchAction = 'none'; // Disable scroll while dragging
      container.style.overflow = 'hidden';
    });

    Events.on(mouseConstraint, 'enddrag', () => {
      isDraggingRef.current = false;
      container.style.touchAction = 'pan-y'; // Re-enable scroll
      container.style.overflow = '';
    });

    // Prevent default only when actually dragging a body
    const handleMouseDown = (e: MouseEvent) => {
      // If clicking on empty space, don't start drag and allow scroll
      if (mouseConstraint.body) {
        // Only prevent default if we actually clicked a body
        e.preventDefault();
      }
    };

    container.addEventListener('mousedown', handleMouseDown, { passive: false });

    const runner = Runner.create();
    runnerRef.current = runner;

    // Sync DOM with physics
    const updateDom = () => {
      if (!isActiveRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateDom);
        return;
      }

      cardBodies.forEach((body, index) => {
        const cardEl = cardRefs.current[index];
        if (cardEl) {
          const x = body.position.x;
          const y = body.position.y;
          const angle = (body.angle * 180) / Math.PI;
          
          cardEl.style.transform = `translate(${x - cards[index].width / 2}px, ${y - cards[index].height / 2}px) rotate(${angle}deg)`;
        }
      });

      animationFrameRef.current = requestAnimationFrame(updateDom);
    };

    Runner.run(runner, engine);
    updateDom();

    // ScrollTrigger
    scrollTriggerRef.current = ScrollTrigger.create({
      trigger: section,
      start: "top 40%",
      onEnter: () => {
        isActiveRef.current = true;
        engine.gravity.y = 1;
        cardBodies.forEach(body => {
          Matter.Body.setStatic(body, false);
          Matter.Body.setVelocity(body, { 
            x: (Math.random() - 0.5) * 2, 
            y: Math.random() * 2 
          });
        });
      },
      onLeaveBack: () => {
        isActiveRef.current = false;
        engine.gravity.y = 0;
        
        cardBodies.forEach((body, index) => {
          const card = cards[index];
          const x = (card.initialX / 100) * width;
          const y = ((card.initialY - 20) / 100) * height;
          
          Matter.Body.setPosition(body, { x, y });
          Matter.Body.setAngle(body, (card.rotation * Math.PI) / 180);
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngularVelocity(body, 0);
          Matter.Sleeping.set(body, true);
          
          const cardEl = cardRefs.current[index];
          if (cardEl) {
            cardEl.style.transform = `translate(${x - card.width / 2}px, ${y - card.height / 2}px) rotate(${card.rotation}deg)`;
          }
        });
      },
    });

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.offsetWidth;
      const newHeight = container.offsetHeight;
      
      Matter.Body.setPosition(boundaries[0], { x: newWidth / 2, y: newHeight + wallThickness / 2 });
      Matter.Body.setPosition(boundaries[2], { x: newWidth + wallThickness / 2, y: newHeight / 2 });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameRef.current);
      container.removeEventListener('mousedown', handleMouseDown);
      
      if (scrollTriggerRef.current) {
        scrollTriggerRef.current.kill();
      }
      
      if (runnerRef.current) {
        Runner.stop(runnerRef.current);
      }
      
      if (engineRef.current) {
        World.clear(engineRef.current.world, false);
        Engine.clear(engineRef.current);
      }
    };
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="relative w-full min-h-screen bg-[#fafafa] overflow-hidden"
           style={{
       backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E")`,
     }}
   >
     {/* Pencil Sketch Filter */}
     <svg className="absolute w-0 h-0">
       <defs>
         <filter id="pencil-sketch" x="-20%" y="-20%" width="140%" height="140%">
           <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" result="noise" />
           <feDisplacementMap in="SourceGraphic" in2="noise" scale="2" xChannelSelector="R" yChannelSelector="G" />
           <feGaussianBlur stdDeviation="0.3" />
         </filter>
       </defs>
     </svg>

     {/* Physics Container - pointer-events: none allows scroll through empty areas */}
     <div 
       ref={canvasContainerRef}
       className="absolute inset-0 w-full h-full"
       style={{ 
         touchAction: 'pan-y', // Allow vertical scroll
         pointerEvents: 'none' // Let scroll pass through to section
       }}
     >
       {/* Floating Cards - pointer-events: auto enables interaction only on cards */}
       {cards.map((card, index) => (
         <div
           key={card.id}
           ref={el => cardRefs.current[index] = el}
           className="absolute select-none"
           style={{
             width: card.width,
             height: card.height,
             left: 0,
             top: 0,
             pointerEvents: 'auto', // Re-enable clicks only on cards
             cursor: isDraggingRef.current ? 'grabbing' : 'grab',
             transform: `translate(${(card.initialX / 100) * (typeof window !== 'undefined' ? window.innerWidth : 1000) - card.width / 2}px, ${((card.initialY - 20) / 100) * (typeof window !== 'undefined' ? window.innerHeight : 800) - card.height / 2}px) rotate(${card.rotation}deg)`,
             willChange: 'transform',
           }}
         >
           <div 
             className="w-full h-full rounded-lg p-4 flex flex-col justify-between relative overflow-hidden group transition-shadow duration-300 hover:shadow-lg"
             style={{
               backgroundColor: card.color,
               border: '2px solid #d4d0c8',
               boxShadow: '2px 2px 0px rgba(0,0,0,0.05), inset 0 0 20px rgba(0,0,0,0.02)',
               filter: 'url(#pencil-sketch)',
             }}
           >
             {/* Sketch lines overlay */}
             <div className="absolute inset-0 opacity-20 pointer-events-none" 
               style={{
                 backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 2px, #8b8680 2px, #8b8680 3px)`,
                 mixBlendMode: 'multiply'
               }}
             />
             
             {/* Card Content */}
             <div className="relative z-10">
               <div className="w-8 h-8 rounded-full border-2 border-gray-400 mb-3 opacity-60" 
                 style={{ filter: 'url(#pencil-sketch)' }}
               />
               <h3 className="font-serif text-gray-700 text-lg leading-tight mb-1" 
                 style={{ fontFamily: '"Georgia", serif' }}>
                 {card.title}
               </h3>
               <p className="text-xs text-gray-500 uppercase tracking-wider" 
                 style={{ fontFamily: '"Courier New", monospace' }}>
                 {card.category}
               </p>
             </div>

             <div className="relative z-10 flex justify-between items-end opacity-40">
               <div className="w-12 h-1 bg-gray-400 rounded-full" />
               <div className="w-4 h-4 border border-gray-400 rounded-sm rotate-12" />
             </div>
           </div>
         </div>
       ))}
     </div>

     {/* Center Content - Always on top */}
     <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pointer-events-none">
       <div className="text-center pointer-events-auto max-w-2xl mx-auto">
         <div className="mb-8 flex justify-center">
           <svg width="60" height="60" viewBox="0 0 60 60" className="opacity-30">
             <circle cx="30" cy="30" r="28" fill="none" stroke="#8b8680" strokeWidth="1" strokeDasharray="4 2" />
             <circle cx="30" cy="30" r="20" fill="none" stroke="#8b8680" strokeWidth="0.5" />
           </svg>
         </div>

         <h1 className="text-5xl md:text-7xl font-serif text-gray-800 mb-6 tracking-tight"
           style={{ 
             fontFamily: '"Playfair Display", "Georgia", serif',
             textShadow: '1px 1px 0px rgba(0,0,0,0.05)'
           }}>
           Our Creative Lab
         </h1>
         
         <p className="text-lg md:text-xl text-gray-500 mb-10 font-light tracking-wide"
           style={{ fontFamily: '"Courier New", monospace' }}>
           Where breakthroughs begin, and ideas take shape.
         </p>

         <button 
           className="group relative px-8 py-3 bg-transparent overflow-hidden rounded-full transition-all duration-300 hover:scale-105 active:scale-95"
           style={{
             border: '2px solid #8b8680',
             boxShadow: '3px 3px 0px rgba(0,0,0,0.08)',
           }}
           onClick={() => {
             window.scrollTo({ top: window.scrollY + window.innerHeight, behavior: 'smooth' });
           }}
         >
           <span className="relative z-10 text-gray-700 font-medium text-sm uppercase tracking-widest"
             style={{ fontFamily: '"Courier New", monospace' }}>
             Explore now
           </span>
           <div className="absolute inset-0 bg-gray-100 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
         </button>
       </div>
     </div>

     {/* Decorative elements */}
     <div className="absolute top-20 left-10 w-32 h-32 border border-gray-300 rounded-full opacity-20 pointer-events-none" 
       style={{ filter: 'url(#pencil-sketch)' }} />
     <div className="absolute bottom-40 right-20 w-24 h-24 border border-gray-300 rotate-45 opacity-20 pointer-events-none" 
       style={{ filter: 'url(#pencil-sketch)' }} />
   </section>
 );
};

export default CreativeLab;