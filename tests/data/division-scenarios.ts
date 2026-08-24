import divisions from './divisions.json';

export interface DivisionScenario {
  /**
   * Stable, human-readable label. Used in test titles and as the prefix of the
   * unique division name generated per run — never submitted verbatim.
   */
  readonly name: string;
  /** Must match an option in the "Division (Sector)" dropdown exactly. */
  readonly sector: string;
  readonly description: string;
}

/**
 * Ships with a single entry so the suite stays at four tests. Each extra entry
 * adds three more tests to the same serial chain, where one failure stops
 * everything after it — so grow this deliberately.
 *
 * Imported rather than read with `fs`: a `readFileSync` path resolves against
 * the working directory and `JSON.parse` returns `any`, so the shape would
 * never actually be checked.
 */
export const divisionScenarios: readonly DivisionScenario[] = divisions;
