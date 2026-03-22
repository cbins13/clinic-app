<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\DB;

class QueueTicket extends Model
{
    protected $fillable = [
        'user_type',
        'queue_type',
        'ticket_code',
        'sequence_number',
        'status',
    ];

    private const USER_TYPE_PREFIXES = [
        'student' => 'S',
        'employee' => 'E',
    ];

    private const QUEUE_TYPE_PREFIXES = [
        'consultation' => 'C',
        'follow_up' => 'F',
        'physical_exam' => 'P',
        'vaccine' => 'V',
    ];

    private const QUEUE_TYPE_LABELS = [
        'consultation' => 'Consultation',
        'follow_up' => 'Follow-up',
        'physical_exam' => 'Physical Exam',
        'vaccine' => 'Vaccine',
    ];

    public function getUserTypeLabelAttribute(): string
    {
        return ucfirst($this->user_type);
    }

    public function getQueueTypeLabelAttribute(): string
    {
        return self::QUEUE_TYPE_LABELS[$this->queue_type] ?? $this->queue_type;
    }

    public function doctorAssignments(): HasMany
    {
        return $this->hasMany(TicketDoctorAssignment::class);
    }

    public function latestDoctorAssignment(): HasOne
    {
        return $this->hasOne(TicketDoctorAssignment::class)->latestOfMany('assigned_at');
    }

    public static function generateTicket(string $userType, string $queueType): self
    {
        if (QueueSetting::isPaused()) {
            abort(403, 'The queue is currently paused.');
        }

        return DB::transaction(function () use ($userType, $queueType) {
            $nextSequence = static::where('user_type', $userType)
                ->where('queue_type', $queueType)
                ->lockForUpdate()
                ->max('sequence_number') + 1;

            $prefix = self::USER_TYPE_PREFIXES[$userType] . self::QUEUE_TYPE_PREFIXES[$queueType];
            $ticketCode = $prefix . str_pad($nextSequence, 3, '0', STR_PAD_LEFT);

            return static::create([
                'user_type' => $userType,
                'queue_type' => $queueType,
                'ticket_code' => $ticketCode,
                'sequence_number' => $nextSequence,
                'status' => 'waiting',
            ]);
        });
    }
}
