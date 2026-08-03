"use client";

import { FiEdit, FiTrash2 } from "react-icons/fi";

interface Props {
    onEdit?: () => void;
    onDelete?: () => void;
}

export default function TableAction({
    onEdit,
    onDelete,
}: Props) {
    return (
        <div className="flex justify-center gap-3">

            <button
                onClick={onEdit}
                className="text-blue-600 hover:text-blue-800"
            >
                <FiEdit size={18} />
            </button>

            <button
                onClick={onDelete}
                className="text-red-600 hover:text-red-800"
            >
                <FiTrash2 size={18} />
            </button>

        </div>
    );
}