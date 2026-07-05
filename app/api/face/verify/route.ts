// app/api/face/verify/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Step 9: Lightweight comparison calculator directly measuring vector arrays
function getEuclideanDistance(arr1: number[], arr2: number[]): number {
  if (arr1.length !== arr2.length) return 1.0;
  return Math.sqrt(
    arr1.reduce((sum, val, idx) => sum + Math.pow(val - arr2[idx], 2), 0)
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { descriptor, userId } = body;

    if (!descriptor || !userId) {
      return NextResponse.json(
        { success: false, error: "Missing face descriptor matrix array or target user reference." },
        { status: 400 }
      );
    }

    // Lookup user in your 'fingerprints' table using 'finger_id'
    const { data: user, error } = await supabase
      .from('fingerprints')
      .select('*')
      .eq('finger_id', parseInt(userId))
      .single();

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: "Target biometric profile matching this ID not found." },
        { status: 404 }
      );
    }

    const storedDescriptor = user.face_descriptor;
    if (!storedDescriptor) {
      return NextResponse.json(
        { success: false, error: "No facial matrix registered for this hardware slot." },
        { status: 400 }
      );
    }

    // Convert values safely to numbers to compare matrices accurately
    const parsedStored = storedDescriptor.map((v: string | number) => Number(v));
    const parsedIncoming = descriptor.map((v: string | number) => Number(v));

    const distance = getEuclideanDistance(parsedIncoming, parsedStored);
    console.log(`📐 Comparison completed. Vector distance: ${distance}`);

    // face-api.js threshold limit: lower than 0.6 means a confirmed match
    if (distance < 0.6) {
      return NextResponse.json({ success: true, message: "Identity verified. Access Granted." });
    } else {
      return NextResponse.json({ success: false, message: `Biometric mismatch. Distance: ${distance.toFixed(3)}` }, { status: 401 });
    }

  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}