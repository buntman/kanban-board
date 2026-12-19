import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import ProjectItem from './Partials/ProjectItem';

export default function Index({ projects }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('projects.store'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <AuthenticatedLayout showBrand={false} showPrimaryNav={false}>
            <Head title="Projects" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
                            Workspace
                        </p>
                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                            Projects
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            Create a project and organize work on its board.
                        </p>
                    </div>

                    <div className="text-sm text-gray-500">
                        {projects.length}{' '}
                        {projects.length === 1 ? 'project' : 'projects'}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Create new project
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                            Start with a name and an optional description.
                        </p>

                        <form onSubmit={submit} className="mt-6 space-y-4">
                            <div>
                                <label
                                    htmlFor="project-name"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Project name
                                </label>
                                <input
                                    id="project-name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    placeholder="e.g. Website Redesign"
                                />
                                {errors.name && (
                                    <div className="mt-1 text-sm text-red-600">
                                        {errors.name}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="project-description"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Description
                                </label>
                                <textarea
                                    id="project-description"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    rows="4"
                                    placeholder="Optional details..."
                                />
                                {errors.description && (
                                    <div className="mt-1 text-sm text-red-600">
                                        {errors.description}
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Create project
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Your projects
                            </h2>
                        </div>

                        {projects.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                                <h3 className="text-base font-semibold text-gray-900">
                                    No projects yet
                                </h3>
                                <p className="mt-2 text-sm text-gray-600">
                                    Create your first project to start building
                                    a board.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {projects.map((project) => (
                                    <ProjectItem
                                        key={project.id}
                                        project={project}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
