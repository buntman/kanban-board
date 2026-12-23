export default function TaskCompletionToggle({
    checked = false,
    onToggle,
    disabled = false,
    title,
    className = "",
}) {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={title ?? (checked ? "Mark as incomplete" : "Mark as complete")}
            title={title ?? (checked ? "Mark as incomplete" : "Mark as complete")}
            disabled={disabled}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
                e.stopPropagation();
                if (!disabled) {
                    onToggle?.();
                }
            }}
            className={`inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                checked
                    ? "border-green-500 bg-green-500 text-white"
                    : "border-gray-300 bg-white text-transparent hover:border-green-400"
            } ${className}`}
        >
            <svg
                className="h-3 w-3"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 10.5 8 14l7.5-8"
                />
            </svg>
        </button>
    );
}
