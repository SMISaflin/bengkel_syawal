"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    TrendingUp,
    TrendingDown,
    Wrench,
    ChevronRight,
    Users,
    ShieldCheck,
    User
} from "lucide-react";

export default function SidebarPemilik() {
    const pathname = usePathname();

    const navItems = [
        {
            label: "Dashboard",
            href: "/pemilik",
            icon: LayoutDashboard,
            color: "text-indigo-400",
            exact: true,
        },
    ];

    const laporanItems = [
        {
            label: "Pemasukan",
            href: "/pemilik/laporan/pemasukan",
            icon: TrendingUp,
            color: "text-emerald-400",
            badge: "Laba",
            badgeBg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        },
        {
            label: "Pengeluaran",
            href: "/pemilik/laporan/pengeluaran",
            icon: TrendingDown,
            color: "text-rose-400",
        },
        {
            label: "Stok Sparepart",
            href: "/pemilik/laporan/sparepart",
            icon: Wrench,
            color: "text-amber-400",
        },
    ];

    // Menu Manajemen Pengguna & RBAC
    const kelolaPenggunaItems = [
        {
            label: "Kelola Akun",
            href: "/pemilik/kelola-akun",
            icon: Users,
            color: "text-cyan-400",
            badge: "RBAC",
            badgeBg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
        },
    ];

    const isActive = (path: string, exact = false) => {
        return exact ? pathname === path : pathname.startsWith(path);
    };

    return (
        <aside className="w-64 bg-slate-950 text-white flex flex-col h-screen sticky top-0 left-0 border-r border-slate-800/80 z-30 font-sans select-none">

            {/* 1. Header & Logo BSM (Bengkel Syawal Motor) */}
            <div className="p-4 border-b border-slate-800/60">
                <Link href="/pemilik" className="block group">
                    <div className="bg-black/80 border border-slate-800 p-2.5 rounded-xl transition-all duration-300 group-hover:border-pink-500/40 group-hover:shadow-[0_0_15px_rgba(236,72,153,0.15)] flex flex-col items-center justify-center">
                        <div className="font-black italic text-3xl tracking-tighter bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 bg-clip-text text-transparent transform -skew-x-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                            BSM
                        </div>
                        <div className="text-[9px] font-black italic tracking-wider text-white uppercase transform -skew-x-6 -mt-1 drop-shadow-xs">
                            Bengkel Syawal Motor
                        </div>
                    </div>
                </Link>
            </div>

            {/* 2. Navigation List */}
            <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto custom-scrollbar">

                {/* Main Menu Section */}
                <div className="space-y-1">
                    <div className="px-3 pb-2 text-[10px] font-bold text-white/80 uppercase tracking-widest">
                        Main Menu
                    </div>
                    {navItems.map((item) => {
                        const active = isActive(item.href, item.exact);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${active
                                    ? "bg-indigo-600/20 text-white border border-indigo-500/40 shadow-xs"
                                    : "text-white/90 hover:text-white hover:bg-slate-900/80"
                                    }`}
                            >
                                {active && (
                                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                                )}

                                <div className="flex items-center gap-3">
                                    <Icon
                                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${active ? "text-indigo-400" : item.color
                                            }`}
                                    />
                                    <span className="group-hover:translate-x-0.5 transition-transform text-white">
                                        {item.label}
                                    </span>
                                </div>

                                {active && <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />}
                            </Link>
                        );
                    })}
                </div>

                {/* Laporan & Analitik Section */}
                <div className="space-y-1">
                    <div className="px-3 pb-2 text-[10px] font-bold text-white/80 uppercase tracking-widest flex items-center justify-between">
                        <span>Laporan & Analitik</span>
                    </div>

                    {laporanItems.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${active
                                    ? "bg-indigo-600/20 text-white border border-indigo-500/40 shadow-xs"
                                    : "text-white/90 hover:text-white hover:bg-slate-900/80"
                                    }`}
                            >
                                {active && (
                                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                                )}

                                <div className="flex items-center gap-3">
                                    <Icon
                                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${active ? "text-indigo-400" : item.color
                                            }`}
                                    />
                                    <span className="group-hover:translate-x-0.5 transition-transform text-white">
                                        {item.label}
                                    </span>
                                </div>

                                {item.badge ? (
                                    <span
                                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${item.badgeBg}`}
                                    >
                                        {item.badge}
                                    </span>
                                ) : active ? (
                                    <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                                ) : null}
                            </Link>
                        );
                    })}
                </div>

                {/* Pengaturan & Akses (RBAC) Section */}
                <div className="space-y-1">
                    <div className="px-3 pb-2 text-[10px] font-bold text-white/80 uppercase tracking-widest flex items-center justify-between">
                        <span>Hak Akses & Pengaturan</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    </div>

                    {kelolaPenggunaItems.map((item) => {
                        const active = isActive(item.href);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group ${active
                                    ? "bg-indigo-600/20 text-white border border-indigo-500/40 shadow-xs"
                                    : "text-white/90 hover:text-white hover:bg-slate-900/80"
                                    }`}
                            >
                                {active && (
                                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                                )}

                                <div className="flex items-center gap-3">
                                    <Icon
                                        className={`w-4 h-4 transition-transform group-hover:scale-110 ${active ? "text-indigo-400" : item.color
                                            }`}
                                    />
                                    <span className="group-hover:translate-x-0.5 transition-transform text-white">
                                        {item.label}
                                    </span>
                                </div>

                                {item.badge ? (
                                    <span
                                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${item.badgeBg}`}
                                    >
                                        {item.badge}
                                    </span>
                                ) : active ? (
                                    <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                                ) : null}
                            </Link>
                        );
                    })}
                </div>

            </nav>
        </aside>
    );
}