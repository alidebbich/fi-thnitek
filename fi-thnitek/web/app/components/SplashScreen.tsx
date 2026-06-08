"use client"
import React, { useEffect, useRef, useState } from 'react'
import { Syne } from 'next/font/google'
import LogoMark from './LogoMark'

const syne = Syne({ subsets: ['latin'], weight: '800' })

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true)
  
  // Refs for DOM elements
  const particlesRef = useRef<HTMLCanvasElement>(null)
  const routeRef = useRef<HTMLCanvasElement>(null)
  const labelsRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const logoGroupRef = useRef<HTMLDivElement>(null)
  const pulseRingRef = useRef<HTMLDivElement>(null)
  const routeCanvasWrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sessionStorage.getItem('hasSeenSplash')) {
      setIsVisible(false); return
    }
    
    // Setup Canvas context
    const cParticles = particlesRef.current!
    const ctxP = cParticles.getContext('2d')!
    const cRoute = routeRef.current!
    const ctxR = cRoute.getContext('2d')!
    
    let width = window.innerWidth
    let height = window.innerHeight
    
    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      if(cParticles) { cParticles.width = width; cParticles.height = height }
      if(cRoute) { cRoute.width = width; cRoute.height = height }
    }
    window.addEventListener('resize', handleResize)
    handleResize()

    // Particle System
    class Particle {
      x: number; y: number; size: number; speedY: number; speedX: number; alpha: number; isPurple: boolean;
      constructor() {
        this.x = Math.random() * width; this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5; this.speedY = (Math.random() * 0.5 + 0.1) * -1;
        this.speedX = (Math.random() - 0.5) * 0.2; this.alpha = Math.random() * 0.5 + 0.1;
        this.isPurple = Math.random() > 0.5;
      }
      update() {
        this.y += this.speedY; this.x += this.speedX;
        if (this.y < -10) this.y = height + 10;
        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
      }
      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.isPurple ? `rgba(242, 216, 167, ${this.alpha})` : `rgba(222, 126, 81, ${this.alpha})`;
        ctx.fill();
      }
    }

    class TrailParticle {
      x: number; y: number; size: number; alpha: number; life: number; decay: number; isPurple: boolean;
      constructor(x: number, y: number) {
        this.x = x + (Math.random() - 0.5) * 10; this.y = y + (Math.random() - 0.5) * 10;
        this.size = Math.random() * 3 + 1; this.alpha = 1; this.life = 1;
        this.decay = Math.random() * 0.03 + 0.02; this.isPurple = Math.random() > 0.5;
      }
      update() { this.life -= this.decay; this.alpha = this.life; this.y += 0.5; }
      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.isPurple ? `rgba(242, 216, 167, ${this.alpha})` : `rgba(222, 126, 81, ${this.alpha})`;
        ctx.fill();
      }
    }

    let particles: Particle[] = Array.from({length: 90}, () => new Particle())
    let trailParticles: TrailParticle[] = []
    
    let startTime: number | null = null
    let isPlaying = true
    let waypoints = [
      { name: "Bizerte", x: width * 0.45, y: height * 0.15, shown: false },
      { name: "Ariana", x: width * 0.52, y: height * 0.18, shown: false },
      { name: "Tunis", x: width * 0.55, y: height * 0.20, shown: false },
      { name: "Manouba", x: width * 0.48, y: height * 0.22, shown: false },
      { name: "Ben Arous", x: width * 0.58, y: height * 0.25, shown: false },
      { name: "Nabeul", x: width * 0.70, y: height * 0.28, shown: false },
      { name: "Zaghouan", x: width * 0.55, y: height * 0.32, shown: false },
      { name: "Béja", x: width * 0.35, y: height * 0.25, shown: false },
      { name: "Jendouba", x: width * 0.25, y: height * 0.28, shown: false },
      { name: "Kef", x: width * 0.20, y: height * 0.35, shown: false },
      { name: "Siliana", x: width * 0.40, y: height * 0.38, shown: false },
      { name: "Sousse", x: width * 0.65, y: height * 0.45, shown: false },
      { name: "Monastir", x: width * 0.70, y: height * 0.48, shown: false },
      { name: "Mahdia", x: width * 0.72, y: height * 0.53, shown: false },
      { name: "Kairouan", x: width * 0.50, y: height * 0.48, shown: false },
      { name: "Kasserine", x: width * 0.25, y: height * 0.55, shown: false },
      { name: "Sidi Bouzid", x: width * 0.45, y: height * 0.60, shown: false },
      { name: "Sfax", x: width * 0.65, y: height * 0.65, shown: false },
      { name: "Gafsa", x: width * 0.30, y: height * 0.68, shown: false },
      { name: "Tozeur", x: width * 0.15, y: height * 0.72, shown: false },
      { name: "Kebili", x: width * 0.35, y: height * 0.78, shown: false },
      { name: "Gabès", x: width * 0.60, y: height * 0.78, shown: false },
      { name: "Medenine", x: width * 0.65, y: height * 0.85, shown: false },
      { name: "Tataouine", x: width * 0.55, y: height * 0.92, shown: false }
    ]

    function easeInQuad(x: number) { return x * x }

    function drawBezierCurve(ctx: CanvasRenderingContext2D, points: typeof waypoints, t: number) {
      if (points.length < 2) return null;
      let totalLength = 0; let segments: number[] = [];
      for(let i=0; i<points.length-1; i++) {
        let dx = points[i+1].x - points[i].x; let dy = points[i+1].y - points[i].y;
        let dist = Math.sqrt(dx*dx + dy*dy); totalLength += dist; segments.push(dist);
      }
      let targetLength = totalLength * t; let currentLength = 0;
      ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
      let currentPoint = {x: points[0].x, y: points[0].y};
      
      for(let i=0; i<points.length-1; i++) {
        let segLen = segments[i];
        if (currentLength + segLen < targetLength) {
          ctx.lineTo(points[i+1].x, points[i+1].y); currentLength += segLen; currentPoint = points[i+1];
        } else {
          let ratio = (targetLength - currentLength) / segLen;
          let px = points[i].x + (points[i+1].x - points[i].x) * ratio;
          let py = points[i].y + (points[i+1].y - points[i].y) * ratio;
          ctx.lineTo(px, py); currentPoint = {x: px, y: py}; break;
        }
      }
      let grad = ctx.createLinearGradient(points[0].x, points[0].y, points[points.length-1].x, points[points.length-1].y);
      grad.addColorStop(0, '#EAA57D'); grad.addColorStop(1, '#DE7E51'); 
      ctx.strokeStyle = grad; ctx.lineWidth = 3; ctx.setLineDash([5, 10]); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.shadowColor = '#DE7E51'; ctx.shadowBlur = 10; ctx.stroke(); ctx.setLineDash([]);
      return currentPoint;
    }

    let animationFrameId: number;

    function renderLoop(timestamp: number) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      
      ctxP.clearRect(0, 0, width, height);
      ctxR.clearRect(0, 0, width, height);
      
      particles.forEach(p => { p.update(); p.draw(ctxP); });
      
      if (isPlaying) {
        // Map fade in
        if (elapsed > 100) {
           const svgMap = document.getElementById('web-tunisia-map')
           if (svgMap) svgMap.style.opacity = '1'
        }

        const routeStart = 300; const routeDur = 2600; // Slower start, longer duration
        let headPos: {x:number, y:number} | null = null;

        if (elapsed > routeStart && elapsed < routeStart + routeDur) {
          let progress = Math.min((elapsed - routeStart) / routeDur, 1);
          headPos = drawBezierCurve(ctxR, waypoints, easeInQuad(progress)); // Starts slow, accelerates
          
          waypoints.forEach((wp, i) => {
            if (!wp.shown && headPos && headPos.y >= wp.y - 15) {
              wp.shown = true;
              const el = document.getElementById(`wp-label-${i}`)
              if(el) el.style.opacity = '1';
            }
            if (wp.shown) {
              ctxR.beginPath(); ctxR.arc(wp.x, wp.y, 4, 0, Math.PI*2);
              ctxR.fillStyle = '#fff'; ctxR.shadowColor = '#DE7E51'; ctxR.shadowBlur = 10; ctxR.fill();
            }
          });
        } 
        else if (elapsed >= routeStart + routeDur && elapsed < 3500) {
          headPos = drawBezierCurve(ctxR, waypoints, 1);
          waypoints.forEach((wp, i) => {
            if (!wp.shown) { wp.shown = true; const el = document.getElementById(`wp-label-${i}`); if(el) el.style.opacity = '1'; }
            ctxR.beginPath(); ctxR.arc(wp.x, wp.y, 4, 0, Math.PI*2); ctxR.fillStyle = '#fff'; ctxR.fill();
          });
        }

        if (headPos) {
          ctxR.beginPath(); ctxR.arc(headPos.x, headPos.y, 8, 0, Math.PI*2);
          ctxR.fillStyle = '#DE7E51'; ctxR.shadowColor = '#DE7E51'; ctxR.shadowBlur = 20; ctxR.fill();
          
          ctxR.beginPath(); ctxR.arc(headPos.x, headPos.y, 16, 0, Math.PI*2);
          ctxR.fillStyle = 'rgba(222, 126, 81, 0.4)'; ctxR.fill();
        }

        // Morph Timeline
        if (elapsed > 3200 && elapsed < 3400 && routeCanvasWrapperRef.current && flashRef.current) {
           routeCanvasWrapperRef.current.style.transform = 'scale(0.5)';
           routeCanvasWrapperRef.current.style.opacity = '0';
           if(labelsRef.current) labelsRef.current.style.opacity = '0';
           flashRef.current.style.opacity = '1';
        }

        if (elapsed > 3300 && elapsed < 3500 && logoGroupRef.current && pulseRingRef.current && flashRef.current) {
           logoGroupRef.current.style.opacity = '1';
           logoGroupRef.current.style.transform = 'scale(1)';
           pulseRingRef.current.classList.add('splash-pulse-anim');
           flashRef.current.style.opacity = '0';
           
           setTimeout(() => {
             if(logoGroupRef.current) logoGroupRef.current.classList.add('splash-float-anim')
           }, 1000)
        }

        // Unmount (Cinematic scale into app)
        if (elapsed > 5500) {
           isPlaying = false;
           sessionStorage.setItem('hasSeenSplash', 'true');
           const root = document.getElementById('splash-root');
           if (root) {
             root.style.transform = 'scale(3)'; // Zoom deeply into the logo to reveal homepage
             root.style.opacity = '0';
             setTimeout(() => setIsVisible(false), 800)
           }
        }
      }
      
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        let tp = trailParticles[i]; tp.update(); tp.draw(ctxP);
        if (tp.life <= 0) trailParticles.splice(i, 1);
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    }

    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  if (!isVisible) return null

  const labelPositions = [
    { name: "Bizerte", x: '45vw', y: '15vh' },
    { name: "Ariana", x: '52vw', y: '18vh' },
    { name: "Tunis", x: '55vw', y: '20vh' },
    { name: "Manouba", x: '48vw', y: '22vh' },
    { name: "Ben Arous", x: '58vw', y: '25vh' },
    { name: "Nabeul", x: '70vw', y: '28vh' },
    { name: "Zaghouan", x: '55vw', y: '32vh' },
    { name: "Béja", x: '35vw', y: '25vh' },
    { name: "Jendouba", x: '25vw', y: '28vh' },
    { name: "Kef", x: '20vw', y: '35vh' },
    { name: "Siliana", x: '40vw', y: '38vh' },
    { name: "Sousse", x: '65vw', y: '45vh' },
    { name: "Monastir", x: '70vw', y: '48vh' },
    { name: "Mahdia", x: '72vw', y: '53vh' },
    { name: "Kairouan", x: '50vw', y: '48vh' },
    { name: "Kasserine", x: '25vw', y: '55vh' },
    { name: "Sidi Bouzid", x: '45vw', y: '60vh' },
    { name: "Sfax", x: '65vw', y: '65vh' },
    { name: "Gafsa", x: '30vw', y: '68vh' },
    { name: "Tozeur", x: '15vw', y: '72vh' },
    { name: "Kebili", x: '35vw', y: '78vh' },
    { name: "Gabès", x: '60vw', y: '78vh' },
    { name: "Medenine", x: '65vw', y: '85vh' },
    { name: "Tataouine", x: '55vw', y: '92vh' }
  ]

  return (
    <div 
      id="splash-root"
      className="fixed inset-0 z-[9999] bg-[#000000] overflow-hidden flex items-center justify-center origin-center"
      style={{ transition: 'all 800ms cubic-bezier(0.8, 0, 0.2, 1)' }}
    >
      <style dangerouslySetInnerHTML={{__html: `
        .splash-pulse-anim { animation: splashPulse 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes splashPulse { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(3.5); opacity: 0; } }
        .splash-float-anim { animation: splashFloat 3.5s ease-in-out infinite alternate; }
        @keyframes splashFloat { 0% { transform: scale(1) translateY(0); } 100% { transform: scale(1) translateY(-7px); } }
      `}} />

      <canvas ref={particlesRef} className="absolute inset-0 pointer-events-none z-0" />
      
      <div ref={routeCanvasWrapperRef} className="absolute inset-0 z-10" style={{ transition: 'all 1200ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
        {/* Accurate Tunisia Map Image */}
        <img 
          id="web-tunisia-map"
          src="/tunisia.svg" 
          alt="Map of Tunisia"
          className="absolute inset-0 w-[120%] h-[120%] max-w-none max-h-none -left-[10%] -top-[10%] object-contain opacity-0 z-0 drop-shadow-[0_0_15px_rgba(222,126,81,0.2)]"
          style={{ transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />

        <canvas ref={routeRef} className="absolute inset-0 z-10 pointer-events-none" />
        
        <div ref={labelsRef} className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-500">
          {labelPositions.map((wp, i) => (
            <div 
              key={i} id={`wp-label-${i}`}
              className="absolute text-[8px] sm:text-[10px] font-medium tracking-[1px] uppercase text-white/50 pointer-events-none transition-all duration-400 opacity-0"
              style={{ left: `calc(${wp.x} + 10px)`, top: `calc(${wp.y} - 5px)`, textShadow: '0 0 8px rgba(0,0,0,1)' }}
            >
              {wp.name}
            </div>
          ))}
        </div>
      </div>

      <div 
        ref={flashRef}
        className="absolute inset-0 pointer-events-none z-20 opacity-0"
        style={{ background: 'radial-gradient(circle, rgba(222,126,81,0.15) 0%, transparent 60%)', transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
      />

      {/* Center UI Overlay */}
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none">
        <div 
          ref={logoGroupRef}
          className="relative flex flex-col items-center opacity-0 scale-[0.8]"
          style={{ transition: 'all 1200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* Pulse Ring */}
          <div 
            ref={pulseRingRef}
            className="absolute left-1/2 top-1/2 -mt-[85px] -ml-[50px] w-[100px] h-[100px] rounded-full border border-[#DE7E51] opacity-0"
            style={{ boxShadow: '0 0 40px rgba(222, 126, 81, 0.6)' }}
          />

          {/* Actual App Logo Image */}
          <LogoMark size={100} backgroundColor="transparent" className="mb-5 drop-shadow-[0_0_30px_rgba(222,126,81,0.5)]" />

          {/* Typography */}
          <div className={`${syne.className} text-[42px] tracking-[-1px]`}>
            <span className="text-white">Fi</span> <span className="text-[#DE7E51]">Thnitek</span>
          </div>

          {/* Glass Pill */}
          <div className="mt-4 px-4 py-2 rounded-full border border-[#DE7E51]/20 bg-white/5 backdrop-blur-md">
            <span className="text-[10px] tracking-[3.5px] uppercase font-light text-white/60">
              Travel Smarter Across Tunisia
            </span>
          </div>
        </div>
      </div>

    </div>
  )
}
