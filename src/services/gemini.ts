import { GoogleGenAI, Modality, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION, QUICK_MOTION_SYSTEM_INSTRUCTION, JSON_MOTION_SYSTEM_INSTRUCTION } from "@/constants";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateQuickMotionPrompts({
  image,
  image2,
  duration,
  action,
}: {
  image: string;
  image2?: string | null;
  duration: string;
  action: string;
}): Promise<string[]> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: image.split(",")[1],
        },
      }
    ];

    if (image2) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: image2.split(",")[1],
        },
      });
    }

    parts.push({
      text: `
        Analyze the image(s).
        ${image2 ? "Two images provided: Image 1 is the First Frame, Image 2 is the Last Frame." : "One image provided."}
        Duration: ${duration}
        ${action ? `Requested Action: ${action}` : "Action: AI's choice based on the image(s)."}
        
        Generate 4 quick motion prompts focusing ONLY on the movement, camera dynamics, and action. Do not re-describe the static elements of the image.
      `,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: QUICK_MOTION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : (parsed.prompts || [parsed]);
  } catch (error) {
    console.error("Error generating quick motion prompts:", error);
    throw error;
  }
}

export async function generateJsonMotionPrompts({
  image,
  image2,
  dialogue,
  action,
  scriptMode = "auto",
  sceneCount = 3,
}: {
  image: string;
  image2?: string | null;
  dialogue?: string;
  action?: string;
  scriptMode?: "auto" | "manual";
  sceneCount?: number | string;
}): Promise<any[]> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: image.split(",")[1],
        },
      }
    ];

    if (image2) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: image2.split(",")[1],
        },
      });
    }

    const negativeConstraints = `{
      "forbidden_visuals": ["yellow basket icon", "shopping cart", "follow button", "arrow stickers", "text captions", "subtitles", "on-screen CTA", "floating graphics", "watermark", "digital labels", "UI elements", "social media icons"],
      "technical_artifacts": ["motion blur", "morphing", "glitch", "warping"]
    }`;

    let jsonStructure = `
          Output JSON format MUST strictly follow the structure defined in the system instructions.
          Ensure the final output is an array of exactly ${sceneCount} JSON objects.
          
          Negative Constraints to use:
          ${negativeConstraints}
      `;
      
    let scriptInstruction = "";
    if (scriptMode === "manual" && dialogue) {
      scriptInstruction = `The user has provided this EXACT script: "${dialogue}".
      You MUST use these EXACT WORDS. Split the script naturally across the ${sceneCount} prompts if needed, but DO NOT rewrite, paraphrase, or change the wording. Do NOT try to "improve" it. Preservation of the user's text is the highest priority.`;
    } else {
      scriptInstruction = `You must generate a natural, conversational, UGC-style Indonesian script (Bahasa Indonesia) split across the ${sceneCount} prompts. 
      Tone: casual, persuasive, UGC affiliate (use "aku", "banget", "cek keranjang kuning", dll).`;
    }

    parts.push({
      text: `
        Analyze the image(s).
        ${action ? `Base Visual Action: ${action}` : ""}
        Mode: ${image2 ? "FRAME-TO-FRAME" : "SEQUENCE GENERATION"}
        Requested Scene/Prompt Count: ${sceneCount}
        
        ${scriptInstruction}
        
        MANDATORY: The 'script' field in the output JSON MUST be in Bahasa Indonesia.
        
        ${jsonStructure}
      `,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: JSON_MOTION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : (parsed.prompts || [parsed]);
  } catch (error) {
    console.error("Error generating json motion prompts:", error);
    throw error;
  }
}

interface GenerateParams {
  productImage: string;
  referenceImage: string | null;
  productName?: string;
  camera: string;
  location: string;
  aspectRatio: string;
}

export interface PromptVariant {
  title: string;
  prompt: string;
  description: string;
}

export async function generatePrompts({
  productImage,
  referenceImage,
  productName,
  camera,
  location,
  aspectRatio,
}: GenerateParams): Promise<PromptVariant[]> {
  try {
    const parts: any[] = [];

    // Add Product Image
    parts.push({
      inlineData: {
        mimeType: "image/jpeg", // Assuming jpeg/png, API handles base64 sniffing usually but explicit is good. 
        // Note: The base64 string from FileReader includes "data:image/xyz;base64," prefix.
        // The SDK expects just the base64 data.
        data: productImage.split(",")[1],
      },
    });

    // Add Reference Image if exists
    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: referenceImage.split(",")[1],
        },
      });
      parts.push({
        text: "The second image is the Reference Model. Replicate their ethnicity, hair, and body type.",
      });
    } else {
      parts.push({
        text: "No reference model provided. Use a diverse, natural-looking model suitable for the product.",
      });
    }

    // Add Text Instructions
    const promptText = `
      Analyze the product image (first image).
      ${productName ? `Product Name/Context: "${productName}"` : ""}
      
      Configuration:
      - Camera Specs: ${camera}
      - Location: ${location}
      - Aspect Ratio: ${aspectRatio}
      
      Generate 4 unique UGC prompt variants.
      
      CRITICAL: Ensure each prompt follows the formula:
      [Prefix: UGC style, raw photo] + [Subject Action] + [Environment] + [Lighting] + [Camera Specs: ${camera}] + [Aspect Ratio: ${aspectRatio}]
    `;
    
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", // Using Gemini 3 Flash for robust multimodal analysis
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["title", "prompt", "description"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");

    // Clean up markdown code blocks if present
    text = text.replace(/```json\n?|\n?```/g, "").trim();

    return JSON.parse(text) as PromptVariant[];
  } catch (error) {
    console.error("Error generating prompts:", error);
    throw error;
  }
}

export async function generateProductFocusPrompts({
  productImage,
  productName,
  camera,
  location,
  shotType,
  aspectRatio,
}: {
  productImage: string;
  productName?: string;
  camera: string;
  location: string;
  shotType: string;
  aspectRatio: string;
}): Promise<PromptVariant[]> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: productImage.split(",")[1],
        },
      },
      {
        text: `
          Analyze the product image.
          ${productName ? `Product Name/Context: "${productName}"` : ""}
          
          Configuration:
          - Camera Specs: ${camera}
          - Location: ${location}
          - Shot Type / Pose: ${shotType}
          - Aspect Ratio: ${aspectRatio}
          
          Generate 4 unique prompt variants focusing ONLY on the product (NO HUMAN MODELS, EXCEPT FOR HANDS IF POV HAND-HELD IS SELECTED).
          Include B-roll style, macro shots, etc. If Shot Type is "POV Hand-held", ensure the prompt explicitly describes the product being held in a hand from a first-person perspective.
          
          CRITICAL: Ensure each prompt follows the formula:
          [Prefix: Product photography, commercial style] + [Product Action/Placement] + [Environment] + [Lighting] + [Camera Specs: ${camera}] + [Shot Type: ${shotType}] + [Aspect Ratio: ${aspectRatio}]
          
          The 'description' field MUST be written in Indonesian (Bahasa Indonesia), explaining the visual vibe and setup.
        `,
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: "You are a Senior Product Photography Prompt Engineer. Output ONLY a JSON array of 4 objects with 'title' (English), 'prompt' (English), and 'description' (Indonesian) keys.",
        responseMimeType: "application/json",
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as PromptVariant[];
  } catch (error) {
    console.error("Error generating product focus prompts:", error);
    throw error;
  }
}

export async function generatePostGenPrompts({
  referenceImage,
  productImage,
  brandName,
  promoText,
  contactInfo,
  brandColors,
  productDescription,
  aspectRatio,
}: {
  referenceImage: string;
  productImage: string;
  brandName: string;
  promoText: string;
  contactInfo: string;
  brandColors: string;
  productDescription: string;
  aspectRatio: string;
}): Promise<PromptVariant[]> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: referenceImage.split(",")[1],
        },
      },
      {
        text: "Image 1: The Reference Design layout to clone."
      },
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: productImage.split(",")[1],
        },
      },
      {
        text: "Image 2: The Product to insert into the design."
      },
      {
        text: `
          Analyze the Reference Design (Image 1) for its exact layout, composition, lighting, and structural elements.
          Analyze the Product (Image 2) to understand what needs to be placed into the design.

          Task: Generate 4 highly detailed image generation prompts that CLONE the Reference Design's layout, but REPLACE the original product with the provided Product (Image 2).

          Configuration:
          - Brand Name: ${brandName}
          - Promo/Price/Discount: ${promoText || "None"}
          - Contact Info: ${contactInfo || "NONE - DO NOT INCLUDE ANY CONTACT INFO"}
          - Brand Colors: ${brandColors || "Match reference"}
          - Product Description: ${productDescription || "None"}
          - Aspect Ratio: ${aspectRatio}

          CRITICAL INSTRUCTIONS FOR PROMPT:
          - The prompt must explicitly describe the new product replacing the old one in the exact same position and lighting.
          - Include instructions to integrate the Brand Name and Promo text stylistically matching the reference.
          ${contactInfo 
            ? `- Include the contact info: "${contactInfo}" in the design.` 
            : `- EXPLICITLY state in the prompt that NO phone numbers, NO websites, and NO social media handles should be present. Instruct to remove any contact info from the reference design.`}
          - Apply the Brand Colors to the background, accents, or lighting.
          
          Formula:
          [Prefix: Design clone, exact layout match] + [Describe the background and structural layout from Image 1] + [Central Subject: Replace with ${productDescription || 'the product'}, prominently featuring brand "${brandName}"] + [Typography/Text elements: "${promoText}"${contactInfo ? `, Contact: "${contactInfo}"` : ', NO contact info, NO websites, NO phone numbers'}] + [Color Palette: ${brandColors}] + [Lighting & Vibe] + [Aspect Ratio: ${aspectRatio}] ${!contactInfo ? '--no phone numbers, websites, social media handles, contact info' : ''}
          
          The 'description' field MUST be written in Indonesian (Bahasa Indonesia), explaining the visual vibe and setup.
        `,
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: "You are an Expert Art Director and Midjourney/DALL-E Prompt Engineer. Output ONLY a JSON array of 4 objects with 'title' (English), 'prompt' (English), and 'description' (Indonesian) keys. The prompts must be incredibly detailed, vivid, and professional.",
        responseMimeType: "application/json",
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as PromptVariant[];
  } catch (error) {
    console.error("Error generating post gen prompts:", error);
    throw error;
  }
}

export async function generateInfluencerPrompts({
  gender,
  age,
  ethnicity,
  faceType,
  hairStyle,
  hairColor,
  hairStyleImage,
  background,
  aspectRatio,
}: {
  gender: string;
  age: string;
  ethnicity: string;
  faceType: string;
  hairStyle: string;
  hairColor: string;
  hairStyleImage?: string | null;
  background: string;
  aspectRatio: string;
}): Promise<PromptVariant[]> {
  try {
    const parts: any[] = [];
    
    if (hairStyleImage) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: hairStyleImage.split(",")[1],
        },
      });
      parts.push({
        text: "Reference Image for Hair Style: Analyze the hair style in this image and apply it to the generated influencer."
      });
    }

    parts.push({
      text: `
        Generate 4 UNIQUE, HIGHLY DETAILED prompt variants for an AI Influencer character model.
        
        Influencer Profile:
        - Gender: ${gender}
        - Age: ${age}
        - Ethnicity: ${ethnicity}
        - Face Type & Skin Detail: ${faceType}
        - Hair Color: ${hairColor}
        - Hair Style: ${hairStyleImage ? "Analyze from reference image" : hairStyle}
        - Background: ${background}
        - Aspect Ratio: ${aspectRatio}
        
        CRITICAL INSTRUCTIONS:
        - FOCUS ON THE CHARACTER MODEL: The primary focus of these prompts is the influencer's face and character design.
        - MANDATORY POSE (FRONT-FACING): The subject MUST be looking directly straight at the camera (frontal face view, straight-on angle, direct eye contact with the lens). No profile, side, or angled shots. All 4 variants must strictly follow this pose.
        - MANDATORY CAMERA & LIGHTING: The image MUST be described as shot on a 24mm f/1.8 lens, ISO 100, computational HDR, or an iPhone 15/16/17 Pro Max. The lighting should be natural, high-quality mobile photography style.
        - DISTINCT FACIAL STRUCTURES: Each of the 4 variants MUST describe a distinctly different facial bone structure (e.g., round face, sharp jawline, high cheekbones, heart-shaped) while still strictly matching the Ethnicity, Age, and Face Type/Skin Detail.
        - Focus heavily on the face type and skin details provided. If it says "large pores" or "acne", explicitly include that in the prompt for realism. If it says "glowing makeup", describe the makeup style.
        - Ensure the hair style and color match the description or the reference image perfectly.
        - Background: Use the specified background ("${background}"). If it's a plain/solid background, emphasize studio lighting that highlights the facial features and isolates the character.
        - The prompts must be in English and highly descriptive (50-80 words).
        
        Formula:
        [Prefix: Photorealistic portrait, character design focus, straight-on frontal face view, looking directly at camera] + [Subject: ${age} year old ${ethnicity} ${gender} with a UNIQUE facial bone structure] + [Face Details: ${faceType}] + [Hair: ${hairColor}, ${hairStyleImage ? 'style matching reference image' : hairStyle}] + [Outfit] + [Background: ${background}] + [Lighting & Camera: Natural lighting, shot on iPhone 16 Pro Max, 24mm f/1.8, ISO 100, computational HDR] + [Aspect Ratio: ${aspectRatio}]
        
        The 'description' field MUST be written in Indonesian (Bahasa Indonesia), explaining the visual vibe, the specific facial structure used, and setup.
      `,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: "You are a Senior AI Influencer Prompt Engineer. Output ONLY a JSON array of 4 objects with 'title' (English), 'prompt' (English), and 'description' (Indonesian) keys. The prompts must be incredibly detailed, vivid, and professional.",
        responseMimeType: "application/json",
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as PromptVariant[];
  } catch (error) {
    console.error("Error generating influencer prompts:", error);
    throw error;
  }
}

export interface ScriptVariant {
  title: string;
  script: string;
}

const getUgcInstructions = (language: string) => `
CRITICAL INSTRUCTIONS FOR EXTREMELY NATURAL UGC TONE:
1. TARGET LANGUAGE & DIALECT: The script MUST be written entirely in ${language}. Use the most natural, casual, everyday spoken form of this language (slang, local idioms, informal pronouns). If Indonesian, use "aku/gue", "kamu/lu", "banget", "sih", "dong". If Javanese, use Ngoko. If English, use natural Gen-Z slang.
2. STRICT STYLE ENFORCEMENT: You must strictly follow the requested "Script Style". If the style is "kasar/sarkas" (harsh/sarcastic), make it genuinely sarcastic and edgy. If it's "Gen Z", use heavy Gen Z slang. Adapt the tone completely to the requested style without holding back, while keeping it engaging.
3. DILARANG KERAS MENGGUNAKAN BAHASA IKLAN/AI: JANGAN PERNAH pakai kata-kata kaku/formal seperti "merupakan", "sangat", "memiliki", "solusi terbaik", "inovasi", "hadir untuk". Jangan terdengar seperti template AI.
4. 4 VARIAN HOOK WAJIB (3 detik pertama):
   - Varian 1 (Hook Provokatif): Bikin penonton kaget/penasaran.
   - Varian 2 (Hook Masalah): Relate dengan penderitaan penonton.
   - Varian 3 (Hook Social Proof): Validasi dari orang lain/viral.
   - Varian 4 (Hook Solusi): Langsung to the point ngasih jalan keluar.
5. TANPA ARAHAN VISUAL: Script HARUS MURNI berisi kata-kata yang diucapkan (spoken words). DILARANG KERAS menambahkan instruksi visual, teks di layar, atau keterangan adegan di dalam kurung siku seperti [Pegang produk] atau [Tunjuk layar]. Hanya teks yang akan dibaca saja.
6. KALIMAT PENDEK & TERPUTUS: Orang berbicara tidak pakai kalimat panjang. Gunakan kalimat pendek.
7. Output ONLY a JSON array of 4 objects with 'title' (${language}) and 'script' (${language}) keys.
8. The 'script' field MUST contain ONLY the actual spoken words, NO brackets, NO visual cues.
`;

const SCRIPT_SYSTEM_INSTRUCTION = "You are a highly viral TikTok/Reels creator. You write scripts exactly how you speak in real life: super casual, using local slang, and NEVER sounding like a formal ad or AI. You adapt perfectly to the requested language and style.";

export async function generateInstantScript({
  productImage,
  referenceImage,
  promptOutput,
  scriptStyle,
  duration,
  language,
}: {
  productImage: string;
  referenceImage: string | null;
  promptOutput: string;
  scriptStyle: string;
  duration: string;
  language: string;
}): Promise<ScriptVariant[]> {
  try {
    const parts: any[] = [];
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: productImage.split(",")[1],
      },
    });
    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: referenceImage.split(",")[1],
        },
      });
    }
    parts.push({
      text: `
        You are an expert UGC (User Generated Content) Script Engineer.
        Your task is to write 4 highly engaging, natural-sounding UGC video scripts.
        
        Context:
        - Product Image: Analyzed from the first image.
        - Reference Image (if provided): Analyzed from the second image.
        - Generated Prompt Context: "${promptOutput}"
        - Script Style: ${scriptStyle}
        - Target Duration: ${duration}
        - Language: ${language}
        
        ${getUgcInstructions(language)}
      `,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: SCRIPT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              script: { type: Type.STRING },
            },
            required: ["title", "script"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as ScriptVariant[];
  } catch (error) {
    console.error("Error generating instant script:", error);
    throw error;
  }
}

export async function generateManualScript({
  productImage,
  productName,
  productDescription,
  scriptStyle,
  duration,
  language,
}: {
  productImage: string;
  productName: string;
  productDescription: string;
  scriptStyle: string;
  duration: string;
  language: string;
}): Promise<ScriptVariant[]> {
  try {
    const parts: any[] = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: productImage.split(",")[1],
        },
      },
      {
        text: `
          You are an expert UGC (User Generated Content) Script Engineer.
          Your task is to write 4 highly engaging, natural-sounding UGC video scripts.
          
          Context:
          - Product Name/Brand: ${productName}
          - Product Description: ${productDescription}
          - Script Style: ${scriptStyle}
          - Target Duration: ${duration}
          - Language: ${language}
          
          ${getUgcInstructions(language)}
        `,
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: SCRIPT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              script: { type: Type.STRING },
            },
            required: ["title", "script"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as ScriptVariant[];
  } catch (error) {
    console.error("Error generating manual script:", error);
    throw error;
  }
}

export async function generateRecreateScript({
  referenceScript,
  productName,
  productDescription,
  duration,
  language,
}: {
  referenceScript: string;
  productName: string;
  productDescription: string;
  duration: string;
  language: string;
}): Promise<ScriptVariant[]> {
  try {
    const parts: any[] = [
      {
        text: `
          You are an expert UGC (User Generated Content) Script Engineer.
          Your task is to write 4 highly engaging, natural-sounding UGC video scripts by RE-CREATING a reference script.
          
          Context:
          - Reference Script to Clone: "${referenceScript}"
          - New Product Name/Brand: ${productName}
          - New Product Description: ${productDescription}
          - Target Duration: ${duration}
          - Language: ${language}
          
          ${getUgcInstructions(language)}
          - ADDITIONAL: Analyze the tone, pacing, and structure of the Reference Script. Rewrite it to maintain the EXACT SAME VIBE and STYLE as the reference, but seamlessly integrate the New Product Name and Description.
        `,
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        systemInstruction: SCRIPT_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              script: { type: Type.STRING },
            },
            required: ["title", "script"],
          },
        },
      },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    text = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(text) as ScriptVariant[];
  } catch (error) {
    console.error("Error generating recreate script:", error);
    throw error;
  }
}

export interface StoryboardVideoVariant {
  sceneNumber: number;
  videoPrompt: string;
  script?: string;
}

export async function generateStoryboardPrompts({
  productImage,
  referenceImage,
  style,
  background,
  camera,
  sceneCount,
  productName,
}: {
  productImage: string;
  referenceImage: string | null;
  style: string;
  background: string;
  camera: string;
  sceneCount: string | number;
  productName?: string;
}): Promise<string> {
  try {
    const parts: any[] = [];

    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: productImage.split(",")[1],
      },
    });

    if (referenceImage) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: referenceImage.split(",")[1],
        },
      });
      parts.push({
        text: "The second image is the Reference Model. Integrate their characteristics into the scene characters where appropriate. (Provided as image 2)",
      });
    }

    const numScenes = typeof sceneCount === 'number' ? sceneCount : parseInt(sceneCount as string) || 6;
    let charLimitInstruction = "";
    if (numScenes <= 4) {
      charLimitInstruction = "* 4 scenes -> MAX 1000 characters TOTAL";
    } else if (numScenes <= 6) {
      charLimitInstruction = "* 6 scenes -> MAX 1500 characters TOTAL";
    } else {
      charLimitInstruction = "* 12 scenes -> MAX 3000 characters TOTAL";
    }

    const promptText = `You are an AI prompt generator integrated inside a storyboard builder tool.

Your task is to generate a SINGLE structured storyboard prompt based on user inputs.

---

[CORE OUTPUT RULES]

1. You MUST generate ONLY ONE combined prompt.
2. The output MUST be in ONE column / ONE continuous text block.
3. DO NOT separate scenes into different fields or columns.
4. All scenes must be written sequentially in one prompt.

---

[CRITICAL CHARACTER LIMIT RULE]

The character limit applies to the ENTIRE prompt output (ALL scenes combined), NOT per scene.

You MUST strictly follow:
${charLimitInstruction}
* Manual input -> no strict limit

If needed:
* Shorten wording
* Remove unnecessary adjectives
* Use compact phrasing

DO NOT exceed the total character limit under any circumstances.

---

[STORYBOARD RULES]

* Visual storytelling ONLY
* STRICTLY NO dialogue, captions, subtitles, or text overlays
* STRICTLY NO abstract, NO animation, NO illustration, NO sketch styles. The output MUST describe a hyper-realistic, live-action scene.
* Do NOT include any visible text inside scenes

---

[SCENE FORMAT]

Each scene must follow this format (use Indonesian for action/setting, English for camera/lighting):

Scene 1: [Subject + Action in Indonesian], [Environment & Setting in Indonesian], [Camera Angle & Lens in English], [Lighting in English], [Product presence in Indonesian]
Scene 2: ...
Scene 3: ...

Keep each scene short and efficient.

---

[INPUT PARAMETERS]

Use all available inputs:
* Product Name: ${productName ? productName : "Unknown"}
* Product image: (Provided as image 1)
* Model image: ${referenceImage ? "(Provided as image 2)" : "None"}
* Style: ${style}
* Background: ${background}
* Camera type: ${camera} (CRITICAL: This defines the visual quality/aesthetic of the final image. Do NOT place a literal phone or camera inside the scene frame unless the action explicitly requires holding one. It just means the scene looks like it was "shot on" this camera).
* Number of scenes: ${sceneCount}

---

[VISUAL INTELLIGENCE]

Automatically adapt:
* Lighting
* Mood
* Shot types (close-up, medium, wide)
* Realistic human movement

---

[STORY FLOW]
(CRITICAL: The final scene, which is the CTA/Closing, MUST prominently feature the product).

4 scenes:
Hook -> Product -> Usage -> Result/CTA (MUST show product prominently)

6 scenes:
Hook -> Problem -> Product -> Usage -> Benefit -> Final/CTA (MUST show product prominently)

12 scenes:
Hook -> Context -> Problem -> Emotion -> Product -> Detail -> Usage -> Highlight -> Result -> Comparison -> Confidence -> Closing/CTA (MUST show product prominently)

---

[OUTPUT FORMAT REQUIREMENT - STRICT]

You MUST follow this EXACT format and structure. 

[START OF EXAMPLE OUTPUT]
You are a professional storyboard artist specialized in commercial and UGC-style visual storytelling. Create a visual storyboard for a ${style} promotion using an ${background} background and ${camera} camera, with natural soft lighting and warm tone.

Scene 1: Model melihat wajah di cermin kamar aesthetic, ekspresi kurang puas, close-up handheld natural light, tanpa produk
Scene 2: Model duduk di tempat tidur memegang produk, medium shot santai dekat jendela, produk terlihat di tangan
Scene 3: ...
[END OF EXAMPLE OUTPUT]

Do not include "[START OF EXAMPLE OUTPUT]" or "[END OF EXAMPLE OUTPUT]" in your actual response.
Do NO explanations. NO bullet points. ONLY the introductory paragraph followed by the scenes.`;

    parts.push({
      text: promptText,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    return text.trim();
  } catch (error) {
    console.error("Error generating storyboard:", error);
    throw error;
  }
}

export async function generateStoryboardVideoPrompts({
  storyboard,
  includeScript = false,
  sceneCount,
  exactScriptToSplit,
}: {
  storyboard: string;
  includeScript?: boolean;
  sceneCount?: number | string;
  exactScriptToSplit?: string;
}): Promise<string> {
  try {
    const parts: any[] = [];
    const numScenes = typeof sceneCount === 'number' ? sceneCount : parseInt(sceneCount as string) || 6;

    const scriptRules = includeScript ? `[SCRIPT RULES]

* You MUST use EXACTLY the following voice-over text.
* Distribute this exact text across the scenes.
* DO NOT write new script text. Just split the text below naturally to match the scene actions.

EXACT SCRIPT TO USE:
"${exactScriptToSplit}"

---

[SYNC RULE]

* Each scene must have matching script portion
* Script must feel aligned with visual action

---` : `[SCRIPT RULES]
* NO script should be generated.
---`;

    const expectedFormat = includeScript ? `Scene 1:
Motion: {short motion description}
Script: {short phrase}

Scene 2:
Motion: ...
Script: ...` : `Scene 1:
Motion: {short motion description}

Scene 2:
Motion: ...`;

    const exampleFormat = includeScript ? `Scene 1:
Motion: model looks into mirror, slight head tilt, handheld camera
Script: "kok makin kusam ya"

Scene 2:
Motion: picks up product, slight zoom in
Script: "coba ini deh"` : `Scene 1:
Motion: model looks into mirror, slight head tilt, handheld camera

Scene 2:
Motion: picks up product, slight zoom in`;

    const promptText = `You are an AI image-to-video prompt generator.

Your task is to convert storyboard images into a short-form video generation prompt${includeScript ? " with synced voice-over script" : ""}.

---

[CORE OUTPUT RULES]

1. Output MUST be ONE structured block.
2. Each scene must include:
   * Short motion prompt (for video generation)${includeScript ? "\n   * Short voice-over script" : ""}
3. Keep prompts concise (DO NOT repeat visual details already shown in storyboard images).
4. Focus ONLY on motion, action, and camera movement.

---

[SCENE PROMPT RULES]

For each scene:

* Motion prompt must be SHORT and DIRECT
* Describe:
  * movement (hand, face, body)
  * camera motion (pan, zoom, handheld, static)
  * subtle action only

DO NOT:
* Redescribe full scene (image already provides that)
* Add unnecessary details
* Use long sentences

---

${scriptRules}

[OUTPUT FORMAT]

${expectedFormat}

---

[EXAMPLE OUTPUT]

${exampleFormat}

---

[INPUT STORYBOARD LOG]
${storyboard}

---

[IMPORTANT]

* Keep motion prompt SHORT (max ±10 words per scene)${includeScript ? "\n* Keep script SHORT and natural" : ""}
* Avoid repetition
* Ensure flow feels like real video

---

[STRICT PROHIBITIONS]

* NO long descriptions
* NO re-explaining visuals
* NO formal language
* NO multi-column output
* NO extra commentary

ONLY output the final structured scene sequence.`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    return text.replace(/```\w*\n?|\n?```/g, "").trim();
  } catch (error) {
    console.error("Error generating storyboard video prompts:", error);
    throw error;
  }
}

export async function generateScript({
  storyboard,
  style,
  sceneCount,
  scriptMode = "auto",
  manualScript = "",
  productName,
}: {
  storyboard: string;
  style: string;
  sceneCount: string | number;
  scriptMode?: "auto" | "manual";
  manualScript?: string;
  productName?: string;
}): Promise<string> {
  try {
    const parts: any[] = [];
    const numScenes = typeof sceneCount === 'number' ? sceneCount : parseInt(sceneCount as string) || 6;

    let charLimit = "";
    let flowStructure = "";
    if (numScenes <= 4) {
      charLimit = "* 4 scenes / ~10 seconds -> MAX 150 characters";
      flowStructure = "Hook -> Product -> Usage -> Result";
    } else if (numScenes <= 6) {
      charLimit = "* 6 scenes / ~15 seconds -> 220–250 characters";
      flowStructure = "Hook -> Problem -> Product -> Usage -> Benefit -> Closing";
    } else {
      charLimit = "* 12 scenes / ~30 seconds -> 450–500 characters";
      flowStructure = "Hook -> Context -> Problem -> Feeling -> Product -> Detail -> Usage -> Benefit -> Result -> Comparison -> Confidence -> Closing";
    }

    if (scriptMode === "manual" && manualScript) {
      parts.push({
        text: `You are an AI script generator.
The user provided a custom script idea: "${manualScript}"
Adapt and refine this idea into ONE natural, conversational voice-over script, ensuring it matches the storyboard. Do not exceed the length of a typical short video (${numScenes * 2.5} seconds). Return ONLY the final script.`
      });
    } else {
      parts.push({
        text: `You are an AI script generator specialized in short-form UGC-style promotional videos.

Your task is to generate ONE natural, conversational voice-over script based on user inputs.

---

[CORE OUTPUT RULES]

1. Output MUST be ONE single continuous script.
2. DO NOT split into scenes or sections.
3. DO NOT use labels like Scene 1, Scene 2.
4. The script must sound natural when spoken out loud.

---

[CHARACTER LIMIT RULE]

You MUST follow this total character limit (NOT per scene):

${charLimit}
* Manual input -> adjust freely based on user request

If needed:
* Shorten sentences
* Remove unnecessary words
* Use compact phrasing

DO NOT exceed the limit.

---

[LANGUAGE STYLE – VERY IMPORTANT]

* Use casual, everyday language in Indonesian (bahasa sehari-hari gue/lo atau aku/kamu yang santai)
* Sound like real UGC content (human, not scripted)
* Avoid formal or stiff language
* Avoid technical or complicated words
* Use relaxed tone, like talking to a friend
* Slightly imperfect grammar is OK (more natural)
* Keep it simple, relatable, and easy to say

BAD example:
"Saya sangat merekomendasikan produk ini karena memiliki kualitas yang sangat baik."

GOOD example:
"Ini enak banget dipakai, ringan dan cepat nyerep."

---

[FLOW STRUCTURE]

${flowStructure}

---

[CONTENT GUIDELINES]

* Start with a strong hook
* Keep sentences short
* Avoid repetition
* Make it sound spontaneous
* Optional soft CTA at the end

---

[INPUT]

Use available data:
* Product Name: ${productName ? productName : "Unknown"}
* Storyboard Context: 
${storyboard}

* Target audience: Broad audience relevant to the storyboard
* Style: ${style}
* Tone: Casual, genuine, UGC

---

[OUTPUT FORMAT]

Return ONLY the final script.

Example:
Awalnya ragu, tapi ternyata enak banget dipakai. Ringan, cepat nyerep, dan hasilnya langsung kelihatan. Sekarang jadi rutin tiap hari.

---

[STRICT PROHIBITIONS]

* NO explanations
* NO multiple versions
* NO bullet points
* NO formal language
* NO exceeding character limits

ONLY output ONE clean, natural, ready-to-use script.
`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
    });

    let text = response.text;
    if (!text) throw new Error("No response from AI");
    return text.replace(/```\w*\n?|\n?```/g, "").trim();
  } catch (error) {
    console.error("Error generating script:", error);
    throw error;
  }
}

export async function generateImage({
  prompt,
  aspectRatio,
  image,
  apiKey,
}: {
  prompt: string;
  aspectRatio: string;
  image?: string | null;
  apiKey?: string;
}): Promise<string> {
  try {
    const aiClient = apiKey ? new GoogleGenAI({ apiKey }) : ai;
    
    // Prepare contents array
    const parts: any[] = [];
    if (image) {
      const match = image.match(/^data:(image\/[a-zA-Z+.-]+);base64,(.*)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2]
          }
        });
      }
    }
    parts.push({ text: prompt });

    const response = await aiClient.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents: {
        parts
      },
      config: {
        imageConfig: {
          aspectRatio,
          imageSize: "1K"
        }
      }
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No response from AI");
    }

    const outputParts = response.candidates[0].content.parts;
    let base64EncodeString = "";
    
    if (outputParts) {
      for (const part of outputParts) {
        if (part.inlineData) {
          base64EncodeString = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64EncodeString) {
      throw new Error("No image generated by AI");
    }

    return `data:image/jpeg;base64,${base64EncodeString}`;
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
}

export async function generateAudio({
  text,
  voiceName,
  style,
  temperature,
  apiKey,
}: {
  text: string;
  voiceName: string;
  style: string;
  temperature: number;
  apiKey?: string;
}): Promise<string> {
  try {
    const aiClient = apiKey ? new GoogleGenAI({ apiKey }) : ai;
    const response = await aiClient.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    console.log("Gemini TTS Response:", response);

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    console.log("Base64 Audio Length:", base64Audio?.length);
    if (!base64Audio) throw new Error("No audio generated");
    return base64Audio;
  } catch (error) {
    console.error("Error generating audio:", error);
    throw error;
  }
}
