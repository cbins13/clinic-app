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
