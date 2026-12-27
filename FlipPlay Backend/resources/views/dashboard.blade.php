<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FlipPlay — Database & Media Viewer</title>
    <style>
        * {
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        body {
            background-color: 
            color: 
            margin: 0;
            padding: 32px 16px;
        }

        .container {
            max-width: 1100px;
            margin: 0 auto;
        }

        .card {
            background: 
            border-radius: 12px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
            padding: 24px;
            margin-bottom: 28px;
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 18px;
            flex-wrap: wrap;
            gap: 12px;
        }

        h1 {
            font-size: 22px;
            margin: 0;
            color: 
        }

        h2 {
            font-size: 18px;
            margin: 0 0 16px 0;
            color: 
        }

        .btn-refresh {
            background: 
            color: 
            border: none;
            padding: 8px 16px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            font-size: 13px;
        }

        .btn-refresh:hover {
            background: 
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        th {
            text-align: left;
            padding: 12px;
            background: 
            color: 
            font-size: 12px;
            text-transform: uppercase;
            border-bottom: 1px solid 
        }

        td {
            padding: 12px;
            border-bottom: 1px solid 
            vertical-align: middle;
        }

        tr:hover {
            background-color: 
        }

        .cover-box {
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .cover-img {
            width: 56px;
            height: 74px;
            object-fit: cover;
            border-radius: 6px;
            border: 1px solid 
            background: 
        }

        .btn-file {
            display: inline-block;
            background: 
            color: 
            padding: 6px 12px;
            border-radius: 6px;
            text-decoration: none;
            font-size: 12px;
            font-weight: 600;
        }

        .btn-file:hover {
            background: 
        }

        .no-file {
            color: 
            font-style: italic;
            font-size: 13px;
        }

        .badge {
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
        }

        .badge-creator {
            background: 
            color: 
        }

        .badge-user {
            background: 
            color: 
        }

        .badge-type {
            background: 
            color: 
        }
    </style>
</head>

<body>
    <div class="container">
        
        <div class="card">
            <div class="header">
                <h1>Daftar Media FlipPlay (Tabel <code>media</code>)</h1>
                <a href="/" class="btn-refresh">Refresh Data</a>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Foto / Cover</th>
                        <th>Judul</th>
                        <th>Tipe</th>
                        <th>Genre</th>
                        <th>Rating</th>
                        <th>Episode</th>
                        <th>Studio</th>
                        <th>Dikoleksi Oleh</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($media as $item)
                        <tr>
                            <td>{{ $item->id }}</td>
                            <td>
                                @if ($item->cover_path)
                                    <div class="cover-box">
                                        <img src="{{ asset('storage/' . $item->cover_path) }}" alt="{{ $item->title }}"
                                            class="cover-img">
                                        <a href="{{ asset('storage/' . $item->cover_path) }}" target="_blank"
                                            class="btn-file">Buka Foto</a>
                                    </div>
                                @else
                                    <span class="no-file">Belum ada foto</span>
                                @endif
                            </td>
                            <td><strong>{{ $item->title }}</strong></td>
                            <td><span class="badge badge-type">{{ $item->type }}</span></td>
                            <td>{{ $item->genre }}</td>
                            <td>{{ $item->rating }}%</td>
                            <td>{{ $item->episodes ?? '-' }}</td>
                            <td>{{ $item->studio ?? '-' }}</td>
                            <td>
                                @if ($item->users->isNotEmpty())
                                    {{ $item->users->pluck('name')->join(', ') }}
                                @else
                                    <span class="no-file">-</span>
                                @endif
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="9" style="text-align:center; color:#9ca3af;">Belum ada data media di
                                database.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        
        <div class="card">
            <h2>Daftar Pengguna & Role (Tabel <code>users</code>)</h2>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nama</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Jumlah Koleksi</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($users as $user)
                        <tr>
                            <td>{{ $user->id }}</td>
                            <td><strong>{{ $user->name }}</strong></td>
                            <td>{{ $user->email }}</td>
                            <td>
                                <span class="badge {{ $user->role === 'creator' ? 'badge-creator' : 'badge-user' }}">
                                    {{ $user->role }}
                                </span>
                            </td>
                            <td>{{ $user->media_count }} media</td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="5" style="text-align:center; color:#9ca3af;">Belum ada data pengguna.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</body>

</html>
