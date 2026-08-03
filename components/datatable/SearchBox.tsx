"use client";

import { FiSearch } from "react-icons/fi";

interface Props {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export default function SearchBox({
    value,
    onChange,
    placeholder,
}: Props) {
    return (
        <div className="relative w-full md:w-72">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />

            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-lg border pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
        </div>
    );
}