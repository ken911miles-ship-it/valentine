import { GridFSBucket, ObjectId } from "mongodb";
import { getClientPromise } from "./mongodb";

const DB_NAME = "valentine";
const BUCKET_NAME = "images";
const TTL_DAYS = 7;

async function getBucket(): Promise<GridFSBucket> {
  const client = await getClientPromise();
  const db = client.db(DB_NAME);
  return new GridFSBucket(db, { bucketName: BUCKET_NAME });
}

export async function uploadEncryptedImage(
  data: Buffer,
  contentType: string
): Promise<string> {
  const bucket = await getBucket();
  const expiresAt = new Date(Date.now() + TTL_DAYS * 24 * 60 * 60 * 1000);

  const uploadStream = bucket.openUploadStream(`encrypted-${Date.now()}`, {
    metadata: {
      contentType,
      expiresAt,
      encrypted: true,
    },
  });

  return new Promise((resolve, reject) => {
    uploadStream.on("error", reject);
    uploadStream.on("finish", () => {
      resolve(uploadStream.id.toString());
    });
    uploadStream.end(data);
  });
}

export async function downloadEncryptedImage(
  id: string
): Promise<{ data: Buffer; contentType: string } | null> {
  const bucket = await getBucket();

  try {
    const objectId = new ObjectId(id);

    // Check if file exists and get metadata
    const files = await bucket.find({ _id: objectId }).toArray();
    if (files.length === 0) {
      return null;
    }

    const file = files[0];
    const contentType = file.metadata?.contentType || "application/octet-stream";

    // Download file
    const downloadStream = bucket.openDownloadStream(objectId);
    const chunks: Buffer[] = [];

    return new Promise((resolve, reject) => {
      downloadStream.on("data", (chunk) => chunks.push(chunk));
      downloadStream.on("error", reject);
      downloadStream.on("end", () => {
        resolve({
          data: Buffer.concat(chunks),
          contentType,
        });
      });
    });
  } catch {
    // Invalid ObjectId format
    return null;
  }
}

export async function ensureTTLIndex(): Promise<void> {
  const client = await getClientPromise();
  const db = client.db(DB_NAME);
  const collection = db.collection(`${BUCKET_NAME}.files`);

  // Create TTL index on metadata.expiresAt
  await collection.createIndex(
    { "metadata.expiresAt": 1 },
    { expireAfterSeconds: 0 }
  );
}
