"use client";

import { IconType } from "react-icons";

interface StatistikCardProps {
    title: string;
    value: string;
    icon: IconType;
    color?: string;
    subtitle?: string;
}

export default function StatistikCard({
    title,
    value,
    icon: Icon,
    color = "bg-blue-500",
    subtitle,
}: StatistikCardProps) {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 p-5">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-gray-500">{title}</p>

                    <h2 className="mt-2 text-3xl font-bold text-gray-800">
                        {value}
                    </h2>

                    {subtitle && (
                        <p className="mt-2 text-xs text-gray-400">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div
                    className={`${color} w-16 h-16 rounded-2xl flex items-center justify-center shadow-md`}
                >
                    <Icon className="text-white text-3xl" />
                </div>
            </div>
        </div>
    );
}