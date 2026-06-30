export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const response = await fetch(
      "http://127.0.0.1:11434/api/generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemma3:1b",
          prompt: `
You are Reflect AI, a smart mirror assistant.
Your owner is Drupad.
Reply naturally in short conversational sentences.

User: ${message}
Assistant:
          `,
          stream: false,
        }),
      }
    );

    const data = await response.json();

    return Response.json({
      success: true,
      reply: data.response,
    });
  } catch (err) {
    console.error(err);

    return Response.json({
      success: false,
      reply: "Sorry, I am unable to think right now.",
    });
  }
}