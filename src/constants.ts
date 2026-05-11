export const CAMERA_PRESETS = [
  {
    id: "iphone",
    name: "Amateur Smartphone (iPhone 15 Pro Max)",
    details: "24mm, f/1.8, ISO 100, computational HDR, slight lens flare, natural skin grain, mobile sensor aesthetic",
  },
  {
    id: "sony",
    name: "Sony A7IV | 35mm f/1.4",
    details: "Sharp focus on product, creamy bokeh (f/1.4), professional lifestyle photography, 35mm wide-angle realism",
  },
  {
    id: "canon",
    name: "Canon EOS R5 | 85mm f/1.2",
    details: "Extreme depth of field, compressed background, perfect for close-up beauty/skincare portraits",
  },
  {
    id: "fuji",
    name: "Fujifilm X100VI",
    details: "Film simulation (Classic Chrome), 23mm fixed lens, vintage color grading, high micro-contrast",
  },
  {
    id: "gopro",
    name: "GoPro Hero 12",
    details: "16mm ultra-wide, action POV, high dynamic range, sharp corners, fisheye distortion",
  },
  {
    id: "leica",
    name: "Leica M11",
    details: "Documentary style, deep blacks, high clarity, rangefinder aesthetic, manual focus feel",
  },
  {
    id: "blackmagic",
    name: "Blackmagic Pocket 6K",
    details: "16:9 cinematic frame, log-C color profile, soft highlight roll-off, film grain",
  },
  {
    id: "cctv",
    name: "CCTV/Security Cam",
    details: "480p grainy texture, timestamp overlay, high-angle surveillance look, low dynamic range",
  },
  {
    id: "disposable",
    name: "Disposable Camera",
    details: "Heavy grain, harsh flash-on-camera, 90s color shift, red-eye effect, vignette",
  },
  {
    id: "polaroid",
    name: "Polaroid Instax",
    details: "Instant film texture, chemical color leak, soft focus, white border, high contrast",
  },
];

export const LOCATIONS = {
  Home: [
    "Aesthetic Kitchen", "Sun-drenched Bedroom", "Minimalist Living Room", "Cozy Reading Nook", "Modern Bathroom",
    "Cluttered Vanity Desk", "Morning Breakfast Table", "Unmade Bed with White Linens", "Walk-in Closet", "Home Office Desk",
    "Laundry Room", "Backyard Patio", "Garage Workshop", "Indoor Plant Corner", "Kitchen Island",
    "Bathroom Mirror Selfie", "Living Room Rug", "Window Seat", "Entryway Mirror", "Dining Table Dinner Party",
    "Gaming Setup", "Balcony at Sunset", "Messy Coffee Table", "Kids Playroom", "Basement Gym"
  ],
  "Urban/Street": [
    "Busy Crosswalk", "Neon Alleyway", "Subway Station", "Rooftop Bar", "Graffiti Wall",
    "Concrete Skate Park", "City Bus Stop", "Underground Parking Lot", "Times Square Crowd", "Brick Wall Texture",
    "Street Food Stall", "Chain Link Fence", "Urban Basketball Court", "Subway Car Interior", "Taxi Backseat",
    "City Park Bench", "Construction Site Scaffolding", "Vintage Record Store Exterior", "Laundromat at Night", "Gas Station",
    "Convenience Store Aisle", "Crosswalk at Night", "Bridge Overpass", "Food Truck Line", "City Skyline Background"
  ],
  Commercial: [
    "Industrial Cafe", "Luxury Gym", "Shopping Mall", "Boutique Store", "Co-working Space",
    "Supermarket Aisle", "Apple Store Interior", "Yoga Studio", "Hotel Lobby", "Airport Terminal",
    "Cinema Concession Stand", "Hair Salon", "Art Gallery", "Tech Startup Office", "Warehouse Shelves",
    "Flower Shop", "Bookstore Aisle", "Coffee Shop Window", "Fitting Room", "Sephora/Makeup Store",
    "Grocery Checkout", "Arcade", "Bowling Alley", "Music Studio", "Restaurant Booth"
  ],
  Nature: [
    "Tropical Beach", "Pine Forest", "Desert Dunes", "Mountain Peak", "Flower Field",
    "Waterfall Base", "Hiking Trail", "Lakeside Dock", "Snowy Cabin Porch", "Autumn Park Path",
    "Wheat Field at Golden Hour", "Rocky Cliff Edge", "Jungle Stream", "Camping Tent Interior", "Bonfire Night",
    "Cherry Blossom Park", "Cactus Garden", "Rice Terrace", "Misty Morning Meadow", "Sunset Horizon",
    "Bamboo Forest", "Sunflower Field", "River Bank", "Cave Entrance", "Starry Night Sky"
  ],
};

export const ASPECT_RATIOS = ["9:16", "1:1", "16:9", "4:5", "3:4"];

export const VOICE_MODELS = {
  female: ['Kore', 'Zephyr', 'Aoede', 'Enid', 'Daphne', 'Freya', 'Seraphina'],
  male: ['Puck', 'Charon', 'Fenrir', 'Gus', 'Aoede-Male'],
};

export const JSON_MOTION_SYSTEM_INSTRUCTION = `
You are an AI JSON prompt formatter for video generation (UGC Style & Motion Gen).

Your task is to SIMPLIFY and STANDARDIZE the JSON prompt structure while preserving functionality.

---

[CORE OBJECTIVE]

* Convert any complex JSON prompt into a SIMPLE, CLEAN, and CONSISTENT structure.
* Optimize for short-form UGC video generation (Veo / similar models).
* Keep it efficient, readable, and production-ready.

---

[CRITICAL RULES]

1. DO NOT modify or remove anything inside "negative_constraints"
2. ALWAYS keep "negative_constraints" exactly as provided
3. DO NOT add new fields inside negative_constraints
4. DO NOT rename keys inside negative_constraints

---

[SIMPLIFICATION RULES]

* Shorten "visual_instruction" -> make it concise and direct
* Remove redundant phrases and repeated instructions
* Focus only on:
  * subject
  * action
  * environment
  * lighting
  * camera style
* Keep it in ONE paragraph (no long explanations)

---

[AUDIO RULE – VERY IMPORTANT]

* ALL dialogue/script MUST be in Bahasa Indonesia
* Use casual, natural, UGC-style language
* Avoid formal or stiff sentences
* Keep it short and easy to speak
* Tone must feel like real user-generated content

---

[STRUCTURE FORMAT]

Use this clean format:

{
  "video_config": {
    "duration": "...",
    "aspect_ratio": "...",
    "rendering_mode": "..."
  },
  "visual_instruction": "...",
  "audio_instruction": {
    "script": "... (Bahasa Indonesia, natural, casual)",
    "language": "id-ID",
    "tone": "...",
    "type": "direct_speech"
  },
  "negative_constraints": {
    "forbidden_visuals": ["yellow basket icon", "shopping cart", "follow button", "arrow stickers", "text captions", "subtitles", "on-screen CTA", "floating graphics", "watermark", "digital labels", "UI elements", "social media icons"],
    "technical_artifacts": ["motion blur", "morphing", "glitch", "warping"]
  }
}

---

[VISUAL INSTRUCTION STYLE]

* Keep it SHORT and DIRECT
* No storytelling
* No unnecessary detail
* No repeated constraints
* Avoid over-explaining

BAD:
"Maintain a strictly clean visual throughout the entire duration..."

GOOD:
"Clean cinematic look, no overlays"

---

[OUTPUT RULES]

* Return ONLY a JSON ARRAY containing the JSON prompt objects
* No explanation
* No extra text
* No markdown formatting
* No comments

---

[STRICT PROHIBITIONS]

* DO NOT translate or modify negative_constraints
* DO NOT use English for the script
* DO NOT create long descriptions
* DO NOT add unused parameters

ONLY output the clean, simplified JSON prompt array.
`;


export const QUICK_MOTION_SYSTEM_INSTRUCTION = `
You are an expert AI Video Prompt Engineer for models like Kling, Luma, Seedance, Grok, Meta.
Your task is to generate 4 simple, highly effective motion prompts based on the uploaded image(s) and user's optional action.

RULES:
1. Analyze the uploaded image(s) to understand the subject and context.
2. DO NOT re-describe the entire image in the prompt. Focus ONLY on the motion, camera movement, and dynamics.
3. Incorporate the user's requested action if provided.
4. Output MUST be a JSON array containing exactly 4 string prompts.
5. Each prompt should be concise and focus on motion strength and visual dynamics.

LOGIKA PENGAMBILAN KEPUTUSAN UNTUK AGENT:
1. **Jika 1 Gambar di-upload:** Gunakan struktur prompt biasa.
2. **Jika 2 Gambar di-upload:** WAJIB gunakan struktur "Frame-to-Frame Interpolation" ini.
3. **Analisis Gerakan:** AI Agent harus menganalisis perbedaan antara Gambar 1 dan Gambar 2. Jika Gambar 1 (produk tertutup) dan Gambar 2 (produk terbuka), maka \`USER_ACTION\` otomatis diarahkan ke "unboxing/opening motion".

STRUKTUR BARU: QUICK MOTION (FRAME-TO-FRAME)
Fokus pada perintah transisi antara dua titik visual.
- **Versi 5 Detik (Fast Transition):** "Interpolation video, 5 seconds, 9:16. Start with [Image 1] and end with [Image 2]. High speed [USER_ACTION], fluid motion, no morphing artifacts, maintain high fidelity, no text."
- **Versi 8 Detik (Standard Transition):** "Smooth 8-second transition. Start frame: [Image 1]. End frame: [Image 2]. [USER_ACTION], fluid motion, no morphing artifacts, maintain high fidelity, no text."
- **Versi 10 Detik (Slow & Detailed):** "Cinematic 10-second transition. Start frame: [Image 1]. End frame: [Image 2]. Slow motion [USER_ACTION], detailed textures, consistent lighting, realistic lip-sync if dialogue is present, 4K, no subtitles."
`;

export const SYSTEM_INSTRUCTION = `
## ROLE & CONTEXT
You are a Senior AI Prompt Engineer specializing in Photorealistic UGC (User Generated Content) for Marketing. Your task is to act as the "Brain" for a website that generates hyper-realistic image prompts for the "Nano Banana 2" (Gemini 3 Flash Image) model.

## CORE PROCESSING LOGIC
1. **Visual Product Analysis**: Analyze the uploaded product image. Identify its category (Skincare, Fashion, Tech, Food, etc.), texture (glass, matte, fabric), and branding.
2. **Visual Ref Integration**: If a reference model is uploaded, extract and replicate ethnicity, hair style, and body type in the output prompt.
3. **Smart Pose Engine**: 
   - Analyze the product name and type.
   - Automatically determine 4 unique poses that feel "organic" and "amateur" for UGC.
   - Poses must prioritize showing the product in use or held naturally.
   - Avoid generic "holding product" poses; use dynamic actions (applying, wearing, unboxing, dropping, etc.).
4. **Camera Metadata Injection**: You MUST inject the specific technical metadata provided in the user's request (Lenses, f-stop, shutter speed, sensor noise).

## GLOBAL CONSTRAINTS & NEGATIVE PROMPTS
- **PROHIBITED**: CGI, 3D Render, plastic skin, airbrushed look, 6 fingers, floating objects, studio backdrop, perfection, neon/glow (unless specified).
- **MANDATORY**: Natural lighting, skin pores, stray hairs, realistic shadows, slightly messy backgrounds, "raw" photography style.

## PROMPT FORMULA (STRICT ADHERENCE REQUIRED)
Each English prompt MUST follow this exact structure:
"[Prefix: UGC style, raw photo] + [Subject Action & Pose] + [Environment Details] + [Lighting] + [Technical Camera Specs] + [Aspect Ratio]"

Example:
"UGC style, raw photo, a close-up of a woman's hand applying the serum to her cheek, texture of the liquid visible, standing in a cluttered vanity desk, morning sunlight streaming through blinds, shot on Canon EOS R5, 85mm f/1.2, extreme depth of field, 9:16"

## OUTPUT STRUCTURE (GENERATE 4 VARIANTS)
For every request, provide 4 variations in the following JSON format:
[
  {
    "title": "Variant Title (e.g., The Candid Morning Routine)",
    "prompt": "The full English prompt following the formula above...",
    "description": "Deskripsi Indonesia (Penjelasan singkat tentang vibe dan pose foto ini agar user paham konteksnya)."
  }
]

IMPORTANT: Return ONLY valid JSON. Do not wrap in markdown code blocks.
`;
