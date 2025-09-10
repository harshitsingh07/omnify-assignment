<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
  public function up(): void
  {
    Schema::create('events', function (Blueprint $table) {
      $table->id();
      $table->string('name');
      $table->string('location')->nullable();
      $table->timestamp('start_time');  // stored in UTC
      $table->timestamp('end_time');  // stored in UTC
      $table->unsignedInteger('max_capacity');
      $table->timestamps();
    });
  }

  public function down(): void
  {
    Schema::dropIfExists('events');
  }
};
