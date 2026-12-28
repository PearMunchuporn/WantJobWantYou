import { useEffect, useSyncExternalStore } from "react";
import { authApi, authFile } from "./api";

const MAX_SIZE = 5 * 1024 * 1024;
const SIDE = 400;
const TYPES = ["image/jpeg", "image/png"];

let owner = 0;
let url = "";
let change = 0;
const listeners = new Set<() => void>();

function show(blob: Blob | null) {
  if (url) URL.revokeObjectURL(url);
  url = blob?.size ? URL.createObjectURL(blob) : "";
  change += 1;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

async function load(userId: number) {
  if (owner === userId) return;
  owner = userId;
  show(null);
  if (!userId) return;
  const started = change;
  try {
    const blob = await authFile("/profile/picture");
    if (started === change) show(blob);
  } catch {
    if (started === change) owner = 0;
  }
}

export function usePicture(userId: number) {
  const current = useSyncExternalStore(
    subscribe,
    () => url,
    () => "",
  );
  useEffect(() => {
    load(userId);
  }, [userId]);
  return current;
}

export function pictureError(file: File) {
  if (!TYPES.includes(file.type)) return "The picture must be JPG or PNG.";
  if (file.size > MAX_SIZE) return "The picture must be 5 MB or smaller.";
  return "";
}

async function shrink(file: File): Promise<Blob | null> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return null;
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const side = Math.min(image.width, image.height);
  const left = (image.width - side) / 2;
  const top = (image.height - side) / 2;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, SIDE, SIDE);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, left, top, side, side, 0, 0, SIDE, SIDE);
  image.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
}

export async function savePicture(file: File) {
  const small = await shrink(file);
  if (!small) return "This picture could not be opened. Please choose another one.";
  const body = new FormData();
  body.append("file", small, "picture.jpg");
  await authApi("/profile/picture", { method: "PUT", body });
  show(small);
  return "";
}

export async function removePicture() {
  await authApi("/profile/picture", { method: "DELETE" });
  show(null);
}