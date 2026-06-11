export async function GET() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=12.9719&longitude=77.5937&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7"
  );

  const data = await response.json();

  return Response.json(data);
}