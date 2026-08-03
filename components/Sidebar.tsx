"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    FiHome,
    FiUsers,
    FiPackage,
    FiTool,
    FiClipboard,
    FiTrendingUp,
    FiTrendingDown,
    FiFileText,
    FiX,
} from "react-icons/fi";

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const menus = [
    {
        title: "Dashboard",
        icon: FiHome,
        href: "/admin_bengkel",
    },
    {
        heading: "MASTER DATA",
    },
    {
        title: "Pelanggan",
        icon: FiUsers,
        href: "/admin_bengkel/pelanggan",
    },
    {
        title: "Mekanik",
        icon: FiUsers,
        href: "/admin_bengkel/mekanik",
    },
    {
        title: "Sparepart",
        icon: FiPackage,
        href: "/admin_bengkel/sparepart",
    },
    {
        title: "Jasa Servis",
        icon: FiTool,
        href: "/admin_bengkel/jasa-servis",
    },
    {
        heading: "TRANSAKSI",
    },
    {
        title: "Transaksi Servis",
        icon: FiClipboard,
        href: "/admin_bengkel/transaksi-servis",
    },
    {
        title: "Pemasukan",
        icon: FiTrendingUp,
        href: "/admin_bengkel/pemasukan",
    },
    {
        title: "Pengeluaran",
        icon: FiTrendingDown,
        href: "/admin_bengkel/pengeluaran",
    },
    {
        heading: "LAPORAN",
    },
    {
        title: "Laporan",
        icon: FiFileText,
        href: "/admin_bengkel/laporan",
    },
];

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Backdrop / Overlay Gelap saat Mobile Sidebar Terbuka */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden transition-opacity cursor-pointer"
                />
            )}

            {/* Elemen Sidebar */}
            <aside
                className={`
          fixed
          top-0
          left-0
          z-50
          w-64
          h-screen
          bg-[#072B63]
          text-white
          shadow-xl
          flex
          flex-col
          transition-transform
          duration-300
          ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
            >
                {/* ================= LOGO VECTOR ================= */}
                <div className="h-20 bg-[#061F49] flex items-center justify-between px-3 border-b border-blue-900">
                    <Link
                        href="/admin_bengkel"
                        onClick={onClose}
                        className="flex items-center w-full pr-2"
                    >
                        <svg
                            viewBox="0 0 500 120"
                            className="w-full h-12"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                <linearGradient id="bsmGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#FF007F" />
                                    <stop offset="50%" stopColor="#E1007E" />
                                    <stop offset="100%" stopColor="#7900FF" />
                                </linearGradient>

                                <filter id="strokeOutline">
                                    <feMorphology operator="dilate" radius="1.5" in="SourceAlpha" result="thicken" />
                                    <feFlood floodColor="#000000" result="color" />
                                    <feComposite in="color" in2="thicken" operator="in" result="outline" />
                                    <feMerge>
                                        <feMergeNode in="outline" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>

                            <path
                                d="M 10,12 L 440,12 L 490,60 L 440,108 L 10,108 L 60,60 Z"
                                fill="#000000"
                                stroke="#000000"
                                strokeWidth="3"
                                strokeLinejoin="round"
                            />

                            <g transform="skewX(-16)">
                                <text
                                    x="92"
                                    y="78"
                                    fill="#000000"
                                    fontSize="72"
                                    fontWeight="900"
                                    fontFamily="Impact, Arial Black, sans-serif"
                                    letterSpacing="-1"
                                >
                                    BSM
                                </text>

                                <text
                                    x="88"
                                    y="74"
                                    fill="url(#bsmGradient)"
                                    fontSize="72"
                                    fontWeight="900"
                                    fontFamily="Impact, Arial Black, sans-serif"
                                    letterSpacing="-1"
                                >
                                    BSM
                                </text>

                                <text
                                    x="98"
                                    y="98"
                                    fill="#FFFFFF"
                                    fontSize="16"
                                    fontWeight="900"
                                    fontFamily="Arial Black, sans-serif"
                                    letterSpacing="1.2"
                                    filter="url(#strokeOutline)"
                                >
                                    BENGKEL SYAWAL MOTOR
                                </text>
                            </g>
                        </svg>
                    </Link>

                    {/* Tombol Close khusus Mobile */}
                    <button
                        type="button"
                        onClick={onClose}
                        className="lg:hidden text-white p-1 hover:bg-blue-900 rounded-lg transition cursor-pointer"
                        aria-label="Tutup Sidebar"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                {/* ================= MENU ================= */}
                <nav className="flex-1 overflow-y-auto py-4">
                    {menus.map((item, index) => {
                        if ("heading" in item) {
                            return (
                                <div
                                    key={index}
                                    className="px-6 pt-5 pb-2 text-xs font-bold uppercase tracking-widest text-blue-200"
                                >
                                    {item.heading}
                                </div>
                            );
                        }

                        const Icon = item.icon;

                        // Logika Active State yang Akurat
                        const isActive =
                            item.href === "/admin_bengkel"
                                ? pathname === "/admin_bengkel"
                                : pathname === item.href || pathname.startsWith(item.href + "/");

                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                onClick={onClose}
                                className={`group flex items-center gap-4 px-6 py-3 transition-all duration-200 ${isActive
                                        ? "bg-[#0D4E9E] border-l-4 border-white"
                                        : "hover:bg-[#0A3F81]"
                                    }`}
                            >
                                <Icon
                                    size={18}
                                    className={`${isActive
                                            ? "text-white"
                                            : "text-blue-100 group-hover:text-white"
                                        }`}
                                />
                                <span className="text-sm font-medium">{item.title}</span>
                            </Link>
                        );
                    })}
                </nav>
            </aside>
        </>
    );
}