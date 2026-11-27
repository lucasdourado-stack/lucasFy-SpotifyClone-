<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PlaylistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['title' => [$required, 'string', 'max:100'], 'description' => ['sometimes', 'nullable', 'string', 'max:300'], 'is_public' => ['sometimes', 'boolean'], 'track_ids' => ['sometimes', 'array', 'max:1000'], 'track_ids.*' => ['integer', 'distinct', 'exists:songs,id'], 'cover' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']];
    }
}
