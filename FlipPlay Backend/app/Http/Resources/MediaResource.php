<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'genre' => $this->genre,
            'rating' => $this->rating,
            'episodes' => $this->episodes,
            'studio' => $this->studio,
            'cover_path' => $this->cover_path,
            'cover_url' => $this->cover_path ? asset('storage/' . $this->cover_path) : null,
            'collected_by' => UserResource::collection($this->whenLoaded('users')),
        ];
    }
}
