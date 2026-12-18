import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 px-6 py-8 text-gray-900">
            <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl flex-col">
                <header className="flex items-center justify-between">
                    <Link
                        href="/"
                        className="text-lg font-semibold tracking-tight text-gray-900"
                    >
                        Kanban Board
                    </Link>

                    <Link
                        href="/"
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                    >
                        Back to home
                    </Link>
                </header>

                <div className="flex flex-1 items-center justify-center py-12">
                    <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white px-6 py-8 shadow-sm">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
