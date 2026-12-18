import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  AGGRESSIVE_BOT,
  ATTACK_ANYTIME_BOT,
  ATTACK_ONLY_BOT,
  BALANCED_BOT,
  DEFENSIVE_BOT,
  SHIELD_SAVER_BOT,
  buildSeedRange,
  runSimulation,
  type GameResult,
  type SimulationSummary,
} from '../src/game/simulate'

const args = new Set(process.argv.slice(2))
const here = dirname(fileURLToPath(import.meta.url))

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

function printGame(game: GameResult): void {
  const played = Object.values(game.cardPlays).reduce((total, count) => total + count, 0)
  console.log(
    [
      `seed ${String(game.seed).padStart(2, '0')}`,
      game.status === 'victory' ? 'win' : 'loss',
      game.endReason ?? '-',
      `rounds=${game.rounds}`,
      `hp=${game.remainingHp}/${game.totalMaxHp}`,
      `bossHp=${game.bossHp}`,
      `dealt=${game.damageDealt}`,
      `taken=${game.damageTaken}`,
      `cards=${played}`,
    ].join(' | '),
  )
}

function printSummary(label: string, summary: SimulationSummary): void {
  console.log(`\n${label}`)
  console.log(
    `games=${summary.games} wins=${summary.wins} winRate=${percent(summary.winRate)} ` +
      `partyWipes=${summary.partyWipes} timeouts=${summary.timeouts}`,
  )
  console.log(
    `avgRounds=${summary.averageRounds.toFixed(2)} ` +
      `avgRemainingHp=${summary.averageRemainingHp.toFixed(1)} ` +
      `avgBossHp=${summary.averageBossHp.toFixed(1)} ` +
      `avgDealt=${summary.averageDamageDealt.toFixed(1)} ` +
      `avgTaken=${summary.averageDamageTaken.toFixed(1)}`,
  )
  console.log(
    'top3=' +
      summary.topCards
        .map((card) => `${card.cardId}:${card.plays}(${percent(card.share)})`)
        .join(', '),
  )
}

const officialSeeds = buildSeedRange(1, 20)
const validationSeeds = buildSeedRange(1, 1000)
const official = runSimulation(officialSeeds, BALANCED_BOT)
const validation = runSimulation(validationSeeds, BALANCED_BOT)

console.log(`Bot: ${BALANCED_BOT.name}`)
for (const game of official.results) {
  printGame(game)
}
printSummary('Official 20 seeds (1..20)', official)
printSummary('Validation 1000 seeds (1..1000)', validation)

console.log('\nPolicy comparison (20 seeds / 1000 seeds; must include attack-only policies):')
for (const bot of [BALANCED_BOT, AGGRESSIVE_BOT, DEFENSIVE_BOT, SHIELD_SAVER_BOT, ATTACK_ONLY_BOT, ATTACK_ANYTIME_BOT]) {
  const small = runSimulation(officialSeeds, bot)
  const summary = runSimulation(validationSeeds, bot)
  const defensePlays = summary.cardPlays.tailGuard + summary.cardPlays.waterVeil + summary.cardPlays.heal
  console.log(
    `${bot.name}: 20=${percent(small.winRate)} (${small.wins}/${small.games}) | ` +
      `1000=${percent(summary.winRate)} avgRounds=${summary.averageRounds.toFixed(2)} ` +
      `wipes=${summary.partyWipes} timeouts=${summary.timeouts} defensePlays=${defensePlays}`,
  )
}

if (args.has('--json')) {
  const { results: validationResults, ...validationSummary } = validation
  const { results: officialResults, ...officialSummary } = official
  console.log(
    '\nJSON\n' +
      JSON.stringify(
        {
          bot: BALANCED_BOT,
          official: { ...officialSummary, results: officialResults },
          validation: validationSummary,
        },
        null,
        2,
      ),
  )
  void validationResults
}

if (args.has('--write')) {
  const { results: validationResults, ...validationSummary } = validation
  const output = resolve(here, '../docs/simulation-results.json')
  writeFileSync(
    output,
    JSON.stringify(
      {
        bot: BALANCED_BOT,
        official: {
          seedRange: [1, 20],
          ...official,
        },
        validation: {
          seedRange: [1, 1000],
          ...validationSummary,
        },
      },
      null,
      2,
    ) + '\n',
    'utf8',
  )
  void validationResults
  console.log(`\nWrote ${output}`)
}
