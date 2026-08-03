import React from "react";
import PemilikLayoutWrapper from "@/components/PemilikLayoutWrapper";

export const metadata = {
    title: "Bengkel Syawal - Dashboard Pemilik",
    description: "Aplikasi Manajemen Bengkel Syawal",
};

export default function PemilikLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <PemilikLayoutWrapper>{children}</PemilikLayoutWrapper>;
}