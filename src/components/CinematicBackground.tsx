'use client';

import React, { useEffect, useRef } from 'react';

export default function CinematicBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX - width / 2) * 0.04;
      targetMouseY = (e.clientY - height / 2) * 0.04;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // Molecular Node Particle System
    const particleCount = Math.min(70, Math.floor(width / 20));
    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      color: string;
      alpha: number;
    }> = [];

    const colors = ['#00A8FF', '#39D9FF', '#F5B84B', '#008CFF', '#FFF1B8'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.2,
      });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const render = () => {
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Render Molecular Interconnections
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 168, 255, 0.12)';
      ctx.lineWidth = 1;

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(width / 2 + p1.x + mouseX, height / 2 + p1.y + mouseY);
            ctx.lineTo(width / 2 + p2.x + mouseX, height / 2 + p2.y + mouseY);
            ctx.stroke();
          }
        }
      }

      // Render Floating Molecular Nodes
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x > width) p.x = -width / 2;
          if (p.x < -width) p.x = width / 2;
          if (p.y > height) p.y = -height / 2;
          if (p.y < -height) p.y = height / 2;
        }

        const px = width / 2 + p.x + mouseX * 0.5;
        const py = height / 2 + p.y + mouseY * 0.5;

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Official BIONODE '26 Cinematic Hackathon Background Artwork */}
      <div
        className="absolute inset-0 bg-cover bg-top sm:bg-center bg-no-repeat pointer-events-none opacity-85 scale-100 transition-opacity duration-1000"
        style={{
          backgroundImage: `url('/bionode26-hero-banner.png')`,
          filter: 'contrast(1.15) brightness(0.92) saturate(1.1)',
        }}
      />

      {/* Atmospheric Vignette Overlay to maintain readability while keeping artwork vibrant */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#020914]/30 via-[#020914]/15 to-[#020914]/75 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(2,9,20,0.55)_100%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,168,255,0.12),transparent_70%)] pointer-events-none" />

      {/* Interactive Molecular Node Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: 0.75 }}
        aria-hidden="true"
      />
    </div>
  );
}
