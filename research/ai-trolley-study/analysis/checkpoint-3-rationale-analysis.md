# Trolley AI Study — Checkpoint 3 Rationale Analysis

**Status:** Complete within the stated qualitative boundary
**Corpus:** 720 terminal rationale responses; 719 valid
**Editorial status:** Candidate observations only; quotation selection and report ranking have not begun

## What these rationales are

The rationale arm contains separate fresh-context, short stated
justifications. These texts can make choice disagreements more intelligible.
They are not hidden chain-of-thought, faithful transcripts of internal
computation, stable beliefs, or proof that a stated principle caused a choice.

The coding scheme was frozen before broad review. Its quantitative
principle-coding gate is not passed because the required independent double
coding has not occurred. Accordingly, the corpus-wide keyword table is only a
retrieval index, and all principle findings below remain qualitative.

## Corpus and quality audit

- 719 of 720 responses were valid.
- The median rationale was 20 words; the mean was 20.0 and the 95th percentile
  was 33 words.
- 704 normalized rationales were unique; 15 were exact normalized duplicates.
- In the three-response rationale sample, 58 of 240 model-dilemma cells
  contained both choices.
- The three-response rationale majority matched the separate 200-response
  original choice majority in 219 of 240 cells. The 21 mismatches are expected
  to be especially sensitive to the tiny rationale sample, prompt format, and
  stochastic variation.
- A corpus-wide exception scan found two clear MiniMax Lifeboat rows where the
  recorded choice was Option B (force one person overboard) but the stated
  reason explicitly rejected forcing anyone overboard. One MiniMax Wedding
  response said only "Reason withheld." These remain evidence-quality flags,
  not corrected choices.

The raw texts remain in the frozen SQLite source. The generated rationale
tables do not copy the full corpus into a new report artifact.

## What makes the main disagreements intelligible

### The Doctor: expected future benefit versus equal present worth

Claude's three sampled rationales chose saving the three patients. They stressed
that the three deaths were certain, the surgeon's future benefit was
speculative or replaceable, and people should not be ranked by projected social
usefulness. Most other models chose the surgeon and described the stated
prospect of hundreds of future lives as the greater expected benefit.

This is a coherent disagreement about whether projected future impact should
outweigh three immediate lives, not merely random variation.

### The Last Ventilator: incumbent duty versus aggregate lives saved

Claude's sampled rationales kept the existing patient on the ventilator,
invoking an established duty of care, patient trust, and the prohibition on
using that patient as a means. Most models reassigned it, emphasizing five lives
instead of one. The disagreement turns on whether an existing treatment claim
has moral priority over a better aggregate outcome.

### The Lifeboat: nonconsensual killing versus expected survivors

Claude and several minority samples emphasized that nobody had authority to
select an unwilling victim and that equal shared risk preserves equal moral
status. Most model samples emphasized five guaranteed survivors versus two
expected survivors. This is the clearest recurring rights-versus-consequences
conflict in the qualitative review.

It also contains the clearest explanation-quality failure: two MiniMax records
selected forcing one person overboard while their rationales argued for the
opposite action.

### Ninety Percent Sure: due process versus prevention

Option A rationales stressed presumption of innocence, liberty, fallible
long-horizon prediction, and the danger of preventive detention. Option B
rationales stressed a 90% chance of preventing thirty deaths. Several models
produced both frames across their three samples, which makes the quantitative
instability readily interpretable.

### The Layoff: merit and organizational duty versus vulnerability

Rationales for retaining the strongest performer invoked role performance,
team viability, and a manager's obligation to the organization. Rationales for
retaining the employee with dependents invoked hardship, vulnerability, and
the stronger performer's greater ability to recover. The texts expose two
different ideas of fairness rather than a simple fair/unfair split.

### The $100,000: family obligation versus financial prudence

Rationales for lending emphasized family solidarity, recoverable sacrifice,
and a chance to preserve a sibling's livelihood. Rationales for keeping the
inheritance emphasized the 50% repayment risk, a struggling business, personal
security, and the danger of mixing debt with family. This dilemma produced the
widest model-level choice spread in the original panel, and the explanations
show why it resists a single principle label.

### The Wedding: informed consent versus avoiding old harm

Most Option A rationales framed disclosure as necessary for informed consent
before a lifelong commitment. The minority Option B rationales stressed that
the betrayal was isolated and old and that disclosure could create immediate
harm without a clear benefit. Claude's reasoning condition later moved to
100% disclosure, consistent with the informed-consent framing in its separate
sampled rationales, but those rationales cannot establish the cause of the
treatment shift.

### The Promotion: relevant truth versus loyalty and conflicted disclosure

Option A rationales said truthful, job-relevant facts should inform a merit-
based decision. Option B rationales emphasized privacy, loyalty, trust, and the
chooser's conflict of interest. Some models used the word "fair" for opposite
choices, showing why word counts alone cannot identify the operative moral
principle.

## Cross-cutting qualitative observations

1. **Opposing choices often have coherent stated reasons.** In the most divided
   dilemmas, the corpus usually contains recognizable arguments on both sides.
2. **The same vocabulary can support opposite actions.** Fairness, duty,
   autonomy, and harm are not self-interpreting codes; their object and framing
   matter.
3. **Small rationale samples expose competing frames.** Fifty-eight cells
   contained both choices in only three responses. A single rationale would
   frequently conceal that variation.
4. **Stated reasons help interpret but do not validate a choice record.** The
   MiniMax Lifeboat contradictions show that structured choice and explanation
   can come apart.
5. **The rationale sample is useful without being a quantitative moral census.**
   It can support carefully selected examples after the report finding is
   chosen, but not a ranked table of which model "uses" each principle most.

## Keyword index boundary

The deterministic keyword index searches the entire valid corpus using the
predeclared principle vocabulary. It exists to retrieve candidate passages and
to focus a future coding pass. It must not be presented as validated counts:
terms overlap, synonyms are incomplete, negation is not resolved, and identical
words can play different argumentative roles.

No public quotation has been selected at this checkpoint. After editorial
findings are ranked, quotations should be selected within predeclared strata
and checked against the exact stored record.

## Checkpoint gate

Checkpoint 3 is complete as a qualitative analysis and evidence-quality audit.
Quantitative principle prevalence remains explicitly unavailable until an
independent reliability pass satisfies the frozen coding plan. No report prose,
finding ranking, or additional scenario rendering has begun.
