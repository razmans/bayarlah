export interface BayarlahClientConfig {
  baseUrl?: string;
  timeoutMs?: number;
}

export interface BayarlahResponse {
  status: "OK" | "NO";
  data: any;
}
