<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="author" content="Himanchal Khatiwada">
    <title>Nepali UI tags in Blade</title>
    @if (request()->has('bootstrap'))
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
    @endif
    <script type="module" src="/nui/index.js"></script>
</head>
<body>
    <nav class="navbar sticky-top bg-light"><span class="container">Demo</span></nav>
    <main class="container">
        <h1>Booking</h1>

        @if (session('received'))
            <pre id="received">@json(session('received'))</pre>
        @endif
        @if ($errors->any())
            <ul id="errors">
                @foreach ($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        @endif

        <form method="post" action="{{ url()->full() }}" novalidate>
            @csrf
            <p><label for="title">Title</label> <input id="title" name="title" value="{{ old('title') }}" class="form-control"></p>
            <p>
                <label for="date">Date</label>
                <nui-date-picker id="date" name="date" value="{{ old('date') }}" required @error('date') aria-invalid="true" @enderror></nui-date-picker>
            </p>
            <button type="submit" class="btn btn-primary">Send</button>
            <button type="reset" class="btn btn-secondary">Reset</button>
        </form>

        <nui-event-calendar events='@json($events)'></nui-event-calendar>
    </main>
    <footer class="container">Built by <a href="https://himanchalk.com.np">Himanchal Khatiwada</a></footer>
</body>
</html>
