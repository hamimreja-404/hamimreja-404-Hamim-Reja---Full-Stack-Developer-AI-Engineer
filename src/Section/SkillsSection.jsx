import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Sparkles, Layers, Webhook, Bot, ScanFace, Gauge,
  CircuitBoard, Cable, Radio, PenTool, Users, Headphones,
  Lightbulb, Building2, PhoneCall, Plug, Video, ShieldCheck, Upload, Search, Goal, Cpu,
} from 'lucide-react';
import './SkillsSection.css';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const DEV = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

const RING_CARDS = [
  {
    id: 'frontend',
    num: '01',
    style: 'dark',
    label: 'Frontend',
    title: 'Frontend & UI',
    skills: [
      { name: 'Next.js', logo: `${DEV}/nextjs/nextjs-original.svg` },
      { name: 'React.js', logo: `${DEV}/react/react-original.svg` },
      { name: 'TypeScript', logo: `${DEV}/typescript/typescript-original.svg` },
      { name: 'JavaScript', logo: `${DEV}/javascript/javascript-original.svg` },
      { name: 'HTML5 & CSS3', logo: `${DEV}/html5/html5-original.svg` },
    ],
  },
  {
    id: 'ui-motion',
    num: '02',
    style: 'light',
    label: 'UI & Motion',
    title: 'Motion & Maps',
    skills: [
      { name: 'Tailwind CSS', logo: `${DEV}/tailwindcss/tailwindcss-original.svg` },
      { name: 'Redux', logo: `${DEV}/redux/redux-original.svg` },
      { name: 'Framer Motion', logo: 'https://cdn.simpleicons.org/framer' },
      { name: 'Leaflet Maps', logo: 'https://cdn.simpleicons.org/leaflet' },
      { name: 'WebRTC', logo: 'https://cdn.simpleicons.org/webrtc' },
    ],
  },
  {
    id: 'backend',
    num: '03',
    style: 'dark',
    label: 'Backend',
    title: 'Backend & Data',
    skills: [
      { name: 'Node.js', logo: `${DEV}/nodejs/nodejs-original.svg` },
      { name: 'Express.js', logo: `${DEV}/express/express-original.svg` },
      { name: 'MongoDB', logo: `${DEV}/mongodb/mongodb-original.svg` },
      { name: 'Prisma', logo: `${DEV}/prisma/prisma-original.svg` },
      { name: 'SQL / MySQL', logo: `${DEV}/mysql/mysql-original.svg` },
      { name: 'MERN Stack', icon: Layers },
    ],
  },
  {
    id: 'realtime',
    num: '04',
    style: 'light',
    label: 'APIs & Auth',
    title: 'Real-Time & Auth',
    skills: [
      { name: 'REST APIs', icon: Webhook },
      { name: 'WebSockets', icon: Plug },
      { name: 'WebRTC Signal', icon: Video },
      { name: 'JWT & Auth', logo: 'https://cdn.simpleicons.org/jsonwebtokens' },
      { name: 'RBAC', icon: ShieldCheck },
      { name: 'Multer', icon: Upload },
    ],
  },
  {
    id: 'ai',
    num: '05',
    style: 'dark',
    label: 'AI & Vision',
    title: 'AI & Agents',
    skills: [
      { name: 'YOLOv10', logo: 'https://cdn.simpleicons.org/yolo' },
      { name: 'OpenCV', logo: `${DEV}/opencv/opencv-original.svg` },
      { name: 'TensorFlow', logo: `${DEV}/tensorflow/tensorflow-original.svg` },
      { name: 'Object Recog.', icon: Goal },
      { name: 'Face Recog.', icon: ScanFace },
      { name: 'Agentic AI', icon: Bot },
    ],
  },
  {
    id: 'devops',
    num: '06',
    style: 'light',
    label: 'Cloud & Vitals',
    title: 'Cloud & DevOps',
    skills: [
      { name: 'Vercel', logo: `${DEV}/vercel/vercel-original.svg` },
      { name: 'Linux', logo: 'https://cdn.simpleicons.org/linux/FCC624' },
      { name: 'Git', logo: `${DEV}/git/git-original.svg` },
      { name: 'GitHub', logo: `${DEV}/github/github-original.svg` },
      { name: 'Performance', icon: Gauge },
      { name: 'SEO', icon: Search },
    ],
  },
  {
    id: 'embedded',
    num: '07',
    style: 'dark',
    label: 'IoT & Edge',
    title: 'Embedded & IoT',
    skills: [
      { name: 'Raspberry Pi', logo: `${DEV}/raspberrypi/raspberrypi-original.svg` },
      { name: 'Arduino', logo: `${DEV}/arduino/arduino-original.svg` },
      { name: 'C++', logo: `${DEV}/cplusplus/cplusplus-original.svg` },
      { name: 'UART/SPI/I2C', icon: Cable },
      { name: 'Sensors', icon: Radio },
    ],
  },
  {
    id: 'fpga-biz',
    num: '08',
    style: 'light',
    label: 'FPGA & Growth',
    title: 'Hardware & Ops',
    skills: [
      { name: 'Verilog HDL', logo: `${DEV}/verilog/verilog-original.svg` },
      { name: 'Xilinx Vivado', logo: 'https://cdn.simpleicons.org/amd' },
      { name: 'FPGA Spartan', icon: CircuitBoard },
      { name: 'RTL Design', icon: Cpu },
      { name: 'Client Ops', icon: Users },
      { name: 'Tech Blogs', icon: PenTool },
    ],
  },
];

function SkillGlyph({ skill }) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = skill.icon || Sparkles;

  if (skill.logo && !imgFailed) {
    return (
      <img
        src={skill.logo}
        alt=""
        width="16"
        height="16"
        loading="lazy"
        decoding="async"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return <Icon size={14} strokeWidth={2} aria-hidden="true" />;
}

export default function SkillsSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const pushRef = useRef(null);
  const tiltRef = useRef(null);
  const ringRef = useRef(null);
  const haloRef = useRef(null);
  const cardRefs = useRef([]);

  useGSAP(() => {
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference) and (min-height: 32rem)', () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const push = pushRef.current;
      const tilt = tiltRef.current;
      const ring = ringRef.current;
      const halo = haloRef.current;
      const cards = cardRefs.current.filter(Boolean);
      const step = 360 / RING_CARDS.length;

      section.setAttribute('data-skills-ring', '');

      function layout() {
        // Wide continuous strip spanning ~84% of the screen width
        const radius = Math.max(250, stage.clientWidth * 0.42);
        const w = 2 * radius * Math.tan(Math.PI / RING_CARDS.length) + 2;
        const h = gsap.utils.clamp(165, 220, stage.clientHeight * 0.25);

        ring.style.setProperty('--ring-card-w', w + 'px');
        ring.style.setProperty('--ring-card-h', h + 'px');

        cards.forEach((el, i) => {
          el.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
        });
        push.style.transform = `translateZ(${-radius}px)`;
      }

      function shade() {
        const r = Number(gsap.getProperty(ring, 'rotationY')) || 0;
        cards.forEach((el, i) => {
          const a = ((i * step + r) * Math.PI) / 180;
          const facing = (Math.cos(a) + 1) / 2;
          el.style.filter = `brightness(${0.35 + facing * 0.65})`;
        });
      }

      layout();
      gsap.set(tilt, { rotationX: -8, rotationZ: -4 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
          onRefresh: () => {
            layout();
            shade();
          },
        },
        onUpdate: shade,
      });

      // Keep the band centered and only rotate the strip + subtle background halo
      tl.to(ring, { rotationY: -360, duration: 4 }, 0)
        .to(halo, { rotation: 90, duration: 4 }, 0);

      shade();

      const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
      observer.observe(stage);

      return () => {
        observer.disconnect();
        tl.kill();
        gsap.set([tilt, ring, halo], { clearProps: 'all' });
        push.style.transform = '';
        cards.forEach(el => {
          el.style.transform = '';
          el.style.filter = '';
        });
        section.removeAttribute('data-skills-ring');
      };
    }, sectionRef.current);

    return () => media.revert();
  }, { scope: sectionRef });

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      itemScope
      itemType="https://schema.org/ItemList"
      className="skills-ring"
    >
      <meta itemProp="name" content="Technical Skills and Engineering Capabilities" />
      <meta
        itemProp="description"
        content="Full-stack engineering, distributed backends, edge AI, embedded hardware, and production DevOps capabilities."
      />

      <div ref={stageRef} className="skills-ring__stage">
        <div className="skills-ring__bg-fx" aria-hidden="true">
          <div ref={haloRef} className="skills-ring__halo" />
          <div className="skills-ring__halo skills-ring__halo--inner" />
        </div>

        <header className="skills-ring__header">
          <p className="skills-ring__eyebrow">01 — 08 // Technical Stack</p>
          <h2 id="skills-heading" className="skills-ring__title">
            My Skills
          </h2>
        </header>

        <div className="skills-ring__scene">
          <div ref={pushRef} className="skills-ring__push">
            <div ref={tiltRef} className="skills-ring__tilt">
              <div ref={ringRef} className="skills-ring__ring">
                {RING_CARDS.map((card, index) => (
                  <article
                    key={card.id}
                    ref={el => { cardRefs.current[index] = el; }}
                    className={`skills-ring__card skills-ring__card--${card.style}`}
                  >
                    <div className="skills-ring__card-head">
                      <h3 className="skills-ring__card-title">{card.title}</h3>
                      <small className="skills-ring__card-meta">
                        {card.num} / {card.label}
                      </small>
                    </div>

                    <ul className="skills-ring__list">
                      {card.skills.map(skill => (
                        <li key={skill.name} className="skills-ring__item">
                          <span className="skills-ring__logo">
                            <SkillGlyph skill={skill} />
                          </span>
                          <span className="skills-ring__name">{skill.name}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
