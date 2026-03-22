export type QueueTicket = {
    id: number;
    user_type: 'student' | 'employee';
    queue_type: 'consultation' | 'follow_up' | 'physical_exam' | 'vaccine';
    ticket_code: string;
    user_type_label: string;
    queue_type_label: string;
    status: 'waiting' | 'serving' | 'completed' | 'cancelled';
    created_at: string;
};

export type DoctorAssignment = {
    id: number;
    user_id: number;
    doctor_type: 'intern' | 'resident';
    assigned_at: string;
    user: { id: number; name: string };
};

export type QueueTicketWithDoctor = QueueTicket & {
    latest_doctor_assignment: DoctorAssignment | null;
    doctor_assignments: DoctorAssignment[];
};

export type QueueStats = {
    waiting: number;
    serving: number;
    completed: number;
    totalToday: number;
};
