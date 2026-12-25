import Dropdown from "@/Components/Dropdown";

export default function CardMenu({ onRename, onDelete }) {
    return (
        <Dropdown>
            <Dropdown.Trigger>
                <button
                    type="button"
                    aria-label="List actions"
                    title="List actions"
                    className="text-black hover:text-gray-600 p-1 rounded transition"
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
                            strokeWidth="3"
                            d="M7 12h.01M12 12h.01M17 12h.01"
                        />
                    </svg>
                </button>
            </Dropdown.Trigger>

            <Dropdown.Content width="48">
                <Dropdown.Item onClick={onRename} className="text-gray-700">
                    Rename column
                </Dropdown.Item>
                <Dropdown.Item
                    onClick={onDelete}
                    className="text-red-600 hover:bg-red-50 data-[focus]:!bg-red-50"
                >
                    Delete column
                </Dropdown.Item>
            </Dropdown.Content>
        </Dropdown>
    );
}
