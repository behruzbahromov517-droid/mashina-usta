import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Crosshair,
  Flame,
  Fuel,
  Play,
  Shield,
  Skull,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  APOC_UPGRADES,
  ARMOR_OPTIONS,
  ASSETS,
  DEFAULT_WEAPONS,
  RAM_OPTIONS,
  WEAPON_OPTIONS,
  ZOMBIE_STAGES,
  getPaintColor,
} from '../data/catalog';
import type {
  ApocUpgradeId,
  CarInstance,
  ZombieStageDef,
} from '../types/game';
import { formatMoney } from '../utils/economy';
import { sound } from '../utils/sound';

interface ZombieEscapeViewProps {
  activeCar: CarInstance | null;
  cash: number;
  apocUpgrades: Record<ApocUpgradeId, number>;
  zombiesKilledTotal: number;
  bestDistance: number;
  stagesCleared: number[];
  onBuyApocUpgrade: (id: ApocUpgradeId) => void;
  onFinishRun: (result: {
    stageId: number;
    distanceMeters: number;
    kills: number;
    earnedCash: number;
    cleared: boolean;
  }) => void;
  onGoToGarageWeapons: () => void;
  onNotify: (msg: string, tone?: 'success' | 'warning' | 'info') => void;
}

interface ZombieEntity {
  id: number;
  x: number;
  kind: 'normal' | 'runner' | 'brute';
  hp: number;
  maxHp: number;
  alive: boolean;
  ragdollVx: number;
  ragdollVy: number;
  ragdollY: number;
  ragdollRot: number;
  speed: number;
  phase: number;
}

interface ObstacleEntity {
  id: number;
  x: number;
  kind: 'crate' | 'barrel' | 'fuel' | 'cash';
  hp: number;
  alive: boolean;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'bullet' | 'rocket';
  damage: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatLabel {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
}

interface AmbientMote {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  color: string;
}

interface RunSummary {
  stage: ZombieStageDef;
  reason: 'cleared' | 'fuel' | 'hull';
  distanceMeters: number;
  kills: number;
  cratesBroken: number;
  bonusCash: number;
  totalCash: number;
}

function terrainHeight(worldX: number, stageId: number): number {
  const amp1 = stageId === 1 ? 26 : stageId === 2 ? 36 : 44;
  const amp2 = stageId === 1 ? 14 : stageId === 2 ? 20 : 28;
  // Flat safe start zone & finish zone
  const rampIn = Math.min(1, Math.max(0, (worldX - 180) / 400));
  const h =
    Math.sin(worldX * 0.0032) * amp1 +
    Math.sin(worldX * 0.0079 + 1.4) * amp2 +
    Math.cos(worldX * 0.0016) * 20;
  return h * rampIn;
}

function terrainSlope(worldX: number, stageId: number): number {
  const dx = 18;
  const dy = terrainHeight(worldX + dx, stageId) - terrainHeight(worldX - dx, stageId);
  return Math.atan2(dy, dx * 2);
}

export function ZombieEscapeView({
  activeCar,
  cash,
  apocUpgrades,
  zombiesKilledTotal,
  bestDistance,
  stagesCleared,
  onBuyApocUpgrade,
  onFinishRun,
  onGoToGarageWeapons,
}: ZombieEscapeViewProps) {
  const [phase, setPhase] = useState<'SELECT' | 'RACING' | 'SUMMARY'>('SELECT');
  const [selectedStageId, setSelectedStageId] = useState<1 | 2 | 3>(1);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [hud, setHud] = useState({
    distance: 0,
    goal: 600,
    fuelPct: 100,
    hpPct: 100,
    nitroPct: 100,
    speedKmh: 0,
    kills: 0,
    runCash: 0,
    combo: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputsRef = useRef({
    gas: false,
    brake: false,
    nitro: false,
    fire: false,
  });

  const stage = ZOMBIE_STAGES.find((s) => s.id === selectedStageId) ?? ZOMBIE_STAGES[0];
  const stageBgSrc = (id: number) =>
    id === 1 ? ASSETS.zombieStage1Bg : id === 2 ? ASSETS.zombieStage2Bg : ASSETS.zombieStage3Bg;
  const carWeapons = activeCar?.weapons ?? DEFAULT_WEAPONS;
  const ramSpec = RAM_OPTIONS.find((r) => r.id === carWeapons.ram) ?? RAM_OPTIONS[0];
  const weaponSpec = WEAPON_OPTIONS.find((w) => w.id === carWeapons.weapon) ?? WEAPON_OPTIONS[0];
  const armorSpec = ARMOR_OPTIONS.find((a) => a.id === carWeapons.armor) ?? ARMOR_OPTIONS[0];
  const paintColor = getPaintColor(activeCar?.currentColorId ?? 'amber');

  const bgImageRef = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const img = new Image();
    img.src = stageBgSrc(stage.id);
    img.onload = () => {
      bgImageRef.current = img;
    };
    return () => {
      bgImageRef.current = null;
    };
  }, [stage.id]);

  // Keyboard bindings while racing
  useEffect(() => {
    if (phase !== 'RACING') return;
    const onDown = (e: KeyboardEvent) => {
      if (['ArrowRight', 'KeyD', 'ArrowUp', 'KeyW'].includes(e.code)) {
        inputsRef.current.gas = true;
        e.preventDefault();
      }
      if (['ArrowLeft', 'KeyA', 'ArrowDown', 'KeyS'].includes(e.code)) {
        inputsRef.current.brake = true;
        e.preventDefault();
      }
      if (['Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
        inputsRef.current.nitro = true;
        e.preventDefault();
      }
      if (e.code === 'KeyF') {
        inputsRef.current.fire = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (['ArrowRight', 'KeyD', 'ArrowUp', 'KeyW'].includes(e.code)) {
        inputsRef.current.gas = false;
      }
      if (['ArrowLeft', 'KeyA', 'ArrowDown', 'KeyS'].includes(e.code)) {
        inputsRef.current.brake = false;
      }
      if (['Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
        inputsRef.current.nitro = false;
      }
      if (e.code === 'KeyF') {
        inputsRef.current.fire = false;
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      inputsRef.current = { gas: false, brake: false, nitro: false, fire: false };
    };
  }, [phase]);

  // Main Physics & Render Loop
  useEffect(() => {
    if (phase !== 'RACING') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pixelsPerMeter = 16;
    const goalX = stage.distanceMeters * pixelsPerMeter;

    // Derived stats from garage upgrades & car weapons
    const maxFuel = 100 + (apocUpgrades.fuel - 1) * 45;
    const enginePower = 1 + (apocUpgrades.apocEngine - 1) * 0.18;
    const maxNitro = 100 + (apocUpgrades.nitro - 1) * 35;
    const suspMult = 1 + (apocUpgrades.suspension - 1) * 0.16;
    const maxHp = 100 + armorSpec.hpBonus;

    // Car physics state
    const car = {
      x: 160,
      y: terrainHeight(160, stage.id) - 24,
      vx: 0,
      vy: 0,
      angle: 0,
      angVel: 0,
      grounded: true,
      wheelRot: 0,
      fuel: maxFuel,
      hp: maxHp,
      nitro: maxNitro,
      fireCooldown: 0,
      muzzleFlash: 0,
      nitroSoundTimer: 0,
    };

    let cameraX = 0;
    let shake = 0;
    let kills = 0;
    let cratesBroken = 0;
    let runCash = 0;
    let combo = 0;
    let comboTimer = 0;
    let ended = false;
    let stallTimer = 0;

    // Spawn Zombies & Obstacles across the stage
    const zombies: ZombieEntity[] = [];
    const obstacles: ObstacleEntity[] = [];
    let eid = 1;

    const spacing = Math.max(125, Math.round(240 / stage.zombieDensity));
    for (let x = 580; x < goalX - 180; x += spacing + Math.random() * 140) {
      const r = Math.random();
      const kind: ZombieEntity['kind'] =
        stage.id >= 2 && r > 0.8 ? 'brute' : stage.id >= 1 && r > 0.52 ? 'runner' : 'normal';
      const hp = kind === 'brute' ? 4.5 : kind === 'runner' ? 1.5 : 1;
      zombies.push({
        id: eid++,
        x,
        kind,
        hp,
        maxHp: hp,
        alive: true,
        ragdollVx: 0,
        ragdollVy: 0,
        ragdollY: 0,
        ragdollRot: 0,
        speed: kind === 'runner' ? 58 + Math.random() * 26 : kind === 'brute' ? 20 : 28 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
      });

      // Sometimes cluster another zombie right next to it for juicy rampages
      if (Math.random() < 0.45 * stage.zombieDensity) {
        zombies.push({
          id: eid++,
          x: x + 46 + Math.random() * 34,
          kind: 'normal',
          hp: 1,
          maxHp: 1,
          alive: true,
          ragdollVx: 0,
          ragdollVy: 0,
          ragdollY: 0,
          ragdollRot: 0,
          speed: 25 + Math.random() * 20,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    for (let x = 760; x < goalX - 240; x += 420 + Math.random() * 260) {
      const r = Math.random();
      if (r < 0.3) {
        obstacles.push({ id: eid++, x, kind: 'fuel', hp: 1, alive: true });
      } else if (r < 0.52) {
        obstacles.push({ id: eid++, x, kind: 'cash', hp: 1, alive: true });
      } else if (r < 0.74) {
        obstacles.push({ id: eid++, x, kind: 'barrel', hp: 1, alive: true });
      } else {
        obstacles.push({ id: eid++, x, kind: 'crate', hp: 2, alive: true });
      }
    }

    // Ensure guaranteed early fuel cans so players can push far
    obstacles.push({ id: eid++, x: Math.round(goalX * 0.36), kind: 'fuel', hp: 1, alive: true });
    obstacles.push({ id: eid++, x: Math.round(goalX * 0.68), kind: 'fuel', hp: 1, alive: true });

    const projectiles: Projectile[] = [];
    const particles: Particle[] = [];
    const floats: FloatLabel[] = [];
    const shockwaves: Shockwave[] = [];
    const ambientMotes: AmbientMote[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.78,
      size: 1.2 + Math.random() * 2.4,
      speedX: -28 - Math.random() * 48,
      speedY: stage.id === 2 ? -14 - Math.random() * 18 : 6 + Math.random() * 14,
      alpha: 0.25 + Math.random() * 0.5,
      color: stage.id === 2 ? '#fb923c' : stage.id === 3 ? '#a7f3d0' : '#fed7aa',
    }));

    const spawnBurst = (
      x: number,
      y: number,
      colors: string[],
      count: number,
      speed = 240,
      size = 5,
    ) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = (0.3 + Math.random() * 0.9) * speed;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 90,
          size: size * (0.6 + Math.random() * 0.9),
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 0,
          maxLife: 0.4 + Math.random() * 0.45,
        });
      }
    };

    const explodeAt = (bx: number, by: number, radius = 165) => {
      sound.playExplosion();
      shake = Math.max(shake, 18);
      shockwaves.push({ x: bx, y: by, r: 12, maxR: radius * 1.15, life: 0.42 });
      spawnBurst(bx, by, ['#ffffff', '#fef08a', '#fb923c', '#ef4444', '#18181b', '#3f3f46'], 42, 420, 9);
      floats.push({ x: bx, y: by - 45, text: 'BOOM!', color: '#fb923c', life: 0.9 });

      zombies.forEach((z) => {
        if (!z.alive) return;
        const zy = terrainHeight(z.x, stage.id) - 24;
        if (Math.hypot(z.x - bx, zy - by) <= radius) {
          z.alive = false;
          z.ragdollVx = (z.x >= bx ? 1 : -1) * (240 + Math.random() * 190);
          z.ragdollVy = -340 - Math.random() * 160;
          z.ragdollY = zy;
          kills += 1;
          const gain = z.kind === 'brute' ? 95 : z.kind === 'runner' ? 50 : 35;
          runCash += gain;
          combo += 1;
          comboTimer = 2.4;
          floats.push({ x: z.x, y: zy - 30, text: `+$${gain}`, color: '#34d399', life: 0.85 });
        }
      });

      obstacles.forEach((o) => {
        if (!o.alive || o.kind === 'fuel' || o.kind === 'cash') return;
        if (Math.abs(o.x - bx) <= radius * 0.85) {
          o.alive = false;
          cratesBroken += 1;
          runCash += 40;
        }
      });
    };

    const endRun = (reason: RunSummary['reason']) => {
      if (ended) return;
      ended = true;
      const distMeters = Math.min(stage.distanceMeters, Math.max(0, Math.round((car.x - 160) / pixelsPerMeter)));
      const bonusCash = reason === 'cleared' ? stage.rewardBonus : Math.round(distMeters * 0.45);
      const totalCash = Math.round(runCash + bonusCash);

      if (reason === 'cleared') sound.playCash();
      else sound.playError();

      onFinishRun({
        stageId: stage.id,
        distanceMeters: distMeters,
        kills,
        earnedCash: totalCash,
        cleared: reason === 'cleared',
      });

      setSummary({
        stage,
        reason,
        distanceMeters: distMeters,
        kills,
        cratesBroken,
        bonusCash,
        totalCash,
      });
      setPhase('SUMMARY');
    };

    let lastTime = performance.now();
    let hudTimer = 0;
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.035, (now - lastTime) / 1000);
      lastTime = now;

      const inp = inputsRef.current;

      // Gravity & Slope Physics
      const groundY = terrainHeight(car.x, stage.id) - 24;
      const slope = terrainSlope(car.x, stage.id);

      const accelBase = 340 * enginePower * (car.fuel > 0 ? 1 : 0);
      const maxSpeed = 490 * enginePower * (inp.nitro && car.nitro > 0 ? 1.55 : 1);

      if (car.grounded) {
        if (inp.gas && car.fuel > 0) {
          car.vx += accelBase * dt;
          car.fuel = Math.max(0, car.fuel - 5.2 * dt);
        } else if (inp.brake && car.fuel > 0) {
          car.vx -= 280 * enginePower * dt;
          car.fuel = Math.max(0, car.fuel - 2.6 * dt);
        } else {
          car.vx *= Math.pow(0.45, dt);
        }

        // Slope gravity assist/drag
        car.vx += Math.sin(slope) * 195 * dt;
      } else {
        // Air tilt control
        if (inp.brake) car.angVel -= 4.2 * dt;
        if (inp.gas) car.angVel += 4.2 * dt;
      }

      // Nitro Boost
      const boosting = inp.nitro && car.nitro > 0;
      if (boosting) {
        car.vx += 460 * enginePower * dt;
        if (!car.grounded) car.vy -= 120 * dt;
        car.nitro = Math.max(0, car.nitro - 28 * dt);
        car.nitroSoundTimer -= dt;
        if (car.nitroSoundTimer <= 0) {
          sound.playNitro();
          car.nitroSoundTimer = 0.16;
        }
        // Nitro exhaust flame particles
        particles.push({
          x: car.x - Math.cos(car.angle) * 52,
          y: car.y - Math.sin(car.angle) * 52 + 8,
          vx: car.vx - 260 - Math.random() * 140,
          vy: (Math.random() - 0.5) * 60,
          size: 7 + Math.random() * 6,
          color: Math.random() > 0.35 ? '#fb923c' : '#38bdf8',
          life: 0,
          maxLife: 0.22,
        });
      } else {
        // Slow passive trickle regen so player always gets fun boosts
        car.nitro = Math.min(maxNitro, car.nitro + 3.2 * dt);
      }

      car.vx = Math.max(-140, Math.min(maxSpeed, car.vx));
      car.x = Math.max(90, car.x + car.vx * dt);

      car.vy += 880 * dt;
      car.y += car.vy * dt;

      const nextGroundY = terrainHeight(car.x, stage.id) - 24;
      if (car.y >= nextGroundY) {
        if (!car.grounded && car.vy > 280) {
          shake = Math.max(shake, Math.min(8, car.vy * 0.015));
          spawnBurst(car.x, nextGroundY + 20, ['#78716c', '#44403c'], 7, 130, 4);
        }
        car.y = nextGroundY;
        car.vy = car.vx * Math.tan(slope) * 0.35;
        car.grounded = true;
        car.angle += (slope - car.angle) * Math.min(1, 10 * suspMult * dt);
        car.angVel = 0;
      } else {
        car.grounded = false;
        car.angle += car.angVel * dt;
        car.angle = Math.max(-0.95, Math.min(0.95, car.angle));
        car.angVel *= Math.pow(0.25, dt);
      }

      car.wheelRot += (car.vx * dt) / 14;
      // Realistic tire dust & smoke kicks while driving/braking
      if (car.grounded && Math.abs(car.vx) > 95 && Math.random() < (inp.brake ? 0.85 : 0.48)) {
        particles.push({
          x: car.x - Math.cos(car.angle) * 32 + (Math.random() - 0.5) * 10,
          y: nextGroundY + 22,
          vx: -car.vx * 0.12 + (Math.random() - 0.5) * 40,
          vy: -28 - Math.random() * 48,
          size: inp.brake ? 8 + Math.random() * 7 : 5 + Math.random() * 6,
          color: stage.id === 1 ? '#a88f70' : stage.id === 2 ? '#52525b' : '#4b5563',
          life: 0,
          maxLife: 0.36 + Math.random() * 0.25,
        });
      }
      if (car.muzzleFlash > 0) car.muzzleFlash -= dt;
      if (comboTimer > 0) {
        comboTimer -= dt;
        if (comboTimer <= 0) combo = 0;
      }

      // Roof Weapon Auto-Fire (or Manual Fire)
      if (weaponSpec.id !== 'none') {
        car.fireCooldown -= dt * 1000;
        const hasTarget = zombies.some((z) => {
          if (!z.alive) return false;
          const dx = z.x - car.x;
          return dx > 30 && dx < weaponSpec.range;
        }) || obstacles.some((o) => o.alive && (o.kind === 'crate' || o.kind === 'barrel') && o.x > car.x + 30 && o.x < car.x + weaponSpec.range * 0.9);

        if ((hasTarget || inp.fire) && car.fireCooldown <= 0) {
          car.fireCooldown = weaponSpec.fireRateMs;
          car.muzzleFlash = 0.08;
          sound.playGunshot(weaponSpec.id);
          const gunX = car.x + 18;
          const gunY = car.y - 44;
          projectiles.push({
            x: gunX,
            y: gunY,
            vx: weaponSpec.id === 'rocket' ? 720 : 1040,
            vy: -14 + (Math.random() - 0.5) * 28,
            kind: weaponSpec.id === 'rocket' ? 'rocket' : 'bullet',
            damage: weaponSpec.damage,
            life: 0.95,
          });
          // Eject brass shell casing for SMG / Minigun
          if (weaponSpec.id !== 'rocket') {
            particles.push({
              x: car.x - 2,
              y: car.y - 44,
              vx: car.vx * 0.4 - 65 - Math.random() * 45,
              vy: -120 - Math.random() * 70,
              size: 2.6,
              color: '#facc15',
              life: 0,
              maxLife: 0.48,
            });
          }
        }
      }

      // Update Projectiles & Collisions
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        // Rocket exhaust smoke trail
        if (p.kind === 'rocket' && Math.random() < 0.9) {
          particles.push({
            x: p.x - 10,
            y: p.y + (Math.random() - 0.5) * 4,
            vx: -40,
            vy: (Math.random() - 0.5) * 22,
            size: 5 + Math.random() * 5,
            color: Math.random() > 0.35 ? '#d4d4d8' : '#fb923c',
            life: 0,
            maxLife: 0.32,
          });
        }
        let hit = false;

        for (const z of zombies) {
          if (!z.alive) continue;
          const zy = terrainHeight(z.x, stage.id) - 24;
          if (Math.abs(p.x - z.x) < 26 && Math.abs(p.y - zy) < 38) {
            hit = true;
            if (p.kind === 'rocket') {
              explodeAt(p.x, p.y, 175);
            } else {
              z.hp -= p.damage;
              spawnBurst(p.x, p.y, ['#84cc16', '#3f6212'], 5, 160, 3.5);
              if (z.hp <= 0) {
                z.alive = false;
                z.ragdollVx = 160 + Math.random() * 140;
                z.ragdollVy = -220 - Math.random() * 110;
                z.ragdollY = zy;
                kills += 1;
                const gain = z.kind === 'brute' ? 95 : z.kind === 'runner' ? 50 : 35;
                runCash += gain;
                combo += 1;
                comboTimer = 2.2;
                floats.push({ x: z.x, y: zy - 30, text: `+$${gain}`, color: '#34d399', life: 0.8 });
              }
            }
            break;
          }
        }

        if (!hit) {
          for (const o of obstacles) {
            if (!o.alive || o.kind === 'fuel' || o.kind === 'cash') continue;
            const oy = terrainHeight(o.x, stage.id) - 20;
            if (Math.abs(p.x - o.x) < 26 && Math.abs(p.y - oy) < 34) {
              hit = true;
              if (p.kind === 'rocket' || o.kind === 'barrel') {
                o.alive = false;
                explodeAt(o.x, oy, 185);
              } else {
                o.hp -= p.damage;
                spawnBurst(p.x, p.y, ['#a16207', '#713f12'], 6, 170, 4);
                if (o.hp <= 0) {
                  o.alive = false;
                  cratesBroken += 1;
                  runCash += 40;
                }
              }
              break;
            }
          }
        }

        if (hit || p.life <= 0) {
          projectiles.splice(i, 1);
        }
      }

      // Update Zombies & Car Collisions
      for (const z of zombies) {
        if (z.alive) {
          // Walk toward car when near
          if (Math.abs(z.x - car.x) < 620) {
            z.x -= z.speed * dt;
            z.phase += dt * 7;
          }
          const zy = terrainHeight(z.x, stage.id) - 20;
          if (Math.abs(z.x - car.x) < 46 && Math.abs(zy - car.y) < 38) {
            const dmgFactor = z.kind === 'brute' ? 22 : z.kind === 'runner' ? 10 : 7;
            const armorMitigate = armorSpec.id === 'heavy' ? 0.35 : armorSpec.id === 'plates' ? 0.65 : 1;
            const slowdown = (z.kind === 'brute' ? 0.38 : 0.14) / ramSpec.crushPower;

            car.vx *= Math.max(0.32, 1 - slowdown);
            car.hp = Math.max(0, car.hp - dmgFactor * armorMitigate / ramSpec.crushPower);
            shake = Math.max(shake, z.kind === 'brute' ? 10 : 5);
            sound.playZombieHit();

            z.alive = false;
            z.ragdollVx = Math.max(190, car.vx * 1.15 + 120);
            z.ragdollVy = -260 - Math.random() * 140;
            z.ragdollY = zy;
            kills += 1;
            const gain = z.kind === 'brute' ? 100 : z.kind === 'runner' ? 55 : 40;
            runCash += gain;
            combo += 1;
            comboTimer = 2.4;
            spawnBurst(z.x, zy, ['#84cc16', '#4d7c0f', '#1a2e05'], 9, 210, 4.5);
            floats.push({ x: z.x, y: zy - 36, text: `+$${gain}`, color: '#34d399', life: 0.85 });
          }
        } else {
          // Ragdoll physics fly-away
          z.x += z.ragdollVx * dt;
          z.ragdollVy += 720 * dt;
          z.ragdollY += z.ragdollVy * dt;
          z.ragdollRot += 8.5 * dt;
        }
      }

      // Obstacles & Pickups collision
      for (const o of obstacles) {
        if (!o.alive) continue;
        const oy = terrainHeight(o.x, stage.id) - 20;
        if (Math.abs(o.x - car.x) < 48 && Math.abs(oy - car.y) < 42) {
          o.alive = false;
          if (o.kind === 'fuel') {
            car.fuel = Math.min(maxFuel, car.fuel + 36);
            sound.playPickup();
            floats.push({ x: o.x, y: oy - 34, text: '+Benzin!', color: '#fbbf24', life: 1.0 });
          } else if (o.kind === 'cash') {
            const bonus = 85 + stage.id * 45;
            runCash += bonus;
            sound.playPickup();
            floats.push({ x: o.x, y: oy - 34, text: `+$${bonus}`, color: '#34d399', life: 1.0 });
          } else if (o.kind === 'barrel') {
            explodeAt(o.x, oy, 185);
            car.hp = Math.max(0, car.hp - 12 * (armorSpec.id === 'heavy' ? 0.35 : 0.8));
          } else {
            cratesBroken += 1;
            runCash += 45;
            car.vx *= Math.max(0.5, 1 - 0.16 / ramSpec.crushPower);
            car.hp = Math.max(0, car.hp - 6 / ramSpec.crushPower);
            spawnBurst(o.x, oy, ['#b45309', '#78350f', '#d97706'], 12, 230, 5);
            sound.playZombieHit();
          }
        }
      }

      // Update Particles & Float labels
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 420 * dt;
        pt.life += dt;
        if (pt.life >= pt.maxLife) particles.splice(i, 1);
      }
      for (let i = floats.length - 1; i >= 0; i--) {
        floats[i].y -= 44 * dt;
        floats[i].life -= dt;
        if (floats[i].life <= 0) floats.splice(i, 1);
      }
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.life -= dt;
        sw.r += (sw.maxR - sw.r) * Math.min(1, 14 * dt);
        if (sw.life <= 0) shockwaves.splice(i, 1);
      }
      for (const m of ambientMotes) {
        m.x += (m.speedX - car.vx * 0.14) * dt;
        m.y += m.speedY * dt;
        if (m.x < -10) m.x = canvas.width + 10;
        if (m.x > canvas.width + 10) m.x = -10;
        if (m.y < -10) m.y = canvas.height * 0.72;
        if (m.y > canvas.height * 0.78) m.y = -10;
      }

      if (shake > 0) shake = Math.max(0, shake - 32 * dt);

      // Check End Conditions
      if (car.x >= goalX) {
        endRun('cleared');
        return;
      }
      if (car.hp <= 0) {
        explodeAt(car.x, car.y, 110);
        endRun('hull');
        return;
      }
      if (car.fuel <= 0 && Math.abs(car.vx) < 22) {
        stallTimer += dt;
        if (stallTimer >= 1.2) {
          endRun('fuel');
          return;
        }
      } else {
        stallTimer = 0;
      }

      // Smooth Camera Follow
      const viewW = canvas.width;
      const viewH = canvas.height;
      const targetCam = car.x - viewW * 0.28;
      cameraX += (targetCam - cameraX) * Math.min(1, 9 * dt);
      const baseScreenY = viewH * 0.68;

      // ---- RENDER SCENE ----
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      // Photorealistic Seamless Parallax Stage Backdrop
      const bgImg = bgImageRef.current;
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        const scaleH = (viewH * 0.86) / bgImg.naturalHeight;
        const tileW = bgImg.naturalWidth * scaleH;
        const offset = -((cameraX * 0.18) % tileW);
        const startIdx = Math.floor((cameraX * 0.18) / tileW);
        for (let i = -1; i <= Math.ceil(viewW / tileW) + 1; i++) {
          const drawX = offset + i * tileW;
          const tileIndex = Math.abs(startIdx + i);
          ctx.save();
          if (tileIndex % 2 === 1) {
            ctx.translate(drawX + tileW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(bgImg, 0, 0, tileW + 2, viewH * 0.86);
          } else {
            ctx.drawImage(bgImg, drawX, 0, tileW + 2, viewH * 0.86);
          }
          ctx.restore();
        }
        // Subtle atmospheric horizon fog to blend backdrop seamlessly into rolling road
        const mistGrad = ctx.createLinearGradient(0, viewH * 0.42, 0, viewH * 0.86);
        mistGrad.addColorStop(0, 'rgba(0,0,0,0)');
        mistGrad.addColorStop(
          0.7,
          stage.id === 1
            ? 'rgba(120, 62, 34, 0.36)'
            : stage.id === 2
              ? 'rgba(30, 32, 38, 0.45)'
              : 'rgba(18, 40, 34, 0.48)',
        );
        mistGrad.addColorStop(1, stage.groundColor);
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, viewH * 0.42, viewW, viewH * 0.46);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, viewH);
        sky.addColorStop(0, stage.skyTop);
        sky.addColorStop(1, stage.skyBottom);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, viewW, viewH);
      }

      // Drifting ambient dust / embers / harbor mist motes
      for (const m of ambientMotes) {
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Midground parallax roadside utility poles / streetlamps
      const poleStep = 340;
      const poleOffset = -(cameraX * 0.65) % poleStep;
      ctx.strokeStyle = 'rgba(20, 22, 26, 0.72)';
      ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
      for (let px = poleOffset - poleStep; px < viewW + poleStep; px += poleStep) {
        const basePy = baseScreenY + terrainHeight(cameraX * 0.65 + px, stage.id) + 12;
        ctx.fillRect(px, basePy - 165, 6, 165);
        ctx.fillRect(px - 16, basePy - 150, 38, 4);
        // Drooping overhead power line to next pole
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px + 2, basePy - 148);
        ctx.quadraticCurveTo(px + poleStep * 0.5, basePy - 116, px + poleStep + 2, basePy - 148);
        ctx.stroke();
        if (stage.id >= 2) {
          // Faint broken amber streetlamp halo
          const glow = ctx.createRadialGradient(px + 20, basePy - 148, 2, px + 20, basePy - 148, 28);
          glow.addColorStop(0, stage.id === 3 ? 'rgba(52,211,153,0.45)' : 'rgba(251,191,36,0.38)');
          glow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px + 20, basePy - 148, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
        }
      }

      // Rolling Stratified Earth Terrain
      const earthGrad = ctx.createLinearGradient(0, baseScreenY - 40, 0, viewH);
      earthGrad.addColorStop(0, stage.groundTop);
      earthGrad.addColorStop(0.24, stage.id === 1 ? '#3a2d22' : stage.id === 2 ? '#23262d' : '#1f2926');
      earthGrad.addColorStop(1, '#090a0d');
      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.moveTo(0, viewH);
      for (let sx = 0; sx <= viewW + 20; sx += 16) {
        const wx = cameraX + sx;
        const gy = baseScreenY + terrainHeight(wx, stage.id);
        ctx.lineTo(sx, gy);
      }
      ctx.lineTo(viewW, viewH);
      ctx.closePath();
      ctx.fill();

      // Gravel shoulder + realistic layered asphalt road deck
      ctx.strokeStyle = stage.id === 1 ? '#574334' : '#2e333c';
      ctx.lineWidth = 22;
      ctx.beginPath();
      for (let sx = 0; sx <= viewW + 20; sx += 16) {
        const gy = baseScreenY + terrainHeight(cameraX + sx, stage.id) + 12;
        if (sx === 0) ctx.moveTo(sx, gy);
        else ctx.lineTo(sx, gy);
      }
      ctx.stroke();

      ctx.strokeStyle = '#1b1f26';
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let sx = 0; sx <= viewW + 20; sx += 16) {
        const gy = baseScreenY + terrainHeight(cameraX + sx, stage.id) + 4;
        if (sx === 0) ctx.moveTo(sx, gy);
        else ctx.lineTo(sx, gy);
      }
      ctx.stroke();

      // Faded dashed highway yellow centerlines
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 191, 66, 0.42)';
      ctx.lineWidth = 3;
      ctx.setLineDash([28, 32]);
      ctx.lineDashOffset = cameraX % 60;
      ctx.beginPath();
      for (let sx = 0; sx <= viewW + 20; sx += 16) {
        const gy = baseScreenY + terrainHeight(cameraX + sx, stage.id) + 5;
        if (sx === 0) ctx.moveTo(sx, gy);
        else ctx.lineTo(sx, gy);
      }
      ctx.stroke();
      ctx.restore();

      // Finish Rescue Ship / Evacuation Zone
      const finSX = goalX - cameraX;
      if (finSX < viewW + 260 && finSX > -280) {
        const finY = baseScreenY + terrainHeight(goalX, stage.id);
        // Glowing harbor evacuation beacon
        const beacon = ctx.createRadialGradient(finSX + 16, finY - 125, 4, finSX + 16, finY - 125, 95);
        beacon.addColorStop(0, 'rgba(52, 211, 153, 0.65)');
        beacon.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = beacon;
        ctx.beginPath();
        ctx.arc(finSX + 16, finY - 125, 95, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#064e3b';
        ctx.fillRect(finSX, finY - 135, 14, 135);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(finSX + 14, finY - 132, 108, 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('EVAKUATSIYA', finSX + 21, finY - 110);
        // Detailed armored rescue ship hull
        const hullGrad = ctx.createLinearGradient(0, finY - 68, 0, finY);
        hullGrad.addColorStop(0, '#475569');
        hullGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = hullGrad;
        ctx.beginPath();
        ctx.moveTo(finSX + 42, finY);
        ctx.lineTo(finSX + 215, finY);
        ctx.lineTo(finSX + 245, finY - 62);
        ctx.lineTo(finSX + 62, finY - 62);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(finSX + 95, finY - 96, 62, 34);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(finSX + 106, finY - 84, 14, 9);
        ctx.fillRect(finSX + 128, finY - 84, 14, 9);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(finSX + 74, finY - 46, 140, 6);
      }

      // Draw Obstacles & Pickups with Ground Contact Shadows
      for (const o of obstacles) {
        if (!o.alive) continue;
        const sx = o.x - cameraX;
        if (sx < -60 || sx > viewW + 60) continue;
        const sy = baseScreenY + terrainHeight(o.x, stage.id);

        ctx.fillStyle = 'rgba(0,0,0,0.48)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        if (o.kind === 'crate') {
          const cg = ctx.createLinearGradient(sx - 18, sy - 36, sx + 18, sy);
          cg.addColorStop(0, '#b45309');
          cg.addColorStop(1, '#451a03');
          ctx.fillStyle = cg;
          ctx.fillRect(sx - 18, sy - 36, 36, 36);
          ctx.strokeStyle = '#271002';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(sx - 18, sy - 36, 36, 36);
          ctx.beginPath();
          ctx.moveTo(sx - 18, sy - 36);
          ctx.lineTo(sx + 18, sy);
          ctx.moveTo(sx + 18, sy - 36);
          ctx.lineTo(sx - 18, sy);
          ctx.stroke();
        } else if (o.kind === 'barrel') {
          const bg = ctx.createLinearGradient(sx - 14, 0, sx + 14, 0);
          bg.addColorStop(0, '#7f1d1d');
          bg.addColorStop(0.45, '#ef4444');
          bg.addColorStop(1, '#450a0a');
          ctx.fillStyle = bg;
          ctx.fillRect(sx - 14, sy - 38, 28, 38);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx - 14, sy - 24, 28, 9);
          ctx.fillStyle = '#18181b';
          ctx.fillRect(sx - 14, sy - 38, 28, 4);
        } else if (o.kind === 'fuel') {
          const fg = ctx.createLinearGradient(sx - 13, sy - 34, sx + 13, sy);
          fg.addColorStop(0, '#22c55e');
          fg.addColorStop(1, '#14532d');
          ctx.fillStyle = fg;
          ctx.fillRect(sx - 13, sy - 34, 26, 30);
          ctx.strokeStyle = '#bbf7d0';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - 13, sy - 34, 26, 30);
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('F', sx - 4, sy - 14);
        } else if (o.kind === 'cash') {
          const cashG = ctx.createLinearGradient(sx - 15, sy - 28, sx + 15, sy - 6);
          cashG.addColorStop(0, '#fde047');
          cashG.addColorStop(1, '#b45309');
          ctx.fillStyle = cashG;
          ctx.fillRect(sx - 15, sy - 28, 30, 22);
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx - 15, sy - 28, 30, 22);
          ctx.fillStyle = '#111827';
          ctx.font = 'bold 14px monospace';
          ctx.fillText('$', sx - 4, sy - 12);
        }
      }

      // Draw Detailed Articulated Zombies with Ground Shadows
      for (const z of zombies) {
        const sx = z.x - cameraX;
        if (sx < -80 || sx > viewW + 80) continue;
        const groundSy = baseScreenY + terrainHeight(z.x, stage.id);
        const sy = z.alive ? groundSy : baseScreenY + z.ragdollY;

        if (z.alive) {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath();
          ctx.ellipse(sx, groundSy + 2, z.kind === 'brute' ? 22 : 14, 5, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(sx, sy);
        if (!z.alive) ctx.rotate(z.ragdollRot);
        const scale = z.kind === 'brute' ? 1.42 : z.kind === 'runner' ? 0.96 : 1.04;
        ctx.scale(scale, scale);

        const bodyColor = z.kind === 'brute' ? '#2c3a14' : z.kind === 'runner' ? '#374151' : '#364530';
        const coatHighlight = z.kind === 'brute' ? '#4d6124' : z.kind === 'runner' ? '#64748b' : '#556b4d';
        const skinColor = z.kind === 'brute' ? '#5c7c29' : '#789c46';

        // Articulated legs
        const swing = z.alive ? Math.sin(z.phase) * 7 : 0;
        ctx.fillStyle = '#111827';
        ctx.fillRect(-7 + swing * 0.6, -22, 6, 22);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(2 - swing * 0.6, -22, 6, 22);
        // Ragged shaded torso / jacket
        const tg = ctx.createLinearGradient(-12, -48, 12, -20);
        tg.addColorStop(0, coatHighlight);
        tg.addColorStop(1, bodyColor);
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.roundRect(-12, -48, 23, 29, 4);
        ctx.fill();
        // Outstretched rotting arms
        ctx.fillStyle = skinColor;
        ctx.fillRect(-26, -42 + Math.cos(z.phase) * 2, 17, 5);
        // Hunched head with subtle jaw shadow
        ctx.fillStyle = skinColor;
        ctx.beginPath();
        ctx.arc(-2, -57, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.arc(2, -54, 8, 0, Math.PI * 2);
        ctx.fill();
        // Glowing infected eye rim
        ctx.fillStyle = z.kind === 'brute' ? '#ef4444' : '#fef08a';
        ctx.fillRect(-9, -60, 4, 3);

        // Mini HP bar on damaged Brute mutants
        if (z.alive && z.kind === 'brute' && z.hp < z.maxHp) {
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(-14, -76, 28, 4);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-14, -76, 28 * Math.max(0, z.hp / z.maxHp), 4);
        }

        ctx.restore();
      }

      // Draw Player's Realistic Armored Metallic Car
      const carSX = car.x - cameraX;
      const carSY = baseScreenY + car.y;
      const shadowY = baseScreenY + terrainHeight(car.x, stage.id) + 3;
      const carHeightAbove = Math.max(0, shadowY - (carSY + 24));
      const shadowScale = Math.max(0.45, 1 - carHeightAbove / 220);

      // Ground contact shadow directly beneath car
      ctx.save();
      ctx.fillStyle = `rgba(0,0,0,${0.62 * shadowScale})`;
      ctx.beginPath();
      ctx.ellipse(carSX, shadowY, 58 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(carSX, carSY);
      ctx.rotate(car.angle);

      // Volumetric Dual-Tone Headlight Beam Cone
      const beamGrad = ctx.createLinearGradient(48, -4, 280, -4);
      beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.44)');
      beamGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.14)');
      beamGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(48, -9);
      ctx.lineTo(280, -56);
      ctx.lineTo(280, 42);
      ctx.lineTo(48, 8);
      ctx.closePath();
      ctx.fill();

      // Nitro Flame Jet
      if (boosting) {
        const nf = ctx.createLinearGradient(-48, 9, -116, 9);
        nf.addColorStop(0, '#ffffff');
        nf.addColorStop(0.28, '#38bdf8');
        nf.addColorStop(0.65, '#fb923c');
        nf.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = nf;
        ctx.beginPath();
        ctx.moveTo(-48, 1);
        ctx.lineTo(-108 - Math.random() * 28, 9);
        ctx.lineTo(-48, 17);
        ctx.closePath();
        ctx.fill();
      }

      // Metallic Multi-Stop Car Body
      const bodyGrad = ctx.createLinearGradient(0, -18, 0, 16);
      bodyGrad.addColorStop(0, paintColor.light);
      bodyGrad.addColorStop(0.35, paintColor.hex);
      bodyGrad.addColorStop(0.55, paintColor.light);
      bodyGrad.addColorStop(0.75, paintColor.dark);
      bodyGrad.addColorStop(1, '#0c0f14');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(-50, -15, 100, 30, 7);
      ctx.fill();
      ctx.strokeStyle = '#070a0e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Crisp metallic shoulder highlight stripe
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(-44, -10, 88, 3);

      // Cabin roof
      const roofGrad = ctx.createLinearGradient(0, -36, 0, -14);
      roofGrad.addColorStop(0, paintColor.light);
      roofGrad.addColorStop(1, paintColor.dark);
      ctx.fillStyle = roofGrad;
      ctx.beginPath();
      ctx.moveTo(-28, -14);
      ctx.lineTo(-13, -35);
      ctx.lineTo(24, -35);
      ctx.lineTo(38, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0b0e13';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Tinted cabin glass + sky reflection streak
      ctx.fillStyle = '#090f1a';
      ctx.beginPath();
      ctx.moveTo(-20, -15);
      ctx.lineTo(-9, -31);
      ctx.lineTo(19, -31);
      ctx.lineTo(31, -15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(226,232,240,0.22)';
      ctx.beginPath();
      ctx.moveTo(-2, -31);
      ctx.lineTo(8, -31);
      ctx.lineTo(-2, -15);
      ctx.lineTo(-12, -15);
      ctx.closePath();
      ctx.fill();

      // Headlight & glowing taillight lenses
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(46, -10, 5, 11);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-51, -10, 4, 11);

      // Side Armor Plating with brushed steel sheen & rivets
      if (carWeapons.armor !== 'none') {
        const ag = ctx.createLinearGradient(0, -6, 0, 16);
        ag.addColorStop(0, '#64748b');
        ag.addColorStop(1, '#1e293b');
        ctx.fillStyle = ag;
        ctx.fillRect(-30, -5, 62, carWeapons.armor === 'heavy' ? 20 : 14);
        ctx.fillStyle = '#cbd5e1';
        for (let rx = -24; rx <= 26; rx += 12) {
          ctx.beginPath();
          ctx.arc(rx, -1, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Front Ram / Armored Plow
      if (carWeapons.ram === 'spikes') {
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(50, -10 + i * 9);
          ctx.lineTo(70, -6 + i * 9);
          ctx.lineTo(50, -2 + i * 9);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else if (carWeapons.ram === 'plow') {
        const pg = ctx.createLinearGradient(46, -24, 76, 16);
        pg.addColorStop(0, '#64748b');
        pg.addColorStop(1, '#1f2937');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(46, -26);
        ctx.lineTo(78, 16);
        ctx.lineTo(46, 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(53, -8);
        ctx.lineTo(68, 14);
        ctx.stroke();
      }

      // Detailed Roof Turret Gun + Muzzle Flash
      if (weaponSpec.id !== 'none') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-10, -39, 24, 5);
        ctx.fillStyle = weaponSpec.id === 'rocket' ? '#3f4a3c' : '#334155';
        ctx.fillRect(-6, -49, weaponSpec.id === 'rocket' ? 30 : 24, 12);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(16, -45, weaponSpec.id === 'minigun' ? 28 : 20, 5);
        if (weaponSpec.id === 'minigun') {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(16, -40, 26, 2.5);
        }
        if (car.muzzleFlash > 0) {
          const fx = weaponSpec.id === 'minigun' ? 46 : 38;
          const mg = ctx.createRadialGradient(fx, -42, 2, fx, -42, 20);
          mg.addColorStop(0, '#ffffff');
          mg.addColorStop(0.35, '#fde047');
          mg.addColorStop(1, 'rgba(251,146,60,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(fx, -42, 20, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Spinning Realistic Wheels with Brake Calipers & Spokes
      [-29, 31].forEach((wx) => {
        // Dark wheel well arch
        ctx.fillStyle = '#050709';
        ctx.beginPath();
        ctx.arc(wx, 14, 16.5, Math.PI, 0);
        ctx.fill();

        ctx.save();
        ctx.translate(wx, 15);
        ctx.rotate(car.wheelRot);
        ctx.fillStyle = '#0f1216';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#272f3a';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        // Rotor & alloy rim
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        for (let s = 0; s < 5; s++) {
          ctx.save();
          ctx.rotate((s * Math.PI * 2) / 5);
          ctx.fillRect(-1.4, -7.5, 2.8, 15);
          ctx.restore();
        }
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();

      // Shockwave Explosion Rings
      for (const sw of shockwaves) {
        const a = Math.max(0, sw.life / 0.42);
        ctx.strokeStyle = `rgba(253, 224, 71, ${a * 0.72})`;
        ctx.lineWidth = 6 * a;
        ctx.beginPath();
        ctx.arc(sw.x - cameraX, baseScreenY + sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glowing Bullet Tracers & Rockets
      for (const p of projectiles) {
        const sx = p.x - cameraX;
        const sy = baseScreenY + p.y;
        if (p.kind === 'rocket') {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(sx - 10, sy - 3.5, 18, 7);
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(sx - 11, sy, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx - 20, sy);
          ctx.lineTo(sx + 6, sy);
          ctx.stroke();
        }
      }

      // Draw Particles
      for (const pt of particles) {
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x - cameraX, baseScreenY + pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Dynamic Nitro Wind Speed Lines
      if (boosting || car.vx > 520) {
        ctx.strokeStyle = boosting ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          const ly = ((i * 89 + now * 0.25) % (viewH * 0.72));
          const lx = viewW - ((now * 1.4 + i * 210) % (viewW + 180));
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 95, ly);
          ctx.stroke();
        }
      }

      // Floating Text
      ctx.font = 'bold 16px sans-serif';
      for (const fl of floats) {
        ctx.globalAlpha = Math.max(0, fl.life);
        ctx.fillStyle = '#090b0f';
        ctx.fillText(fl.text, fl.x - cameraX - 15, baseScreenY + fl.y + 1.5);
        ctx.fillStyle = fl.color;
        ctx.fillText(fl.text, fl.x - cameraX - 16, baseScreenY + fl.y);
      }
      ctx.globalAlpha = 1;

      // Subtle cinematic lens vignette for photorealistic depth
      const vig = ctx.createRadialGradient(
        viewW * 0.5,
        viewH * 0.48,
        viewW * 0.28,
        viewW * 0.5,
        viewH * 0.5,
        viewW * 0.72,
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.restore();

      // Update React HUD ~10x/sec for snappy performance
      hudTimer += dt;
      if (hudTimer >= 0.1) {
        hudTimer = 0;
        setHud({
          distance: Math.min(stage.distanceMeters, Math.max(0, Math.round((car.x - 160) / pixelsPerMeter))),
          goal: stage.distanceMeters,
          fuelPct: Math.round((car.fuel / maxFuel) * 100),
          hpPct: Math.round((car.hp / maxHp) * 100),
          nitroPct: Math.round((car.nitro / maxNitro) * 100),
          speedKmh: Math.round(Math.max(0, car.vx * 0.24)),
          kills,
          runCash,
          combo,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, stage, apocUpgrades, armorSpec, ramSpec, weaponSpec, paintColor, carWeapons]);

  if (phase === 'RACING') {
    const progressPct = Math.min(100, Math.round((hud.distance / hud.goal) * 100));
    return (
      <div className="max-w-[1440px] mx-auto px-2 sm:px-6 py-2 sm:py-4 flex flex-col gap-3">
        {/* Compact Top Race HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-3 bg-[#14181f] border border-white/10 rounded-xl p-3 text-xs">
          <div>
            <div className="flex justify-between text-[#9ca3af] mb-1">
              <span className="inline-flex items-center gap-1"><Fuel className="w-3.5 h-3.5 text-amber-400" /> Benzin</span>
              <span className="font-mono tabular-nums text-white">{hud.fuelPct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 origin-left" style={{ transform: `scaleX(${Math.max(0.01, hud.fuelPct / 100)})` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[#9ca3af] mb-1">
              <span className="inline-flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-sky-400" /> Zirh</span>
              <span className="font-mono tabular-nums text-white">{hud.hpPct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full origin-left ${hud.hpPct > 35 ? 'bg-sky-500' : 'bg-red-500'}`} style={{ transform: `scaleX(${Math.max(0.01, hud.hpPct / 100)})` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[#9ca3af] mb-1">
              <span className="inline-flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-400" /> Nitro</span>
              <span className="font-mono tabular-nums text-white">{hud.nitroPct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 origin-left" style={{ transform: `scaleX(${Math.max(0.01, hud.nitroPct / 100)})` }} />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-center gap-3">
            <div className="text-center">
              <div className="text-[10px] text-[#9ca3af]">Zombilar</div>
              <div className="font-mono tabular-nums text-base font-bold text-lime-400">{hud.kills}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-[#9ca3af]">Ishlangan</div>
              <div className="font-mono tabular-nums text-base font-bold text-emerald-400">+{formatMoney(hud.runCash)}</div>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
            <div className="flex-1">
              <div className="flex justify-between text-[10px] text-[#9ca3af] mb-1 font-mono tabular-nums">
                <span>{hud.distance}m</span>
                <span>{hud.goal}m</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 origin-left" style={{ transform: `scaleX(${Math.max(0.01, progressPct / 100)})` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPhase('SELECT')}
              className="px-2.5 py-1.5 rounded bg-[#232934] text-[#cbd5e1] hover:text-white text-[11px] whitespace-nowrap"
            >
              Chiqish
            </button>
          </div>
        </div>

        {/* Game Canvas + On-Screen Mobile Controls */}
        <div className="relative rounded-xl overflow-hidden border border-white/15 bg-[#0b0d11]">
          <canvas
            ref={canvasRef}
            width={1180}
            height={480}
            className="w-full h-auto block max-h-[68dvh] object-contain mx-auto"
          />

          {/* Speed & Combo overlay */}
          <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-black/60 font-mono tabular-nums text-xs sm:text-sm text-white">
              {hud.speedKmh} km/s
            </span>
            {hud.combo >= 3 && (
              <span className="px-2.5 py-1 rounded bg-amber-500 text-[#111418] font-display font-bold text-sm">
                {hud.combo}x KOMBO!
              </span>
            )}
          </div>

          {/* Touch Controls Overlay (Bottom corners) */}
          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 select-none touch-none">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => (inputsRef.current.brake = true)}
                onPointerUp={() => (inputsRef.current.brake = false)}
                onPointerLeave={() => (inputsRef.current.brake = false)}
                onPointerCancel={() => (inputsRef.current.brake = false)}
                className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl bg-black/65 active:bg-red-600/80 border border-white/25 text-white font-display font-bold text-base sm:text-lg"
              >
                Tormoz
              </button>
              {weaponSpec.id !== 'none' && (
                <button
                  type="button"
                  onPointerDown={() => (inputsRef.current.fire = true)}
                  onPointerUp={() => (inputsRef.current.fire = false)}
                  onPointerLeave={() => (inputsRef.current.fire = false)}
                  onPointerCancel={() => (inputsRef.current.fire = false)}
                  className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl bg-black/65 active:bg-amber-500 border border-amber-400/60 text-amber-300 font-display font-bold text-base flex flex-col items-center justify-center"
                >
                  <Crosshair className="w-4 h-4" />
                  <span className="text-[11px]">Otish</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => (inputsRef.current.nitro = true)}
                onPointerUp={() => (inputsRef.current.nitro = false)}
                onPointerLeave={() => (inputsRef.current.nitro = false)}
                onPointerCancel={() => (inputsRef.current.nitro = false)}
                className="w-16 h-14 sm:w-20 sm:h-16 rounded-xl bg-orange-600/80 active:bg-orange-500 border border-orange-300/70 text-white font-display font-bold text-base sm:text-lg"
              >
                NITRO
              </button>
              <button
                type="button"
                onPointerDown={() => (inputsRef.current.gas = true)}
                onPointerUp={() => (inputsRef.current.gas = false)}
                onPointerLeave={() => (inputsRef.current.gas = false)}
                onPointerCancel={() => (inputsRef.current.gas = false)}
                className="w-20 h-16 sm:w-24 sm:h-20 rounded-xl bg-emerald-600/85 active:bg-emerald-500 border border-emerald-300/75 text-white font-display font-bold text-lg sm:text-xl"
              >
                GAZ
              </button>
            </div>
          </div>
        </div>
        <div className="text-center text-[11px] text-[#9ca3af] hidden sm:block">
          Boshqaruv: ←/→ (A/D) — Tormoz va Gaz · Space / Shift — NITRO · F — Otish
        </div>
      </div>
    );
  }

  if (phase === 'SUMMARY' && summary) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="bg-[#14181f] border border-white/15 rounded-xl p-8 text-center animate-soft-in">
          <div
            className={`w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center border ${
              summary.reason === 'cleared'
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-400'
                : 'bg-amber-500/15 border-amber-400/50 text-amber-400'
            }`}
          >
            {summary.reason === 'cleared' ? <Trophy className="w-7 h-7" /> : <Skull className="w-7 h-7" />}
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-1">
            {summary.reason === 'cleared'
              ? 'EVAKUATSIYA! YUTDINGIZ!'
              : summary.reason === 'fuel'
                ? 'Yoqilg‘i tugadi'
                : 'Mashina ishdan chiqdi'}
          </h2>
          <p className="text-sm text-[#9ca3af] mb-6">{summary.stage.name}</p>

          <div className="space-y-2.5 text-sm border-y border-white/10 py-4 mb-6 text-left">
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Bosilgan masofa</span>
              <span className="font-mono tabular-nums text-white">
                {summary.distanceMeters} / {summary.stage.distanceMeters} m
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Yo‘q qilingan zombilar</span>
              <span className="font-mono tabular-nums text-lime-400">{summary.kills} ta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Buzilgan to‘siqlar</span>
              <span className="font-mono tabular-nums text-white">{summary.cratesBroken} ta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9ca3af]">Bosqich bonusi</span>
              <span className="font-mono tabular-nums text-amber-400">+{formatMoney(summary.bonusCash)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/10 text-base">
              <span className="font-semibold text-white">Jami mukofot</span>
              <span className="font-mono tabular-nums font-bold text-emerald-400">
                +{formatMoney(summary.totalCash)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setPhase('SELECT');
              }}
              className="py-3 px-4 rounded-lg bg-[#1d232d] hover:bg-[#272f3c] text-white text-sm font-medium transition-colors"
            >
              Kuchaytirish
            </button>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setPhase('RACING');
              }}
              className="py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] text-sm font-semibold transition-colors"
            >
              Qayta yurish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10 mb-6">
        <div>
          <div className="text-xs font-medium text-amber-400 mb-1">
            Zombi Apokalipsis · Qochish poygasi
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-none">
            Zombi Qochish: Yo‘l Janggi
          </h1>
          <p className="text-sm text-[#9ca3af] mt-2 max-w-2xl">
            Garajdagi mashinangizga qurol, taran va zirh o‘rnating — so‘ng zombi to‘dalarini yorib o‘tib qutqaruv kemasiga yetib boring!
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0 text-sm">
          <div>
            <div className="text-[11px] text-[#9ca3af]">Jami yo‘q qilingan</div>
            <div className="font-mono tabular-nums text-xl font-bold text-lime-400">
              {zombiesKilledTotal} zombi
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#9ca3af]">Rekord masofa</div>
            <div className="font-mono tabular-nums text-xl font-bold text-white">
              {bestDistance} m
            </div>
          </div>
        </div>
      </div>

      {/* Stage Selector with Photorealistic Preview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {ZOMBIE_STAGES.map((st) => {
          const active = selectedStageId === st.id;
          const cleared = stagesCleared.includes(st.id);
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedStageId(st.id);
              }}
              className={`group relative overflow-hidden rounded-xl border text-left transition-all min-h-[168px] flex flex-col justify-end ${
                active
                  ? 'border-amber-500 ring-1 ring-amber-500/40'
                  : 'border-white/10 hover:border-white/30'
              }`}
            >
              <img
                src={stageBgSrc(st.id)}
                alt={st.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f]/95 via-[#090b0f]/60 to-[#090b0f]/20" />
              <div className="relative z-10 p-5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h2 className="font-display text-2xl font-bold text-white drop-shadow">{st.name}</h2>
                  {cleared && (
                    <span className="text-xs font-medium text-emerald-400">Yutilgan ✓</span>
                  )}
                </div>
                <p className="text-xs text-[#cbd5e1] mb-3">{st.subtitle}</p>
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#e2e8f0]">Masofa: {st.distanceMeters}m</span>
                  <span className="text-amber-400">Bonus: +{formatMoney(st.rewardBonus)}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Car Arsenal Summary + Big Start Button */}
      <div className="p-5 rounded-xl bg-[#14181f] border border-white/10 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="text-xs text-[#9ca3af]">
            Mashina: <strong className="text-white">{activeCar ? activeCar.name : 'Standart Apokalipsis Pikap'}</strong>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#cbd5e1]">
            <span>Taran: <strong className="text-amber-400">{ramSpec.name}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Qurol: <strong className="text-amber-400">{weaponSpec.name}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Zirh: <strong className="text-amber-400">{armorSpec.name}</strong></span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeCar && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onGoToGarageWeapons();
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-[#1d232d] hover:bg-[#262f3c] border border-white/15 text-sm font-medium text-white transition-colors whitespace-nowrap"
            >
              <Wrench className="w-4 h-4 text-amber-400" />
              Qurol o‘rnatish
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sound.playHorn();
              setPhase('RACING');
            }}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#111418] font-display text-2xl font-bold tracking-wide transition-colors whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            POYGANI BOSHLASH
          </button>
        </div>
      </div>

      {/* Apocalypse Performance Upgrades */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-amber-400" />
          <h2 className="font-display text-2xl font-bold text-white">
            Apokalipsis kuchaytirishlari
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {APOC_UPGRADES.map((u) => {
            const lvl = apocUpgrades[u.id] ?? 1;
            const isMax = lvl >= u.maxLevel;
            const cost = isMax ? 0 : u.costs[lvl];
            const canAfford = cash >= cost;
            return (
              <div
                key={u.id}
                className="p-4 rounded-xl bg-[#14181f] border border-white/10 flex flex-col gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-semibold text-white text-sm">{u.name}</h3>
                    <span className="font-mono tabular-nums text-[11px] text-amber-400">
                      {lvl}/{u.maxLevel}
                    </span>
                  </div>
                  <p className="text-xs text-[#9ca3af] leading-relaxed">{u.description}</p>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: u.maxLevel }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-sm ${i < lvl ? 'bg-amber-500' : 'bg-white/10'}`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2 mt-auto pt-2 border-t border-white/10">
                  <span className="text-[11px] text-emerald-400 font-medium">
                    {u.effectLabel(lvl)}
                  </span>
                  {isMax ? (
                    <span className="text-[11px] text-emerald-400 font-semibold">Max</span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        sound.playClick();
                        onBuyApocUpgrade(u.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-[#111418] text-[11px] font-semibold disabled:opacity-40 whitespace-nowrap"
                    >
                      ${cost}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
