import type { EarlyReadInputs } from '@/types/ipo';
import model from './early-read-model.json' with { type: 'json' };

export type EarlyReadCall = 'strong' | 'unclear' | 'weak';

type AnchorState = NonNullable<EarlyReadInputs['anchor_state']>;
type InputField = 'anchor_state' | 'lead_managers' | 'market_cap_cr' | 'float_pct';

export interface EarlyReadReason {
  /** The anchor reason is named by the issue's own state, so its sentence can say which it is. */
  key: AnchorState | Exclude<InputField, 'anchor_state'>;
  /** Against the average past issue on the same board. */
  direction: 'for' | 'against';
  /** Size of the push in log-odds, always above 0. */
  weight: number;
}

export interface EarlyRead {
  /** Chance from 0 to 1 that the share closes above its issue price on listing day. */
  chance: number;
  call: EarlyReadCall;
  /** Largest first. At most 4, one per input, so the strongest one against is always among them. */
  reasons: EarlyReadReason[];
  /** Inputs we do not have, scored at a typical value for the board. */
  missing: InputField[];
}

// Both match how the model was fitted: a shorter record counts as unknown, and a longer one is pulled towards the board's rate as if by 10 more IPOs.
const LM_MIN_IPOS = 5;
const LM_SHRINK_IPOS = 10;

/** How each group of SME IPOs that opened in 2026 did on listing day, scored by the model fitted to the years before. */
export const EARLY_READ_RECORD = model.record_2026_sme;

const REASON_OF: Record<string, InputField> = {
  book_no_anchor: 'anchor_state', fixed_price: 'anchor_state', sme_lm_win_rate: 'lead_managers', log_market_cap: 'market_cap_cr', float_pct: 'float_pct',
};

/**
 * The chance of a listing-day gain before bids come in, from the model scored on 2026 (research/export-site.mjs in the engine writes its file).
 * Null on mainboard, where it showed no proven gain, and until the anchor state is known.
 */
export function getEarlyRead(inputs: EarlyReadInputs | null | undefined): EarlyRead | null {
  if (!inputs || (inputs.board !== 'nse_sme' && inputs.board !== 'bse_sme')) return null;
  const { board, anchor_state, lm_n, lm_wins, market_cap_cr, float_pct } = inputs;

  const lmKnown = lm_n != null && lm_wins != null && lm_n >= LM_MIN_IPOS;
  const known: Record<InputField, boolean> = {
    anchor_state: anchor_state != null, lead_managers: lmKnown, market_cap_cr: market_cap_cr != null && market_cap_cr > 0, float_pct: float_pct != null,
  };
  const fields = Object.keys(known) as InputField[];
  const missing = fields.filter((field) => !known[field]);
  // No read without the anchor state: before the open day it is simply not known yet, and the 2026 record covers no such reads.
  if (anchor_state == null) return null;

  // Null takes the board's typical value from the model file.
  const values: Record<string, number | null> = {
    board_nse_sme: Number(board === 'nse_sme'),
    board_bse_sme: Number(board === 'bse_sme'),
    book_no_anchor: Number(anchor_state === 'book_no_anchor'),
    fixed_price: Number(anchor_state === 'fixed'),
    sme_lm_win_rate: lmKnown ? (lm_wins + LM_SHRINK_IPOS * model.board_base_rate[board]) / (lm_n + LM_SHRINK_IPOS) : model.board_base_rate[board],
    log_market_cap: known.market_cap_cr ? Math.log(market_cap_cr!) : null,
    float_pct: float_pct ?? null,
  };

  let logOdds = model.intercept;
  const push: Record<InputField, number> = { anchor_state: 0, lead_managers: 0, market_cap_cr: 0, float_pct: 0 };
  for (const { name, clip, impute, mean, sd, coefficient, board_mean_z } of model.inputs) {
    const value = values[name] ?? impute[board];
    const z = ((clip ? Math.min(clip[1], Math.max(clip[0], value)) : value) - mean) / sd;
    logOdds += coefficient * z;
    // The two anchor terms add up to one reason; the board terms are never one.
    const field = REASON_OF[name];
    if (field) push[field] += coefficient * (z - board_mean_z[board]);
  }

  const chance = 1 / (1 + Math.exp(-logOdds));
  const reasons = fields
    .filter((field) => known[field] && push[field] !== 0)
    .map((field): EarlyReadReason => ({
      key: field === 'anchor_state' ? anchor_state : field, direction: push[field] > 0 ? 'for' : 'against', weight: Math.abs(push[field]),
    }))
    .sort((a, b) => b.weight - a.weight);

  return { chance, call: chance >= model.thresholds.strong ? 'strong' : chance <= model.thresholds.weak ? 'weak' : 'unclear', reasons, missing };
}
