import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export default function Column({ card, overlay = false, header, children }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: `column-${card.id}`,
        data: { type: "column", card },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            className={`w-96 flex-shrink-0 ${isDragging ? "opacity-40" : ""}`}
        >
            <div
                className={`flex max-h-[80vh] flex-col rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${
                    overlay ? "shadow-xl ring-2 ring-indigo-300" : ""
                }`}
            >
                <div
                    {...listeners}
                    className={overlay ? "cursor-grabbing" : "cursor-grab"}
                >
                    {header}
                </div>
                {children}
            </div>
        </div>
    );
}
