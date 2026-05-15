export async function generateMotionControl({
  imageUrl,
  videoUrl,
  prompt,
  apiKey,
}: {
  imageUrl: string;
  videoUrl: string;
  prompt: string;
  apiKey: string;
}): Promise<any> {
  const uploadMedia = async (base64Data: string) => {
    if (!base64Data.startsWith('data:')) return base64Data;
    
    // Parse base64
    const match = base64Data.match(/^data:([^;]+);base64,(.*)$/);
    if (!match) throw new Error("Invalid base64 format");
    
    const mimeType = match[1];
    
    // Convert base64 to Blob
    const binaryStr = atob(match[2]);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    
    let ext = 'bin';
    if (mimeType.includes('jpeg')) ext = 'jpg';
    else if (mimeType.includes('png')) ext = 'png';
    else if (mimeType.includes('webp')) ext = 'webp';
    else if (mimeType.includes('mp4')) ext = 'mp4';
    else if (mimeType.includes('webm')) ext = 'webm';
    else if (mimeType.includes('quicktime')) ext = 'mov';

    const formData = new FormData();
    formData.append('file', blob, `media.${ext}`);

    const res = await fetch("https://tmpfiles.org/api/v1/upload", {
      method: "POST",
      body: formData
    });
    
    if (!res.ok) throw new Error(`Failed to upload media: ${res.status}`);
    
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      throw new Error(`tmpfiles.org invalid response: ${text.substring(0, 100)}...`);
    }
    
    if (data.status !== "success" || !data.data || !data.data.url) {
      throw new Error(`tmpfiles.org upload failed: ${JSON.stringify(data)}`);
    }
    
    return data.data.url.replace('http://', 'https://').replace('tmpfiles.org/', 'tmpfiles.org/dl/');
  };

  const hostedImageUrl = await uploadMedia(imageUrl);
  const hostedVideoUrl = await uploadMedia(videoUrl);

  const response = await fetch("https://api.magnific.com/v1/ai/video/kling-v2-6-motion-control-std", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-magnific-api-key": apiKey,
    },
    body: JSON.stringify({
      image_url: hostedImageUrl,
      video_url: hostedVideoUrl,
      prompt: prompt || undefined,
      character_orientation: "video",
      cfg_scale: 0.5,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    let errorData = null;
    try {
      errorData = JSON.parse(errorText);
    } catch {
      // Not JSON
    }
    
    console.error("API Error:", errorData || errorText);
    if (errorData?.problem?.invalid_params) {
      const details = errorData.problem.invalid_params.map((p: any) => p.reason).join(", ");
      throw new Error(`Validation Error: ${details}`);
    }
    const errorMessage = errorData?.message || errorData?.error || errorData?.detail || errorData?.rawError || errorText || `API responded with status ${response.status}`;
    throw new Error(`Magnific API Error: ${errorMessage}`);
  }

  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`Invalid JSON response: ${text.substring(0, 100)}...`);
  }
}
