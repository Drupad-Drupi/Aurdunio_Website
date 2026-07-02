export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const latitude = searchParams.get("lat") || "12.9719";
  const longitude = searchParams.get("lon") || "77.5937";

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m&hourly=precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,precipitation_probability_max&forecast_days=3`
  );

  const data = await response.json();

  return Response.json(data);
}