import type { ReactNode } from 'react';

export default function QueueLayout({ children }: { children: ReactNode }) {
    return (
        <div
            className="relative flex min-h-svh items-center justify-center p-6 md:p-10"
            style={{
                backgroundImage: 'url(/images/bg.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
            }}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628]/90 via-[#0f2140]/85 to-[#122a50]/80" />

            <div className="relative z-10 w-full max-w-3xl">
                <h1 className="mb-6 text-center text-2xl font-bold tracking-tight text-white md:text-3xl">
                    SLU Medical Clinic Queue
                </h1>
                {children}
            </div>
        </div>
    );
}
