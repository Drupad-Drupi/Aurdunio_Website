import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST() {
  try {
    const { data, error } = await supabase
      .from("fingerprints")
      .select("*")
      .limit(1);

    return NextResponse.json({
      success: true,
      data,
      error,
    });

  } catch (err: any) {
    return NextResponse.json({
      success: false,
      error: err.message,
    });
  }
}