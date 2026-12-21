import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Crosshair, Gamepad2, Heart, Pause, Play, RotateCcw, Shield, Sparkles, Zap } from 'lucide-react';
import './styles.css';

const BEST_KEY = 'neon-outrun-best';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const random = (min, max) => Math.random() * (max - min) + min;

function createWorld(width, height) {
  return {
    width, height, time: 0, score: 0, kills: 0, wave: 1,
    player: { x: width * 0.5, y: height * 0.68, radius: 13, hp: 100, invulnerable: 0, angle: -Math.PI / 2, fireClock: 0 },
    bullets: [], enemies: [], particles: [], pickups: [], spawnClock: 0, shake: 0, pointer: { x: width * 0.55, y: height * 0.35, active: false },
  };
}

function createEnemy(world) {
  const edge = Math.floor(random(0, 4));
  const pad = 34;
  let x = edge === 0 ? random(0, world.width) : edge === 1 ? world.width + pad : edge === 2 ? random(0, world.width) : -pad;
  let y = edge === 0 ? -pad : edge === 1 ? random(0, world.height) : edge === 2 ? world.height + pad : random(0, world.height);
  const heavy = world.wave >= 3 && Math.random() < Math.min(0.12 + world.wave * 0.025, 0.38);
  return { x, y, radius: heavy ? 18 : random(11, 15), hp: heavy ? 3 : 1, maxHp: heavy ? 3 : 1, speed: (heavy ? 42 : random(58, 83)) + world.wave * (heavy ? 3 : 4), wobble: random(0, 9), phase: random(0, Math.PI * 2), heavy, hitFlash: 0 };
}

function burst(world, x, y, color, amount = 10) {
  for (let i = 0; i < amount; i++) {
    const angle = random(0, Math.PI * 2);
    const speed = random(45, 190);
    world.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: random(0.2, 0.65), maxLife: 0.65, size: random(1.4, 3.5), color });
  }
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function drawBackground(ctx, world, width, height) {
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0a1220'); bg.addColorStop(0.58, '#090e19'); bg.addColorStop(1, '#101020');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.strokeStyle = 'rgba(115,151,198,0.075)'; ctx.lineWidth = 1;
  const grid = 48; const shift = (world?.time ?? 0) * 8 % grid;
  for (let x = 0; x <= width; x += grid) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
  for (let y = -grid + shift; y <= height; y += grid) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(170,199,255,0.42)';
  for (let i = 0; i < 58; i++) {
    const x = ((i * 197.3) % width);
    const y = ((i * 97.7 + (world?.time ?? 0) * (8 + i % 5)) % height);
    const twinkle = 0.35 + Math.sin((world?.time ?? 0) * 1.8 + i) * 0.22;
    ctx.globalAlpha = twinkle; ctx.fillRect(x, y, i % 8 === 0 ? 2 : 1, i % 8 === 0 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
  const halo = ctx.createRadialGradient(width * 0.5, height * 0.58, 20, width * 0.5, height * 0.58, width * 0.64);
  halo.addColorStop(0, 'rgba(34,58,91,0.08)'); halo.addColorStop(1, 'rgba(4,7,14,0.45)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, width, height);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(113,143,183,0.23)'; ctx.lineWidth = 1;
  roundedRect(ctx, 17, 17, width - 34, height - 34, 14); ctx.stroke(); ctx.restore();
}

function drawShip(ctx, player, now) {
  ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.angle + Math.PI / 2);
  const blink = player.invulnerable > 0 && Math.floor(now / 75) % 2 === 0;
  if (!blink) {
    ctx.shadowBlur = 22; ctx.shadowColor = '#65e7ff';
    ctx.fillStyle = '#102a3d'; ctx.strokeStyle = '#75edff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(13, 13); ctx.lineTo(0, 8); ctx.lineTo(-13, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 10; ctx.fillStyle = '#e4fbff'; ctx.beginPath(); ctx.arc(0, -2, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 14; ctx.fillStyle = '#f39bff'; ctx.beginPath(); ctx.moveTo(-4, 11); ctx.lineTo(0, 19 + Math.sin(now / 45) * 3); ctx.lineTo(4, 11); ctx.closePath(); ctx.fill();
  }
  if (player.invulnerable > 0) {
    ctx.rotate(-player.angle - Math.PI / 2); ctx.strokeStyle = 'rgba(123,238,255,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawEnemy(ctx, enemy) {
  ctx.save(); ctx.translate(enemy.x, enemy.y); ctx.rotate(enemy.phase);
  const color = enemy.heavy ? '#ffab63' : '#ff5f91';
  ctx.shadowBlur = enemy.heavy ? 20 : 13; ctx.shadowColor = color;
  ctx.fillStyle = enemy.hitFlash > 0 ? '#fff' : enemy.heavy ? '#512c37' : '#351b33';
  ctx.strokeStyle = color; ctx.lineWidth = enemy.heavy ? 2.2 : 1.7;
  ctx.beginPath();
  if (enemy.heavy) {
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; const x = Math.cos(a) * enemy.radius; const y = Math.sin(a) * enemy.radius; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  } else {
    ctx.moveTo(0, -enemy.radius); ctx.lineTo(enemy.radius * 0.82, 0); ctx.lineTo(0, enemy.radius); ctx.lineTo(-enemy.radius * 0.82, 0);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#ffe3eb'; ctx.beginPath(); ctx.arc(0, 0, enemy.heavy ? 3 : 2.2, 0, Math.PI * 2); ctx.fill();
  if (enemy.heavy && enemy.hp < enemy.maxHp) {
    ctx.rotate(-enemy.phase); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(-15, -enemy.radius - 8, 30, 3); ctx.fillStyle = '#ffad63'; ctx.fillRect(-15, -enemy.radius - 8, 30 * enemy.hp / enemy.maxHp, 3);
  }
  ctx.restore();
}

function drawScene(ctx, world, width, height, now, phase) {
  drawBackground(ctx, world, width, height);
  if (!world) {
    ctx.save(); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(123,238,255,.35)'; ctx.font = '12px monospace'; ctx.fillText('SYSTEM ONLINE // WAITING FOR PILOT', width / 2, height * 0.52); ctx.restore(); return;
  }
  const shakeX = world.shake > 0 ? random(-world.shake, world.shake) : 0;
  const shakeY = world.shake > 0 ? random(-world.shake, world.shake) : 0;
  ctx.save(); ctx.translate(shakeX, shakeY);
  for (const pickup of world.pickups) {
    const pulse = 1 + Math.sin(now / 110) * 0.16;
    ctx.save(); ctx.translate(pickup.x, pickup.y); ctx.scale(pulse, pulse); ctx.shadowBlur = 20; ctx.shadowColor = '#65e7ff';
    ctx.fillStyle = 'rgba(19,62,79,.9)'; ctx.strokeStyle = '#75efff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#dbfcff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', 0, 0); ctx.restore();
  }
  for (const bullet of world.bullets) {
    ctx.save(); ctx.strokeStyle = '#7ff5ff'; ctx.lineWidth = 2; ctx.shadowColor = '#4eeeff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(bullet.x - bullet.vx * 0.023, bullet.y - bullet.vy * 0.023); ctx.lineTo(bullet.x, bullet.y); ctx.stroke(); ctx.restore();
  }
  for (const enemy of world.enemies) drawEnemy(ctx, enemy);
  for (const particle of world.particles) {
    ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1); ctx.fillStyle = particle.color; ctx.shadowColor = particle.color; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (world.player) drawShip(ctx, world.player, now);
  if (world.pointer.active && phase === 'playing') {
    const p = world.pointer; ctx.save(); ctx.strokeStyle = 'rgba(137,242,255,.65)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.moveTo(p.x - 13, p.y); ctx.lineTo(p.x - 5, p.y); ctx.moveTo(p.x + 5, p.y); ctx.lineTo(p.x + 13, p.y); ctx.moveTo(p.x, p.y - 13); ctx.lineTo(p.x, p.y - 5); ctx.moveTo(p.x, p.y + 5); ctx.lineTo(p.x, p.y + 13); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

function App() {
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  const phaseRef = useRef('ready');
  const phaseChangeRef = useRef(() => {});
  const inputRef = useRef({ keys: {}, fire: false, moveX: 0, moveY: 0 });
  const [phase, setPhase] = useState('ready');
  const [hud, setHud] = useState({ score: 0, wave: 1, hp: 100, kills: 0 });
  const [best, setBest] = useState(() => Number(window.localStorage.getItem(BEST_KEY) || 0));
  const [touchMode, setTouchMode] = useState(false);

  phaseRef.current = phase;
  phaseChangeRef.current = (next) => { phaseRef.current = next; setPhase(next); };

  const startGame = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) worldRef.current = createWorld(rect.width, rect.height);
    inputRef.current = { keys: {}, fire: false, moveX: 0, moveY: 0 };
    setHud({ score: 0, wave: 1, hp: 100, kills: 0 });
    phaseChangeRef.current('playing');
  }, []);

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') phaseChangeRef.current('paused');
    else if (phaseRef.current === 'paused') phaseChangeRef.current('playing');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let raf = 0; let previous = 0; let hudClock = 0; let width = 0; let height = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (worldRef.current) { worldRef.current.width = width; worldRef.current.height = height; worldRef.current.player.x = clamp(worldRef.current.player.x, 28, width - 28); worldRef.current.player.y = clamp(worldRef.current.player.y, 28, height - 28); }
    };
    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect(); const world = worldRef.current;
      if (world) { world.pointer.x = event.clientX - rect.left; world.pointer.y = event.clientY - rect.top; world.pointer.active = true; }
    };
    const onPointerDown = (event) => { if (event.pointerType === 'mouse') inputRef.current.fire = true; onPointerMove(event); };
    const onPointerUp = (event) => { if (event.pointerType === 'mouse') inputRef.current.fire = false; };
    const onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key)) event.preventDefault();
      inputRef.current.keys[key] = true;
      if (key === 'escape' || key === 'p') { if (phaseRef.current === 'playing' || phaseRef.current === 'paused') { event.preventDefault(); if (phaseRef.current === 'playing') phaseChangeRef.current('paused'); else phaseChangeRef.current('playing'); } }
      if (key === 'enter' && ['ready','gameover'].includes(phaseRef.current)) startGame();
    };
    const onKeyUp = (event) => { inputRef.current.keys[event.key.toLowerCase()] = false; };
    const onBlur = () => { inputRef.current.keys = {}; inputRef.current.fire = false; if (phaseRef.current === 'playing') phaseChangeRef.current('paused'); };
    resize();
    window.addEventListener('resize', resize); window.addEventListener('pointerup', onPointerUp); window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp); window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointermove', onPointerMove); canvas.addEventListener('pointerdown', onPointerDown);

    const frame = (now) => {
      const dt = previous ? Math.min((now - previous) / 1000, 0.035) : 0; previous = now;
      const world = worldRef.current;
      if (world && phaseRef.current === 'playing') {
        world.time += dt; world.shake = Math.max(0, world.shake - dt * 22);
        const player = world.player; const input = inputRef.current; const keys = input.keys;
        let dx = Number(keys.d || keys.arrowright) - Number(keys.a || keys.arrowleft) + input.moveX;
        let dy = Number(keys.s || keys.arrowdown) - Number(keys.w || keys.arrowup) + input.moveY;
        const mag = Math.hypot(dx, dy); if (mag > 1) { dx /= mag; dy /= mag; }
        player.x = clamp(player.x + dx * 250 * dt, 35, width - 35); player.y = clamp(player.y + dy * 250 * dt, 35, height - 35);
        player.invulnerable = Math.max(0, player.invulnerable - dt); player.fireClock -= dt;
        let aimX = world.pointer.x; let aimY = world.pointer.y;
        if (!world.pointer.active || touchMode) {
          let nearest = null; let nearestDist = Infinity;
          for (const enemy of world.enemies) { const d = Math.hypot(enemy.x - player.x, enemy.y - player.y); if (d < nearestDist) { nearest = enemy; nearestDist = d; } }
          if (nearest) { aimX = nearest.x; aimY = nearest.y; } else { aimX = player.x; aimY = player.y - 100; }
        }
        player.angle = Math.atan2(aimY - player.y, aimX - player.x);
        if ((keys[' '] || input.fire) && player.fireClock <= 0) {
          const angle = player.angle; world.bullets.push({ x: player.x + Math.cos(angle) * 17, y: player.y + Math.sin(angle) * 17, vx: Math.cos(angle) * 570, vy: Math.sin(angle) * 570, life: 0.82 });
          player.fireClock = 0.16; burst(world, player.x + Math.cos(angle) * 16, player.y + Math.sin(angle) * 16, '#83f6ff', 3);
        }
        world.spawnClock -= dt;
        const spawnRate = Math.max(0.36, 1.15 - (world.wave - 1) * 0.075);
        if (world.spawnClock <= 0 && world.enemies.length < Math.min(5 + world.wave * 2, 19)) { world.enemies.push(createEnemy(world)); world.spawnClock = spawnRate; }
        for (let i = world.bullets.length - 1; i >= 0; i--) {
          const bullet = world.bullets[i]; bullet.x += bullet.vx * dt; bullet.y += bullet.vy * dt; bullet.life -= dt;
          if (bullet.life <= 0 || bullet.x < 0 || bullet.y < 0 || bullet.x > width || bullet.y > height) { world.bullets.splice(i, 1); continue; }
          let hit = false;
          for (let j = world.enemies.length - 1; j >= 0; j--) {
            const enemy = world.enemies[j];
            if (Math.hypot(enemy.x - bullet.x, enemy.y - bullet.y) < enemy.radius + 5) {
              enemy.hp--; enemy.hitFlash = 0.08; burst(world, bullet.x, bullet.y, enemy.heavy ? '#ffc07c' : '#ff80a7', 4); world.bullets.splice(i, 1); hit = true;
              if (enemy.hp <= 0) {
                burst(world, enemy.x, enemy.y, enemy.heavy ? '#ffae67' : '#ff6397', enemy.heavy ? 23 : 13);
                world.score += enemy.heavy ? 35 : 15; world.kills++; world.enemies.splice(j, 1);
                if (world.kills % 7 === 0) world.pickups.push({ x: enemy.x, y: enemy.y, life: 8 });
                const nextWave = Math.floor(world.kills / 8) + 1;
                if (nextWave > world.wave) { world.wave = nextWave; player.hp = Math.min(100, player.hp + 8); burst(world, player.x, player.y, '#78eeff', 22); }
              }
              break;
            }
          }
          if (hit) continue;
        }
        for (const enemy of world.enemies) {
          enemy.phase += dt * (enemy.heavy ? 0.65 : 1.25); enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
          const ex = player.x - enemy.x; const ey = player.y - enemy.y; const dist = Math.max(1, Math.hypot(ex, ey));
          const side = Math.sin(world.time * 2 + enemy.wobble) * 0.13;
          enemy.x += (ex / dist + side) * enemy.speed * dt; enemy.y += (ey / dist - side) * enemy.speed * dt;
          if (dist < player.radius + enemy.radius && player.invulnerable <= 0) { player.hp = Math.max(0, player.hp - (enemy.heavy ? 30 : 20)); player.invulnerable = 0.78; world.shake = 8; burst(world, player.x, player.y, '#ff7797', 14); }
        }
        for (let i = world.pickups.length - 1; i >= 0; i--) {
          const pickup = world.pickups[i]; pickup.life -= dt;
          if (Math.hypot(pickup.x - player.x, pickup.y - player.y) < 28) { player.hp = Math.min(100, player.hp + 18); world.score += 50; burst(world, pickup.x, pickup.y, '#75edff', 15); world.pickups.splice(i, 1); }
          else if (pickup.life <= 0) world.pickups.splice(i, 1);
        }
        for (let i = world.particles.length - 1; i >= 0; i--) { const p = world.particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt; if (p.life <= 0) world.particles.splice(i, 1); }
        if (player.hp <= 0) {
          burst(world, player.x, player.y, '#7beeff', 35); world.shake = 15;
          phaseChangeRef.current('gameover');
          const oldBest = Number(window.localStorage.getItem(BEST_KEY) || 0);
          if (world.score > oldBest) { window.localStorage.setItem(BEST_KEY, String(world.score)); window.dispatchEvent(new Event('scorebestchange')); }
        }
      }
      drawScene(ctx, world, width, height, now, phaseRef.current);
      if (now - hudClock > 120) {
        if (world) setHud({ score: world.score, wave: world.wave, hp: world.player.hp, kills: world.kills });
        hudClock = now;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointerup', onPointerUp); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', onBlur); canvas.removeEventListener('pointermove', onPointerMove); canvas.removeEventListener('pointerdown', onPointerDown); };
  }, [startGame, touchMode]);

  useEffect(() => {
    const updateBest = () => setBest(Number(window.localStorage.getItem(BEST_KEY) || 0));
    window.addEventListener('scorebestchange', updateBest);
    return () => window.removeEventListener('scorebestchange', updateBest);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(pointer: coarse)');
    const update = () => setTouchMode(media.matches || window.innerWidth < 760);
    update(); window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const setMove = (x, y) => { inputRef.current.moveX = x; inputRef.current.moveY = y; };
  const setFire = (value) => { inputRef.current.fire = value; };
  const healthClass = hud.hp > 55 ? 'health-good' : hud.hp > 25 ? 'health-warn' : 'health-danger';

  return (
    <main className="game-page">
      <div className="backdrop-grid" aria-hidden="true" />
      <div className="game-wrap">
        <header className="game-header">
          <div className="game-brand"><span className="brand-mark"><Crosshair size={21} /></span><div><strong>NEON<span>OUTRUN</span></strong><small>ARCADE SHOOTER · BUILD 01</small></div></div>
          <div className="header-center"><span className="eyebrow">SECTOR 07 — DEEP SPACE</span><h1>HOLD THE <em>LINE</em></h1></div>
          <div className="best-score"><span>PERSONAL BEST</span><strong>{String(best).padStart(5, '0')}</strong></div>
        </header>

        <section className="hud-bar" aria-label="Game status">
          <div className="hud-stat"><span className="hud-label">SCORE</span><strong>{String(hud.score).padStart(5, '0')}</strong></div>
          <div className="hud-divider" />
          <div className="hud-stat wave-stat"><span className="hud-label">WAVE</span><strong>{String(hud.wave).padStart(2, '0')}<small> / ∞</small></strong></div>
          <div className="health-status"><span className="hud-label"><Heart size={12} /> HULL INTEGRITY</span><div className={`health-track ${healthClass}`}><i style={{ width: `${hud.hp}%` }} /></div><strong>{Math.ceil(hud.hp)}<small>%</small></strong></div>
          <div className="kills-stat"><span className="hud-label">HOSTILES</span><strong>{String(hud.kills).padStart(2, '0')}</strong></div>
          <button className="pause-button" onClick={togglePause} disabled={phase === 'ready' || phase === 'gameover'} aria-label={phase === 'paused' ? 'Resume game' : 'Pause game'}>{phase === 'paused' ? <Play size={16} /> : <Pause size={16} />}</button>
        </section>

        <section className={`arena-shell phase-${phase}`} aria-label="Neon Outrun game">
          <canvas ref={canvasRef} className="game-canvas" aria-label="Top-down arcade shooter game area" />
          <div className="arena-vignette" aria-hidden="true" />
          <div className="corner-label corner-left">SECTOR 07 <span>◈</span> {String(hud.wave).padStart(2, '0')}</div>
          <div className="corner-label corner-right"><span className="live-dot" /> LIVE SIGNAL</div>

          {phase !== 'playing' && <div className="screen-overlay">
            {phase === 'ready' && <div className="overlay-card start-card"><div className="overlay-icon"><Gamepad2 size={27} /></div><span className="eyebrow">A ONE-PILOT SURVIVAL RUN</span><h2>THEY’RE<br /><em>COMING.</em></h2><p>Stay moving. Keep firing. See how long you can hold the sector.</p><button className="primary-button" onClick={startGame}><Play size={15} fill="currentColor" /> START RUN <span>ENTER</span></button><div className="overlay-hint"><span>{touchMode ? 'D-PAD TO MOVE' : 'WASD / ARROWS TO MOVE'}</span><span>{touchMode ? 'FIRE BUTTON TO SHOOT' : 'SPACE / CLICK TO FIRE'}</span></div></div>}
            {phase === 'paused' && <div className="overlay-card pause-card"><div className="overlay-icon"><Pause size={25} /></div><span className="eyebrow">SIGNAL SUSPENDED</span><h2>TAKE A<br /><em>BREATHER.</em></h2><p>Your run is paused. The swarm can wait.</p><button className="primary-button" onClick={togglePause}><Play size={15} fill="currentColor" /> RESUME RUN <span>ESC</span></button><button className="secondary-button" onClick={startGame}><RotateCcw size={14} /> RESTART RUN</button></div>}
            {phase === 'gameover' && <div className="overlay-card gameover-card"><div className="overlay-icon"><Zap size={25} /></div><span className="eyebrow">SIGNAL LOST · WAVE {String(hud.wave).padStart(2, '0')}</span><h2>RUN<br /><em>ENDED.</em></h2><p>You cleared {hud.kills} hostiles and scored <b>{String(hud.score).padStart(5, '0')}</b>.</p><button className="primary-button" onClick={startGame}><RotateCcw size={15} /> RUN IT BACK <span>ENTER</span></button><div className="overlay-hint"><span>BEST SCORE {String(best).padStart(5, '0')}</span></div></div>}
          </div>}

          {touchMode && phase === 'playing' && <div className="touch-controls" aria-label="Touch controls">
            <div className="dpad">
              <button className="pad-up" onPointerDown={(e) => { e.preventDefault(); setMove(0, -1); }} onPointerUp={() => setMove(0, 0)} onPointerLeave={() => setMove(0, 0)} aria-label="Move up"><ArrowUp /></button>
              <button className="pad-left" onPointerDown={(e) => { e.preventDefault(); setMove(-1, 0); }} onPointerUp={() => setMove(0, 0)} onPointerLeave={() => setMove(0, 0)} aria-label="Move left"><ArrowLeft /></button>
              <button className="pad-down" onPointerDown={(e) => { e.preventDefault(); setMove(0, 1); }} onPointerUp={() => setMove(0, 0)} onPointerLeave={() => setMove(0, 0)} aria-label="Move down"><ArrowDown /></button>
              <button className="pad-right" onPointerDown={(e) => { e.preventDefault(); setMove(1, 0); }} onPointerUp={() => setMove(0, 0)} onPointerLeave={() => setMove(0, 0)} aria-label="Move right"><ArrowRight /></button>
            </div>
            <button className="fire-control" onPointerDown={(e) => { e.preventDefault(); setFire(true); }} onPointerUp={() => setFire(false)} onPointerLeave={() => setFire(false)} aria-label="Fire weapon"><Crosshair size={24} /><span>FIRE</span></button>
          </div>}
        </section>

        <footer className="control-bar">
          <div className="control-help"><span className="control-icon"><Sparkles size={15} /></span><div><strong>HOW TO SURVIVE</strong><p>Move to dodge the swarm. Aim and fire before they close in.</p></div></div>
          <div className="key-legend"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE</span><span><kbd>SPACE</kbd> FIRE</span><span><kbd>ESC</kbd> PAUSE</span></div>
          <button className="restart-button" onClick={startGame}><RotateCcw size={14} /> NEW RUN</button>
        </footer>
        <div className="page-footer"><span>NEON OUTRUN <i>◆</i> AN INFINITE ARCADE SURVIVAL RUN</span><span>BUILT FOR THE NEXT HIGH SCORE</span></div>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
