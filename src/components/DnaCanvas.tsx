'use client';

import React, { useEffect, useRef } from 'react';

interface DnaCanvasProps {
  className?: string;
  speed?: number;
  particlesCount?: number;
  opacity?: number;
}

export default function DnaCanvas({
  className = '',
  speed = 0.015,
  particlesCount = 45,
  opacity = 0.85,
}: DnaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let angle = 0;
    const numNodes = particlesCount;
    const radius = Math.min(width * 0.18, 160);
    const strandSpacing = height / (numNodes * 0.65);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const centerX = width * 0.5;
      angle += speed;

      for (let i = 0; i < numNodes; i++) {
        const y = (i * strandSpacing + (angle * 40) % (height + 100)) - 50;
        if (y < -50 || y > height + 50) continue;

        const phase = i * 0.22 + angle;
        const x1 = centerX + Math.sin(phase) * radius;
        const z1 = Math.cos(phase); // -1 (back) to 1 (front)

        const x2 = centerX - Math.sin(phase) * radius;
        const z2 = -z1;

        const size1 = Math.max(1.8, (z1 + 1.2) * 3.5);
        const size2 = Math.max(1.8, (z2 + 1.2) * 3.5);

        const alpha1 = Math.max(0.15, (z1 + 1.2) * 0.45) * opacity;
        const alpha2 = Math.max(0.15, (z2 + 1.2) * 0.45) * opacity;

        // Base pair connecting bridge
        if (Math.abs(z1) < 0.95) {
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.strokeStyle = `rgba(0, 240, 255, ${Math.min(alpha1, alpha2) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Center hydrogen bond node
          const midX = (x1 + x2) / 2;
          ctx.beginPath();
          ctx.arc(midX, y, 1.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(230, 200, 117, ${Math.min(alpha1, alpha2) * 0.5})`;
          ctx.fill();
        }

        // Strand 1 (Cyan / Bioluminescent Blue)
        ctx.beginPath();
        ctx.arc(x1, y, size1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255, ${alpha1})`;
        ctx.shadowColor = 'rgba(0, 240, 255, 0.8)';
        ctx.shadowBlur = size1 * 3;
        ctx.fill();

        // Strand 2 (Electric Teal / Champagne Gold tint)
        ctx.beginPath();
        ctx.arc(x2, y, size2, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? `rgba(230, 200, 117, ${alpha2})` : `rgba(13, 223, 186, ${alpha2})`;
        ctx.shadowColor = i % 3 === 0 ? 'rgba(230, 200, 117, 0.7)' : 'rgba(13, 223, 186, 0.8)';
        ctx.shadowBlur = size2 * 3;
        ctx.fill();

        ctx.shadowBlur = 0; // reset
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [speed, particlesCount, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    />
  );
}
