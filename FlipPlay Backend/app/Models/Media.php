<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'type',
        'genre',
        'rating',
        'episodes',
        'studio',
        'cover_path',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'float',
            'episodes' => 'integer',
        ];
    }

    public function users()
    {
        return $this->belongsToMany(User::class);
    }
}
