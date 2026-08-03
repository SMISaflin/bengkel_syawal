"use client";

import { ReactNode } from "react";

interface ActionButtonProps {
    label: string;
    icon: ReactNode;
    color?: "blue" | "green" | "red" | "gray";
    onClick?: () => void;
    disabled?: boolean;
    type?: "button" | "submit";
    fullWidth?: boolean;
}

const colors = {
    blue: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
    green: "bg-green-600 hover:bg-green-700 focus:ring-green-500",
    red: "bg-red-600 hover:bg-red-700 focus:ring-red-500",
    gray: "bg-gray-600 hover:bg-gray-700 focus:ring-gray-500",
};

export default function ActionButton({
    label,
    icon,
    color = "blue",
    onClick,
    disabled = false,
    type = "button",
    fullWidth = true,
}: ActionButtonProps) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
        flex items-center justify-center gap-2
        rounded-lg
        px-4 py-3
        text-white
        font-medium
        transition-all
        duration-200
        focus:outline-none
        focus:ring-2
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${fullWidth ? "w-full" : ""}
        ${colors[color]}
      `}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
}