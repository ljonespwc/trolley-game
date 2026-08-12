import Image from "next/image";
import type { CSSProperties } from "react";

import type {
  ApprovedScenarioAsset,
  ScenarioCrop,
  ScenarioHeaderAsset,
} from "@/content/types";

import styles from "./trolley.module.css";

function cropPosition(asset: ApprovedScenarioAsset, crop: ScenarioCrop) {
  const horizontalOverflow = asset.width - crop.width;
  const verticalOverflow = asset.height - crop.height;
  const x = horizontalOverflow > 0 ? (crop.x / horizontalOverflow) * 100 : 50;
  const y = verticalOverflow > 0 ? (crop.y / verticalOverflow) * 100 : 50;
  return `${x.toFixed(2)}% ${y.toFixed(2)}%`;
}

export function ScenarioHeader({
  asset,
  loading = "lazy",
}: {
  asset: ScenarioHeaderAsset;
  loading?: "eager" | "lazy";
}) {
  if (asset.kind === "approved_image") {
    const cropStyles = {
      "--scenario-crop-16-9": cropPosition(asset, asset.safeCrops["16:9"]),
      "--scenario-crop-4-3": cropPosition(asset, asset.safeCrops["4:3"]),
      "--scenario-crop-1-1": cropPosition(asset, asset.safeCrops["1:1"]),
    } as CSSProperties;

    return (
      <div
        aria-label={asset.altText}
        className={styles.scenarioHeader}
        data-asset-id={asset.assetId}
        data-asset-kind="approved_image"
        role="img"
        style={cropStyles}
      >
        <Image
          alt=""
          className={styles.scenarioImage}
          height={asset.height}
          loading={loading}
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
