<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\StoreEventRequest;
use App\Models\Event;
use Carbon\Carbon;
use Illuminate\Http\Request;

class EventController
{
  // GET /api/events?tz=Asia/Kolkata
  public function index(Request $request)
  {
    $tz = $request->query('tz', 'Asia/Kolkata');  // default to IST as per assignment
    $nowUtc = Carbon::now('UTC');

    $events = Event::where('end_time', '>=', $nowUtc)
      ->orderBy('start_time', 'asc')
      ->get();

    $payload = $events->map(function ($e) use ($tz) {
      return [
        'id' => $e->id,
        'name' => $e->name,
        'location' => $e->location,
        // convert to requested tz for display
        'start_time' => $e->start_time->copy()->setTimezone($tz)->toIso8601String(),
        'end_time' => $e->end_time->copy()->setTimezone($tz)->toIso8601String(),
        'max_capacity' => $e->max_capacity,
        'registered_count' => $e->attendees()->count(),
      ];
    });

    return response()->json($payload);
  }

  // POST /api/events
  public function store(StoreEventRequest $request)
  {
    $data = $request->validated();

    // Parse incoming times. If input contains timezone info, Carbon will respect it.
    // If not, we assume Asia/Kolkata (IST) per assignment.
    $start = Carbon::parse($data['start_time'], 'Asia/Kolkata')->setTimezone('UTC');
    $end = Carbon::parse($data['end_time'], 'Asia/Kolkata')->setTimezone('UTC');

    if ($end->lte($start)) {
      return response()->json(['message' => 'end_time must be after start_time'], 422);
    }

    $event = Event::create([
      'name' => $data['name'],
      'location' => $data['location'],
      'start_time' => $start,
      'end_time' => $end,
      'max_capacity' => $data['max_capacity'],
    ]);

    return response()->json($event, 201);
  }
}
