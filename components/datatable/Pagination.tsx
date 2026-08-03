"use client";

interface Props {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
}

export default function Pagination({
    page,
    totalPages,
    onChange,
}: Props) {
    return (
        <div className="flex justify-end items-center gap-2 mt-5">

            <button
                disabled={page === 1}
                onClick={() => onChange(page - 1)}
                className="px-4 py-2 rounded border disabled:opacity-50"
            >
                Sebelumnya
            </button>

            <span className="font-medium">
                {page} / {totalPages}
            </span>

            <button
                disabled={page === totalPages}
                onClick={() => onChange(page + 1)}
                className="px-4 py-2 rounded border disabled:opacity-50"
            >
                Berikutnya
            </button>

        </div>
    );
}