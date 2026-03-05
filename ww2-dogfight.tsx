import { useEffect, useRef, useState, useCallback } from "react";
import { Heart, Shield, Crosshair, Wind } from "lucide-react";

const PLANE_ACCEL = 0.18;
const PLANE_MAX_SPEED = 4.2;
const PLANE_TURN_SPEED = 0.055;
const PLANE_ANGULAR_INERTIA = 0.82;
const MISSILE_SPEED = 3.1;
const MISSILE_TURN_RATE = 0.045;
const SAM_INTERVAL_BASE = 380;
const SAM_INTERVAL_MIN = 180;
const TRAIL_LEN = 18;
const CLOUD_COUNT = 22;
const PARTICLE_MAX = 200;

function lerp(a, b, t) { return a + (b - a) * t; }
function angleDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}
function rnd(min, max) { return Math.random() * (max - min) + min; }

function initClouds(W, H) {
  return Array.from({ length: CLOUD_COUNT }, () => ({
    x: rnd(0, W), y: rnd(0, H),
    r: rnd(40, 110), alpha: rnd(0.06, 0.18),
    vx: rnd(-0.3, -0.7)
  }));
}

function initSAMs(W, H) {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i,
    x: rnd(60, W - 60),
    y: rnd(60, H - 60),
    cooldown: Math.floor(rnd(0, SAM_INTERVAL_BASE)),
    alive: true
  }));
}

function spawnParticles(particles, x, y, count, color, speedMult = 1) {
  for (let i = 0; i < count; i++) {
    const angle = rnd(0, Math.PI * 2);
    const speed = rnd(0.5, 2.8) * speedMult;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1, decay: rnd(0.018, 0.04),
      r: rnd(2, 6), color
    });
  }
}

export default function App() {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const rafRef = useRef(null);
  const mouseRef = useRef({ x: 400, y: 300 });
  const [screen, setScreen] = useState("start"); // start | game | over
  const [hullHP, setHullHP] = useState(3);
  const [distance, setDistance] = useState(0);
  const [finalDist, setFinalDist] = useState(0);

  const initState = useCallback(() => {
    const W = window.innerWidth, H = window.innerHeight;
    return {
      W, H,
      plane: {
        x: W / 2, y: H / 2,
        angle: -Math.PI / 2,
        angularVel: 0,
        vx: 0, vy: -PLANE_MAX_SPEED * 0.5,
        speed: PLANE_MAX_SPEED * 0.5,
        trail: [], hp: 3, invTimer: 0
      },
      missiles: [],
      particles: [],
      clouds: initClouds(W, H),
      sams: initSAMs(W, H),
      samTimer: 0,
      distance: 0,
      frame: 0,
      nextMissileId: 0
    };
  }, []);

  const startGame = useCallback(() => {
    stateRef.current = initState();
    setHullHP(3);
    setDistance(0);
    setScreen("game");
  }, [initState]);

  useEffect(() => {
    const onMove = e => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    if (screen !== "game") return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (stateRef.current) {
        stateRef.current.W = canvas.width;
        stateRef.current.H = canvas.height;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    // ── GAME LOOP ──
    const loop = () => {
      const s = stateRef.current;
      if (!s) return;
      const { W, H } = s;
      const p = s.plane;
      s.frame++;

      // ── PLANE PHYSICS ──
      const mx = mouseRef.current.x, my = mouseRef.current.y;
      const targetAngle = Math.atan2(my - p.y, mx - p.x);
      const diff = angleDiff(p.angle, targetAngle);
      p.angularVel += diff * PLANE_TURN_SPEED;
      p.angularVel *= PLANE_ANGULAR_INERTIA;
      p.angularVel = Math.max(-0.09, Math.min(0.09, p.angularVel));
      p.angle += p.angularVel;

      p.speed = lerp(p.speed, PLANE_MAX_SPEED, 0.04);
      p.vx = lerp(p.vx, Math.cos(p.angle) * p.speed, 0.1);
      p.vy = lerp(p.vy, Math.sin(p.angle) * p.speed, 0.1);
      p.x += p.vx; p.y += p.vy;

      // wrap
      if (p.x < -40) p.x = W + 40;
      if (p.x > W + 40) p.x = -40;
      if (p.y < -40) p.y = H + 40;
      if (p.y > H + 40) p.y = -40;

      // trail
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > TRAIL_LEN) p.trail.shift();

      if (p.invTimer > 0) p.invTimer--;

      // distance
      s.distance += p.speed * 0.01;

      // ── CLOUDS scroll ──
      s.clouds.forEach(c => {
        c.x += c.vx;
        if (c.x < -120) c.x = W + 120;
      });

      // ── SAM FIRING ──
      const diff2 = angleDiff; // alias
      s.samTimer++;
      const interval = Math.max(SAM_INTERVAL_MIN, SAM_INTERVAL_BASE - Math.floor(s.distance * 1.2));
      s.sams.forEach(sam => {
        if (!sam.alive) return;
        sam.cooldown--;
        if (sam.cooldown <= 0) {
          sam.cooldown = interval + Math.floor(rnd(-20, 20));
          const ang = Math.atan2(p.y - sam.y, p.x - sam.x);
          s.missiles.push({
            id: s.nextMissileId++,
            x: sam.x, y: sam.y,
            angle: ang,
            speed: MISSILE_SPEED,
            trail: [], life: 420
          });
          spawnParticles(s.particles, sam.x, sam.y, 8, "#ff8800", 0.6);
        }
      });

      // ── MISSILE-MISSILE COLLISION ──
      const deadMissiles = new Set();
      for (let i = 0; i < s.missiles.length; i++) {
        for (let j = i + 1; j < s.missiles.length; j++) {
          const a = s.missiles[i], b = s.missiles[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) < 18) {
            deadMissiles.add(a.id);
            deadMissiles.add(b.id);
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            spawnParticles(s.particles, mx, my, 22, "#ff8800", 1.2);
            spawnParticles(s.particles, mx, my, 10, "#ffffff", 0.7);
          }
        }
      }
      s.missiles = s.missiles.filter(m => !deadMissiles.has(m.id));

      // ── MISSILES (Proportional Navigation) ──
      s.missiles = s.missiles.filter(m => {
        m.life--;
        if (m.life <= 0) return false;

        const dx = p.x - m.x, dy = p.y - m.y;
        const desired = Math.atan2(dy, dx);
        const turn = angleDiff(m.angle, desired);
        const clamped = Math.max(-MISSILE_TURN_RATE, Math.min(MISSILE_TURN_RATE, turn));
        m.angle += clamped;
        m.x += Math.cos(m.angle) * m.speed;
        m.y += Math.sin(m.angle) * m.speed;

        m.trail.push({ x: m.x, y: m.y });
        if (m.trail.length > 10) m.trail.shift();

        // off screen
        if (m.x < -60 || m.x > W + 60 || m.y < -60 || m.y > H + 60) return false;

        // hit detection
        if (p.invTimer === 0) {
          const dist = Math.hypot(m.x - p.x, m.y - p.y);
          if (dist < 22) {
            p.hp--;
            p.invTimer = 90;
            spawnParticles(s.particles, m.x, m.y, 28, "#ff4400", 1.4);
            spawnParticles(s.particles, m.x, m.y, 12, "#ffcc00", 0.8);
            setHullHP(p.hp);
            if (p.hp <= 0) {
              spawnParticles(s.particles, p.x, p.y, 60, "#ff4400", 1.8);
              spawnParticles(s.particles, p.x, p.y, 30, "#ffcc00", 1.2);
              setTimeout(() => {
                setFinalDist(Math.floor(s.distance));
                setScreen("over");
              }, 1200);
            }
            return false;
          }
        }
        return true;
      });

      // ── PARTICLES ──
      // engine trail
      if (s.frame % 2 === 0) {
        const ex = p.x - Math.cos(p.angle) * 16;
        const ey = p.y - Math.sin(p.angle) * 16;
        s.particles.push({
          x: ex + rnd(-3,3), y: ey + rnd(-3,3),
          vx: -Math.cos(p.angle)*rnd(0.5,1.5) + rnd(-0.3,0.3),
          vy: -Math.sin(p.angle)*rnd(0.5,1.5) + rnd(-0.3,0.3),
          life: 1, decay: rnd(0.04, 0.07), r: rnd(3,7),
          color: s.frame % 4 < 2 ? "#60cfff" : "#a0e0ff"
        });
      }
      s.particles = s.particles.filter(pt => {
        pt.x += pt.vx; pt.y += pt.vy;
        pt.vx *= 0.96; pt.vy *= 0.96;
        pt.life -= pt.decay;
        return pt.life > 0;
      });
      if (s.particles.length > PARTICLE_MAX) s.particles.splice(0, s.particles.length - PARTICLE_MAX);

      setDistance(Math.floor(s.distance));

      // ── DRAW ──
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0a0e1a");
      sky.addColorStop(1, "#0e1f3a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Clouds
      s.clouds.forEach(c => {
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = "#a0c8ff";
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(c.x + c.r * 0.5, c.y - c.r * 0.2, c.r * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(c.x - c.r * 0.5, c.y + c.r * 0.1, c.r * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // SAMs
      s.sams.forEach(sam => {
        if (!sam.alive) return;
        ctx.save();
        ctx.translate(sam.x, sam.y);
        // base
        ctx.fillStyle = "#334422";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#55aa33";
        ctx.lineWidth = 2;
        ctx.stroke();
        // launcher
        ctx.fillStyle = "#88cc44";
        ctx.fillRect(-4, -14, 8, 14);
        // label
        ctx.fillStyle = "#ccff88";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("SAM", 0, 26);
        ctx.restore();
      });

      // Particles
      s.particles.forEach(pt => {
        ctx.save();
        ctx.globalAlpha = pt.life * 0.9;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * pt.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Missile trails & bodies
      s.missiles.forEach(m => {
        // smoke trail
        if (m.trail.length > 1) {
          ctx.save();
          ctx.strokeStyle = "rgba(200,200,200,0.35)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          m.trail.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
          ctx.stroke();
          ctx.restore();
        }
        // body
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        // glow
        const grad = ctx.createRadialGradient(0,0,1,0,0,8);
        grad.addColorStop(0,"rgba(255,80,0,0.9)");
        grad.addColorStop(1,"rgba(255,80,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(0,0,8,0,Math.PI*2); ctx.fill();
        // missile shape
        ctx.fillStyle = "#ffcc00";
        ctx.beginPath();
        ctx.moveTo(10,0);
        ctx.lineTo(-6,4);
        ctx.lineTo(-4,0);
        ctx.lineTo(-6,-4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Plane trail
      if (p.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(96,207,255,0.25)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        p.trail.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.stroke();
        ctx.restore();
      }

      // Plane
      if (p.hp > 0) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        // invincibility flicker
        if (p.invTimer > 0 && Math.floor(p.invTimer / 6) % 2 === 0) {
          ctx.globalAlpha = 0.35;
        }

        // glow
        const pGlow = ctx.createRadialGradient(0,0,4,0,0,24);
        pGlow.addColorStop(0,"rgba(96,207,255,0.25)");
        pGlow.addColorStop(1,"rgba(0,0,0,0)");
        ctx.fillStyle = pGlow;
        ctx.beginPath(); ctx.arc(0,0,24,0,Math.PI*2); ctx.fill();

        // fuselage
        ctx.fillStyle = "#c8c8c8";
        ctx.beginPath();
        ctx.moveTo(22,0);
        ctx.lineTo(-18,5);
        ctx.lineTo(-14,0);
        ctx.lineTo(-18,-5);
        ctx.closePath();
        ctx.fill();

        // wings
        ctx.fillStyle = "#aaaaaa";
        ctx.beginPath();
        ctx.moveTo(2,0);
        ctx.lineTo(-10,20);
        ctx.lineTo(-16,20);
        ctx.lineTo(-8,0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(2,0);
        ctx.lineTo(-10,-20);
        ctx.lineTo(-16,-20);
        ctx.lineTo(-8,0);
        ctx.closePath();
        ctx.fill();

        // tail
        ctx.fillStyle = "#999";
        ctx.beginPath();
        ctx.moveTo(-14,0);
        ctx.lineTo(-20,10);
        ctx.lineTo(-22,8);
        ctx.lineTo(-16,0);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-14,0);
        ctx.lineTo(-20,-10);
        ctx.lineTo(-22,-8);
        ctx.lineTo(-16,0);
        ctx.closePath();
        ctx.fill();

        // cockpit
        ctx.fillStyle = "#4af";
        ctx.beginPath();
        ctx.ellipse(6, 0, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [screen]);

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#0a0e1a", fontFamily: "monospace", cursor: screen === "game" ? "crosshair" : "default" }}>
      <canvas ref={canvasRef} style={{ display: screen === "game" ? "block" : "none", position: "absolute", inset: 0 }} />

      {/* HUD */}
      {screen === "game" && (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", pointerEvents: "none" }}>
          {/* HP */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Shield size={18} color="#55ff88" />
            <span style={{ color: "#55ff88", fontSize: 13, marginRight: 6 }}>HULL</span>
            {[1,2,3].map(i => (
              <Heart key={i} size={20} fill={hullHP >= i ? "#ff4444" : "none"} color={hullHP >= i ? "#ff4444" : "#555"} />
            ))}
          </div>
          {/* Distance */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Wind size={16} color="#60cfff" />
            <span style={{ color: "#60cfff", fontSize: 13 }}>DIST <span style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>{distance.toLocaleString()}</span> km</span>
          </div>
          {/* Crosshair hint */}
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <Crosshair size={14} color="#aaa" />
            <span style={{ color: "#888", fontSize: 11 }}>MOUSE TO STEER</span>
          </div>
        </div>
      )}

      {/* START SCREEN */}
      {screen === "start" && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "radial-gradient(ellipse at center, #0e1f3a 0%, #0a0e1a 100%)" }}>
          {/* Stars */}
          {Array.from({length: 60}).map((_,i) => (
            <div key={i} style={{ position:"absolute", width: Math.random()*2+1, height: Math.random()*2+1, borderRadius:"50%", background:"#fff", opacity: Math.random()*0.7+0.2, left: Math.random()*100+"%", top: Math.random()*100+"%" }} />
          ))}
          <div style={{ color: "#ffcc00", fontSize: 13, letterSpacing: 6, marginBottom: 8, textTransform: "uppercase" }}>Top-Down Aerial Combat</div>
          <div style={{ color: "#fff", fontSize: 42, fontWeight: "bold", letterSpacing: 2, marginBottom: 4, textShadow: "0 0 30px #60cfff" }}>WW2 DOGFIGHT</div>
          <div style={{ color: "#60cfff", fontSize: 24, fontWeight: "bold", letterSpacing: 4, marginBottom: 40 }}>& EVASION</div>
          <div style={{ color: "#aaa", fontSize: 13, marginBottom: 6, lineHeight: 1.9, textAlign: "center", maxWidth: 360 }}>
            Move your <span style={{color:"#fff"}}>mouse</span> to steer your fighter.<br/>
            Survive SAM missile barrages as long as you can.<br/>
            Missiles <span style={{color:"#ff8844"}}>home in</span> — out-turn them!
          </div>
          <div style={{ display: "flex", gap: 24, margin: "18px 0 32px", color: "#888", fontSize: 12 }}>
            <span>❤️ 3 Hull Points</span>
            <span>🚀 Homing Missiles</span>
            <span>📏 Distance Score</span>
          </div>
          <button onClick={startGame} style={{ padding: "14px 48px", fontSize: 18, fontFamily: "monospace", fontWeight: "bold", background: "linear-gradient(135deg,#ffcc00,#ff8800)", color: "#1a0a00", border: "none", borderRadius: 4, cursor: "pointer", letterSpacing: 2, boxShadow: "0 0 30px rgba(255,160,0,0.5)", transition: "transform 0.1s" }}
            onMouseEnter={e=>e.target.style.transform="scale(1.07)"}
            onMouseLeave={e=>e.target.style.transform="scale(1)"}>
            ✈ SCRAMBLE
          </button>
        </div>
      )}

      {/* GAME OVER */}
      {screen === "over" && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(10,8,14,0.92)" }}>
          <div style={{ color: "#ff4444", fontSize: 46, fontWeight: "bold", letterSpacing: 3, marginBottom: 8, textShadow: "0 0 40px #ff2200" }}>PLANE DOWN</div>
          <div style={{ color: "#aaa", fontSize: 14, marginBottom: 30 }}>Your aircraft has been destroyed.</div>
          <div style={{ border: "1px solid #333", borderRadius: 8, padding: "24px 60px", marginBottom: 32, textAlign: "center", background: "rgba(255,255,255,0.03)" }}>
            <div style={{ color: "#888", fontSize: 12, letterSpacing: 3 }}>DISTANCE FLOWN</div>
            <div style={{ color: "#ffcc00", fontSize: 52, fontWeight: "bold", textShadow: "0 0 20px #ffaa00" }}>{finalDist.toLocaleString()}</div>
            <div style={{ color: "#888", fontSize: 13 }}>kilometres</div>
          </div>
          <button onClick={startGame} style={{ padding: "13px 44px", fontSize: 16, fontFamily: "monospace", fontWeight: "bold", background: "linear-gradient(135deg,#ffcc00,#ff8800)", color: "#1a0a00", border: "none", borderRadius: 4, cursor: "pointer", letterSpacing: 2, boxShadow: "0 0 24px rgba(255,150,0,0.4)" }}
            onMouseEnter={e=>e.target.style.transform="scale(1.07)"}
            onMouseLeave={e=>e.target.style.transform="scale(1)"}>
            ↺ FLY AGAIN
          </button>
        </div>
      )}
    </div>
  );
}
