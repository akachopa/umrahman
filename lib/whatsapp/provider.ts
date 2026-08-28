export interface WhatsAppMessage {
  to: string;
  template: string;
  text: string;
}

export interface WhatsAppProvider {
  send(message: WhatsAppMessage): Promise<{ ok: boolean; id?: string }>;
}

export class LogWhatsAppProvider implements WhatsAppProvider {
  async send(message: WhatsAppMessage) {
    console.log("[whatsapp]", message.to, message.template, message.text.slice(0, 80));
    return { ok: true, id: `wa_${Date.now()}` };
  }
}

export function getWhatsAppProvider(): WhatsAppProvider {
  return new LogWhatsAppProvider();
}
