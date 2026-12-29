<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="author" content="Himanchal Khatiwada">
    <title>Nepali UI fields in Blade</title>
    @if (request()->has('bootstrap'))
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css">
    @endif
    <script type="module" src="/nui/index.js"></script>
</head>
<body>
    <main class="container">
        <h1>Edit a payment</h1>
        <p>Saved on <nui-date value="{{ $saved['date'] }}"></nui-date>,
           <nui-date value="{{ $saved['date'] }}" locale="ne"></nui-date></p>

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

        <form method="post" action="{{ url()->full() }}">
            @csrf
            <p><label for="title">Title</label> <input id="title" name="title" value="{{ old('title') }}" class="form-control"></p>
            <p><label for="date">Date</label>
                <nui-date-picker id="date" name="date" value="{{ old('date', $saved['date']) }}" required></nui-date-picker></p>
            <p><label for="amount">Amount</label>
                <nui-amount-input id="amount" name="amount" value="{{ old('amount', $saved['amount']) }}" required></nui-amount-input></p>
            <p><label for="phone">Phone</label>
                <nui-phone-input id="phone" name="phone" value="{{ old('phone', $saved['phone']) }}" required></nui-phone-input></p>
            <p><label for="address">Address</label>
                <nui-address-picker id="address" name="address" value="{{ old('address', json_encode($saved['address'])) }}" required></nui-address-picker></p>
            <button type="submit" class="btn btn-primary">Save</button>
            <button type="reset" class="btn btn-secondary">Reset</button>
        </form>
    </main>
    <footer class="container">Built by <a href="https://himanchalk.com.np">Himanchal Khatiwada</a></footer>
</body>
</html>
