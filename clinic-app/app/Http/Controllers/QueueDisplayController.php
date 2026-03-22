<?php

namespace App\Http\Controllers;

use App\Models\QueueTicket;
use App\Models\TicketDoctorAssignment;
use Carbon\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class QueueDisplayController extends Controller
{
    public function index(): Response
    {
        $today = Carbon::today();

        $tickets = QueueTicket::with(['latestDoctorAssignment.user', 'doctorAssignments.user'])
            ->whereDate('created_at', $today)
            ->orderBy('created_at', 'asc')
            ->get();

        $mapTicket = fn (QueueTicket $ticket) => [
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
        ];

        $servingTickets = $tickets
            ->filter(fn (QueueTicket $t) => $t->status === 'serving')
            ->values()
            ->map($mapTicket);

        $position = 0;
        $waitingTickets = $tickets
            ->filter(fn (QueueTicket $t) => $t->status === 'waiting')
            ->values()
            ->map(function (QueueTicket $ticket) use ($mapTicket, &$position) {
                $position++;
                return array_merge($mapTicket($ticket), ['position' => $position]);
            });

        return Inertia::render('queue/display', [
            'servingTickets' => $servingTickets,
            'waitingTickets' => $waitingTickets,
        ]);
    }
}
