import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ message: "File tidak ditemukan" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Buat nama file unik
  const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const filePath = path.join(process.cwd(), "public/uploads", filename);

  // Simpan file ke folder public/uploads
  await writeFile(filePath, buffer);

  // Return URL publik gambar
  return NextResponse.json({ url: `/uploads/${filename}` });
}