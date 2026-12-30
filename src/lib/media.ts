import { supabase } from "@/integrations/supabase/client";
import { validateOutroDuration } from "./campaign-rules";
export async function uploadMedia(bucket: string, userId: string, file: File) {
  const ext =
    file.name
      .split(".")
      .pop()
      ?.replace(/[^a-zA-Z0-9]/g, "")
      .toLowerCase() || "bin";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Could not upload ${file.name}. ${error.message}`);
  return path;
}
export async function mediaUrl(bucket: string, path: string | null) {
  if (!path) return null;
  if (path.startsWith("https://")) return path;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  if (error) throw new Error("This media could not be opened.");
  return data.signedUrl;
}
export async function checkOutro(file: File) {
  if (!file.type.startsWith("video/")) throw new Error("Choose a video file for the outro.");
  const url = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        try {
          validateOutroDuration(video.duration);
          resolve();
        } catch (e) {
          reject(e);
        }
        video.removeAttribute("src");
        video.load();
      };
      video.onerror = () =>
        reject(new Error("This video could not be read. Choose an MP4 or WebM video."));
      video.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
