/**
 * Versus presets (0.62.0): every preset team against every other, AI against AI, on the versus
 * maps, so no preset is a sure win. Sides swap ends every battle; maps go round in turn.
 *
 *   npm run versus -- [battles per pair] [level] [units] [--victory=leader] [--brawl]
 *   npm run versus -- 22 8 4             the Classic duel
 *   npm run versus -- 22 8 4 --victory=leader
 *   npm run versus -- 40 8 3 --brawl     four-way free-for-alls: each team's share of wins
 *
 * A match still going after 400 turns counts as a draw. Seeded (SEED=n, default 1).
 */
import { BattleGrid } from '../src/core/Grid';
import { Battle, Decide, runBattle } from '../src/core/Battle';
import { seededRng } from '../src/core/Rng';
import { planTurn } from '../src/core/EnemyAI';
import { buildVersusUnits, DEFAULT_RULES, VERSUS_RULES, VersusSetup, VersusVictory } from '../src/core/Versus';
import { MAPS } from '../src/data/maps';
import { PRESET_TEAMS, VERSUS_MAP_IDS } from '../src/data/versus';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const N = Math.max(2, Number(args[0] || 22));
const LEVEL = Number(args[1] || 8);
const UNITS = Number(args[2] || 4);
const VICTORY = (process.argv.find((a) => a.startsWith('--victory='))?.slice(10) || 'last') as VersusVictory;
const BRAWL = process.argv.includes('--brawl');
const dice = seededRng(Number(process.env.SEED || 1));
let mapTurn = 0;

/** One match; returns the winning seat's index (or -1 for a draw). */
function play(teams: string[], sides: number[]): number {
  const mapId = VERSUS_MAP_IDS[mapTurn++ % VERSUS_MAP_IDS.length];
  const setup: VersusSetup = {
    seats: teams.map((teamId, i) => ({ name: `P${i + 1}`, control: 'ai', teamId, side: sides[i] })),
    mapId, units: UNITS, level: LEVEL, victory: VICTORY, rules: { ...DEFAULT_RULES, bannedJobs: [] }
  };
  const map = MAPS[mapId]();
  const grid = new BattleGrid(map);
  const { units, pouches } = buildVersusUnits(setup, map, dice);
  const battle = new Battle({ units, grid, seed: Math.floor(dice() * 4294967296), rules: VERSUS_RULES, versus: VICTORY, pouchOf: (u) => pouches[u.seat ?? 0] });
  const decide: Decide = (_b, u) => {
    const plan = planTurn(u, units, grid, { caution: 'full', pouch: pouches[u.seat ?? 0] });
    return { moveTo: plan.moveTo, ability: plan.ability, target: plan.targetTile, facing: plan.facing };
  };
  const { outcome } = runBattle(battle, decide);
  if (!outcome?.winner) return -1;
  return sides.indexOf(Number(outcome.winner.replace('side', '')));
}

const ids = PRESET_TEAMS.map((t) => t.id);
const name = (id: string) => PRESET_TEAMS.find((t) => t.id === id)!.name;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const started = Date.now();

if (BRAWL) {
  const wins: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
  const games: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
  let draws = 0;
  for (let k = 0; k < N; k++) {
    // Four different teams, seats shuffled
    const pool = [...ids];
    const four: string[] = [];
    while (four.length < 4) four.push(pool.splice(Math.floor(dice() * pool.length), 1)[0]);
    for (const id of four) games[id]++;
    const w = play(four, [0, 1, 2, 3]);
    if (w < 0) draws++;
    else wins[four[w]]++;
  }
  console.log(`Four-way brawls: ${UNITS} units each, Lv ${LEVEL}, ${N} matches, ${draws} draws (${((Date.now() - started) / 1000).toFixed(0)} s). Even is 25%.\n`);
  console.log('| Team | Matches | Wins |');
  console.log('| :--- | ---: | ---: |');
  for (const id of [...ids].sort((a, b) => wins[b] / games[b] - wins[a] / games[a])) console.log(`| ${name(id)} | ${games[id]} | ${pct(wins[id] / Math.max(1, games[id]))} |`);
} else {
  const score: Record<string, Record<string, number>> = Object.fromEntries(ids.map((id) => [id, {}]));
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    let s = 0;
    for (let k = 0; k < N; k++) {
      const swap = k % 2 === 1;
      const w = play(swap ? [ids[j], ids[i]] : [ids[i], ids[j]], [0, 1]);
      s += w < 0 ? 0.5 : (w === 0) !== swap ? 1 : 0;
    }
    score[ids[i]][ids[j]] = s / N;
    score[ids[j]][ids[i]] = 1 - s / N;
  }
  const rows = ids.map((id) => {
    const vs = Object.entries(score[id]).sort((a, b) => a[1] - b[1]);
    return { id, mean: vs.reduce((t, [, v]) => t + v, 0) / vs.length, worst: vs[0], best: vs[vs.length - 1] };
  }).sort((a, b) => b.mean - a.mean);
  console.log(`Preset duels (${VICTORY === 'leader' ? 'Checkmate' : 'last side standing'}): ${UNITS} v ${UNITS}, Lv ${LEVEL}, ${N} per pair (${((Date.now() - started) / 1000).toFixed(0)} s)\n`);
  console.log('| # | Team | Wins | Best against | Worst against |');
  console.log('| ---: | :--- | ---: | :--- | :--- |');
  rows.forEach((r, i) => console.log(`| ${i + 1} | ${name(r.id)} | ${pct(r.mean)} | ${name(r.best[0])} ${pct(r.best[1])} | ${name(r.worst[0])} ${pct(r.worst[1])} |`));
}
