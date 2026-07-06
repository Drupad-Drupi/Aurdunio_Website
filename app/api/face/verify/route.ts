import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "Face Verify Route Working",
  });
}

export async function POST() {
  return NextResponse.json({
    success: true,
    message: "POST Working",
  });
}