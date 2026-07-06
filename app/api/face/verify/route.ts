import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function euclideanDistance(a: number[], b: number[]) {
  let sum = 0;

  for (let i = 0; i < a.length; i++) {
    sum += Math.pow(a[i] - b[i], 2);
  }

  return Math.sqrt(sum);
}

export async function POST(req: NextRequest) {
  try {
    const { descriptor, userId } = await req.json();

    if (!descriptor || !userId) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing descriptor or userId",
        },
        { status: 400 }
      );
    }

    const { data: user, error } = await supabase
      .from("fingerprints")
      .select("face_descriptor,name")
      .eq("finger_id", userId)
      .single();

    if (error || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    if (!user.face_descriptor) {
      return NextResponse.json(
        {
          success: false,
          message: "No registered face",
        },
        { status: 404 }
      );
    }

    // Convert stored strings to numbers
    const storedDescriptor = user.face_descriptor.map((v: string) =>
      parseFloat(v)
    );

    const liveDescriptor = descriptor.map((v: any) => Number(v));

    const distance = euclideanDistance(
      storedDescriptor,
      liveDescriptor
    );

    console.log("Distance:", distance);

    // Adjust this threshold if needed
    const threshold = 0.5;

    if (distance < threshold) {
      return NextResponse.json({
        success: true,
        verified: true,
        distance,
        name: user.name,
      });
    }

    return NextResponse.json({
      success: false,
      verified: false,
      distance,
      message: "Face does not match",
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      { status: 500 }
    );
  }
}