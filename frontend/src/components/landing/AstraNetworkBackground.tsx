'use client';

import React, { useEffect, useRef } from 'react';

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseRadius: number;
  pulsePhase: number;
  color: string;
}

interface Connection {
  p1: number;
  p2: number;
}

interface DataPacket {
  connIndex: number;
  progress: number;
  speed: number;
  size: number;
  color: string;
}

interface ScrollBeam {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
  width: number;
  color: string;
}

export const AstraNetworkBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Track scroll
    let targetScrollY = window.scrollY;
    let currentScrollY = window.scrollY;
    let scrollVelocity = 0;
    let lastScrollTime = performance.now();

    const handleScroll = () => {
      const now = performance.now();
      const dt = Math.max(1, now - lastScrollTime);
      const newScroll = window.scrollY;
      scrollVelocity = (newScroll - targetScrollY) / dt;
      targetScrollY = newScroll;
      lastScrollTime = now;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Track mouse for interactive parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 2;
      targetMouseY = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Canvas sizing with DPR support for ultra-crisp HD Retina rendering
    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // ── 1. Color Palette (Clean Luxury Light Mode: Sky, Violet, Champagne, Aquamarine) ──
    const colors = {
      sky: 'rgba(14, 165, 233, ',      // Sky Blue
      cyan: 'rgba(56, 189, 248, ',     // Electric Cyan
      violet: 'rgba(99, 102, 241, ',   // Iris Violet
      magenta: 'rgba(168, 85, 247, ',  // Orchid Purple
      bronze: 'rgba(197, 168, 128, ',  // Antique Champagne Bronze
      teal: 'rgba(20, 184, 166, ',     // Luminous Teal
    };

    const paletteList = [colors.sky, colors.violet, colors.bronze, colors.cyan, colors.teal];

    // ── 2. Initialize 3D Synaptic Constellation Nodes (Option 3) ──
    const isMobile = width < 768;
    const nodeCount = isMobile ? 38 : 76;
    const boundX = isMobile ? 420 : 780;
    const boundY = isMobile ? 500 : 850;
    const boundZ = 400;
    const fov = 440;

    const nodes: Node3D[] = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * boundX * 2,
        y: (Math.random() - 0.5) * boundY * 2,
        z: (Math.random() - 0.5) * boundZ * 2,
        vx: (Math.random() - 0.5) * (prefersReducedMotion ? 0.05 : 0.35),
        vy: (Math.random() - 0.5) * (prefersReducedMotion ? 0.05 : 0.35),
        vz: (Math.random() - 0.5) * (prefersReducedMotion ? 0.05 : 0.35),
        baseRadius: Math.random() * 2.5 + 1.8,
        pulsePhase: Math.random() * Math.PI * 2,
        color: paletteList[Math.floor(Math.random() * paletteList.length)],
      });
    }

    // Dynamic Connections between nearest neighbors
    let connections: Connection[] = [];
    const maxConnDistance = isMobile ? 150 : 210;

    const buildConnections = () => {
      const conns: Connection[] = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < maxConnDistance * maxConnDistance) {
            conns.push({ p1: i, p2: j });
          }
        }
      }
      return conns;
    };

    connections = buildConnections();

    // Data Packets running through connections
    const packets: DataPacket[] = [];
    const packetCount = isMobile ? 22 : 44;
    for (let i = 0; i < packetCount; i++) {
      packets.push({
        connIndex: Math.floor(Math.random() * Math.max(1, connections.length)),
        progress: Math.random(),
        speed: (Math.random() * 0.01 + 0.005) * (prefersReducedMotion ? 0.3 : 1),
        size: Math.random() * 2.2 + 1.5,
        color: paletteList[Math.floor(Math.random() * paletteList.length)],
      });
    }

    // ── 3. Scroll-Reactive Vertical Light Conduits (Option 3) ──
    const scrollBeams: ScrollBeam[] = [];
    const beamCount = isMobile ? 12 : 24;
    for (let i = 0; i < beamCount; i++) {
      scrollBeams.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: Math.random() * 2.2 + 1.2,
        length: Math.random() * 160 + 100,
        opacity: Math.random() * 0.4 + 0.25,
        width: Math.random() * 1.8 + 1.0,
        color: paletteList[Math.floor(Math.random() * paletteList.length)],
      });
    }

    // ── 4. Luminous Chromatic Silk Mesh Ribbon Waves (Option 1 - Vivid & Refined) ──
    let waveTime = 0;

    const silkRibbons = [
      {
        amplitude: 80,
        wavelength: 0.0016,
        speed: 0.008,
        colorGradStart: 'rgba(14, 165, 233, 0.35)',   // Radiant Sky Blue
        colorGradMid: 'rgba(56, 189, 248, 0.22)',     // Electric Cyan
        strokeColor: 'rgba(14, 165, 233, 0.70)',
        yRatio: 0.20,
      },
      {
        amplitude: 110,
        wavelength: 0.0012,
        speed: -0.006,
        colorGradStart: 'rgba(99, 102, 241, 0.32)',   // Luminous Violet
        colorGradMid: 'rgba(168, 85, 247, 0.20)',     // Radiant Orchid
        strokeColor: 'rgba(99, 102, 241, 0.65)',
        yRatio: 0.42,
      },
      {
        amplitude: 75,
        wavelength: 0.0020,
        speed: 0.009,
        colorGradStart: 'rgba(197, 168, 128, 0.30)',  // Antique Champagne Gold
        colorGradMid: 'rgba(234, 179, 8, 0.16)',      // Golden Spark
        strokeColor: 'rgba(197, 168, 128, 0.70)',
        yRatio: 0.65,
      },
      {
        amplitude: 95,
        wavelength: 0.0014,
        speed: -0.007,
        colorGradStart: 'rgba(20, 184, 166, 0.28)',   // Luminous Aquamarine
        colorGradMid: 'rgba(14, 165, 233, 0.18)',     // Sky Blue
        strokeColor: 'rgba(20, 184, 166, 0.60)',
        yRatio: 0.85,
      },
    ];

    // Ambient floating orbs (luminous chromatic light bloom)
    const orbs = [
      {
        xRatio: 0.84,
        yRatio: 0.22,
        radius: 460,
        color: 'rgba(14, 165, 233, 0.18)',
        pulseSpeed: 0.014,
      },
      {
        xRatio: 0.12,
        yRatio: 0.52,
        radius: 520,
        color: 'rgba(99, 102, 241, 0.16)',
        pulseSpeed: 0.010,
      },
      {
        xRatio: 0.78,
        yRatio: 0.80,
        radius: 480,
        color: 'rgba(197, 168, 128, 0.16)',
        pulseSpeed: 0.018,
      },
      {
        xRatio: 0.30,
        yRatio: 0.15,
        radius: 400,
        color: 'rgba(56, 189, 248, 0.14)',
        pulseSpeed: 0.012,
      },
    ];

    // Main 60 FPS Render Loop
    let angleY = 0;
    let angleX = 0;

    const render = () => {
      // Smooth scroll interpolation
      currentScrollY += (targetScrollY - currentScrollY) * 0.08;

      // Mouse smoothing
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      waveTime += prefersReducedMotion ? 0.003 : 0.015;

      // ── Step A: Clear with Clean Platinum-Ivory Base ──
      ctx.fillStyle = '#fafbfc';
      ctx.fillRect(0, 0, width, height);

      // Subtle warm gradient underlay
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#fbfbfd');
      bgGrad.addColorStop(0.5, '#f8fafc');
      bgGrad.addColorStop(1, '#f1f5f9');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // ── Step B: Render Luminous Chromatic Ambient Blooms ──
      for (const orb of orbs) {
        const pulse = 1 + Math.sin(waveTime * orb.pulseSpeed * 60) * 0.12;
        const ox = orb.xRatio * width + Math.sin(waveTime * 0.4) * 40;
        const oy = orb.yRatio * height + Math.cos(waveTime * 0.3) * 40;
        const oRadius = orb.radius * pulse;

        const orbGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, oRadius);
        orbGrad.addColorStop(0, orb.color);
        orbGrad.addColorStop(0.65, orb.color.replace(/[\d\.]+\)$/, '0.04)'));
        orbGrad.addColorStop(1, 'rgba(250, 251, 252, 0)');

        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(ox, oy, oRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // ── Step C: Render Luminous Silk Mesh Waves (Option 1) ──
      for (let rIdx = 0; rIdx < silkRibbons.length; rIdx++) {
        const ribbon = silkRibbons[rIdx];
        const baseCy = (ribbon.yRatio * height + currentScrollY * 0.18) % (height * 1.35);

        ctx.beginPath();
        ctx.moveTo(0, height);

        const step = 24;
        for (let x = 0; x <= width + step; x += step) {
          const wavePhase = x * ribbon.wavelength + waveTime * ribbon.speed * 60;
          const scrollWobble = Math.sin(x * 0.0018 + currentScrollY * 0.002) * 16;
          const y =
            baseCy +
            Math.sin(wavePhase) * ribbon.amplitude +
            Math.cos(wavePhase * 0.65 + rIdx) * (ribbon.amplitude * 0.4) +
            scrollWobble;

          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        // Chromatic multi-stop gradient fill
        const rGrad = ctx.createLinearGradient(0, baseCy - ribbon.amplitude, width, baseCy + ribbon.amplitude * 2.5);
        rGrad.addColorStop(0, ribbon.colorGradStart);
        rGrad.addColorStop(0.45, ribbon.colorGradMid);
        rGrad.addColorStop(1, 'rgba(250, 251, 252, 0)');

        ctx.fillStyle = rGrad;
        ctx.fill();

        // Luminous filament crest line (Fiber-optic spun glass shimmer)
        ctx.beginPath();
        for (let x = 0; x <= width; x += step) {
          const wavePhase = x * ribbon.wavelength + waveTime * ribbon.speed * 60;
          const scrollWobble = Math.sin(x * 0.0018 + currentScrollY * 0.002) * 16;
          const y =
            baseCy +
            Math.sin(wavePhase) * ribbon.amplitude +
            Math.cos(wavePhase * 0.65 + rIdx) * (ribbon.amplitude * 0.4) +
            scrollWobble;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ribbon.strokeColor;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // ── Step D: Render Vertical Scroll Data-Beams (Option 3) ──
      for (const beam of scrollBeams) {
        const dynSpeed = beam.speed + Math.abs(scrollVelocity) * 0.4;
        beam.y += dynSpeed;
        if (beam.y > height + beam.length) {
          beam.y = -beam.length;
          beam.x = Math.random() * width;
        }

        const bGrad = ctx.createLinearGradient(beam.x, beam.y - beam.length, beam.x, beam.y);
        bGrad.addColorStop(0, `${beam.color}0)`);
        bGrad.addColorStop(0.7, `${beam.color}${beam.opacity * 0.8})`);
        bGrad.addColorStop(1, `${beam.color}${beam.opacity * 1.4})`);

        ctx.beginPath();
        ctx.moveTo(beam.x, beam.y - beam.length);
        ctx.lineTo(beam.x, beam.y);
        ctx.strokeStyle = bGrad;
        ctx.lineWidth = beam.width;
        ctx.stroke();

        // Photon glow point
        ctx.beginPath();
        ctx.arc(beam.x, beam.y, beam.width * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `${beam.color}${beam.opacity * 1.8})`;
        ctx.fill();
      }

      // ── Step E: Render 3D Synaptic Constellation & Quantum Nodes (Option 3) ──
      if (!prefersReducedMotion) {
        angleY += (mouseX * 0.35 - angleY) * 0.03 + 0.0008;
        angleX += (-mouseY * 0.25 - angleX) * 0.03;
      }

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const cx = width * 0.52;
      const cy = height * 0.42;

      // Project 3D nodes to 2D screen
      const projected = nodes.map((node) => {
        node.x += node.vx;
        node.y += node.vy;
        node.z += node.vz;

        if (Math.abs(node.x) > boundX) node.vx *= -1;
        if (Math.abs(node.y) > boundY) node.vy *= -1;
        if (Math.abs(node.z) > boundZ) node.vz *= -1;

        let x1 = node.x * cosY - node.z * sinY;
        let z1 = node.z * cosY + node.x * sinY;
        let y1 = node.y * cosX - z1 * sinX;
        let z2 = z1 * cosX + node.y * sinX;

        const scrollZOffset = (currentScrollY * 0.14) % 350;
        const depth = z2 + 820 - scrollZOffset;
        const scale = fov / Math.max(depth, 80);

        return {
          screenX: cx + x1 * scale,
          screenY: cy + y1 * scale,
          scale,
          depth: z2,
          color: node.color,
          radius: node.baseRadius * scale,
          pulsePhase: node.pulsePhase,
          raw: node,
        };
      });

      if (Math.random() < 0.02) {
        connections = buildConnections();
      }

      // 1. Draw Synaptic Connection Lines (Crisp & Luminous)
      for (const conn of connections) {
        if (conn.p1 >= projected.length || conn.p2 >= projected.length) continue;
        const p1 = projected[conn.p1];
        const p2 = projected[conn.p2];

        const dx = p1.screenX - p2.screenX;
        const dy = p1.screenY - p2.screenY;
        const screenDist = Math.sqrt(dx * dx + dy * dy);

        if (screenDist < maxConnDistance * 1.35) {
          const depthAlpha = Math.max(0.18, Math.min(0.65, (p1.depth + boundZ) / (boundZ * 1.8)));
          const distAlpha = 1 - screenDist / (maxConnDistance * 1.35);
          const lineAlpha = (distAlpha * depthAlpha * 0.55).toFixed(3);

          ctx.beginPath();
          ctx.moveTo(p1.screenX, p1.screenY);
          ctx.lineTo(p2.screenX, p2.screenY);
          ctx.strokeStyle = `rgba(14, 165, 233, ${lineAlpha})`;
          ctx.lineWidth = Math.max(0.7, (p1.scale + p2.scale) * 0.55);
          ctx.stroke();
        }
      }

      // 2. Draw Synaptic Data Packets (Pulsing Photons along paths)
      for (const pkt of packets) {
        if (pkt.connIndex >= connections.length) {
          pkt.connIndex = Math.floor(Math.random() * connections.length);
          continue;
        }

        const conn = connections[pkt.connIndex];
        if (!conn || conn.p1 >= projected.length || conn.p2 >= projected.length) continue;

        const p1 = projected[conn.p1];
        const p2 = projected[conn.p2];

        pkt.progress += pkt.speed + Math.abs(scrollVelocity) * 0.006;
        if (pkt.progress >= 1) {
          pkt.progress = 0;
          pkt.connIndex = Math.floor(Math.random() * connections.length);
        }

        const px = p1.screenX + (p2.screenX - p1.screenX) * pkt.progress;
        const py = p1.screenY + (p2.screenY - p1.screenY) * pkt.progress;

        const pScale = (p1.scale + p2.scale) * 0.5;
        const pRadius = pkt.size * pScale;

        const glowGrad = ctx.createRadialGradient(px, py, 0, px, py, pRadius * 3.5);
        glowGrad.addColorStop(0, `${pkt.color}0.90)`);
        glowGrad.addColorStop(1, `${pkt.color}0)`);

        ctx.beginPath();
        ctx.arc(px, py, pRadius * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.2, pRadius), 0, Math.PI * 2);
        ctx.fillStyle = `${pkt.color}1)`;
        ctx.fill();
      }

      // 3. Draw 3D Crystalline Nodes
      projected.sort((a, b) => a.depth - b.depth);
      for (const p of projected) {
        const pulse = 1 + Math.sin(waveTime * 3.2 + p.pulsePhase) * 0.18;
        const nodeRadius = p.radius * pulse;
        const depthAlpha = Math.max(0.35, Math.min(0.95, (p.depth + boundZ) / (boundZ * 1.5)));

        // Node radiant aura
        const nodeGlow = ctx.createRadialGradient(p.screenX, p.screenY, 0, p.screenX, p.screenY, nodeRadius * 3.2);
        nodeGlow.addColorStop(0, `${p.color}${depthAlpha * 0.65})`);
        nodeGlow.addColorStop(1, `${p.color}0)`);

        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, nodeRadius * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = nodeGlow;
        ctx.fill();

        // Node center
        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, Math.max(1.5, nodeRadius), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${depthAlpha})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none"
      style={{ zIndex: 0 }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block absolute inset-0"
        style={{ pointerEvents: 'none' }}
      />
    </div>
  );
};

export default AstraNetworkBackground;
