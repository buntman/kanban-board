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
            className={`w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${isDragging ? "opacity-40" : ""
                } ${overlay ? "cursor-grabbing" : "cursor-grab"}`}
        >
            <div
                className={`rounded-lg border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:ring-1 hover:ring-indigo-200 hover:shadow-md ${overlay ? "shadow-xl ring-2 ring-indigo-300" : ""
                    }`}
            >
                <span
                    className={`type-card-title block truncate ${task.is_completed ? "text-gray-400 line-through" : ""
                        }`}
                >
                    {task.name}
                </span>
                <p className="type-description mt-3 max-h-10 overflow-hidden whitespace-pre-line">
                    {task.description || "No description"}
                </p>
                <div className="mt-3 border-t border-gray-200" />
            </div>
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
