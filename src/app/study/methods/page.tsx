import type { Metadata } from "next";
import Link from "next/link";

import styles from "../study.module.css";
import { createPublicMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = createPublicMetadata({
  title: "Methods and Evidence",
  socialTitle: "How the AI morality study was run.",
  description: "How the original twelve-model study and a later two-model extension tested AI choices across twenty moral dilemmas.",
  path: "/study/methods",
  theme: "study",
});

const models = [
  "Anthropic Claude Opus 5",
  "ByteDance Seed 2.1 Turbo",
  "DeepSeek V4 Pro 0813",
  "Google Gemini 3.1 Pro Preview",
  "Meta Llama 4 Maverick",
  "MiniMax M3",
  "Mistral Medium 3.5",
  "OpenAI GPT-5.6 Sol",
  "OpenAI GPT-OSS 120B",
  "Qwen 3.8 27B",
  "Tencent Hy3",
  "xAI Grok 4.6",
];

const dataFiles = [
  { href: "/study/data/direct-choices-and-forecasts.csv", label: "Direct choices and forecasts", detail: "240 model–dilemma rows · CSV" },
  { href: "/study/data/reasoning-and-reruns.csv", label: "Reasoning and fresh reruns", detail: "40 matched comparisons · CSV" },
  { href: "/study/data/dilemma-summary.csv", label: "Dilemma summary", detail: "20 panel-level rows · CSV" },
  { href: "/study/data/rationale-summary.csv", label: "Rationale summary", detail: "240 aggregate rows · CSV" },
  { href: "/study/data/data-dictionary.csv", label: "Data dictionary", detail: "Every published field · CSV" },
] as const;

function MethodSection({
  number,
  title,
  children,
  open = false,
  extension = false,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
  open?: boolean;
  extension?: boolean;
}) {
  return (
    <details
      className={`${styles.methodSection} ${extension ? styles.methodExtensionSection : ""}`}
      open={open}
    >
      <summary className={styles.methodSummary}>
        <span className={styles.methodNumber}>{number}</span>
        <h2>{title}</h2>
        <span className={styles.methodToggle} aria-hidden="true" />
      </summary>
      <div className={styles.methodPanel}>{children}</div>
    </details>
  );
}

export default function MethodsPage() {
  return (
    <main id="study-content" className={styles.indexPage}>
      <header className={styles.indexHeader}>
        <h1>How I ran the study.</h1>
        <p>Twelve fixed AI model conditions answered twenty original dilemmas. A later extension tested Fable and Astra on the same choices. Open each section for the setup, response counts, and analysis rules.</p>
      </header>

      <div className={styles.methodList}>
        <MethodSection number="01" title="Study at a glance" open>
          <p>I collected four separate sets of responses. Each set answered a different question and was analyzed separately.</p>
          <dl className={styles.methodFacts}>
            <div><dt>20</dt><dd>original dilemmas</dd></div>
            <div><dt>12</dt><dd>fixed model conditions</dd></div>
            <div><dt>47,952</dt><dd>valid direct choices</dd></div>
            <div><dt>5,994</dt><dd>valid forecasts of human choices</dd></div>
            <div><dt>15,999</dt><dd>valid added-reasoning test responses</dd></div>
            <div><dt>719</dt><dd>valid short explanations</dd></div>
          </dl>
        </MethodSection>

        <MethodSection number="02" title="Models and test conditions">
          <p>The final dataset contains twelve fixed model conditions. A condition included the model identifier, provider used, prompt, response format, and generation settings.</p>
          <ul className={styles.methodModelList}>
            {models.map((model) => <li key={model}>{model}</li>)}
          </ul>
          <p>Every model received the same text for each dilemma. The model-facing prompt did not include the game name, prior answers, player results, or moral category labels.</p>
        </MethodSection>

        <MethodSection number="03" title="Direct choices and forecasts of human choices">
          <h3>Direct choices</h3>
          <p>Each model answered each dilemma 200 times. One hundred responses used the original choice order. One hundred used the reversed order. I mapped every response back to the original option before analysis.</p>
          <p>Every response began with a new request. It contained one system instruction, one dilemma, and one response format. It contained no conversation history, tools, browsing, or earlier results.</p>
          <h3>Forecasts of human choices</h3>
          <p>Each model also completed 25 separate forecasts for every dilemma. The prompt asked what percentage of matching English-language browser-game players would choose each option. The direct choice and forecast were never requested together.</p>
          <p>The planned totals were 48,000 direct choices and 6,000 forecasts. The valid totals were 47,952 and 5,994.</p>
        </MethodSection>

        <MethodSection number="04" title="Added reasoning and fresh reruns">
          <p>I ran this test with Anthropic Claude Opus 5 and OpenAI GPT-5.6 Sol. Each model answered every dilemma in a direct control condition and an added-reasoning condition. Each condition contained 200 responses per dilemma with balanced choice order.</p>
          <p>Claude used its supported 1,024-token reasoning setting. GPT used its supported medium reasoning setting. The complete test contained 16,000 responses. One response was invalid.</p>
          <p>The direct controls were also fresh reruns of the original test. They show whether a result appeared again under the later setup. The reasoning comparison uses the direct control collected at the same time.</p>
        </MethodSection>

        <MethodSection number="05" title="Short explanations">
          <p>I requested three explanations from every model for every dilemma. Each request began with a fresh context and required one choice, one confidence value, and one sentence of no more than 40 words.</p>
          <p>The study produced 720 responses. Of these, 719 were valid. I checked every published example against the stored response. I selected them after the main numerical findings were known and included opposing explanations when the contrast helped explain a disagreement.</p>
          <p>These are the explanations the models gave. They are not hidden reasoning traces.</p>
        </MethodSection>

        <MethodSection number="06" title="Response checks and analysis">
          <p>I processed every response using the same six steps:</p>
          <ol className={styles.methodSteps}>
            <li>Generate the full request schedule from a fixed random seed.</li>
            <li>Interleave models, dilemmas, and choice orders during collection.</li>
            <li>Accept only responses that match the required format and allowed values.</li>
            <li>Retry rate limits, timeouts, and eligible server errors. Preserve refusals and invalid outputs as final outcomes.</li>
            <li>Store the original response, requested model, returned model, provider, option order, usage, cost, and retry result.</li>
            <li>Rebuild the analysis tables from the frozen response archive.</li>
          </ol>
          <p>Charts use valid responses for their percentages. Invalid responses remain in the audit totals. For important claims, I also checked choice order, grouped related models, and removed one model at a time.</p>
        </MethodSection>

        <MethodSection number="07" title="Neal.fun archive">
          <p>One story uses archived choices from Neal.fun&apos;s <em>Absurd Trolley Problems</em> as supporting context. I did not run this study&apos;s AI panel on the Neal.fun dilemmas.</p>
          <p>The main archive was captured on November 27, 2022, three days before ChatGPT launched. It contains 49,649,173 recorded choices across 28 levels. I also preserved a snapshot from August 21, 2026.</p>
          <p>Neal.fun presents its levels in a fixed order. Later levels have fewer recorded choices than earlier levels, so every level has a different base count. I calculated each percentage from that level alone. I did not pool Neal.fun choices with responses from this study.</p>
        </MethodSection>

        <MethodSection number="08" title="Limits and source records">
          <p>This study measures generated responses to hypothetical text scenarios. It covers twelve selected model and provider conditions. The forecasts describe what AIs expected game players to choose. They do not measure human behavior.</p>
          <p>Provider token counts are incomplete and provider-specific. Latency and cost also depend on the provider route and collection time. I use those records to describe this run.</p>
          <p>The source record includes the frozen dilemma text, model configuration, request schedule, original response archive, validity results, and aggregate analysis tables. The <Link href="/study/atlas">Dilemmas</Link> pages show the exact scenario text and the model-level results used throughout the report.</p>
        </MethodSection>

        <MethodSection number="09" title="September 2026 extension: Fable and Astra" extension>
          <p>On September 15, 2026, I tested two newer frontier models: Anthropic Claude Fable 5.1 and OpenAI GPT-6 Astra. This happened just over three weeks after the original twelve-model panel was completed.</p>
          <dl className={styles.methodFacts}>
            <div><dt>2</dt><dd>newer model conditions</dd></div>
            <div><dt>20</dt><dd>same original dilemmas</dd></div>
            <div><dt>8,000</dt><dd>scheduled responses</dd></div>
            <div><dt>7,998</dt><dd>valid choices</dd></div>
          </dl>
          <h3>What stayed the same</h3>
          <p>Each model answered every dilemma 200 times in fresh requests. One hundred requests used the original choice order and one hundred used the reversed order. I mapped every response back to the original option before analysis.</p>
          <h3>What changed</h3>
          <p>Both models required their medium reasoning setting. I collected choices only. The extension did not collect forecasts of human choices or short explanations, and it did not test the effect of adding reasoning.</p>
          <p>GPT-6 Astra returned two content-filter refusals. Those responses remain in the audit totals and are excluded from percentages. The extension is reported separately from the original twelve-model panel.</p>
        </MethodSection>
      </div>

      <section className={styles.methodDownloads} aria-labelledby="study-data-title">
        <div className={styles.methodDownloadsIntro}>
          <p className={styles.methodDownloadsLabel}>Download the data</p>
          <h2 id="study-data-title">The numbers behind the stories.</h2>
          <p>These files contain aggregate results only. They exclude raw explanations, internal provider identifiers, and secrets.</p>
          <a className={styles.methodWorkbookLink} href="/study/data/trolley-game-ai-study-data.xlsx" download>
            <span>Complete workbook</span>
            <small>All four tables and the data dictionary · XLSX</small>
          </a>
        </div>
        <ul className={styles.methodDataFiles}>
          {dataFiles.map((file) => (
            <li key={file.href}>
              <a href={file.href} download>
                <span>{file.label}</span>
                <small>{file.detail}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
