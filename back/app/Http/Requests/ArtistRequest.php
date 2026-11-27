<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ArtistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['name' => [$required, 'string', 'max:150'], 'biography' => ['sometimes', 'nullable', 'string', 'max:10000'], 'role' => ['sometimes', 'string', 'max:100'], 'location' => ['sometimes', 'nullable', 'string', 'max:150'], 'genres' => ['sometimes', 'array', 'max:20'], 'genres.*' => ['string', 'max:50'], 'image' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']];
    }
}
