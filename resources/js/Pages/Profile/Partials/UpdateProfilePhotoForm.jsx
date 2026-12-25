import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function UpdateProfilePhotoForm({ className = '' }) {
    const user = usePage().props.auth.user;
    const fileInputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const { data, setData, post, processing, errors, recentlySuccessful, reset, clearErrors } = useForm({
        photo: null,
    });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const openFilePicker = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0] ?? null;

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }

        clearErrors();

        if (!file) {
            reset();
            return;
        }

        setData('photo', file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const submit = (e) => {
        e.preventDefault();

        post(route('profile.photo.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                }
                setPreviewUrl(null);
                reset();
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const cancel = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        reset();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const deletePhoto = () => {
        router.delete(route('profile.photo.destroy'), {
            preserveScroll: true,
            onSuccess: () => {
                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                }
                setPreviewUrl(null);
                reset();
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    const displayedImage = previewUrl ?? user.profile_photo_url;

    return (
        <section className={className}>
            <header>
                <h2 className="text-lg font-medium text-gray-900">
                    Profile Photo
                </h2>

                <p className="mt-1 text-sm text-gray-600">
                    Upload, change, or remove your profile picture.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-4">
                <div className="flex items-center gap-5">
                    <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-100">
                        {displayedImage ? (
                            <img
                                src={displayedImage}
                                alt={user.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <svg
                                className="h-10 w-10 text-gray-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                                />
                            </svg>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <input
                            ref={fileInputRef}
                            id="profile-photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        <SecondaryButton
                            type="button"
                            onClick={openFilePicker}
                            disabled={processing}
                        >
                            {user.profile_photo_url ? 'Change photo' : 'Upload photo'}
                        </SecondaryButton>

                        {user.profile_photo_url && !previewUrl && (
                            <button
                                type="button"
                                onClick={deletePhoto}
                                disabled={processing}
                                className="rounded-md px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                Remove photo
                            </button>
                        )}
                    </div>
                </div>

                {previewUrl && (
                    <div className="flex items-center gap-3 border-t border-gray-100 pt-4">
                        <PrimaryButton type="submit" disabled={processing}>
                            {processing ? 'Saving…' : 'Save photo'}
                        </PrimaryButton>
                        <SecondaryButton
                            type="button"
                            onClick={cancel}
                            disabled={processing}
                        >
                            Cancel
                        </SecondaryButton>
                    </div>
                )}

                <InputError className="mt-1" message={errors.photo} />

                {recentlySuccessful && !previewUrl && (
                    <p className="text-sm text-gray-600">Saved.</p>
                )}
            </form>
        </section>
    );
}
