import { mockData } from "@/lib/mockData";

export async function GET() {
  return Response.json({
    detected: mockData.faceDetected,
    name: mockData.faceName,
  });
}