import React, { useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
import TaskForm from "./Partials/TaskForm";
import TaskItem from "./Partials/Item";
import CardHeader from "./Partials/CardHeader";
import ConfirmDialog from "@/Components/ConfirmDialog";
import TaskDetailsModal from "./Partials/TaskDetailsModal";

export default function Show({ project }) {
    const [isCreatingCard, setIsCreatingCard] = useState(false);
    const [cardToDelete, setCardToDelete] = useState(null);
    const [isDeletingCard, setIsDeletingCard] = useState(false);
    const [taskDetailsId, setTaskDetailsId] = useState(null);
    const [draggedCard, setDraggedCard] = useState(null);
    const [cardDropTarget, setCardDropTarget] = useState(null);
    const [isMovingCard, setIsMovingCard] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            name: "",
        });

    // Find which column contains the task
    const selectedCard = taskDetailsId
        ? (project.project_cards?.find((card) =>
            (card.tasks ?? []).some((task) => task.id === taskDetailsId),
        ) ?? null)
        : null;

    // Grab the task object from that column
    const selectedTask = taskDetailsId
        ? (selectedCard?.tasks?.find((task) => task.id === taskDetailsId) ??
            null)
        : null;

    const handleCreateCard = (e) => {
        e.preventDefault();

        if (processing || !data.name.trim()) {
            return;
        }

        post(route("project-cards.store", project.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setIsCreatingCard(false);
            },
        });
    };

    const close = () => {
        reset();
        clearErrors();
        setIsCreatingCard(false);
    };

    const deleteCard = () => {
        if (!cardToDelete) {
            return;
        }

        router.delete(route("project-cards.destroy", cardToDelete.id), {
            preserveScroll: true,
            onStart: () => setIsDeletingCard(true),
            onFinish: () => setIsDeletingCard(false),
            onSuccess: () => setCardToDelete(null),
        });
    };

    const handleCardDragStart = (event, card) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(card.id));
        setDraggedCard(card);
    };

    const handleCardDragEnd = () => {
        setDraggedCard(null);
        setCardDropTarget(null);
    };

    const handleColumnDragOver = (event, card) => {
        if (!draggedCard || isMovingCard) {
            return;
        }

        event.preventDefault();

        const rect = event.currentTarget.getBoundingClientRect();
        const after = event.clientX > rect.left + rect.width / 2;

        setCardDropTarget({ cardId: card.id, after });
    };

    const moveCard = (cardToMove, targetIndex) => {
        if (!cardToMove || isMovingCard) {
            return;
        }

        const projectCards = project.project_cards ?? [];
        const draggedIndex = projectCards.findIndex(
            (projectCard) => projectCard.id === cardToMove.id,
        );

        let position = targetIndex;

        if (draggedIndex < targetIndex) {
            position -= 1;
        }

        setIsMovingCard(true);

        router.patch(
            route("project-cards.move", cardToMove.id),
            { position },
            {
                preserveScroll: true,
                onFinish: () => {
                    setIsMovingCard(false);
                    setDraggedCard(null);
                    setCardDropTarget(null);
                },
            },
        );
    };

    const handleColumnDrop = (event, card, index) => {
        if (!draggedCard || isMovingCard) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const rect = event.currentTarget.getBoundingClientRect();
        const after = event.clientX > rect.left + rect.width / 2;

        moveCard(draggedCard, index + (after ? 1 : 0));
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* TOP HEADER */}
            <header className="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center space-x-6">
                    <Link
                        href={route("projects.index")}
                        aria-label="Back to projects"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100 hover:text-gray-900 shadow-sm transition"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="w-5 h-5"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                            />
                        </svg>
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {project.name}
                    </h1>
                </div>
                <div className="text-sm text-gray-500">
                    {project.description || "Kanban Workspace"}
                </div>
            </header>

            {/* KANBAN BOARD CONTAINER (Horizontal Scroll) */}
            <main className="flex-1 p-8 overflow-x-auto flex items-start space-x-6">
                {/* MAP THROUGH PROJECT CARDS (COLUMNS) */}
                {project.project_cards &&
                    project.project_cards.map((card, index) => (
                        <div
                            key={card.id}
                            onDragOver={(event) =>
                                handleColumnDragOver(event, card)
                            }
                            onDrop={(event) =>
                                handleColumnDrop(event, card, index)
                            }
                            className={`w-80 bg-gray-100 rounded-xl p-4 flex-shrink-0 flex flex-col max-h-[80vh] shadow-sm border transition ${draggedCard?.id === card.id ? "opacity-40" : ""
                                } ${cardDropTarget?.cardId === card.id &&
                                    !cardDropTarget.after
                                    ? "border-l-4 border-indigo-500"
                                    : ""
                                } ${cardDropTarget?.cardId === card.id &&
                                    cardDropTarget.after
                                    ? "border-r-4 border-indigo-500"
                                    : ""
                                }`}
                        >
                            {/* Column Header */}
                            <CardHeader
                                card={card}
                                onDelete={() => setCardToDelete(card)}
                                onDragStart={handleCardDragStart}
                                onDragEnd={handleCardDragEnd}
                            />

                            {/* Tasks List (Vertical Scroll if too many) */}
                            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                                {card.tasks &&
                                    card.tasks.map((task) => (
                                        <TaskItem
                                            key={task.id}
                                            task={task}
                                            onOpen={() =>
                                                setTaskDetailsId(task.id)
                                            }
                                        />
                                    ))}
                                {(!card.tasks || card.tasks.length === 0) && (
                                    <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                                        <p className="text-xs text-gray-400">
                                            No cards yet
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Add Task */}
                            <TaskForm card={card} />
                        </div>
                    ))}

                <div className="w-80 flex-shrink-0">
                    {!isCreatingCard ? (
                        <button
                            onClick={() => setIsCreatingCard(true)}
                            className="w-full bg-white/60 hover:bg-white border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-xl p-4 text-gray-600 font-medium text-sm flex items-center justify-center transition shadow-sm"
                        >
                            + New Column
                        </button>
                    ) : (
                        <div className="bg-white rounded-xl p-4 shadow-md border border-gray-200">
                            <form
                                onSubmit={handleCreateCard}
                                className="space-y-3"
                            >
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleCreateCard(e);
                                        }
                                    }}
                                    onBlur={close}
                                    placeholder="Enter column name..."
                                    autoFocus
                                    className="w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                                {errors.name && (
                                    <div className="text-red-500 text-xs">
                                        {errors.name}
                                    </div>
                                )}
                            </form>
                        </div>
                    )}
                </div>
            </main>

            <ConfirmDialog
                show={!!cardToDelete}
                title="Delete column?"
                message={
                    cardToDelete
                        ? `"${cardToDelete.name}" and its ${cardToDelete.tasks?.length ?? 0
                        } ${(cardToDelete.tasks?.length ?? 0) === 1
                            ? "task"
                            : "tasks"
                        } will be permanently deleted.`
                        : ""
                }
                confirmLabel="Delete column"
                processing={isDeletingCard}
                onConfirm={deleteCard}
                onClose={() => setCardToDelete(null)}
            />

            {selectedTask && (
                <TaskDetailsModal
                    task={selectedTask}
                    columnName={selectedCard?.name}
                    onClose={() => setTaskDetailsId(null)}
                />
            )}
        </div>
    );
}
