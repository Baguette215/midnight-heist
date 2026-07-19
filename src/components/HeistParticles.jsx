import { useEffect, useRef } from "react";

// Rising embers/smoke particles that drift upward in wavy sine patterns,
// evoking a smoke-screen break-in. Rendered on a fixed canvas behind all UI.
export default function HeistParticles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    let particles = [];
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // reseed density based on viewport width
      const target = Math.min(90, Math.floor(w / 14));
      while (particles.length < target) particles.push(spawn());
      if (particles.length > target) particles.length = target;
    };

    const rand = (a, b) => a + Math.random() * (b - a);

    function spawn() {
      return {
        x: Math.random() * w,
        baseX: 0, // set below
        y: h + rand(0, 120),
        size: rand(1.1, 3.2),
        speed: rand(0.25, 0.9),
        amp: rand(8, 34),
        freq: rand(0.004, 0.012),
        phase: rand(0, Math.PI * 2),
        life: 0,
        maxLife: rand(420, 900),
        hue: rand(255, 295),
        alpha: rand(0.18, 0.55),
        flicker: rand(0.4, 1),
      };
    }

    function makeParticle() {
      const p = spawn();
      p.baseX = p.x;
      return p;
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        p.life += 1;
        p.y -= p.speed;
        const sway = Math.sin(p.life * p.freq + p.phase) * p.amp;
        const x = p.baseX + sway;
        const t = p.life / p.maxLife;
        // fade in then out
        const fade = Math.sin(Math.min(1, t) * Math.PI);
        const flick = 0.7 + 0.3 * Math.sin(p.life * 0.18);
        const a = p.alpha * fade * flick;
        const size = p.size * (1 + t * 1.6);
        const grad = ctx.createRadialGradient(x, p.y, 0, x, p.y, size * 3);
        grad.addColorStop(0, `hsla(${p.hue}, 90%, 65%, ${a})`);
        grad.addColorStop(0.5, `hsla(${p.hue - 20}, 85%, 55%, ${a * 0.5})`);
        grad.addColorStop(1, `hsla(${p.hue}, 80%, 45%, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, p.y, size * 3, 0, Math.PI * 2);
        ctx.fill();

        if (p.y < -20 || p.life >= p.maxLife) {
          Object.assign(p, spawn());
          p.baseX = Math.random() * w;
          p.y = h + rand(0, 60);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    // init
    resize();
    particles = particles.map(makeParticle);
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      {/* subtle vignette to deepen the heist mood */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 110%, hsl(271 91% 30% / 0.35), transparent 60%), linear-gradient(to top, hsl(250 40% 4% / 0.6), transparent 50%)",
        }}
      />
    </div>
  );
}