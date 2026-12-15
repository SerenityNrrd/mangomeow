// General Mathematics, logic: propositions, truth values of compound propositions, the converse, inverse
// and contrapositive, valid and invalid arguments, and negations. Statements in everyday words come from
// the pack; the true-or-false facts in the truth-value questions are made from random numbers.
import type { Item } from '../parts'
import { shuffle } from '../parts'
import { build, M, opts, pick, Q, rint } from './kit'

type Kind = 'prop' | 'truth' | 'conv' | 'equiv' | 'arg' | 'concl' | 'neg'
const KINDS: Kind[] = ['prop', 'truth', 'truth', 'conv', 'equiv', 'arg', 'concl', 'neg']
const TAG: Record<Kind, string> = { prop: 'Propositions', truth: 'Truth values', conv: 'Conditionals', equiv: 'Conditionals', arg: 'Valid arguments', concl: 'Valid arguments', neg: 'Negation' }
export interface Cond { p: string; q: string; np: string; nq: string }
export interface Neg { s: string; a: string; o: string[]; why: string }
interface D { kind: Kind; ask: string; lines?: string[]; steps: string[]; tip: string }

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const ifThen = (a: string, b: string) => `If ${a}, then ${b}.`
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]

/** A fact about numbers that is true or false, with the reason. */
function fact(want: boolean): { s: string; why: string } {
  const t = rint(0, 4)
  if (t === 0) {
    const a = rint(3, 12), b = rint(3, 12), p = a * b, shown = want ? p : p + pick([-2, -1, 1, 2])
    return { s: `${a} × ${b} = ${shown}`, why: `${a} × ${b} is ${p}` }
  }
  if (t === 1) {
    const n = rint(11, 99), even = n % 2 === 0
    return { s: `${n} is ${even === want ? 'an even' : 'an odd'} number`, why: `${n} is ${even ? 'even' : 'odd'}` }
  }
  if (t === 2) {
    const n = want ? pick(PRIMES.slice(4)) : pick([15, 21, 27, 33, 35, 39, 49, 51, 57])
    return { s: `${n} is a prime number`, why: want ? `${n} has no factors but 1 and itself` : `${n} = ${[3, 5, 7].map(f => (n % f === 0 ? `${f} × ${n / f}` : '')).find(Boolean)}` }
  }
  if (t === 3) {
    const a = rint(4, 15), shown = want ? a * a : a * a + pick([-1, 1, a, -a])
    return { s: `${a}^2 = ${shown}`, why: `${a}^2 is ${a * a}` }
  }
  const d = pick([3, 4, 6, 7, 9]), k = rint(4, 15), n = want ? d * k : d * k + rint(1, d - 1)
  return { s: `${n} is divisible by ${d}`, why: want ? `${n} = ${d} × ${k}` : `${n} ÷ ${d} leaves a remainder of ${n % d}` }
}

type Form = [string, (p: boolean, q: boolean) => boolean, string]
const FORMS: Form[] = [
  ['p ∧ q', (p, q) => p && q, 'p ∧ q (and) is true only when both are true.'],
  ['p ∨ q', (p, q) => p || q, 'p ∨ q (or) is true when at least one is true.'],
  ['p → q', (p, q) => !p || q, 'p → q is false only when p is true and q is false.'],
  ['q → p', (p, q) => !q || p, 'q → p is false only when q is true and p is false.'],
  ['p ↔ q', (p, q) => p === q, 'p ↔ q is true when p and q have the same truth value.'],
  ['~p', p => !p, '~p has the opposite truth value of p.'],
  ['~q', (_, q) => !q, '~q has the opposite truth value of q.'],
  ['~p ∧ q', (p, q) => !p && q, '~p ∧ q needs p false and q true.'],
  ['p ∧ ~q', (p, q) => p && !q, 'p ∧ ~q needs p true and q false.'],
  ['~p ∨ ~q', (p, q) => !p || !q, '~p ∨ ~q is true when at least one of p, q is false.'],
  ['~(p ∨ q)', (p, q) => !(p || q), '~(p ∨ q) is true only when both are false.'],
  ['~p → q', (p, q) => p || q, '~p → q is false only when ~p is true and q is false.'],
]
const TF = (b: boolean) => (b ? 'T' : 'F')

function make(skillId: string, c: any, want?: string): Item {
  const conds: Cond[] = Array.isArray(c?.conds) ? c.conds : []
  const negs: Neg[] = Array.isArray(c?.negs) ? c.negs : []
  const props = c?.props as { yes: string[]; no: string[] } | undefined
  const ok = (k: Kind) => (k === 'prop' ? !!props?.yes?.length && (props?.no?.length ?? 0) >= 3 : k === 'neg' ? negs.length > 0 : k === 'truth' ? true : conds.length > 0)
  const pool = ((c?.kinds as Kind[] | undefined) ?? KINDS).filter(k => KINDS.includes(k) && ok(k))
  const kind: Kind = KINDS.includes(want as Kind) && ok(want as Kind) ? (want as Kind) : pick(pool.length ? pool : ['truth'])
  const item = (key: string, answer: string, options: string[], d: Omit<D, 'kind'>): Item => ({ skill: skillId, key: kind + ':' + key, answer, options, data: { kind, ...d } satisfies D })

  if (kind === 'prop') {
    const yes = Math.random() < 0.6
    const [one, many] = yes ? [props!.yes, props!.no] : [props!.no, props!.yes]
    const a = pick(one), o = shuffle(many).slice(0, 3)
    return item(a, a, opts(a, o), {
      ask: yes ? 'Which of these is a proposition?' : 'Which of these is NOT a proposition?',
      steps: ['A proposition is a declarative sentence that is either true or false, but not both.', 'Questions, commands, exclamations, opinions with no fixed truth value, and sentences with an unknown (like x) are not propositions.', yes ? `“${a}” states something that is either true or false.` : `“${a}” cannot be called true or false as it stands.`],
      tip: 'Ask: can this sentence be judged true or false, as it is written?',
    })
  }
  if (kind === 'truth') {
    const p = Math.random() < 0.5, q = Math.random() < 0.5
    const fp = fact(p), fq = fact(q)
    const findTrue = Math.random() < 0.65
    const good = shuffle(FORMS.filter(f => f[1](p, q) === findTrue))
    const bad = shuffle(FORMS.filter(f => f[1](p, q) !== findTrue))
    const ans = good[0]
    return item(`${fp.s}|${fq.s}|${findTrue}|${ans[0]}`, ans[0], opts(ans[0], bad.slice(0, 3).map(f => f[0])), {
      ask: `Which compound proposition is ${findTrue ? 'TRUE' : 'FALSE'}?`, lines: [`p: ${fp.s}`, `q: ${fq.s}`],
      steps: [`p is ${p ? 'true' : 'false'}: ${fp.why}.`, `q is ${q ? 'true' : 'false'}: ${fq.why}.`, `${ans[2]} With p = ${TF(p)} and q = ${TF(q)}, ${ans[0]} is ${findTrue ? 'true' : 'false'}.`],
      tip: 'First decide if p and q are true or false. Then check each choice: ∧ needs both, ∨ needs one, → fails only for true → false.',
    })
  }
  const cd = pick(conds)
  const ci = conds.indexOf(cd)
  const S = ifThen(cd.p, cd.q)
  if (kind === 'conv' || kind === 'equiv') {
    const forms = { converse: ifThen(cd.q, cd.p), inverse: ifThen(cd.np, cd.nq), contrapositive: ifThen(cd.nq, cd.np) }
    const odd = ifThen(cd.p, cd.nq)
    const name = kind === 'equiv' ? 'contrapositive' : pick(['converse', 'inverse', 'contrapositive'] as const)
    const ans = forms[name]
    const how = { converse: 'The converse swaps the hypothesis and the conclusion: if q, then p.', inverse: 'The inverse negates both parts: if not p, then not q.', contrapositive: 'The contrapositive swaps and negates both parts: if not q, then not p.' }[name]
    return item(`${ci}|${name}`, ans, opts(ans, [...Object.values(forms).filter(f => f !== ans), odd]), {
      ask: kind === 'equiv' ? 'Which statement is logically equivalent to this conditional?' : `What is the ${name} of this conditional?`, lines: [S],
      steps: [`Hypothesis p: “${cd.p}”. Conclusion q: “${cd.q}”.`, how, kind === 'equiv' ? `A conditional and its contrapositive always have the same truth value, so they are equivalent. The converse and the inverse are not.` : `So the ${name} is: ${ans}`],
      tip: 'Converse: swap. Inverse: negate both. Contrapositive: swap and negate both.',
    })
  }
  if (kind === 'arg') {
    const forms = [
      { lines: [S, cap(cd.p) + '.', `Therefore, ${cd.q}.`], ans: 'Valid (modus ponens)', why: 'The hypothesis is affirmed, so the conclusion must follow.' },
      { lines: [S, cap(cd.nq) + '.', `Therefore, ${cd.np}.`], ans: 'Valid (modus tollens)', why: 'The conclusion is denied, so the hypothesis cannot be true either.' },
      { lines: [S, cap(cd.q) + '.', `Therefore, ${cd.p}.`], ans: 'Invalid (affirming the consequent)', why: 'q can be true for another reason, so p does not have to be true.' },
      { lines: [S, cap(cd.np) + '.', `Therefore, ${cd.nq}.`], ans: 'Invalid (denying the antecedent)', why: 'Even without p, q might still happen for another reason.' },
    ]
    const f = pick(forms)
    return item(`${ci}|${f.ans}`, f.ans, opts(f.ans, forms.map(x => x.ans).filter(x => x !== f.ans)), {
      ask: 'Is this argument valid? Choose the best description.', lines: f.lines,
      steps: ['Write the argument with letters: “If p, then q” is the first premise.', `The second premise and the conclusion: ${f.lines[1]} ${f.lines[2]}`, `${f.why} So it is ${f.ans.toLowerCase()}.`],
      tip: 'Valid forms: p, so q (modus ponens); not q, so not p (modus tollens). The other two are common fallacies.',
    })
  }
  if (kind === 'concl') {
    const t = rint(0, 3)
    const or = `Either ${cd.np} or ${cd.q}.`
    const NONE = 'No conclusion follows for sure.'
    const set = t === 0
      ? { lines: [S, cap(cd.p) + '.'], ans: cap(cd.q) + '.', why: 'Modus ponens: the hypothesis is true, so the conclusion is true.' }
      : t === 1
        ? { lines: [S, cap(cd.nq) + '.'], ans: cap(cd.np) + '.', why: 'Modus tollens: the conclusion is false, so the hypothesis must be false.' }
        : t === 2
          ? { lines: [or, cap(cd.p) + '.'], ans: cap(cd.q) + '.', why: `Disjunctive syllogism: at least one part must be true. The second premise rules out “${cd.np}”, so the other part is true.` }
          : { lines: [S, cap(cd.q) + '.'], ans: NONE, why: `Knowing the conclusion is true tells us nothing sure about the hypothesis: “${cd.q}” could happen for another reason. Saying “${cd.p}” would be affirming the consequent.` }
    const all = [cap(cd.p) + '.', cap(cd.q) + '.', cap(cd.np) + '.', cap(cd.nq) + '.', NONE]
    return item(`${ci}|${t}`, set.ans, opts(set.ans, all.filter(x => x !== set.ans && !set.lines.includes(x))), {
      ask: 'Which conclusion follows from these premises?', lines: set.lines,
      steps: ['Look at what the second premise says about the first.', set.why, `Conclusion: ${set.ans}`],
      tip: 'Modus ponens, modus tollens and disjunctive syllogism give a sure conclusion. Knowing only that the conclusion is true does not.',
    })
  }
  const n = pick(negs)
  return item(String(negs.indexOf(n)), n.a, opts(n.a, shuffle(n.o)), { ask: 'Which is the negation of this statement?', lines: [n.s], steps: [n.why, `Negation: ${n.a}`], tip: 'The negation is true exactly when the statement is false. “All” becomes “some … not”; “and” becomes “or”.' })
}

export const logicEngine = build({
  make: (skill, c, kind) => make(skill.id, c, kind),
  Body: ({ item }) => {
    const d = item.data as D
    return (
      <Q tag={TAG[d.kind]}>
        {d.lines && <div class="shs-lines">{d.lines.map((l, i) => <p key={i}><M s={l} /></p>)}</div>}
        <p class="shs-stem">{d.ask}</p>
      </Q>
    )
  },
  steps: it => (it.data as D).steps,
  hint: it => (it.data as D).tip,
  text: it => { const d = it.data as D; return [...(d.lines ?? []), d.ask].join(' ').replace(/\^2/g, '²') },
  sheet: { how: 'Write the letter of the best answer.', blank: false },
  print: it => {
    const d = it.data as D
    return <span class="shs-print">{d.lines?.map((l, i) => <span key={i} class="shs-pl">{l.replace(/\^2/g, '²')}</span>)}<span>{d.ask}</span><span class="shs-popts">{it.options.map((o, i) => <span key={i}>{'abcd'[i]}) {o}</span>)}</span></span>
  },
})
