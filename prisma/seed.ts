import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Memulai seeding akun awal...");

    // Hash password untuk akun
    const hashedPasswordAdmin = await bcrypt.hash("admin123", 10);
    const hashedPasswordPemilik = await bcrypt.hash("pemilik123", 10);

    // 1. Buat / Update Akun Admin Bengkel
    const admin = await prisma.user.upsert({
        where: { email: "admin@gmail.com" },
        update: {},
        create: {
            name: "Admin Bengkel Syawal",
            email: "admin@gmail.com",
            password: hashedPasswordAdmin,
            role: Role.ADMIN_BENGKEL,
        },
    });

    // 2. Buat / Update Akun Pemilik Bengkel
    const pemilik = await prisma.user.upsert({
        where: { email: "bengkelsyawal@gmail.com" },
        update: {},
        create: {
            name: "Pemilik Bengkel Syawal",
            email: "bengkelsyawal@gmail.com",
            password: hashedPasswordPemilik,
            role: Role.PEMILIK,
        },
    });

    console.log("✅ Seeding selesai!");
    console.log("-----------------------------------------");
    console.log("🔑 Akun Admin Bengkel:");
    console.log(`   Email    : ${admin.email}`);
    console.log(`   Password : admin123`);
    console.log("-----------------------------------------");
    console.log("🔑 Akun Pemilik Bengkel:");
    console.log(`   Email    : ${pemilik.email}`);
    console.log(`   Password : pemilik123`);
    console.log("-----------------------------------------");
}

main()
    .catch((e) => {
        console.error("❌ Gagal seeding data:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });