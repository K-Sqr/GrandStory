import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: Request) {
  try {
    const { transcript, userName, lovedOneName, relationship } =
      await request.json();

    if (!transcript || !lovedOneName) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a gifted narrative writer and oral historian. You transform interview transcripts into beautiful digital storybooks. Always respond in valid JSON.",
        },
        {
          role: "user",
          content: `You have just received the transcript of a voice interview between an AI interviewer and ${lovedOneName}, who is ${userName}'s ${relationship}.

Transform this conversation into a beautiful digital storybook.

Transcript:
${transcript}

Respond with this exact JSON structure:
{
  "title": "A compelling specific title (e.g., 'The Story of Amina — From Khartoum to a Life of Grace')",
  "subtitle": "A one-line poetic subtitle",
  "narrative": "2-3 paragraphs of beautifully written narrative summary. Write in third person. Make it read like the opening of a memoir. Include sensory details mentioned in the interview.",
  "timeline": [
    { "period": "Time period or age", "event": "1-2 sentence description" }
  ],
  "emotions": [
    { "moment": "Brief description of what was being discussed (5-10 words)", "emotion": "happy OR sad OR nostalgic OR proud OR funny" }
  ],
  "quotes": ["3-4 direct memorable quotes from the interviewee, their exact words"],
  "wisdom": "The most powerful piece of advice or life lesson they shared",
  "closing": "A warm one-sentence closing line that captures the spirit of their story",
  "imagePrompt": "A DALL-E prompt for a warm watercolor illustration that captures the story's essence. Describe ONE specific scene or place mentioned in the interview — include setting, cultural details, atmosphere, and emotion. Do NOT include any text, words, letters, or people's faces. Example: 'Warm watercolor of a small village in Sudan at golden sunset, acacia trees lining a dusty path, warm amber light, nostalgic atmosphere'"
}

For "emotions": Identify 5-7 distinct emotional moments from the interview in chronological order. Each should capture a shift or peak in emotional tone. Use exactly one of these values: happy, sad, nostalgic, proud, funny.

IMPORTANT: Only use information actually said in the interview. Do not invent facts. Keep it authentic.`,
        },
      ],
    });

    const content = completion.choices[0].message.content;
    if (content) {
      const storyData = JSON.parse(content);
      return Response.json(storyData);
    }

    return Response.json(
      { error: "Failed to generate story" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Story generation error:", error);
    return Response.json(
      { error: "Failed to generate story. Please try again." },
      { status: 500 }
    );
  }
}
