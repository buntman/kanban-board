import { useEffect, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import Modal from "@/Components/Modal";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import DangerButton from "@/Components/DangerButton";
import MarkdownContent from "@/Components/MarkdownContent";
import TaskCompletionToggle from "./TaskCompletionToggle";

function isLongDescription(description) {
    if (!description) {
        return false;
    }

    return description.length > 280 || description.split("\n").length > 8;
}

export default function TaskDetailsModal({ task, columnName, onClose }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

    const { data, setData, patch, processing, errors, reset, clearErrors } =
        useForm({
            name: task.name ?? "",
            description: task.description ?? "",
        });

    useEffect(() => {
        setData({
            name: task.name ?? "",
            description: task.description ?? "",
        });
        clearErrors();
        setIsEditing(false);
        setIsConfirmingDelete(false);
        setCopied(false);
        setIsDescriptionExpanded(false);
    }, [task.id]);

    const startEditing = () => {
        setData({
            name: task.name ?? "",
            description: task.description ?? "",
        });
        clearErrors();
        setIsEditing(true);
    };

    const cancelEditing = () => {
        reset();
        clearErrors();
        setIsEditing(false);
    };

    const submit = (e) => {
        e.preventDefault();

        patch(route("tasks.update", task.id), {
            preserveScroll: true,
            onSuccess: () => setIsEditing(false),
        });
    };

    const toggleComplete = () => {
        router.patch(
            route("tasks.update", task.id),
            { is_completed: !task.is_completed },
            {
                preserveScroll: true,
                onStart: () => setIsCompleting(true),
                onFinish: () => setIsCompleting(false),
            },
        );
    };

    const confirmDelete = () => {
        router.delete(route("tasks.destroy", task.id), {
            preserveScroll: true,
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
            onSuccess: () => onClose(),
        });
    };

    const copyDescription = async () => {
        if (!task.description) {
            return;
        }

        try {
            await navigator.clipboard.writeText(task.description);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const collapsible = isLongDescription(task.description);

    return (
        <Modal
            show={true}
            onClose={onClose}
            maxWidth="4xl"
            closeable={!isEditing}
        >
            <div className="flex max-h-[calc(100dvh-4.5rem)] flex-col p-8">
                <div className="flex shrink-0 items-start justify-between gap-4">
                    <p className="type-label min-w-0 break-words text-gray-400">
                        Column
                        <span className="mx-1.5 text-gray-300">·</span>
                        <span className="text-indigo-600">{columnName}</span>
                    </p>

                    {!isEditing && (
                        <div className="flex flex-shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={startEditing}
                                aria-label="Edit task"
                                title="Edit task"
                                className="rounded-md p-2 text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.8"
                                        d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 18.82a4.5 4.5 0 0 1-1.897 1.13L6 20.25l.3-2.935a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"
                                    />
                                </svg>
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsConfirmingDelete(true)}
                                aria-label="Delete task"
                                title="Delete task"
                                className="rounded-md p-2 text-red-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                            >
                                <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="1.8"
                                        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                    />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>

                {isEditing ? (
                    <form
                        onSubmit={submit}
                        className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1"
                    >
                        <div>
                            <label
                                htmlFor="task-name"
                                className="type-label block"
                            >
                                Card name
                            </label>
                            <input
                                id="task-name"
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                autoFocus
                                className="mt-2 block w-full rounded-md border-gray-300 card-name shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        <div className="mt-5">
                            <label
                                htmlFor="task-description"
                                className="type-label block"
                            >
                                Description
                            </label>
                            <textarea
                                id="task-description"
                                rows={10}
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                placeholder="Add more detail... (Markdown supported: tables, code, lists)"
                                className="mt-2 block w-full rounded-md border-gray-300 font-mono text-sm leading-6 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <p className="mt-2 text-xs text-gray-500">
                                Supports Markdown, including tables. Tip: copy
                                the raw note to paste it into a{" "}
                                <span className="font-medium">.txt</span> file
                                without losing table formatting.
                            </p>
                            <InputError
                                message={errors.description}
                                className="mt-2"
                            />
                        </div>

                        <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-5">
                            <SecondaryButton
                                type="button"
                                onClick={cancelEditing}
                                disabled={processing}
                            >
                                Cancel
                            </SecondaryButton>
                            <PrimaryButton type="submit" disabled={processing}>
                                {processing ? "Saving…" : "Save"}
                            </PrimaryButton>
                        </div>
                    </form>
                ) : (
                    <>
                        <div className="mt-4 flex shrink-0 items-start gap-2">
                            <TaskCompletionToggle
                                checked={!!task.is_completed}
                                onToggle={toggleComplete}
                                disabled={isCompleting}
                                className="mt-1"
                            />

                            <h2 className="min-w-0 break-words card-title">
                                {task.name}
                            </h2>
                        </div>

                        <div className="mt-6 flex min-h-0 flex-1 flex-col border-t border-gray-100 pt-5">
                            <div className="flex shrink-0 items-center justify-between gap-3">
                                <h3 className="type-label">Description</h3>

                                {task.description && (
                                    <button
                                        type="button"
                                        onClick={copyDescription}
                                        className="rounded-md px-2 py-1 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                    >
                                        {copied ? "Copied!" : "Copy raw"}
                                    </button>
                                )}
                            </div>

                            {task.description ? (
                                <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1">
                                    {collapsible && !isDescriptionExpanded ? (
                                        <div>
                                            <div
                                                role="button"
                                                tabIndex={0}
                                                onClick={() =>
                                                    setIsDescriptionExpanded(true)
                                                }
                                                onKeyDown={(e) => {
                                                    if (
                                                        e.key === "Enter" ||
                                                        e.key === " "
                                                    ) {
                                                        e.preventDefault();
                                                        setIsDescriptionExpanded(
                                                            true,
                                                        );
                                                    }
                                                }}
                                                className="group relative block w-full cursor-pointer rounded-lg border border-gray-200 bg-white p-4 text-left transition hover:border-gray-300"
                                                aria-label="Expand description"
                                            >
                                                <div className="max-h-56 overflow-hidden">
                                                    <MarkdownContent>
                                                        {task.description}
                                                    </MarkdownContent>
                                                </div>
                                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 rounded-b-lg bg-gradient-to-t from-white to-transparent" />
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsDescriptionExpanded(true)
                                                }
                                                className="mt-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                            >
                                                Show more
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="rounded-lg border border-gray-200 bg-white p-4">
                                                <MarkdownContent>
                                                    {task.description}
                                                </MarkdownContent>
                                            </div>

                                            {collapsible && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setIsDescriptionExpanded(
                                                            false,
                                                        )
                                                    }
                                                    className="mt-3 text-sm font-medium text-indigo-600 transition hover:text-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                                >
                                                    Show less
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            ) : (
                                <p className="type-description mt-2 italic text-gray-400">
                                    No description
                                </p>
                            )}
                        </div>

                        <div className="mt-6 shrink-0 border-t border-gray-100 pt-5">
                            {isConfirmingDelete ? (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                                    <p className="text-sm font-medium text-red-800">
                                        Delete this task?
                                    </p>
                                    <p className="mt-1 text-xs text-red-600">
                                        This can’t be undone.
                                    </p>

                                    <div className="mt-4 flex justify-end gap-3">
                                        <SecondaryButton
                                            type="button"
                                            onClick={() =>
                                                setIsConfirmingDelete(false)
                                            }
                                            disabled={isDeleting}
                                        >
                                            Cancel
                                        </SecondaryButton>
                                        <DangerButton
                                            type="button"
                                            onClick={confirmDelete}
                                            disabled={isDeleting}
                                        >
                                            {isDeleting
                                                ? "Deleting…"
                                                : "Delete"}
                                        </DangerButton>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-end">
                                    <SecondaryButton
                                        type="button"
                                        onClick={onClose}
                                    >
                                        Close
                                    </SecondaryButton>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}
