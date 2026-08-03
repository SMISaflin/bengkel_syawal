"use client";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";

const data = [
    { bulan: "Jan", pendapatan: 4200000 },
    { bulan: "Feb", pendapatan: 5100000 },
    { bulan: "Mar", pendapatan: 4800000 },
    { bulan: "Apr", pendapatan: 6200000 },
    { bulan: "Mei", pendapatan: 5700000 },
    { bulan: "Jun", pendapatan: 6500000 },
    { bulan: "Jul", pendapatan: 7200000 },
    { bulan: "Agu", pendapatan: 6800000 },
    { bulan: "Sep", pendapatan: 7500000 },
    { bulan: "Okt", pendapatan: 8300000 },
    { bulan: "Nov", pendapatan: 7900000 },
    { bulan: "Des", pendapatan: 9100000 },
];

const formatRupiah = (value: number) => {
    return "Rp " + value.toLocaleString("id-ID");
};

export default function RevenueChart() {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">

            {/* Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                        Grafik Pendapatan
                    </h2>

                    <p className="text-sm text-gray-500">
                        Pendapatan Bengkel Tahun 2026
                    </p>
                </div>

                <div className="mt-3 sm:mt-0">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                        Tahun 2026
                    </span>
                </div>

            </div>

            {/* Chart */}
            <div className="h-[350px] w-full">

                <ResponsiveContainer width="100%" height="100%">

                    <AreaChart data={data}>

                        <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.5} />
                                <stop offset="95%" stopColor="#2563eb" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="bulan"
                            tick={{ fontSize: 12 }}
                        />

                        <YAxis
                            tickFormatter={(value) => `${value / 1000000} Jt`}
                            tick={{ fontSize: 12 }}
                        />

                        <Tooltip
                            formatter={(value) => formatRupiah(value as number)}
                            labelStyle={{ color: "#111827" }}
                        />

                        <Area
                            type="monotone"
                            dataKey="pendapatan"
                            stroke="#2563eb"
                            strokeWidth={3}
                            fill="url(#colorRevenue)"
                            activeDot={{
                                r: 6,
                            }}
                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}