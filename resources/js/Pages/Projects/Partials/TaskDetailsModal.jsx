import { useEffect, useState } from "react";
import { router, useForm } from "@inertiajs/react";
import Modal from "@/Components/Modal";
import InputError from "@/Components/InputError";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import DangerButton from "@/Components/DangerButton";

export default function TaskDetailsModal({ task, columnName, onClose }) {
    const [isEditing, setIsEditing] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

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

    return (
        <Modal
            show={true}
            onClose={onClose}
            maxWidth="2xl"
            closeable={!isEditing}
        >
            <div className="p-8">
                <div className="flex items-start justify-between gap-4">
                    <p className="min-w-0 text-xs font-semibold uppercase tracking-wider text-gray-400 break-words">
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
                    <form onSubmit={submit} className="mt-4">
                        <div>
                            <label
                                htmlFor="task-name"
                                className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                                Task name
                            </label>
                            <input
                                id="task-name"
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                autoFocus
                                className="mt-2 block w-full rounded-md border-gray-300 text-l font-semibold shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        <div className="mt-5">
                            <label
                                htmlFor="task-description"
                                className="block text-xs font-semibold uppercase tracking-wider text-gray-500"
                            >
                                Description
                            </label>
                            <textarea
                                id="task-description"
                                rows={6}
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                placeholder="Add more detail..."
                                className="mt-2 block w-full rounded-md border-gray-300 text-sm leading-6 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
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
                        <div className="mt-4 flex items-start gap-2">
                            {task.is_completed && (
                                <span
                                    role="img"
                                    aria-label="Completed"
                                    title="Completed"
                                    className="mt-1 flex-shrink-0 text-green-500"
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
                                            strokeWidth="2"
                                            d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                                        />
                                    </svg>
                                </span>
                            )}

                            <h2 className="min-w-0 text-l font-semibold leading-tight text-gray-900 break-words">
                                {task.name}
                            </h2>
                        </div>

                        <div className="mt-6 border-t border-gray-100 pt-5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                                Description
                            </h3>
                            {task.description ? (
                                <p className="mt-2 text-sm leading-6 text-gray-700 whitespace-pre-line">
                                    {task.description}
                                </p>
                            ) : (
                                <p className="mt-2 text-sm italic text-gray-400">
                                    No description.
                                </p>
                            )}
                        </div>

                        <div className="mt-6 border-t border-gray-100 pt-5">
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
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <PrimaryButton
                                        type="button"
                                        onClick={toggleComplete}
                                        disabled={isCompleting}
                                    >
                                        {isCompleting
                                            ? "Updating…"
                                            : task.is_completed
                                                ? "Mark as Incomplete"
                                                : "Mark as Complete"}
                                    </PrimaryButton>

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
