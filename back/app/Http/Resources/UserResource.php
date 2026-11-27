<?php

namespace App\Http\Resources;

use App\Services\MediaStorage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['id' => (string) $this->id, 'name' => $this->name, 'email' => $this->email, 'isAdmin' => $this->is_admin, 'photoUrl' => MediaStorage::url($this->photo_path), 'featuredTrackId' => '1'];
    }
}
