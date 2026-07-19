import { useEffect, useMemo, useRef, useState } from "react";
import { sound } from "@/lib/sound";

const shardShapes = [
  {
    clip: "polygon(50% 50%, 100% 0%, 100% 30%, 80% 48%, 60% 38%)",
    tx: "120px",
    ty: "-120px",
    rot: "18deg",
  },
  {
    clip: "polygon(50% 50%, 100% 30%, 100% 100%, 70% 90%, 66% 60%)",
    tx: "160px",
    ty: "100px",
    rot: "24deg",
  },
  {
    clip: "polygon(50% 50%, 70% 90%, 42% 100%, 30% 82%, 34% 58%)",
    tx: "-120px",
    ty: "140px",
    rot: "-16deg",
  },
  {
    clip: "polygon(50% 50%, 30% 82%, 0% 100%, 0% 60%, 18% 52%, 32% 66%)",
    tx: "-150px",
    ty: "110px",
    rot: "-24deg",
  },
  {
    clip: "polygon(50% 50%, 0% 60%, 0% 20%, 18% 16%, 34% 34%, 30% 54%)",
    tx: "-90px",
    ty: "-120px",
    rot: "-22deg",
  },
  {
    clip: "polygon(50% 50%, 34% 34%, 54% 12%, 70% 0%, 100% 0%, 100% 22%, 80% 28%)",
    tx: "120px",
    ty: "-90px",
    rot: "14deg",
  },
  {
    clip: "polygon(50% 50%, 80% 28%, 100% 22%, 100% 35%, 90% 48%, 78% 40%)",
    tx: "90px",
    ty: "-60px",
    rot: "10deg",
  },
];

const crackAngles = [0, 25, -28, 48, -55, 13, -42, 78];

function getNavigationType() {
  if (typeof performance === "undefined") return "navigate";
  const navEntries = performance.getEntriesByType("navigation");
  if (navEntries.length > 0) {
    return navEntries[0].type;
  }
  if (performance.navigation) {
    switch (performance.navigation.type) {
      case 1:
        return "reload";
      case 2:
        return "back_forward";
      default:
        return "navigate";
    }
  }
  return "navigate";
}

export default function CinematicIntro() {
  const [active, setActive] = useState(false);
  const [bombPhase, setBombPhase] = useState("hidden");
  const [showImpact, setShowImpact] = useState(false);
  const [showCracks, setShowCracks] = useState(false);
  const [shatter, setShatter] = useState(false);
  const [flashOpacity, setFlashOpacity] = useState(0);
  const [fusePercent, setFusePercent] = useState(100);
  const [tension, setTension] = useState(false);
  const rafRef = useRef(null);
  const timersRef = useRef([]);
  const [shouldRender, setShouldRender] = useState(false);

  const shards = useMemo(() => shardShapes, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isRoot = window.location.pathname === "/";
    const navType = getNavigationType();
    const isReload = navType === "reload";
    const alreadyPlayed = sessionStorage.getItem("mh_intro_played") === "true";
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (!isRoot || prefersReducedMotion) {
      sessionStorage.setItem("mh_intro_played", "true");
      return;
    }

    if (alreadyPlayed && !isReload) {
      return;
    }

    setActive(true);
    setShouldRender(true);
    document.body.style.overflow = "hidden";

    const schedule = (delay, callback) => {
      const id = window.setTimeout(callback, delay);
      timersRef.current.push(id);
    };

    const startTime = performance.now();
    const fuseStart = startTime + 700;
    const fuseEnd = startTime + 4000;

    const updateFuse = () => {
      const now = performance.now();
      const progress = Math.min(100, Math.max(0, 100 - ((now - fuseStart) / (fuseEnd - fuseStart)) * 100));
      setFusePercent(progress);
      if (now < fuseEnd && active) {
        rafRef.current = requestAnimationFrame(updateFuse);
      }
    };

    rafRef.current = requestAnimationFrame(updateFuse);

    schedule(500, () => {
      setBombPhase("fall");
      sound.introWhoosh();
    });

    schedule(1300, () => {
      setBombPhase("land");
      setShowImpact(true);
      sound.introImpact();
      const clearImpact = window.setTimeout(() => setShowImpact(false), 450);
      timersRef.current.push(clearImpact);
    });

    schedule(1500, () => {
      setBombPhase("bounce");
    });

    schedule(1800, () => {
      setBombPhase("settle");
      setTension(false);
    });

    schedule(2200, () => {
      setBombPhase("settle");
    });

    schedule(3500, () => {
      setTension(true);
      sound.introTension();
    });

    schedule(4000, () => {
      setBombPhase("explode");
      setFlashOpacity(0.85);
      sound.introExplosion();
      setShowCracks(true);
    });

    schedule(4150, () => setFlashOpacity(0));
    schedule(4300, () => setFlashOpacity(0.65));
    schedule(4440, () => setFlashOpacity(0));
    schedule(4700, () => {
      setShatter(true);
      sound.introShatter();
    });

    schedule(6200, () => {
      setActive(false);
      setShouldRender(false);
      document.body.style.overflow = "";
      sessionStorage.setItem("mh_intro_played", "true");
    });

    return () => {
      timersRef.current.forEach(clearTimeout);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      document.body.style.overflow = "";
    };
  }, []);

  if (!shouldRender) return null;

  const bombClass = ["intro-bomb", bombPhase].filter(Boolean).join(" ");
  const crackClass = showCracks ? "active" : "";
  const shardClass = shatter ? "shatter" : "";

  return (
    <div className="cinematic-intro-overlay" aria-hidden="true">
      <div className="cinematic-flash" style={{ opacity: flashOpacity }} />
      <div className={`cinematic-intro-stage ${bombPhase === "explode" ? "screen-shake" : ""}`}>
        <div className={bombClass}>
          <div className="bomb-shell">
            <div className="bomb-highlight" />
            <div className="bomb-band" />
            <div className="bomb-fuse">
              <div className="fuse-line" style={{ width: `${fusePercent}%` }} />
              <div className={`fuse-flame ${tension ? "hot" : ""}`} />
              <div className="fuse-sparks">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>

        {showImpact && (
          <div className="impact-ring" />
        )}

        {showImpact && (
          <div className="impact-dust" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        )}

        <div className={`crack-overlay ${crackClass}`}>
          {crackAngles.map((angle, index) => (
            <div
              key={`crack-${index}`}
              className="crack-line"
              style={{ transform: `rotate(${angle}deg)` }}
            />
          ))}
        </div>

        <div className={`shard-layer ${shardClass}`}>
          {shards.map((shard, index) => (
            <div
              key={`shard-${index}`}
              className="shard-piece"
              style={{
                clipPath: shard.clip,
                "--tx": shard.tx,
                "--ty": shard.ty,
                "--rot": shard.rot,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
