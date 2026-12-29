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
