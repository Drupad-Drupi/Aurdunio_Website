"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export default function ClockCard() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-5xl font-bold">
          {time.toLocaleTimeString()}
        </p>

        <p className="text-muted-foreground mt-2">
          {time.toDateString()}
        </p>
      </CardContent>
    </Card>
  );
}