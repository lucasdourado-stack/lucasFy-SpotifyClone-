<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SongAttachRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['song_id' => ['required', 'integer', 'exists:songs,id']];
    }
}
