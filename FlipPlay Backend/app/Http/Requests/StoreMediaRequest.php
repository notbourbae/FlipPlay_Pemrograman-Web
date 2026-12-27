<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $mediaId = $this->route('medium')?->id ?? $this->route('media')?->id;
        $isPatch = $this->isMethod('PATCH');

        return [
            'title' => [
                $isPatch ? 'sometimes' : 'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')->ignore($mediaId),
            ],
            'type' => $isPatch ? 'sometimes|string|max:100' : 'required|string|max:100',
            'genre' => $isPatch ? 'sometimes|string|max:100' : 'required|string|max:100',
            'rating' => $isPatch ? 'sometimes|numeric|min:0|max:100' : 'required|numeric|min:0|max:100',
            'episodes' => 'nullable|integer|min:1',
            'studio' => 'nullable|string|max:150',
            'cover_path' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah terdaftar di FlipPlay.',
            'type.required' => 'Jenis media wajib diisi.',
            'genre.required' => 'Genre media wajib diisi.',
            'rating.required' => 'Rating media wajib diisi.',
            'rating.max' => 'Rating maksimal bernilai 100.',
            'cover_path.image' => 'File cover harus berupa gambar.',
            'cover_path.mimes' => 'Format gambar harus jpg, jpeg, png, atau webp.',
            'cover_path.max' => 'Ukuran file gambar maksimal 10 MB.',
        ];
    }
}
