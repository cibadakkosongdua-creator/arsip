import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const BUCKET      = "avatars";
const MAX_SIZE    = 5 * 1024 * 1024; // 5MB
const ALLOWED     = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file     = formData.get("file") as File | null;
    const pegawaiId = formData.get("pegawaiId") as string | null;

    if (!file)                       return NextResponse.json({ error: "File wajib ada"                    }, { status: 400 });
    if (!pegawaiId)                  return NextResponse.json({ error: "ID Pegawai wajib ada"              }, { status: 400 });
    if (file.size > MAX_SIZE)        return NextResponse.json({ error: "Ukuran maksimum foto adalah 5MB"   }, { status: 400 });
    if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Format harus PNG, JPG, atau WebP" }, { status: 400 });

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Supabase tidak terkonfigurasi di server" }, { status: 500 });
    }

    // Authenticate user to ensure they are logged in
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll(); },
          setAll() {}
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });

    // Use service role to bypass storage RLS for "avatars" bucket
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

    const ext      = file.type === "image/webp" ? "webp" : file.type === "image/png" ? "png" : "jpg";
    const filePath = `pegawai/${pegawaiId}/avatar.${ext}`;

    const buffer = await file.arrayBuffer();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(filePath, buffer, { contentType: file.type, upsert: true });

    if (uploadError) throw new Error(uploadError.message);

    const { data: urlData } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(filePath);
    const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`; // bust cache

    // Update pegawai table
    const { error: updateError } = await supabaseAdmin
      .from("pegawai")
      .update({ foto_url: urlData.publicUrl, updated_at: new Date().toISOString() })
      .eq("id", pegawaiId);

    if (updateError) throw new Error(updateError.message);

    return NextResponse.json({ success: true, url: publicUrl, message: "Foto profil berhasil diperbarui via Supabase!" });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Server error" }, { status: 500 });
  }
}
