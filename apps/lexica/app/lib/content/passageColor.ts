import { TOPIC_BLOCK } from '../brand';

/** Block colour of a passage's topic; a topic not listed here takes the Đời sống colour. */
const PASSAGE_COLOR: Record<string, string> = {
    'Tiền bạc': TOPIC_BLOCK.money,
    'Giáo dục': TOPIC_BLOCK.study,
    'Xã hội': TOPIC_BLOCK.people,
    'Công việc': TOPIC_BLOCK.work,
    'Du lịch': TOPIC_BLOCK.social,
    'Môi trường': TOPIC_BLOCK.people,
    'Công nghệ': TOPIC_BLOCK.study,
    'Sức khoẻ': TOPIC_BLOCK.love,
};

export const passageColor = (topic: string) => PASSAGE_COLOR[topic] ?? TOPIC_BLOCK.life;
