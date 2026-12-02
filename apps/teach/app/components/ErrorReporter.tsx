'use client';

import { useEffect } from 'react';
import { installErrorReporting } from '@cortex/events/errorReport';

/** Sends errors nobody caught to the team (only when NEXT_PUBLIC_SENTRY_DSN is set). Shared with Lexica. */
export default function ErrorReporter() {
    useEffect(() => installErrorReporting(), []);
    return null;
}
