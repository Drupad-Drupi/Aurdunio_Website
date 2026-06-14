import { mockData } from "@/lib/mockData";

export async function GET() {
  return Response.json({
    temperature: mockData.temperature,
    humidity: mockData.humidity,
    airQuality: mockData.airQuality,
  });
}