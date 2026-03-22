import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import QueueLayout from '@/layouts/queue-layout';
import { cn } from '@/lib/utils';
import type { QueueTicket } from '@/types';

type UserType = 'student' | 'employee';
type QueueType = 'consultation' | 'follow_up' | 'physical_exam' | 'vaccine';

const USER_TYPES: { value: UserType; label: string; shortLabel: string }[] = [
    { value: 'student', label: 'Student', shortLabel: 'Student' },
    { value: 'employee', label: 'Employee', shortLabel: 'Employee' },
];

const QUEUE_TYPES: { value: QueueType; label: string; shortLabel: string }[] = [
    { value: 'consultation', label: 'Consultation', shortLabel: 'C' },
    { value: 'follow_up', label: 'Follow-up', shortLabel: 'F' },
    { value: 'physical_exam', label: 'Physical Exam', shortLabel: 'P' },
    { value: 'vaccine', label: 'Vaccine', shortLabel: 'V' },
];

function SelectionView() {
    const [userType, setUserType] = useState<UserType | null>(null);
    const [queueType, setQueueType] = useState<QueueType | null>(null);
    const [processing, setProcessing] = useState(false);

    const canGenerate = userType !== null && queueType !== null;

    function handleGenerate() {
        if (!canGenerate) return;
        setProcessing(true);
        router.post(
            '/medical-clinic-queue',
            { user_type: userType, queue_type: queueType },
            { onFinish: () => setProcessing(false) },
        );
    }

    return (
        <Card className="border-0 bg-white/95 shadow-2xl backdrop-blur-sm dark:bg-neutral-900/95">
            <CardContent className="space-y-8 p-8">
                <div className="space-y-4">
                    <h2 className="text-center text-lg font-semibold text-[#0f2140] dark:text-white">
                        Select Employee or Student
                    </h2>
                    <div className="flex justify-center gap-4">
                        {USER_TYPES.map((type) => (
                            <button
                                key={type.value}
                                type="button"
                                onClick={() => setUserType(type.value)}
                                className={cn(
                                    'flex min-w-[140px] flex-col items-center gap-1 rounded-xl border-2 px-8 py-6 shadow-sm transition-all hover:shadow-md',
                                    'bg-white dark:bg-neutral-800',
                                    userType === type.value
                                        ? 'border-[#0f2140] bg-[#0f2140]/5 ring-2 ring-[#0f2140]/20 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/20'
                                        : 'border-gray-200 hover:border-gray-300 dark:border-neutral-600 dark:hover:border-neutral-500',
                                )}
                            >
                                <span className="text-base font-bold text-[#0f2140] dark:text-white">
                                    {type.label}
                                </span>
                                <span className="text-sm text-gray-500 dark:text-neutral-400">
                                    {type.shortLabel}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <h2 className="text-center text-lg font-semibold text-[#0f2140] dark:text-white">
                        Select Service/Purpose
                    </h2>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {QUEUE_TYPES.map((type) => (
                            <button
                                key={type.value}
                                type="button"
                                onClick={() => setQueueType(type.value)}
                                className={cn(
                                    'flex flex-col items-center gap-1 rounded-xl border-2 px-4 py-6 shadow-sm transition-all hover:shadow-md',
                                    'bg-white dark:bg-neutral-800',
                                    queueType === type.value
                                        ? 'border-[#0f2140] bg-[#0f2140]/5 ring-2 ring-[#0f2140]/20 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/20'
                                        : 'border-gray-200 hover:border-gray-300 dark:border-neutral-600 dark:hover:border-neutral-500',
                                )}
                            >
                                <span className="text-base font-bold text-[#0f2140] dark:text-white">
                                    {type.label}
                                </span>
                                <span className="text-sm text-gray-500 dark:text-neutral-400">
                                    {type.shortLabel}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-center pt-2">
                    <Button
                        size="lg"
                        disabled={!canGenerate || processing}
                        onClick={handleGenerate}
                        className="w-full max-w-xs bg-[#0f2140] py-6 text-base font-semibold hover:bg-[#1a3a6b] disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-700 dark:text-white"
                    >
                        {processing ? 'Generating...' : 'Generate Ticket'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function TicketView({ ticket }: { ticket: QueueTicket }) {
    const [showDialog, setShowDialog] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const formattedDate = new Date(ticket.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });

    function handlePrint() {
        window.print();
    }

    function handleNewTicket() {
        setShowDialog(true);
    }

    function handleSaveAndNew() {
        setShowDialog(false);
        router.get('/medical-clinic-queue');
    }

    function handleDiscardAndNew() {
        setDeleting(true);
        router.delete(`/medical-clinic-queue/${ticket.id}`, {
            onFinish: () => {
                setDeleting(false);
                setShowDialog(false);
            },
        });
    }

    return (
        <>
            <Card className="border-0 bg-white/95 shadow-2xl backdrop-blur-sm dark:bg-neutral-900/95">
                <CardContent className="p-0">
                    <div className="h-1.5 rounded-t-xl bg-gradient-to-r from-[#b8960c] to-[#d4af37]" />

                    <div id="ticket-printable" className="space-y-4 px-8 pt-6 pb-4">
                        <h2 className="text-center text-lg font-bold text-[#0f2140] dark:text-white">
                            Your Queue Ticket
                        </h2>

                        <p className="text-center text-5xl font-bold tracking-wider text-[#8b7d2e] md:text-6xl dark:text-[#d4af37]">
                            {ticket.ticket_code}
                        </p>

                        <p className="text-center text-sm font-semibold text-[#0f2140] dark:text-neutral-200">
                            {ticket.user_type_label}, {ticket.queue_type_label}
                        </p>
                        <p className="text-center text-xs text-gray-500 dark:text-neutral-400">
                            {formattedDate}
                        </p>

                        <div className="border-t border-dashed border-gray-300 pt-4 dark:border-neutral-600">
                            <p className="text-center text-sm text-gray-500 dark:text-neutral-400">
                                Please wait for your number to be called
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 px-8 pb-8 pt-4">
                        <Button
                            size="lg"
                            onClick={handlePrint}
                            className="bg-[#0f2140] py-6 text-base font-semibold hover:bg-[#1a3a6b] dark:bg-blue-600 dark:hover:bg-blue-700 dark:text-white"
                        >
                            Print Ticket
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            onClick={handleNewTicket}
                            className="border-[#0f2140] py-6 text-base font-semibold text-[#0f2140] hover:bg-[#0f2140]/5 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-400/10"
                        >
                            New Ticket
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Save this ticket?</DialogTitle>
                        <DialogDescription>
                            Would you like to save this ticket before starting a new one?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex-row justify-end gap-2 sm:justify-end">
                        <Button
                            variant="ghost"
                            onClick={handleDiscardAndNew}
                            disabled={deleting}
                        >
                            NO
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={handleSaveAndNew}
                            className="font-semibold text-[#0f2140] dark:text-blue-400"
                        >
                            YES, SAVE
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function PausedView() {
    return (
        <Card className="border-0 bg-white/95 shadow-2xl backdrop-blur-sm dark:bg-neutral-900/95">
            <CardContent className="flex flex-col items-center gap-4 p-12">
                <div className="rounded-full bg-red-100 p-4 dark:bg-red-900/30">
                    <svg
                        className="size-12 text-red-600 dark:text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h2 className="text-xl font-bold text-[#0f2140] dark:text-white">
                    Queue is Currently Paused
                </h2>
                <p className="text-center text-sm text-gray-500 dark:text-neutral-400">
                    The medical clinic queue is temporarily paused. Please wait for the queue to resume or contact the clinic staff for assistance.
                </p>
            </CardContent>
        </Card>
    );
}

export default function QueueIndex({ ticket, isPaused }: { ticket?: QueueTicket; isPaused?: boolean }) {
    return (
        <QueueLayout>
            <Head title="SLU Medical Clinic Queue" />
            {isPaused && !ticket ? (
                <PausedView />
            ) : ticket ? (
                <TicketView ticket={ticket} />
            ) : (
                <SelectionView />
            )}
        </QueueLayout>
    );
}
