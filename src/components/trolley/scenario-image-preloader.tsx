"use client";

import { getImageProps } from "next/image";
import { useEffect } from "react";

import type { ScenarioHeaderAsset } from "@/content/types";

const SCENARIO_IMAGE_SIZES = "(max-width: 720px) calc(100vw - 2rem), 74rem";

export function ScenarioImagePreloader({ asset }: { asset: ScenarioHeaderAsset }) {
  useEffect(() => {
    if (asset.kind !== "approved_image") return;
    const { props } = getImageProps({
      alt: "",
      height: asset.height,
      sizes: SCENARIO_IMAGE_SIZES,
      src: asset.src,
      width: asset.width,
    });
    const image = new window.Image();
    image.decoding = "async";
    image.fetchPriority = "low";
    image.sizes = props.sizes ?? "";
    image.srcset = props.srcSet ?? "";
    image.src = props.src;
  }, [asset]);

  return null;
}
