const VAPI_API = "https://api.vapi.ai";

export async function POST(request: Request) {
  try {
    const { callId } = await request.json();

    if (!callId) {
      return Response.json(
        { error: "Missing callId" },
        { status: 400 }
      );
    }

    const apiKey = process.env.VAPI_PRIVATE_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const res = await fetch(`${VAPI_API}/call/${callId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch call data" },
        { status: res.status }
      );
    }

    const call = await res.json();

    const recordingUrl =
      call.artifact?.recordingUrl ??
      call.recordingUrl ??
      null;

    const stereoRecordingUrl =
      call.artifact?.stereoRecordingUrl ??
      call.stereoRecordingUrl ??
      null;

    return Response.json({
      recordingUrl: stereoRecordingUrl || recordingUrl,
      mono: recordingUrl,
      stereo: stereoRecordingUrl,
    });
  } catch {
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
