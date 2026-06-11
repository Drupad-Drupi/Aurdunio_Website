export async function getWeather(city = "Bengaluru") {
  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch weather");
  }

  return response.json();
}