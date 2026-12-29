import { z } from "zod";
export const outlineFields = {
  title: z.string().trim().min(1).max(80),
  groups: z
    .array(
      z.object({
        name: z.string().min(1).max(50),
        points: z
          .array(
            z.object({
              name: z.string().min(1).max(70),
              detail: z.string().min(1).max(600),
              source: z.number().int().nonnegative(),
            }),
          )
          .min(1)
          .max(10),
      }),
    )
    .min(1)
    .max(10),
};
