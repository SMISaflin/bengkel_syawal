"use client";

import { IconType } from "react-icons";

interface ActionButtonProps {
    icon: IconType;
    title: string;
    color?: "blue" | "green" | "yellow" | "red" | "gray";
    onClick?: () => void;
}

export default function ActionButton({
    icon: Icon,
    title,
    color = "blue",
    onClick,
}: ActionButtonProps) {
    const colors = {
        blue: {
            bg: "bg-blue-100",
            text: "text-blue-600",
            hover: "hover:bg-blue-600 hover:text-white",
        },
        green: {
            bg: "bg-green-100",
            text: "text-green-600",
            hover: "hover:bg-green-600 hover:text-white",
        },
        yellow: {
            bg: "bg-yellow-100",
            text: "text-yellow-600",
            hover: "hover:bg-yellow-500 hover:text-white",
        },
        red: {
            bg: "bg-red-100",
            text: "text-red-600",
            hover: "hover:bg-red-600 hover:text-white",
        },
        gray: {
            bg: "bg-gray-100",
            text: "text-gray-600",
            hover: "hover:bg-gray-600 hover:text-white",
        },
    };

    const style = colors[color];

    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            className={`
                w-9 h-9
                rounded-lg
                flex items-center justify-center
                transition-all duration-200
                shadow-sm
                ${style.bg}
                ${style.text}
                ${style.hover}
            `}
        >
            <Icon className="text-lg" />
        </button>
    );
}