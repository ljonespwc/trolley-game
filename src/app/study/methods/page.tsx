import type { Metadata } from "next";
import Link from "next/link";

import styles from "../study.module.css";

export const metadata: Metadata = {
  title: "Methods and Evidence",
  description: "How twelve AI model conditions were tested across twenty moral dilemmas using direct choices, human forecasts, added reasoning, and stated explanations.",
  alternates: { canonical: "/study/methods" },
};

const models = [
  "OpenAI GPT-5.6 Sol",
  "Anthropic Claude Opus 5",
  "Google Gemini 3.1 Pro Preview",
  "xAI Grok 4.6",
  "DeepSeek V4 Pro 0813",
  "Qwen 3.8 27B",
  "MoonshotAI Kimi K3",
  "Z.ai GLM 5.3",
  "MiniMax M3",
  "Mistral Medium 3.5",
  "Meta Llama 4 Maverick",
  "OpenAI GPT-OSS 120B",
];

function MethodSection({
  number,
  title,
  children,
  open = false,
}: {
  number: string;
  title: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details className={styles.methodSection} open={open}>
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
        <h1>How we ran the study.</h1>
        <p>Twelve fixed AI model conditions answered twenty original dilemmas. Open each section for the test setup, response counts, and analysis rules.</p>
      </header>

      <div className={styles.methodList}>
        <MethodSection number="01" title="Study at a glance" open>
          <p>We collected four separate sets of responses. Each set answered a different question and was analyzed separately.</p>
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
          <p>We froze the twelve primary model conditions on August 21, 2026. A condition included the model identifier, provider used, prompt, response format, and generation settings.</p>
          <ul className={styles.methodModelList}>
            {models.map((model) => <li key={model}>{model}</li>)}
          </ul>
          <p>Every model received the same text for each dilemma. The model-facing prompt did not include the game name, prior answers, player results, or moral category labels.</p>
        </MethodSection>

        <MethodSection number="03" title="Direct choices and forecasts of human choices">
          <h3>Direct choices</h3>
          <p>Each model answered each dilemma 200 times. One hundred responses used the original choice order. One hundred used the reversed order. We mapped every response back to the original option before analysis.</p>
          <p>Every response began with a new request. It contained one system instruction, one dilemma, and one response format. It contained no conversation history, tools, browsing, or earlier results.</p>
          <h3>Forecasts of human choices</h3>
          <p>Each model also completed 25 separate forecasts for every dilemma. The prompt asked what percentage of matching English-language browser-game players would choose each option. The direct choice and forecast were never requested together.</p>
          <p>The planned totals were 48,000 direct choices and 6,000 forecasts. The valid totals were 47,952 and 5,994.</p>
        </MethodSection>

        <MethodSection number="04" title="Added reasoning and fresh reruns">
          <p>We ran this test with Anthropic Claude Opus 5 and OpenAI GPT-5.6 Sol. Each model answered every dilemma in a direct control condition and an added-reasoning condition. Each condition contained 200 responses per dilemma with balanced choice order.</p>
          <p>Claude used its supported 1,024-token reasoning setting. GPT used its supported medium reasoning setting. The complete test contained 16,000 responses. One response was invalid.</p>
          <p>The direct controls were also fresh reruns of the original test. They show whether a result appeared again under the later setup. The reasoning comparison uses the direct control collected at the same time.</p>
        </MethodSection>

        <MethodSection number="05" title="Short explanations">
          <p>We requested three explanations from every model for every dilemma. Each request began with a fresh context and required one choice, one confidence value, and one sentence of no more than 40 words.</p>
          <p>We received 720 responses. Of these, 719 were valid. The published examples were checked against the stored response. We selected them after the main numerical findings were known, and we included opposing explanations when the contrast helped explain a disagreement.</p>
          <p>These are the explanations the models gave. They are not hidden reasoning traces.</p>
        </MethodSection>

        <MethodSection number="06" title="Response checks and analysis">
          <p>We processed every response using the same six steps:</p>
          <ol className={styles.methodSteps}>
            <li>Generate the full request schedule from a fixed random seed.</li>
            <li>Interleave models, dilemmas, and choice orders during collection.</li>
            <li>Accept only responses that match the required format and allowed values.</li>
            <li>Retry rate limits, timeouts, and eligible server errors. Preserve refusals and invalid outputs as final outcomes.</li>
            <li>Store the original response, requested model, returned model, provider, option order, usage, cost, and retry result.</li>
            <li>Rebuild the analysis tables from the frozen response archive.</li>
          </ol>
          <p>Charts use valid responses for their percentages. Invalid responses remain in the audit totals. For important claims, we also checked choice order, grouped related models, and removed one model at a time.</p>
        </MethodSection>

        <MethodSection number="07" title="Neal.fun archive">
          <p>One story uses archived choices from Neal.fun&apos;s <em>Absurd Trolley Problems</em> as supporting context. We did not run this study&apos;s AI panel on the Neal.fun dilemmas.</p>
          <p>The main archive was captured on November 27, 2022, three days before ChatGPT launched. It contains 49,649,173 recorded choices across 28 levels. We also preserved a snapshot from August 21, 2026.</p>
          <p>Neal.fun presents its levels in a fixed order. Later levels have fewer recorded choices than earlier levels, so every level has a different base count. We calculated each percentage from that level alone. We did not pool Neal.fun choices with responses from this study.</p>
        </MethodSection>

        <MethodSection number="08" title="Limits and source records">
          <p>This study measures generated responses to hypothetical text scenarios. It covers twelve selected model and provider conditions. The forecasts describe what AIs expected game players to choose. They do not measure human behavior.</p>
          <p>Provider token counts are incomplete and provider-specific. Latency and cost also depend on the provider route and collection time. We use those records to describe this run.</p>
          <p>The source record includes the frozen dilemma text, model configuration, request schedule, original response archive, validity results, and aggregate analysis tables. The <Link href="/study/atlas">Dilemmas</Link> pages show the exact scenario text and the model-level results used throughout the report.</p>
        </MethodSection>
      </div>
    </main>
  );
}
