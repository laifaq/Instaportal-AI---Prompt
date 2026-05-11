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
    const res = await fetch("/api/media", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "x-origin": window.location.origin
      },
      body: JSON.stringify({ base64: base64Data }),
    });
    if (!res.ok) throw new Error("Failed to upload media");
    const data = await res.json();
    return data.url;
  };

  const hostedImageUrl = await uploadMedia(imageUrl);
  const hostedVideoUrl = await uploadMedia(videoUrl);

  const response = await fetch("/api/magnific/motion-control", {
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
      // webhook_url is optional
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    console.error("API Error:", errorData);
    if (errorData?.problem?.invalid_params) {
      const details = errorData.problem.invalid_params.map((p: any) => p.reason).join(", ");
      throw new Error(`Validation Error: ${details}`);
    }
    throw new Error(errorData?.message || `API responded with status ${response.status}`);
  }

  return response.json();
}
