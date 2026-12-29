export type Context = {
  signal?: AbortSignal;
  progress?: (message: string) => void;
  fetch?: typeof fetch;
};

// Sync skills stay synchronous for rendering. I/O skills explicitly return promises.
export function defineSkill<const Name extends string, C, I, O>(
  id: Name,
  config: C,
  execute: (input: I, config: Readonly<C>, context: Context) => O,
) {
  return {
    id,
    config,
    run(input: I, context: Context = {}): O {
      context.signal?.throwIfAborted();
      return execute(input, config, context);
    },
  };
}
