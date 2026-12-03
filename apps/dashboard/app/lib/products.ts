/**
 * Products the dashboard tracks. Add Oratio, Teach… here when they get a
 * marketing plan; every table already carries a `product` column.
 * Targets and stop rules come from .agents/marketing-ideas-2026-11.md.
 */
export interface Product {
    id: string;
    name: string;
    url: string;
    goal: string;
    /** Users with ≥3 sessions: the 6-week target range. */
    activeTarget: [number, number];
    interviewTarget: [number, number];
    teacherTarget: number;
    /** Monthly marketing budget, VND (excludes infrastructure). */
    budgetVnd: number;
    hoursPerWeek: [number, number];
    stop: {
        /** After this many first interviews… */
        interviews: number;
        /** …this many saying "không thấy cần" / "câu chêm kỳ" means stop marketing. */
        negatives: number;
        /** After this many posts… */
        posts: number;
        /** …fewer than this many link clicks + sign-ups in total means change platform. */
        minClicks: number;
        /** After this many teacher conversations with nobody willing to try, park B2B. */
        teacherTalks: number;
    };
}

export const PRODUCTS: Product[] = [
    {
        id: 'lexica',
        name: 'Lexica',
        url: 'https://lexica.cortexlearn.app',
        goal: '30–50 người dùng thật (mỗi người ≥3 phiên), và biết họ có quay lại không.',
        activeTarget: [30, 50],
        interviewTarget: [8, 10],
        teacherTarget: 5,
        budgetVnd: 3_000_000,
        hoursPerWeek: [8, 10],
        // minClicks is our reading of "gần như không ai bấm vào link"; adjust when there is data.
        stop: { interviews: 6, negatives: 4, posts: 15, minClicks: 5, teacherTalks: 5 },
    },
];

export const DEFAULT_PRODUCT = PRODUCTS[0].id;

export const productById = (id: string): Product => PRODUCTS.find(p => p.id === id) ?? PRODUCTS[0];
