<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEventRequest extends FormRequest
{
  public function authorize()
  {
    return true;
  }

  public function rules()
  {
    return [
      'name' => 'required|string|max:255',
      'location' => 'required|string|max:255',
      'start_time' => 'required|string',
      'end_time' => 'required|string',
      'max_capacity' => 'required|integer|min:1',
    ];
  }

  public function messages()
  {
    return [
      'start_time.required' => 'start_time is required. Provide an ISO8601 string or local IST time.',
      'end_time.required' => 'end_time is required.',
    ];
  }
}
