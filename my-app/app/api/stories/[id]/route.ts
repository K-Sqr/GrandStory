const BACKEND = process.env.BACKEND_URL;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!BACKEND) {
    return Response.json({ error: "Backend not configured" }, { status: 503 });
  }

  const { id } = await params;
  const res = await fetch(`${BACKEND}/stories/${id}`);

  if (!res.ok) {
    return Response.json({ error: "Story not found" }, { status: 404 });
  }

  const data = await res.json();
  return Response.json(data);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!BACKEND) {
    return Response.json({ error: "Backend not configured" }, { status: 503 });
  }

  const { id } = await params;
  const body = await request.json();
  const res = await fetch(`${BACKEND}/stories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
