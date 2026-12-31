import { useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import CardMenu from "./CardMenu";

export default function CardHeader({ card, onDelete }) {
    const [isEditing, setIsEditing] = useState(false);
    const isSaving = useRef(false);

    const { data, setData, patch, errors, reset, clearErrors } = useForm({
        name: card.name,
    });

    const startEditing = () => {
        setData("name", card.name);
        clearErrors();
        isSaving.current = false;
        setIsEditing(true);
    };

    const close = () => {
        setIsEditing(false);
        clearErrors();
        reset();
    };

    const save = () => {
        const name = data.name.trim();

        // Nothing to save → just exit.
        if (!name || name === card.name) {
            close();
            return;
        }

        // Enter already fired this; don't send a second PATCH from the blur.
        if (isSaving.current) {
            return;
        }

        isSaving.current = true;

        patch(route("project-cards.update", card.id), {
            preserveScroll: true,
            onSuccess: () => setIsEditing(false),
            onError: () => {
                // Stay in edit mode so the error stays visible and can be fixed.
                isSaving.current = false;
            },
        });
    };

    const submit = (e) => {
        e.preventDefault();
        save();
    };

    return (
        <div className="flex justify-between items-start mb-4 px-1 gap-2">
            {isEditing ? (
                <form onSubmit={submit} className="flex-1">
                    <input
                        type="text"
                        value={data.name}
                        onChange={(e) => setData("name", e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") {
                                close();
                            }
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onBlur={save}
                        aria-label="Column name"
                        autoFocus
                        className="w-full card-name rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                    />

                    {errors.name && (
                        <div className="text-red-500 text-xs">
                            {errors.name}
                        </div>
                    )}
                </form>
            ) : (
                <>
                    <h3 className="type-section-title min-w-0 flex-1 break-words">
                        {card.name}
                    </h3>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                        <span
                            title="Total cards"
                            aria-label={`Total cards: ${card.tasks?.length ?? 0}`}
                            className="text-sm text-gray-900 tabular-nums"
                        >
                            {card.tasks?.length ?? 0}
                        </span>
                        <CardMenu onRename={startEditing} onDelete={onDelete} />
                    </div>
                </>
            )}
        </div>
    );
}
