import type { MapModel, Mastery } from "../../core/types.ts";
export type Format = "svg" | "png" | "pdf";
export type Drawing = { svg: string; width: number; height: number };
export type Input = {
  title: string;
  model: MapModel;
  mastery: Mastery;
  format: Format;
  raster?: (drawing: Drawing) => Promise<Blob>;
};
export type Output = Promise<{ blob: Blob; filename: string }>;
