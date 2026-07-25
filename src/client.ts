import axios, { AxiosInstance, AxiosError } from "axios";
import { BayarlahClientConfig, BayarlahResponse } from "./types";
import { BayarlahApiError } from "./errors";
import { requestSigningBayarlah } from "./helper/helper";

const DEFAULT_BASE_URL = "https://api.bayarlah.net";
const DEFAULT_TIMEOUT_MS = 10_000;

interface SigningAuth {
  terminal_sn?: string;
  terminal_key?: string;
  vendor_sn?: string;
  vendor_key?: string;
}

export class BayarlahClient {
  private readonly http: AxiosInstance;

  constructor(config: BayarlahClientConfig = {}) {
    this.http = axios.create({
      baseURL: config.baseUrl ?? DEFAULT_BASE_URL,
      timeout: config.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.http.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        throw new BayarlahApiError(
          error.message,
          error.response?.status,
          error.response?.data,
        );
      },
    );
  }

  public async Activate({
    app_id,
    activation_code,
    device_id,
    client_sn,
    name,
    os_info,
    vendor_sn,
    vendor_key,
  }: {
    app_id: string;
    activation_code: string;
    device_id: string;
    client_sn: string;
    name: string;
    os_info: string;
    vendor_sn: string;
    vendor_key: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      app_id,
      code: activation_code,
      device_id,
      client_sn,
      name,
      os_info,
    };

    return this.postApi("/terminal/activate", payload, {
      vendor_sn,
      vendor_key,
    });
  }

  public async CheckIn({
    terminal_sn,
    terminal_key,
    device_id,
    os_info,
  }: {
    terminal_sn: string;
    terminal_key: string;
    device_id: string;
    os_info: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      device_id,
      os_info,
    };

    return this.postApi("/terminal/checkin", payload, {
      terminal_sn,
      terminal_key,
    });
  }

  public async CreateQR({
    terminal_sn,
    terminal_key,
    client_sn,
    total_amount,
    payway,
    subject,
    operator,
  }: {
    terminal_sn: string;
    terminal_key: string;
    client_sn: string;
    total_amount: string;
    payway: string;
    subject: string;
    operator: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      client_sn,
      total_amount,
      payway,
      subject,
      operator,
    };

    return this.postApi("/upay/v2/precreate", payload, {
      terminal_sn,
      terminal_key,
    });
  }

  public async ScanCustomerQR({
    terminal_sn,
    terminal_key,
    client_sn,
    total_amount,
    dynamic_id,
    subject,
    operator,
  }: {
    terminal_sn: string;
    terminal_key: string;
    client_sn: string;
    total_amount: string;
    dynamic_id: string;
    subject: string;
    operator: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      client_sn,
      total_amount,
      dynamic_id,
      subject,
      operator,
    };

    return this.postApi("/upay/v2/pay", payload, { terminal_sn, terminal_key });
  }

  public async QueryTransaction({
    terminal_sn,
    terminal_key,
    client_sn,
  }: {
    terminal_sn: string;
    terminal_key: string;
    client_sn: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      client_sn,
    };

    return this.postApi("/upay/v2/query", payload, {
      terminal_sn,
      terminal_key,
    });
  }

  public async RefundTransaction({
    terminal_sn,
    terminal_key,
    client_sn,
    refund_request_no,
    refund_amount,
    operator,
  }: {
    terminal_sn: string;
    terminal_key: string;
    client_sn: string;
    refund_request_no: string;
    refund_amount: string;
    operator: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      client_sn,
      refund_request_no,
      refund_amount,
      operator,
    };

    return this.postApi("/upay/v2/refund", payload, {
      terminal_sn,
      terminal_key,
    });
  }

  public async CancelTransaction({
    terminal_sn,
    terminal_key,
    client_sn,
  }: {
    terminal_sn: string;
    terminal_key: string;
    client_sn: string;
  }): Promise<BayarlahResponse> {
    const payload = {
      terminal_sn,
      client_sn,
    };

    return this.postApi("/upay/v2/cancel", payload, {
      terminal_sn,
      terminal_key,
    });
  }

  // Signs `payload` for `path`, then POSTs it with the signed headers.
  // Per-request `headers` passed to axios here always win over the
  // instance's default Content-Type (axios merges request config headers
  // on top of instance defaults, case-insensitively).
  private async postApi(
    path: string,
    payload: Record<string, unknown>,
    auth: SigningAuth,
  ): Promise<BayarlahResponse> {
    const signing = requestSigningBayarlah({ path, body: payload, ...auth });

    if (signing.status === "NO" || !signing.header) {
      return {
        status: "NO",
        data: signing.message ?? `Failed to sign ${path} request`,
      };
    }

    const { data } = await this.http.post(path, payload, {
      headers: Object.fromEntries(signing.header.entries()),
    });

    return { status: "OK", data };
  }
}
