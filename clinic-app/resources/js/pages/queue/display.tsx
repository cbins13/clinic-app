import { Head, router } from '@inertiajs/react';
import { Loader2, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
        <Card className="">
            <CardContent className="flex flex-col items-center gap-5 p-14 md:p-16 lg:p-20">
                <p className="text-7xl font-extrabold tracking-wider text-green-500 md:text-8xl lg:text-9xl">
                    {ticket.ticket_code}
                </p>
                <p className="text-2xl font-bold text-[#0f2140] md:text-3xl">
                    {ticket.user_type_label}, {ticket.queue_type_label}
                </p>
                <p className="text-lg text-gray-500">{formattedDate}</p>

                {ticket.latest_doctor_assignment && (
                    <>
                        <p className="text-base text-gray-400">Doctor:</p>
                        <p className="text-xl font-bold text-[#0f2140]">
                            {ticket.latest_doctor_assignment.user.name}
                        </p>
                        <DoctorTypeBadge type={ticket.latest_doctor_assignment.doctor_type} />
                    </>
                )}

                <div className="mt-4 rounded-full bg-[#0f2140] px-10 py-3 text-base font-bold tracking-wide text-white">
                    CURRENTLY SERVING
                </div>
            </CardContent>
        </Card>
    );
}

function EmptyServingCard() {
    return (
        <Card className="border-4 border-green-600 shadow-xl">
            <CardContent className="flex flex-col items-center gap-4 p-14">
                <h3 className="text-xl font-bold text-[#0f2140]">No tickets being served</h3>
                <Loader2 className="size-8 animate-spin text-[#0f2140]" />
                <p className="text-sm text-gray-400">Waiting for tickets to be served...</p>
            </CardContent>
        </Card>
    );
}

function WaitingCard({ ticket }: { ticket: WaitingTicket }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-white p-10 shadow-sm">
            <p className="text-xl font-extrabold text-[#0f2140]">{ticket.ticket_code}</p>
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
                        <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-8">
                            {servingTickets.map((ticket) => (
                                <div key={ticket.id} className="w-full max-w-lg flex-1 min-w-[360px]">
                                    <ServingCard ticket={ticket} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Waiting Queue */}
                {waitingTickets.length > 0 && (
                    <div className="mx-auto max-w-7xl px-4">
                        <h2 className="mb-4 text-left text-lg font-bold italic text-[#0f2140]">
                            Waiting Queue
                        </h2>
                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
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
