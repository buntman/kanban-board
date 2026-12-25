<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProfilePhotoTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_photo_can_be_uploaded(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('avatar.jpg');

        $response = $this
            ->actingAs($user)
            ->post('/profile/photo', [
                'photo' => $file,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $user->refresh();

        $this->assertNotNull($user->profile_photo_path);
        Storage::disk('public')->assertExists($user->profile_photo_path);
    }

    public function test_profile_photo_is_replaced_and_old_photo_is_deleted(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $oldFile = UploadedFile::fake()->image('old.jpg');

        $this
            ->actingAs($user)
            ->post('/profile/photo', [
                'photo' => $oldFile,
            ]);

        $oldPath = $user->refresh()->profile_photo_path;
        Storage::disk('public')->assertExists($oldPath);

        $newFile = UploadedFile::fake()->image('new.jpg');

        $response = $this
            ->actingAs($user)
            ->post('/profile/photo', [
                'photo' => $newFile,
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $user->refresh();

        $this->assertNotSame($oldPath, $user->profile_photo_path);
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($user->profile_photo_path);
    }

    public function test_profile_photo_can_be_deleted(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('avatar.jpg');

        $this
            ->actingAs($user)
            ->post('/profile/photo', [
                'photo' => $file,
            ]);

        $path = $user->refresh()->profile_photo_path;
        Storage::disk('public')->assertExists($path);

        $response = $this
            ->actingAs($user)
            ->delete('/profile/photo');

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $this->assertNull($user->refresh()->profile_photo_path);
        Storage::disk('public')->assertMissing($path);
    }

    public function test_profile_photo_must_be_a_valid_image(): void
    {
        Storage::fake('public');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');

        $response = $this
            ->actingAs($user)
            ->post('/profile/photo', [
                'photo' => $file,
            ]);

        $response->assertSessionHasErrors('photo');
        $this->assertNull($user->refresh()->profile_photo_path);
    }
}
