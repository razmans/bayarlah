import { createHash } from "node:crypto";

export function requestSigningBayarlah({
  path,
  body,
  terminal_sn,
  terminal_key,
  vendor_sn,
  vendor_key,
}: {
  path: string;
  body: Record<string, unknown>;
  terminal_sn?: string;
  terminal_key?: string;
  vendor_sn?: string;
  vendor_key?: string;
}): { status: "OK" | "NO"; header?: Headers; message?: string } {
  const isActivate = path.includes("/terminal/activate");

  const sn = isActivate ? vendor_sn : terminal_sn;
  const key = isActivate ? vendor_key : terminal_key;

  if (!sn || !key) {
    return {
      status: "NO",
      message:
        "Missing sn/key. Set vendor_sn + vendor_key (for activate) or run Activate/Check-in first to populate terminal_sn + terminal_key.",
    };
  }

  const rawBody = JSON.stringify(body);
  const resolvedBody = rawBody;

  const sign = createHash("md5")
    .update(resolvedBody + key, "utf8")
    .digest("hex")
    .toUpperCase();

  const authHeader: Headers = new Headers();
  authHeader.set("Authorization", sn + " " + sign);
  authHeader.set("Content-Type", "application/json");

  return { status: "OK", header: authHeader };
}
