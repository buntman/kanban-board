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
            className={`w-full text-left bg-white p-4 rounded-lg shadow-sm border hover:shadow hover:border-indigo-300 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isDragging ? "opacity-40" : ""
            } ${
                overlay
                    ? "shadow-xl ring-2 ring-indigo-300 cursor-grabbing"
                    : "cursor-grab"
            }`}
        >
            <span
                className={`block font-medium text-sm break-words ${
                    task.is_completed
                        ? "text-gray-400 line-through"
                        : "text-gray-800"
                }`}
            >
                {task.name}
            </span>
            {task.description && (
                <span className="block text-gray-500 text-xs mt-1 whitespace-pre-line max-h-8 overflow-hidden">
                    {task.description}
                </span>
            )}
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
