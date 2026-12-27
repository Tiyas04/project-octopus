import crypto from "crypto";
import { serverEnv } from "@/server/env";

export interface UploadSignatureResult {
  mode: "live" | "demo";
  cloudName: string;
  apiKey?: string;
  timestamp: number;
  folder: string;
  signature?: string;
  message: string;
}

export function createCloudinaryUploadSignature(userId: string): UploadSignatureResult {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `dayspace/${userId}/memories`;

  if (!serverEnv.isCloudinaryConfigured) {
    return {
      mode: "demo",
      cloudName: "demo",
      timestamp,
      folder,
      message:
        "Cloudinary keys are not yet configured in .env.local. Memory uploads run in local preview mode.",
    };
  }

  const secret = process.env.CLOUDINARY_API_SECRET ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY ?? "";
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${paramsToSign}${secret}`)
    .digest("hex");

  return {
    mode: "live",
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
    message: "Signed upload authorization generated.",
  };
}
