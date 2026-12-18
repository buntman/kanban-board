import { Head, Link } from '@inertiajs/react';

export default function Welcome({ auth, canLogin, canRegister }) {
    return (
        <>
            <Head title="Welcome" />
            <div className="min-h-screen bg-gray-50 text-gray-900">
                <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-8">
                    <header className="flex items-center justify-between">
                        <div className="text-lg font-semibold tracking-tight text-gray-900">
                            Kanban Board
                        </div>

                        {canLogin && (
                            <nav className="flex items-center gap-3">
                                {auth.user ? (
                                    <Link
                                        href={route('projects.index')}
                                        className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                                    >
                                        Go to Projects
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                                        >
                                            Log in
                                        </Link>

                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                            >
                                                Register
                                            </Link>
                                        )}
                                    </>
                                )}
                            </nav>
                        )}
                    </header>

                    <main className="flex flex-1 items-center py-16">
                        <div className="max-w-2xl">
                            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
                                Simple project tracking
                            </p>
                            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                                Organize work on a clear kanban board.
                            </h1>
                            <p className="mt-6 text-lg leading-8 text-gray-600">
                                Create projects, plan tasks in cards, and keep
                                progress visible in one place.
                            </p>

                            <div className="mt-10 flex items-center gap-4">
                                {auth.user ? (
                                    <Link
                                        href={route('projects.index')}
                                        className="rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Go to Projects
                                    </Link>
                                ) : (
                                    <>
                                        {canLogin && (
                                            <Link
                                                href={route('login')}
                                                className="rounded-md bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                                            >
                                                Log in
                                            </Link>
                                        )}

                                        {canRegister && (
                                            <Link
                                                href={route('register')}
                                                className="rounded-md border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                            >
                                                Create an account
                                            </Link>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
