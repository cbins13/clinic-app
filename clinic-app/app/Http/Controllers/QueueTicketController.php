<?php

namespace App\Http\Controllers;

use App\Models\QueueSetting;
use App\Models\QueueTicket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QueueTicketController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('queue/index', [
            'isPaused' => QueueSetting::isPaused(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_type' => ['required', 'in:student,employee'],
            'queue_type' => ['required', 'in:consultation,follow_up,physical_exam,vaccine'],
        ]);

        $ticket = QueueTicket::generateTicket($validated['user_type'], $validated['queue_type']);

        return Inertia::render('queue/index', [
            'ticket' => [
                'id' => $ticket->id,
                'user_type' => $ticket->user_type,
                'queue_type' => $ticket->queue_type,
                'ticket_code' => $ticket->ticket_code,
                'user_type_label' => $ticket->user_type_label,
                'queue_type_label' => $ticket->queue_type_label,
                'status' => $ticket->status,
                'created_at' => $ticket->created_at->toISOString(),
            ],
        ]);
    }

    public function destroy(QueueTicket $queueTicket)
    {
        $queueTicket->delete();

        return redirect()->route('queue.create');
    }
}
