const BACKEND = process.env.BACKEND_URL;

export async function POST(request: Request) {
  if (!BACKEND) {
    return Response.json({ error: "Backend not configured" }, { status: 503 });
  }

  const body = await request.json();
  const res = await fetch(`${BACKEND}/stories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
