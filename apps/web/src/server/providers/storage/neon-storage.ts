import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * Neon Object Storage (S3-compatible, branch-scoped)
 * Per `neon-object-storage` skill:
 * - Reads AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION from env.
 * - `forcePathStyle: true` is REQUIRED for Neon Object Storage.
 */

export const NEON_BUCKET = "uploads";

export function isNeonStorageConfigured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3 &&
      process.env.AWS_REGION
  );
}

let cachedClient: S3Client | null = null;

export function getNeonS3Client(): S3Client | null {
  if (!isNeonStorageConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new S3Client({
      region: process.env.AWS_REGION,
      endpoint: process.env.AWS_ENDPOINT_URL_S3,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
  }
  return cachedClient;
}

export async function uploadObject(params: {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType: string;
}) {
  const s3 = getNeonS3Client();
  if (!s3) throw new Error("Neon Object Storage not configured");
  await s3.send(
    new PutObjectCommand({
      Bucket: NEON_BUCKET,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
    })
  );
  return { bucket: NEON_BUCKET, key: params.key };
}

export async function getPresignedDownloadUrl(key: string, expiresIn = 3600): Promise<string> {
  const s3 = getNeonS3Client();
  if (!s3) throw new Error("Neon Object Storage not configured");
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: NEON_BUCKET, Key: key }),
    { expiresIn }
  );
}

export async function listObjects(prefix = "") {
  const s3 = getNeonS3Client();
  if (!s3) throw new Error("Neon Object Storage not configured");
  const res = await s3.send(
    new ListObjectsV2Command({
      Bucket: NEON_BUCKET,
      Prefix: prefix,
      MaxKeys: 50,
    })
  );
  return (res.Contents ?? []).map((obj) => ({
    key: obj.Key ?? "",
    size: obj.Size ?? 0,
    lastModified: obj.LastModified?.toISOString() ?? null,
  }));
}

export async function deleteObject(key: string) {
  const s3 = getNeonS3Client();
  if (!s3) throw new Error("Neon Object Storage not configured");
  await s3.send(
    new DeleteObjectCommand({
      Bucket: NEON_BUCKET,
      Key: key,
    })
  );
}
