"use client";

import React, { useState } from "react";
import Header from "@/components/HeaderPemilik";
import SidebarPemilik from "@/components/SidebarPemilik";

export default function PemilikLayoutWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <>
            {/* Backdrop untuk mobile saat sidebar terbuka */}
            {isSidebarOpen && (
                <div
                    onClick={() => setIsSidebarOpen(false)}
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden transition-opacity"
                />
            )}

            {/* Sidebar Fixed */}
            <div
                className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <SidebarPemilik />
            </div>

            {/* Area Konten Utama */}
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                {/* Header Fixed */}
                <div className="sticky top-0 z-30 w-full">
                    <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
                </div>

                <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </>
    );
}