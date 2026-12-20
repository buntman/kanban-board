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
            className={`w-96 bg-gray-100 rounded-xl p-4 flex-shrink-0 flex flex-col max-h-[80vh] shadow-sm border transition ${
                isDragging ? "opacity-40" : ""
            } ${overlay ? "shadow-xl ring-2 ring-indigo-300" : ""}`}
        >
            <div
                {...listeners}
                className={overlay ? "cursor-grabbing" : "cursor-grab"}
            >
                {header}
            </div>
            {children}
        </div>
    );
}
