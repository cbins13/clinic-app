import { Head, router } from '@inertiajs/react';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { QueueTicketWithDoctor } from '@/types';

type WaitingTicket = QueueTicketWithDoctor & { position: number };

type Props = {
    servingTickets: QueueTicketWithDoctor[];
    waitingTickets: WaitingTicket[];
};

function useLiveClock() {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return now;
}

function DoctorTypeBadge({ type }: { type: string }) {
    const className =
        type === 'resident'
            ? 'bg-blue-700 text-white border-transparent'
            : 'bg-amber-500 text-white border-transparent';

    return (
        <Badge className={className}>
            {type === 'resident' ? 'Resident' : 'Intern'}
        </Badge>
    );
}

function ServingCard({ ticket }: { ticket: QueueTicketWithDoctor }) {
    const formattedDate = new Date(ticket.created_at).toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-green-600 bg-white p-8 shadow-lg">
            <p className="text-5xl font-extrabold tracking-wider text-green-500 md:text-6xl lg:text-7xl">
                {ticket.ticket_code}
            </p>
            <p className="text-lg font-bold text-[#0f2140]">
                {ticket.user_type_label}, {ticket.queue_type_label}
            </p>
            <p className="text-sm text-gray-500">{formattedDate}</p>

            {ticket.latest_doctor_assignment && (
                <>
                    <p className="text-xs text-gray-400">Doctor:</p>
                    <p className="font-bold text-[#0f2140]">
                        {ticket.latest_doctor_assignment.user.name}
                    </p>
                    <DoctorTypeBadge type={ticket.latest_doctor_assignment.doctor_type} />
                </>
            )}

            <div className="mt-2 rounded-full bg-[#0f2140] px-6 py-2 text-sm font-bold tracking-wide text-white">
                CURRENTLY SERVING
            </div>
        </div>
    );
}

function EmptyServingCard() {
    return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-green-600 bg-white p-12 shadow-lg">
            <h3 className="text-xl font-bold text-[#0f2140]">No tickets being served</h3>
            <Loader2 className="size-8 animate-spin text-[#0f2140]" />
            <p className="text-sm text-gray-400">Waiting for tickets to be served...</p>
        </div>
    );
}

function WaitingCard({ ticket }: { ticket: WaitingTicket }) {
    return (
        <div className="flex min-w-[220px] flex-col items-center gap-2 rounded-xl bg-gray-100 p-5">
            <p className="text-lg font-extrabold text-[#0f2140]">{ticket.ticket_code}</p>
            <p className="text-sm text-gray-600">
                {ticket.user_type_label}, {ticket.queue_type_label}
            </p>
            <Badge className="bg-[#0f2140] text-white border-transparent">
                Position {ticket.position}
            </Badge>
        </div>
    );
}

export default function QueueDisplay({ servingTickets, waitingTickets }: Props) {
    const now = useLiveClock();

    useEffect(() => {
        const poller = setInterval(() => {
            router.reload({ only: ['servingTickets', 'waitingTickets'] });
        }, 10_000);
        return () => clearInterval(poller);
    }, []);

    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const timeString = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    return (
        <>
            <Head title="Queue Display" />

            <div className="min-h-svh bg-gray-100 px-6 py-8">
                {/* Header */}
                <div className="relative mb-8 text-center">
                    <h1 className="text-2xl font-bold text-[#0f2140] md:text-3xl">
                        SLU Medical Clinic Queue
                    </h1>
                    <p className="text-sm text-gray-500">{dateString}</p>
                    <p className="font-mono text-lg font-bold text-[#0f2140]">{timeString}</p>

                    <div className="absolute right-0 top-0 flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full text-gray-400 hover:text-gray-600"
                            onClick={() => window.close()}
                        >
                            <X className="size-5" />
                        </Button>
                        <Button
                            size="icon"
                            className="rounded-full bg-[#0f2140] text-white hover:bg-[#1a3a6b]"
                            onClick={() => router.reload()}
                        >
                            <RefreshCw className="size-5" />
                        </Button>
                    </div>
                </div>

                {/* Now Serving */}
                <div className="mb-8">
                    <h2 className="mb-4 text-center text-xl font-bold text-[#0f2140] md:text-2xl">
                        Now Serving
                    </h2>

                    {servingTickets.length === 0 ? (
                        <div className="mx-auto max-w-2xl">
                            <EmptyServingCard />
                        </div>
                    ) : (
                        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
                            {servingTickets.map((ticket) => (
                                <ServingCard key={ticket.id} ticket={ticket} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Waiting Queue */}
                {waitingTickets.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-left text-lg font-bold text-[#0f2140]">
                            Waiting Queue
                        </h2>
                        <div className="flex flex-wrap gap-4">
                            {waitingTickets.map((ticket) => (
                                <WaitingCard key={ticket.id} ticket={ticket} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
