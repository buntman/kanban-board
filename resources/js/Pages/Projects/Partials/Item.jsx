export default function TaskItem({ task, onOpen }) {
    return (
        <button
            type="button"
            onClick={onOpen}
            className="w-full text-left bg-white p-4 rounded-lg shadow-sm border hover:shadow hover:border-indigo-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
            <span
                className={`block font-medium text-sm break-words ${task.is_completed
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
