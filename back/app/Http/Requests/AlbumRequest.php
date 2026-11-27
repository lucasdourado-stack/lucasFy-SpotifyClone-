<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AlbumRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['title' => [$required, 'string', 'max:200'], 'artist_id' => [$required, 'integer', 'exists:artists,id'], 'released_at' => ['sometimes', 'nullable', 'date'], 'cover' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']];
    }
}
