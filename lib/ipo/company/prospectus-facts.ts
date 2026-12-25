import type { ProspectusFacts } from '@/types/ipo';

/** `look` can hurt an owner and at most about half of prospectuses report it, `clear` is its reassuring opposite, `note` is neither. */
export type FactTone = 'look' | 'clear' | 'note';
export type FactGroup = 'people' | 'accounts' | 'money' | 'business' | 'legal';

export interface ProspectusFact {
  name: string;
  answer: string;
  group: FactGroup;
  tone: FactTone;
  /** Page of the prospectus PDF, counted from 1. */
  page: number | null;
}

export interface ProspectusReading {
  points: ProspectusFact[];
  /** Everything but the points, by topic; a topic with nothing left is dropped. */
  topics: { group: FactGroup; facts: ProspectusFact[] }[];
  counts: { look: number; clear: number; note: number; missing: number };
}

const GROUPS: readonly FactGroup[] = ['people', 'accounts', 'money', 'business', 'legal'];

const question = (group: FactGroup, tones: Record<string, FactTone>) => ({ group, tones });
const yesNo = (group: FactGroup, yes: FactTone, no: FactTone) => question(group, { yes, no });

/** The engine's research/rhp-questions.json, most serious first. An answer without a tone here (not_stated, unknown, a new value) counts as not found. */
export const QUESTIONS: Record<string, { group: FactGroup; tones: Record<string, FactTone> }> = {
  criminal_case_people: yesNo('legal', 'look', 'clear'),
  criminal_case_company: yesNo('legal', 'look', 'clear'),
  sebi_action_promoter: yesNo('legal', 'look', 'clear'),
  audit_qualified: yesNo('accounts', 'look', 'clear'),
  loan_payment_missed: yesNo('accounts', 'look', 'clear'),
  negative_net_worth: yesNo('accounts', 'look', 'clear'),
  negative_operating_cash: yesNo('accounts', 'look', 'clear'),
  promoter_selling: yesNo('people', 'look', 'clear'),
  promoter_pledge: yesNo('people', 'look', 'clear'),
  proceeds_to_related: yesNo('money', 'look', 'clear'),
  main_use: question('money', {
    no_fresh_issue: 'look', general_purposes: 'look',
    new_capacity: 'note', working_capital: 'note', bank_guarantees: 'note', repay_debt: 'note', buy_business: 'note', other: 'note',
  }),
  unidentified_acquisition: yesNo('money', 'look', 'clear'),
  operating_licence_missing: yesNo('legal', 'look', 'clear'),
  top_customer: question('business', { over_25_percent: 'look', '10_to_25_percent': 'note', under_10_percent: 'clear' }),
  top_ten_customers: question('business', { over_70_percent: 'look', '40_to_70_percent': 'note', under_40_percent: 'clear' }),
  supplier_over_25: yesNo('business', 'look', 'clear'),
  single_site: yesNo('business', 'look', 'clear'),
  low_capacity_use: yesNo('business', 'look', 'clear'),
  loans_to_related_parties: yesNo('people', 'look', 'clear'),
  auditor_left_early: yesNo('accounts', 'look', 'clear'),
  audit_emphasis: yesNo('accounts', 'look', 'clear'),
  one_off_gain: yesNo('accounts', 'look', 'clear'),
  cheap_shares_last_year: yesNo('money', 'look', 'clear'),
  promoter_experience: yesNo('people', 'clear', 'look'),
  investor_selling: yesNo('people', 'note', 'note'),
  promoter_same_business: yesNo('people', 'note', 'clear'),
  group_company_loss: yesNo('people', 'note', 'clear'),
  volume_growth: yesNo('accounts', 'clear', 'note'),
  related_party_sales: yesNo('accounts', 'note', 'clear'),
  restatement_raised_profit: yesNo('accounts', 'note', 'clear'),
  contingent_liabilities_reported: yesNo('accounts', 'note', 'clear'),
  debt_repayment_planned: yesNo('money', 'note', 'note'),
  capex_orders_pending: yesNo('money', 'note', 'clear'),
  monitoring_agency: yesNo('money', 'clear', 'note'),
  listed_peer_named: yesNo('money', 'note', 'note'),
  recent_share_deal_cost: yesNo('money', 'note', 'note'),
  convertibles_outstanding: yesNo('money', 'note', 'clear'),
  sourced_top_five: yesNo('business', 'clear', 'note'),
  statutory_dues_late: yesNo('legal', 'note', 'clear'),
};

/** The prospectus answers sorted for reading, or null until the prospectus has been read. Counts only: never a score. */
export function readProspectus(stored: Pick<ProspectusFacts, 'answers'> | null | undefined): ProspectusReading | null {
  if (!stored?.answers?.length) return null;
  const answers = new Map(stored.answers.map((row) => [row.name, row]));
  const facts = Object.entries(QUESTIONS).flatMap(([name, { group, tones }]): ProspectusFact[] => {
    const row = answers.get(name);
    const tone = row && tones[row.answer];
    return tone ? [{ name, answer: row.answer, group, tone, page: row.page ?? null }] : [];
  });
  const points = facts.filter((fact) => fact.tone === 'look');
  const rest = facts.filter((fact) => fact.tone !== 'look');
  const count = (tone: FactTone) => facts.filter((fact) => fact.tone === tone).length;
  return {
    points,
    topics: GROUPS.map((group) => ({ group, facts: rest.filter((fact) => fact.group === group) })).filter((topic) => topic.facts.length > 0),
    counts: { look: points.length, clear: count('clear'), note: count('note'), missing: Object.keys(QUESTIONS).length - facts.length },
  };
}
