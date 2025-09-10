<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\RegisterAttendeeRequest;
use App\Models\Attendee;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistrationController
{
  // POST /api/events/{event}/register
  public function register(RegisterAttendeeRequest $request, $eventId)
  {
    $data = $request->validated();

    // Use DB transaction + lock to reduce race conditions.
    $attendee = DB::transaction(function () use ($eventId, $data) {
      // lockForUpdate works best on MySQL/Postgres. SQLite's locks are different,
      // but the unique constraint on (event_id, email) ensures consistency.
      $event = Event::where('id', $eventId)->lockForUpdate()->firstOrFail();

      // duplicate check
      if ($event->attendees()->where('email', $data['email'])->exists()) {
        abort(409, 'This email is already registered for the event.');
      }

      // capacity check
      $registered = $event->attendees()->count();
      if ($registered >= $event->max_capacity) {
        abort(409, 'Event is full (max_capacity reached).');
      }

      // create
      $att = $event->attendees()->create([
        'name' => $data['name'],
        'email' => $data['email'],
      ]);

      return $att;
    });

    return response()->json($attendee, 201);
  }

  // GET /api/events/{event}/attendees?page=1&per_page=10
  public function attendees(Request $request, $eventId)
  {
    $perPage = (int) $request->query('per_page', 10);

    $event = Event::findOrFail($eventId);

    $attendees = $event
      ->attendees()
      ->orderBy('created_at', 'desc')
      ->paginate($perPage)
      ->appends($request->query());

    return response()->json($attendees);
  }
}
