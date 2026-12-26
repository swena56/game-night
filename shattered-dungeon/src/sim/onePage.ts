/** One build on one page: what every later change is judged against (docs/next-phases-plan.md, 9D). Pure. */
import { REGION_META } from '../core/content';
import type { Report, ReportFile } from './report';

const pct = (x: number) => `${Math.round(x * 100)}%`;
const row = (...cells: (string | number)[]) => `| ${cells.join(' | ')} |`;
const table = (heads: string[], rows: (string | number)[][]) => [row(...heads), `|${heads.map((_, i) => (i ? '---:' : '---')).join('|')}|`, ...rows.map((r) => row(...r))];
const won = (g: { won: number; runs: number; winRate: number; ci: [number, number] }) => `${g.won}/${g.runs} = ${pct(g.winRate)} [${pct(g.ci[0])}-${pct(g.ci[1])}]`;

/** The first floors where the typical cost is more than half as much again as the worst floor before it. */
export function jumps(floors: Report['floors']): { depth: number; from: number; to: number }[] {
  const out: { depth: number; from: number; to: number }[] = [];
  let worst = 0;
  for (const f of floors) {
    if (worst >= 10 && f.arrived >= 10 && f.medianDamage > worst * 1.5) out.push({ depth: f.depth, from: worst, to: f.medianDamage });
    worst = Math.max(worst, f.medianDamage);
  }
  return out;
}

export function onePage({ head, report: r }: ReportFile, before?: ReportFile): string {
  const was = before?.report;
  const old = (now: number | string, then: number | string | undefined) => (was ? `${now} (${then ?? '-'})` : `${now}`);
  const deaths = Object.entries(r.causes).slice(0, 8).map(([k, v]) => `${k.replace(/^Slain by /, '')} ${v}`).join(', ');
  const steps = jumps(r.floors);
  const problems = Object.entries(r.problems).map(([k, v]) => `${v} ${k}`).join(', ');
  return [
    `# Torchworn on one page: ${head.game}`,
    '',
    `Made ${head.made.slice(0, 10)} with \`npm run simulate -- ${head.command}\`. ${r.total.runs} runs${head.complete ? '' : ` of ${head.planned} (cut short)`} by ${Object.keys(r.byAgent).join(', ')}, ${Object.keys(r.byDifficulty).join(', ')}.`,
    ...(before ? [`Figures in round brackets are from ${before.head.game}, ${was!.total.runs} runs.`] : []),
    'Ranges in square brackets are 95% intervals. A bot is not a player: it never gets bored, lost or frightened, and never misses a tap.',
    '',
    `**Won ${won(r.total)}**${was ? ` (${won(was.total)})` : ''}. Median last floor ${old(r.total.medianDeepest, was?.total.medianDeepest)}, median run ${old(r.total.medianTurns, was?.total.medianTurns)} turns.`,
    `Rules broken: ${problems || 'none'}. Runs that reached the turn limit: ${r.total.capped}.`,
    steps.length ? `Sudden steps in what a floor costs: ${steps.map((s) => `floor ${s.depth} (${s.from} to ${s.to})`).join(', ')}.` : 'No floor costs more than half as much again as the worst before it.',
    '',
    '## By floor',
    '',
    ...table(['Floor', 'Region', 'Reached', 'Died', 'Median damage', 'Worst tenth', 'Healing', 'Health left', 'Turns', 'Pack full'], r.floors.map((f) => {
      const w = was?.floors.find((x) => x.depth === f.depth);
      return [f.depth, REGION_META[f.region as keyof typeof REGION_META]?.name ?? f.region, old(f.arrived, w?.arrived), old(f.died, w?.died), old(f.medianDamage, w?.medianDamage), f.p90Damage, f.meanHeal, pct(f.meanHpLeft), f.medianTurns, pct(f.packFullShare)];
    })),
    '',
    `Deaths by cause: ${deaths || 'none'}.`,
    '',
    ...(r.fights ? [
      '## Fights',
      '',
      ...table(
        ['Band', 'Fights', 'No damage', 'Cost >= 40% HP', 'Single foe', 'One action', 'Turns/fight'],
        [
          ['All', r.fights.all.fights, pct(r.fights.all.noDamageRate), pct(r.fights.all.heavyCostRate), pct(r.fights.all.singleFoeRate), pct(r.fights.all.oneActionRate), r.fights.all.turnsPerFight],
          ...(['1-5', '6-10', '11-15', '16-20', '21-25', '26+', 'boss'] as const)
            .filter((b) => r.fights!.byBand[b])
            .map((b) => {
              const fb = r.fights!.byBand[b];
              return [b === 'boss' ? 'Guardians' : `Floors ${b}`, fb.fights, pct(fb.noDamageRate), pct(fb.heavyCostRate), pct(fb.singleFoeRate), pct(fb.oneActionRate), fb.turnsPerFight];
            }),
        ]
      ),
      '',
      `Fighting turns: ${Object.entries(r.fights.actionShare).filter(([, s]) => s > 0).map(([k, s]) => `${k} ${pct(s)}`).join(', ') || 'none'}.`,
      `Kills by source: ${Object.entries(r.fights.killShare).filter(([, s]) => s > 0).map(([k, s]) => `${k} ${pct(s)}`).join(', ') || 'none'}.`,
      '',
    ] : []),
    '## Guardians',
    '',
    ...table(['Guardian', 'Fights', 'Lost', 'Left', 'Median turns', 'Median healing', 'Marks that hit'], Object.entries(r.bosses).map(([k, b]) => [k.replace(/_/g, ' '), b.bouts, old(b.lost, was?.bosses[k]?.lost), b.left, old(b.medianTurns, was?.bosses[k]?.medianTurns), b.medianHealing, pct(b.marksHitRate)])),
    '',
    '## Classes',
    '',
    ...table(['Class', 'Won', 'Median last floor', 'Median turns'], Object.entries(r.byClass).map(([k, g]) => [k, old(won(g), was?.byClass[k] && pct(was.byClass[k].winRate)), g.medianDeepest, g.medianTurns])),
    '',
    '## Gold, pack and dark',
    '',
    ...table(['A run', 'Now', ...(was ? ['Before'] : [])], ([
      ['Gold found', (x) => x.economy.foundPerRun], ['Gold spent', (x) => x.economy.spentPerRun], ['Gold left, median', (x) => x.economy.leftMedian],
      ['Things bought', (x) => x.economy.buysPerRun], ['Services', (x) => x.economy.servicesPerRun], ['Share of turns with a full pack', (x) => pct(x.economy.packFullShare)],
      ['Lowest sanity, median', (x) => x.dark.medianLowest], ['Share of turns with the torch out', (x) => pct(x.dark.torchOutShare)],
    ] as [string, (x: Report) => string | number][]).map(([k, f]) => [k, f(r), ...(was ? [f(was)] : [])])),
    '',
  ].join('\n');
}
