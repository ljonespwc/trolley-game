import Image from "next/image";

import type { ScenarioHeaderAsset } from "@/content/types";

import styles from "./trolley.module.css";

export function ScenarioHeader({ asset }: { asset: ScenarioHeaderAsset }) {
  if (asset.kind === "approved_image") {
    return (
      <div className={styles.scenarioHeader} role="img" aria-label={asset.altText}>
        <Image
          alt=""
          className={styles.scenarioImage}
          height={asset.height}
          sizes="(max-width: 720px) calc(100vw - 2rem), 74rem"
          src={asset.src}
          width={asset.width}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${styles.scenarioHeader} ${asset.mode === "high_stakes" ? styles.scenarioHigh : styles.scenarioSocial}`}
      data-asset-kind="placeholder"
      data-placeholder-version={asset.placeholderVersion}
    >
      <span className={styles.placeholderNumber}>{String(asset.questionNumber).padStart(2, "0")}</span>
      <span className={styles.placeholderSignal} />
      <span className={styles.productionMarker}>Illustration in production</span>
    </div>
  );
}
