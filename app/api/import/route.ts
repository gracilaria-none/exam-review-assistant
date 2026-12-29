import { proxy } from "../../../skills/link-import/proxy.ts";
export async function POST(request: Request) {
  return proxy(request);
}
