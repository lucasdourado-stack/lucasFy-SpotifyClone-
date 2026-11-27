<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SongRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['name' => [$required, 'string', 'max:200'], 'album_id' => [$required, 'integer', 'exists:albums,id'], 'duration' => [$required, 'integer', 'min:1', 'max:86400'], 'artist_ids' => ['sometimes', 'array', 'max:30'], 'artist_ids.*' => ['string', 'exists:artists,slug'], 'audio' => [$this->isMethod('POST') ? 'required_without:audio_url' : 'sometimes', 'file', 'mimetypes:audio/mpeg,audio/mp3,audio/wav,audio/x-wav,audio/x-pn-wav', 'max:51200'], 'audio_url' => ['sometimes', 'nullable', 'url', 'max:2048'], 'cover' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'], 'lyrics' => ['sometimes', 'nullable', 'string', 'max:100000'], 'color' => ['sometimes', 'regex:/^#[0-9a-fA-F]{6}$/'], 'released_at' => ['sometimes', 'nullable', 'date']];
    }
}
