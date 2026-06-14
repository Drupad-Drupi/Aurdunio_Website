import { mockData } from "@/lib/mockData";

export async function GET() {
  return Response.json(mockData.relays);
}

export async function POST(req: Request) {
  const body = await req.json();

  mockData.relays[
    body.relay as keyof typeof mockData.relays
  ] = body.state;

  return Response.json(mockData.relays);
}