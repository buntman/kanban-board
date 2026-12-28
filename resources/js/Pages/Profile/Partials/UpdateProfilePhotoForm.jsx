import ConfirmDialog from '@/Components/ConfirmDialog';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export default function UpdateProfilePhotoForm({ className = '' }) {
    const user = usePage().props.auth.user;
    const fileInputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [confirmingPhotoRemoval, setConfirmingPhotoRemoval] = useState(false);
    const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        recentlySuccessful,
        reset,
        clearErrors,
    } = useForm({
        photo: null,
    });

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const clearSelection = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl(null);
        reset();
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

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
                clearSelection();
            },
        });
    };

    const cancel = () => {
        clearSelection();
    };

    const deletePhoto = () => {
        router.delete(route('profile.photo.destroy'), {
            preserveScroll: true,
            onStart: () => setIsDeletingPhoto(true),
            onFinish: () => setIsDeletingPhoto(false),
            onSuccess: () => {
                clearSelection();
                setConfirmingPhotoRemoval(false);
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
                            disabled={processing || isDeletingPhoto}
                        >
                            <span className="inline-flex items-center gap-2">
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                                    />
                                </svg>
                                {user.profile_photo_url
                                    ? 'Change photo'
                                    : 'Upload photo'}
                            </span>
                        </SecondaryButton>

                        {user.profile_photo_url && !previewUrl && (
                            <button
                                type="button"
                                onClick={() => setConfirmingPhotoRemoval(true)}
                                disabled={processing || isDeletingPhoto}
                                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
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

            <ConfirmDialog
                show={confirmingPhotoRemoval}
                title="Remove profile photo?"
                message="Your profile photo will be removed from your account."
                confirmLabel="Remove photo"
                processing={isDeletingPhoto}
                onConfirm={deletePhoto}
                onClose={() => setConfirmingPhotoRemoval(false)}
            />
        </section>
    );
}
