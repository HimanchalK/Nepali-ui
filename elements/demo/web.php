<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    // As rows from a database would be: build only the fields the calendar needs.
    $events = [
        ['id' => 1, 'title' => "Bob's \"review\" <b>&</b>", 'from' => now('Asia/Kathmandu')->format('Y-m-d')],
        ['id' => 2, 'title' => 'दशैं बिदा', 'from' => now('Asia/Kathmandu')->addDay()->format('Y-m-d'), 'holiday' => true],
        ['id' => 3, 'title' => 'Good link', 'from' => now('Asia/Kathmandu')->format('Y-m-d'), 'href' => '/about'],
        ['id' => 4, 'title' => 'Bad link', 'from' => now('Asia/Kathmandu')->format('Y-m-d'), 'href' => 'javascript:alert(1)'],
    ];

    return view('form', ['events' => $events]);
});

Route::post('/', function (Request $request) {
    $request->validate([
        'title' => 'required',
        'date' => 'required|date_format:Y-m-d',
    ]);

    return back()->withInput()->with('received', $request->only('title', 'date'));
});

// The other tags, with a saved record to edit and show.
Route::get('/fields', function () {
    // As a model with casts would give them.
    $saved = [
        'date' => \Illuminate\Support\Carbon::parse('2026-04-14'),
        'amount' => '1234567.50',
        'phone' => '9841234567',
        'address' => ['province' => 1, 'district' => 4, 'municipality' => 36, 'ward' => 5],
    ];

    return view('fields', ['saved' => $saved]);
});

Route::post('/fields', function (Request $request) {
    $request->validate([
        'title' => 'required',
        'date' => 'required|date_format:Y-m-d',
        'amount' => 'required|numeric|min:0',
        'phone' => ['required', 'regex:/^\+977\d{8,10}$/'],
        'address' => 'required|json',
    ]);

    return back()->withInput()->with('received', $request->only('title', 'date', 'amount', 'phone', 'address'));
});
