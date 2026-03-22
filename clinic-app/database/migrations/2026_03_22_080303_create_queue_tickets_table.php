<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('queue_tickets', function (Blueprint $table) {
            $table->id();
            $table->enum('user_type', ['student', 'employee']);
            $table->enum('queue_type', ['consultation', 'follow_up', 'physical_exam', 'vaccine']);
            $table->string('ticket_code', 10)->unique();
            $table->unsignedInteger('sequence_number');
            $table->enum('status', ['waiting', 'serving', 'completed', 'cancelled'])->default('waiting');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('queue_tickets');
    }
};
