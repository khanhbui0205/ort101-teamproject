import { API_BASE_URL } from "./base";

interface CloudinarySignatureResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export async function uploadEventImage(file: File, token: string): Promise<string> {
  const sigRes = await fetch(`${API_BASE_URL}/api/uploads/cloudinary-signature`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!sigRes.ok) {
    const errBody = (await sigRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || "Failed to initialize image upload");
  }

  const { signature, timestamp, apiKey, cloudName, folder } =
    (await sigRes.json()) as CloudinarySignatureResponse;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!uploadRes.ok) {
    const uploadErr = (await uploadRes.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(uploadErr.error?.message || "Cloudinary upload failed");
  }

  const data = (await uploadRes.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Cloudinary did not return an image URL");
  }

  return data.secure_url;
}

