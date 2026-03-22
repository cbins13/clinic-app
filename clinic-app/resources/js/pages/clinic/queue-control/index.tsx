import { Head, router, usePage } from '@inertiajs/react';
import {
    CheckCircle,
    CirclePause,
    Info,
    Pause,
    Play,
    RefreshCw,
    RotateCcw,
    UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, QueueStats, QueueTicketWithDoctor } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Clinic Operations', href: '/clinic/queue-control' },
    { title: 'Queue Control', href: '/clinic/queue-control' },
];

type Props = {
    tickets: QueueTicketWithDoctor[];
    currentTicket: QueueTicketWithDoctor | null;
    stats: QueueStats;
    isPaused: boolean;
    userRole: string;
};

function StatusBadge({ status }: { status: string }) {
    const config: Record<string, { className: string; icon: React.ReactNode; label: string }> = {
        waiting: {
            className: 'bg-orange-500 text-white border-transparent',
            icon: <CirclePause className="size-3" />,
            label: 'WAITING',
        },
        serving: {
            className: 'bg-blue-600 text-white border-transparent',
            icon: <Play className="size-3" />,
            label: 'SERVING',
        },
        completed: {
            className: 'bg-green-600 text-white border-transparent',
            icon: <CheckCircle className="size-3" />,
            label: 'COMPLETED',
        },
    };

    const c = config[status] ?? config.waiting;

    return (
        <Badge className={c.className}>
            {c.icon} {c.label}
        </Badge>
    );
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

function StatsCard({ label, value, className }: { label: string; value: number; className?: string }) {
    return (
        <Card className="border shadow-sm">
            <CardContent className="flex flex-col items-center justify-center p-4">
                <span className={`text-2xl font-bold ${className ?? 'text-foreground'}`}>{value}</span>
                <span className="text-sm text-muted-foreground">{label}</span>
            </CardContent>
        </Card>
    );
}

function AssignDoctorDialog({
    ticket,
    open,
    onOpenChange,
    userRole,
}: {
    ticket: QueueTicketWithDoctor;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    userRole: string;
}) {
    const [processing, setProcessing] = useState(false);
    const currentAssignment = ticket.latest_doctor_assignment;
    const userDoctorType = userRole === 'Doctor (Resident)' ? 'resident' : 'intern';

    function handleAssign() {
        setProcessing(true);
        router.post(`/clinic/queue-control/${ticket.id}/assign-doctor`, {}, {
            onFinish: () => {
                setProcessing(false);
                onOpenChange(false);
            },
        });
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <UserPlus className="size-5" />
                        Assign Yourself to Ticket
                    </DialogTitle>
                    <DialogDescription asChild>
                        <div className="space-y-1">
                            <p>
                                Ticket Number: <strong>{ticket.ticket_code}</strong>
                            </p>
                            <p>{ticket.user_type_label}, {ticket.queue_type_label}</p>
                        </div>
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3">
                    <Alert>
                        <Info className="size-4" />
                        <AlertDescription>
                            You are about to assign yourself to serve this ticket. Your name and
                            doctor type will be automatically assigned based on your logged-in
                            account.
                        </AlertDescription>
                    </Alert>

                    {currentAssignment && (
                        <Alert>
                            <Info className="size-4" />
                            <AlertDescription>
                                This ticket is currently being served by{' '}
                                <strong>{currentAssignment.user.name}</strong>{' '}
                                ({currentAssignment.doctor_type === 'intern' ? 'Intern' : 'Resident'}).
                                {userDoctorType === 'resident' && currentAssignment.doctor_type === 'intern'
                                    ? ' As a Resident doctor, you can take over this ticket to serve the patient.'
                                    : ' You can reassign this ticket to yourself.'}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        CANCEL
                    </Button>
                    <Button onClick={handleAssign} disabled={processing}>
                        ASSIGN MYSELF
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function QueueControlIndex({
    tickets,
    currentTicket,
    stats,
    isPaused,
    userRole,
}: Props) {
    const [assignTicket, setAssignTicket] = useState<QueueTicketWithDoctor | null>(null);
    const { auth } = usePage().props;

    const isClerkOrAdmin = ['Clerk', 'Administrator'].includes(userRole);
    const isDoctor = userRole.startsWith('Doctor');
    const canServeAndComplete = isClerkOrAdmin || isDoctor;

    function handleServeNext() {
        router.post('/clinic/queue-control/serve-next');
    }

    function handleServe(ticketId: number) {
        router.post(`/clinic/queue-control/${ticketId}/serve`);
    }

    function handleComplete(ticketId: number) {
        router.post(`/clinic/queue-control/${ticketId}/complete`);
    }

    function handlePause() {
        router.post('/clinic/queue-control/pause');
    }

    function handleReset() {
        if (confirm('Are you sure you want to reset the queue? This will delete all tickets and reset the counter.')) {
            router.post('/clinic/queue-control/reset');
        }
    }

    function handleRefresh() {
        router.reload();
    }

    function formatTime(dateStr: string) {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clinic Queue Administration" />

            <div className="flex flex-col gap-6 p-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight">Clinic Queue Administration</h1>
                    <Button variant="outline" size="icon" onClick={handleRefresh}>
                        <RefreshCw />
                    </Button>
                </div>

                {/* Administration Controls Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Info className="size-4" />
                            Administration Controls
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            Manage and control the operations of the medical clinic queue system.
                            Pause, serve, complete, and reset the queue status, and monitor the
                            queue status and tickets.
                        </p>
                    </CardContent>
                </Card>

                {/* Controls + Stats Row */}
                <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
                    {/* Queue Controls */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Queue Controls</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {canServeAndComplete && (
                                <div className="flex flex-wrap gap-3">
                                    {isClerkOrAdmin && (
                                        <Button
                                            variant="destructive"
                                            onClick={handlePause}
                                        >
                                            <Pause className="size-4" />
                                            {isPaused ? 'RESUME QUEUE' : 'PAUSE QUEUE'}
                                        </Button>
                                    )}
                                    <Button onClick={handleServeNext}>
                                        <Play className="size-4" />
                                        SERVE NEXT TICKET
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        disabled={!currentTicket}
                                        onClick={() => currentTicket && handleComplete(currentTicket.id)}
                                        className={currentTicket ? 'bg-green-600 text-white hover:bg-green-700' : ''}
                                    >
                                        <CheckCircle className="size-4" />
                                        COMPLETE CURRENT
                                    </Button>
                                    {isClerkOrAdmin && (
                                        <Button
                                            variant="outline"
                                            className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                                            onClick={handleReset}
                                        >
                                            <RotateCcw className="size-4" />
                                            RESET QUEUE
                                        </Button>
                                    )}
                                </div>
                            )}
                            <div>
                                <p className="text-sm font-semibold">Current Status</p>
                                {currentTicket ? (
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                                        <StatusBadge status="serving" />
                                        <span>
                                            {currentTicket.ticket_code} - {currentTicket.user_type_label},{' '}
                                            {currentTicket.queue_type_label}
                                        </span>
                                        {currentTicket.latest_doctor_assignment && (
                                            <span className="text-muted-foreground">
                                                Doctor: {currentTicket.latest_doctor_assignment.user.name}{' '}
                                                <DoctorTypeBadge type={currentTicket.latest_doctor_assignment.doctor_type} />
                                            </span>
                                        )}
                                    </div>
                                ) : (
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        No ticket currently being served
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 self-start">
                        <StatsCard label="Waiting" value={stats.waiting} className="text-blue-700 dark:text-blue-400" />
                        <StatsCard label="Completed" value={stats.completed} className="text-green-700 dark:text-green-400" />
                        <StatsCard label="Serving" value={stats.serving} className="text-blue-700 dark:text-blue-400" />
                        <StatsCard label="Total Today" value={stats.totalToday} className="text-green-700 dark:text-green-400" />
                    </div>
                </div>

                {/* Today's Tickets Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Today&apos;s Tickets</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Ticket #</TableHead>
                                    <TableHead>User Type</TableHead>
                                    <TableHead>Queue Type</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Doctor</TableHead>
                                    <TableHead className="w-24">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {tickets.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                                            No tickets for today.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {tickets.map((ticket) => (
                                    <TableRow key={ticket.id}>
                                        <TableCell className="font-medium">{ticket.ticket_code}</TableCell>
                                        <TableCell>{ticket.user_type_label}</TableCell>
                                        <TableCell>{ticket.queue_type_label}</TableCell>
                                        <TableCell>{formatTime(ticket.created_at)}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={ticket.status} />
                                        </TableCell>
                                        <TableCell>
                                            {ticket.latest_doctor_assignment ? (
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm">
                                                        {ticket.latest_doctor_assignment.user.name}
                                                    </span>
                                                    <DoctorTypeBadge
                                                        type={ticket.latest_doctor_assignment.doctor_type}
                                                    />
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1">
                                                {ticket.status === 'waiting' && canServeAndComplete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleServe(ticket.id)}
                                                        title="Serve this ticket"
                                                    >
                                                        <Play />
                                                    </Button>
                                                )}
                                                {ticket.status === 'serving' && isDoctor && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setAssignTicket(ticket)}
                                                        title="Assign yourself"
                                                    >
                                                        <UserPlus />
                                                    </Button>
                                                )}
                                                {ticket.status === 'serving' && canServeAndComplete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleComplete(ticket.id)}
                                                        title="Complete ticket"
                                                        className="text-green-600 hover:text-green-700"
                                                    >
                                                        <CheckCircle />
                                                    </Button>
                                                )}
                                                {ticket.status === 'completed' && canServeAndComplete && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => handleServe(ticket.id)}
                                                        title="Requeue ticket"
                                                        className="text-orange-500 hover:text-orange-600"
                                                    >
                                                        <RotateCcw />
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {assignTicket && (
                <AssignDoctorDialog
                    ticket={assignTicket}
                    open
                    onOpenChange={(open) => !open && setAssignTicket(null)}
                    userRole={userRole}
                />
            )}
        </AppLayout>
    );
}
