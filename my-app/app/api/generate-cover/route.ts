import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return Response.json({ error: "Missing prompt" }, { status: 400 });
    }

    const styledPrompt = `Warm watercolor illustration, soft muted nostalgic color palette, painterly brush strokes, gentle light, no text or words or letters anywhere in the image. Scene: ${prompt}`;

    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: styledPrompt,
      n: 1,
      size: "1792x1024",
      quality: "standard",
    });

    const url = response.data?.[0]?.url;
    if (!url) {
      return Response.json(
        { error: "No image generated" },
        { status: 500 }
      );
    }

    return Response.json({ url });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("Cover generation error:", message, error);
    return Response.json(
      { error: "Failed to generate cover image", detail: message },
      { status: 500 }
    );
  }
}
