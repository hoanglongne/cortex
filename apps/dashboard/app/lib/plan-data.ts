import type { LiveNumbers, Person, Weekly } from './types';
import type { PlanNumbers } from './plan';

/**
 * The numbers the roadmap's exit conditions are checked against: PostHog when it is
 * connected, otherwise what you typed in tab Tuần and tab Người.
 */
export function planNumbers(live: LiveNumbers | null, weekly: Weekly[], people: Person[]): PlanNumbers {
    const manualActive = weekly.find(w => w.active_3plus !== null)?.active_3plus ?? 0;
    const manualD1 = weekly.some(w => w.d1_rate !== null);
    const manualD7 = weekly.some(w => w.d7_rate !== null);
    const b2c = people.filter(p => p.segment === 'b2c');
    return {
        active3plus: live?.connected ? live.active3plus : manualActive,
        d1Known: live?.connected ? live.d1.cohort > 0 : manualD1,
        d7Known: live?.connected ? live.d7.cohort > 0 : manualD7,
        interview2: b2c.filter(p => !!p.interview2_at).length,
    };
}
