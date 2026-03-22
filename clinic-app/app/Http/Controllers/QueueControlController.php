<?php

namespace App\Http\Controllers;

use App\Models\QueueSetting;
use App\Models\QueueTicket;
use App\Models\TicketDoctorAssignment;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QueueControlController extends Controller
{
    public function index(Request $request): Response
    {
        $today = Carbon::today();

        $tickets = QueueTicket::with(['latestDoctorAssignment.user', 'doctorAssignments.user'])
            ->whereDate('created_at', $today)
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(fn (QueueTicket $ticket) => [
                'id' => $ticket->id,
                'ticket_code' => $ticket->ticket_code,
                'user_type' => $ticket->user_type,
                'queue_type' => $ticket->queue_type,
                'user_type_label' => $ticket->user_type_label,
                'queue_type_label' => $ticket->queue_type_label,
                'status' => $ticket->status,
                'created_at' => $ticket->created_at->toISOString(),
                'latest_doctor_assignment' => $ticket->latestDoctorAssignment ? [
                    'id' => $ticket->latestDoctorAssignment->id,
                    'user_id' => $ticket->latestDoctorAssignment->user_id,
                    'doctor_type' => $ticket->latestDoctorAssignment->doctor_type,
                    'assigned_at' => $ticket->latestDoctorAssignment->assigned_at->toISOString(),
                    'user' => [
                        'id' => $ticket->latestDoctorAssignment->user->id,
                        'name' => $ticket->latestDoctorAssignment->user->name,
                    ],
                ] : null,
                'doctor_assignments' => $ticket->doctorAssignments->map(fn (TicketDoctorAssignment $a) => [
                    'id' => $a->id,
                    'user_id' => $a->user_id,
                    'doctor_type' => $a->doctor_type,
                    'assigned_at' => $a->assigned_at->toISOString(),
                    'user' => [
                        'id' => $a->user->id,
                        'name' => $a->user->name,
                    ],
                ]),
            ]);

        $currentTicket = $tickets->firstWhere('status', 'serving');

        $stats = [
            'waiting' => $tickets->where('status', 'waiting')->count(),
            'serving' => $tickets->where('status', 'serving')->count(),
            'completed' => $tickets->where('status', 'completed')->count(),
            'totalToday' => $tickets->count(),
        ];

        $user = $request->user();

        return Inertia::render('clinic/queue-control/index', [
            'tickets' => $tickets->values(),
            'currentTicket' => $currentTicket,
            'stats' => $stats,
            'isPaused' => QueueSetting::isPaused(),
            'userRole' => $user->getRoleNames()->first() ?? '',
        ]);
    }

    public function serveNext(): RedirectResponse
    {
        $next = QueueTicket::whereDate('created_at', Carbon::today())
            ->where('status', 'waiting')
            ->orderBy('created_at', 'asc')
            ->first();

        if ($next) {
            $next->update(['status' => 'serving']);
        }

        return back();
    }

    public function serve(QueueTicket $queueTicket): RedirectResponse
    {
        if (! in_array($queueTicket->status, ['waiting', 'completed'])) {
            return back()->withErrors(['ticket' => 'Only waiting or completed tickets can be served.']);
        }

        $queueTicket->update(['status' => $queueTicket->status === 'completed' ? 'waiting' : 'serving']);

        return back();
    }

    public function complete(QueueTicket $queueTicket): RedirectResponse
    {
        if ($queueTicket->status !== 'serving') {
            return back()->withErrors(['ticket' => 'Only serving tickets can be completed.']);
        }

        $queueTicket->update(['status' => 'completed']);

        return back();
    }

    public function assignDoctor(Request $request, QueueTicket $queueTicket): RedirectResponse
    {
        if ($queueTicket->status !== 'serving') {
            return back()->withErrors(['ticket' => 'Can only assign a doctor to a serving ticket.']);
        }

        $user = $request->user();
        $roleName = $user->getRoleNames()->first() ?? '';

        $doctorType = match ($roleName) {
            'Doctor (Intern)' => 'intern',
            'Doctor (Resident)' => 'resident',
            default => null,
        };

        if (! $doctorType) {
            return back()->withErrors(['role' => 'Only doctors can assign themselves to tickets.']);
        }

        TicketDoctorAssignment::create([
            'queue_ticket_id' => $queueTicket->id,
            'user_id' => $user->id,
            'doctor_type' => $doctorType,
            'assigned_at' => now(),
        ]);

        return back();
    }

    public function pause(): RedirectResponse
    {
        QueueSetting::setPaused(! QueueSetting::isPaused());

        return back();
    }

    public function reset(): RedirectResponse
    {
        QueueTicket::truncate();

        return back();
    }
}
