"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

export default function ProfileCard() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  async function addSchedule() {
    if (!title || !date || !time) {
      alert("Fill all fields");
      return;
    }

    const { error } = await supabase.from("schedules").insert({
      title,
      schedule_date: date,
      schedule_time: time,
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert("Schedule Added");

    setTitle("");
    setDate("");
    setTime("");
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-3">

        <h2 className="text-2xl font-bold">
          Reflect AI
        </h2>

        <p className="text-muted-foreground">
          Schedule Maker
        </p>

        <input
          placeholder="Schedule title"
          value={title}
          onChange={(e)=>setTitle(e.target.value)}
          className="w-full p-2 rounded bg-zinc-900"
        />

        <input
          type="date"
          value={date}
          onChange={(e)=>setDate(e.target.value)}
          className="w-full p-2 rounded bg-zinc-900"
        />

        <input
          type="time"
          value={time}
          onChange={(e)=>setTime(e.target.value)}
          className="w-full p-2 rounded bg-zinc-900"
        />

        <button
          onClick={addSchedule}
          className="w-full bg-cyan-500 rounded p-2 font-bold"
        >
          + Add Schedule
        </button>

      </CardContent>
    </Card>
  );
}