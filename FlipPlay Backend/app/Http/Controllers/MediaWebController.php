<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\User;

class MediaWebController extends Controller
{
    public function index()
    {
        $media = Media::with('users')->orderBy('id', 'asc')->get();
        $users = User::withCount('media')->orderBy('id', 'asc')->get();

        return view('dashboard', compact('media', 'users'));
    }
}
