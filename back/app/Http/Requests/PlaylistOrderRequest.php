<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PlaylistOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['track_ids' => ['required', 'array', 'max:1000'], 'track_ids.*' => ['integer', 'distinct', 'exists:songs,id']];
    }
}
