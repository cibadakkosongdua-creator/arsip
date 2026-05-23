import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

// Initialize Supabase Admin client to bypass RLS
const supabaseAdmin = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    cookies: {
      getAll() { return []; },
      setAll() {}
    }
  }
);

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from("pegawai")
      .select("*")
      .eq("is_active", true)
      .order("nama");

    if (error) {
      console.error("API Pegawai GET Error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("API Pegawai GET Exception:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    const { data, error } = await supabaseAdmin
      .from("pegawai")
      .insert(body)
      .select()
      .single();

    if (error) {
      console.error("API Pegawai POST Error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("API Pegawai POST Exception:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    
    const { data, error } = await supabaseAdmin
      .from("pegawai")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("API Pegawai PUT Error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error("API Pegawai PUT Exception:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const { error } = await supabaseAdmin
      .from("pegawai")
      .update({ is_active: false })
      .eq("id", id);

    if (error) {
      console.error("API Pegawai DELETE Error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("API Pegawai DELETE Exception:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
