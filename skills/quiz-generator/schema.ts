import { z } from "zod";
export const quizSchema = z
  .array(
    z.object({
      pointIndex: z.number().int().nonnegative(),
      text: z.string().min(1).max(400),
      options: z.array(z.string().min(1).max(220)).length(4),
      answer: z.number().int().min(0).max(3),
      reason: z.string().min(1).max(400),
    }),
  )
  .max(10)
  .catch([]);
