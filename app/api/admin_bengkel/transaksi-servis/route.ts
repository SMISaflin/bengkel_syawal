import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Interface Payload yang Lebih Fleksibel
interface ItemJasaInput {
    id?: number;
    jasaId?: number;
    harga: number;
}

interface ItemSparepartInput {
    id?: number;
    sparepartId?: number;
    qty: number;
    harga: number;
}

// =========================================================================
// 1. GET: Mengambil Semua Transaksi Servis (Lengkap dengan Relasi)
// =========================================================================
export async function GET() {
    try {
        const transaksi = await prisma.transaksiServis.findMany({
            include: {
                pelanggan: true,
                mekanik: true,
                jasa: {
                    include: {
                        jasa: true,
                    },
                },
                sparepart: {
                    include: {
                        sparepart: true,
                    },
                },
                pemasukan: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({
            success: true,
            data: transaksi,
        });
    } catch (error) {
        console.error("GET Transaksi Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Gagal mengambil data transaksi servis",
                error: error instanceof Error ? error.message : "Internal Server Error",
            },
            { status: 500 }
        );
    }
}

// =========================================================================
// 2. POST: Membuat Transaksi Servis Baru + Potong Stok + Catat Pemasukan
// =========================================================================
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            pelangganId,
            mekanikId,
            jasa = [],
            sparepart = [],
        }: {
            pelangganId: number;
            mekanikId: number;
            jasa: ItemJasaInput[];
            sparepart: ItemSparepartInput[];
        } = body;

        // --- Validasi Input Wajib ---
        if (!pelangganId || !mekanikId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Pelanggan dan Mekanik wajib dipilih!",
                },
                { status: 400 }
            );
        }

        if (jasa.length === 0 && sparepart.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Transaksi harus memiliki minimal 1 Jasa Servis atau 1 Sparepart!",
                },
                { status: 400 }
            );
        }

        // --- Jalankan Dalam Prisma Transaction ---
        const newTransaksi = await prisma.$transaction(async (tx) => {
            // 1. Hitung Total Jasa & Format Data Jasa
            const detailJasaData = [];
            let totalJasa = 0;

            for (const item of jasa) {
                const targetJasaId = Number(item.jasaId || item.id);
                if (!targetJasaId) {
                    throw new Error("ID Jasa tidak valid atau kosong.");
                }

                const hargaItem = Number(item.harga || 0);
                totalJasa += hargaItem;

                detailJasaData.push({
                    jasaId: targetJasaId,
                    harga: hargaItem,
                });
            }

            // 2. Hitung Total Sparepart & Cek Stok
            let totalSparepart = 0;
            const detailSparepartData = [];

            for (const item of sparepart) {
                // Mendukung properti sparepartId maupun id dari frontend
                const targetSparepartId = Number(item.sparepartId || item.id);

                if (!targetSparepartId) {
                    throw new Error("ID Sparepart tidak valid atau kosong.");
                }

                const sp = await tx.sparepart.findUnique({
                    where: { id: targetSparepartId },
                });

                if (!sp) {
                    throw new Error(`Sparepart dengan ID ${targetSparepartId} tidak ditemukan.`);
                }

                const qtyNum = Number(item.qty || 1);

                // Cek kecukupan stok
                if (sp.stok < qtyNum) {
                    throw new Error(
                        `Stok sparepart '${sp.nama}' tidak cukup! (Stok tersedia: ${sp.stok}, diminta: ${qtyNum})`
                    );
                }

                const hargaItem = Number(item.harga || sp.hargaJual);
                const subtotal = hargaItem * qtyNum;
                totalSparepart += subtotal;

                // Kurangi stok sparepart
                await tx.sparepart.update({
                    where: { id: targetSparepartId },
                    data: {
                        stok: {
                            decrement: qtyNum,
                        },
                    },
                });

                detailSparepartData.push({
                    sparepartId: targetSparepartId,
                    qty: qtyNum,
                    harga: hargaItem,
                    subtotal: subtotal,
                });
            }

            // Total Keseluruhan
            const totalBayar = totalJasa + totalSparepart;

            // 3. Generate Nomor Transaksi Otomatis (Format: TRX-YYYYMMDD-0001)
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            const datePrefix = `TRX-${year}${month}${day}`;

            // Cari transaksi terakhir hari ini
            const lastTx = await tx.transaksiServis.findFirst({
                where: {
                    noTransaksi: {
                        startsWith: datePrefix,
                    },
                },
                orderBy: {
                    id: "desc",
                },
            });

            let nextNumber = 1;
            if (lastTx) {
                const parts = lastTx.noTransaksi.split("-");
                if (parts.length === 3) {
                    const lastSequence = parseInt(parts[2], 10);
                    if (!isNaN(lastSequence)) {
                        nextNumber = lastSequence + 1;
                    }
                }
            }

            const noTransaksi = `${datePrefix}-${String(nextNumber).padStart(4, "0")}`;

            // 4. Create TransaksiServis beserta Detail Jasa & Sparepart
            const createdTx = await tx.transaksiServis.create({
                data: {
                    noTransaksi,
                    pelangganId: Number(pelangganId),
                    mekanikId: Number(mekanikId),
                    totalJasa,
                    totalSparepart,
                    totalBayar,
                    jasa: {
                        create: detailJasaData,
                    },
                    sparepart: {
                        create: detailSparepartData,
                    },
                },
            });

            // 5. Otomatis Tambah Catatan Pemasukan
            await tx.pemasukan.create({
                data: {
                    transaksiId: createdTx.id,
                    jumlah: totalBayar,
                    keterangan: `Pemasukan Transaksi Servis ${createdTx.noTransaksi}`,
                },
            });

            return createdTx;
        });

        return NextResponse.json(
            {
                success: true,
                message: "Transaksi servis berhasil disimpan",
                data: newTransaksi,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST Transaksi Error:", error);
        return NextResponse.json(
            {
                success: false,
                message: error instanceof Error ? error.message : "Gagal membuat transaksi",
            },
            { status: 400 }
        );
    }
}