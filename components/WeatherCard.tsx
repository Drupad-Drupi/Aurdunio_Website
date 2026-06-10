import { Card, CardContent } from "@/components/ui/card";

export default function WeatherCard() {
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="font-semibold">
          Weather
        </h3>

        <p className="mt-2">
          28°C • Sunny ☀️
        </p>
      </CardContent>
    </Card>
  );
}