<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        
        
        

        $creator = User::updateOrCreate(
            ['email' => 'creator@gmail.com'],
            [
                'name' => 'creator',
                'password' => 'Creator',
            ]
        );

        $creator->role = 'creator';
        $creator->save();

        
        
        

        $user = User::updateOrCreate(
            ['email' => 'Brillian@gmail.com'],
            [
                'name' => 'Brillian',
                'password' => 'Brillian',
            ]
        );

        $user->role = 'user';
        $user->save();

        
        
        

        Media::firstOrCreate(
            ['title' => 'Attack on Titan'],
            [
                'type' => 'Anime',
                'genre' => 'Action/Fantasy',
                'rating' => 92.5,
                'episodes' => 87,
                'studio' => 'MAPPA',
            ]
        );

        Media::firstOrCreate(
            ['title' => "Frieren: Beyond Journey's End"],
            [
                'type' => 'Anime',
                'genre' => 'Adventure/Drama',
                'rating' => 95.0,
                'episodes' => 28,
                'studio' => 'Madhouse',
            ]
        );
    }
}
