export interface ChargeRequest {
  invoiceNo: string;
  amount: number;
  method: "va" | "qris" | "gateway";
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface ChargeResult {
  provider: string;
  reference: string;
  status: "pending" | "paid" | "expired" | "failed";
  vaNumber?: string;
  qrisUrl?: string;
  redirectUrl?: string;
}

export interface PaymentGateway {
  name: string;
  charge(req: ChargeRequest): Promise<ChargeResult>;
  verifyWebhook(payload: unknown, signature: string): Promise<ChargeResult>;
}

export class ManualGateway implements PaymentGateway {
  name = "manual";
  async charge(req: ChargeRequest): Promise<ChargeResult> {
    return {
      provider: this.name,
      reference: `MAN-${req.invoiceNo}`,
      status: "pending",
    };
  }
  async verifyWebhook(): Promise<ChargeResult> {
    throw new Error("Manual gateway has no webhook");
  }
}

export function getPaymentGateway(): PaymentGateway {
  const provider = process.env.PAYMENT_PROVIDER ?? "manual";
  if (provider === "manual") return new ManualGateway();
  return new ManualGateway();
}
