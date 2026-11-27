<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $required = $this->isMethod('POST') ? 'required' : 'sometimes';

        return ['name' => ['sometimes', 'string', 'max:100'], 'email' => ['sometimes', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->route('user')?->id ?? $this->user()->id)], 'password' => ['sometimes', 'string', 'min:8', 'max:128', 'confirmed']];
    }
}
