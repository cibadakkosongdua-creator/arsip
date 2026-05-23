import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export async function GET() {
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.listUsers();
  
  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 500 });
  }

  const { data: profiles } = await supabaseAdmin
    .from("profiles")
    .select("*");

  const users = authData.users.map(u => {
    const profile = profiles?.find(p => p.id === u.id) || {};
    
    // Auto-generate initials
    const name = profile.full_name || "Tanpa Nama";
    const initials = name
      .split(" ")
      .map((n: string) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    return {
      id: u.id,
      name: name,
      email: u.email,
      role: profile.role || "viewer",
      joined: u.created_at,
      active: true, // Supabase Auth doesn't have simple 'active' flag without banned_until
      initials: initials
    };
  });

  return NextResponse.json(users);
}
