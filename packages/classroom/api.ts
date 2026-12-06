import type { SupabaseClient } from '@supabase/supabase-js';
import { classMessage } from './rules';
import type { AdminOverview, AppId, Assignment, Board, ClassInfo, InviteKind, LeaderRow, NewStudent, OpenInvite, OrgOverview, Whoami } from './types';
import type { ClassParents, ParentView, ReportContent, WeekMetrics } from './parents';
import type { AttendanceByClass, Mark, Session, Slot } from './attendance';
import type { ClassTest, MyTest, TestResults, TestTake } from './tests';
import type { Trial, TrialGuestStatus, TrialInfo } from './trials';
import type { ArenaHistoryRow, ArenaHost, ArenaMode, ArenaPlayerView, ArenaQuestionInput, ArenaResult, ArenaRoomOpen, ArenaState } from './arena';

export class ClassError extends Error {}

/** Every classroom call (sql/classroom_core.sql), on a signed-in Supabase client (null: not configured). */
export function classroomApi(getClient: () => SupabaseClient | null) {
    async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
        const client = getClient();
        if (!client) throw new ClassError(classMessage('not signed in'));
        const { data, error } = await client.rpc(name, args);
        if (error) throw new ClassError(classMessage(error.message));
        return data as T;
    }
    return {
        whoami: () => rpc<Whoami>('classroom_whoami'),
        /** Classes this person teaches or is in; with `app`, only those using it (a learning app asks for its own). */
        myClasses: (app?: AppId) => rpc<ClassInfo[]>('classroom_my_classes', { p_app: app ?? null }),

        // Students
        joinClass: (code: string, displayName: string) => rpc<{ class_id: string; name: string; apps: AppId[] }>('classroom_class_join', { p_code: code, p_display_name: displayName }),
        /** The child enters the code the center gave: their place (attendance, reports) becomes their account's. */
        claimStudent: (code: string) => rpc<{ classes: { class_id: string; name: string; apps: AppId[] }[] }>('classroom_student_claim', { p_code: code }),
        leaveClass: (classId: string) => rpc<{ left: boolean }>('classroom_class_leave', { p_class: classId }),
        leaderboard: (classId: string) => rpc<LeaderRow[]>('classroom_class_leaderboard', { p_class: classId }),
        /** A learning app's own numbers, sent to every class that uses it; the module cleans them per class. */
        report: (app: AppId, metrics: unknown, streak: number) => rpc<{ classes: number }>('classroom_report', { p_app: app, p_metrics: metrics, p_streak: streak }),

        // Teachers
        createClass: (name: string, apps: AppId[], settings: Record<AppId, unknown>, orgId: string | null) =>
            rpc<{ id: string; code: string }>('classroom_class_create', { p_name: name, p_apps: apps, p_settings: settings, p_org: orgId }),
        updateClass: (classId: string, patch: { name?: string; apps?: AppId[]; settings?: Record<AppId, unknown>; leaderboard?: boolean; leaderboardApp?: AppId; archived?: boolean }) =>
            rpc<{ ok: boolean }>('classroom_class_update', {
                p_class: classId,
                p_name: patch.name ?? null,
                p_apps: patch.apps ?? null,
                p_settings: patch.settings ?? null,
                p_leaderboard: patch.leaderboard ?? null,
                p_leaderboard_app: patch.leaderboardApp ?? null,
                p_archived: patch.archived ?? null,
            }),
        newCode: (classId: string) => rpc<{ code: string }>('classroom_class_new_code', { p_class: classId }),
        /** Students without an account: by name (1 to 100 at a time). */
        addStudents: (classId: string, names: string[]) => rpc<{ added: NewStudent[] }>('classroom_student_add', { p_class: classId, p_names: names }),
        updateStudent: (id: string, patch: { name?: string; phone?: string | null }) =>
            rpc<{ ok: boolean }>('classroom_student_update', { p_student: id, p_name: patch.name ?? null, p_phone: patch.phone ?? null, p_clear_phone: patch.phone === null }),
        newStudentCode: (id: string) => rpc<{ claim_code: string }>('classroom_student_new_code', { p_student: id }),
        /** Deletes the student with their attendance, parent links and reports. */
        deleteStudent: (id: string) => rpc<{ ok: boolean }>('classroom_student_delete', { p_student: id }),
        /** The forecasts shown to the teacher, for tuning the thresholds (migration 0007). */
        logForecasts: (classId: string, items: { user_id: string; kind: string; urgency: string; detail: unknown }[]) => rpc<{ logged: number }>('classroom_forecast_log', { p_class: classId, p_items: items }),
        /** What the teacher did with a forecast: marked it done, or said it was wrong. */
        resolveForecast: (classId: string, userId: string, kind: string, resolution: 'done' | 'wrong') =>
            rpc<{ ok: boolean }>('classroom_forecast_resolve', { p_class: classId, p_user: userId, p_kind: kind, p_resolution: resolution }),
        board: (classId: string) => rpc<Board>('classroom_class_board', { p_class: classId }),
        assign: (classId: string, a: { app: AppId; kind: string; title: string; payload: unknown; due: string | null }) =>
            rpc<{ id: string; payload: unknown }>('classroom_assign', { p_class: classId, p_app: a.app, p_kind: a.kind, p_title: a.title, p_payload: a.payload, p_due: a.due }),
        /** Work for one student of the class only (W4 "Giao ôn lại"). */
        assignTo: (classId: string, userId: string, a: { app: AppId; kind: string; title: string; payload: unknown; due: string | null }) =>
            rpc<{ id: string; payload: unknown }>('classroom_assign_to', { p_class: classId, p_user: userId, p_app: a.app, p_kind: a.kind, p_title: a.title, p_payload: a.payload, p_due: a.due }),
        updateAssignment: (id: string, patch: { title?: string; due?: string | null; payload?: Partial<Assignment['payload'] & object> }) =>
            rpc<{ ok: boolean }>('classroom_assignment_update', {
                p_assignment: id,
                p_title: patch.title ?? null,
                p_due: patch.due ?? null,
                p_clear_due: patch.due === null,
                p_payload: patch.payload ?? null,
            }),
        unassign: (id: string) => rpc<{ ok: boolean }>('classroom_unassign', { p_assignment: id }),
        setNote: (classId: string, userId: string, note: string) => rpc<{ ok: boolean }>('classroom_member_update', { p_class: classId, p_user: userId, p_note: note }),
        removeStudent: (classId: string, userId: string) => rpc<{ ok: boolean }>('classroom_member_update', { p_class: classId, p_user: userId, p_remove: true }),

        // Parents (sql/classroom_parents.sql)
        parents: (classId: string, week: string) => rpc<ClassParents>('classroom_parents', { p_class: classId, p_week: week }),
        setParentPin: (classId: string, on: boolean) => rpc<{ ok: boolean }>('classroom_parent_pin_set', { p_class: classId, p_on: on }),
        /** A new parent link (the old one stops working); `pin` only when the class uses PINs, shown this once. */
        newParentLink: (classId: string, userId: string) => rpc<{ code: string; pin?: string }>('classroom_parent_link_new', { p_class: classId, p_user: userId }),
        revokeParentLink: (classId: string, userId: string) => rpc<{ ok: boolean }>('classroom_parent_link_revoke', { p_class: classId, p_user: userId }),
        weekMetrics: (classId: string, week: string) => rpc<WeekMetrics>('classroom_week_metrics', { p_class: classId, p_week: week }),
        approveReport: (classId: string, userId: string, week: string, content: ReportContent) =>
            rpc<{ ok: boolean; content: ReportContent }>('classroom_report_approve', { p_class: classId, p_user: userId, p_week: week, p_content: content }),
        /** No account needed: the parent page. */
        parentView: (code: string, pin?: string) => rpc<ParentView>('parent_view', { p_code: code, p_pin: pin ?? null }),

        // Sessions and attendance (sql/classroom_attendance.sql)
        setSchedule: (classId: string, schedule: Slot[]) => rpc<{ schedule: Slot[] }>('classroom_schedule_set', { p_class: classId, p_schedule: schedule }),
        /** The timetable and sessions between two days, for each class this person teaches. */
        attendance: (classIds: string[], from: string, to: string) => rpc<AttendanceByClass>('classroom_attendance', { p_classes: classIds, p_from: from, p_to: to }),
        /** Take the roll for a day; a null mark clears it. `topic` when given ('' clears it). */
        markAttendance: (classId: string, date: string, marks: Record<string, Mark | null>, topic?: string) =>
            rpc<Session>('classroom_attendance_mark', { p_class: classId, p_date: date, p_marks: marks, p_topic: topic ?? null }),
        /** A day's topic, or cancel it (its marks are dropped). */
        setSession: (classId: string, date: string, patch: { topic?: string; cancelled?: boolean }) =>
            rpc<Session>('classroom_session_set', { p_class: classId, p_date: date, p_topic: patch.topic ?? null, p_cancelled: patch.cancelled ?? null }),

        // Arena (sql/classroom_arena.sql): the teacher's screen drives, students answer
        arenaOpen: (classId: string, seconds: number, questions: ArenaQuestionInput[], opts: { hideNames?: boolean; mode?: ArenaMode; teams?: number; guests?: boolean } = {}) =>
            rpc<{ id: string; code: string }>('arena_open', {
                p_class: classId,
                p_seconds: seconds,
                p_questions: questions,
                p_hide_names: opts.hideNames ?? true,
                p_mode: opts.mode ?? 'classic',
                p_teams: opts.mode === 'team' ? (opts.teams ?? 2) : 0,
                p_guests: opts.guests ?? false,
            }),
        /** Team mode, in the lobby: who plays in which team (1..N). */
        arenaTeamsSet: (roomId: string, teams: Record<string, number>) => rpc<{ ok: boolean }>('arena_teams_set', { p_room: roomId, p_teams: teams }),
        arenaNext: (roomId: string) => rpc<{ state: ArenaState; q_index?: number }>('arena_next', { p_room: roomId }),
        arenaLock: (roomId: string) => rpc<{ state: ArenaState }>('arena_lock', { p_room: roomId }),
        arenaFinish: (roomId: string) => rpc<{ state: ArenaState }>('arena_finish', { p_room: roomId }),
        arenaHost: (roomId: string) => rpc<ArenaHost>('arena_host_state', { p_room: roomId }),
        arenaOpenRooms: () => rpc<ArenaRoomOpen[]>('arena_open_rooms'),
        arenaJoin: (code: string) => rpc<{ id: string }>('arena_join', { p_code: code }),
        /** Someone without an account (a guest session): a room the teacher opened for guests, by code and a name. */
        arenaJoinGuest: (code: string, name: string) => rpc<{ id: string }>('arena_join_guest', { p_code: code, p_name: name }),
        /** The teacher takes a player out of the lobby. */
        arenaKick: (roomId: string, userId: string) => rpc<{ ok: boolean }>('arena_kick', { p_room: roomId, p_user: userId }),
        arenaState: (roomId: string) => rpc<ArenaPlayerView>('arena_state', { p_room: roomId }),
        arenaAnswer: (roomId: string, idx: number, choice: number) => rpc<{ received: boolean }>('arena_answer', { p_room: roomId, p_idx: idx, p_choice: choice }),
        /** This student's answers in rooms finished in the last 14 days. */
        arenaMyResults: () => rpc<ArenaResult[]>('arena_my_results'),
        arenaHistory: (classId: string) => rpc<ArenaHistoryRow[]>('arena_history', { p_class: classId }),

        // Class tests (sql/classroom_tests.sql)
        testCreate: (classId: string, title: string, due: string | null, questions: ArenaQuestionInput[]) =>
            rpc<{ id: string }>('test_create', { p_class: classId, p_title: title, p_due: due, p_questions: questions }),
        testClose: (testId: string, closed: boolean) => rpc<{ ok: boolean }>('test_close', { p_test: testId, p_closed: closed }),
        testDelete: (testId: string) => rpc<{ ok: boolean }>('test_delete', { p_test: testId }),
        testsList: (classId: string) => rpc<ClassTest[]>('tests_list', { p_class: classId }),
        testResults: (testId: string) => rpc<TestResults>('test_results', { p_test: testId }),
        myTests: () => rpc<MyTest[]>('my_tests'),
        testTake: (testId: string) => rpc<TestTake>('test_take', { p_test: testId }),
        testAnswer: (testId: string, idx: number, choice: number) => rpc<{ ok: boolean }>('test_answer', { p_test: testId, p_idx: idx, p_choice: choice }),
        testSubmit: (testId: string) => rpc<TestTake>('test_submit', { p_test: testId }),

        // Centers and invitations
        orgOverview: (orgId: string) => rpc<OrgOverview>('classroom_org_overview', { p_org: orgId }),
        updateOrg: (orgId: string, patch: { name?: string; seats?: number }) => rpc<{ ok: boolean }>('classroom_org_update', { p_org: orgId, p_name: patch.name ?? null, p_seats: patch.seats ?? null }),
        removeMember: (orgId: string, userId: string) => rpc<{ ok: boolean }>('classroom_org_remove_member', { p_org: orgId, p_user: userId }),
        createOrg: (name: string) => rpc<{ id: string }>('classroom_org_create', { p_name: name }),
        /** A new teacher or center makes its own workspace, no invitation (free plan). Idempotent. */
        selfSignup: (name: string) => rpc<{ org_id: string | null; created: boolean }>('classroom_self_signup', { p_name: name }),
        adminOverview: () => rpc<AdminOverview>('classroom_admin_overview'),
        revokeIndie: (userId: string) => rpc<{ ok: boolean }>('classroom_indie_revoke', { p_user: userId }),
        createInvite: (kind: InviteKind, orgId: string | null, note?: string) => rpc<{ token: string }>('classroom_invite_create', { p_kind: kind, p_org: orgId, p_note: note ?? null }),
        inviteInfo: (token: string) => rpc<{ valid: boolean; kind?: InviteKind; org?: string | null }>('classroom_invite_info', { p_token: token }),
        acceptInvite: (token: string) => rpc<{ kind: InviteKind; org_id: string | null }>('classroom_invite_accept', { p_token: token }),
        openInvites: (orgId: string | null) => rpc<OpenInvite[]>('classroom_invites_open', { p_org: orgId }),
        revokeInvite: (token: string) => rpc<{ ok: boolean }>('classroom_invite_revoke', { p_token: token }),

        // Trial sessions (sql/classroom_trials.sql)
        trialCreate: (orgId: string, title: string, classId?: string | null, days?: number) => rpc<{ id: string; code: string }>('classroom_trial_create', { p_org: orgId, p_title: title, p_class: classId ?? null, p_days: days ?? 7 }),
        trialClose: (trialId: string) => rpc<{ ok: boolean }>('classroom_trial_close', { p_trial: trialId }),
        trialsList: (orgId: string) => rpc<Trial[]>('classroom_trials_list', { p_org: orgId }),
        trialGuestUpdate: (guestId: string, patch: { status?: TrialGuestStatus; remove?: boolean }) => rpc<{ ok: boolean }>('classroom_trial_guest_update', { p_guest: guestId, p_status: patch.status ?? null, p_delete: patch.remove ?? false }),
        /** A guest's side: what the code is for, then leaving a name (and a phone only with consent), then tying the finished test. */
        trialInfo: (code: string) => rpc<TrialInfo>('classroom_trial_info', { p_code: code }),
        trialRegister: (code: string, name: string, phone: string | null, consent: boolean) => rpc<{ guest: string; title: string }>('classroom_trial_register', { p_code: code, p_name: name, p_phone: phone, p_consent: consent }),
        trialAttach: (code: string, scoreCode: string) => rpc<{ ok: boolean }>('classroom_trial_attach', { p_code: code, p_score: scoreCode }),
    };
}

export type ClassroomApi = ReturnType<typeof classroomApi>;
