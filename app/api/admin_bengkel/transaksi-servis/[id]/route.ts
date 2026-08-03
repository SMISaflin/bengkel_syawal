import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Pastikan path helper prisma sesuai project Anda

interface ItemJasaInput {
    jasaId: number;
    harga: number;
}

interface ItemSparepartInput {
    sparepartId: number;
    qty: number;
    harga: number;
}

// =========================================================================
// 1. GET BY ID: Ambil Detail 1 Transaksi
// =========================================================================
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params; // Next.js 15+ wajib await params
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID Transaksi tidak valid" },
                { status: 400 }
            );
        }

        const transaksi = await prisma.transaksiServis.findUnique({
            where: { id: numId },
            include: {
                pelanggan: true,
                mekanik: true,
                jasa: {
                    include: { jasa: true },
                },
                sparepart: {
                    include: { sparepart: true },
                },
                pemasukan: true,
            },
        });

        if (!transaksi) {
            return NextResponse.json(
                { success: false, message: "Transaksi tidak ditemukan" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: transaksi,
        });
    } catch (error) {
        console.error("GET Transaksi BY ID Error:", error);
        return NextResponse.json(
            { success: false, message: "Gagal mengambil data detail transaksi" },
            { status: 500 }
        );
    }
}

// =========================================================================
// 2. PUT: Edit Transaksi + Kembalikan & Rekalkulasi Stok Sparepart
// =========================================================================
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID Transaksi tidak valid" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const {
            pelangganId,
            mekanikId,
            jasa = [],
            sparepart = [],
        }: {
            pelangganId?: number;
            mekanikId?: number;
            jasa?: ItemJasaInput[];
            sparepart?: ItemSparepartInput[];
        } = body;

        const updatedTransaksi = await prisma.$transaction(async (tx) => {
            // 1. Cek keberadaan transaksi lama beserta detail sparepart-nya
            const oldTx = await tx.transaksiServis.findUnique({
                where: { id: numId },
                include: { sparepart: true },
            });

            if (!oldTx) {
                throw new Error("Transaksi tidak ditemukan.");
            }

            // 2. Kembalikan (RESTORE) stok sparepart dari transaksi lama
            for (const oldItem of oldTx.sparepart) {
                await tx.sparepart.update({
                    where: { id: oldItem.sparepartId },
                    data: {
                        stok: {
                            increment: oldItem.qty, // Stok dikembalikan
                        },
                    },
                });
            }

            // 3. Hitung Total Jasa Baru
            const totalJasa = jasa.reduce(
                (sum, item) => sum + Number(item.harga || 0),
                0
            );

            // 4. Hitung Total Sparepart Baru & Kurangi Stok Baru
            let totalSparepart = 0;
            const detailSparepartData = [];

            for (const item of sparepart) {
                const sp = await tx.sparepart.findUnique({
                    where: { id: item.sparepartId },
                });

                if (!sp) {
                    throw new Error(`Sparepart dengan ID ${item.sparepartId} tidak ditemukan.`);
                }

                // Validasi stok yang tersedia setelah di-restore
                if (sp.stok < item.qty) {
                    throw new Error(
                        `Stok '${sp.nama}' tidak mencukupi! (Tersedia: ${sp.stok}, Diminta: ${item.qty})`
                    );
                }

                const subtotal = Number(item.harga) * Number(item.qty);
                totalSparepart += subtotal;

                // Kurangi stok baru
                await tx.sparepart.update({
                    where: { id: item.sparepartId },
                    data: {
                        stok: {
                            decrement: item.qty,
                        },
                    },
                });

                detailSparepartData.push({
                    sparepartId: item.sparepartId,
                    qty: item.qty,
                    harga: item.harga,
                    subtotal: subtotal,
                });
            }

            const totalBayar = totalJasa + totalSparepart;

            // 5. Hapus detail relasi lama (DetailJasa & DetailSparepart)
            await tx.detailJasa.deleteMany({ where: { transaksiId: numId } });
            await tx.detailSparepart.deleteMany({ where: { transaksiId: numId } });

            // 6. Update Transaksi Utama
            const updated = await tx.transaksiServis.update({
                where: { id: numId },
                data: {
                    pelangganId: pelangganId ? Number(pelangganId) : oldTx.pelangganId,
                    mekanikId: mekanikId ? Number(mekanikId) : oldTx.mekanikId,
                    totalJasa,
                    totalSparepart,
                    totalBayar,
                    jasa: {
                        create: jasa.map((j) => ({
                            jasaId: j.jasaId,
                            harga: j.harga,
                        })),
                    },
                    sparepart: {
                        create: detailSparepartData,
                    },
                },
            });

            // 7. Update Record Pemasukan
            await tx.pemasukan.update({
                where: { transaksiId: numId },
                data: {
                    jumlah: totalBayar,
                },
            });

            return updated;
        });

        return NextResponse.json({
            success: true,
            message: "Transaksi servis berhasil diperbarui",
            data: updatedTransaksi,
        });
    } catch (error) {
        console.error("PUT Transaksi Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error ? error.message : "Gagal memperbarui transaksi",
            },
            { status: 400 }
        );
    }
}

// =========================================================================
// 3. DELETE: Hapus Transaksi + Return Stok Sparepart + Hapus Pemasukan
// =========================================================================
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const numId = Number(id);

        if (isNaN(numId)) {
            return NextResponse.json(
                { success: false, message: "ID Transaksi tidak valid" },
                { status: 400 }
            );
        }

        await prisma.$transaction(async (tx) => {
            // 1. Cari transaksi & detail sparepart yang dipesan
            const transaksi = await tx.transaksiServis.findUnique({
                where: { id: numId },
                include: { sparepart: true },
            });

            if (!transaksi) {
                throw new Error("Transaksi tidak ditemukan.");
            }

            // 2. Kembalikan stok sparepart (RESTORE STOK)
            for (const item of transaksi.sparepart) {
                await tx.sparepart.update({
                    where: { id: item.sparepartId },
                    data: {
                        stok: {
                            increment: item.qty, // Stok bertambah kembali
                        },
                    },
                });
            }

            // 3. Hapus Transaksi (DetailJasa, DetailSparepart, & Pemasukan otomatis terhapus via onDelete: Cascade di Prisma Schema)
            await tx.transaksiServis.delete({
                where: { id: numId },
            });
        });

        return NextResponse.json({
            success: true,
            message: "Transaksi berhasil dihapus dan stok sparepart telah dikembalikan",
        });
    } catch (error) {
        console.error("DELETE Transaksi Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error ? error.message : "Gagal menghapus transaksi",
            },
            { status: 400 }
        );
    }
}