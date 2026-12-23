import { router } from "@inertiajs/react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import TaskCompletionToggle from "./TaskCompletionToggle";

function TaskView({
    task,
    overlay = false,
    isDragging = false,
    setNodeRef,
    style,
    attributes,
    listeners,
    onOpen,
}) {
    const toggleComplete = () => {
        router.patch(
            route("tasks.update", task.id),
            { is_completed: !task.is_completed },
            { preserveScroll: true },
        );
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`group w-full rounded-lg text-left focus-visible:outline-none ${
                isDragging ? "opacity-40" : ""
            } ${overlay ? "cursor-grabbing" : "cursor-grab"}`}
        >
            <div
                className={`cursor-pointer rounded-lg border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md ${
                    overlay ? "shadow-xl ring-2 ring-indigo-300" : ""
                }`}
                onClick={onOpen}
                onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) {
                        return;
                    }

                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onOpen?.();
                    }
                }}
                role="button"
                tabIndex={0}
            >
                <div className="flex items-center">
                    <div
                        className={`overflow-hidden transition-all duration-200 ${
                            task.is_completed
                                ? "mr-2 w-5 opacity-100"
                                : "mr-0 w-0 opacity-0 group-hover:mr-2 group-hover:w-5 group-hover:opacity-100 [&:has(:focus-visible)]:mr-2 [&:has(:focus-visible)]:w-5 [&:has(:focus-visible)]:opacity-100"
                        }`}
                    >
                        <TaskCompletionToggle
                            checked={!!task.is_completed}
                            onToggle={toggleComplete}
                            disabled={overlay}
                        />
                    </div>

                    <div className="min-w-0 flex-1 text-left">
                        <span className="type-card-title block truncate">
                            {task.name}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SortableTask({ task, onOpen }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: `task-${task.id}`,
        data: { type: "task", task },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <TaskView
            task={task}
            isDragging={isDragging}
            setNodeRef={setNodeRef}
            style={style}
            attributes={attributes}
            listeners={listeners}
            onOpen={onOpen}
        />
    );
}

export default function TaskItem({ task, overlay = false, onOpen }) {
    if (overlay) {
        return <TaskView task={task} overlay onOpen={onOpen} />;
    }

    return <SortableTask task={task} onOpen={onOpen} />;
}
