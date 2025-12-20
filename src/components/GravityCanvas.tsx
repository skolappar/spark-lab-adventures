import React, { useRef, useEffect, useCallback } from 'react';
import { CelestialBody, Vector2D } from '@/types/physics';

interface GravityCanvasProps {
  bodies: CelestialBody[];
  showTrails: boolean;
  showVectors: boolean;
  onCanvasClick: (position: Vector2D, velocity: Vector2D) => void;
  width: number;
  height: number;
}

export const GravityCanvas: React.FC<GravityCanvasProps> = ({
  bodies,
  showTrails,
  showVectors,
  onCanvasClick,
  width,
  height,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStart = useRef<Vector2D | null>(null);
  const dragEnd = useRef<Vector2D | null>(null);
  const isDragging = useRef(false);

  const drawStars = useCallback((ctx: CanvasRenderingContext2D) => {
    // Draw background stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 200; i++) {
      const x = (i * 7919) % width; // Prime number for pseudo-random distribution
      const y = (i * 6271) % height;
      const size = ((i * 3571) % 3) + 0.5;
      const opacity = 0.2 + ((i * 2903) % 8) / 10;
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [width, height]);

  const drawTrail = useCallback((ctx: CanvasRenderingContext2D, body: CelestialBody) => {
    if (body.trail.length < 2) return;

    ctx.beginPath();
    ctx.moveTo(body.trail[0].x, body.trail[0].y);

    for (let i = 1; i < body.trail.length; i++) {
      const alpha = i / body.trail.length;
      ctx.strokeStyle = body.color.replace(')', `, ${alpha * 0.6})`).replace('hsl', 'hsla');
      ctx.lineWidth = (body.radius / 3) * alpha;
      ctx.lineTo(body.trail[i].x, body.trail[i].y);
    }
    ctx.stroke();
  }, []);

  const drawBody = useCallback((ctx: CanvasRenderingContext2D, body: CelestialBody) => {
    // Glow effect
    const gradient = ctx.createRadialGradient(
      body.position.x,
      body.position.y,
      0,
      body.position.x,
      body.position.y,
      body.radius * 3
    );

    if (body.isStar) {
      gradient.addColorStop(0, body.color);
      gradient.addColorStop(0.3, body.color.replace(')', ', 0.8)').replace('hsl', 'hsla'));
      gradient.addColorStop(0.6, body.color.replace(')', ', 0.3)').replace('hsl', 'hsla'));
      gradient.addColorStop(1, 'transparent');
    } else {
      gradient.addColorStop(0, body.color);
      gradient.addColorStop(0.7, body.color.replace(')', ', 0.5)').replace('hsl', 'hsla'));
      gradient.addColorStop(1, 'transparent');
    }

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(body.position.x, body.position.y, body.radius * (body.isStar ? 3 : 2), 0, Math.PI * 2);
    ctx.fill();

    // Core
    const coreGradient = ctx.createRadialGradient(
      body.position.x - body.radius * 0.3,
      body.position.y - body.radius * 0.3,
      0,
      body.position.x,
      body.position.y,
      body.radius
    );
    coreGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    coreGradient.addColorStop(0.3, body.color);
    coreGradient.addColorStop(1, body.color.replace(')', ', 0.8)').replace('hsl', 'hsla'));

    ctx.fillStyle = coreGradient;
    ctx.beginPath();
    ctx.arc(body.position.x, body.position.y, body.radius, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const drawVelocityVector = useCallback((ctx: CanvasRenderingContext2D, body: CelestialBody) => {
    const scale = 10;
    const endX = body.position.x + body.velocity.x * scale;
    const endY = body.position.y + body.velocity.y * scale;

    ctx.strokeStyle = 'hsl(150, 80%, 50%)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(body.position.x, body.position.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Arrow head
    const angle = Math.atan2(body.velocity.y, body.velocity.x);
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - 10 * Math.cos(angle - Math.PI / 6),
      endY - 10 * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
      endX - 10 * Math.cos(angle + Math.PI / 6),
      endY - 10 * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
  }, []);

  const drawDragIndicator = useCallback((ctx: CanvasRenderingContext2D) => {
    if (!dragStart.current || !dragEnd.current) return;

    const dx = dragEnd.current.x - dragStart.current.x;
    const dy = dragEnd.current.y - dragStart.current.y;

    // Draw velocity indicator line
    ctx.strokeStyle = 'hsl(180, 100%, 50%)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(dragStart.current.x, dragStart.current.y);
    ctx.lineTo(dragEnd.current.x, dragEnd.current.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw preview circle
    ctx.strokeStyle = 'hsl(180, 100%, 50%)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(dragStart.current.x, dragStart.current.y, 15, 0, Math.PI * 2);
    ctx.stroke();

    // Draw velocity magnitude
    const velocity = Math.sqrt(dx * dx + dy * dy) / 20;
    ctx.fillStyle = 'hsl(180, 100%, 50%)';
    ctx.font = '14px Orbitron';
    ctx.fillText(`v: ${velocity.toFixed(1)}`, dragStart.current.x + 20, dragStart.current.y - 20);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = 'hsl(230, 25%, 5%)';
    ctx.fillRect(0, 0, width, height);

    // Draw background stars
    drawStars(ctx);

    // Draw trails
    if (showTrails) {
      bodies.forEach(body => drawTrail(ctx, body));
    }

    // Draw bodies
    bodies.forEach(body => drawBody(ctx, body));

    // Draw velocity vectors
    if (showVectors) {
      bodies.forEach(body => drawVelocityVector(ctx, body));
    }

    // Draw drag indicator
    if (isDragging.current) {
      drawDragIndicator(ctx);
    }
  }, [bodies, showTrails, showVectors, width, height, drawStars, drawTrail, drawBody, drawVelocityVector, drawDragIndicator]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragStart.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    dragEnd.current = { ...dragStart.current };
    isDragging.current = true;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragEnd.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseUp = () => {
    if (!dragStart.current || !dragEnd.current) return;

    const velocity: Vector2D = {
      x: (dragEnd.current.x - dragStart.current.x) / 20,
      y: (dragEnd.current.y - dragStart.current.y) / 20,
    };

    onCanvasClick(dragStart.current, velocity);

    dragStart.current = null;
    dragEnd.current = null;
    isDragging.current = false;
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="cursor-crosshair rounded-xl border border-border/30 neon-border"
      style={{ touchAction: 'none' }}
    />
  );
};
