/**
 * Knockback (0.60.0): the Aeromancer's wind pushes units across the battlefield, or pulls them in.
 *
 * A push moves a unit straight away from the source, a tile at a time, for `knockback` tiles
 * (a pull, toward it). It stops early:
 * - at a wall: a tile it can't stand on (unwalkable, a barricade, off the map) or one more than a
 *   step higher. The unit slams into it and loses COLLIDE_SHARE of its max HP (not on a pull);
 * - at another unit: both take the blow (the one struck half as much);
 * - on a trap of the other side's: it springs, as if walked into.
 * A drop of more than FALL_FREE on the way hurts (FALL_SHARE of max HP for every step beyond).
 * Bosses hold their ground. Where it lands may burn, poison or heal at its next turn (hazards).
 *
 * Pure rules on units and tiles; the battle screen, the balance sim and the AI call them.
 */
import type { TileData, Unit } from './types';
import { isFoe } from './Sides';
import { springTrap, TrapSprung, trapOnPath } from './Traps';

export const COLLIDE_SHARE = 0.1;
export const FALL_FREE = 2;
export const FALL_SHARE = 0.08;
export const FALL_CAP = 0.4;
/** Gale Force (support): pushes and pulls go a tile farther. */
export const GALE_FORCE = 'ae_gale_force';

export interface PushResult {
  unit: Unit;
  from: { x: number; z: number };
  to: { x: number; z: number };
  /** The tiles it passed through, from where it stood. */
  path: { x: number; z: number }[];
  /** Damage it took from the wall, the unit it hit, or the fall. */
  damage: number;
  /** What stopped it: a wall, a unit (with the damage that one took), or nothing. */
  hit?: { unit?: Unit; otherDamage?: number };
  /** The drop it fell, when it hurt. */
  fall?: number;
  trap?: TrapSprung;
}

export interface PushContext {
  getTile: (x: number, z: number) => TileData | undefined;
  units: readonly Unit[];
  attackPowerOf: (u: Unit) => number;
  applyStatus: (u: Unit, s: Parameters<Parameters<typeof springTrap>[4]>[1]) => boolean;
}

/** The step away from (sx, sz) toward (tx, tz) along the longer axis; on a tie, along x. */
export function directionAway(sx: number, sz: number, tx: number, tz: number): { dx: number; dz: number } | null {
  const dx = tx - sx, dz = tz - sz;
  if (dx === 0 && dz === 0) return null;
  return Math.abs(dx) >= Math.abs(dz) ? { dx: Math.sign(dx), dz: 0 } : { dx: 0, dz: Math.sign(dz) };
}

/** True when the unit can be moved by the wind: alive, and not a boss. */
export const canBePushed = (u: Unit): boolean => !u.isDead && !u.isBoss;

const harm = (u: Unit, amount: number, dry: boolean): number => {
  const d = Math.min(u.currentHp, Math.max(1, Math.round(amount)));
  if (dry) return d;
  u.currentHp -= d;
  if (u.currentHp <= 0) {
    u.currentHp = 0;
    u.isDead = true;
  }
  return d;
};

/**
 * Pushes `unit` `tiles` steps along `dir` (a pull passes `pull`: no slam at the end). Moves the
 * unit and applies the damage; with `dry` it only says what would happen (for the AI), and a trap
 * on the way is reported by kind without springing. Returns null when nothing would happen.
 */
export function push(ctx: PushContext, unit: Unit, dir: { dx: number; dz: number }, tiles: number, pull = false, dry = false): PushResult | null {
  const hurt = (u: Unit, amount: number) => harm(u, amount, dry);
  if (!canBePushed(unit) || tiles <= 0) return null;
  const from = { x: unit.x, z: unit.z };
  const path = [{ ...from }];
  let height = ctx.getTile(unit.x, unit.z)?.height ?? 0;
  let damage = 0;
  let fall = 0;
  let hit: PushResult['hit'];
  for (let i = 0; i < tiles; i++) {
    const nx = path[path.length - 1].x + dir.dx, nz = path[path.length - 1].z + dir.dz;
    const t = ctx.getTile(nx, nz);
    const other = ctx.units.find((o) => o !== unit && !o.isDead && o.x === nx && o.z === nz);
    if (!t || !t.walkable || t.height - height > 1 || other) {
      if (!pull) {
        damage += hurt(unit, unit.maxHp * COLLIDE_SHARE);
        hit = other ? { unit: other, otherDamage: hurt(other, other.maxHp * COLLIDE_SHARE / 2) } : {};
      }
      break;
    }
    if (height - t.height > FALL_FREE) fall += height - t.height - FALL_FREE;
    height = t.height;
    path.push({ x: nx, z: nz });
  }
  if (fall > 0 && !unit.isDead) damage += hurt(unit, unit.maxHp * Math.min(FALL_CAP, fall * FALL_SHARE));
  // A trap of the other side's on the way springs, and the push ends there
  let trap: TrapSprung | undefined;
  if (!unit.isDead && path.length > 1) {
    const sprung = trapOnPath(unit, path, ctx.units);
    if (sprung && isFoe(unit, sprung.owner)) {
      path.length = sprung.index + 1;
      trap = dry ? { owner: sprung.owner, x: sprung.trap.x, z: sprung.trap.z, kind: sprung.trap.kind }
        : springTrap(sprung.owner, sprung.trap, unit, ctx.attackPowerOf(sprung.owner), ctx.applyStatus);
    }
  }
  const end = path[path.length - 1];
  if (!dry) {
    unit.x = end.x;
    unit.z = end.z;
  }
  if (path.length === 1 && !damage) return null;
  return { unit, from, to: { ...end }, path, damage, ...(hit ? { hit } : {}), ...(fall > 0 ? { fall } : {}), ...(trap ? { trap } : {}) };
}

/** How far an ability moves units for this caster: Gale Force adds a tile either way. */
export function pushTiles(caster: Unit, knockback: number): number {
  return Math.abs(knockback) + (caster.equippedAbilities.support === GALE_FORCE ? 1 : 0);
}
