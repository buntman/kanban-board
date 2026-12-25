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
                className="w-full py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg text-sm font-medium transition"
            >
                + Add a card
            </button>
        );
    }

    return (
        <form
            onSubmit={submit}
            className="space-y-2"
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                    close();
                }
            }}
        >
            <input
                type="text"
                value={data.name}
                onChange={(e) => setData("name", e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        submit(e);
                    }
                    if (e.key === "Escape") {
                        close();
                    }
                }}
                placeholder="Enter card name..."
                aria-label="Task name"
                autoFocus
                className="w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
            />

            {errors.name && (
                <div className="text-red-500 text-xs">{errors.name}</div>
            )}

            <div className="flex items-center gap-2">
                <button
                    type="submit"
                    disabled={processing || !data.name.trim()}
                    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    Add card
                </button>
                <button
                    type="button"
                    onClick={close}
                    aria-label="Cancel"
                    className="rounded-lg px-2 py-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                >
                    X
                </button>
            </div>
        </form>
    );
}
