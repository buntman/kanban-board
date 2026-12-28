import React, { useEffect, useRef, useState } from "react";
import { Link, router, useForm } from "@inertiajs/react";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    horizontalListSortingStrategy,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import TaskForm from "./Partials/TaskForm";
import TaskItem from "./Partials/Item";
import CardHeader from "./Partials/CardHeader";
import Column from "./Partials/Column";
import ConfirmDialog from "@/Components/ConfirmDialog";
import TaskDetailsModal from "./Partials/TaskDetailsModal";

const findTaskLocation = (cards, taskId) => {
    for (const card of cards) {
        const index = (card.tasks ?? []).findIndex(
            (task) => task.id === taskId,
        );

        if (index !== -1) {
            return { card, index };
        }
    }

    return null;
};

export default function Show({ project }) {
    const [isCreatingCard, setIsCreatingCard] = useState(false);
    const [cardToDelete, setCardToDelete] = useState(null);
    const [isDeletingCard, setIsDeletingCard] = useState(false);
    const [taskDetailsId, setTaskDetailsId] = useState(null);
    const [activeCardId, setActiveCardId] = useState(null);
    const [activeTaskId, setActiveTaskId] = useState(null);
    const isSavingCard = useRef(false);
    const dragOriginRef = useRef(null);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            name: "",
        });

    const cardsFromProps = project.project_cards ?? [];
    const [cards, setCards] = useState(cardsFromProps);

    useEffect(() => {
        setCards(project.project_cards ?? []);
    }, [project.project_cards]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    );

    const columnDndId = (id) => `column-${id}`;
    const taskDndId = (id) => `task-${id}`;

    const collisionDetection = ({ active, droppableContainers, ...args }) => {
        const activeType = active.data.current?.type;

        const filtered = droppableContainers.filter((container) => {
            if (activeType === "column") {
                return container.data.current?.type === "column";
            }

            if (activeType === "task") {
                const type = container.data.current?.type;

                // Allow dropping onto another column's tasks or onto the
                // column itself (e.g. empty columns / empty space below tasks).
                return type === "task" || type === "column";
            }

            return true;
        });

        return closestCenter({
            active,
            droppableContainers: filtered,
            ...args,
        });
    };

    // Find which column contains the task
    const selectedCard = taskDetailsId
        ? (cards.find((card) =>
            (card.tasks ?? []).some((task) => task.id === taskDetailsId),
        ) ?? null)
        : null;

    // Grab the task object from that column
    const selectedTask = taskDetailsId
        ? (selectedCard?.tasks?.find((task) => task.id === taskDetailsId) ??
            null)
        : null;

    const activeCard = activeCardId
        ? (cards.find((card) => card.id === activeCardId) ?? null)
        : null;

    const activeTask = activeTaskId
        ? (cards
            .flatMap((card) => card.tasks ?? [])
            .find((task) => task.id === activeTaskId) ?? null)
        : null;

    const openCreateCard = () => {
        reset();
        clearErrors();
        isSavingCard.current = false;
        setIsCreatingCard(true);
    };

    const close = () => {
        reset();
        clearErrors();
        isSavingCard.current = false;
        setIsCreatingCard(false);
    };

    const saveCard = () => {
        const name = data.name.trim();

        if (processing) {
            return;
        }

        if (!name) {
            close();
            return;
        }

        if (isSavingCard.current) {
            return;
        }

        isSavingCard.current = true;

        post(route("project-cards.store", project.id), {
            preserveScroll: true,
            onSuccess: () => {
                close();
            },
            onError: () => {
                isSavingCard.current = false;
            },
        });
    };

    const handleCreateCard = (e) => {
        e.preventDefault();
        saveCard();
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

    const handleDragStart = ({ active }) => {
        const type = active.data.current?.type;

        if (type === "column") {
            setActiveCardId(active.data.current?.card?.id ?? null);
            return;
        }

        if (type === "task") {
            const taskId =
                active.data.current?.task?.id ??
                active.data.current?.taskId ??
                null;

            setActiveTaskId(taskId);

            const location = findTaskLocation(cards, taskId);

            if (location) {
                dragOriginRef.current = {
                    taskId,
                    cardId: location.card.id,
                    index: location.index,
                    cards,
                };
            }
        }
    };

    const handleDragCancel = () => {
        if (dragOriginRef.current?.cards) {
            setCards(dragOriginRef.current.cards);
        }

        setActiveCardId(null);
        setActiveTaskId(null);
        dragOriginRef.current = null;
    };

    const handleDragOver = ({ active, over }) => {
        if (active.data.current?.type !== "task" || !over) {
            return;
        }

        const overType = over.data.current?.type;

        if (overType !== "task" && overType !== "column") {
            return;
        }

        const taskId =
            active.data.current?.task?.id ??
            active.data.current?.taskId ??
            null;

        const location = findTaskLocation(cards, taskId);

        if (!location) {
            return;
        }

        const destinationCardId =
            overType === "column"
                ? over.data.current?.card?.id
                : over.data.current?.task?.project_card_id;

        if (!destinationCardId) {
            return;
        }

        const sourceCardId = location.card.id;
        const sourceTasks = location.card.tasks ?? [];

        if (sourceCardId === destinationCardId) {
            if (overType !== "task") {
                return;
            }

            const overIndex = sourceTasks.findIndex(
                (task) => task.id === over.data.current?.task?.id,
            );

            if (overIndex === -1 || overIndex === location.index) {
                return;
            }

            const reorderedTasks = arrayMove(
                sourceTasks,
                location.index,
                overIndex,
            );

            setCards(
                cards.map((card) =>
                    card.id === sourceCardId
                        ? { ...card, tasks: reorderedTasks }
                        : card,
                ),
            );

            return;
        }

        const destinationCard = cards.find(
            (card) => card.id === destinationCardId,
        );

        if (!destinationCard) {
            return;
        }

        const destinationTasks = destinationCard.tasks ?? [];
        const destinationIndex =
            overType === "task"
                ? destinationTasks.findIndex(
                    (task) => task.id === over.data.current?.task?.id,
                )
                : destinationTasks.length;

        if (destinationIndex === -1) {
            return;
        }

        const nextSourceTasks = [...sourceTasks];
        const [movedTask] = nextSourceTasks.splice(location.index, 1);

        const nextDestinationTasks = [...destinationTasks];
        nextDestinationTasks.splice(destinationIndex, 0, {
            ...movedTask,
            project_card_id: destinationCardId,
        });

        setCards(
            cards.map((card) => {
                if (card.id === sourceCardId) {
                    return { ...card, tasks: nextSourceTasks };
                }

                if (card.id === destinationCardId) {
                    return { ...card, tasks: nextDestinationTasks };
                }

                return card;
            }),
        );
    };

    const handleDragEnd = ({ active, over }) => {
        const type = active.data.current?.type;
        const origin = dragOriginRef.current;

        setActiveCardId(null);
        setActiveTaskId(null);
        dragOriginRef.current = null;

        if (type === "column") {
            if (!over || active.id === over.id) {
                return;
            }

            const activeColumnId = active.data.current?.card?.id;
            const overColumnId = over.data.current?.card?.id;

            if (!activeColumnId || !overColumnId) {
                return;
            }

            const oldIndex = cards.findIndex(
                (card) => card.id === activeColumnId,
            );
            const newIndex = cards.findIndex(
                (card) => card.id === overColumnId,
            );

            if (oldIndex === -1 || newIndex === -1) {
                return;
            }

            const previousCards = cards;
            const reorderedCards = arrayMove(cards, oldIndex, newIndex);

            setCards(reorderedCards);

            router.patch(
                route("project-cards.move", activeColumnId),
                { position: newIndex },
                {
                    preserveScroll: true,
                    onError: () => setCards(previousCards),
                },
            );

            return;
        }

        if (type !== "task") {
            return;
        }

        const taskId =
            active.data.current?.task?.id ??
            active.data.current?.taskId ??
            null;

        if (!taskId) {
            return;
        }

        // Dropped outside every droppable: restore the pre-drag layout.
        if (!over) {
            if (origin?.cards) {
                setCards(origin.cards);
            }

            return;
        }

        const location = findTaskLocation(cards, taskId);

        if (!location) {
            return;
        }

        const overType = over.data.current?.type;

        if (overType !== "task" && overType !== "column") {
            return;
        }

        let finalCardId = location.card.id;
        let finalTasks = location.card.tasks ?? [];
        let finalIndex = location.index;
        let nextCards = cards;

        if (overType === "task") {
            const overIndex = finalTasks.findIndex(
                (task) => task.id === over.data.current?.task?.id,
            );

            if (overIndex !== -1 && overIndex !== finalIndex) {
                finalTasks = arrayMove(finalTasks, finalIndex, overIndex);
                finalIndex = overIndex;
                nextCards = cards.map((card) =>
                    card.id === finalCardId
                        ? { ...card, tasks: finalTasks }
                        : card,
                );
            }
        } else {
            const overCardId = over.data.current?.card?.id;

            if (overCardId && overCardId !== finalCardId) {
                const destinationCard = cards.find(
                    (card) => card.id === overCardId,
                );

                if (destinationCard) {
                    const nextSourceTasks = [...finalTasks];
                    const [movedTask] = nextSourceTasks.splice(finalIndex, 1);

                    const nextDestinationTasks = [
                        ...(destinationCard.tasks ?? []),
                        { ...movedTask, project_card_id: overCardId },
                    ];

                    finalIndex = nextDestinationTasks.length - 1;
                    finalCardId = overCardId;
                    nextCards = cards.map((card) => {
                        if (card.id === location.card.id) {
                            return { ...card, tasks: nextSourceTasks };
                        }

                        if (card.id === overCardId) {
                            return { ...card, tasks: nextDestinationTasks };
                        }

                        return card;
                    });
                }
            }
        }

        const unchanged =
            origin &&
            origin.cardId === finalCardId &&
            origin.index === finalIndex;

        if (unchanged) {
            if (origin?.cards) {
                setCards(origin.cards);
            }

            return;
        }

        if (nextCards !== cards) {
            setCards(nextCards);
        }

        router.patch(
            route("tasks.move", taskId),
            {
                project_card_id: finalCardId,
                position: finalIndex,
            },
            {
                preserveScroll: true,
                onError: () => setCards(origin?.cards ?? cards),
            },
        );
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
                    <h1 className="type-page-title">{project.name}</h1>
                </div>
                <div className="type-description">
                    {project.description || "Kanban Workspace"}
                </div>
            </header>

            {/* KANBAN BOARD CONTAINER (Horizontal Scroll) */}
            <main className="flex-1 p-8 overflow-x-auto flex items-start space-x-3">
                <DndContext
                    sensors={sensors}
                    collisionDetection={collisionDetection}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragCancel={handleDragCancel}
                >
                    <SortableContext
                        items={cards.map((card) => columnDndId(card.id))}
                        strategy={horizontalListSortingStrategy}
                    >
                        {cards.map((card) => (
                            <Column
                                key={card.id}
                                card={card}
                                header={
                                    <CardHeader
                                        card={card}
                                        onDelete={() => setCardToDelete(card)}
                                    />
                                }
                            >
                                <div className="flex-1 overflow-y-auto space-y-3 px-1 pt-1 -mx-1 -mt-1">
                                    <SortableContext
                                        items={(card.tasks ?? []).map((task) =>
                                            taskDndId(task.id),
                                        )}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        {(card.tasks ?? []).map((task) => (
                                            <TaskItem
                                                key={task.id}
                                                task={task}
                                                onOpen={() =>
                                                    setTaskDetailsId(task.id)
                                                }
                                            />
                                        ))}
                                    </SortableContext>

                                    <TaskForm card={card} />
                                </div>
                            </Column>
                        ))}
                    </SortableContext>

                    <DragOverlay>
                        {activeCard ? (
                            <Column
                                card={activeCard}
                                overlay
                                header={
                                    <CardHeader
                                        card={activeCard}
                                        onDelete={() => { }}
                                    />
                                }
                            >
                                <div className="flex-1 overflow-y-auto space-y-3 px-1 pt-1 -mx-1 -mt-1">
                                    {(activeCard.tasks ?? []).map((task) => (
                                        <TaskItem
                                            key={task.id}
                                            task={task}
                                            onOpen={() => { }}
                                        />
                                    ))}

                                    <TaskForm card={activeCard} />
                                </div>
                            </Column>
                        ) : activeTask ? (
                            <TaskItem
                                task={activeTask}
                                overlay
                                onOpen={() => { }}
                            />
                        ) : null}
                    </DragOverlay>
                </DndContext>

                <div className="w-80 flex-shrink-0">
                    {!isCreatingCard ? (
                        <button
                            onClick={openCreateCard}
                            className="w-full bg-white/60 hover:bg-white border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-xl p-4 text-gray-600 font-medium text-sm flex items-center justify-center transition shadow-sm"
                        >
                            + New Column
                        </button>
                    ) : (
                        <div className="bg-white rounded-xl p-4 shadow-md border border-gray-200">
                            <form
                                onSubmit={handleCreateCard}
                                className="space-y-3"
                                onBlur={(e) => {
                                    if (
                                        !e.currentTarget.contains(
                                            e.relatedTarget,
                                        )
                                    ) {
                                        close();
                                    }
                                }}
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
                                        if (e.key === "Escape") {
                                            close();
                                        }
                                    }}
                                    placeholder="Enter column name..."
                                    aria-label="Column name"
                                    autoFocus
                                    className="w-full text-sm rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 border p-2"
                                />
                                {errors.name && (
                                    <div className="text-red-500 text-xs">
                                        {errors.name}
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    <button
                                        type="submit"
                                        disabled={processing || !data.name.trim()}
                                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        Add column
                                    </button>
                                    <button
                                        type="button"
                                        onClick={close}
                                        aria-label="Cancel"
                                        title="Close"
                                        className="rounded-lg px-2 py-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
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
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>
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
