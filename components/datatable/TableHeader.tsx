"use client";

import { ReactNode } from "react";

interface Props {
    title: string;
    button?: ReactNode;
    search?: ReactNode;
}

export default function TableHeader({
    title,
    button,
    search,
}: Props) {
    return (
        <div className="bg-white rounded-xl shadow border">

            <div className="border-b px-6 py-5">

                <h2 className="text-2xl font-bold">
                    {title}
                </h2>

            </div>

            <div className="p-6 flex flex-col md:flex-row md:justify-between gap-4">

                {button}

                {search}

            </div>

        </div>
    );
}