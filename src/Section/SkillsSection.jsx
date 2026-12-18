import { useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BarChart3,
  Bot,
  Cpu,
  CreditCard,
  Database,
  Layers,
  Mail,
  MessageSquare,
  Plug,
  Search,
  Server,
  Sparkles,
} from 'lucide-react';
import './SkillsSection.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DEV = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const VIEW_W = 1200;
const VIEW_H = 540;

const GRAPH_PROJECTS = [
  {
    id: 'digital-nimantran',
    num: '01',
    label: 'Event Invitation SaaS',
    nodes: ['nextjs', 'tailwind', 'hub-fe', 'seo', 'ga4', 'nodejs', 'mongodb', 'vercel'],
  },
  {
    id: 'doctor-consultation-platform',
    num: '02',
    label: 'Telemedicine Platform',
    nodes: ['react', 'hub-fe', 'hub-be', 'razorpay', 'nodejs', 'express', 'webrtc', 'mongodb', 'brevo', 'vercel'],
  },
  {
    id: 'attendsync',
    num: '03',
    label: 'Workforce Attendance App',
    nodes: ['react', 'typescript', 'hub-fe', 'hub-be', 'nodejs', 'express', 'webrtc', 'mongodb', 'brevo', 'vercel'],
  },
  {
    id: 'drishti-ai-glasses',
    num: '04',
    label: 'Edge AI Smart Glasses',
    nodes: ['typescript', 'hub-ai', 'yolo', 'rpi'],
  },
  {
    id: 'rag-chatbot',
    num: '05',
    label: 'Self-Hosted RAG Chatbot',
    nodes: ['react', 'typescript', 'hub-fe', 'hub-be', 'hub-ai', 'nodejs', 'rag', 'qdrant', 'ollama', 'chatbot'],
  },
  {
    id: 'billion-projects',
    num: '06',
    label: 'Enterprise Web Portal',
    nodes: ['nextjs', 'react', 'hub-fe', 'hub-be', 'seo', 'ga4', 'nodejs', 'mongodb', 'brevo', 'vercel'],
  },
];

// Balanced 5-Lane Architecture (4 — 3 — 6 — 5 — 4)
const NODES = [
  // Lane 0 (x = 130): Client Frameworks & Language
  {
    id: 'nextjs',
    label: 'Next.js',
    lane: 0,
    x: 130,
    y: 105,
    logo: `${DEV}/nextjs/nextjs-original.svg`,
    metric: '4,000+ Organic Users · ₹0 Ads',
  },
  {
    id: 'react',
    label: 'React.js',
    lane: 0,
    x: 130,
    y: 215,
    logo: `${DEV}/react/react-original.svg`,
    metric: 'Frontend UI for SaaS, Telemedicine & Chatbot',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    lane: 0,
    x: 130,
    y: 325,
    logo: `${DEV}/typescript/typescript-original.svg`,
    metric: 'End-to-End Type Safety across Frontend & RAG',
  },
  {
    id: 'tailwind',
    label: 'Tailwind & GSAP',
    lane: 0,
    x: 130,
    y: 435,
    logo: `${DEV}/tailwindcss/tailwindcss-original.svg`,
    metric: '60fps Editorial UI & ScrollTrigger Motion',
  },

  // Lane 1 (x = 365): Core Gateways
  {
    id: 'hub-fe',
    label: 'Frontend',
    kind: 'hub',
    lane: 1,
    x: 365,
    y: 135,
    icon: Layers,
    metric: 'SSR · SEO · Checkout · Chatbot UI',
  },
  {
    id: 'hub-be',
    label: 'Backend & API',
    kind: 'hub',
    lane: 1,
    x: 365,
    y: 270,
    icon: Server,
    metric: 'REST · WebSockets · Webhooks',
  },
  {
    id: 'hub-ai',
    label: 'AI & Edge',
    kind: 'hub',
    lane: 1,
    x: 365,
    y: 405,
    icon: Cpu,
    metric: 'RAG Retrieval · Edge Vision',
  },

  // Lane 2 (x = 610): Application Services, SEO, Payments & Real-Time
  {
    id: 'seo',
    label: 'Technical SEO',
    lane: 2,
    x: 610,
    y: 70,
    icon: Search,
    metric: '95+ Lighthouse · Semantic JSON-LD & Canonicals',
  },
  {
    id: 'razorpay',
    label: 'Razorpay',
    lane: 2,
    x: 610,
    y: 148,
    icon: CreditCard,
    metric: '99.8% Payment Success · Frontend + Backend',
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    lane: 2,
    x: 610,
    y: 226,
    logo: `${DEV}/nodejs/nodejs-original.svg`,
    metric: 'REST APIs · Streaming RAG Server · Exports',
  },
  {
    id: 'express',
    label: 'Express.js',
    lane: 2,
    x: 610,
    y: 304,
    logo: `${DEV}/express/express-original.svg`,
    metric: '500+ Consultations · Slot Locking & Webhooks',
  },
  {
    id: 'webrtc',
    label: 'WebRTC · Sockets',
    lane: 2,
    x: 610,
    y: 382,
    icon: Plug,
    metric: '< 150 ms Video Calls & Real-Time Chat',
  },
  {
    id: 'rag',
    label: 'RAG · Transformers',
    lane: 2,
    x: 610,
    y: 460,
    icon: Bot,
    metric: 'MiniLM-L6-v2 (384d) + Hybrid Retrieval',
  },

  // Lane 3 (x = 855): Databases (MongoDB, Qdrant), Telemetry, LLM & Vision
  {
    id: 'ga4',
    label: 'GA4 & Meta Pixel',
    lane: 3,
    x: 855,
    y: 84,
    icon: BarChart3,
    metric: 'Conversion & SEO Attribution Telemetry',
  },
  {
    id: 'mongodb',
    label: 'MongoDB',
    lane: 3,
    x: 855,
    y: 172,
    logo: `${DEV}/mongodb/mongodb-original.svg`,
    metric: 'Primary Document DB · Orders & Logs',
  },
  {
    id: 'qdrant',
    label: 'Qdrant Vector DB',
    lane: 3,
    x: 855,
    y: 260,
    icon: Database,
    metric: '384-Dim Cosine Similarity Vector Store',
  },
  {
    id: 'ollama',
    label: 'Ollama · Qwen 2.5',
    lane: 3,
    x: 855,
    y: 348,
    icon: Sparkles,
    metric: 'Self-Hosted LLM · Local Streaming Inference',
  },
  {
    id: 'yolo',
    label: 'YOLOv11n · OpenCV',
    lane: 3,
    x: 855,
    y: 436,
    logo: 'https://cdn.simpleicons.org/yolo',
    metric: '48.3 ms · 87.3% mAP Offline Edge Vision',
  },

  // Lane 4 (x = 1070): Live Production Targets
  {
    id: 'vercel',
    label: 'Vercel',
    lane: 4,
    x: 1070,
    y: 105,
    logo: `${DEV}/vercel/vercel-original.svg`,
    metric: 'Edge SSR Hosting · 95+ Lighthouse',
  },
  {
    id: 'brevo',
    label: 'Brevo Email',
    lane: 4,
    x: 1070,
    y: 215,
    icon: Mail,
    metric: '< 5s Transactional Emails · 99%+ Delivery',
  },
  {
    id: 'chatbot',
    label: 'Chatbot',
    lane: 4,
    x: 1070,
    y: 325,
    icon: MessageSquare,
    metric: 'Frontend + Self-Hosted RAG Streaming Assistant',
  },
  {
    id: 'rpi',
    label: 'Raspberry Pi',
    lane: 4,
    x: 1070,
    y: 435,
    logo: `${DEV}/raspberrypi/raspberrypi-original.svg`,
    metric: '₹2,960 Edge Hardware · Sensor Fusion',
  },
];

// Verified Realistic Left-to-Right Architecture Wiring
const EDGES = [
  // Lane 0 -> Lane 1
  ['nextjs', 'hub-fe'],
  ['react', 'hub-fe'],
  ['react', 'hub-be'],
  ['typescript', 'hub-fe'],
  ['typescript', 'hub-be'],
  ['typescript', 'hub-ai'],
  ['tailwind', 'hub-fe'],

  // Lane 1 -> Lane 2
  ['hub-fe', 'seo'],
  ['hub-fe', 'razorpay'],
  ['hub-fe', 'nodejs'],
  ['hub-fe', 'webrtc'],
  ['hub-be', 'razorpay'],
  ['hub-be', 'nodejs'],
  ['hub-be', 'express'],
  ['hub-be', 'webrtc'],
  ['hub-be', 'rag'],
  ['hub-ai', 'rag'],
  ['hub-ai', 'yolo'],

  // Lane 2 -> Lane 3
  ['seo', 'ga4'],
  ['razorpay', 'ga4'],
  ['razorpay', 'mongodb'],
  ['nodejs', 'mongodb'],
  ['nodejs', 'qdrant'],
  ['nodejs', 'ollama'],
  ['express', 'mongodb'],
  ['webrtc', 'mongodb'],
  ['rag', 'qdrant'],
  ['rag', 'ollama'],

  // Lane 3 -> Lane 4
  ['ga4', 'vercel'],
  ['mongodb', 'vercel'],
  ['mongodb', 'brevo'],
  ['qdrant', 'chatbot'],
  ['ollama', 'chatbot'],
  ['yolo', 'rpi'],
];

const NODE_MAP = Object.fromEntries(NODES.map(node => [node.id, node]));

const OUTGOING = {};
EDGES.forEach(([from, to], index) => {
  if (!OUTGOING[from]) OUTGOING[from] = [];
  OUTGOING[from].push({ to, edgeIndex: index });
});

const LEFT_ENTRY_IDS = NODES.filter(n => n.lane === 0).map(n => n.id);

function buildCurve(a, b) {
  const dx = b.x - a.x;
  return `M ${a.x} ${a.y} C ${a.x + dx * 0.48} ${a.y}, ${a.x + dx * 0.52} ${b.y}, ${b.x} ${b.y}`;
}

function cubicPoint(a, b, t) {
  const dx = b.x - a.x;
  const cx1 = a.x + dx * 0.48;
  const cy1 = a.y;
  const cx2 = a.x + dx * 0.52;
  const cy2 = b.y;
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * b.y,
  };
}

function NodeGlyph({ node }) {
  const [failed, setFailed] = useState(false);
  const Icon = node.icon || Sparkles;

  if (node.logo && !failed) {
    return (
      <img
        src={node.logo}
        alt=""
        width="15"
        height="15"
        loading="lazy"
        decoding="async"
        draggable="false"
        onError={() => setFailed(true)}
      />
    );
  }

  return <Icon size={14} strokeWidth={2} aria-hidden="true" />;
}

export default function SkillsSection() {
  const sectionRef = useRef(null);
  const canvasBoxRef = useRef(null);
  const pixelCanvasRef = useRef(null);
  const edgeRefs = useRef([]);
  const nodeRefs = useRef({});
  const enteredRef = useRef(false);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const triggerWaveRef = useRef(null);

  const [selection, setSelection] = useState({ mode: 'project', id: 'rag-chatbot' });

  const activeProject = useMemo(() => {
    if (selection.mode !== 'project') return null;
    return GRAPH_PROJECTS.find(p => p.id === selection.id) || GRAPH_PROJECTS[0];
  }, [selection]);

  const highlightedNodes = useMemo(() => {
    if (selection.mode === 'project' && activeProject) {
      return new Set(activeProject.nodes);
    }
    const set = new Set([selection.id]);
    EDGES.forEach(([u, v]) => {
      if (u === selection.id) set.add(v);
      if (v === selection.id) set.add(u);
    });
    return set;
  }, [selection, activeProject]);

  const applyGraphHighlight = (duration = 0.36) => {
    NODES.forEach(node => {
      const el = nodeRefs.current[node.id];
      if (!el) return;
      const isSelected =
        (selection.mode === 'node' && selection.id === node.id) ||
        (selection.mode === 'project' && highlightedNodes.has(node.id) && node.kind !== 'hub');
      const isConnected = highlightedNodes.has(node.id);

      gsap.to(el, {
        scale: isSelected ? 1.07 : isConnected ? 1 : 0.95,
        opacity: isConnected ? 1 : 0.24,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });

    EDGES.forEach(([fromId, toId], idx) => {
      const edgeEl = edgeRefs.current[idx];
      if (!edgeEl) return;
      const isHighlighted =
        selection.mode === 'project'
          ? highlightedNodes.has(fromId) && highlightedNodes.has(toId)
          : fromId === selection.id || toId === selection.id;

      gsap.to(edgeEl, {
        stroke: isHighlighted ? '#0e0e0e' : '#dcdcdc',
        strokeWidth: isHighlighted ? 1.9 : 1.05,
        opacity: isHighlighted ? 1 : 0.45,
        duration,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  };

  // 1. GSAP Left-to-Right Junction Wave ScrollTrigger Entrance (Runs Once)
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const startId = LEFT_ENTRY_IDS[Math.floor(Math.random() * LEFT_ENTRY_IDS.length)];

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
          onEnter: () => {
            triggerWaveRef.current?.(startId);
          },
        },
        onComplete: () => {
          enteredRef.current = true;
          applyGraphHighlight(0.45);
        },
      });

      tl.from('.skills-graph__header-anim', {
        y: 34,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });

      const laneDelays = [0.18, 0.42, 0.68, 0.94, 1.2];

      NODES.forEach(node => {
        const el = nodeRefs.current[node.id];
        if (!el) return;
        const isOrigin = node.id === startId;
        const delay = isOrigin ? 0.12 : laneDelays[node.lane] + Math.random() * 0.07;
        tl.from(
          el,
          {
            scale: 0.72,
            autoAlpha: 0,
            duration: 0.4,
            ease: 'back.out(1.4)',
            clearProps: 'visibility',
          },
          delay,
        );
      });

      EDGES.forEach(([fromId], idx) => {
        const edgeEl = edgeRefs.current[idx];
        if (!edgeEl) return;
        const fromNode = NODE_MAP[fromId];
        const edgeStart = laneDelays[fromNode.lane] + 0.08;
        tl.from(
          edgeEl,
          {
            strokeDashoffset: 1,
            duration: 0.36,
            ease: 'power2.out',
          },
          edgeStart,
        );
      });
    }, sectionRef.current);

    return () => media.revert();
  }, { scope: sectionRef });

  // 2. Smooth GSAP highlight update on project or node interaction
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || enteredRef.current) {
      applyGraphHighlight(reducedMotion ? 0 : 0.34);
    }
  }, [selection, highlightedNodes]);

  // 3. Ennisz-style Pixel Wave Grid + One-Shot Junction-Splitting Signal Wave
  useEffect(() => {
    const box = canvasBoxRef.current;
    const canvas = pixelCanvasRef.current;
    if (!box || !canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = null;
    let lastTime = 0;
    let elapsed = 0;
    let pulses = [];
    let bursts = [];

    const resize = () => {
      const rect = box.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(box);
    resize();

    const spawnFromJunction = (nodeId, generation = 0) => {
      const outgoing = OUTGOING[nodeId];
      if (!outgoing || outgoing.length === 0) return;

      const node = NODE_MAP[nodeId];
      if (node && width > 0 && height > 0) {
        bursts.push({
          x: (node.x / VIEW_W) * width,
          y: (node.y / VIEW_H) * height,
          age: 0,
          life: 0.55,
        });
      }

      outgoing.forEach(({ to, edgeIndex }) => {
        pulses.push({
          fromId: nodeId,
          toId: to,
          edgeIndex,
          progress: 0,
          speed: 1.05 + Math.random() * 0.2,
          generation,
        });
      });
    };

    triggerWaveRef.current = startId => {
      spawnFromJunction(startId, 0);
    };

    const draw = now => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;
      elapsed += dt;

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        const cell = 18;
        const cols = Math.ceil(width / cell);
        const rows = Math.ceil(height / cell);
        const pointer = pointerRef.current;

        for (let r = 0; r < rows; r++) {
          const py = r * cell + cell * 0.5;
          for (let c = 0; c < cols; c++) {
            const px = c * cell + cell * 0.5;
            const waveBand = Math.sin((px / width) * Math.PI * 3.2 - elapsed * 1.45) * 0.5 + 0.5;
            const centerWaveY =
              height * 0.5 + Math.sin((px / width) * Math.PI * 2.4 - elapsed * 1.1) * (height * 0.22);
            const distWave = Math.abs(py - centerWaveY) / (height * 0.35);
            const waveGlow = Math.max(0, 1 - distWave) * 0.075;

            let hoverBoost = 0;
            if (pointer.active) {
              const dx = px - pointer.x;
              const dy = py - pointer.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 110) {
                hoverBoost = (1 - dist / 110) * 0.22;
              }
            }

            const alpha = 0.025 + waveBand * 0.025 + waveGlow + hoverBoost;
            ctx.fillStyle = `rgba(14, 14, 14, ${alpha.toFixed(3)})`;
            const size = hoverBoost > 0.08 ? 3 : 2;
            ctx.fillRect(Math.round(px - size / 2), Math.round(py - size / 2), size, size);
          }
        }

        const nextPulses = [];
        const arrivedJunctions = new Set();

        for (let i = 0; i < pulses.length; i++) {
          const p = pulses[i];
          p.progress += p.speed * dt;

          if (p.progress >= 1) {
            if (p.generation < 5) arrivedJunctions.add(`${p.toId}::${p.generation + 1}`);
            continue;
          }

          const from = NODE_MAP[p.fromId];
          const to = NODE_MAP[p.toId];
          if (from && to) {
            const pt = cubicPoint(from, to, p.progress);
            const sx = (pt.x / VIEW_W) * width;
            const sy = (pt.y / VIEW_H) * height;
            const gx = Math.round(sx / 2) * 2;
            const gy = Math.round(sy / 2) * 2;

            ctx.fillStyle = 'rgba(14, 14, 14, 0.9)';
            ctx.fillRect(gx - 2, gy - 2, 4, 4);

            const trailPt = cubicPoint(from, to, Math.max(0, p.progress - 0.045));
            ctx.fillStyle = 'rgba(14, 14, 14, 0.35)';
            ctx.fillRect(
              Math.round(((trailPt.x / VIEW_W) * width) / 2) * 2 - 1,
              Math.round(((trailPt.y / VIEW_H) * height) / 2) * 2 - 1,
              3,
              3,
            );
          }

          nextPulses.push(p);
        }

        pulses = nextPulses;
        arrivedJunctions.forEach(token => {
          const [junctionId, genStr] = token.split('::');
          spawnFromJunction(junctionId, Number(genStr));
        });

        const nextBursts = [];
        for (let i = 0; i < bursts.length; i++) {
          const b = bursts[i];
          b.age += dt;
          if (b.age >= b.life) continue;

          const t = b.age / b.life;
          const radius = 6 + t * 22;
          const alpha = (1 - t) * 0.45;
          ctx.fillStyle = `rgba(14, 14, 14, ${alpha.toFixed(3)})`;
          for (let a = 0; a < 8; a++) {
            const ang = (a / 8) * Math.PI * 2;
            const bx = Math.round((b.x + Math.cos(ang) * radius) / 2) * 2;
            const by = Math.round((b.y + Math.sin(ang) * radius) / 2) * 2;
            ctx.fillRect(bx - 1, by - 1, 2, 2);
          }
          nextBursts.push(b);
        }
        bursts = nextBursts;
      }

      frameId = window.requestAnimationFrame(draw);
    };

    frameId = window.requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const handleCanvasPointerMove = e => {
    const box = canvasBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      itemScope
      itemType="https://schema.org/ItemList"
      className="skills-graph"
    >
      <meta itemProp="name" content="Tech Stack, RAG AI & System Architecture — Hamim Reja" />
      <meta
        itemProp="description"
        content="Interactive GSAP system graph covering Next.js, React, Node.js, WebRTC, MongoDB, Qdrant Vector DB, Self-Hosted RAG Chatbot with Ollama Qwen 2.5, Razorpay, and Raspberry Pi."
      />

      <div className="skills-graph__inner">
        <header className="skills-graph__header">
          <p className="skills-graph__eyebrow skills-graph__header-anim">
            Architecture · Self-Hosted RAG &amp; Full-Stack
          </p>
          <h2 id="skills-heading" className="skills-graph__title skills-graph__header-anim">
            Tech Stack
          </h2>

          {/* Editorial Numbered System Index Bar */}
          <nav
            className="skills-graph__index-bar skills-graph__header-anim"
            role="tablist"
            aria-label="Highlight stack by shipped system"
          >
            {GRAPH_PROJECTS.map(project => {
              const isSelected = selection.mode === 'project' && selection.id === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelection({ mode: 'project', id: project.id })}
                  data-active={isSelected}
                  className="skills-graph__index-tab"
                >
                  <span className="skills-graph__index-num">{project.num}</span>
                  <span>{project.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Desktop Wave Graph Canvas */}
        <div
          ref={canvasBoxRef}
          className="skills-graph__canvas"
          onMouseMove={handleCanvasPointerMove}
          onMouseLeave={() => {
            pointerRef.current.active = false;
          }}
        >
          <canvas ref={pixelCanvasRef} className="skills-graph__pixels" aria-hidden="true" />

          <svg
            className="skills-graph__svg"
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {EDGES.map(([fromId, toId], idx) => {
              const from = NODE_MAP[fromId];
              const to = NODE_MAP[toId];
              if (!from || !to) return null;
              const isHighlighted =
                selection.mode === 'project'
                  ? highlightedNodes.has(fromId) && highlightedNodes.has(toId)
                  : fromId === selection.id || toId === selection.id;
              return (
                <path
                  key={`${fromId}-${toId}`}
                  ref={el => {
                    edgeRefs.current[idx] = el;
                  }}
                  d={buildCurve(from, to)}
                  pathLength="1"
                  className="skills-graph__edge"
                  data-highlighted={isHighlighted}
                />
              );
            })}
          </svg>

          {NODES.map(node => {
            const isSelected =
              (selection.mode === 'node' && selection.id === node.id) ||
              (selection.mode === 'project' && highlightedNodes.has(node.id) && node.kind !== 'hub');
            const isConnected = highlightedNodes.has(node.id);

            return (
              <div
                key={node.id}
                className="skills-graph__node-anchor"
                style={{
                  left: `${(node.x / VIEW_W) * 100}%`,
                  top: `${(node.y / VIEW_H) * 100}%`,
                }}
              >
                <button
                  ref={el => {
                    nodeRefs.current[node.id] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setSelection({ mode: 'node', id: node.id })}
                  onFocus={() => setSelection({ mode: 'node', id: node.id })}
                  onClick={() => setSelection({ mode: 'node', id: node.id })}
                  data-kind={node.kind || 'tech'}
                  data-selected={isSelected}
                  data-connected={isConnected}
                  className="skills-graph__node"
                >
                  <span className="skills-graph__node-icon">
                    <NodeGlyph node={node} />
                  </span>
                  <span className="skills-graph__node-label">{node.label}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile Cluster Pills */}
        <div className="skills-graph__mobile-clusters">
          {[
            { title: 'Frontend Frameworks', lanes: [0] },
            { title: 'APIs, SEO, Razorpay & Real-Time', lanes: [1, 2] },
            { title: 'Databases (MongoDB, Qdrant) & AI', lanes: [3] },
            { title: 'Live Targets & Hardware', lanes: [4] },
          ].map(group => (
            <div key={group.title} className="skills-graph__mobile-group">
              <p className="skills-graph__mobile-hub">{group.title}</p>
              <div className="skills-graph__mobile-pills">
                {NODES.filter(n => group.lanes.includes(n.lane)).map(child => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelection({ mode: 'node', id: child.id })}
                    data-selected={highlightedNodes.has(child.id)}
                    className="skills-graph__mobile-pill"
                  >
                    <span className="skills-graph__node-icon">
                      <NodeGlyph node={child} />
                    </span>
                    <span>{child.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
