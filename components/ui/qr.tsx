"use client";

import { QRCodeSVG } from "qrcode.react";

export function Qr({ value, size = 140 }: { value: string; size?: number }) {
  return <QRCodeSVG value={value} size={size} />;
}
