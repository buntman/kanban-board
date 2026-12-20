import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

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
    return (
        <button
            ref={setNodeRef}
            style={style}
            type="button"
            {...attributes}
            {...listeners}
            onClick={onOpen}
            className={`w-full rounded-lg border bg-white p-5 text-left shadow-sm transition-shadow hover:border-indigo-300 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isDragging ? "opacity-40" : ""
            } ${
                overlay
                    ? "cursor-grabbing shadow-xl ring-2 ring-indigo-300"
                    : "cursor-grab"
            }`}
        >
            <span
                className={`block truncate text-sm font-semibold ${
                    task.is_completed
                        ? "text-gray-400 line-through"
                        : "text-gray-800"
                }`}
            >
                {task.name}
            </span>
            <p className="mt-3 max-h-10 overflow-hidden whitespace-pre-line text-sm leading-5 text-gray-500">
                {task.description || "No description provided."}
            </p>
            <div className="mt-3 border-t border-gray-200" />
        </button>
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
