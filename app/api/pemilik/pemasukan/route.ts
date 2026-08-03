import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function toNumber(val: any): number {
    return val ? Number(val.toString()) : 0;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const mode = searchParams.get("mode") || "bulanan"; // harian | bulanan | tahunan
        const date = searchParams.get("date"); // YYYY-MM-DD
        const month = parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`);
        const year = parseInt(searchParams.get("year") || `${new Date().getFullYear()}`);
        const kategori = searchParams.get("kategori") || "";
        const search = searchParams.get("search") || "";

        // 1. Range Tanggal Periode
        let startDate: Date;
        let endDate: Date;

        if (mode === "harian") {
            const selectedDate = date ? new Date(date) : new Date();
            startDate = new Date(selectedDate.setHours(0, 0, 0, 0));
            endDate = new Date(selectedDate.setHours(23, 59, 59, 999));
        } else if (mode === "tahunan") {
            startDate = new Date(year, 0, 1);
            endDate = new Date(year, 11, 31, 23, 59, 59, 999);
        } else {
            // Bulanan (Default)
            startDate = new Date(year, month - 1, 1);
            endDate = new Date(year, month, 0, 23, 59, 59, 999);
        }

        // 2. Build Where Clause
        const dateFilter = {
            tanggal: {
                gte: startDate,
                lte: endDate,
            },
        };

        // 3. Query Data Pemasukan Beserta Relasi Transaksi
        const listPemasukan = await prisma.pemasukan.findMany({
            where: {
                ...dateFilter,
                ...(search
                    ? {
                        OR: [
                            { keterangan: { contains: search } },
                            { transaksi: { noTransaksi: { contains: search } } },
                            { transaksi: { pelanggan: { nama: { contains: search } } } },
                            { transaksi: { pelanggan: { plat_nomor: { contains: search } } } },
                        ],
                    }
                    : {}),
            },
            include: {
                transaksi: {
                    include: {
                        pelanggan: true,
                        mekanik: true,
                    },
                },
            },
            orderBy: { tanggal: "desc" },
        });

        // 4. Hitung Ringkasan & Stat Cards
        const totalPemasukan = listPemasukan.reduce(
            (acc, curr) => acc + toNumber(curr.jumlah),
            0
        );
        const totalTransaksi = listPemasukan.length;

        let daysInPeriod = 1;
        if (mode === "bulanan") {
            daysInPeriod = new Date(year, month, 0).getDate();
        } else if (mode === "tahunan") {
            daysInPeriod = 365;
        }
        const rataRataPerHari = Math.round(totalPemasukan / daysInPeriod);

        // Hitung Total Jasa vs Total Sparepart untuk menentukan Alokasi Utama
        let totalJasa = 0;
        let totalSparepart = 0;

        const formattedList = listPemasukan.map((item) => {
            const jasaAmt = toNumber(item.transaksi?.totalJasa);
            const spAmt = toNumber(item.transaksi?.totalSparepart);
            totalJasa += jasaAmt;
            totalSparepart += spAmt;

            return {
                id: item.id,
                tanggal: item.tanggal,
                noTransaksi: item.transaksi?.noTransaksi || "-",
                pelanggan: item.transaksi?.pelanggan?.nama || "Umum",
                platNomor: item.transaksi?.pelanggan?.plat_nomor || "-",
                mekanik: item.transaksi?.mekanik?.nama || "-",
                totalJasa: jasaAmt,
                totalSparepart: spAmt,
                jumlah: toNumber(item.jumlah),
                keterangan: item.keterangan || "Transaksi Kasir/Servis",
            };
        });

        // Kategori Dominan Sumber Pemasukan
        let alokasiUtamaNama = "Penjualan Part";
        let alokasiUtamaTotal = totalSparepart;

        if (totalJasa > totalSparepart) {
            alokasiUtamaNama = "Jasa Servis";
            alokasiUtamaTotal = totalJasa;
        }

        const alokasiUtamaPersen =
            totalPemasukan > 0
                ? Math.round((alokasiUtamaTotal / totalPemasukan) * 100)
                : 0;

        return NextResponse.json({
            success: true,
            data: {
                summary: {
                    totalPemasukan,
                    rataRataPerHari,
                    totalTransaksi,
                    alokasiUtama: {
                        nama: alokasiUtamaNama,
                        persen: alokasiUtamaPersen,
                    },
                },
                list: formattedList,
            },
        });
    } catch (error: any) {
        console.error("API Error Laporan Pemasukan:", error);
        return NextResponse.json(
            { success: false, message: "Gagal mengambil data pemasukan" },
            { status: 500 }
        );
    }
}