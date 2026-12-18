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

export default function Show({ project }) {
    const [isCreatingCard, setIsCreatingCard] = useState(false);
    const [cardToDelete, setCardToDelete] = useState(null);
    const [isDeletingCard, setIsDeletingCard] = useState(false);
    const [taskDetailsId, setTaskDetailsId] = useState(null);
    const [activeCardId, setActiveCardId] = useState(null);
    const [activeTaskId, setActiveTaskId] = useState(null);
    const isSavingCard = useRef(false);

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
                const activeCardId =
                    active.data.current?.card?.id ??
                    active.data.current?.task?.project_card_id;

                return (
                    container.data.current?.type === "task" &&
                    (container.data.current?.card?.id ??
                        container.data.current?.task?.project_card_id) ===
                        activeCardId
                );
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
            setActiveTaskId(
                active.data.current?.task?.id ??
                    active.data.current?.taskId ??
                    null,
            );
        }
    };

    const handleDragCancel = () => {
        setActiveCardId(null);
        setActiveTaskId(null);
    };

    const handleDragEnd = ({ active, over }) => {
        const type = active.data.current?.type;

        setActiveCardId(null);
        setActiveTaskId(null);

        if (!over || active.id === over.id) {
            return;
        }

        if (type === "column") {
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

        if (type === "task") {
            const activeTaskData = active.data.current?.task;
            const overType = over.data.current?.type;

            if (!activeTaskData || overType !== "task") {
                return;
            }

            const sourceCardId =
                active.data.current?.card?.id ?? activeTaskData.project_card_id;
            const destinationCardId =
                over.data.current?.card?.id ??
                over.data.current?.task?.project_card_id;

            // Within-column only for now.
            if (!sourceCardId || sourceCardId !== destinationCardId) {
                return;
            }

            const sourceColumnIndex = cards.findIndex(
                (card) => card.id === sourceCardId,
            );

            if (sourceColumnIndex === -1) {
                return;
            }

            const sourceTasks = cards[sourceColumnIndex].tasks ?? [];
            const oldIndex = sourceTasks.findIndex(
                (task) => task.id === activeTaskData.id,
            );
            const newIndex = sourceTasks.findIndex(
                (task) => task.id === over.data.current?.task?.id,
            );

            if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
                return;
            }

            const previousCards = cards;
            const reorderedTasks = arrayMove(sourceTasks, oldIndex, newIndex);
            const reorderedCards = cards.map((card) =>
                card.id === sourceCardId
                    ? { ...card, tasks: reorderedTasks }
                    : card,
            );

            setCards(reorderedCards);

            router.patch(
                route("tasks.move", activeTaskData.id),
                {
                    project_card_id: sourceCardId,
                    position: newIndex,
                },
                {
                    preserveScroll: true,
                    onError: () => setCards(previousCards),
                },
            );
        }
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
                <DndContext
                    sensors={sensors}
                    collisionDetection={collisionDetection}
                    onDragStart={handleDragStart}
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
                                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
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
                                    {(!card.tasks ||
                                        card.tasks.length === 0) && (
                                        <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                                            <p className="text-xs text-gray-400">
                                                No cards yet
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <TaskForm card={card} />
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
                                        onDelete={() => {}}
                                    />
                                }
                            >
                                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                                    {(activeCard.tasks ?? []).map((task) => (
                                        <TaskItem
                                            key={task.id}
                                            task={task}
                                            onOpen={() => {}}
                                        />
                                    ))}
                                    {(!activeCard.tasks ||
                                        activeCard.tasks.length === 0) && (
                                        <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                                            <p className="text-xs text-gray-400">
                                                No cards yet
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <TaskForm card={activeCard} />
                            </Column>
                        ) : activeTask ? (
                            <TaskItem
                                task={activeTask}
                                overlay
                                onOpen={() => {}}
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
                            >
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Escape") {
                                            close();
                                        }
                                    }}
                                    onBlur={saveCard}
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
                        ? `"${cardToDelete.name}" and its ${
                              cardToDelete.tasks?.length ?? 0
                          } ${
                              (cardToDelete.tasks?.length ?? 0) === 1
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
