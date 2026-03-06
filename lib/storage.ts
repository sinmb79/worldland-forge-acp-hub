import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const storageRoot = process.env.STORAGE_ROOT
  ? path.resolve(process.env.STORAGE_ROOT)
  : path.join(process.cwd(), "storage");

async function ensureDirectory(subdirectory: string) {
  const targetDirectory = path.join(storageRoot, subdirectory);
  await mkdir(targetDirectory, { recursive: true });
  return targetDirectory;
}

export async function storeTextArtifact(
  subdirectory: string,
  filenameStem: string,
  content: string,
) {
  const directory = await ensureDirectory(subdirectory);
  const safeName = filenameStem.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const filename = `${safeName || "artifact"}-${randomUUID()}.txt`;
  const absolutePath = path.join(directory, filename);
  await writeFile(absolutePath, content, "utf8");
  return path.relative(process.cwd(), absolutePath).replaceAll("\\", "/");
}

export async function storeUploadedFile(
  subdirectory: string,
  filenameStem: string,
  file: File,
) {
  const directory = await ensureDirectory(subdirectory);
  const extension = path.extname(file.name) || ".bin";
  const safeName = filenameStem.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const filename = `${safeName || "upload"}-${randomUUID()}${extension}`;
  const absolutePath = path.join(directory, filename);
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(absolutePath, buffer);
  return path.relative(process.cwd(), absolutePath).replaceAll("\\", "/");
}
