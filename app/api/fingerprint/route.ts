// app/api/fingerprint/register/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initializes Supabase using your service role key (safely bypasses RLS on server)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, role, fingerId, faceDescriptor } = body;

    if (!fingerId) {
      return NextResponse.json(
        { success: false, error: "Missing physical Hardware finger tracking reference ID." },
        { status: 400 }
      );
    }

    // Insert directly into your table public.fingerprints matching your exact constraints
    const { data, error } = await supabase
      .from('fingerprints')
      .insert([
        {
          name: name,
          email: email || null,
          role: role || null,
          finger_id: parseInt(fingerId),
          face_descriptor: faceDescriptor || null // JavaScript standard number array map natively to double precision[]
        }
      ])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, user: data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}