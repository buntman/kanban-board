import { useState } from "react";
import { useForm } from "@inertiajs/react";

export default function TaskForm({ card }) {
    const [isOpen, setIsOpen] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            name: "",
        });

    const close = () => {
        reset();
        clearErrors();
        setIsOpen(false);
    };

    const submit = (e) => {
        e.preventDefault();

        if (processing || !data.name.trim()) {
            return;
        }

        post(route("tasks.store", card.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setIsOpen(false);
            },
        });
    };

    if (!isOpen) {
        return (
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="mt-4 w-full py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg text-sm font-medium transition"
            >
                + Add a card
            </button>
        );
    }

    return (
        <form onSubmit={submit} className="mt-4 space-y-2">
            <input
                type="text"
                value={data.name}
                onChange={(e) => setData("name", e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        submit(e);
                    }
                }}
                onBlur={close}
                placeholder="Enter card name..."
                aria-label="Task name"
                autoFocus
                className="w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
            />

            {errors.name && (
                <div className="text-red-500 text-xs">{errors.name}</div>
            )}
        </form>
    );
}
