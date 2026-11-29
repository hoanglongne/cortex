import { VocabCardData } from '../types/vocab';

/**
 * LEXICA Vocabulary Database
 * IELTS-level vocabulary cards with ELO ratings (800-1500)
 * Câu tiếng Việt với từ tiếng Anh được nhúng vào tự nhiên
 * 
 * Difficulty Levels:
 * - Beginner: ELO 800-950 (10 cards)
 * - Intermediate: ELO 900-1200 (25 cards with overlap)
 * - Advanced: ELO 1100-1400 (30 cards with overlap)
 * - Expert: ELO 1300+ (30 cards)
 */
export const VOCAB_DATABASE: Omit<VocabCardData, 'state'>[] = [
  // ELO 800-900: Easier words (BEGINNER)
  {
    "id": "v001",
    "word": "ABUNDANT",
    "ipa": "əˈbʌndənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Năm nay mùa xoài rất ABUNDANT, cả xóm ai cũng được hàng xóm cho một giỏ xoài chín mang về.",
    "translationHint": "Dư thừa, nhiều hơn cần thiết",
    "collocations": ["abundant supply", "an abundant harvest"],
    "upgradeModule": {
      "simpleSentence": "There is a very big amount of food in the fridge.",
      "targetSlot": "very big amount",
      "academicOptions": [
        { "text": "abundant supply", "nuance": "Nhấn mạnh sự dư dả, đầy đủ vượt mức cần thiết.", "formalityScore": 9 },
        { "text": "excessive quantity", "nuance": "Nhấn mạnh số lượng quá nhiều, đôi khi mang nghĩa tiêu cực.", "formalityScore": 8 },
        { "text": "surplus", "nuance": "Dùng trong ngữ cảnh kinh tế hoặc khi nói về phần dư thừa.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "rời đi/từ đâu đó", "relatedWords": [{ "word": "abnormal", "meaning": "bất thường" }, { "word": "absent", "meaning": "vắng mặt" }, { "word": "abstract", "meaning": "trừu tượng" }] },
      "root": { "text": "und-", "meaning": "sóng (trào dâng như sóng)", "relatedWords": [{ "word": "undulate", "meaning": "gợn sóng" }, { "word": "redundant", "meaning": "dư thừa" }, { "word": "inundate", "meaning": "tràn ngập" }] },
      "suffix": { "text": "-ant", "meaning": "hậu tố tạo tính từ", "relatedWords": [{ "word": "brilliant", "meaning": "rực rỡ" }, { "word": "distant", "meaning": "xa xôi" }, { "word": "elegant", "meaning": "thanh lịch" }] }
    }
  },
  {
    "id": "v002",
    "word": "COGNITIVE",
    "ipa": "ˈkɒɡnətɪv",
    "elo": 870,
    "level": "beginner",
    "scenario": "Bài nghiên cứu tâm lý học này bàn về các chức năng COGNITIVE như trí nhớ, sự chú ý và khả năng suy luận.",
    "translationHint": "Liên quan đến nhận thức, tri giác",
    "collocations": ["cognitive skills", "cognitive development"],
    "upgradeModule": {
      "simpleSentence": "The patient's thinking ability is being tested.",
      "targetSlot": "thinking ability",
      "academicOptions": [
        { "text": "cognitive function", "nuance": "Thuật ngữ chuyên môn để chỉ các hoạt động tư duy, nhận thức của não bộ.", "formalityScore": 9 },
        { "text": "mental capacity", "nuance": "Chỉ khả năng tinh thần nói chung, thường dùng trong pháp lý hoặc y khoa.", "formalityScore": 8 },
        { "text": "intellectual power", "nuance": "Nhấn mạnh vào sức mạnh trí tuệ, ít mang tính y học hơn.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau", "relatedWords": [{ "word": "cooperate", "meaning": "hợp tác" }, { "word": "coexist", "meaning": "cùng tồn tại" }, { "word": "cohesion", "meaning": "sự gắn kết" }] },
      "root": { "text": "gnosc-", "meaning": "biết/hiểu", "relatedWords": [{ "word": "recognize", "meaning": "công nhận" }, { "word": "ignore", "meaning": "phớt lờ" }, { "word": "agnostic", "meaning": "thuyết bất khả tri" }] },
      "suffix": { "text": "-itive", "meaning": "hậu tố liên quan đến...", "relatedWords": [{ "word": "positive", "meaning": "tích cực" }, { "word": "sensitive", "meaning": "nhạy cảm" }, { "word": "primitive", "meaning": "nguyên thủy" }] }
    }
  },
  {
    "id": "v003",
    "word": "DILEMMA",
    "ipa": "dɪˈlemə",
    "elo": 820,
    "level": "beginner",
    "scenario": "Trước một DILEMMA giữa việc chọn nghề theo sở thích hay theo mức lương cao, Minh đã hỏi ý kiến cả gia đình.",
    "translationHint": "Tình huống khó xử, lưỡng nan",
    "collocations": ["face a dilemma", "a moral dilemma"],
    "upgradeModule": {
      "simpleSentence": "Minh had a hard choice between two jobs.",
      "targetSlot": "had a hard choice",
      "academicOptions": [
        { "text": "faced a dilemma", "nuance": "Phải chọn giữa hai phương án, phương án nào cũng có cái giá.", "formalityScore": 7 },
        { "text": "was in a quandary", "nuance": "Bối rối, chưa biết nên chọn bên nào.", "formalityScore": 8 },
        { "text": "faced a predicament", "nuance": "Rơi vào tình thế khó xử, khó thoát ra.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "di-", "meaning": "hai/gấp đôi", "relatedWords": [{ "word": "diverge", "meaning": "phân tách" }, { "word": "dimorphism", "meaning": "lưỡng hình" }, { "word": "dioxide", "meaning": "đioxit" }] },
      "root": { "text": "lemma", "meaning": "giả thuyết/đề mục", "relatedWords": [{ "word": "lemma", "meaning": "bổ đề" }, { "word": "dilemmatic", "meaning": "tiến thoái lưỡng nan" }] }
    }
  },
  {
    "id": "v004",
    "word": "FEASIBLE",
    "ipa": "ˈfiːzəbl",
    "elo": 880,
    "level": "beginner",
    "scenario": "Cả nhóm xem lại kế hoạch làm dự án trong hai tuần, nhưng thấy mục tiêu này không FEASIBLE nếu chỉ có ba người.",
    "translationHint": "Khả thi, có thể thực hiện được",
    "collocations": ["feasible plan", "technically feasible"],
    "upgradeModule": {
      "simpleSentence": "This plan is possible to do.",
      "targetSlot": "possible to do",
      "academicOptions": [
        { "text": "highly feasible", "nuance": "Nhấn mạnh tính khả thi cao, đã được xem xét kỹ.", "formalityScore": 8 },
        { "text": "commercially viable", "nuance": "Dùng trong kinh doanh, ý nói có khả năng sinh lời.", "formalityScore": 9 },
        { "text": "practicable", "nuance": "Có thể đưa vào thực tế sử dụng được.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fac/feas-", "meaning": "làm (to do/make)", "relatedWords": [{ "word": "factory", "meaning": "nhà máy" }, { "word": "facilitate", "meaning": "tạo điều kiện" }, { "word": "defeat", "meaning": "đánh bại" }] },
      "suffix": { "text": "-ible", "meaning": "có thể (can be)", "relatedWords": [{ "word": "visible", "meaning": "có thể thấy" }, { "word": "credible", "meaning": "đáng tin" }, { "word": "flexible", "meaning": "linh hoạt" }] }
    }
  },
  {
    "id": "v005",
    "word": "INEVITABLE",
    "ipa": "ɪnˈevɪtəbl",
    "elo": 890,
    "level": "beginner",
    "scenario": "Lịch thi cuối kỳ dày đặc, nên việc thức khuya ôn bài gần như INEVITABLE với cả lớp.",
    "translationHint": "Không thể tránh khỏi",
    "collocations": ["an inevitable result", "seem inevitable"],
    "upgradeModule": {
      "simpleSentence": "Changes will surely happen in the future.",
      "targetSlot": "surely happen",
      "academicOptions": [
        { "text": "inevitable", "nuance": "Một sự kiện chắc chắn sẽ xảy ra dù có cố ngăn cản.", "formalityScore": 9 },
        { "text": "unavoidable", "nuance": "Không thể tránh né được.", "formalityScore": 7 },
        { "text": "inescapable", "nuance": "Không thể trốn thoát khỏi thực tế đó.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không (not)", "relatedWords": [{ "word": "incorrect", "meaning": "sai" }, { "word": "insane", "meaning": "điên rồ" }] },
      "root": { "text": "evit-", "meaning": "tránh (avoid)", "relatedWords": [{ "word": "evitable", "meaning": "có thể tránh" }, { "word": "eviternal", "meaning": "vĩnh cửu" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [{ "word": "available", "meaning": "có sẵn" }, { "word": "capable", "meaning": "có khả năng" }] }
    }
  },
  {
    "id": "v006",
    "word": "PRAGMATIC",
    "ipa": "præɡˈmætɪk",
    "elo": 920,
    "level": "beginner",
    "scenario": "Thay vì mua xe mới, chị Lan chọn cách PRAGMATIC hơn là sửa lại chiếc xe cũ để đi làm mỗi ngày.",
    "translationHint": "Thực dụng, thực tế",
    "collocations": ["pragmatic approach", "a pragmatic decision"],
    "upgradeModule": {
      "simpleSentence": "We need a realistic way to solve this.",
      "targetSlot": "realistic way",
      "academicOptions": [
        { "text": "pragmatic approach", "nuance": "Cách tiếp cận dựa trên thực tế thay vì lý thuyết.", "formalityScore": 9 },
        { "text": "down-to-earth solution", "nuance": "Giải pháp thực tế, gần gũi.", "formalityScore": 6 },
        { "text": "functional strategy", "nuance": "Chiến lược thiên về tính năng và hiệu quả.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pragma-", "meaning": "hành động/việc làm", "relatedWords": [{ "word": "practice", "meaning": "thực hành" }, { "word": "practitioner", "meaning": "người hành nghề" }] },
      "suffix": { "text": "-tic", "meaning": "thuộc về...", "relatedWords": [{ "word": "dramatic", "meaning": "kịch tính" }, { "word": "automatic", "meaning": "tự động" }] }
    }
  },
  {
    "id": "v007",
    "word": "AMBIGUOUS",
    "ipa": "æmˈbɪɡjuəs",
    "elo": 950,
    "level": "beginner",
    "scenario": "Tin nhắn của thầy viết khá AMBIGUOUS, em không biết hạn nộp bài là thứ Sáu hay thứ Bảy.",
    "translationHint": "Mơ hồ, không rõ ràng",
    "collocations": ["ambiguous wording", "an ambiguous answer"],
    "upgradeModule": {
      "simpleSentence": "The wording in the contract is not clear.",
      "targetSlot": "not clear",
      "academicOptions": [
        { "text": "highly ambiguous", "nuance": "Rất mơ hồ, có thể hiểu theo nhiều nghĩa gây hiểu lầm.", "formalityScore": 9 },
        { "text": "vague", "nuance": "Mờ mịt, thiếu chi tiết cụ thể.", "formalityScore": 7 },
        { "text": "obscure", "nuance": "Tối nghĩa, khó hiểu, ít người biết.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ambi-", "meaning": "cả hai/xung quanh", "relatedWords": [{ "word": "ambidextrous", "meaning": "thuận cả hai tay" }, { "word": "ambivalent", "meaning": "mâu thuẫn" }] },
      "root": { "text": "ag-", "meaning": "làm/đi (to drive/do)", "relatedWords": [{ "word": "agent", "meaning": "đại lý" }, { "word": "agile", "meaning": "nhanh nhẹn" }] },
      "suffix": { "text": "-ous", "meaning": "đầy rẫy/tính chất", "relatedWords": [{ "word": "famous", "meaning": "nổi tiếng" }, { "word": "dangerous", "meaning": "nguy hiểm" }] }
    }
  },
  {
    "id": "v008",
    "word": "RESILIENT",
    "ipa": "rɪˈzɪliənt",
    "elo": 940,
    "level": "beginner",
    "scenario": "Dù gặp nhiều thất bại trong năm đầu, bạn tôi vẫn RESILIENT và sớm quay lại với công việc.",
    "translationHint": "Kiên cường, phục hồi nhanh",
    "collocations": ["resilient economy", "stay resilient"],
    "upgradeModule": {
      "simpleSentence": "The economy is strong enough to recover from the crisis.",
      "targetSlot": "strong enough to recover",
      "academicOptions": [
        { "text": "remarkably resilient", "nuance": "Khả năng phục hồi cực kỳ ấn tượng sau nghịch cảnh.", "formalityScore": 9 },
        { "text": "robust", "nuance": "Mạnh mẽ, vững chãi, khó bị phá vỡ.", "formalityScore": 8 },
        { "text": "durable", "nuance": "Bền bỉ theo thời gian.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lại một lần nữa/lùi lại", "relatedWords": [{ "word": "repeat", "meaning": "nhắc lại" }, { "word": "return", "meaning": "quay lại" }] },
      "root": { "text": "sal/sil-", "meaning": "nhảy (to jump)", "relatedWords": [{ "word": "assault", "meaning": "tấn công" }, { "word": "salient", "meaning": "nổi bật" }] },
      "suffix": { "text": "-ient", "meaning": "hậu tố tính từ (đang làm gì đó)", "relatedWords": [{ "word": "patient", "meaning": "kiên nhẫn" }, { "word": "efficient", "meaning": "hiệu quả" }] }
    }
  },
  {
    "id": "v009",
    "word": "TEDIOUS",
    "ipa": "ˈtiːdiəs",
    "elo": 910,
    "level": "beginner",
    "scenario": "Đối chiếu hàng trăm dòng số liệu trong bảng tính là một công việc TEDIOUS, nhưng cần làm cẩn thận.",
    "translationHint": "Buồn tẻ, nhàm chán",
    "collocations": ["tedious work", "a tedious task"],
    "upgradeModule": {
      "simpleSentence": "Filling in forms is a very boring task.",
      "targetSlot": "boring task",
      "academicOptions": [
        { "text": "tedious process", "nuance": "Quy trình dài dòng, lặp đi lặp lại gây mệt mỏi.", "formalityScore": 8 },
        { "text": "monotonous labor", "nuance": "Công việc đơn điệu, không có sự thay đổi.", "formalityScore": 9 },
        { "text": "repetitive work", "nuance": "Công việc mang tính lặp lại.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "taed-", "meaning": "mệt mỏi/chán ghét", "relatedWords": [{ "word": "taedium", "meaning": "sự chán nản" }] },
      "suffix": { "text": "-ous", "meaning": "có tính chất...", "relatedWords": [{ "word": "poisonous", "meaning": "có độc" }, { "word": "nervous", "meaning": "lo lắng" }] }
    }
  },
  {
    "id": "v010",
    "word": "SUBTLE",
    "ipa": "ˈsʌtl",
    "elo": 930,
    "level": "beginner",
    "scenario": "Sự thay đổi màu sắc trong bức tranh rất SUBTLE, phải nhìn kỹ mới thấy được sự khác biệt.",
    "translationHint": "Tinh tế, khó nhận ra",
    "collocations": ["a subtle difference", "subtle hint"],
    "upgradeModule": {
      "simpleSentence": "There is a small difference between the two colors.",
      "targetSlot": "small difference",
      "academicOptions": [
        { "text": "subtle distinction", "nuance": "Sự khác biệt cực nhỏ, cần để ý kỹ mới thấy.", "formalityScore": 9 },
        { "text": "nuance", "nuance": "Sắc thái khác biệt tinh tế.", "formalityScore": 8 },
        { "text": "marginal variation", "nuance": "Sự thay đổi không đáng kể ở lề.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "sub-", "meaning": "dưới/nhẹ", "relatedWords": [{ "word": "submarine", "meaning": "tàu ngầm" }, { "word": "subway", "meaning": "tàu điện ngầm" }] },
      "root": { "text": "tex-", "meaning": "dệt/mạng lưới (web/woven)", "relatedWords": [{ "word": "textile", "meaning": "dệt may" }, { "word": "context", "meaning": "ngữ cảnh" }] }
    }
  },
  {
    "id": "v011",
    "word": "METICULOUS",
    "ipa": "məˈtɪkjələs",
    "elo": 1050,
    "level": "intermediate",
    "scenario": "Chị kế toán kiểm tra từng hóa đơn một cách METICULOUS, không bỏ sót một đồng nào trong sổ sách.",
    "translationHint": "Tỉ mỉ, cẩn thận",
    "collocations": ["meticulous attention", "meticulous planning"],
    "upgradeModule": {
      "simpleSentence": "He is very careful with his work.",
      "targetSlot": "very careful",
      "academicOptions": [
        { "text": "meticulous attention to detail", "nuance": "Sự tỉ mỉ đến từng chi tiết nhỏ nhất.", "formalityScore": 9 },
        { "text": "thorough", "nuance": "Cẩn thận và thấu đáo.", "formalityScore": 7 },
        { "text": "scrupulous", "nuance": "Cực kỳ khắt khe và tận tâm để tránh sai sót.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "met-", "meaning": "sợ hãi (fear - nghĩa cổ: lo sợ làm sai)", "relatedWords": [{ "word": "meticulosity", "meaning": "tính tỉ mỉ" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [{ "word": "generous", "meaning": "hào phóng" }] }
    }
  },
  {
    "id": "v012",
    "word": "UBIQUITOUS",
    "ipa": "juːˈbɪkwɪtəs",
    "elo": 1080,
    "level": "intermediate",
    "scenario": "Điện thoại thông minh giờ đã UBIQUITOUS, từ quán cà phê đến trường học đâu cũng thấy người cúi nhìn màn hình.",
    "translationHint": "Phổ biến khắp nơi",
    "collocations": ["ubiquitous presence", "become ubiquitous"],
    "upgradeModule": {
      "simpleSentence": "Computers are everywhere nowadays.",
      "targetSlot": "everywhere",
      "academicOptions": [
        { "text": "ubiquitous", "nuance": "Có mặt ở khắp nơi cùng một lúc.", "formalityScore": 9 },
        { "text": "pervasive", "nuance": "Tỏa ra khắp nơi, lan tỏa sâu rộng.", "formalityScore": 8 },
        { "text": "commonplace", "nuance": "Tầm thường, đâu đâu cũng thấy.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ubique-", "meaning": "khắp mọi nơi (everywhere)", "relatedWords": [{ "word": "ubiquity", "meaning": "sự phổ biến khắp nơi" }] }
    }
  },
  {
    "id": "v013",
    "word": "EPHEMERAL",
    "ipa": "ɪˈfemərəl",
    "elo": 1100,
    "level": "intermediate",
    "scenario": "Niềm vui khi nhận được lời khen từ thầy thường EPHEMERAL, chỉ kéo dài vài ngày rồi lại lo bài tiếp theo.",
    "translationHint": "Phù du, ngắn ngủi",
    "collocations": ["ephemeral pleasure", "ephemeral trend"],
    "upgradeModule": {
      "simpleSentence": "Fame is short-lived.",
      "targetSlot": "short-lived",
      "academicOptions": [
        { "text": "ephemeral nature", "nuance": "Bản chất tạm thời, mau chóng lụi tàn.", "formalityScore": 9 },
        { "text": "transient", "nuance": "Thoáng qua, chỉ tồn tại trong thời gian ngắn.", "formalityScore": 8 },
        { "text": "fleeting moment", "nuance": "Khoảnh khắc lướt qua rất nhanh.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "epi-", "meaning": "trên/trong vòng (upon)", "relatedWords": [{ "word": "epidemic", "meaning": "dịch bệnh" }, { "word": "episode", "meaning": "tập phim" }] },
      "root": { "text": "hemer-", "meaning": "ngày (day)", "relatedWords": [{ "word": "hemerocallis", "meaning": "hoa hiên (chỉ nở một ngày)" }] }
    }
  },
  {
    "id": "v014",
    "word": "ELOQUENT",
    "ipa": "ˈeləkwənt",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Bạn Hương trình bày đề tài trước lớp rất ELOQUENT, cả giảng đường vỗ tay khi cô kết thúc bài nói.",
    "translationHint": "Hùng biện, lưu loát",
    "collocations": ["eloquent speech", "an eloquent speaker"],
    "upgradeModule": {
      "simpleSentence": "She gave a very good speech.",
      "targetSlot": "very good speech",
      "academicOptions": [
        { "text": "eloquent oration", "nuance": "Bài diễn văn hùng hồn và có sức thuyết phục cao.", "formalityScore": 9 },
        { "text": "articulate", "nuance": "Diễn đạt ý tưởng một cách rõ ràng và mạch lạc.", "formalityScore": 8 },
        { "text": "persuasive", "nuance": "Mang tính thuyết phục.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài (out)", "relatedWords": [{ "word": "exit", "meaning": "lối ra" }, { "word": "eject", "meaning": "đẩy ra" }] },
      "root": { "text": "loqu-", "meaning": "nói (speak)", "relatedWords": [{ "word": "loquacious", "meaning": "nói nhiều" }, { "word": "colloquial", "meaning": "thông tục" }] }
    }
  },
  {
    "id": "v015",
    "word": "PLAUSIBLE",
    "ipa": "ˈplɔːzəbl",
    "elo": 1010,
    "level": "intermediate",
    "scenario": "Lời giải thích của anh Tuấn về việc đến muộn nghe khá PLAUSIBLE, nên tổ trưởng không hỏi thêm gì.",
    "translationHint": "Hợp lý, đáng tin",
    "collocations": ["plausible explanation", "sound plausible"],
    "upgradeModule": {
      "simpleSentence": "Your explanation sounds like it could be true.",
      "targetSlot": "sounds like it could be true",
      "academicOptions": [
        { "text": "plausible explanation", "nuance": "Lời giải thích nghe có vẻ hợp lý và chấp nhận được.", "formalityScore": 8 },
        { "text": "credible scenario", "nuance": "Kịch bản đáng tin cậy.", "formalityScore": 9 },
        { "text": "reasonable excuse", "nuance": "Lý do bào chữa hợp lý.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "plaud/plaus-", "meaning": "vỗ tay/tán thưởng (applause)", "relatedWords": [{ "word": "applaud", "meaning": "vỗ tay" }, { "word": "plaudits", "meaning": "lời khen ngợi" }] }
    }
  },
  {
    "id": "v016",
    "word": "SCRUTINIZE",
    "ipa": "ˈskruːtənaɪz",
    "elo": 1040,
    "level": "intermediate",
    "scenario": "Trước khi ký hợp đồng thuê nhà, mẹ tôi SCRUTINIZE từng điều khoản và từng khoản phí phát sinh.",
    "translationHint": "Xem xét kỹ lưỡng",
    "collocations": ["scrutinize the details", "scrutinize every document"],
    "upgradeModule": {
      "simpleSentence": "The manager looked at the report carefully.",
      "targetSlot": "looked at the report carefully",
      "academicOptions": [
        { "text": "scrutinize the findings", "nuance": "Kiểm tra kết quả một cách cực kỳ chi tiết để tìm sai sót.", "formalityScore": 9 },
        { "text": "inspect", "nuance": "Thanh tra, kiểm tra chính thức.", "formalityScore": 8 },
        { "text": "examine", "nuance": "Khảo sát, xem xét.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "scruta-", "meaning": "rác/vụn vặt (search through trash)", "relatedWords": [{ "word": "scrutiny", "meaning": "sự soi xét" }] },
      "suffix": { "text": "-ize", "meaning": "hậu tố tạo động từ", "relatedWords": [{ "word": "realize", "meaning": "nhận ra" }, { "word": "optimize", "meaning": "tối ưu" }] }
    }
  },
  {
    "id": "v017",
    "word": "CANDID",
    "ipa": "ˈkændɪd",
    "elo": 1030,
    "level": "intermediate",
    "scenario": "Trong buổi góp ý, cô giáo nhận xét rất CANDID về bài luận của em, và em thấy điều đó thực sự hữu ích.",
    "translationHint": "Thẳng thắn, chân thành",
    "collocations": ["candid feedback", "a candid conversation"],
    "upgradeModule": {
      "simpleSentence": "I want your honest opinion.",
      "targetSlot": "honest opinion",
      "academicOptions": [
        { "text": "candid feedback", "nuance": "Phản hồi thẳng thắn, không giấu giếm, đôi khi hơi phũ.", "formalityScore": 8 },
        { "text": "frank discussion", "nuance": "Thảo luận cởi mở, bộc trực.", "formalityScore": 7 },
        { "text": "forthright", "nuance": "Thẳng thắn, quyết đoán.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cand-", "meaning": "trắng/sáng (white/bright)", "relatedWords": [{ "word": "candle", "meaning": "cây nến" }, { "word": "candidate", "meaning": "ứng viên (thời La Mã ứng viên mặc áo trắng)" }] }
    }
  },
  {
    "id": "v018",
    "word": "CONTEMPLATE",
    "ipa": "ˈkɒntəmpleɪt",
    "elo": 1060,
    "level": "intermediate",
    "scenario": "Sau khi tốt nghiệp, Hoàng thường ngồi bên cửa sổ và CONTEMPLATE con đường mình muốn theo đuổi.",
    "translationHint": "Suy ngẫm, trầm tư",
    "collocations": ["contemplate the future", "contemplate a decision"],
    "upgradeModule": {
      "simpleSentence": "I am thinking about quitting my job.",
      "targetSlot": "thinking about",
      "academicOptions": [
        { "text": "contemplating a career change", "nuance": "Cân nhắc kỹ lưỡng về việc đổi nghề.", "formalityScore": 9 },
        { "text": "ponder", "nuance": "Trầm tư suy nghĩ.", "formalityScore": 8 },
        { "text": "deliberate", "nuance": "Thảo luận hoặc suy nghĩ thận trọng trước khi quyết định.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau/hoàn toàn", "relatedWords": [{ "word": "connect", "meaning": "kết nối" }] },
      "root": { "text": "templ-", "meaning": "không gian mở/đền thờ (temple - nơi quan sát tinh tú)", "relatedWords": [{ "word": "temple", "meaning": "đền thờ" }] }
    }
  },
  {
    "id": "v019",
    "word": "MUNDANE",
    "ipa": "mʌnˈdeɪn",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Công việc hằng ngày của chị là nhập số liệu vào bảng tính, một việc MUNDANE nhưng cần thật cẩn thận.",
    "translationHint": "Tầm thường, nhàm chán",
    "collocations": ["mundane tasks", "mundane routine"],
    "upgradeModule": {
      "simpleSentence": "I am tired of my boring daily life.",
      "targetSlot": "boring daily life",
      "academicOptions": [
        { "text": "mundane existence", "nuance": "Sự tồn tại tầm thường, thiếu đi sự thú vị hay tâm linh.", "formalityScore": 8 },
        { "text": "prosaic", "nuance": "Tẻ nhạt, thiếu trí tưởng tượng.", "formalityScore": 9 },
        { "text": "humdrum", "nuance": "Đơn điệu, lặp đi lặp lại.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mund-", "meaning": "thế giới (world)", "relatedWords": [{ "word": "mundial", "meaning": "thuộc về thế giới" }] }
    }
  },
  {
    "id": "v020",
    "word": "INHERENT",
    "ipa": "ɪnˈhɪrənt",
    "elo": 1070,
    "level": "intermediate",
    "scenario": "Mọi nghề đều có những rủi ro INHERENT, vì vậy bạn nên chuẩn bị kế hoạch dự phòng ngay từ đầu.",
    "translationHint": "Vốn có, cố hữu",
    "collocations": ["inherent risk", "inherent in"],
    "upgradeModule": {
      "simpleSentence": "Every job has its basic risks.",
      "targetSlot": "basic risks",
      "academicOptions": [
        { "text": "inherent dangers", "nuance": "Những nguy hiểm vốn đã nằm sẵn bên trong bản chất vấn đề.", "formalityScore": 9 },
        { "text": "intrinsic value", "nuance": "Giá trị nội tại.", "formalityScore": 9 },
        { "text": "innate", "nuance": "Bẩm sinh (thường dùng cho con người).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong", "relatedWords": [{ "word": "input", "meaning": "đầu vào" }] },
      "root": { "text": "her-", "meaning": "dính vào (to stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính chặt" }, { "word": "cohesive", "meaning": "gắn kết" }] }
    }
  },
  {
    "id": "v021",
    "word": "CONUNDRUM",
    "ipa": "kəˈnʌndrəm",
    "elo": 1150,
    "level": "intermediate",
    "scenario": "Cả nhóm đang đứng trước một CONUNDRUM: ngân sách có hạn nhưng khách hàng lại đòi thêm tính năng mới.",
    "translationHint": "Vấn đề hóc búa",
    "collocations": ["a difficult conundrum", "solve the conundrum"],
    "upgradeModule": {
      "simpleSentence": "This is a very difficult problem to solve.",
      "targetSlot": "difficult problem",
      "academicOptions": [
        { "text": "ethical conundrum", "nuance": "Một vấn đề hóc búa về mặt đạo đức khó tìm ra lời giải.", "formalityScore": 9 },
        { "text": "dilemma", "nuance": "Tiến thoái lưỡng nan giữa 2 lựa chọn.", "formalityScore": 8 },
        { "text": "enigma", "nuance": "Một bí ẩn, điều khó hiểu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "conundrum", "meaning": "từ lóng thời xưa chỉ các câu đố/vấn đề kỳ quái", "relatedWords": [] }
    }
  },
  {
    "id": "v022",
    "word": "EXACERBATE",
    "ipa": "ɪɡˈzæsərbeɪt",
    "elo": 1180,
    "level": "intermediate",
    "scenario": "Thức khuya chơi game trước kỳ thi chỉ EXACERBATE tình trạng mệt mỏi và khó tập trung học bài.",
    "translationHint": "Làm tệ hại thêm",
    "collocations": ["exacerbate the problem", "exacerbate tensions"],
    "upgradeModule": {
      "simpleSentence": "Loud music will make your headache worse.",
      "targetSlot": "make your headache worse",
      "academicOptions": [
        { "text": "exacerbate the pain", "nuance": "Làm trầm trọng thêm cơn đau hoặc tình huống xấu.", "formalityScore": 9 },
        { "text": "aggravate", "nuance": "Làm bực mình hoặc làm trầm trọng thêm.", "formalityScore": 8 },
        { "text": "worsen", "nuance": "Làm tệ đi (thông dụng hơn).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex-", "meaning": "làm cho (intensive prefix)", "relatedWords": [{ "word": "exaggerate", "meaning": "phóng đại" }] },
      "root": { "text": "acer-", "meaning": "nhọn/sắc/chua (sharp/sour)", "relatedWords": [{ "word": "acid", "meaning": "axit" }, { "word": "acrid", "meaning": "hăng/cay" }] }
    }
  },
  {
    "id": "v023",
    "word": "MITIGATE",
    "ipa": "ˈmɪtɪɡeɪt",
    "elo": 1120,
    "level": "intermediate",
    "scenario": "Để MITIGATE cơn đau đầu do học nhiều, Lan tập thói quen nghỉ mắt mỗi nửa tiếng.",
    "translationHint": "Giảm nhẹ, làm dịu",
    "collocations": ["mitigate the risk", "mitigate the effects"],
    "upgradeModule": {
      "simpleSentence": "We need to reduce the damage of the flood.",
      "targetSlot": "reduce the damage",
      "academicOptions": [
        { "text": "mitigate the risks", "nuance": "Giảm thiểu các rủi ro tiềm tàng.", "formalityScore": 9 },
        { "text": "alleviate", "nuance": "Làm nhẹ bớt (thường dùng cho nỗi đau, sự nghèo khổ).", "formalityScore": 8 },
        { "text": "lessen", "nuance": "Làm ít đi.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mit-", "meaning": "nhẹ/mềm (mild/soft)", "relatedWords": [{ "word": "mild", "meaning": "nhẹ nhàng" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [{ "word": "activate", "meaning": "kích hoạt" }] }
    }
  },
  {
    "id": "v024",
    "word": "NUANCE",
    "ipa": "ˈnjuːɑːns",
    "elo": 1140,
    "level": "intermediate",
    "scenario": "Khi đọc truyện tiếng Anh, em phải chú ý đến từng NUANCE trong lời thoại để hiểu đúng ý nhân vật.",
    "translationHint": "Sắc thái nhỏ",
    "collocations": ["subtle nuance", "cultural nuances"],
    "upgradeModule": {
      "simpleSentence": "The translator must understand the small details of the language.",
      "targetSlot": "small details",
      "academicOptions": [
        { "text": "subtle nuances", "nuance": "Những khác biệt cực kỳ nhỏ và tinh tế.", "formalityScore": 9 },
        { "text": "fine points", "nuance": "Những điểm chi tiết, tinh vi.", "formalityScore": 8 },
        { "text": "niceties", "nuance": "Sự chi tiết, chuẩn xác trong hành vi hoặc ngôn ngữ.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nua-", "meaning": "đám mây (cloud - bắt nguồn từ 'nubes')", "relatedWords": [{ "word": "nubilous", "meaning": "mây mù" }] }
    }
  },
  {
    "id": "v025",
    "word": "PROLIFIC",
    "ipa": "prəˈlɪfɪk",
    "elo": 1160,
    "level": "intermediate",
    "scenario": "Cô tác giả này rất PROLIFIC, mỗi năm ra mắt vài cuốn sách và nhiều truyện ngắn khác nhau.",
    "translationHint": "Hiệu suất cao, đẻ nhiều",
    "collocations": ["a prolific writer", "prolific artist"],
    "upgradeModule": {
      "simpleSentence": "He is a very busy writer who writes many books.",
      "targetSlot": "writes many books",
      "academicOptions": [
        { "text": "prolific author", "nuance": "Tác giả có sức sáng tạo lớn, viết rất nhiều tác phẩm.", "formalityScore": 9 },
        { "text": "productive", "nuance": "Năng suất cao.", "formalityScore": 7 },
        { "text": "fecund", "nuance": "Màu mỡ, khả năng sinh sản/sáng tạo cực cao.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "proli-", "meaning": "con cháu/dòng dõi (offspring)", "relatedWords": [{ "word": "proliferate", "meaning": "tăng sinh/sinh sôi" }] },
      "suffix": { "text": "-fic", "meaning": "làm ra/tạo ra", "relatedWords": [{ "word": "terrific", "meaning": "khủng khiếp" }, { "word": "scientific", "meaning": "khoa học" }] }
    }
  },
  {
    "id": "v026",
    "word": "REDUNDANT",
    "ipa": "rɪˈdʌndənt",
    "elo": 1110,
    "level": "intermediate",
    "scenario": "Đoạn văn này có vài câu REDUNDANT, bạn có thể bỏ đi mà vẫn giữ nguyên ý chính của bài.",
    "translationHint": "Thừa thãi",
    "collocations": ["redundant information", "redundant code"],
    "upgradeModule": {
      "simpleSentence": "This information is not needed.",
      "targetSlot": "not needed",
      "academicOptions": [
        { "text": "redundant information", "nuance": "Thông tin dư thừa, lặp lại không cần thiết.", "formalityScore": 8 },
        { "text": "superfluous", "nuance": "Nhiều hơn mức cần thiết, thừa thãi.", "formalityScore": 9 },
        { "text": "surplus", "nuance": "Số dư, phần dư ra.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lại một lần nữa", "relatedWords": [] },
      "root": { "text": "und-", "meaning": "sóng (wave - tràn ra như sóng)", "relatedWords": [{ "word": "abundant", "meaning": "dư thừa" }, { "word": "undulate", "meaning": "gợn sóng" }] }
    }
  },
  {
    "id": "v027",
    "word": "TANGIBLE",
    "ipa": "ˈtænʤəbl",
    "elo": 1130,
    "level": "intermediate",
    "scenario": "Sau ba tháng luyện tập, em đã có kết quả TANGIBLE: điểm thi tiếng Anh tăng từ 5.5 lên 6.5.",
    "translationHint": "Hữu hình, rõ rệt",
    "collocations": ["tangible results", "tangible benefits"],
    "upgradeModule": {
      "simpleSentence": "We need to see real results.",
      "targetSlot": "real results",
      "academicOptions": [
        { "text": "tangible benefits", "nuance": "Lợi ích hữu hình, có thể đo lường hoặc chạm vào được.", "formalityScore": 9 },
        { "text": "concrete evidence", "nuance": "Bằng chứng cụ thể, vững chắc.", "formalityScore": 8 },
        { "text": "palpable", "nuance": "Rõ ràng đến mức cảm nhận được bằng giác quan.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "tang/tact-", "meaning": "chạm (touch)", "relatedWords": [{ "word": "contact", "meaning": "liên lạc" }, { "word": "tactile", "meaning": "thuộc về xúc giác" }] },
      "suffix": { "text": "-ible", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v028",
    "word": "ZENITH",
    "ipa": "ˈzenɪθ",
    "elo": 1190,
    "level": "intermediate",
    "scenario": "Năm 2019, công ty khởi nghiệp của anh Nam đạt ZENITH về doanh thu, rồi sau đó dần chững lại.",
    "translationHint": "Đỉnh cao",
    "collocations": ["reach its zenith", "at the zenith of"],
    "upgradeModule": {
      "simpleSentence": "He is at the highest point of his career.",
      "targetSlot": "highest point",
      "academicOptions": [
        { "text": "at the zenith of his power", "nuance": "Ở đỉnh cao quyền lực/sự nghiệp.", "formalityScore": 9 },
        { "text": "pinnacle", "nuance": "Đỉnh chóp (thường dùng cho thành tựu).", "formalityScore": 9 },
        { "text": "peak", "nuance": "Đỉnh (thông dụng).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "zenith", "meaning": "đỉnh đầu (thiên văn học - từ gốc Ả Rập)", "relatedWords": [] }
    }
  },
  {
    "id": "v029",
    "word": "COHERENT",
    "ipa": "kəʊˈhɪrənt",
    "elo": 1170,
    "level": "intermediate",
    "scenario": "Bài thuyết trình của nhóm được chuẩn bị rất COHERENT, mỗi slide nối tiếp slide trước một cách hợp lý.",
    "translationHint": "Mạch lạc, logic",
    "collocations": ["coherent argument", "coherent plan"],
    "upgradeModule": {
      "simpleSentence": "He failed to give a clear explanation.",
      "targetSlot": "clear explanation",
      "academicOptions": [
        { "text": "coherent argument", "nuance": "Lập luận mạch lạc, các phần kết nối logic với nhau.", "formalityScore": 9 },
        { "text": "lucid", "nuance": "Sáng sủa, dễ hiểu.", "formalityScore": 8 },
        { "text": "consistent", "nuance": "Nhất quán.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "her-", "meaning": "dính (stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính chặt" }, { "word": "inhere", "meaning": "vốn có" }] }
    }
  },
  {
    "id": "v030",
    "word": "ARBITRARY",
    "ipa": "ˈɑːrbɪtreri",
    "elo": 1100,
    "level": "intermediate",
    "scenario": "Thầy chấm điểm theo cách ARBITRARY: bài dài bị trừ điểm còn bài ngắn lại được cộng, không có tiêu chí rõ.",
    "translationHint": "Tùy hứng, tùy tiện",
    "collocations": ["arbitrary decision", "arbitrary rules"],
    "upgradeModule": {
      "simpleSentence": "The decision was based on chance, not a rule.",
      "targetSlot": "based on chance, not a rule",
      "academicOptions": [
        { "text": "arbitrary decision", "nuance": "Quyết định tùy tiện, không dựa trên lý lẽ hay hệ thống.", "formalityScore": 9 },
        { "text": "random", "nuance": "Ngẫu nhiên.", "formalityScore": 6 },
        { "text": "capricious", "nuance": "Thất thường, thay đổi tùy hứng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "arbiter-", "meaning": "người phán xử/trọng tài (judge)", "relatedWords": [{ "word": "arbitrate", "meaning": "phân xử" }, { "word": "arbiter", "meaning": "người có quyền quyết định" }] }
    }
  },

  // ELO 1200-1300: Advanced
  {
    "id": "v031",
    "word": "BELLIGERENT",
    "ipa": "bəˈlɪdʒərənt",
    "elo": 1250,
    "level": "advanced",
    "scenario": "Trong buổi tranh luận, anh ấy trở nên BELLIGERENT khi bị phản đối, khiến cả phòng họp im lặng.",
    "translationHint": "Hiếu chiến, hung hăng",
    "collocations": ["belligerent tone", "belligerent attitude"],
    "upgradeModule": {
      "simpleSentence": "The drunk man was very aggressive.",
      "targetSlot": "very aggressive",
      "academicOptions": [
        { "text": "belligerent attitude", "nuance": "Thái độ sặc mùi thuốc súng, sẵn sàng gây chiến.", "formalityScore": 9 },
        { "text": "hostile", "nuance": "Thù địch, không thân thiện.", "formalityScore": 7 },
        { "text": "pugnacious", "nuance": "Thích tranh cãi, hay gây gổ (thiên về tính cách).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bell-", "meaning": "chiến tranh (war)", "relatedWords": [{ "word": "rebellion", "meaning": "cuộc nổi loạn" }, { "word": "antebellum", "meaning": "trước chiến tranh" }] },
      "suffix": { "text": "-gerent", "meaning": "mang theo/tiến hành (waging/carrying)", "relatedWords": [{ "word": "vicegerent", "meaning": "người đại diện" }] }
    }
  },
  {
    "id": "v032",
    "word": "ELUCIDATE",
    "ipa": "ɪˈluːsɪdeɪt",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Giáo sư ELUCIDATE cách hoạt động của thuật toán bằng một ví dụ đơn giản, cả lớp hiểu ngay.",
    "translationHint": "Làm sáng tỏ, giải thích rõ",
    "collocations": ["elucidate the concept", "elucidate the process"],
    "upgradeModule": {
      "simpleSentence": "Can you explain this point more clearly?",
      "targetSlot": "explain this point more clearly",
      "academicOptions": [
        { "text": "elucidate this concept", "nuance": "Làm sáng tỏ một khái niệm khó hiểu bằng cách giải thích chi tiết.", "formalityScore": 9 },
        { "text": "clarify", "nuance": "Làm cho rõ ràng (thông dụng).", "formalityScore": 7 },
        { "text": "explicate", "nuance": "Phân tích và giải thích chi tiết một văn bản hoặc ý tưởng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "lucid-", "meaning": "ánh sáng/sáng sủa (light/clear)", "relatedWords": [{ "word": "lucid", "meaning": "sáng suốt" }, { "word": "translucent", "meaning": "trong mờ" }, { "word": "lucidity", "meaning": "sự minh mẫn" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v033",
    "word": "ESOTERIC",
    "ipa": "esəˈterɪk",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Cuốn sách triết học này dùng nhiều thuật ngữ ESOTERIC, đọc hai trang là em đã phải tra từ điển.",
    "translationHint": "Bí truyền, chuyên sâu khó hiểu",
    "collocations": ["esoteric knowledge", "esoteric terms"],
    "upgradeModule": {
      "simpleSentence": "This topic is only understood by a few experts.",
      "targetSlot": "only understood by a few experts",
      "academicOptions": [
        { "text": "esoteric knowledge", "nuance": "Kiến thức hàn lâm, bí hiểm, chỉ dành cho người trong cuộc.", "formalityScore": 9 },
        { "text": "obscure", "nuance": "Ít người biết đến, mờ mịt.", "formalityScore": 7 },
        { "text": "abstruse", "nuance": "Khó hiểu vì quá sâu xa hoặc phức tạp.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "eso-", "meaning": "bên trong (within/inner)", "relatedWords": [{ "word": "exoteric", "meaning": "phổ biến (ngược với esoteric)" }] },
      "suffix": { "text": "-ic", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v034",
    "word": "GREGARIOUS",
    "ipa": "ɡrɪˈɡeəriəs",
    "elo": 1240,
    "level": "advanced",
    "scenario": "Mai là người rất GREGARIOUS nên bạn mới vào lớp nhanh chóng quen và rủ nhau đi ăn trưa.",
    "translationHint": "Hòa đồng, thích giao du",
    "collocations": ["a gregarious person", "gregarious nature"],
    "upgradeModule": {
      "simpleSentence": "He is a very social person.",
      "targetSlot": "social person",
      "academicOptions": [
        { "text": "gregarious personality", "nuance": "Kiểu người thích ở trong đám đông, cực kỳ hướng ngoại.", "formalityScore": 8 },
        { "text": "sociable", "nuance": "Dễ gần, thích giao lưu.", "formalityScore": 6 },
        { "text": "extroverted", "nuance": "Hướng ngoại (thuật ngữ tâm lý).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "greg-", "meaning": "bầy đàn/đám đông (flock/herd)", "relatedWords": [{ "word": "segregate", "meaning": "tách biệt" }, { "word": "aggregate", "meaning": "tổng hợp lại" }, { "word": "congregate", "meaning": "tập hợp" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v035",
    "word": "IMPETUOUS",
    "ipa": "ɪmˈpetʃuəs",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Anh Bình hay IMPETUOUS khi mua sắm, thấy quảng cáo là đặt hàng ngay mà không so sánh giá.",
    "translationHint": "Hấp tấp, bốc đồng",
    "collocations": ["impetuous decision", "impetuous youth"],
    "upgradeModule": {
      "simpleSentence": "Don't make quick decisions without thinking.",
      "targetSlot": "quick decisions",
      "academicOptions": [
        { "text": "impetuous decision", "nuance": "Quyết định làm theo cảm xúc nhất thời, thiếu suy nghĩ chín chắn.", "formalityScore": 8 },
        { "text": "impulsive", "nuance": "Bốc đồng, làm theo bản năng.", "formalityScore": 7 },
        { "text": "rash", "nuance": "Hấp tấp, liều lĩnh (thường mang nghĩa tiêu cực hơn).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pet-", "meaning": "lao tới/yêu cầu (to rush/seek)", "relatedWords": [{ "word": "petition", "meaning": "đơn kiến nghị" }, { "word": "appetite", "meaning": "sự thèm ăn" }, { "word": "compete", "meaning": "cạnh tranh" }] },
      "suffix": { "text": "-uous", "meaning": "tính chất/đầy rẫy", "relatedWords": [] }
    }
  },
  {
    "id": "v036",
    "word": "JUXTAPOSE",
    "ipa": "ʤʌksˈtæpəʊz",
    "elo": 1230,
    "level": "advanced",
    "scenario": "Trong bài tiểu luận, em JUXTAPOSE hai bức tranh của hai họa sĩ để thấy rõ phong cách khác nhau.",
    "translationHint": "Đặt cạnh nhau để so sánh",
    "collocations": ["juxtapose two ideas", "juxtapose the images"],
    "upgradeModule": {
      "simpleSentence": "The artist put two different things next to each other.",
      "targetSlot": "put two different things next to each other",
      "academicOptions": [
        { "text": "juxtapose contrasting elements", "nuance": "Đặt các yếu tố đối lập cạnh nhau để làm bật lên sự khác biệt.", "formalityScore": 9 },
        { "text": "place side-by-side", "nuance": "Đặt cạnh nhau (trung tính).", "formalityScore": 6 },
        { "text": "compare and contrast", "nuance": "So sánh và đối chiếu.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "juxta-", "meaning": "gần/cạnh bên (near/beside)", "relatedWords": [{ "word": "proximity", "meaning": "sự gần gũi (gốc Latin gần giống)" }] },
      "suffix": { "text": "pose-", "meaning": "đặt/để (to place)", "relatedWords": [{ "word": "compose", "meaning": "soạn thảo" }, { "word": "expose", "meaning": "phơi bày" }, { "word": "impose", "meaning": "áp đặt" }] }
    }
  },
  {
    "id": "v037",
    "word": "MALEVOLENT",
    "ipa": "məˈlevələnt",
    "elo": 1270,
    "level": "advanced",
    "scenario": "Nhân vật phản diện trong phim có nụ cười MALEVOLENT, khiến khán giả ai cũng thấy ghét.",
    "translationHint": "Độc ác, có ác ý",
    "collocations": ["malevolent intent", "malevolent smile"],
    "upgradeModule": {
      "simpleSentence": "He has a very bad and evil look.",
      "targetSlot": "bad and evil look",
      "academicOptions": [
        { "text": "malevolent gaze", "nuance": "Cái nhìn đầy ác ý, mong muốn điều xấu cho người khác.", "formalityScore": 9 },
        { "text": "malicious", "nuance": "Hiểm độc, có ý đồ xấu (thường dùng cho hành động).", "formalityScore": 8 },
        { "text": "wicked", "nuance": "Xấu xa, độc ác (mang tính kể chuyện).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "mal-", "meaning": "xấu/tệ (bad/evil)", "relatedWords": [{ "word": "malfunction", "meaning": "lỗi chức năng" }, { "word": "malnutrition", "meaning": "suy dinh dưỡng" }] },
      "root": { "text": "vol-", "meaning": "ý muốn (wish/will)", "relatedWords": [{ "word": "voluntary", "meaning": "tự nguyện" }, { "word": "benevolent", "meaning": "nhân từ (ngược lại)" }] },
      "suffix": { "text": "-ent", "meaning": "hậu tố tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v038",
    "word": "OBFUSCATE",
    "ipa": "ɒbˈfʌskeɪt",
    "elo": 1290,
    "level": "advanced",
    "scenario": "Bản hợp đồng dùng quá nhiều điều khoản phức tạp, như thể cố tình OBFUSCATE điều quan trọng nhất.",
    "translationHint": "Làm mờ mịt, che giấu",
    "collocations": ["obfuscate the truth", "obfuscate the issue"],
    "upgradeModule": {
      "simpleSentence": "The lawyer tried to hide the truth with long words.",
      "targetSlot": "hide the truth",
      "academicOptions": [
        { "text": "obfuscate the facts", "nuance": "Cố tình làm cho sự thật trở nên khó hiểu hoặc mờ mịt.", "formalityScore": 9 },
        { "text": "obscure", "nuance": "Làm mờ đi.", "formalityScore": 7 },
        { "text": "confuse the issue", "nuance": "Làm rối rắm vấn đề.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "đối diện/ngược lại (against/over)", "relatedWords": [] },
      "root": { "text": "fusc-", "meaning": "tối/đen (dark)", "relatedWords": [{ "word": "fuscous", "meaning": "màu nâu xám tối" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v039",
    "word": "PARSIMONY",
    "ipa": "ˈpɑːrsɪməni",
    "elo": 1210,
    "level": "advanced",
    "scenario": "Ông chủ nổi tiếng với PARSIMONY, đến cả tiền in tài liệu cũng cắt giảm từng tờ một.",
    "translationHint": "Sự bủn xỉn, keo kiệt",
    "collocations": ["show parsimony", "extreme parsimony"],
    "upgradeModule": {
      "simpleSentence": "The government's extreme stinginess is a problem.",
      "targetSlot": "extreme stinginess",
      "academicOptions": [
        { "text": "unnecessary parsimony", "nuance": "Sự tiết kiệm quá mức đến mức bủn xỉn không cần thiết.", "formalityScore": 9 },
        { "text": "frugality", "nuance": "Sự tiết kiệm (nghĩa tích cực hơn).", "formalityScore": 7 },
        { "text": "niggardliness", "nuance": "Sự keo kiệt (từ cũ, trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "parsi-", "meaning": "tiết kiệm/dành dụm (to spare)", "relatedWords": [{ "word": "parsimonious", "meaning": "keo kiệt" }] },
      "suffix": { "text": "-mony", "meaning": "trạng thái/hành động", "relatedWords": [{ "word": "matrimony", "meaning": "hôn nhân" }, { "word": "testimony", "meaning": "lời khai" }] }
    }
  },
  {
    "id": "v040",
    "word": "QUINTESSENTIAL",
    "ipa": "kwɪntɪˈsenʃl",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Bánh mì với pate và chả lụa là món QUINTESSENTIAL của bữa sáng nhiều người Việt.",
    "translationHint": "Tinh túy, điển hình",
    "collocations": ["quintessential example", "quintessential taste"],
    "upgradeModule": {
      "simpleSentence": "This is a perfect example of French style.",
      "targetSlot": "perfect example",
      "academicOptions": [
        { "text": "quintessential example", "nuance": "Ví dụ điển hình nhất, chứa đựng tinh hoa của một phong cách.", "formalityScore": 9 },
        { "text": "archetypal", "nuance": "Nguyên mẫu, điển hình.", "formalityScore": 9 },
        { "text": "ultimate", "nuance": "Cuối cùng, bậc nhất.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "quint-", "meaning": "thứ năm (fifth - nguyên tố thứ 5 sau đất, nước, lửa, khí)", "relatedWords": [{ "word": "quintet", "meaning": "nhóm 5 người" }, { "word": "quintuple", "meaning": "gấp 5 lần" }] },
      "root": { "text": "essent-", "meaning": "bản chất (essence)", "relatedWords": [{ "word": "essential", "meaning": "thiết yếu" }] },
      "suffix": { "text": "-ial", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v041",
    "word": "RECALCITRANT",
    "ipa": "rɪˈkælsɪtrənt",
    "elo": 1350,
    "level": "expert",
    "scenario": "Cậu học trò lớp bên rất RECALCITRANT, nhắc mãi mà vẫn không chịu nộp bài đúng hạn.",
    "translationHint": "Ngoan cố, bướng bỉnh",
    "collocations": ["recalcitrant student", "recalcitrant attitude"],
    "upgradeModule": {
      "simpleSentence": "The stubborn student refused to follow rules.",
      "targetSlot": "stubborn",
      "academicOptions": [
        { "text": "recalcitrant behavior", "nuance": "Thái độ ngoan cố, chống đối lại kỷ luật hoặc mệnh lệnh.", "formalityScore": 9 },
        { "text": "defiant", "nuance": "Thách thức, công khai chống đối.", "formalityScore": 8 },
        { "text": "obstinate", "nuance": "Lỳ lợm, khó bảo.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "ngược lại (back/again)", "relatedWords": [] },
      "root": { "text": "calcitr-", "meaning": "đá bằng gót chân (to kick with heels)", "relatedWords": [{ "word": "calcium", "meaning": "canxi (liên quan đến xương gót)" }] },
      "suffix": { "text": "-ant", "meaning": "tính từ chỉ đặc điểm", "relatedWords": [] }
    }
  },
  {
    "id": "v042",
    "word": "SALIENT",
    "ipa": "ˈseɪliənt",
    "elo": 1320,
    "level": "expert",
    "scenario": "Điểm SALIENT trong bài báo cáo của chị Hà là phần số liệu được trình bày bằng biểu đồ rất rõ ràng.",
    "translationHint": "Nổi bật, đáng chú ý",
    "collocations": ["salient feature", "salient point"],
    "upgradeModule": {
      "simpleSentence": "What are the most important points of the book?",
      "targetSlot": "most important points",
      "academicOptions": [
        { "text": "salient features", "nuance": "Những đặc điểm nổi bật nhất, đập ngay vào mắt.", "formalityScore": 9 },
        { "text": "prominent", "nuance": "Dễ thấy, lỗi lạc.", "formalityScore": 7 },
        { "text": "striking", "nuance": "Gây ấn tượng mạnh mẽ.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sal/sil-", "meaning": "nhảy (to leap/jump)", "relatedWords": [{ "word": "resilient", "meaning": "kiên cường" }, { "word": "assail", "meaning": "tấn công" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v043",
    "word": "TACITURN",
    "ipa": "ˈtæsɪtɜn",
    "elo": 1340,
    "level": "expert",
    "scenario": "Anh Trung rất TACITURN trong các buổi họp, thường chỉ gật đầu hoặc nói vài từ ngắn gọn.",
    "translationHint": "Ít nói, lầm lì",
    "collocations": ["a taciturn man", "remain taciturn"],
    "upgradeModule": {
      "simpleSentence": "He is a quiet man who doesn't talk much.",
      "targetSlot": "quiet man",
      "academicOptions": [
        { "text": "taciturn individual", "nuance": "Người có xu hướng lầm lì, ít nói một cách tự nhiên.", "formalityScore": 9 },
        { "text": "reticent", "nuance": "Kín đáo, dè dặt (thường là có chủ ý).", "formalityScore": 8 },
        { "text": "reserved", "nuance": "Giữ kẽ, chừng mực.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "tac-", "meaning": "im lặng (silent)", "relatedWords": [{ "word": "tacit", "meaning": "ngầm định" }, { "word": "reticent", "meaning": "kín đáo" }] },
      "suffix": { "text": "-urn", "meaning": "hậu tố chỉ đặc điểm", "relatedWords": [] }
    }
  },
  {
    "id": "v044",
    "word": "VICARIOUS",
    "ipa": "vɪˈkeəriəs",
    "elo": 1310,
    "level": "expert",
    "scenario": "Không đi được Nhật Bản, Mai xem video du lịch để có cảm giác VICARIOUS khi ngắm núi Phú Sĩ.",
    "translationHint": "Trải nghiệm gián tiếp",
    "collocations": ["vicarious experience", "vicarious thrill"],
    "upgradeModule": {
      "simpleSentence": "She feels happy by watching her daughter's success.",
      "targetSlot": "feels happy by watching",
      "academicOptions": [
        { "text": "vicarious pleasure", "nuance": "Niềm vui có được thông qua việc quan sát trải nghiệm của người khác.", "formalityScore": 9 },
        { "text": "indirect experience", "nuance": "Trải nghiệm gián tiếp.", "formalityScore": 6 },
        { "text": "proxy", "nuance": "Sự ủy quyền/thay thế.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vic-", "meaning": "thay đổi/thay thế (change/substitute)", "relatedWords": [{ "word": "vice-president", "meaning": "phó chủ tịch" }, { "word": "vicissitude", "meaning": "sự thăng trầm" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v045",
    "word": "ZEALOT",
    "ipa": "ˈzelət",
    "elo": 1330,
    "level": "expert",
    "scenario": "Trong nhóm lập trình có một ZEALOT luôn cho rằng ngôn ngữ của mình là tốt nhất, dù không ai hỏi.",
    "translationHint": "Người cuồng tín",
    "collocations": ["a zealot for clean code", "zealot of a method"],
    "upgradeModule": {
      "simpleSentence": "He is a crazy fan of this political party.",
      "targetSlot": "crazy fan",
      "academicOptions": [
        { "text": "religious zealot", "nuance": "Kẻ cuồng tín mù quáng, sẵn sàng cực đoan vì niềm tin.", "formalityScore": 9 },
        { "text": "fanatic", "nuance": "Người cuồng nhiệt quá mức.", "formalityScore": 7 },
        { "text": "enthusiast", "nuance": "Người say mê (nghĩa tích cực).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "zeal-", "meaning": "nhiệt huyết (passion/fervor)", "relatedWords": [{ "word": "zealous", "meaning": "hăng hái" }, { "word": "jealous", "meaning": "ghen tị (gốc từ gần giống)" }] },
      "suffix": { "text": "-ot", "meaning": "người thực hiện hành động", "relatedWords": [{ "word": "idiot", "meaning": "kẻ ngốc" }, { "word": "patriot", "meaning": "người yêu nước" }] }
    }
  },
  {
    "id": "v046",
    "word": "AMELIORATE",
    "ipa": "əˈmiːliəreɪt",
    "elo": 1360,
    "level": "expert",
    "scenario": "Sau khi thay đổi cách giao tiếp, chị đã AMELIORATE mối quan hệ với các đồng nghiệp trong phòng.",
    "translationHint": "Cải thiện, làm tốt hơn",
    "collocations": ["ameliorate the situation", "ameliorate conditions"],
    "upgradeModule": {
      "simpleSentence": "The government wants to make the living conditions better.",
      "targetSlot": "make the living conditions better",
      "academicOptions": [
        { "text": "ameliorate the situation", "nuance": "Cải thiện một tình huống đang tồi tệ hoặc khó khăn.", "formalityScore": 10 },
        { "text": "improve", "nuance": "Cải thiện (thông dụng).", "formalityScore": 6 },
        { "text": "enhance", "nuance": "Nâng cao chất lượng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "melior-", "meaning": "tốt hơn (better)", "relatedWords": [{ "word": "meliorism", "meaning": "thuyết tin rằng thế giới có thể tốt hơn" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v047",
    "word": "CACOPHONY",
    "ipa": "kəˈkɒfəni",
    "elo": 1380,
    "level": "expert",
    "scenario": "Giờ tan học, tiếng xe máy, tiếng trống trường và tiếng rao hàng tạo thành một CACOPHONY ồn ào trước cổng.",
    "translationHint": "Âm thanh hỗn tạp, chói tai",
    "collocations": ["a cacophony of sounds", "a cacophony of voices"],
    "upgradeModule": {
      "simpleSentence": "The noise from the street was terrible.",
      "targetSlot": "terrible",
      "academicOptions": [
        { "text": "cacophony of sounds", "nuance": "Sự hỗn tạp âm thanh chói tai, không có chút giai điệu nào.", "formalityScore": 9 },
        { "text": "din", "nuance": "Tiếng ồn kéo dài, khó chịu.", "formalityScore": 7 },
        { "text": "clamor", "nuance": "Tiếng la hét, phản đối ồn ào.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "caco-", "meaning": "xấu/tệ (bad/evil)", "relatedWords": [{ "word": "cacography", "meaning": "chữ viết xấu" }] },
      "root": { "text": "phon-", "meaning": "âm thanh (sound)", "relatedWords": [{ "word": "telephone", "meaning": "điện thoại" }, { "word": "symphony", "meaning": "bản giao hưởng (âm thanh cùng nhau)" }] },
      "suffix": { "text": "-y", "meaning": "trạng thái/kết quả", "relatedWords": [] }
    }
  },
  {
    "id": "v048",
    "word": "DOGMATIC",
    "ipa": "dɒɡˈmætɪk",
    "elo": 1300,
    "level": "expert",
    "scenario": "Thầy hướng dẫn rất DOGMATIC, chỉ chấp nhận một cách làm bài duy nhất và không nghe ý kiến khác.",
    "translationHint": "Giáo điều, độc đoán",
    "collocations": ["dogmatic approach", "dogmatic thinking"],
    "upgradeModule": {
      "simpleSentence": "He is very sure he is right and won't listen to others.",
      "targetSlot": "very sure he is right",
      "academicOptions": [
        { "text": "dogmatic approach", "nuance": "Cách tiếp cận mang tính giáo điều, coi ý kiến mình là chân lý tuyệt đối.", "formalityScore": 9 },
        { "text": "opinionated", "nuance": "Bảo thủ, khư khư ý kiến.", "formalityScore": 7 },
        { "text": "dictatorial", "nuance": "Độc đoán như một kẻ độc tài.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dogma-", "meaning": "niềm tin/ý kiến (opinion/belief)", "relatedWords": [{ "word": "dogma", "meaning": "giáo điều" }, { "word": "doxology", "meaning": "bài tụng ca" }] },
      "suffix": { "text": "-tic", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v049",
    "word": "ENERVATE",
    "ipa": "ˈenərveɪt",
    "elo": 1390,
    "level": "expert",
    "scenario": "Chạy bộ dưới nắng trưa khiến tôi ENERVATED, về nhà chỉ muốn nằm im trên giường.",
    "translationHint": "Làm suy yếu, làm kiệt sức",
    "collocations": ["enervate the body", "enervate the mind"],
    "upgradeModule": {
      "simpleSentence": "The heat makes me feel very weak.",
      "targetSlot": "feel very weak",
      "academicOptions": [
        { "text": "enervate the spirit", "nuance": "Làm kiệt quệ tinh thần hoặc sức lực từ bên trong.", "formalityScore": 9 },
        { "text": "exhaust", "nuance": "Làm kiệt sức (thông dụng).", "formalityScore": 7 },
        { "text": "debilitate", "nuance": "Làm yếu sức khỏe (thường do bệnh tật).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "nerv-", "meaning": "dây thần kinh/sức mạnh (nerve/sinew)", "relatedWords": [{ "word": "nervous", "meaning": "lo lắng" }, { "word": "innervate", "meaning": "kích thích dây thần kinh" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v050",
    "word": "HACKNEYED",
    "ipa": "ˈhæknid",
    "elo": 1410,
    "level": "expert",
    "scenario": "Bài phát biểu của ông hiệu trưởng toàn câu HACKNEYED, nghe đi nghe lại những điều ai cũng đã biết.",
    "translationHint": "Sáo rỗng, tầm thường",
    "collocations": ["hackneyed phrase", "hackneyed advice"],
    "upgradeModule": {
      "simpleSentence": "The movie's plot was very old and unoriginal.",
      "targetSlot": "old and unoriginal",
      "academicOptions": [
        { "text": "hackneyed phrase", "nuance": "Cụm từ sáo rỗng vì bị dùng quá nhiều đến mức mất hết ý nghĩa.", "formalityScore": 8 },
        { "text": "cliché", "nuance": "Lời lẽ rập khuôn.", "formalityScore": 7 },
        { "text": "trite", "nuance": "Tầm thường, không còn thú vị.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hackney-", "meaning": "ngựa cho thuê (Hackney horse - loại ngựa bị dùng làm việc đến kiệt sức)", "relatedWords": [] }
    }
  },
  {
    "id": "v051",
    "word": "GRANDILOQUENT",
    "ipa": "ɡrændɪˈləʊkwənt",
    "elo": 1450,
    "level": "expert",
    "scenario": "Bài đăng của cậu ấy GRANDILOQUENT quá, chỉ kể chuyện đi ăn sáng mà viết như một bài thơ sử thi.",
    "translationHint": "Khoa trương, hoa mỹ",
    "collocations": ["grandiloquent speech", "grandiloquent language"],
    "upgradeModule": {
      "simpleSentence": "His speech was full of big, fancy words.",
      "targetSlot": "big, fancy words",
      "academicOptions": [
        { "text": "grandiloquent style", "nuance": "Văn phong hoa mỹ quá mức cần thiết nhằm gây ấn tượng hão huyền.", "formalityScore": 9 },
        { "text": "pompous", "nuance": "Hợm hĩnh, khoe mẽ.", "formalityScore": 7 },
        { "text": "magniloquent", "nuance": "Tương tự grandiloquent, nhấn mạnh vào sự cao siêu của từ ngữ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "grandi-", "meaning": "to lớn (grand)", "relatedWords": [{ "word": "grandiose", "meaning": "vĩ đại" }, { "word": "grandeur", "meaning": "sự huy hoàng" }] },
      "root": { "text": "loqu-", "meaning": "nói (speak)", "relatedWords": [{ "word": "eloquent", "meaning": "hùng biện" }, { "word": "soliloquy", "meaning": "độc thoại" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v052",
    "word": "ICONOCLAST",
    "ipa": "aɪˈkɒnəklæst",
    "elo": 1440,
    "level": "expert",
    "scenario": "Chị Thu là một ICONOCLAST trong nhóm thiết kế, luôn đặt câu hỏi vì sao mọi thứ phải làm theo cách cũ.",
    "translationHint": "Người đả phá những quan điểm cũ",
    "collocations": ["a true iconoclast", "iconoclast thinker"],
    "upgradeModule": {
      "simpleSentence": "He is a person who attacks established beliefs.",
      "targetSlot": "attacks established beliefs",
      "academicOptions": [
        { "text": "true iconoclast", "nuance": "Người thực sự dám phá vỡ những niềm tin hoặc định chế truyền thống.", "formalityScore": 10 },
        { "text": "rebel", "nuance": "Kẻ nổi loạn.", "formalityScore": 6 },
        { "text": "maverick", "nuance": "Người độc lập, không theo quy tắc chung.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "eikon-", "meaning": "hình ảnh/biểu tượng (image/icon)", "relatedWords": [{ "word": "icon", "meaning": "biểu tượng" }] },
      "suffix": { "text": "-klastes", "meaning": "người phá vỡ (breaker)", "relatedWords": [{ "word": "clastic", "meaning": "đá vụn (địa chất)" }] }
    }
  },
  {
    "id": "v053",
    "word": "LACONIC",
    "ipa": "ləˈkɒnɪk",
    "elo": 1430,
    "level": "expert",
    "scenario": "Anh ấy trả lời email rất LACONIC, chỉ vài chữ như Đã nhận hoặc Chiều gặp nhé.",
    "translationHint": "Ngắn gọn, súc tích",
    "collocations": ["laconic reply", "laconic style"],
    "upgradeModule": {
      "simpleSentence": "He gave a very short answer.",
      "targetSlot": "very short answer",
      "academicOptions": [
        { "text": "laconic reply", "nuance": "Câu trả lời cực ngắn, gọn lén nhưng đầy đủ ý.", "formalityScore": 9 },
        { "text": "terse", "nuance": "Cộc lốc, ngắn gọn (đôi khi hơi thiếu lịch sự).", "formalityScore": 8 },
        { "text": "pithy", "nuance": "Súc tích, cô đọng và có ý nghĩa sâu sắc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "Lakon-", "meaning": "vùng Laconia (Sparta - nơi nổi tiếng với lối nói cực kỳ ngắn gọn)", "relatedWords": [] }
    }
  },
  {
    "id": "v054",
    "word": "OBSEQUIOUS",
    "ipa": "əbˈsiːkwiəs",
    "elo": 1460,
    "level": "expert",
    "scenario": "Nhân viên mới rất OBSEQUIOUS với sếp, lúc nào cũng khen và gật đầu, khiến đồng nghiệp thấy không thoải mái.",
    "translationHint": "Khúm núm, xu nịnh",
    "collocations": ["obsequious manner", "obsequious behavior"],
    "upgradeModule": {
      "simpleSentence": "The waiter was too polite and trying too hard to please.",
      "targetSlot": "too polite and trying too hard to please",
      "academicOptions": [
        { "text": "obsequious manner", "nuance": "Thái độ khúm núm, sẵn lòng phục tùng thái quá để lấy lòng.", "formalityScore": 9 },
        { "text": "servile", "nuance": "Nô lệ, thấp hèn.", "formalityScore": 8 },
        { "text": "fawning", "nuance": "Nịnh hót một cách đáng ghét.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "sau/theo sau (after)", "relatedWords": [] },
      "root": { "text": "sequi-", "meaning": "theo (to follow)", "relatedWords": [{ "word": "sequence", "meaning": "trình tự" }, { "word": "consequence", "meaning": "hệ quả" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v055",
    "word": "PERNICIOUS",
    "ipa": "pərˈnɪʃəs",
    "elo": 1470,
    "level": "expert",
    "scenario": "Lướt mạng xã hội trước khi ngủ có thể là thói quen PERNICIOUS, làm giấc ngủ kém đi mà mình không nhận ra.",
    "translationHint": "Độc hại, nguy hiểm ngầm",
    "collocations": ["pernicious habit", "pernicious effect"],
    "upgradeModule": {
      "simpleSentence": "This trend has a very harmful effect on children.",
      "targetSlot": "harmful effect",
      "academicOptions": [
        { "text": "pernicious influence", "nuance": "Sự ảnh hưởng độc hại, lây lan âm thầm và gây hậu quả nghiêm trọng.", "formalityScore": 10 },
        { "text": "detrimental", "nuance": "Có hại (thông dụng hơn).", "formalityScore": 8 },
        { "text": "malignant", "nuance": "Hiểm ác, ác tính.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "neci/nex-", "meaning": "cái chết/hủy diệt (death/destruction)", "relatedWords": [{ "word": "internecine", "meaning": "đồ sát lẫn nhau" }, { "word": "innocent", "meaning": "vô tội (không làm hại ai)" }] },
      "suffix": { "text": "-ious", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v056",
    "word": "QUIXOTIC",
    "ipa": "kwɪkˈsɒtɪk",
    "elo": 1480,
    "level": "expert",
    "scenario": "Kế hoạch tự học ba ngoại ngữ trong một tháng nghe QUIXOTIC, nên tôi khuyên bạn đặt mục tiêu nhỏ hơn.",
    "translationHint": "Viển vông, không thực tế",
    "collocations": ["quixotic plan", "quixotic dream"],
    "upgradeModule": {
      "simpleSentence": "Building a city on Mars is an unrealistic dream.",
      "targetSlot": "unrealistic dream",
      "academicOptions": [
        { "text": "quixotic quest", "nuance": "Một cuộc hành trình hào hiệp nhưng hoàn toàn phi thực tế.", "formalityScore": 9 },
        { "text": "idealistic", "nuance": "Lý tưởng hóa.", "formalityScore": 7 },
        { "text": "visionary", "nuance": "Tầm nhìn xa trông rộng (nghĩa tích cực).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "Quixote-", "meaning": "nhân vật Don Quixote (người hay ảo tưởng mình là hiệp sĩ chống lại cối xay gió)", "relatedWords": [] }
    }
  },
  {
    "id": "v057",
    "word": "RISIBLE",
    "ipa": "ˈrɪzəbl",
    "elo": 1400,
    "level": "expert",
    "scenario": "Lý do cậu ấy đưa ra nghe RISIBLE đến mức cả lớp bật cười, nhưng không ai nói gì thêm.",
    "translationHint": "Đáng cười, lố bịch",
    "collocations": ["risible excuse", "risible claim"],
    "upgradeModule": {
      "simpleSentence": "The amount of money they offered was laughable.",
      "targetSlot": "laughable",
      "academicOptions": [
        { "text": "risible excuse", "nuance": "Lời xin lỗi nực cười, lố bịch đến mức không thể tin được.", "formalityScore": 9 },
        { "text": "ludicrous", "nuance": "Lố lăng, nực cười.", "formalityScore": 9 },
        { "text": "farcical", "nuance": "Mang tính kịch hài, lố bịch.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "rid/ris-", "meaning": "cười (to laugh)", "relatedWords": [{ "word": "ridiculous", "meaning": "nực cười" }, { "word": "deride", "meaning": "chế nhạo" }] },
      "suffix": { "text": "-ible", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v058",
    "word": "SYCOPHANT",
    "ipa": "ˈsɪkəfənt",
    "elo": 1490,
    "level": "expert",
    "scenario": "Trong công ty có một SYCOPHANT lúc nào cũng khen sếp, nên đồng nghiệp thường không tin lời anh ta.",
    "translationHint": "Kẻ nịnh hót",
    "collocations": ["a sycophant", "a workplace sycophant"],
    "upgradeModule": {
      "simpleSentence": "He is a person who praises powerful people to get advantage.",
      "targetSlot": "person who praises powerful people",
      "academicOptions": [
        { "text": "office sycophant", "nuance": "Kẻ nịnh hót chốn công sở nhằm trục lợi cá nhân.", "formalityScore": 9 },
        { "text": "yes-man", "nuance": "Kẻ luôn đồng ý (thông tục).", "formalityScore": 5 },
        { "text": "toady", "nuance": "Kẻ bợ đỡ hèn hạ.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "syko-", "meaning": "quả sung (fig)", "relatedWords": [] },
      "suffix": { "text": "-phantes", "meaning": "người chỉ ra (shower - nguồn gốc từ việc chỉ điểm những người buôn lậu sung trái phép)", "relatedWords": [] }
    }
  },
  {
    "id": "v059",
    "word": "VITRIOLIC",
    "ipa": "vɪtriˈɒlɪk",
    "elo": 1460,
    "level": "expert",
    "scenario": "Bình luận VITRIOLIC dưới bài viết của cô làm cô buồn cả tuần, dù nội dung chỉ là chia sẻ cách nấu ăn.",
    "translationHint": "Châm chọc, cay độc",
    "collocations": ["vitriolic comments", "vitriolic criticism"],
    "upgradeModule": {
      "simpleSentence": "The politician made a very mean attack on his opponent.",
      "targetSlot": "very mean attack",
      "academicOptions": [
        { "text": "vitriolic criticism", "nuance": "Sự chỉ trích cực kỳ cay nghiệt, có tính chất 'ăn mòn' tinh thần.", "formalityScore": 9 },
        { "text": "scathing", "nuance": "Gay gắt, nảy lửa.", "formalityScore": 8 },
        { "text": "acerbic", "nuance": "Chua cay, sắc sảo.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vitriol-", "meaning": "axit sunfuric/dầu bóng (oil of vitriol - thứ có tính ăn mòn cực mạnh)", "relatedWords": [{ "word": "vitriol", "meaning": "lời lẽ cay độc" }] },
      "suffix": { "text": "-ic", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v060",
    "word": "ABSTRUSE",
    "ipa": "æbˈstruːs",
    "elo": 1490,
    "level": "expert",
    "scenario": "Bài giảng về lý thuyết tập hợp hôm nay ABSTRUSE quá, cả lớp nghe xong vẫn chưa hiểu ý thầy.",
    "translationHint": "Thâm thúy, khó hiểu",
    "collocations": ["abstruse theory", "abstruse topic"],
    "upgradeModule": {
      "simpleSentence": "This philosophy book is too difficult for me.",
      "targetSlot": "too difficult",
      "academicOptions": [
        { "text": "abstruse arguments", "nuance": "Những lập luận cực kỳ khó hiểu vì sự sâu xa và phức tạp của chúng.", "formalityScore": 10 },
        { "text": "esoteric", "nuance": "Chuyên sâu, ít người hiểu.", "formalityScore": 9 },
        { "text": "recondite", "nuance": "Ít được biết đến, khó nắm bắt.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "xa rời (away)", "relatedWords": [] },
      "root": { "text": "trud/trus-", "meaning": "đẩy (to push - nghĩa là bị đẩy ra khỏi tầm hiểu biết thông thường)", "relatedWords": [{ "word": "intrude", "meaning": "xâm phạm" }, { "word": "extrude", "meaning": "ép ra" }] }
    }
  },

  // === BEGINNER (ELO 800–950) ===
  {
    "id": "v061",
    "word": "ANXIOUS",
    "ipa": "ˈæŋkʃəs",
    "elo": 810,
    "level": "beginner",
    "scenario": "Trước buổi phỏng vấn, Linh cảm thấy ANXIOUS, cứ kiểm tra lại hồ sơ ba bốn lần.",
    "translationHint": "Lo lắng, bồn chồn",
    "collocations": ["feel anxious", "anxious about"],
    "upgradeModule": {
      "simpleSentence": "I am very worried about the exam.",
      "targetSlot": "very worried",
      "academicOptions": [
        { "text": "deeply anxious", "nuance": "Sự lo âu sâu sắc, thường đi kèm cảm giác bất an về kết quả.", "formalityScore": 8 },
        { "text": "apprehensive", "nuance": "E sợ điều gì đó xấu sắp xảy ra.", "formalityScore": 9 },
        { "text": "uneasy", "nuance": "Cảm giác bứt rứt, không yên lòng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ang/anx-", "meaning": "bóp nghẹt/siết chặt (choke/squeeze)", "relatedWords": [{ "word": "anger", "meaning": "cơn giận" }, { "word": "anguish", "meaning": "đau khổ tột cùng" }, { "word": "angina", "meaning": "đau thắt ngực" }] },
      "suffix": { "text": "-ious", "meaning": "có tính chất/đầy rẫy", "relatedWords": [] }
    }
  },
  {
    "id": "v062",
    "word": "BLUNT",
    "ipa": "blʌnt",
    "elo": 820,
    "level": "beginner",
    "scenario": "Anh Đức góp ý rất BLUNT: anh nói thẳng rằng bản thiết kế chưa đạt và cần làm lại từ đầu.",
    "translationHint": "Thẳng thắn đến mức thô lỗ",
    "collocations": ["blunt honesty", "blunt answer"],
    "upgradeModule": {
      "simpleSentence": "He was very honest and told me the truth.",
      "targetSlot": "very honest",
      "academicOptions": [
        { "text": "blunt assessment", "nuance": "Đánh giá thẳng tuột, không hề kiêng nể hay nói giảm nói tránh.", "formalityScore": 8 },
        { "text": "candid", "nuance": "Thẳng thắn, chân thành (mang nghĩa tích cực hơn).", "formalityScore": 7 },
        { "text": "forthright", "nuance": "Bộc trực, thẳng thắn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "blunt", "meaning": "mòn/cùn (không sắc bén - ám chỉ cách nói chuyện không 'gọt giũa')", "relatedWords": [{ "word": "bluntness", "meaning": "sự cùn/thẳng thừng" }] }
    }
  },
  {
    "id": "v063",
    "word": "CAUTIOUS",
    "ipa": "ˈkɔːʃəs",
    "elo": 815,
    "level": "beginner",
    "scenario": "Khi mua hàng trên mạng, bạn nên CAUTIOUS với người bán giá rẻ bất thường và đòi chuyển khoản trước.",
    "translationHint": "Thận trọng, cẩn thận",
    "collocations": ["stay cautious", "cautious approach"],
    "upgradeModule": {
      "simpleSentence": "The driver was very careful on the icy road.",
      "targetSlot": "very careful",
      "academicOptions": [
        { "text": "cautious approach", "nuance": "Cách tiếp cận thận trọng để tránh rủi ro tiềm ẩn.", "formalityScore": 9 },
        { "text": "prudent", "nuance": "Khôn ngoan, thận trọng (thiên về quản lý tài chính/quyết định).", "formalityScore": 10 },
        { "text": "circumspect", "nuance": "Cẩn thận bằng cách xem xét mọi khía cạnh xung quanh.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "caut-", "meaning": "chăm sóc/chú ý (care/heed)", "relatedWords": [{ "word": "caution", "meaning": "sự thận trọng" }, { "word": "precaution", "meaning": "biện pháp phòng ngừa" }] },
      "suffix": { "text": "-ious", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v064",
    "word": "DEMAND",
    "ipa": "dɪˈmɑːnd",
    "elo": 830,
    "level": "beginner",
    "scenario": "Khách hàng DEMAND được giảm giá và giao hàng trong hôm nay, dù đơn đã được xác nhận từ trước.",
    "translationHint": "Yêu cầu, đòi hỏi",
    "collocations": ["demand payment", "demand an explanation"],
    "upgradeModule": {
      "simpleSentence": "The boss asked for the report immediately.",
      "targetSlot": "asked for",
      "academicOptions": [
        { "text": "demand accountability", "nuance": "Đòi hỏi trách nhiệm giải trình một cách quyết liệt.", "formalityScore": 9 },
        { "text": "insist on", "nuance": "Khăng khăng đòi hỏi điều gì đó.", "formalityScore": 7 },
        { "text": "require", "nuance": "Yêu cầu (mang tính quy định/kỹ thuật hơn).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn/xuống (completely/down)", "relatedWords": [] },
      "root": { "text": "mand-", "meaning": "giao phó/đặt hàng (order/entrust)", "relatedWords": [{ "word": "mandatory", "meaning": "bắt buộc" }, { "word": "command", "meaning": "lệnh" }, { "word": "mandate", "meaning": "ủy thác" }] }
    }
  },
  {
    "id": "v065",
    "word": "EFFICIENT",
    "ipa": "ɪˈfɪʃnt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Lập danh sách công việc theo thứ tự ưu tiên là cách EFFICIENT để làm xong bài tập trong một buổi tối.",
    "translationHint": "Hiệu quả, năng suất",
    "collocations": ["efficient method", "efficient use"],
    "upgradeModule": {
      "simpleSentence": "We need a faster way to finish the project.",
      "targetSlot": "faster way",
      "academicOptions": [
        { "text": "efficient methodology", "nuance": "Phương pháp luận tối ưu hóa thời gian và nguồn lực.", "formalityScore": 9 },
        { "text": "streamlined process", "nuance": "Quy trình được tinh gọn để tăng hiệu quả.", "formalityScore": 8 },
        { "text": "cost-effective", "nuance": "Hiệu quả về mặt chi phí.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex/ef-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "fic/fac-", "meaning": "làm (to do/make)", "relatedWords": [{ "word": "fiction", "meaning": "hư cấu (thứ được tạo ra)" }, { "word": "deficient", "meaning": "thiếu hụt (làm không đủ)" }] },
      "suffix": { "text": "-ient", "meaning": "hậu tố tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v066",
    "word": "FLEXIBLE",
    "ipa": "ˈfleksəbl",
    "elo": 835,
    "level": "beginner",
    "scenario": "Công ty cho phép nhân viên làm việc FLEXIBLE: có thể đến văn phòng sớm hoặc làm ở nhà vào buổi chiều.",
    "translationHint": "Linh hoạt, dễ thích nghi",
    "collocations": ["flexible schedule", "flexible working hours"],
    "upgradeModule": {
      "simpleSentence": "The rules are not strict.",
      "targetSlot": "not strict",
      "academicOptions": [
        { "text": "flexible framework", "nuance": "Một khung làm việc có thể điều chỉnh tùy theo tình huống.", "formalityScore": 9 },
        { "text": "adaptable", "nuance": "Có khả năng thích nghi tốt (thường dùng cho người).", "formalityScore": 8 },
        { "text": "malleable", "nuance": "Dễ bị uốn nắn, thay đổi (nghĩa bóng).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "flect/flex-", "meaning": "uốn cong (to bend)", "relatedWords": [{ "word": "reflect", "meaning": "phản chiếu (cong lại)" }, { "word": "deflect", "meaning": "làm chệch hướng" }, { "word": "inflection", "meaning": "biến điệu" }] },
      "suffix": { "text": "-ible", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v067",
    "word": "GENUINE",
    "ipa": "ˈdʒenjuɪn",
    "elo": 845,
    "level": "beginner",
    "scenario": "Lời xin lỗi của anh ấy nghe rất GENUINE, không giống kiểu nói cho qua chuyện, nên tôi bỏ qua.",
    "translationHint": "Thật thà, chân thành",
    "collocations": ["genuine smile", "genuine interest"],
    "upgradeModule": {
      "simpleSentence": "Is this a real diamond?",
      "targetSlot": "real",
      "academicOptions": [
        { "text": "genuine article", "nuance": "Hàng thật, chính hãng (không phải đồ giả).", "formalityScore": 9 },
        { "text": "authentic", "nuance": "Xác thực, có nguồn gốc đáng tin cậy.", "formalityScore": 9 },
        { "text": "sincere", "nuance": "Chân thành (dùng cho cảm xúc/lời nói).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gen-", "meaning": "sinh ra/gốc gác (birth/race)", "relatedWords": [{ "word": "generate", "meaning": "tạo ra" }, { "word": "gender", "meaning": "giới tính" }, { "word": "genealogy", "meaning": "gia phả" }] },
      "suffix": { "text": "-ine", "meaning": "thuộc về/có tính chất", "relatedWords": [{ "word": "divine", "meaning": "thần thánh" }] }
    }
  },
  {
    "id": "v068",
    "word": "HESITATE",
    "ipa": "ˈhezɪteɪt",
    "elo": 830,
    "level": "beginner",
    "scenario": "Nếu có cơ hội học bổng, đừng HESITATE khi nộp hồ sơ, vì càng chần chừ thì càng dễ lỡ hạn.",
    "translationHint": "Do dự, ngập ngừng",
    "collocations": ["hesitate to ask", "not hesitate to"],
    "upgradeModule": {
      "simpleSentence": "Don't stop and wait, just do it.",
      "targetSlot": "stop and wait",
      "academicOptions": [
        { "text": "without hesitation", "nuance": "Làm một cách dứt khoát, không chần chừ.", "formalityScore": 8 },
        { "text": "waver", "nuance": "Dao động, không kiên định giữa các lựa chọn.", "formalityScore": 9 },
        { "text": "vacillate", "nuance": "Lưỡng lự, thay đổi ý kiến liên tục.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hes/her-", "meaning": "dính chặt/mắc kẹt (to stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính vào" }, { "word": "coherent", "meaning": "mạch lạc (dính kết nhau)" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v069",
    "word": "IMPACT",
    "ipa": "ˈɪmpækt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Chương trình tình nguyện mùa hè này có IMPACT lớn đến các em học sinh vùng cao, nhiều em đọc viết tốt hơn.",
    "translationHint": "Tác động, ảnh hưởng mạnh",
    "collocations": ["have an impact", "positive impact"],
    "upgradeModule": {
      "simpleSentence": "His music had a big effect on many people.",
      "targetSlot": "big effect",
      "academicOptions": [
        { "text": "profound impact", "nuance": "Tác động sâu sắc, làm thay đổi căn bản vấn đề.", "formalityScore": 9 },
        { "text": "significant influence", "nuance": "Ảnh hưởng đáng kể.", "formalityScore": 8 },
        { "text": "repercussion", "nuance": "Hệ quả, tác động ngược lại (thường là xấu).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "im-", "meaning": "vào trong (into/on)", "relatedWords": [] },
      "root": { "text": "pact-", "meaning": "đóng chặt/thỏa thuận (fastened/driven)", "relatedWords": [{ "word": "pact", "meaning": "hiệp ước" }, { "word": "compact", "meaning": "nhỏ gọn/nén chặt" }] }
    }
  },
  {
    "id": "v070",
    "word": "JUSTIFY",
    "ipa": "ˈdʒʌstɪfaɪ",
    "elo": 850,
    "level": "beginner",
    "scenario": "Bạn không cần JUSTIFY lý do nghỉ phép ngắn ngày, chỉ cần báo trước cho trưởng nhóm là được.",
    "translationHint": "Biện minh, thanh minh",
    "collocations": ["justify the decision", "justify the cost"],
    "upgradeModule": {
      "simpleSentence": "Can you give a reason for your behavior?",
      "targetSlot": "give a reason for",
      "academicOptions": [
        { "text": "justify the expenditure", "nuance": "Chứng minh sự chi tiêu là hợp lý và cần thiết.", "formalityScore": 9 },
        { "text": "legitimize", "nuance": "Hợp pháp hóa, làm cho chính đáng.", "formalityScore": 10 },
        { "text": "rationalize", "nuance": "Hợp lý hóa (đôi khi mang nghĩa tự huyễn hoặc).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "jus-", "meaning": "luật/đúng đắn (law/right)", "relatedWords": [{ "word": "justice", "meaning": "công lý" }, { "word": "injury", "meaning": "chấn thương (làm sai luật tự nhiên)" }] },
      "suffix": { "text": "-fy", "meaning": "làm cho (to make)", "relatedWords": [{ "word": "simplify", "meaning": "đơn giản hóa" }, { "word": "clarify", "meaning": "làm rõ" }] }
    }
  },
  {
    "id": "v071",
    "word": "KEEN",
    "ipa": "kiːn",
    "elo": 835,
    "level": "beginner",
    "scenario": "Lan rất KEEN tham gia câu lạc bộ đọc sách, tuần nào cũng đến sớm để chuẩn bị bài thảo luận.",
    "translationHint": "Hăng hái, nhiệt tình",
    "collocations": ["keen to learn", "keen interest"],
    "upgradeModule": {
      "simpleSentence": "He is very interested in learning English.",
      "targetSlot": "very interested",
      "academicOptions": [
        { "text": "keen interest", "nuance": "Sự quan tâm cực kỳ mãnh liệt và sắc bén.", "formalityScore": 7 },
        { "text": "enthusiastic", "nuance": "Nhiệt tình, hăng hái.", "formalityScore": 8 },
        { "text": "avid", "nuance": "Khao khát, say mê (thường dùng cho sở thích).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "keen", "meaning": "sắc bén (sharp - ám chỉ trí tuệ hoặc giác quan sắc sảo)", "relatedWords": [{ "word": "keenness", "meaning": "sự sắc bén" }] }
    }
  },
  {
    "id": "v072",
    "word": "LOGICAL",
    "ipa": "ˈlɒdʒɪkl",
    "elo": 840,
    "level": "beginner",
    "scenario": "Thầy yêu cầu mỗi bước giải toán phải LOGICAL, từ giả thiết đến kết luận đều có lý do rõ ràng.",
    "translationHint": "Hợp lý, theo logic",
    "collocations": ["logical order", "logical explanation"],
    "upgradeModule": {
      "simpleSentence": "The conclusion was based on facts.",
      "targetSlot": "based on facts",
      "academicOptions": [
        { "text": "logical progression", "nuance": "Một chuỗi diễn tiến hợp lý, bước sau dựa trên bước trước.", "formalityScore": 9 },
        { "text": "rational", "nuance": "Dựa trên lý trí.", "formalityScore": 8 },
        { "text": "coherent", "nuance": "Mạch lạc, kết nối chặt chẽ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "log-", "meaning": "lời nói/lý lẽ (word/reason)", "relatedWords": [{ "word": "dialogue", "meaning": "đối thoại" }, { "word": "logarithm", "meaning": "logarit" }, { "word": "apology", "meaning": "lời xin lỗi" }] },
      "suffix": { "text": "-ical", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v073",
    "word": "MASSIVE",
    "ipa": "ˈmæsɪv",
    "elo": 820,
    "level": "beginner",
    "scenario": "Thành phố này có một khu chợ MASSIVE, trải dài cả mấy con phố với hàng nghìn gian hàng.",
    "translationHint": "Khổng lồ, to lớn",
    "collocations": ["massive crowd", "massive change"],
    "upgradeModule": {
      "simpleSentence": "There was a very big explosion.",
      "targetSlot": "very big",
      "academicOptions": [
        { "text": "massive scale", "nuance": "Quy mô cực kỳ lớn, mang tính vĩ mô.", "formalityScore": 9 },
        { "text": "enormous", "nuance": "To lớn, khổng lồ.", "formalityScore": 7 },
        { "text": "colossal", "nuance": "Cực kỳ vĩ đại (như những bức tượng khổng lồ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mass-", "meaning": "khối/đám đông (lump/crowd)", "relatedWords": [{ "word": "mass", "meaning": "khối lượng" }, { "word": "amass", "meaning": "tích lũy" }] },
      "suffix": { "text": "-ive", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v074",
    "word": "NEGLECT",
    "ipa": "nɪˈɡlekt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Vì quá bận học cho kỳ thi, em đã NEGLECT việc tập thể dục và ăn uống đều đặn.",
    "translationHint": "Bỏ bê, xao nhãng",
    "collocations": ["neglect health", "neglect responsibilities"],
    "upgradeModule": {
      "simpleSentence": "He didn't pay attention to his duties.",
      "targetSlot": "didn't pay attention to",
      "academicOptions": [
        { "text": "neglect obligations", "nuance": "Bỏ bê các nghĩa vụ bắt buộc.", "formalityScore": 9 },
        { "text": "disregard", "nuance": "Coi thường, không thèm để ý đến.", "formalityScore": 8 },
        { "text": "overlook", "nuance": "Vô tình bỏ sót.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "neg-", "meaning": "không (not)", "relatedWords": [{ "word": "negative", "meaning": "tiêu cực" }] },
      "root": { "text": "leg-", "meaning": "chọn/thu thập (to pick up/choose)", "relatedWords": [{ "word": "select", "meaning": "lựa chọn" }, { "word": "eligible", "meaning": "đủ tư cách (được chọn)" }] }
    }
  },
  {
    "id": "v075",
    "word": "OBVIOUS",
    "ipa": "ˈɒbviəs",
    "elo": 815,
    "level": "beginner",
    "scenario": "Lỗi chính tả trong tiêu đề là OBVIOUS, ai xem qua cũng thấy ngay, nên cả nhóm sửa lại liền.",
    "translationHint": "Rõ ràng, hiển nhiên",
    "collocations": ["an obvious answer", "obvious mistake"],
    "upgradeModule": {
      "simpleSentence": "The answer is very easy to see.",
      "targetSlot": "easy to see",
      "academicOptions": [
        { "text": "it is glaringly obvious", "nuance": "Rõ ràng một cách chói mắt, không thể chối cãi.", "formalityScore": 8 },
        { "text": "evident", "nuance": "Hiển nhiên qua bằng chứng.", "formalityScore": 9 },
        { "text": "manifest", "nuance": "Lộ rõ, biểu hiện rõ ràng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "đối diện/ngang qua (against/in front of)", "relatedWords": [] },
      "root": { "text": "via-", "meaning": "con đường (way)", "relatedWords": [{ "word": "via", "meaning": "thông qua" }, { "word": "deviate", "meaning": "chệch đường" }, { "word": "trivial", "meaning": "tầm thường (nơi ngã ba đường)" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v076",
    "word": "PERSISTENT",
    "ipa": "pəˈsɪstənt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Nhà trường nhắc đóng học phí rất PERSISTENT, dù phụ huynh đã thanh toán từ tuần trước.",
    "translationHint": "Kiên trì, dai dẳng",
    "collocations": ["persistent effort", "persistent problem"],
    "upgradeModule": {
      "simpleSentence": "He kept trying until he won.",
      "targetSlot": "kept trying",
      "academicOptions": [
        { "text": "persistent effort", "nuance": "Nỗ lực bền bỉ bất chấp khó khăn kéo dài.", "formalityScore": 9 },
        { "text": "tenacious", "nuance": "Ngoan cường, bám trụ (như keo dính).", "formalityScore": 10 },
        { "text": "relentless", "nuance": "Không ngừng nghỉ, không nao núng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "xuyên suốt/hoàn toàn (throughout)", "relatedWords": [{ "word": "perfect", "meaning": "hoàn hảo" }] },
      "root": { "text": "sist-", "meaning": "đứng (to stand)", "relatedWords": [{ "word": "resist", "meaning": "chống lại (đứng ngược lại)" }, { "word": "assist", "meaning": "hỗ trợ (đứng cạnh)" }, { "word": "exist", "meaning": "tồn tại (đứng ra ngoài)" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v077",
    "word": "RELEVANT",
    "ipa": "ˈreləvənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Khi làm bài nghiên cứu, bạn chỉ nên trích những số liệu RELEVANT đến câu hỏi chính, bỏ phần còn lại.",
    "translationHint": "Liên quan, phù hợp",
    "collocations": ["relevant information", "highly relevant"],
    "upgradeModule": {
      "simpleSentence": "This information is connected to our topic.",
      "targetSlot": "connected to",
      "academicOptions": [
        { "text": "highly relevant", "nuance": "Liên quan mật thiết đến vấn đề đang thảo luận.", "formalityScore": 9 },
        { "text": "pertinent", "nuance": "Đúng trọng tâm, liên quan trực tiếp.", "formalityScore": 10 },
        { "text": "applicable", "nuance": "Có thể áp dụng được.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lần nữa/ngược lại", "relatedWords": [] },
      "root": { "text": "lev-", "meaning": "nâng lên (to raise)", "relatedWords": [{ "word": "elevate", "meaning": "nâng cao" }, { "word": "alleviate", "meaning": "làm nhẹ bớt" }, { "word": "levitate", "meaning": "bay bổng" }] },
      "suffix": { "text": "-ant", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v078",
    "word": "SIGNIFICANT",
    "ipa": "sɪɡˈnɪfɪkənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Việc luyện nói mỗi ngày đã mang lại tiến bộ SIGNIFICANT cho Hải trong vòng ba tháng.",
    "translationHint": "Quan trọng, đáng kể",
    "collocations": ["significant progress", "significant change"],
    "upgradeModule": {
      "simpleSentence": "There is a big difference between the two products.",
      "targetSlot": "big difference",
      "academicOptions": [
        { "text": "significant shift", "nuance": "Một sự thay đổi lớn và mang tính bước ngoặt.", "formalityScore": 9 },
        { "text": "substantial", "nuance": "Đáng kể (về lượng hoặc giá trị).", "formalityScore": 8 },
        { "text": "momentous", "nuance": "Quan trọng, có ý nghĩa lịch sử.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sign-", "meaning": "dấu hiệu/đánh dấu (mark)", "relatedWords": [{ "word": "signal", "meaning": "tín hiệu" }, { "word": "design", "meaning": "thiết kế (đánh dấu ra)" }] },
      "suffix": { "text": "fic/fac-", "meaning": "làm (to make)", "relatedWords": [] }
    }
  },
  {
    "id": "v079",
    "word": "TOLERATE",
    "ipa": "ˈtɒləreɪt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Làm việc trong team có thể gặp nhiều người khác tính, nhưng bạn không nên TOLERATE sự thiếu tôn trọng.",
    "translationHint": "Tha thứ, chịu đựng",
    "collocations": ["tolerate unfair treatment", "tolerate disrespect"],
    "upgradeModule": {
      "simpleSentence": "I can't put up with his bad temper anymore.",
      "targetSlot": "put up with",
      "academicOptions": [
        { "text": "zero tolerance policy", "nuance": "Chính sách không khoan nhượng đối với sai phạm.", "formalityScore": 10 },
        { "text": "endure", "nuance": "Cam chịu, chịu đựng gian khổ.", "formalityScore": 8 },
        { "text": "brook", "nuance": "Chịu đựng (thường dùng trong câu phủ định, rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "toler-", "meaning": "chịu đựng/gánh vác (to bear/endure)", "relatedWords": [{ "word": "tolerable", "meaning": "có thể chịu được" }, { "word": "intolerant", "meaning": "không khoan dung" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v080",
    "word": "UTILIZE",
    "ipa": "ˈjuːtɪlaɪz",
    "elo": 860,
    "level": "beginner",
    "scenario": "Thư viện trường mở cửa đến tối, sinh viên nên UTILIZE không gian này để ôn bài theo nhóm.",
    "translationHint": "Sử dụng, tận dụng",
    "collocations": ["utilize resources", "utilize the space"],
    "upgradeModule": {
      "simpleSentence": "We should use all the available tools.",
      "targetSlot": "use",
      "academicOptions": [
        { "text": "utilize resources effectively", "nuance": "Tận dụng nguồn lực một cách có chiến lược và hiệu quả.", "formalityScore": 9 },
        { "text": "employ", "nuance": "Sử dụng, thuê mướn.", "formalityScore": 7 },
        { "text": "harness", "nuance": "Khai thác sức mạnh (thường dùng cho năng lượng/tiềm năng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "uti-", "meaning": "sử dụng (to use)", "relatedWords": [{ "word": "utility", "meaning": "tiện ích" }, { "word": "usury", "meaning": "cho vay nặng lãi (dùng tiền sai cách)" }] },
      "suffix": { "text": "-ize", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v081",
    "word": "VALID",
    "ipa": "ˈvælɪd",
    "elo": 840,
    "level": "beginner",
    "scenario": "Vé của bạn vẫn VALID đến hết tháng này, nên bạn có thể đổi lịch chiếu phim mà không mất phí.",
    "translationHint": "Hợp lệ, có cơ sở",
    "collocations": ["valid ticket", "valid reason"],
    "upgradeModule": {
      "simpleSentence": "Is your ticket still good for today?",
      "targetSlot": "good",
      "academicOptions": [
        { "text": "valid concern", "nuance": "Mối quan ngại chính đáng và có cơ sở.", "formalityScore": 8 },
        { "text": "legitimate", "nuance": "Hợp pháp, chính đáng.", "formalityScore": 9 },
        { "text": "sound", "nuance": "Vững chãi, có lập luận chặt chẽ (sound logic).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (strong/worth)", "relatedWords": [{ "word": "value", "meaning": "giá trị" }, { "word": "prevalent", "meaning": "phổ biến (mạnh vượt trội)" }, { "word": "valor", "meaning": "sự dũng cảm" }] }
    }
  },
  {
    "id": "v082",
    "word": "WILLING",
    "ipa": "ˈwɪlɪŋ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Anh Quân WILLING giúp các bạn trẻ chuẩn bị phỏng vấn, còn sắp xếp cả thời gian buổi tối.",
    "translationHint": "Sẵn lòng, tự nguyện",
    "collocations": ["willing to help", "willing to learn"],
    "upgradeModule": {
      "simpleSentence": "Are you ready to help us?",
      "targetSlot": "ready",
      "academicOptions": [
        { "text": "willingness to learn", "nuance": "Sự sẵn lòng học hỏi (một đức tính quý báu).", "formalityScore": 7 },
        { "text": "amenable", "nuance": "Dễ bảo, sẵn lòng tuân theo.", "formalityScore": 9 },
        { "text": "inclined", "nuance": "Có xu hướng muốn làm gì đó.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "will-", "meaning": "ý muốn (desire/will)", "relatedWords": [{ "word": "willpower", "meaning": "nghị lực" }] },
      "suffix": { "text": "-ing", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v083",
    "word": "ABSTRACT",
    "ipa": "ˈæbstrækt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Bức tranh này rất ABSTRACT, chỉ có các mảng màu và đường nét, nên mỗi người có thể hiểu một cách.",
    "translationHint": "Trừu tượng",
    "collocations": ["abstract idea", "abstract art"],
    "upgradeModule": {
      "simpleSentence": "The idea is not clear and hard to understand.",
      "targetSlot": "not clear and hard to understand",
      "academicOptions": [
        { "text": "abstract concept", "nuance": "Khái niệm trừu tượng, không thể cầm nắm hay quan sát trực tiếp.", "formalityScore": 9 },
        { "text": "theoretical", "nuance": "Mang tính lý thuyết.", "formalityScore": 8 },
        { "text": "intangible", "nuance": "Vô hình, không thể chạm vào.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "xa/từ (away)", "relatedWords": [] },
      "root": { "text": "tract-", "meaning": "kéo (to pull - kéo ra khỏi thực tế cụ thể)", "relatedWords": [{ "word": "attract", "meaning": "thu hút" }, { "word": "extract", "meaning": "chiết xuất" }, { "word": "distract", "meaning": "làm xao nhãng" }] }
    }
  },
  {
    "id": "v084",
    "word": "BENEFIT",
    "ipa": "ˈbenɪfɪt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Công ty cung cấp nhiều BENEFIT cho nhân viên như bảo hiểm sức khỏe, hỗ trợ tiền ăn trưa và gói học tập.",
    "translationHint": "Lợi ích, phúc lợi",
    "collocations": ["employee benefits", "health benefits"],
    "upgradeModule": {
      "simpleSentence": "Exercising is good for your health.",
      "targetSlot": "good for",
      "academicOptions": [
        { "text": "reap the benefits", "nuance": "Gặt hái những thành quả/lợi ích tốt đẹp.", "formalityScore": 8 },
        { "text": "advantageous", "nuance": "Có lợi.", "formalityScore": 9 },
        { "text": "perk", "nuance": "Đặc quyền, lợi ích thêm (thông dụng trong công việc).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "bene-", "meaning": "tốt (well/good)", "relatedWords": [{ "word": "benevolent", "meaning": "nhân từ" }, { "word": "benediction", "meaning": "lời chúc phúc" }] },
      "root": { "text": "fit/fac-", "meaning": "làm (to do/make)", "relatedWords": [] }
    }
  },
  {
    "id": "v085",
    "word": "CONFIDENT",
    "ipa": "ˈkɒnfɪdənt",
    "elo": 835,
    "level": "beginner",
    "scenario": "Sau khi luyện thuyết trình ba lần, Minh CONFIDENT hơn hẳn và trả lời các câu hỏi rất trôi chảy.",
    "translationHint": "Tự tin",
    "collocations": ["confident speaker", "feel confident"],
    "upgradeModule": {
      "simpleSentence": "I am sure about my answer.",
      "targetSlot": "sure",
      "academicOptions": [
        { "text": "self-confident", "nuance": "Tự tin vào khả năng bản thân.", "formalityScore": 7 },
        { "text": "assured", "nuance": "Chắc chắn, quả quyết.", "formalityScore": 9 },
        { "text": "sanguine", "nuance": "Lạc quan, tự tin (thường dùng trong tình huống khó khăn).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn (thoroughly)", "relatedWords": [] },
      "root": { "text": "fid-", "meaning": "tin tưởng (to trust)", "relatedWords": [{ "word": "fidelity", "meaning": "sự trung thành" }, { "word": "infidel", "meaning": "kẻ ngoại đạo (không tin)" }, { "word": "diffident", "meaning": "thiếu tự tin" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v086",
    "word": "DIVERSE",
    "ipa": "daɪˈvɜːs",
    "elo": 865,
    "level": "beginner",
    "scenario": "Lớp học tiếng Anh của tôi có học viên DIVERSE về nghề nghiệp, từ bác sĩ đến nhân viên ngân hàng.",
    "translationHint": "Đa dạng",
    "collocations": ["diverse group", "diverse backgrounds"],
    "upgradeModule": {
      "simpleSentence": "The museum has many different kinds of paintings.",
      "targetSlot": "many different kinds of",
      "academicOptions": [
        { "text": "diverse range", "nuance": "Một phạm vi đa dạng, phong phú.", "formalityScore": 9 },
        { "text": "multifaceted", "nuance": "Nhiều mặt, nhiều khía cạnh.", "formalityScore": 10 },
        { "text": "varied", "nuance": "Thay đổi, đa dạng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "di-", "meaning": "tách ra (aside)", "relatedWords": [] },
      "root": { "text": "vers/vert-", "meaning": "xoay chuyển (to turn)", "relatedWords": [{ "word": "reverse", "meaning": "đảo ngược" }, { "word": "convert", "meaning": "chuyển đổi" }, { "word": "universe", "meaning": "vũ trụ (xoay thành một)" }] }
    }
  },
  {
    "id": "v087",
    "word": "EVIDENT",
    "ipa": "ˈevɪdənt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Sau một đêm thức trắng học bài, quầng thâm dưới mắt Hà rất EVIDENT, ai nhìn cũng biết cô thiếu ngủ.",
    "translationHint": "Rõ ràng, hiển nhiên",
    "collocations": ["evident from the results", "become evident"],
    "upgradeModule": {
      "simpleSentence": "It is clear that he is lying.",
      "targetSlot": "clear",
      "academicOptions": [
        { "text": "self-evident", "nuance": "Rõ ràng một cách tự thân, không cần chứng minh.", "formalityScore": 10 },
        { "text": "apparent", "nuance": "Rõ rệt (nhìn thấy được).", "formalityScore": 8 },
        { "text": "unmistakable", "nuance": "Không thể nhầm lẫn được.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "vid/vis-", "meaning": "nhìn thấy (to see)", "relatedWords": [{ "word": "video", "meaning": "video" }, { "word": "visit", "meaning": "thăm viếng" }, { "word": "provide", "meaning": "cung cấp (nhìn thấy trước)" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v088",
    "word": "FOCUS",
    "ipa": "ˈfəʊkəs",
    "elo": 820,
    "level": "beginner",
    "scenario": "Để FOCUS vào bài viết, Hương tắt thông báo điện thoại và đặt đồng hồ hẹn 25 phút.",
    "translationHint": "Tập trung",
    "collocations": ["focus on", "focus your attention"],
    "upgradeModule": {
      "simpleSentence": "You should pay more attention to your studies.",
      "targetSlot": "pay more attention to",
      "academicOptions": [
        { "text": "maintain focus", "nuance": "Duy trì sự tập trung cao độ.", "formalityScore": 8 },
        { "text": "concentrate", "nuance": "Tập trung tư tưởng/nguồn lực.", "formalityScore": 9 },
        { "text": "center on", "nuance": "Lấy cái gì làm trung tâm.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "focus", "meaning": "lò sưởi/điểm tụ (hearth - nơi cả gia đình tụ lại)", "relatedWords": [{ "word": "focal", "meaning": "thuộc tiêu điểm" }] }
    }
  },
  {
    "id": "v089",
    "word": "GENERATE",
    "ipa": "ˈdʒenəreɪt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Phần mềm này có thể GENERATE báo cáo tự động từ bảng số liệu, giúp nhân viên tiết kiệm hàng giờ làm việc.",
    "translationHint": "Tạo ra",
    "collocations": ["generate ideas", "generate revenue"],
    "upgradeModule": {
      "simpleSentence": "The wind can make electricity.",
      "targetSlot": "make",
      "academicOptions": [
        { "text": "generate revenue", "nuance": "Tạo ra doanh thu/lợi nhuận.", "formalityScore": 9 },
        { "text": "produce", "nuance": "Sản xuất, tạo ra sản phẩm.", "formalityScore": 7 },
        { "text": "spawn", "nuance": "Sản sinh ra hàng loạt (thường dùng cho tech/game).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gen-", "meaning": "sinh ra (birth/race)", "relatedWords": [{ "word": "genesis", "meaning": "sự khởi đầu" }, { "word": "indigenous", "meaning": "bản địa (sinh ra ở đó)" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v090",
    "word": "HIGHLIGHT",
    "ipa": "ˈhaɪlaɪt",
    "elo": 830,
    "level": "beginner",
    "scenario": "Điểm HIGHLIGHT của chuyến đi là buổi tối ngắm pháo hoa bên bờ sông cùng cả nhóm bạn.",
    "translationHint": "Điểm nhấn, nổi bật",
    "collocations": ["the highlight of", "a key highlight"],
    "upgradeModule": {
      "simpleSentence": "He pointed out the main problem.",
      "targetSlot": "pointed out",
      "academicOptions": [
        { "text": "highlight the issues", "nuance": "Làm nổi bật những vấn đề tồn đọng cần giải quyết.", "formalityScore": 8 },
        { "text": "underscore", "nuance": "Nhấn mạnh (gạch dưới).", "formalityScore": 9 },
        { "text": "accentuate", "nuance": "Làm cho nổi bật hơn, làm cho nhấn mạnh hơn.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "high-", "meaning": "cao/quan trọng", "relatedWords": [] },
      "root": { "text": "light-", "meaning": "ánh sáng (làm sáng rõ phần quan trọng)", "relatedWords": [] }
    }
  },

  // === INTERMEDIATE (ELO 950–1200) ===
  {
    "id": "v091",
    "word": "ADVOCATING",
    "ipa": "ˈædvəkeɪtɪŋ",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Trong buổi họp nhóm, chị ấy ADVOCATING cho việc dành thời gian học kỹ năng mới cho nhân viên thay vì chỉ làm việc theo kế hoạch cũ.",
    "translationHint": "Ủng hộ, vận động cho",
    "collocations": ["advocating for change", "advocating for a policy"],
    "upgradeModule": {
      "simpleSentence": "He is supporting the use of new technology.",
      "targetSlot": "supporting",
      "academicOptions": [
        { "text": "advocating for", "nuance": "Công khai ủng hộ hoặc vận động cho một chính sách/niềm tin.", "formalityScore": 9 },
        { "text": "championing", "nuance": "Đấu tranh, bảo vệ và thúc đẩy một ý tưởng nào đó như một hiệp sĩ.", "formalityScore": 10 },
        { "text": "promoting", "nuance": "Thúc đẩy, quảng bá.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới (to/towards)", "relatedWords": [] },
      "root": { "text": "voc-", "meaning": "gọi/tiếng nói (voice/call)", "relatedWords": [{ "word": "vocal", "meaning": "thuộc về giọng nói" }, { "word": "vocation", "meaning": "nghề nghiệp (tiếng gọi của con tim)" }, { "word": "evoke", "meaning": "gợi lên" }] }
    }
  },
  {
    "id": "v092",
    "word": "AMBIVALENT",
    "ipa": "æmˈbɪvələnt",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Sau khi nhận lời mời làm việc mới, tôi cảm thấy AMBIVALENT: vừa mừng vì lương cao hơn, vừa tiếc vì phải rời nhóm cũ đã gắn bó nhiều năm.",
    "translationHint": "Mâu thuẫn, vừa thích vừa ghét",
    "collocations": ["feel ambivalent about", "an ambivalent attitude"],
    "upgradeModule": {
      "simpleSentence": "I am not sure how I feel about the new rules.",
      "targetSlot": "not sure how I feel",
      "academicOptions": [
        { "text": "deeply ambivalent", "nuance": "Có những cảm xúc trái ngược mạnh mẽ cùng lúc về một vấn đề.", "formalityScore": 9 },
        { "text": "equivocal", "nuance": "Lập lờ, không rõ ràng (thường dùng cho thái độ/kết quả).", "formalityScore": 10 },
        { "text": "conflicted", "nuance": "Bị giằng xé giữa các lựa chọn.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ambi-", "meaning": "cả hai (both)", "relatedWords": [{ "word": "ambidextrous", "meaning": "thuận cả hai tay" }] },
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (worth/strong)", "relatedWords": [{ "word": "value", "meaning": "giá trị" }, { "word": "prevail", "meaning": "chiếm ưu thế" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v093",
    "word": "ANALOGOUS",
    "ipa": "əˈnæləɡəs",
    "elo": 1050,
    "level": "intermediate",
    "scenario": "Cách tổ chức các thư mục trong dự án này khá ANALOGOUS với cách sắp xếp sách trong thư viện, nên tôi nhanh chóng làm quen được.",
    "translationHint": "Tương tự, giống như",
    "collocations": ["analogous to", "an analogous situation"],
    "upgradeModule": {
      "simpleSentence": "The human brain is like a computer.",
      "targetSlot": "is like",
      "academicOptions": [
        { "text": "analogous to", "nuance": "Tương tự về chức năng hoặc cấu trúc dù bản chất khác nhau.", "formalityScore": 9 },
        { "text": "comparable to", "nuance": "Có thể so sánh được (về mức độ/tầm vóc).", "formalityScore": 8 },
        { "text": "akin to", "nuance": "Hơi giống như, có họ hàng với (thường dùng cho tính chất).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ana-", "meaning": "theo/dọc theo (according to)", "relatedWords": [] },
      "root": { "text": "log-", "meaning": "lý lẽ/tỉ lệ (proportion/reason)", "relatedWords": [{ "word": "logic", "meaning": "lý luận" }, { "word": "prologue", "meaning": "lời mở đầu" }] },
      "suffix": { "text": "-ous", "meaning": "có tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v094",
    "word": "ARTICULATE",
    "ipa": "ɑːˈtɪkjʊlət",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Bạn ấy rất ARTICULATE khi thuyết trình, mỗi ý đều được trình bày rõ ràng và mạch lạc, nên cả lớp dễ theo dõi bài nói.",
    "translationHint": "Diễn đạt lưu loát",
    "collocations": ["articulate speaker", "articulate its vision"],
    "upgradeModule": {
      "simpleSentence": "He is good at expressing his ideas.",
      "targetSlot": "expressing his ideas",
      "academicOptions": [
        { "text": "highly articulate", "nuance": "Có khả năng dùng từ ngữ chuẩn xác và mạch lạc để thuyết phục.", "formalityScore": 9 },
        { "text": "eloquent", "nuance": "Hùng biện, có sức hút khi nói.", "formalityScore": 9 },
        { "text": "well-spoken", "nuance": "Nói năng có văn hóa, dễ nghe.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "art-", "meaning": "khớp nối/nghệ thuật (joint/skill)", "relatedWords": [{ "word": "article", "meaning": "bài báo/khớp nối câu" }, { "word": "artifact", "meaning": "hiện vật" }] },
      "suffix": { "text": "-ate", "meaning": "động từ/tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v095",
    "word": "ASSERTIVE",
    "ipa": "əˈsɜːtɪv",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Trong buổi phỏng vấn, bạn nên ASSERTIVE khi nói về kinh nghiệm của mình, tức là nói rõ điều mình làm được và thể hiện sự tự tin.",
    "translationHint": "Quyết đoán, tự tin khẳng định",
    "collocations": ["assertive communication", "stay assertive"],
    "upgradeModule": {
      "simpleSentence": "You need to be confident and say what you want.",
      "targetSlot": "be confident and say what you want",
      "academicOptions": [
        { "text": "be more assertive", "nuance": "Thể hiện sự tự tin và quyết đoán mà không gây hấn.", "formalityScore": 8 },
        { "text": "authoritative", "nuance": "Có uy quyền, khiến người khác phải nghe theo.", "formalityScore": 10 },
        { "text": "decisive", "nuance": "Dứt khoát trong việc đưa ra lựa chọn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/as-", "meaning": "đến/hướng tới (to/towards)", "relatedWords": [] },
      "root": { "text": "sert-", "meaning": "đặt vào/ghép vào (to join/put)", "relatedWords": [{ "word": "insert", "meaning": "chèn vào" }, { "word": "desert", "meaning": "rời bỏ (không gắn kết nữa)" }, { "word": "series", "meaning": "chuỗi (các thứ nối nhau)" }] },
      "suffix": { "text": "-ive", "meaning": "có tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v096",
    "word": "BIASED",
    "ipa": "ˈbaɪəst",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Bài đánh giá này khá BIASED vì tác giả chỉ nêu ưu điểm của một sản phẩm mà bỏ qua những hạn chế đã được ghi nhận.",
    "translationHint": "Thiên vị, có thành kiến",
    "collocations": ["biased towards", "a biased review"],
    "upgradeModule": {
      "simpleSentence": "The news report was not fair.",
      "targetSlot": "not fair",
      "academicOptions": [
        { "text": "heavily biased", "nuance": "Bị lệch lạc quan điểm nghiêm trọng do lợi ích cá nhân hoặc định kiến.", "formalityScore": 9 },
        { "text": "prejudiced", "nuance": "Có thành kiến sâu sắc (thường mang nghĩa tiêu cực về sắc tộc/tôn giáo).", "formalityScore": 10 },
        { "text": "partisan", "nuance": "Thiên vị cho một đảng phái hoặc phe nhóm.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bias", "meaning": "đường chéo/xiên (slant)", "relatedWords": [{ "word": "bias", "meaning": "độ lệch (trong điện tử/thống kê)" }] }
    }
  },
  {
    "id": "v097",
    "word": "BUREAUCRATIC",
    "ipa": "ˌbjʊərəˈkrætɪk",
    "elo": 1080,
    "level": "intermediate",
    "scenario": "Thủ tục xin xác nhận cư trú ở phường khá BUREAUCRATIC, phải nộp nhiều bản sao giấy tờ và đến nhiều lần mới xong.",
    "translationHint": "Quan liêu, nhiều thủ tục",
    "collocations": ["bureaucratic process", "bureaucratic delays"],
    "upgradeModule": {
      "simpleSentence": "The system has too many rules and paperwork.",
      "targetSlot": "too many rules and paperwork",
      "academicOptions": [
        { "text": "bureaucratic red tape", "nuance": "Thủ tục hành chính rườm rà, gây chậm trễ (thuật ngữ rất hay dùng).", "formalityScore": 9 },
        { "text": "administrative burden", "nuance": "Gánh nặng hành chính.", "formalityScore": 10 },
        { "text": "cumbersome", "nuance": "Cồng kềnh, chậm chạp (cho quy trình).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bureau-", "meaning": "văn phòng/bàn làm việc (desk)", "relatedWords": [{ "word": "bureau", "meaning": "cục/vụ" }] },
      "suffix": { "text": "-cratic", "meaning": "quyền lực/quản trị (power/rule)", "relatedWords": [{ "word": "democratic", "meaning": "dân chủ" }, { "word": "autocratic", "meaning": "độc đoán" }] }
    }
  },
  {
    "id": "v098",
    "word": "CATALYST",
    "ipa": "ˈkætəlɪst",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Chuyến đi tình nguyện ở vùng núi đã trở thành CATALYST giúp anh thay đổi cách nhìn về công việc và về những điều mình thật sự cần.",
    "translationHint": "Chất xúc tác, nhân tố kích thích",
    "collocations": ["a catalyst for change", "act as a catalyst"],
    "upgradeModule": {
      "simpleSentence": "The new law was the reason for the change.",
      "targetSlot": "reason for the change",
      "academicOptions": [
        { "text": "catalyst for change", "nuance": "Tác nhân đẩy nhanh quá trình thay đổi hoặc phản ứng.", "formalityScore": 9 },
        { "text": "impetus", "nuance": "Sức đẩy, động lực thúc đẩy.", "formalityScore": 10 },
        { "text": "trigger", "nuance": "Ngòi nổ, kích hoạt (thường dùng cho một sự kiện cụ thể).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "cata-", "meaning": "xuống/hoàn toàn (down/completely)", "relatedWords": [{ "word": "catastrophe", "meaning": "thảm họa (lật nhào xuống)" }] },
      "root": { "text": "lys-", "meaning": "nới lỏng/phân rã (loosen/dissolve)", "relatedWords": [{ "word": "analysis", "meaning": "phân tích (phân rã vấn đề)" }, { "word": "paralysis", "meaning": "liệt (nới lỏng cơ bắp quá mức)" }] }
    }
  },
  {
    "id": "v099",
    "word": "CHRONIC",
    "ipa": "ˈkrɒnɪk",
    "elo": 975,
    "level": "intermediate",
    "scenario": "Anh ấy bị đau lưng CHRONIC vì ngồi máy tính quá lâu, nên đã đi khám và đổi sang một chiếc ghế có tựa lưng tốt hơn.",
    "translationHint": "Mãn tính, kinh niên",
    "collocations": ["chronic pain", "chronic fatigue"],
    "upgradeModule": {
      "simpleSentence": "He has a long-term back pain.",
      "targetSlot": "long-term",
      "academicOptions": [
        { "text": "chronic condition", "nuance": "Tình trạng bệnh lý hoặc vấn đề kéo dài dai dẳng không dứt.", "formalityScore": 9 },
        { "text": "persistent", "nuance": "Kiên trì, dai dẳng (có thể mang nghĩa tích cực).", "formalityScore": 8 },
        { "text": "inveterate", "nuance": "Thâm căn cố đế (thường dùng cho thói quen xấu).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "chron-", "meaning": "thời gian (time)", "relatedWords": [{ "word": "chronological", "meaning": "theo thứ tự thời gian" }, { "word": "synchronize", "meaning": "đồng bộ hóa (cùng thời gian)" }, { "word": "chronicle", "meaning": "biên niên sử" }] }
    }
  },
  {
    "id": "v100",
    "word": "COMPREHENSIVE",
    "ipa": "ˌkɒmprɪˈhensɪv",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Cuốn sách hướng dẫn nấu ăn này rất COMPREHENSIVE, từ cách chọn nguyên liệu đến các món cơ bản dành cho người mới bắt đầu.",
    "translationHint": "Toàn diện, bao quát",
    "collocations": ["comprehensive guide", "comprehensive review"],
    "upgradeModule": {
      "simpleSentence": "We need a full and detailed plan.",
      "targetSlot": "full and detailed",
      "academicOptions": [
        { "text": "comprehensive review", "nuance": "Đánh giá toàn diện mọi khía cạnh, không bỏ sót chi tiết nào.", "formalityScore": 9 },
        { "text": "exhaustive", "nuance": "Thấu đáo, làm đến mức kiệt cùng (exhausted).", "formalityScore": 10 },
        { "text": "all-encompassing", "nuance": "Bao trùm tất cả mọi thứ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "cùng nhau/hoàn toàn (together)", "relatedWords": [] },
      "root": { "text": "prehend-", "meaning": "nắm lấy (to seize/grasp)", "relatedWords": [{ "word": "apprehend", "meaning": "bắt giữ/hiểu" }, { "word": "comprehend", "meaning": "thấu hiểu (nắm hết vào đầu)" }] },
      "suffix": { "text": "-ive", "meaning": "có tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v101",
    "word": "CONTENTIOUS",
    "ipa": "kənˈtenʃəs",
    "elo": 1060,
    "level": "intermediate",
    "scenario": "Việc có nên cho học sinh dùng điện thoại trong giờ học là một chủ đề CONTENTIOUS, nhiều phụ huynh và giáo viên có ý kiến khác nhau.",
    "translationHint": "Gây tranh cãi",
    "collocations": ["a contentious issue", "a contentious topic"],
    "upgradeModule": {
      "simpleSentence": "Abortion is a very controversial topic.",
      "targetSlot": "controversial",
      "academicOptions": [
        { "text": "highly contentious issue", "nuance": "Vấn đề gây chia rẽ mạnh mẽ và dẫn đến tranh cãi gay gắt.", "formalityScore": 9 },
        { "text": "polemical", "nuance": "Mang tính bút chiến, công kích quan điểm.", "formalityScore": 10 },
        { "text": "disputed", "nuance": "Đang bị tranh chấp, chưa được thống nhất.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau (với người khác)", "relatedWords": [] },
      "root": { "text": "tend/tent-", "meaning": "căng ra/vươn tới (to stretch)", "relatedWords": [{ "word": "contend", "meaning": "đấu tranh/khẳng định" }, { "word": "tension", "meaning": "sự căng thẳng" }, { "word": "extend", "meaning": "kéo dài" }] },
      "suffix": { "text": "-ious", "meaning": "đầy rẫy/tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v102",
    "word": "COUNTERPRODUCTIVE",
    "ipa": "ˌkaʊntəprəˈdʌktɪv",
    "elo": 1100,
    "level": "intermediate",
    "scenario": "Thức khuya để học bài nhưng sáng hôm sau ngủ bù cả buổi thì cách làm này thật COUNTERPRODUCTIVE, vì kết quả học tập không tăng.",
    "translationHint": "Phản tác dụng",
    "collocations": ["counterproductive approach", "counterproductive to"],
    "upgradeModule": {
      "simpleSentence": "Too much exercise can be bad for your health.",
      "targetSlot": "bad for your health",
      "academicOptions": [
        { "text": "counterproductive", "nuance": "Đưa ra kết quả ngược lại với mục đích ban đầu.", "formalityScore": 9 },
        { "text": "self-defeating", "nuance": "Tự làm hại mình, tự chuốc lấy thất bại.", "formalityScore": 9 },
        { "text": "detrimental", "nuance": "Gây hại cho tiến trình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "counter-", "meaning": "ngược lại (against/opposite)", "relatedWords": [{ "word": "counter-attack", "meaning": "phản công" }, { "word": "counterpart", "meaning": "bên đối tác" }] },
      "root": { "text": "product-", "meaning": "sản phẩm/kết quả (lead forward)", "relatedWords": [] }
    }
  },
  {
    "id": "v103",
    "word": "CREDIBLE",
    "ipa": "ˈkredɪbl",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Trang bán hàng này không ghi địa chỉ hay số điện thoại liên hệ, nên nhìn không CREDIBLE, bạn nên cân nhắc kỹ trước khi đặt hàng.",
    "translationHint": "Đáng tin",
    "collocations": ["credible source", "a credible explanation"],
    "upgradeModule": {
      "simpleSentence": "We need a believable witness.",
      "targetSlot": "believable",
      "academicOptions": [
        { "text": "credible source", "nuance": "Nguồn thông tin đáng tin cậy, có thẩm quyền.", "formalityScore": 9 },
        { "text": "trustworthy", "nuance": "Đáng tin (thiên về tính cách con người).", "formalityScore": 7 },
        { "text": "plausible", "nuance": "Nghe có vẻ hợp lý.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cred-", "meaning": "tin tưởng (believe)", "relatedWords": [{ "word": "credit", "meaning": "tín dụng" }, { "word": "incredible", "meaning": "không thể tin được" }, { "word": "creed", "meaning": "tín ngưỡng" }] },
      "suffix": { "text": "-ible", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v104",
    "word": "CUMULATIVE",
    "ipa": "ˈkjuːmjʊlətɪv",
    "elo": 1040,
    "level": "intermediate",
    "scenario": "Học mỗi ngày 20 phút tiếng Anh nghe có vẻ ít, nhưng hiệu quả CUMULATIVE sau vài tháng sẽ thấy rõ khi bạn đọc hiểu tốt hơn.",
    "translationHint": "Tích lũy, dồn lại",
    "collocations": ["cumulative effect", "cumulative experience"],
    "upgradeModule": {
      "simpleSentence": "The total effect of the changes is big.",
      "targetSlot": "total effect",
      "academicOptions": [
        { "text": "cumulative impact", "nuance": "Tác động dồn nén, tăng dần qua thời gian.", "formalityScore": 9 },
        { "text": "aggregated", "nuance": "Được tổng hợp từ nhiều nguồn.", "formalityScore": 10 },
        { "text": "accrued", "nuance": "Được tích lũy dần (thường dùng cho tiền lãi hoặc lợi ích).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cumul-", "meaning": "chồng lên/đống (heap/pile)", "relatedWords": [{ "word": "accumulate", "meaning": "tích tụ" }, { "word": "cumulus", "meaning": "mây tích" }] },
      "suffix": { "text": "-ative", "meaning": "có tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v105",
    "word": "CYNICAL",
    "ipa": "ˈsɪnɪkl",
    "elo": 965,
    "level": "intermediate",
    "scenario": "Sau nhiều lần được hứa suông về việc thăng chức, anh ấy trở nên CYNICAL và không còn tin vào những lời cam kết của công ty.",
    "translationHint": "Hoài nghi, yếm thế",
    "collocations": ["cynical about", "a cynical view"],
    "upgradeModule": {
      "simpleSentence": "He is very suspicious of people's motives.",
      "targetSlot": "suspicious of people's motives",
      "academicOptions": [
        { "text": "cynical outlook", "nuance": "Cái nhìn tiêu cực, tin rằng mọi người làm việc chỉ vì lợi ích cá nhân.", "formalityScore": 8 },
        { "text": "misanthropic", "nuance": "Ghét con người, lánh đời.", "formalityScore": 10 },
        { "text": "skeptical", "nuance": "Hoài nghi (mang tính khoa học, khách quan hơn).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cyn-", "meaning": "chó (dog - bắt nguồn từ triết học Cynicism, những người sống đơn giản như chó)", "relatedWords": [{ "word": "cynic", "meaning": "người hay chỉ trích" }] },
      "suffix": { "text": "-ical", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v106",
    "word": "DECISIVE",
    "ipa": "dɪˈsaɪsɪv",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Trong nhóm bốn người, chị ấy là người DECISIVE nhất, nhanh chóng chọn chủ đề và phân công việc để cả nhóm kịp hạn nộp bài.",
    "translationHint": "Quyết đoán",
    "collocations": ["decisive action", "a decisive leader"],
    "upgradeModule": {
      "simpleSentence": "The general made a quick and firm move.",
      "targetSlot": "quick and firm",
      "academicOptions": [
        { "text": "decisive action", "nuance": "Hành động dứt khoát, mang tính giải quyết triệt để vấn đề.", "formalityScore": 9 },
        { "text": "conclusive", "nuance": "Mang tính kết luận, chấm dứt mọi nghi ngờ.", "formalityScore": 10 },
        { "text": "resolute", "nuance": "Kiên quyết, kiên định.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống/hoàn toàn (completely/off)", "relatedWords": [] },
      "root": { "text": "cis-", "meaning": "cắt (to cut - nghĩa là cắt đứt sự phân vân)", "relatedWords": [{ "word": "concise", "meaning": "ngắn gọn (cắt bớt)" }, { "word": "incisor", "meaning": "răng cửa (để cắt)" }, { "word": "precise", "meaning": "chính xác (được cắt gọt kỹ)" }] },
      "suffix": { "text": "-ive", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v107",
    "word": "DETRIMENTAL",
    "ipa": "ˌdetrɪˈmentl",
    "elo": 1030,
    "level": "intermediate",
    "scenario": "Thức khuya liên tục có thể DETRIMENTAL đến sức khỏe, làm bạn mệt mỏi, khó tập trung và giảm chất lượng công việc mỗi ngày.",
    "translationHint": "Có hại, bất lợi",
    "collocations": ["detrimental to health", "a detrimental effect"],
    "upgradeModule": {
      "simpleSentence": "Smoking is bad for your lungs.",
      "targetSlot": "bad for",
      "academicOptions": [
        { "text": "highly detrimental to", "nuance": "Cực kỳ gây hại hoặc gây bất lợi cho sự phát triển.", "formalityScore": 9 },
        { "text": "deleterious", "nuance": "Có hại (rất trang trọng).", "formalityScore": 10 },
        { "text": "pernicious", "nuance": "Độc hại một cách âm thầm.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "detri-", "meaning": "mòn/chà xát (to wear away/rub)", "relatedWords": [{ "word": "detritus", "meaning": "mảnh vụn/đống rác" }, { "word": "trite", "meaning": "tầm thường (bị dùng mòn rồi)" }] },
      "suffix": { "text": "-mental", "meaning": "hậu tố tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v108",
    "word": "DYNAMIC",
    "ipa": "daɪˈnæmɪk",
    "elo": 955,
    "level": "intermediate",
    "scenario": "Ngành marketing là một môi trường DYNAMIC, xu hướng mới xuất hiện gần như mỗi tuần nên người làm nghề phải cập nhật liên tục.",
    "translationHint": "Năng động, thay đổi liên tục",
    "collocations": ["dynamic environment", "a dynamic team"],
    "upgradeModule": {
      "simpleSentence": "We work in a fast-changing market.",
      "targetSlot": "fast-changing",
      "academicOptions": [
        { "text": "dynamic environment", "nuance": "Môi trường đầy biến động, đòi hỏi sự thích nghi liên tục.", "formalityScore": 8 },
        { "text": "volatile", "nuance": "Dễ biến động (thường dùng cho chứng khoán/hóa chất).", "formalityScore": 9 },
        { "text": "vibrant", "nuance": "Sống động, đầy sức sống.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dynam-", "meaning": "sức mạnh/năng lượng (power)", "relatedWords": [{ "word": "dynamite", "meaning": "thuốc nổ" }, { "word": "dynamo", "meaning": "máy phát điện" }, { "word": "thermodynamics", "meaning": "nhiệt động lực học" }] },
      "suffix": { "text": "-ic", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v109",
    "word": "ELABORATE",
    "ipa": "ɪˈlæbərət",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Bạn có thể ELABORATE thêm về kinh nghiệm làm việc nhóm trong hồ sơ xin việc không? Nhà tuyển dụng muốn hiểu rõ hơn về vai trò của bạn.",
    "translationHint": "Giải thích chi tiết",
    "collocations": ["elaborate on", "elaborate further"],
    "upgradeModule": {
      "simpleSentence": "The plan was very detailed.",
      "targetSlot": "very detailed",
      "academicOptions": [
        { "text": "elaborate scheme", "nuance": "Một kế hoạch cực kỳ chi tiết, công phu (đôi khi mang nghĩa lừa đảo).", "formalityScore": 9 },
        { "text": "explicate", "nuance": "Phân tích tỉ mỉ một lý thuyết.", "formalityScore": 10 },
        { "text": "flesh out", "nuance": "Thêm chi tiết vào một khung sườn có sẵn.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "labor-", "meaning": "lao động/công sức (work)", "relatedWords": [{ "word": "laboratory", "meaning": "phòng thí nghiệm" }, { "word": "laborious", "meaning": "cần cù/khó nhọc" }] },
      "suffix": { "text": "-ate", "meaning": "động từ/tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v110",
    "word": "EMPIRICAL",
    "ipa": "ɪmˈpɪrɪkl",
    "elo": 1070,
    "level": "intermediate",
    "scenario": "Bài báo đưa ra nhiều bằng chứng EMPIRICAL từ thí nghiệm thực tế, nên kết luận của nó được nhiều người trong ngành đánh giá là đáng tin.",
    "translationHint": "Dựa trên thực tế, thực nghiệm",
    "collocations": ["empirical evidence", "empirical data"],
    "upgradeModule": {
      "simpleSentence": "The theory is based on real experience.",
      "targetSlot": "based on real experience",
      "academicOptions": [
        { "text": "empirical evidence", "nuance": "Bằng chứng thu được từ quan sát thực tế hoặc thí nghiệm, thay vì lý thuyết.", "formalityScore": 10 },
        { "text": "evidence-based", "nuance": "Dựa trên bằng chứng rõ ràng.", "formalityScore": 9 },
        { "text": "first-hand", "nuance": "Trực tiếp, tận mắt thấy.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "empeir-", "meaning": "kinh nghiệm/thử nghiệm (experience)", "relatedWords": [{ "word": "expert", "meaning": "chuyên gia (người có kinh nghiệm)" }, { "word": "experience", "meaning": "kinh nghiệm" }] },
      "suffix": { "text": "-ical", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v111",
    "word": "EXPLICIT",
    "ipa": "ɪkˈsplɪsɪt",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Trong hợp đồng thuê nhà có điều khoản EXPLICIT về việc hoàn lại tiền cọc, nên hai bên không cần tranh cãi khi trả nhà.",
    "translationHint": "Rõ ràng, dứt khoát",
    "collocations": ["explicit instructions", "explicit permission"],
    "upgradeModule": {
      "simpleSentence": "The instructions were very clear.",
      "targetSlot": "clear",
      "academicOptions": [
        { "text": "explicit instructions", "nuance": "Hướng dẫn cực kỳ chi tiết, không để lại chút nghi ngờ nào.", "formalityScore": 9 },
        { "text": "unambiguous", "nuance": "Không mơ hồ, chỉ có một cách hiểu.", "formalityScore": 10 },
        { "text": "specific", "nuance": "Cụ thể.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "plic-", "meaning": "gấp (to fold - nghĩa là mở các nếp gấp ra cho rõ ràng)", "relatedWords": [{ "word": "complicate", "meaning": "phức tạp (gấp lại cùng nhau)" }, { "word": "imply", "meaning": "ẩn ý (gấp vào trong)" }, { "word": "replica", "meaning": "bản sao (gấp lại lần nữa)" }] }
    }
  },
  {
    "id": "v112",
    "word": "FORMIDABLE",
    "ipa": "ˈfɔːmɪdəbl",
    "elo": 1050,
    "level": "intermediate",
    "scenario": "Đội đối thủ lần này là một đối thủ FORMIDABLE, họ có lối chơi nhanh, đội hình mạnh và rất nhiều kinh nghiệm thi đấu.",
    "translationHint": "Đáng gờm",
    "collocations": ["formidable opponent", "a formidable reputation"],
    "upgradeModule": {
      "simpleSentence": "He is a very strong opponent.",
      "targetSlot": "very strong",
      "academicOptions": [
        { "text": "formidable opponent", "nuance": "Đối thủ gây ra sự sợ hãi hoặc nể trọng vì sức mạnh/kỹ năng vượt trội.", "formalityScore": 9 },
        { "text": "intimidating", "nuance": "Đáng sợ, làm người khác mất tự tin.", "formalityScore": 8 },
        { "text": "invincible", "nuance": "Bất khả chiến bại.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "formid-", "meaning": "sợ hãi (fear)", "relatedWords": [{ "word": "formidability", "meaning": "sự đáng gờm" }] },
      "suffix": { "text": "-able", "meaning": "có thể (đáng để)", "relatedWords": [] }
    }
  },
  {
    "id": "v113",
    "word": "FRAGMENTED",
    "ipa": "ˈfræɡməntɪd",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Thị trường giao đồ ăn khá FRAGMENTED, có rất nhiều ứng dụng nhỏ nhưng chưa có đơn vị nào chiếm được thị phần lớn.",
    "translationHint": "Phân mảnh, rời rạc",
    "collocations": ["fragmented market", "fragmented information"],
    "upgradeModule": {
      "simpleSentence": "The market is broken into small parts.",
      "targetSlot": "broken into small parts",
      "academicOptions": [
        { "text": "highly fragmented market", "nuance": "Thị trường bị xé nhỏ, không có đơn vị nào chiếm ưu thế tuyệt đối.", "formalityScore": 9 },
        { "text": "disjointed", "nuance": "Rời rạc, không kết nối tốt.", "formalityScore": 8 },
        { "text": "atomized", "nuance": "Bị chia nhỏ đến mức cực đoan.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "frag/frac-", "meaning": "vỡ/gãy (to break)", "relatedWords": [{ "word": "fraction", "meaning": "phân số" }, { "word": "fracture", "meaning": "vết gãy xương" }, { "word": "fragile", "meaning": "dễ vỡ" }] },
      "suffix": { "text": "-ed", "meaning": "quá khứ phân từ (bị...)", "relatedWords": [] }
    }
  },
  {
    "id": "v114",
    "word": "FUNDAMENTAL",
    "ipa": "ˌfʌndəˈmentl",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Hiểu các khái niệm FUNDAMENTAL về kế toán cá nhân là bước đầu tiên để bạn quản lý chi tiêu hằng tháng tốt hơn và tiết kiệm đều.",
    "translationHint": "Cơ bản, thiết yếu",
    "collocations": ["fundamental principles", "a fundamental skill"],
    "upgradeModule": {
      "simpleSentence": "This is a basic rule of economics.",
      "targetSlot": "basic",
      "academicOptions": [
        { "text": "fundamental principle", "nuance": "Nguyên tắc cốt lõi, là nền tảng cho mọi thứ khác.", "formalityScore": 9 },
        { "text": "rudimentary", "nuance": "Sơ đẳng, thô sơ.", "formalityScore": 8 },
        { "text": "underlying", "nuance": "Nằm bên dưới, là căn nguyên.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fund-", "meaning": "đáy/nền tảng (bottom)", "relatedWords": [{ "word": "foundation", "meaning": "nền móng" }, { "word": "profound", "meaning": "sâu sắc (đến tận đáy)" }, { "word": "fund", "meaning": "quỹ (nền tảng tài chính)" }] }
    }
  },
  {
    "id": "v115",
    "word": "HYPOTHETICAL",
    "ipa": "ˌhaɪpəˈθetɪkl",
    "elo": 1080,
    "level": "intermediate",
    "scenario": "Thầy giáo đưa ra một tình huống HYPOTHETICAL: nếu bạn có 100 triệu đồng thì bạn sẽ dùng số tiền đó để làm gì, và vì sao?",
    "translationHint": "Giả định, giả thuyết",
    "collocations": ["hypothetical scenario", "a hypothetical question"],
    "upgradeModule": {
      "simpleSentence": "Let's think about an imaginary situation.",
      "targetSlot": "imaginary situation",
      "academicOptions": [
        { "text": "hypothetical scenario", "nuance": "Một kịch bản được đưa ra dựa trên giả thuyết để phân tích.", "formalityScore": 10 },
        { "text": "theoretical", "nuance": "Mang tính lý thuyết.", "formalityScore": 8 },
        { "text": "supposed", "nuance": "Được cho là (nhưng chưa chắc chắn).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "hypo-", "meaning": "ở dưới (under)", "relatedWords": [{ "word": "hypothermia", "meaning": "hạ thân nhiệt" }] },
      "root": { "text": "the-", "meaning": "đặt/để (to place - nghĩa là đặt một nền móng bên dưới để lập luận)", "relatedWords": [{ "word": "thesis", "meaning": "luận điểm" }, { "word": "theme", "meaning": "chủ đề" }] }
    }
  },
  {
    "id": "v116",
    "word": "IMPLICIT",
    "ipa": "ɪmˈplɪsɪt",
    "elo": 1040,
    "level": "intermediate",
    "scenario": "Trong email không viết rõ, nhưng câu cuối có một ý IMPLICIT rằng khách hàng muốn nhận hàng trước thứ Sáu tuần này.",
    "translationHint": "Ngầm định, ẩn ý",
    "collocations": ["implicit message", "implicit agreement"],
    "upgradeModule": {
      "simpleSentence": "The message was hidden in the text.",
      "targetSlot": "hidden",
      "academicOptions": [
        { "text": "implicit bias", "nuance": "Định kiến ngầm, không tự nhận thức được.", "formalityScore": 10 },
        { "text": "tacit", "nuance": "Ngầm hiểu, không cần nói ra (tacit agreement).", "formalityScore": 10 },
        { "text": "inherent", "nuance": "Vốn có sẵn bên trong.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "im-", "meaning": "vào trong (in)", "relatedWords": [] },
      "root": { "text": "plic-", "meaning": "gấp (to fold - nghĩa là gấp vào bên trong, không phô ra ngoài)", "relatedWords": [{ "word": "complicit", "meaning": "đồng lõa" }, { "word": "duplicate", "meaning": "nhân bản (gấp đôi)" }] }
    }
  },
  {
    "id": "v117",
    "word": "INDISPENSABLE",
    "ipa": "ˌɪndɪˈspensəbl",
    "elo": 1090,
    "level": "intermediate",
    "scenario": "Chiếc máy tính xách tay này INDISPENSABLE với tôi, vì tôi dùng nó để học, làm việc và chỉnh sửa ảnh mỗi ngày.",
    "translationHint": "Không thể thiếu",
    "collocations": ["indispensable tool", "indispensable for"],
    "upgradeModule": {
      "simpleSentence": "Water is very important for life.",
      "targetSlot": "very important",
      "academicOptions": [
        { "text": "indispensable to", "nuance": "Thiết yếu đến mức không thể bỏ qua hoặc thay thế được.", "formalityScore": 9 },
        { "text": "essential", "nuance": "Cần thiết.", "formalityScore": 7 },
        { "text": "integral", "nuance": "Là một phần không thể tách rời để tạo nên tổng thể.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "dispens-", "meaning": "phân phát/bỏ qua (to weigh out/assign - dispense with: bỏ qua)", "relatedWords": [{ "word": "dispensary", "meaning": "phòng phát thuốc" }, { "word": "pension", "meaning": "lương hưu (được cân đo trả dần)" }] },
      "suffix": { "text": "-able", "meaning": "có thể (đáng để)", "relatedWords": [] }
    }
  },
  {
    "id": "v118",
    "word": "INTEGRATE",
    "ipa": "ˈɪntɪɡreɪt",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Nhóm kỹ thuật cần INTEGRATE hệ thống thanh toán mới vào ứng dụng hiện tại trước khi ra mắt phiên bản mới vào tháng sau.",
    "translationHint": "Tích hợp",
    "collocations": ["integrate with", "integrate into"],
    "upgradeModule": {
      "simpleSentence": "The company wants to combine the two systems.",
      "targetSlot": "combine",
      "academicOptions": [
        { "text": "seamlessly integrate", "nuance": "Tích hợp một cách mượt mà, không thấy vết nối.", "formalityScore": 9 },
        { "text": "incorporate", "nuance": "Kết hợp vào thành một thực thể.", "formalityScore": 9 },
        { "text": "assimilate", "nuance": "Đồng hóa, làm cho hòa nhập hoàn toàn.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "integr-", "meaning": "toàn bộ/nguyên vẹn (whole)", "relatedWords": [{ "word": "integrity", "meaning": "sự chính trực/nguyên vẹn" }, { "word": "integer", "meaning": "số nguyên" }, { "word": "integral", "meaning": "phần thiết yếu" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v119",
    "word": "INTUITIVE",
    "ipa": "ɪnˈtjuːɪtɪv",
    "elo": 1010,
    "level": "intermediate",
    "scenario": "Ứng dụng đặt xe này có giao diện rất INTUITIVE, lần đầu dùng mà tôi vẫn biết bấm vào đâu để đặt xe đến sân bay.",
    "translationHint": "Trực quan, dễ hiểu",
    "collocations": ["intuitive interface", "intuitive design"],
    "upgradeModule": {
      "simpleSentence": "The software is easy to use.",
      "targetSlot": "easy to use",
      "academicOptions": [
        { "text": "intuitive interface", "nuance": "Giao diện dễ hiểu đến mức dùng theo bản năng, không cần hướng dẫn.", "formalityScore": 8 },
        { "text": "user-friendly", "nuance": "Thân thiện với người dùng (thông dụng).", "formalityScore": 6 },
        { "text": "instinctive", "nuance": "Mang tính bản năng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong (into)", "relatedWords": [] },
      "root": { "text": "tuit/tuit-", "meaning": "nhìn/trông nom (to look/guard)", "relatedWords": [{ "word": "tutor", "meaning": "gia sư (người trông nom việc học)" }, { "word": "tuition", "meaning": "học phí" }] },
      "suffix": { "text": "-ive", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v120",
    "word": "LEVERAGE",
    "ipa": "ˈliːvərɪdʒ",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Thay vì viết lại từ đầu, nhóm quyết định LEVERAGE các thư viện có sẵn để tiết kiệm thời gian và công sức phát triển sản phẩm.",
    "translationHint": "Tận dụng lợi thế",
    "collocations": ["leverage existing resources", "leverage experience"],
    "upgradeModule": {
      "simpleSentence": "We should use our brand name to sell more products.",
      "targetSlot": "use",
      "academicOptions": [
        { "text": "leverage assets", "nuance": "Sử dụng các tài sản/lợi thế có sẵn như một đòn bẩy để đạt kết quả lớn hơn.", "formalityScore": 9 },
        { "text": "capitalize on", "nuance": "Tận dụng triệt để một cơ hội để kiếm lời.", "formalityScore": 10 },
        { "text": "exploit", "nuance": "Khai thác (có thể mang nghĩa tiêu cực nếu dùng cho con người).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lever-", "meaning": "đòn bẩy/nâng lên (to raise)", "relatedWords": [{ "word": "lever", "meaning": "cái cần gạt" }, { "word": "elevate", "meaning": "nâng lên" }, { "word": "levity", "meaning": "sự khinh suất (nhẹ tênh)" }] },
      "suffix": { "text": "-age", "meaning": "hậu tố danh từ chỉ hành động/kết quả", "relatedWords": [] }
    }
  },
  {
    "id": "v121",
    "word": "MODICUM",
    "ipa": "ˈmɒdɪkəm",
    "elo": 1030,
    "level": "intermediate",
    "scenario": "Khi học một ngôn ngữ mới, bạn chỉ cần có một MODICUM kiên nhẫn, vì tiến bộ thường đến chậm nhưng đều đặn sau vài tuần.",
    "translationHint": "Một chút, lượng nhỏ tối thiểu",
    "collocations": ["a modicum of respect", "a modicum of patience"],
    "upgradeModule": {
      "simpleSentence": "He has a small amount of common sense.",
      "targetSlot": "small amount",
      "academicOptions": [
        { "text": "modicum of", "nuance": "Một lượng nhỏ bé, thường dùng cho các giá trị trừu tượng (lòng tin, sự thật).", "formalityScore": 9 },
        { "text": "iota", "nuance": "Một chút ít (thường dùng trong câu phủ định).", "formalityScore": 9 },
        { "text": "fragment", "nuance": "Mảnh vỡ, phần nhỏ.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mod-", "meaning": "đo lường/chừng mực (measure)", "relatedWords": [{ "word": "moderate", "meaning": "vừa phải" }, { "word": "mode", "meaning": "chế độ/cách thức" }, { "word": "modify", "meaning": "sửa đổi (cho đúng mực)" }] }
    }
  },
  {
    "id": "v122",
    "word": "MOMENTUM",
    "ipa": "məˈmentəm",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Sau tuần đầu học đều đặn, tôi cảm thấy MOMENTUM tăng dần, nên việc học buổi tối không còn khó khăn như lúc mới bắt đầu.",
    "translationHint": "Đà tiến, sức đẩy",
    "collocations": ["gain momentum", "build momentum"],
    "upgradeModule": {
      "simpleSentence": "The campaign is getting more speed.",
      "targetSlot": "getting more speed",
      "academicOptions": [
        { "text": "gaining momentum", "nuance": "Đang trên đà phát triển mạnh mẽ và khó dừng lại.", "formalityScore": 8 },
        { "text": "impetus", "nuance": "Sức đẩy, động lực thúc đẩy ban đầu.", "formalityScore": 10 },
        { "text": "traction", "nuance": "Sự bám trụ/bắt đầu có tiến triển (thường dùng cho startup).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mov/mo-", "meaning": "di chuyển (to move)", "relatedWords": [{ "word": "motion", "meaning": "chuyển động" }, { "word": "mobile", "meaning": "di động" }, { "word": "moment", "meaning": "khoảnh khắc (sự di chuyển của thời gian)" }] },
      "suffix": { "text": "-tum", "meaning": "hậu tố danh từ chỉ trạng thái/vật thể", "relatedWords": [{ "word": "stratum", "meaning": "tầng lớp" }] }
    }
  },
  {
    "id": "v123",
    "word": "MONOTONOUS",
    "ipa": "məˈnɒtənəs",
    "elo": 975,
    "level": "intermediate",
    "scenario": "Công việc nhập số liệu vào bảng tính khá MONOTONOUS, ngày nào cũng giống nhau nên người làm dễ thấy chán và mệt mỏi.",
    "translationHint": "Đơn điệu, tẻ nhạt",
    "collocations": ["monotonous work", "a monotonous routine"],
    "upgradeModule": {
      "simpleSentence": "His voice was very boring and the same all the time.",
      "targetSlot": "boring and the same",
      "academicOptions": [
        { "text": "monotonous tone", "nuance": "Giọng nói đều đều, đơn điệu gây buồn ngủ.", "formalityScore": 8 },
        { "text": "humdrum", "nuance": "Tẻ nhạt, tầm thường (thường dùng cho cuộc sống hằng ngày).", "formalityScore": 7 },
        { "text": "prosaic", "nuance": "Chán ngắt, thiếu tính sáng tạo/thơ mộng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "mono-", "meaning": "một (single/one)", "relatedWords": [{ "word": "monopoly", "meaning": "độc quyền" }, { "word": "monologue", "meaning": "độc thoại" }] },
      "root": { "text": "ton-", "meaning": "âm điệu/tiếng (tone/sound)", "relatedWords": [{ "word": "intonation", "meaning": "ngữ điệu" }, { "word": "baritone", "meaning": "giọng nam trung" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v124",
    "word": "NAVIGATE",
    "ipa": "ˈnævɪɡeɪt",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Khách du lịch lần đầu đến Hà Nội có thể dùng bản đồ trên điện thoại để NAVIGATE qua các con phố cổ mà không bị lạc.",
    "translationHint": "Điều hướng, tìm cách vượt qua",
    "collocations": ["navigate through", "navigate the menu"],
    "upgradeModule": {
      "simpleSentence": "He helped me find the way through the complex rules.",
      "targetSlot": "find the way through",
      "academicOptions": [
        { "text": "navigate the complexities", "nuance": "Tìm cách xoay xở vượt qua những vấn đề phức tạp.", "formalityScore": 9 },
        { "text": "maneuver", "nuance": "Điều khiển, lèo lái một cách khéo léo.", "formalityScore": 10 },
        { "text": "steer through", "nuance": "Lèo lái con tàu vượt qua (thường dùng cho tình huống khó).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nav-", "meaning": "tàu (ship)", "relatedWords": [{ "word": "navy", "meaning": "hải quân" }, { "word": "naval", "meaning": "thuộc về hải quân" }] },
      "suffix": { "text": "ig-", "meaning": "lái/đi (to drive/do)", "relatedWords": [{ "word": "agent", "meaning": "người đại diện" }] }
    }
  },
  {
    "id": "v125",
    "word": "OBJECTIVE",
    "ipa": "əbˈdʒektɪv",
    "elo": 950,
    "level": "intermediate",
    "scenario": "Để đánh giá một quán ăn một cách OBJECTIVE, bạn nên xem xét cả chất lượng món ăn, mức giá và cách phục vụ, không chỉ cảm nhận riêng.",
    "translationHint": "Khách quan, mục tiêu",
    "collocations": ["objective view", "objective criteria"],
    "upgradeModule": {
      "simpleSentence": "Try to look at the situation without being personal.",
      "targetSlot": "without being personal",
      "academicOptions": [
        { "text": "remain objective", "nuance": "Giữ thái độ khách quan, dựa trên sự thật thay vì cảm xúc.", "formalityScore": 9 },
        { "text": "impartial", "nuance": "Công tâm, không thiên vị.", "formalityScore": 10 },
        { "text": "unbiased", "nuance": "Không định kiến.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "đối diện/hướng tới (towards/against)", "relatedWords": [] },
      "root": { "text": "ject-", "meaning": "ném (to throw - nghĩa là ném vật thể ra xa để quan sát rõ)", "relatedWords": [{ "word": "reject", "meaning": "từ chối (ném ngược lại)" }, { "word": "project", "meaning": "dự án (ném về phía trước)" }, { "word": "eject", "meaning": "đẩy ra" }] }
    }
  },
  {
    "id": "v126",
    "word": "OVERWHELMING",
    "ipa": "ˌəʊvəˈwelmɪŋ",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Lịch học dày đặc với ba bài kiểm tra trong một tuần khiến tôi cảm thấy OVERWHELMING và không biết nên bắt đầu ôn từ đâu.",
    "translationHint": "Choáng ngợp, quá tải",
    "collocations": ["an overwhelming amount", "overwhelming workload"],
    "upgradeModule": {
      "simpleSentence": "The work is too much for me to handle.",
      "targetSlot": "too much for me to handle",
      "academicOptions": [
        { "text": "overwhelming workload", "nuance": "Khối lượng công việc quá lớn gây áp lực cực độ.", "formalityScore": 8 },
        { "text": "staggering", "nuance": "Gây sửng sốt, choáng váng (về con số hoặc quy mô).", "formalityScore": 10 },
        { "text": "formidable", "nuance": "Khó khăn đáng gờm.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "over-", "meaning": "quá mức/trên đầu", "relatedWords": [] },
      "root": { "text": "whelm-", "meaning": "nhấn chìm/lật úp (to submerge/turn over)", "relatedWords": [{ "word": "whelm", "meaning": "nhấn chìm (từ cổ)" }] }
    }
  },
  {
    "id": "v127",
    "word": "PARADOX",
    "ipa": "ˈpærədɒks",
    "elo": 1050,
    "level": "intermediate",
    "scenario": "Càng có nhiều lựa chọn trên mạng, tôi càng khó quyết định khi mua đồ, đúng là một PARADOX của thời đại mua sắm trực tuyến.",
    "translationHint": "Nghịch lý",
    "collocations": ["a paradox of choice", "an interesting paradox"],
    "upgradeModule": {
      "simpleSentence": "It is a strange situation that seems impossible but is true.",
      "targetSlot": "strange situation",
      "academicOptions": [
        { "text": "apparent paradox", "nuance": "Một nghịch lý hiển nhiên nhưng chứa đựng sự thật ngầm định.", "formalityScore": 9 },
        { "text": "oxymoron", "nuance": "Sự kết hợp từ ngữ mâu thuẫn (như 'hòa bình tàn khốc').", "formalityScore": 10 },
        { "text": "contradiction", "nuance": "Sự mâu thuẫn trái ngược.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "para-", "meaning": "bên cạnh/trái lại (beside/contrary)", "relatedWords": [{ "word": "parallel", "meaning": "song song" }, { "word": "paramilitary", "meaning": "bán quân sự" }] },
      "root": { "text": "dox-", "meaning": "ý kiến/niềm tin (belief/opinion)", "relatedWords": [{ "word": "orthodox", "meaning": "chính thống (ý kiến đúng)" }, { "word": "dogma", "meaning": "giáo điều" }] }
    }
  },
  {
    "id": "v128",
    "word": "PERCEIVE",
    "ipa": "pəˈsiːv",
    "elo": 1010,
    "level": "intermediate",
    "scenario": "Nhiều khách hàng PERCEIVE quán cà phê này là sang trọng, dù giá không cao, vì không gian được bày trí đẹp và yên tĩnh.",
    "translationHint": "Nhận thức, cảm nhận",
    "collocations": ["perceive as", "perceive the value"],
    "upgradeModule": {
      "simpleSentence": "People think of him as a great leader.",
      "targetSlot": "think of him as",
      "academicOptions": [
        { "text": "perceive as", "nuance": "Nhìn nhận hoặc cảm nhận ai đó/cái gì đó theo một cách cụ thể.", "formalityScore": 9 },
        { "text": "regard as", "nuance": "Xem như là, coi là.", "formalityScore": 8 },
        { "text": "envisage", "nuance": "Hình dung, tưởng tượng ra.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "hoàn toàn/xuyên suốt", "relatedWords": [] },
      "root": { "text": "ceive-", "meaning": "nắm lấy (to take/seize)", "relatedWords": [{ "word": "receive", "meaning": "nhận (lấy về)" }, { "word": "conceive", "meaning": "hình thành ý tưởng" }, { "word": "deceive", "meaning": "lừa dối (lấy đi niềm tin)" }] }
    }
  },
  {
    "id": "v129",
    "word": "PERPETUAL",
    "ipa": "pəˈpetʃuəl",
    "elo": 1060,
    "level": "intermediate",
    "scenario": "Thành phố có tình trạng kẹt xe PERPETUAL vào giờ tan tầm, nên tôi thường phải về nhà muộn hơn cả tiếng so với dự định.",
    "translationHint": "Liên tục, vĩnh cửu",
    "collocations": ["perpetual motion", "a perpetual problem"],
    "upgradeModule": {
      "simpleSentence": "They live in a state of never-ending war.",
      "targetSlot": "never-ending",
      "academicOptions": [
        { "text": "perpetual motion", "nuance": "Chuyển động vĩnh cửu, không bao giờ dừng lại.", "formalityScore": 9 },
        { "text": "incessant", "nuance": "Liên miên không dứt (thường mang nghĩa gây khó chịu).", "formalityScore": 9 },
        { "text": "everlasting", "nuance": "Trường tồn, mãi mãi.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "xuyên suốt", "relatedWords": [] },
      "root": { "text": "pet-", "meaning": "lao tới/yêu cầu (to seek/go to)", "relatedWords": [{ "word": "petition", "meaning": "đơn kiến nghị" }, { "word": "compete", "meaning": "cạnh tranh (cùng lao tới)" }] },
      "suffix": { "text": "-ual", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v130",
    "word": "PREVALENT",
    "ipa": "ˈprevələnt",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Thói quen dùng điện thoại trước khi ngủ đang PREVALENT trong nhóm sinh viên, nhiều bạn không để ý đến ảnh hưởng của nó đến giấc ngủ.",
    "translationHint": "Phổ biến, thịnh hành",
    "collocations": ["prevalent in", "a prevalent problem"],
    "upgradeModule": {
      "simpleSentence": "Smoking is common among teenagers.",
      "targetSlot": "common",
      "academicOptions": [
        { "text": "widely prevalent", "nuance": "Lan rộng và cực kỳ phổ biến tại một thời điểm hoặc khu vực.", "formalityScore": 9 },
        { "text": "ubiquitous", "nuance": "Có mặt ở khắp mọi nơi.", "formalityScore": 10 },
        { "text": "rife with", "nuance": "Tràn lan (thường dùng cho tệ nạn/tiêu cực).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pre-", "meaning": "trước/vượt trội (before)", "relatedWords": [] },
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (strong/worth)", "relatedWords": [{ "word": "value", "meaning": "giá trị" }, { "word": "valid", "meaning": "có giá trị" }, { "word": "valor", "meaning": "dũng cảm" }] },
      "suffix": { "text": "-ent", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v131",
    "word": "PROACTIVE",
    "ipa": "ˌprəʊˈæktɪv",
    "elo": 975,
    "level": "intermediate",
    "scenario": "Thay vì đợi thầy nhắc, cả nhóm nên PROACTIVE liên hệ để hỏi rõ thời hạn nộp bài và các yêu cầu của đề tài.",
    "translationHint": "Chủ động",
    "collocations": ["proactive approach", "stay proactive"],
    "upgradeModule": {
      "simpleSentence": "You should take action before problems happen.",
      "targetSlot": "take action before problems happen",
      "academicOptions": [
        { "text": "take a proactive stance", "nuance": "Giữ vững lập trường chủ động giải quyết vấn đề từ sớm.", "formalityScore": 9 },
        { "text": "preemptive", "nuance": "Đón đầu, hành động trước để ngăn chặn.", "formalityScore": 10 },
        { "text": "anticipatory", "nuance": "Mang tính dự báo và chuẩn bị trước.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pro-", "meaning": "về phía trước/trước (forward/before)", "relatedWords": [{ "word": "progress", "meaning": "tiến bộ" }, { "word": "promote", "meaning": "thúc đẩy" }] },
      "root": { "text": "act-", "meaning": "làm (to do)", "relatedWords": [{ "word": "action", "meaning": "hành động" }, { "word": "react", "meaning": "phản ứng (làm ngược lại)" }] }
    }
  },
  {
    "id": "v132",
    "word": "PROFOUND",
    "ipa": "prəˈfaʊnd",
    "elo": 1040,
    "level": "intermediate",
    "scenario": "Chuyến đi một mình qua miền Tây đã có một tác động PROFOUND đến cách tôi nhìn nhận cuộc sống và những ưu tiên trong công việc.",
    "translationHint": "Sâu sắc, thâm thúy",
    "collocations": ["profound impact", "profound change"],
    "upgradeModule": {
      "simpleSentence": "The book has a very deep meaning.",
      "targetSlot": "very deep",
      "academicOptions": [
        { "text": "profound implications", "nuance": "Những hệ quả sâu sắc, tác động lâu dài và rộng lớn.", "formalityScore": 9 },
        { "text": "insightful", "nuance": "Sâu sắc, sáng suốt (thiên về sự thấu hiểu).", "formalityScore": 8 },
        { "text": "fathomless", "nuance": "Sâu không đáy (nghĩa đen và bóng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pro-", "meaning": "phía trước", "relatedWords": [] },
      "root": { "text": "found/fund-", "meaning": "đáy (bottom)", "relatedWords": [{ "word": "foundation", "meaning": "nền móng" }, { "word": "fundamental", "meaning": "cơ bản" }, { "word": "fund", "meaning": "quỹ (nền tài chính)" }] }
    }
  },
  {
    "id": "v133",
    "word": "RATIONAL",
    "ipa": "ˈræʃnəl",
    "elo": 965,
    "level": "intermediate",
    "scenario": "Trước khi mua xe, bạn nên đưa ra một quyết định RATIONAL dựa trên ngân sách, nhu cầu đi lại thực tế và chi phí bảo dưỡng.",
    "translationHint": "Hợp lý, dựa trên lý trí",
    "collocations": ["rational decision", "rational explanation"],
    "upgradeModule": {
      "simpleSentence": "Make a choice based on logic, not emotions.",
      "targetSlot": "based on logic",
      "academicOptions": [
        { "text": "rational decision-making", "nuance": "Quá trình ra quyết định dựa trên suy luận logic và dữ liệu.", "formalityScore": 9 },
        { "text": "reasonable", "nuance": "Hợp tình hợp lý (mềm mỏng hơn rational).", "formalityScore": 7 },
        { "text": "judicious", "nuance": "Sáng suốt, khôn ngoan.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "rat-", "meaning": "tính toán/lý lẽ (to calculate/reason)", "relatedWords": [{ "word": "ratio", "meaning": "tỉ lệ" }, { "word": "ratify", "meaning": "phê chuẩn (cho là hợp lý)" }, { "word": "rate", "meaning": "đánh giá/tốc độ" }] }
    }
  },
  {
    "id": "v134",
    "word": "SKEPTICAL",
    "ipa": "ˈskeptɪkl",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Tôi khá SKEPTICAL về quảng cáo giảm giá 90%, nên đã so sánh giá với nhiều trang khác trước khi quyết định mua hàng.",
    "translationHint": "Hoài nghi, ngờ vực",
    "collocations": ["skeptical about", "remain skeptical"],
    "upgradeModule": {
      "simpleSentence": "I don't really believe what he said.",
      "targetSlot": "don't really believe",
      "academicOptions": [
        { "text": "highly skeptical of", "nuance": "Rất ngờ vực và đòi hỏi bằng chứng xác thực mới tin.", "formalityScore": 9 },
        { "text": "dubious", "nuance": "Mơ hồ, đáng ngờ.", "formalityScore": 9 },
        { "text": "cynical", "nuance": "Hoài nghi vì cho rằng ai cũng có mục đích xấu.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "skept-", "meaning": "quan sát/xem xét kỹ (to look out/examine)", "relatedWords": [{ "word": "skepticism", "meaning": "chủ nghĩa hoài nghi" }] }
    }
  },
  {
    "id": "v135",
    "word": "SPONTANEOUS",
    "ipa": "spɒnˈteɪniəs",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Cả nhóm bạn quyết định đi biển SPONTANEOUS vào cuối tuần này, chỉ mất một buổi chiều để chuẩn bị đồ và đặt phòng nghỉ.",
    "translationHint": "Ngẫu hứng, bột phát",
    "collocations": ["spontaneous trip", "spontaneous decision"],
    "upgradeModule": {
      "simpleSentence": "He made a quick decision without planning.",
      "targetSlot": "without planning",
      "academicOptions": [
        { "text": "spontaneous reaction", "nuance": "Phản ứng tự nhiên, bột phát ngay lập tức.", "formalityScore": 8 },
        { "text": "impromptu", "nuance": "Ứng khẩu, không chuẩn bị trước (thường dùng cho bài phát biểu).", "formalityScore": 10 },
        { "text": "unpremeditated", "nuance": "Không tính toán trước (thường dùng trong pháp lý).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sponte-", "meaning": "tự nguyện (of one's own accord)", "relatedWords": [{ "word": "sponsor", "meaning": "nhà tài trợ (người tự nguyện cam kết)" }] }
    }
  },
  {
    "id": "v136",
    "word": "SUBJECTIVE",
    "ipa": "səbˈdʒektɪv",
    "elo": 975,
    "level": "intermediate",
    "scenario": "Đánh giá một bộ phim là khá SUBJECTIVE, người này thích cốt truyện còn người kia lại thích diễn xuất và phần âm nhạc hơn.",
    "translationHint": "Chủ quan",
    "collocations": ["subjective opinion", "a subjective judgment"],
    "upgradeModule": {
      "simpleSentence": "That is just your personal opinion.",
      "targetSlot": "personal opinion",
      "academicOptions": [
        { "text": "highly subjective", "nuance": "Rất mang tính cá nhân, phụ thuộc vào sở thích/định kiến riêng.", "formalityScore": 9 },
        { "text": "biased", "nuance": "Thiên vị.", "formalityScore": 7 },
        { "text": "impressionistic", "nuance": "Dựa trên ấn tượng cá nhân thay vì phân tích kỹ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "sub-", "meaning": "dưới (under)", "relatedWords": [] },
      "root": { "text": "ject-", "meaning": "ném (to throw - nghĩa là ném cái 'tôi' vào vật thể quan sát)", "relatedWords": [{ "word": "subject", "meaning": "chủ thể/môn học (thứ đặt ở dưới để bàn luận)" }] }
    }
  },
  {
    "id": "v137",
    "word": "SUSTAINABLE",
    "ipa": "səˈsteɪnəbl",
    "elo": 955,
    "level": "intermediate",
    "scenario": "Học đều đặn mỗi ngày 2 giờ suốt cả năm là cách học SUSTAINABLE hơn nhiều so với việc học dồn ép trước kỳ thi.",
    "translationHint": "Bền vững",
    "collocations": ["sustainable pace", "sustainable habit"],
    "upgradeModule": {
      "simpleSentence": "We need a plan that can last a long time.",
      "targetSlot": "can last a long time",
      "academicOptions": [
        { "text": "sustainable development", "nuance": "Phát triển bền vững, không làm cạn kiệt tài nguyên tương lai.", "formalityScore": 9 },
        { "text": "viable", "nuance": "Có khả năng tồn tại và phát triển độc lập.", "formalityScore": 9 },
        { "text": "enduring", "nuance": "Lâu dài, kiên cường.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "sub-", "meaning": "từ dưới lên", "relatedWords": [] },
      "root": { "text": "tain-", "meaning": "giữ (to hold)", "relatedWords": [{ "word": "maintain", "meaning": "duy trì" }, { "word": "contain", "meaning": "chứa đựng" }, { "word": "retain", "meaning": "giữ lại" }] }
    }
  },
  {
    "id": "v138",
    "word": "TRANSPARENT",
    "ipa": "trænsˈpærənt",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Công ty đăng công khai bảng tiêu chí xét thưởng, giúp nhân viên thấy quy trình này TRANSPARENT và công bằng hơn trước.",
    "translationHint": "Minh bạch",
    "collocations": ["transparent process", "transparent pricing"],
    "upgradeModule": {
      "simpleSentence": "The process should be clear for everyone to see.",
      "targetSlot": "clear for everyone to see",
      "academicOptions": [
        { "text": "transparent governance", "nuance": "Sự quản trị minh bạch, công khai mọi thông tin.", "formalityScore": 9 },
        { "text": "lucid", "nuance": "Sáng sủa, rõ ràng.", "formalityScore": 10 },
        { "text": "candid", "nuance": "Thẳng thắn.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "trans-", "meaning": "xuyên qua (across/through)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "transport", "meaning": "vận tải" }] },
      "root": { "text": "par-", "meaning": "xuất hiện/trông thấy (to appear)", "relatedWords": [{ "word": "appear", "meaning": "xuất hiện" }, { "word": "apparent", "meaning": "rõ rệt" }] }
    }
  },
  {
    "id": "v139",
    "word": "TRIVIAL",
    "ipa": "ˈtrɪviəl",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Đừng mất thời gian tranh luận về những chuyện TRIVIAL như màu chữ trong bản trình chiếu, hãy tập trung vào nội dung chính.",
    "translationHint": "Tầm thường, vụn vặt",
    "collocations": ["trivial matter", "a trivial detail"],
    "upgradeModule": {
      "simpleSentence": "It's just a small and unimportant problem.",
      "targetSlot": "small and unimportant",
      "academicOptions": [
        { "text": "trivial matter", "nuance": "Vấn đề vụn vặt, không đáng để bận tâm.", "formalityScore": 8 },
        { "text": "insignificant", "nuance": "Không đáng kể.", "formalityScore": 9 },
        { "text": "trifling", "nuance": "Nhỏ nhen, tầm thường (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "tri-", "meaning": "ba (three)", "relatedWords": [] },
      "root": { "text": "via-", "meaning": "con đường (way - nghĩa là nơi ngã ba đường, nơi mọi người tán gẫu chuyện phiếm)", "relatedWords": [{ "word": "via", "meaning": "thông qua" }, { "word": "deviate", "meaning": "chệch hướng" }] }
    }
  },
  {
    "id": "v140",
    "word": "UNPRECEDENTED",
    "ipa": "ʌnˈpresɪdentɪd",
    "elo": 1070,
    "level": "intermediate",
    "scenario": "Lượng đơn đặt hàng tăng gấp ba chỉ trong một tuần là con số UNPRECEDENTED đối với cửa hàng nhỏ của chúng tôi từ trước đến nay.",
    "translationHint": "Chưa từng có tiền lệ",
    "collocations": ["unprecedented growth", "unprecedented demand"],
    "upgradeModule": {
      "simpleSentence": "This has never happened before.",
      "targetSlot": "never happened before",
      "academicOptions": [
        { "text": "unprecedented growth", "nuance": "Sự tăng trưởng chưa từng thấy trong lịch sử.", "formalityScore": 10 },
        { "text": "unparalleled", "nuance": "Vô song, không gì sánh bằng.", "formalityScore": 10 },
        { "text": "novel", "nuance": "Mới lạ, độc đáo.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "un-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "precedent-", "meaning": "tiền lệ (đi trước)", "relatedWords": [{ "word": "precede", "meaning": "đi trước" }, { "word": "recede", "meaning": "lùi lại" }] }
    }
  },
  {
    "id": "v141",
    "word": "VULNERABLE",
    "ipa": "ˈvʌlnərəbl",
    "elo": 1010,
    "level": "intermediate",
    "scenario": "Tài khoản dùng mật khẩu đơn giản rất VULNERABLE, nên bạn nên bật xác thực hai lớp cho các ứng dụng và thư quan trọng.",
    "translationHint": "Dễ bị tổn thương",
    "collocations": ["vulnerable to attacks", "vulnerable to errors"],
    "upgradeModule": {
      "simpleSentence": "The old house is weak against the storm.",
      "targetSlot": "weak against",
      "academicOptions": [
        { "text": "highly vulnerable to", "nuance": "Cực kỳ yếu thế và dễ bị gây hại bởi tác động bên ngoài.", "formalityScore": 9 },
        { "text": "susceptible to", "nuance": "Dễ bị ảnh hưởng (thường dùng cho bệnh tật/tâm lý).", "formalityScore": 9 },
        { "text": "exposed", "nuance": "Bị phơi bày ra, không được bảo vệ.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vulner-", "meaning": "vết thương (wound)", "relatedWords": [{ "word": "invulnerable",
            "meaning": "không thể bị tổn thương" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v142",
    "word": "WARRANTED",
    "ipa": "ˈwɒrəntɪd",
    "elo": 1080,
    "level": "intermediate",
    "scenario": "Sự lo lắng của phụ huynh về lịch thi là WARRANTED, vì nhà trường đã thay đổi thời gian thi đến hai lần trong cùng một tháng.",
    "translationHint": "Có cơ sở, được cho phép",
    "collocations": ["warranted concern", "warranted criticism"],
    "upgradeModule": {
      "simpleSentence": "The extra cost is justified by the quality.",
      "targetSlot": "justified",
      "academicOptions": [
        { "text": "warranted concern", "nuance": "Sự lo ngại có căn cứ xác đáng.", "formalityScore": 9 },
        { "text": "legitimate", "nuance": "Chính đáng, hợp pháp.", "formalityScore": 9 },
        { "text": "merited", "nuance": "Xứng đáng (với công sức/phần thưởng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "warrant-", "meaning": "bảo đảm/cho phép (to guarantee/authorize)", "relatedWords": [{ "word": "warranty", "meaning": "giấy bảo hành" }, { "word": "warrant", "meaning": "lệnh bắt giữ" }] }
    }
  },
  {
    "id": "v143",
    "word": "ACRIMONIOUS",
    "ipa": "ˌækrɪˈməʊniəs",
    "elo": 1150,
    "level": "advanced",
    "scenario": "Cuộc họp về ngân sách kết thúc trong không khí ACRIMONIOUS, hai bên đều không chịu nhường nhau dù đã kéo dài đến tối muộn.",
    "translationHint": "Cay nghiệt, đầy ác ý",
    "collocations": ["acrimonious debate", "acrimonious dispute"],
    "upgradeModule": {
      "simpleSentence": "The divorce was very bitter and angry.",
      "targetSlot": "bitter and angry",
      "academicOptions": [
        { "text": "acrimonious debate", "nuance": "Cuộc tranh luận gay gắt với những lời lẽ cay độc dành cho nhau.", "formalityScore": 9 },
        { "text": "vitriolic", "nuance": "Cay độc, ăn mòn (như axit).", "formalityScore": 10 },
        { "text": "rancorous", "nuance": "Đầy oán hận.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "acri-", "meaning": "nhọn/sắc/chua (sharp/sour)", "relatedWords": [{ "word": "acid", "meaning": "axit" }, { "word": "acrid", "meaning": "hăng/nồng" }, { "word": "acute", "meaning": "cấp tính/sắc bén" }] },
      "suffix": { "text": "-ous", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v144",
    "word": "ADMONISH",
    "ipa": "ədˈmɒnɪʃ",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Thầy giáo ADMONISH học sinh vì đến lớp muộn, nhưng vẫn nhắc nhẹ nhàng và dặn lần sau nên đi sớm hơn một chút.",
    "translationHint": "Cảnh cáo, khiển trách nhẹ",
    "collocations": ["admonish someone for", "admonish gently"],
    "upgradeModule": {
      "simpleSentence": "The teacher warned the student for talking in class.",
      "targetSlot": "warned",
      "academicOptions": [
        { "text": "admonish firmly", "nuance": "Khuyên răn hoặc khiển trách một cách nghiêm túc nhưng chân thành.", "formalityScore": 9 },
        { "text": "reprimand", "nuance": "Khiển trách chính thức (nặng hơn admonish).", "formalityScore": 10 },
        { "text": "chide", "nuance": "Mắng mỏ nhẹ nhàng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "mon-", "meaning": "nhắc nhở/cảnh báo (to warn/advise)", "relatedWords": [{ "word": "monitor", "meaning": "giám sát" }, { "word": "monument", "meaning": "đài tưởng niệm (để nhắc nhớ)" }, { "word": "summon", "meaning": "triệu tập" }] }
    }
  },
  {
    "id": "v145",
    "word": "AFFLUENT",
    "ipa": "ˈæfluənt",
    "elo": 1120,
    "level": "advanced",
    "scenario": "Khu này có nhiều biệt thự và trường học tốt, nên được xem là khu dân cư AFFLUENT nhất của thành phố trong nhiều năm qua.",
    "translationHint": "Giàu có, thịnh vượng",
    "collocations": ["affluent neighborhood", "affluent family"],
    "upgradeModule": {
      "simpleSentence": "They live in a very rich neighborhood.",
      "targetSlot": "rich",
      "academicOptions": [
        { "text": "affluent society", "nuance": "Một xã hội sung túc, dư dả về vật chất.", "formalityScore": 9 },
        { "text": "prosperous", "nuance": "Thịnh vượng, phát đạt.", "formalityScore": 8 },
        { "text": "opulent", "nuance": "Sang trọng, xa hoa (phô trương sự giàu có).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/af-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "flu-", "meaning": "chảy (to flow - nghĩa là tiền bạc đổ về như nước)", "relatedWords": [{ "word": "fluent", "meaning": "trôi chảy" }, { "word": "fluid", "meaning": "chất lỏng" }, { "word": "influence", "meaning": "ảnh hưởng (chảy vào)" }] }
    }
  },
  {
    "id": "v146",
    "word": "ALLEVIATE",
    "ipa": "əˈliːvieɪt",
    "elo": 1140,
    "level": "advanced",
    "scenario": "Việc chia đều công việc giữa hai người giúp ALLEVIATE áp lực cho từng cá nhân, nhất là vào thời điểm cao điểm cuối tháng.",
    "translationHint": "Giảm nhẹ, làm vơi bớt",
    "collocations": ["alleviate pressure", "alleviate stress"],
    "upgradeModule": {
      "simpleSentence": "This medicine will make the pain less.",
      "targetSlot": "make the pain less",
      "academicOptions": [
        { "text": "alleviate suffering", "nuance": "Làm dịu đi nỗi đau hoặc sự khốn khổ.", "formalityScore": 9 },
        { "text": "mitigate", "nuance": "Giảm thiểu (thường dùng cho rủi ro/tác động).", "formalityScore": 10 },
        { "text": "assuage", "nuance": "Làm nguôi ngoai (thường dùng cho cơn giận/nỗi sợ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "lev-", "meaning": "nhẹ/nâng lên (light/raise)", "relatedWords": [{ "word": "elevate", "meaning": "nâng cao" }, { "word": "levity", "meaning": "sự khinh suất" }, { "word": "lever", "meaning": "đòn bẩy" }] }
    }
  },
  {
    "id": "v147",
    "word": "ALTRUISTIC",
    "ipa": "ˌæltruˈɪstɪk",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Anh ấy tham gia lớp dạy kèm miễn phí với động cơ ALTRUISTIC, chỉ mong các em nhỏ trong xóm có thêm cơ hội học tập.",
    "translationHint": "Vị tha, không vụ lợi",
    "collocations": ["altruistic motives", "altruistic behavior"],
    "upgradeModule": {
      "simpleSentence": "He does charity work because he is a selfless person.",
      "targetSlot": "selfless person",
      "academicOptions": [
        { "text": "altruistic motives", "nuance": "Động cơ vị tha, vì lợi ích của người khác mà không mưu cầu cá nhân.", "formalityScore": 9 },
        { "text": "philanthropic", "nuance": "Nhân đạo, hay làm từ thiện (quy mô lớn).", "formalityScore": 10 },
        { "text": "benevolent", "nuance": "Nhân từ.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "alter-", "meaning": "khác (other)", "relatedWords": [{ "word": "alternative", "meaning": "sự thay thế" }, { "word": "alter ego", "meaning": "bản ngã khác" }] },
      "suffix": { "text": "-istic", "meaning": "thuộc về niềm tin/đặc điểm", "relatedWords": [] }
    }
  },
  {
    "id": "v148",
    "word": "ABERRANT",
    "ipa": "æˈberənt",
    "elo": 1130,
    "level": "advanced",
    "scenario": "Máy chủ có một hành vi ABERRANT vào lúc nửa đêm, nên đội kỹ thuật phải kiểm tra lại nhật ký hệ thống để tìm nguyên nhân.",
    "translationHint": "Bất thường, lệch lạc",
    "collocations": ["aberrant behavior", "aberrant results"],
    "upgradeModule": {
      "simpleSentence": "The test results showed some unusual behavior.",
      "targetSlot": "unusual",
      "academicOptions": [
        { "text": "aberrant cells", "nuance": "Tế bào đột biến, đi chệch khỏi sự phát triển bình thường.", "formalityScore": 10 },
        { "text": "anomalous", "nuance": "Bất thường, dị thường.", "formalityScore": 10 },
        { "text": "atypical", "nuance": "Không điển hình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "xa rời (away)", "relatedWords": [] },
      "root": { "text": "err-", "meaning": "đi lang thang/sai lầm (to wander/error)", "relatedWords": [{ "word": "error", "meaning": "sai lầm" }, { "word": "erratic", "meaning": "thất thường" }, { "word": "errand", "meaning": "việc vặt (đi tới đi lui)" }] }
    }
  },
  {
    "id": "v149",
    "word": "ANACHRONISTIC",
    "ipa": "əˌnækrəˈnɪstɪk",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Việc bắt nhân viên ghi giờ vào và giờ ra từng phút trong thời buổi làm việc từ xa là một cách làm ANACHRONISTIC, không còn phù hợp.",
    "translationHint": "Lỗi thời, sai thời điểm",
    "collocations": ["anachronistic practice", "anachronistic system"],
    "upgradeModule": {
      "simpleSentence": "Using a typewriter in a modern office is out of date.",
      "targetSlot": "out of date",
      "academicOptions": [
        { "text": "anachronistic approach", "nuance": "Cách tiếp cận không còn phù hợp với bối cảnh thời đại hiện nay.", "formalityScore": 9 },
        { "text": "antiquated", "nuance": "Cổ lỗ sĩ, cũ kỹ.", "formalityScore": 9 },
        { "text": "obsolete", "nuance": "Đã bị đào thải, không còn sử dụng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ana-", "meaning": "ngược lại/trái với (against)", "relatedWords": [] },
      "root": { "text": "chron-", "meaning": "thời gian (time)", "relatedWords": [{ "word": "chronology", "meaning": "niên đại học" }, { "word": "synchronize", "meaning": "đồng bộ" }] }
    }
  },
  {
    "id": "v150",
    "word": "ANECDOTAL",
    "ipa": "ˌænɪkˈdəʊtl",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Tin đồn công ty sắp tăng lương chỉ là thông tin ANECDOTAL từ vài người, chưa có thông báo chính thức nào từ ban lãnh đạo.",
    "translationHint": "Dựa trên lời kể, không chính thức",
    "collocations": ["anecdotal evidence", "anecdotal reports"],
    "upgradeModule": {
      "simpleSentence": "The doctor's report was based on personal stories, not science.",
      "targetSlot": "personal stories",
      "academicOptions": [
        { "text": "anecdotal evidence", "nuance": "Bằng chứng dựa trên trải nghiệm cá nhân đơn lẻ, chưa được kiểm chứng khoa học.", "formalityScore": 9 },
        { "text": "subjective account", "nuance": "Lời kể mang tính chủ quan.", "formalityScore": 9 },
        { "text": "unsubstantiated", "nuance": "Chưa được xác minh/không có căn cứ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "an-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "ekdot-", "meaning": "đưa ra/xuất bản (published - nghĩa là những chuyện 'chưa được công bố' chính thức)", "relatedWords": [] }
    }
  },
  {
    "id": "v151",
    "word": "ANOMALY",
    "ipa": "əˈnɒməli",
    "elo": 1170,
    "level": "advanced",
    "scenario": "Kết quả thử nghiệm hôm nay có một ANOMALY so với các lần trước, nên nhóm cần kiểm tra lại dữ liệu đầu vào trước khi kết luận.",
    "translationHint": "Sự bất thường, dị thường",
    "collocations": ["a statistical anomaly", "an anomaly in the data"],
    "upgradeModule": {
      "simpleSentence": "There is a strange thing in the data.",
      "targetSlot": "strange thing",
      "academicOptions": [
        { "text": "statistical anomaly", "nuance": "Sự bất thường trong số liệu thống kê.", "formalityScore": 9 },
        { "text": "aberration", "nuance": "Sự lệch lạc khỏi tiêu chuẩn thông thường.", "formalityScore": 10 },
        { "text": "irregularity", "nuance": "Sự không quy tắc, không đồng đều.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "a-", "meaning": "không (not/without)", "relatedWords": [{ "word": "amoral", "meaning": "không có đạo đức" }, { "word": "atypical", "meaning": "không điển hình" }] },
      "root": { "text": "homalos-", "meaning": "bằng phẳng/giống nhau (even/same)", "relatedWords": [{ "word": "homogeneous", "meaning": "đồng nhất" }] }
    }
  },
  {
    "id": "v152",
    "word": "ANTIQUATED",
    "ipa": "ˈæntɪkweɪtɪd",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Nhóm vẫn gửi các bảng tính rời rạc qua thư để quản lý dự án, cách làm ANTIQUATED này khiến việc theo dõi tiến độ rất khó khăn.",
    "translationHint": "Cổ lỗ sĩ, cũ kỹ",
    "collocations": ["antiquated system", "antiquated method"],
    "upgradeModule": {
      "simpleSentence": "This law is very old and should be changed.",
      "targetSlot": "very old",
      "academicOptions": [
        { "text": "antiquated system", "nuance": "Hệ thống lỗi thời, không còn phù hợp với hiện đại.", "formalityScore": 9 },
        { "text": "obsolete", "nuance": "Đã bị đào thải hoàn toàn.", "formalityScore": 10 },
        { "text": "outmoded", "nuance": "Lỗi mốt, không còn hợp thời.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "anti-", "meaning": "trước đây (before/ancient)", "relatedWords": [{ "word": "antique", "meaning": "đồ cổ" }, { "word": "anticipate", "meaning": "đoán trước" }] },
      "suffix": { "text": "-ated", "meaning": "hậu tố tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v153",
    "word": "APPREHENSIVE",
    "ipa": "ˌæprɪˈhensɪv",
    "elo": 1150,
    "level": "advanced",
    "scenario": "Tôi cảm thấy APPREHENSIVE trước buổi phỏng vấn đầu tiên, vì chưa biết người phỏng vấn sẽ hỏi những câu hỏi gì.",
    "translationHint": "E sợ, lo lắng về điều gì đó sắp xảy ra",
    "collocations": ["apprehensive about", "feel apprehensive"],
    "upgradeModule": {
      "simpleSentence": "I am a bit worried about the future.",
      "targetSlot": "worried",
      "academicOptions": [
        { "text": "apprehensive about", "nuance": "Cảm giác lo sợ, bất an nhẹ về một sự kiện sắp tới.", "formalityScore": 9 },
        { "text": "fearful", "nuance": "Sợ hãi (mức độ mạnh hơn).", "formalityScore": 7 },
        { "text": "trepidation", "nuance": "Sự run rẩy, lo sợ (danh từ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "prehend-", "meaning": "nắm lấy (to seize - nghĩa là 'nắm lấy' một ý nghĩ lo sợ trong đầu)", "relatedWords": [{ "word": "comprehend", "meaning": "thấu hiểu" }, { "word": "apprehend", "meaning": "bắt giữ" }] },
      "suffix": { "text": "-ive", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v154",
    "word": "ARDUOUS",
    "ipa": "ˈɑːdjuəs",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Leo lên đỉnh núi trong một ngày là một hành trình ARDUOUS, nhưng khi đứng trên đỉnh và nhìn bình minh thì mọi mệt nhọc đều đáng.",
    "translationHint": "Gian nan, cực nhọc",
    "collocations": ["arduous journey", "arduous task"],
    "upgradeModule": {
      "simpleSentence": "It was a very difficult and long journey.",
      "targetSlot": "difficult and long",
      "academicOptions": [
        { "text": "arduous task", "nuance": "Công việc đòi hỏi nỗ lực cực lớn và kéo dài.", "formalityScore": 9 },
        { "text": "strenuous", "nuance": "Căng thẳng, đòi hỏi nhiều thể lực/trí lực.", "formalityScore": 8 },
        { "text": "laborious", "nuance": "Cần cù, tốn nhiều công sức.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ardu-", "meaning": "dốc/cao/khó (steep/difficult)", "relatedWords": [{ "word": "ardor", "meaning": "nhiệt huyết (nóng bỏng)" }] },
      "suffix": { "text": "-ous", "meaning": "đầy rẫy", "relatedWords": [] }
    }
  },
  {
    "id": "v155",
    "word": "AUSTERE",
    "ipa": "ɒˈstɪə",
    "elo": 1240,
    "level": "advanced",
    "scenario": "Ông ấy có lối sống AUSTERE, chỉ dùng những đồ dùng cần thiết, không mua sắm thứ gì xa xỉ và tiết kiệm gần như mọi khoản chi.",
    "translationHint": "Khắc khổ, giản dị quá mức",
    "collocations": ["austere lifestyle", "austere living conditions"],
    "upgradeModule": {
      "simpleSentence": "The room is very simple with no decoration.",
      "targetSlot": "simple with no decoration",
      "academicOptions": [
        { "text": "austere style", "nuance": "Phong cách tối giản đến mức khắc nghiệt, không có trang trí.", "formalityScore": 9 },
        { "text": "stark", "nuance": "Hoàn toàn đơn điệu, tương phản mạnh.", "formalityScore": 8 },
        { "text": "ascetic", "nuance": "Khổ hạnh (thiên về tôn giáo/kỷ luật cá nhân).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "auster-", "meaning": "khô/khắt khe (dry/harsh)", "relatedWords": [{ "word": "austerity", "meaning": "chính sách thắt lưng buộc bụng" }] }
    }
  },
  {
    "id": "v156",
    "word": "BANAL",
    "ipa": "bəˈnɑːl",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Bài phát biểu của diễn giả khá BANAL, toàn những câu nói chung chung nên khán giả không mấy hứng thú theo dõi đến cuối.",
    "translationHint": "Tầm thường, vô vị, sáo rỗng",
    "collocations": ["banal remark", "banal conversation"],
    "upgradeModule": {
      "simpleSentence": "The plot of the movie is very common and boring.",
      "targetSlot": "common and boring",
      "academicOptions": [
        { "text": "banal observation", "nuance": "Nhận xét tầm thường, ai cũng biết, thiếu tính độc đáo.", "formalityScore": 9 },
        { "text": "trite", "nuance": "Cũ rích, lặp lại quá nhiều.", "formalityScore": 10 },
        { "text": "prosaic", "nuance": "Tẻ nhạt, thiếu chất thơ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ban-", "meaning": "mệnh lệnh/công cộng (decree - nghĩa gốc là thứ gì đó 'công cộng' nên ai cũng dùng được dẫn đến tầm thường)", "relatedWords": [{ "word": "ban", "meaning": "lệnh cấm" }, { "word": "abandon", "meaning": "từ bỏ (đưa ra khỏi tầm kiểm soát)" }] }
    }
  },
  {
    "id": "v157",
    "word": "BENEVOLENT",
    "ipa": "bəˈnevələnt",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Người quản lý cũ rất BENEVOLENT, luôn quan tâm đến sức khỏe và hoàn cảnh của nhân viên, và sẵn sàng giúp đỡ khi có việc gấp.",
    "translationHint": "Nhân từ, rộng lượng",
    "collocations": ["benevolent leader", "benevolent attitude"],
    "upgradeModule": {
      "simpleSentence": "He is a very kind old man.",
      "targetSlot": "kind",
      "academicOptions": [
        { "text": "benevolent leader", "nuance": "Nhà lãnh đạo nhân từ, luôn lo cho lợi ích của cấp dưới.", "formalityScore": 9 },
        { "text": "philanthropic", "nuance": "Thương người, hay làm từ thiện.", "formalityScore": 10 },
        { "text": "altruistic", "nuance": "Vị tha, sống vì người khác.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "bene-", "meaning": "tốt (well/good)", "relatedWords": [{ "word": "benefit", "meaning": "lợi ích" }, { "word": "benediction", "meaning": "lời chúc phúc" }] },
      "root": { "text": "vol-", "meaning": "ý muốn (will)", "relatedWords": [{ "word": "voluntary", "meaning": "tự nguyện" }, { "word": "malevolent", "meaning": "ác ý (ngược lại)" }] }
    }
  },
  {
    "id": "v158",
    "word": "CALLOUS",
    "ipa": "ˈkæləs",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Việc thông báo nghỉ việc qua tin nhắn một cách CALLOUS khiến nhiều người trong nhóm buồn và thất vọng về cách công ty đối xử.",
    "translationHint": "Vô tâm, nhẫn tâm",
    "collocations": ["callous attitude", "callous remark"],
    "upgradeModule": {
      "simpleSentence": "She was very cold and didn't care about his feelings.",
      "targetSlot": "cold and didn't care",
      "academicOptions": [
        { "text": "callous disregard", "nuance": "Sự coi thường nhẫn tâm, không chút mảy may cảm xúc.", "formalityScore": 9 },
        { "text": "heartless", "nuance": "Vô tâm (thông dụng).", "formalityScore": 7 },
        { "text": "insensitive", "nuance": "Thiếu nhạy cảm/vô tình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "call-", "meaning": "da dày/vết chai (hard skin)", "relatedWords": [{ "word": "callus", "meaning": "vết chai tay" }] }
    }
  },
  {
    "id": "v159",
    "word": "CAPITULATE",
    "ipa": "kəˈpɪtʃʊleɪt",
    "elo": 1250,
    "level": "advanced",
    "scenario": "Sau nhiều ngày thương lượng, bên cung cấp đành CAPITULATE và chấp nhận giảm giá theo đề nghị của chúng tôi.",
    "translationHint": "Đầu hàng, chịu khuất phục",
    "collocations": ["capitulate to pressure", "capitulate to demands"],
    "upgradeModule": {
      "simpleSentence": "The army finally gave up.",
      "targetSlot": "gave up",
      "academicOptions": [
        { "text": "capitulate to demands", "nuance": "Chấp nhận đầu hàng và tuân theo các điều khoản bắt buộc.", "formalityScore": 10 },
        { "text": "surrender", "nuance": "Đầu hàng (trung tính).", "formalityScore": 7 },
        { "text": "yield", "nuance": "Nhượng bộ, chịu thua.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "capit-", "meaning": "đầu (head - nghĩa gốc là liệt kê các đầu mục điều kiện để đầu hàng)", "relatedWords": [{ "word": "capital", "meaning": "thủ đô/vốn" }, { "word": "captain", "meaning": "thuyền trưởng/đội trưởng" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v160",
    "word": "CIRCUMVENT",
    "ipa": "ˌsɜːkəmˈvent",
    "elo": 1230,
    "level": "advanced",
    "scenario": "Để khỏi phải chờ lâu, nhóm tìm cách CIRCUMVENT thủ tục đăng ký dài dòng bằng cách nộp hồ sơ qua cổng trực tuyến của văn phòng.",
    "translationHint": "Dùng mưu mẹo để lách luật",
    "collocations": ["circumvent the rules", "circumvent the process"],
    "upgradeModule": {
      "simpleSentence": "They tried to go around the rules.",
      "targetSlot": "go around",
      "academicOptions": [
        { "text": "circumvent the law", "nuance": "Tìm kẽ hở để lách luật một cách khôn ngoan.", "formalityScore": 9 },
        { "text": "bypass", "nuance": "Đi vòng qua, bỏ qua.", "formalityScore": 7 },
        { "text": "evade", "nuance": "Lẩn tránh (trách nhiệm/thuế).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "circum-", "meaning": "vòng quanh (around)", "relatedWords": [{ "word": "circumstance", "meaning": "hoàn cảnh" }, { "word": "circulate", "meaning": "lưu thông" }] },
      "root": { "text": "ven-", "meaning": "đến (to come)", "relatedWords": [{ "word": "convene", "meaning": "tụ họp" }, { "word": "prevent", "meaning": "ngăn chặn (đến trước để chặn)" }, { "word": "event", "meaning": "sự kiện" }] }
    }
  },
  {
    "id": "v161",
    "word": "CLANDESTINE",
    "ipa": "klænˈdestɪn",
    "elo": 1270,
    "level": "advanced",
    "scenario": "Hai nhóm bạn có một buổi gặp CLANDESTINE ở quán cà phê vắng, vì muốn giữ bất ngờ cho sinh nhật của người bạn thân.",
    "translationHint": "Bí mật, lén lút",
    "collocations": ["clandestine meeting", "a clandestine gathering"],
    "upgradeModule": {
      "simpleSentence": "The spies had a secret meeting.",
      "targetSlot": "secret",
      "academicOptions": [
        { "text": "clandestine operation", "nuance": "Một hoạt động bí mật, thường là bất hợp pháp hoặc ám muội.", "formalityScore": 10 },
        { "text": "surreptitious", "nuance": "Lén lút, vụng trộm.", "formalityScore": 10 },
        { "text": "covert", "nuance": "Che đậy, không công khai (ngược với overt).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "clam-", "meaning": "bí mật/che giấu (secret/hidden)", "relatedWords": [] }
    }
  },
  {
    "id": "v162",
    "word": "COERCE",
    "ipa": "kəʊˈɜːs",
    "elo": 1210,
    "level": "advanced",
    "scenario": "Quản lý không được COERCE nhân viên làm thêm giờ khi họ đã từ chối, vì điều đó đi ngược lại quyền lợi của người lao động.",
    "translationHint": "Ép buộc, cưỡng bức",
    "collocations": ["coerce into", "coerce someone to"],
    "upgradeModule": {
      "simpleSentence": "He was forced to sign the paper.",
      "targetSlot": "forced",
      "academicOptions": [
        { "text": "coerce into", "nuance": "Dùng quyền lực hoặc đe dọa để ép ai đó làm việc họ không muốn.", "formalityScore": 10 },
        { "text": "compel", "nuance": "Bắt buộc (do hoàn cảnh hoặc luật lệ).", "formalityScore": 8 },
        { "text": "browbeat", "nuance": "Hăm dọa, nạt nộ để ép buộc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau/hoàn toàn", "relatedWords": [] },
      "root": { "text": "arcere-", "meaning": "kiềm chế/nhốt lại (to enclose/restrain)", "relatedWords": [{ "word": "ark", "meaning": "con tàu cứu thế (nơi nhốt/chứa)" }, { "word": "exercise", "meaning": "bài tập (nghĩa gốc là rèn luyện trong khuôn khổ)" }] }
    }
  },
  {
    "id": "v163",
    "word": "COMPLACENT",
    "ipa": "kəmˈpleɪsnt",
    "elo": 1170,
    "level": "advanced",
    "scenario": "Dù đã có chứng chỉ, bạn cũng không nên COMPLACENT, vì công nghệ thay đổi nhanh và kiến thức cũ sẽ lỗi thời sau vài năm.",
    "translationHint": "Tự mãn, hài lòng với bản thân",
    "collocations": ["complacent about", "grow complacent"],
    "upgradeModule": {
      "simpleSentence": "He is too happy with his current success and doesn't want to try harder.",
      "targetSlot": "too happy with his current success",
      "academicOptions": [
        { "text": "become complacent", "nuance": "Sự tự mãn nguy hiểm dẫn đến việc thiếu cảnh giác hoặc ngừng cố gắng.", "formalityScore": 9 },
        { "text": "self-satisfied", "nuance": "Tự hài lòng (thông dụng).", "formalityScore": 7 },
        { "text": "smug", "nuance": "Tự phụ, vẻ mặt đắc ý một cách đáng ghét.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "plac-", "meaning": "làm hài lòng (to please)", "relatedWords": [{ "word": "please", "meaning": "làm hài lòng" }, { "word": "placid", "meaning": "bình thản" }, { "word": "placate", "meaning": "xoa dịu" }] }
    }
  },
  {
    "id": "v164",
    "word": "CONCEDE",
    "ipa": "kənˈsiːd",
    "elo": 1150,
    "level": "advanced",
    "scenario": "Sau khi nghe lập luận rõ ràng, anh ấy đành CONCEDE rằng phương án của tôi hợp lý hơn trong trường hợp này.",
    "translationHint": "Thừa nhận (thường là miễn cưỡng)",
    "collocations": ["concede defeat", "concede a point"],
    "upgradeModule": {
      "simpleSentence": "He finally agreed that he was wrong.",
      "targetSlot": "agreed",
      "academicOptions": [
        { "text": "concede defeat", "nuance": "Thừa nhận thất bại sau khi đã cố gắng hết sức.", "formalityScore": 9 },
        { "text": "acknowledge", "nuance": "Công nhận sự hiện diện/sự thật của cái gì đó.", "formalityScore": 8 },
        { "text": "acquiesce", "nuance": "Bằng lòng, ưng thuận (dù không thích lắm).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "ced-", "meaning": "đi/nhường bước (to go/yield)", "relatedWords": [{ "word": "precede", "meaning": "đi trước" }, { "word": "recede", "meaning": "lùi lại" }, { "word": "exceed", "meaning": "vượt quá" }] }
    }
  },
  {
    "id": "v165",
    "word": "CONDESCENDING",
    "ipa": "ˌkɒndɪˈsendɪŋ",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Giọng điệu CONDESCENDING khi hướng dẫn người mới khiến ai nghe cũng thấy mình bị coi thường, dù nội dung nói không sai.",
    "translationHint": "Ra vẻ bề trên, khinh khỉnh",
    "collocations": ["condescending tone", "condescending attitude"],
    "upgradeModule": {
      "simpleSentence": "He talks to people like they are stupid.",
      "targetSlot": "talks to people like they are stupid",
      "academicOptions": [
        { "text": "condescending tone", "nuance": "Giọng điệu hạ mình để tỏ vẻ bề trên, coi thường người khác.", "formalityScore": 9 },
        { "text": "patronizing", "nuance": "Ra vẻ bảo trợ nhưng thực chất là coi thường.", "formalityScore": 10 },
        { "text": "supercilious", "nuance": "Kiêu kỳ, hất hàm sai khiến.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "descend-", "meaning": "đi xuống (nghĩa là hạ mình xuống để người khác thấy mình đang ở cao hơn)", "relatedWords": [{ "word": "descendant", "meaning": "hậu duệ" }] }
    }
  },
  {
    "id": "v166",
    "word": "CONVOLUTED",
    "ipa": "ˈkɒnvəluːtɪd",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Hướng dẫn tính thuế thu nhập trong tài liệu này khá CONVOLUTED, đọc ba lần mà vẫn chưa hiểu rõ cách tính từng khoản.",
    "translationHint": "Phức tạp, rắc rối",
    "collocations": ["convoluted process", "convoluted explanation"],
    "upgradeModule": {
      "simpleSentence": "The explanation was very complex and hard to follow.",
      "targetSlot": "complex and hard to follow",
      "academicOptions": [
        { "text": "convoluted argument", "nuance": "Lập luận xoắn xuýt, rắc rối thái quá gây khó hiểu.", "formalityScore": 9 },
        { "text": "intricate", "nuance": "Tinh vi, phức tạp (nghĩa tích cực hơn).", "formalityScore": 8 },
        { "text": "labyrinthine", "nuance": "Rắc rối như mê cung.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "volv-", "meaning": "cuộn/xoay (to roll)", "relatedWords": [{ "word": "evolve", "meaning": "tiến hóa (cuộn ra)" }, { "word": "revolve", "meaning": "xoay quanh" }, { "word": "volume", "meaning": "cuốn sách (cuộn giấy thời xưa)" }] },
      "suffix": { "text": "-uted", "meaning": "tính từ", "relatedWords": [] }
    }
  },
  {
    "id": "v167",
    "word": "CREDULOUS",
    "ipa": "ˈkredjʊləs",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Đừng quá CREDULOUS khi gặp lời hứa việc nhẹ lương cao trên mạng, hãy kiểm tra thông tin công ty và đọc kỹ hợp đồng trước.",
    "translationHint": "Cả tin, dễ tin người",
    "collocations": ["credulous people", "a credulous audience"],
    "upgradeModule": {
      "simpleSentence": "He is very easy to trick because he believes everything.",
      "targetSlot": "believes everything",
      "academicOptions": [
        { "text": "too credulous", "nuance": "Quá ngây thơ, tin vào những thứ thiếu căn cứ.", "formalityScore": 8 },
        { "text": "gullible", "nuance": "Dễ tin, dễ bị lừa (thông dụng).", "formalityScore": 6 },
        { "text": "naive", "nuance": "Ngây thơ, khờ dại.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cred-", "meaning": "tin tưởng (believe)", "relatedWords": [{ "word": "credit", "meaning": "tín dụng" }, { "word": "incredible", "meaning": "khó tin" }, { "word": "creed", "meaning": "tín ngưỡng" }] },
      "suffix": { "text": "-ulous", "meaning": "đầy rẫy/có xu hướng", "relatedWords": [{ "word": "garrulous", "meaning": "nói nhiều" }] }
    }
  },
  {
    "id": "v168",
    "word": "CURTAIL",
    "ipa": "kɜːˈteɪl",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Để tiết kiệm, gia đình quyết định CURTAIL các khoản chi không cần thiết như ăn ngoài thường xuyên và mua sắm trực tuyến.",
    "translationHint": "Cắt bớt, rút ngắn",
    "collocations": ["curtail spending", "curtail costs"],
    "upgradeModule": {
      "simpleSentence": "We need to limit the time of the meeting.",
      "targetSlot": "limit the time",
      "academicOptions": [
        { "text": "curtail spending", "nuance": "Cắt giảm chi tiêu một cách quyết liệt.", "formalityScore": 9 },
        { "text": "abbreviate", "nuance": "Viết tắt, rút ngắn (văn bản).", "formalityScore": 9 },
        { "text": "truncate", "nuance": "Cắt cụt (thường dùng trong toán học/lập trình).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "curt-", "meaning": "ngắn (short)", "relatedWords": [{ "word": "curt", "meaning": "cộc lốc/ngắn gọn" }] },
      "suffix": { "text": "tail-", "meaning": "cắt (to cut - như là 'cắt đuôi')", "relatedWords": [{ "word": "tailor", "meaning": "thợ may (người cắt vải)" }, { "word": "detail", "meaning": "chi tiết (cắt nhỏ ra)" }] }
    }
  },
  {
    "id": "v169",
    "word": "CYNICISM",
    "ipa": "ˈsɪnɪsɪzəm",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Sự CYNICISM của anh ấy với các ứng dụng học ngoại ngữ đến từ việc đã thử rất nhiều nhưng chưa thấy tiến bộ rõ rệt nào.",
    "translationHint": "Thái độ hoài nghi, yếm thế",
    "collocations": ["cynicism about", "growing cynicism"],
    "upgradeModule": {
      "simpleSentence": "He has a very negative view of life.",
      "targetSlot": "negative view of life",
      "academicOptions": [
        { "text": "pervasive cynicism", "nuance": "Sự hoài nghi lan tỏa, tin rằng mọi người chỉ hành động vì tư lợi.", "formalityScore": 9 },
        { "text": "skepticism", "nuance": "Sự hoài nghi (khách quan, khoa học hơn).", "formalityScore": 8 },
        { "text": "pessimism", "nuance": "Sự bi quan.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cyn-", "meaning": "chó (dog)", "relatedWords": [{ "word": "cynic", "meaning": "người hay chỉ trích" }] },
      "suffix": { "text": "-ism", "meaning": "chủ nghĩa/trạng thái", "relatedWords": [] }
    }
  },
  {
    "id": "v170",
    "word": "DEBILITATING",
    "ipa": "dɪˈbɪlɪteɪtɪŋ",
    "elo": 1240,
    "level": "advanced",
    "scenario": "Cơn đau đầu DEBILITATING khiến tôi không thể đọc sách hay làm việc suốt buổi chiều, nên phải nghỉ ngơi ở nhà cả ngày.",
    "translationHint": "Làm suy yếu, làm kiệt sức",
    "collocations": ["debilitating pain", "debilitating disease"],
    "upgradeModule": {
      "simpleSentence": "The disease makes him very weak.",
      "targetSlot": "makes him very weak",
      "academicOptions": [
        { "text": "debilitating illness", "nuance": "Căn bệnh làm suy nhược cơ thể nghiêm trọng, mất khả năng lao động.", "formalityScore": 10 },
        { "text": "crippling", "nuance": "Làm tê liệt, gây tàn phế (nghĩa đen và bóng).", "formalityScore": 8 },
        { "text": "enervating", "nuance": "Làm kiệt quệ tinh thần/sức lực.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "làm giảm/ngược lại", "relatedWords": [] },
      "root": { "text": "bil/bilit-", "meaning": "sức mạnh (strength - bắt nguồn từ 'de-ability' làm mất khả năng)", "relatedWords": [{ "word": "ability", "meaning": "khả năng" }] }
    }
  },
  {
    "id": "v171",
    "word": "DELINEATE",
    "ipa": "dɪˈlɪnieɪt",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Bản kế hoạch cần DELINEATE rõ trách nhiệm của từng người, để không ai đùn đẩy công việc cho người khác khi có vấn đề phát sinh.",
    "translationHint": "Vạch ra, mô tả chi tiết",
    "collocations": ["delineate responsibilities", "delineate the scope"],
    "upgradeModule": {
      "simpleSentence": "Can you describe the plan more clearly?",
      "targetSlot": "describe the plan",
      "academicOptions": [
        { "text": "clearly delineate", "nuance": "Vạch ra ranh giới hoặc chi tiết một cách cực kỳ rõ nét.", "formalityScore": 10 },
        { "text": "outline", "nuance": "Phác thảo sơ bộ.", "formalityScore": 7 },
        { "text": "depict", "nuance": "Miêu tả (thường dùng cho nghệ thuật/văn học).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống/hoàn toàn", "relatedWords": [] },
      "root": { "text": "line-", "meaning": "đường kẻ (line)", "relatedWords": [{ "word": "linear", "meaning": "tuyến tính" }, { "word": "lineage", "meaning": "dòng dõi" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v172",
    "word": "DISCREPANCY",
    "ipa": "dɪˈskrepənsi",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Có một DISCREPANCY giữa số tiền ghi trên hóa đơn và số tiền trong sao kê ngân hàng, nên tôi đã gọi hỏi lại bộ phận kế toán.",
    "translationHint": "Sự khác nhau, không thống nhất",
    "collocations": ["a discrepancy between", "a discrepancy in the records"],
    "upgradeModule": {
      "simpleSentence": "There is a difference between the two reports.",
      "targetSlot": "difference",
      "academicOptions": [
        { "text": "major discrepancy", "nuance": "Sự khác biệt đáng kể giữa hai thứ lẽ ra phải giống nhau.", "formalityScore": 9 },
        { "text": "divergence", "nuance": "Sự phân kỳ, đi chệch hướng.", "formalityScore": 10 },
        { "text": "inconsistency", "nuance": "Sự không nhất quán.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "dis-", "meaning": "rời ra/không (apart)", "relatedWords": [] },
      "root": { "text": "crep-", "meaning": "kêu răng rắc/nứt (to rattle/crack - nghĩa là có vết nứt trong sự thống nhất)", "relatedWords": [{ "word": "decrepit", "meaning": "già yếu/đổ nát" }] }
    }
  },
  {
    "id": "v173",
    "word": "DISMISSIVE",
    "ipa": "dɪsˈmɪsɪv",
    "elo": 1170,
    "level": "advanced",
    "scenario": "Anh ấy có thái độ DISMISSIVE khi nghe ý kiến của em, chỉ phất tay rồi nói tiếp mà không suy nghĩ thêm về đề xuất đó.",
    "translationHint": "Gạt bỏ, coi thường",
    "collocations": ["dismissive attitude", "dismissive tone"],
    "upgradeModule": {
      "simpleSentence": "He ignored my idea and didn't think it was important.",
      "targetSlot": "ignored my idea",
      "academicOptions": [
        { "text": "dismissive attitude", "nuance": "Thái độ gạt đi ngay lập tức vì cho rằng không đáng quan tâm.", "formalityScore": 9 },
        { "text": "contemptuous", "nuance": "Khinh rẻ, coi thường.", "formalityScore": 10 },
        { "text": "disdainful", "nuance": "Coi khinh.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "dis-", "meaning": "rời đi", "relatedWords": [] },
      "root": { "text": "miss-", "meaning": "gửi đi (to send - nghĩa là đuổi đi, không cho ở lại trong đầu)", "relatedWords": [{ "word": "mission", "meaning": "nhiệm vụ" }, { "word": "missile", "meaning": "tên lửa" }, { "word": "admit", "meaning": "nhận vào" }] }
    }
  },
  {
    "id": "v174",
    "word": "DISPARATE",
    "ipa": "ˈdɪspərət",
    "elo": 1210,
    "level": "advanced",
    "scenario": "Phải gom các nguồn tài liệu DISPARATE gồm sách, bài báo và đoạn phim thành một bài tổng quan hoàn chỉnh cho buổi thuyết trình.",
    "translationHint": "Khác hẳn nhau, tạp nham",
    "collocations": ["disparate sources", "disparate elements"],
    "upgradeModule": {
      "simpleSentence": "The team has very different groups of people.",
      "targetSlot": "very different",
      "academicOptions": [
        { "text": "disparate elements", "nuance": "Các thành phần khác biệt hoàn toàn về bản chất, khó hòa nhập.", "formalityScore": 10 },
        { "text": "diverse", "nuance": "Đa dạng (nghĩa tích cực hơn).", "formalityScore": 7 },
        { "text": "heterogeneous", "nuance": "Hỗn hợp, không đồng nhất.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "dis-", "meaning": "không/tách ra", "relatedWords": [] },
      "root": { "text": "par-", "meaning": "ngang hàng (equal)", "relatedWords": [{ "word": "parity", "meaning": "sự ngang hàng" }, { "word": "compare", "meaning": "so sánh (đặt ngang nhau)" }] }
    }
  },
  {
    "id": "v175",
    "word": "DRACONIAN",
    "ipa": "drəˈkəʊniən",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Quy định trừ điểm của lớp học này khá DRACONIAN, đi trễ một phút cũng bị trừ điểm nên cả nhóm đều lo lắng khi đến muộn.",
    "translationHint": "Hà khắc, khắc nghiệt",
    "collocations": ["draconian rules", "draconian measures"],
    "upgradeModule": {
      "simpleSentence": "The new rules are very strict and unfair.",
      "targetSlot": "very strict and unfair",
      "academicOptions": [
        { "text": "draconian measures", "nuance": "Biện pháp trừng phạt cực kỳ nặng nề và tàn nhẫn.", "formalityScore": 10 },
        { "text": "stringent", "nuance": "Nghiêm ngặt, chặt chẽ (về quy tắc).", "formalityScore": 9 },
        { "text": "rigorous", "nuance": "Khắt khe, nghiêm túc.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "Draco-", "meaning": "Draco (vị luật sư thời Hy Lạp cổ đại nổi tiếng với bộ luật cực kỳ đẫm máu)", "relatedWords": [] }
    }
  },
  {
    "id": "v176",
    "word": "DUPLICITOUS",
    "ipa": "djuːˈplɪsɪtəs",
    "elo": 1300,
    "level": "advanced",
    "scenario": "Anh ấy có hành vi DUPLICITOUS: trong cuộc họp thì khen dự án, nhưng sau đó lại nói xấu với người khác mà không hề giải thích.",
    "translationHint": "Hai mặt, gian trá",
    "collocations": ["duplicitous behavior", "a duplicitous person"],
    "upgradeModule": {
      "simpleSentence": "I don't trust him because he is a liar.",
      "targetSlot": "liar",
      "academicOptions": [
        { "text": "duplicitous behavior", "nuance": "Hành vi lừa dối có tính chất hai mặt, thiếu trung thực.", "formalityScore": 9 },
        { "text": "deceitful", "nuance": "Dối trá.", "formalityScore": 8 },
        { "text": "mendacious", "nuance": "Hay nói dối (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "du-", "meaning": "hai (two)", "relatedWords": [] },
      "root2": { "text": "plic-", "meaning": "gấp (to fold - nghĩa là 'gấp đôi' lại để che giấu sự thật)", "relatedWords": [{ "word": "duplicate", "meaning": "nhân bản" }, { "word": "complicit", "meaning": "đồng lõa" }] }
    }
  },
  {
    "id": "v177",
    "word": "ELUSIVE",
    "ipa": "ɪˈluːsɪv",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Lỗi này rất ELUSIVE, lúc nào cũng xuất hiện ngẫu nhiên, nên nhóm mất cả buổi chiều chỉ để tái hiện được đúng tình huống gây lỗi.",
    "translationHint": "Khó nắm bắt, hay lảng tránh",
    "collocations": ["elusive bug", "elusive goal"],
    "upgradeModule": {
      "simpleSentence": "The answer was hard to find.",
      "targetSlot": "hard to find",
      "academicOptions": [
        { "text": "elusive concept", "nuance": "Khái niệm mơ hồ, khó có thể định nghĩa hay hiểu rõ.", "formalityScore": 9 },
        { "text": "evasive", "nuance": "Lảng tránh (trả lời).", "formalityScore": 9 },
        { "text": "subtle", "nuance": "Tinh tế, khó nhận ra.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "lud/lus-", "meaning": "chơi/đùa giỡn (to play - nghĩa là 'chơi trò trốn tìm' với sự thật)", "relatedWords": [{ "word": "illusion", "meaning": "ảo giác" }, { "word": "delude", "meaning": "đánh lừa" }, { "word": "collude", "meaning": "cấu kết" }] }
    }
  },
  {
    "id": "v178",
    "word": "EMULATE",
    "ipa": "ˈemjʊleɪt",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Tôi cố gắng EMULATE cách trưởng nhóm giữ bình tĩnh khi họp với khách hàng khó tính, lắng nghe trước rồi mới đưa ra đề xuất.",
    "translationHint": "Noi gương, học tập theo",
    "collocations": ["emulate someone's style", "emulate a success"],
    "upgradeModule": {
      "simpleSentence": "He tried to copy his father's success.",
      "targetSlot": "copy",
      "academicOptions": [
        { "text": "strive to emulate", "nuance": "Cố gắng bắt chước để đạt được thành tựu tương tự hoặc tốt hơn.", "formalityScore": 9 },
        { "text": "imitate", "nuance": "Bắt chước (trung tính).", "formalityScore": 7 },
        { "text": "mimic", "nuance": "Nhại lại (thường mang nghĩa trêu chọc).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "aemul-", "meaning": "ganh đua/bằng hữu (rivaling)", "relatedWords": [{ "word": "emulous", "meaning": "có tính ganh đua" }] }
    }
  },
  {
    "id": "v179",
    "word": "EQUIVOCATE",
    "ipa": "ɪˈkwɪvəkeɪt",
    "elo": 1290,
    "level": "advanced",
    "scenario": "Khi được hỏi khi nào sẽ hoàn thành, anh ấy EQUIVOCATE và không trả lời rõ ràng, khiến cả nhóm vẫn chưa biết thời hạn cụ thể.",
    "translationHint": "Nói mập mờ, lập lờ để lừa dối",
    "collocations": ["equivocate about", "equivocate about the timeline"],
    "upgradeModule": {
      "simpleSentence": "He didn't give a straight answer.",
      "targetSlot": "didn't give a straight answer",
      "academicOptions": [
        { "text": "stop equivocating", "nuance": "Ngừng dùng lời lẽ mập mờ để né tránh cam kết.", "formalityScore": 10 },
        { "text": "prevaricate", "nuance": "Nói quanh co để tránh sự thật.", "formalityScore": 10 },
        { "text": "hedge", "nuance": "Nói nước đôi để bảo vệ bản thân.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "equi-", "meaning": "bằng nhau (equal)", "relatedWords": [{ "word": "equivalent", "meaning": "tương đương" }] },
      "root2": { "text": "voc-", "meaning": "tiếng nói (voice - nghĩa là nói hai thứ có trọng lượng bằng nhau dẫn đến lập lờ)", "relatedWords": [{ "word": "vocal", "meaning": "thuộc về giọng nói" }, { "word": "advocate", "meaning": "ủng hộ" }] }
    }
  },
  {
    "id": "v180",
    "word": "EXORBITANT",
    "ipa": "ɪɡˈzɔːbɪtənt",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Giá một ly cà phê ở khu du lịch này khá EXORBITANT, gấp ba lần giá ở quán gần nhà, nên tôi quyết định ngồi quán nhỏ hơn.",
    "translationHint": "Quá mức, cắt cổ (về giá cả)",
    "collocations": ["exorbitant prices", "an exorbitant fee"],
    "upgradeModule": {
      "simpleSentence": "The rent for this apartment is too high.",
      "targetSlot": "too high",
      "academicOptions": [
        { "text": "exorbitant prices", "nuance": "Mức giá quá cao, vượt xa giới hạn hợp lý.", "formalityScore": 9 },
        { "text": "excessive", "nuance": "Quá mức.", "formalityScore": 8 },
        { "text": "extortionate", "nuance": "Đắt như trấn lột.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "orbit-", "meaning": "quỹ đạo/đường mòn (track - nghĩa là văng ra khỏi quỹ đạo bình thường)", "relatedWords": [{ "word": "orbit", "meaning": "quỹ đạo" }] }
    }
  },
  {
    "id": "v181",
    "word": "EXPEDIENT",
    "ipa": "ɪkˈspiːdiənt",
    "elo": 1230,
    "level": "advanced",
    "scenario": "Thấy máy in ở văn phòng bị hỏng, anh Tuấn chọn cách EXPEDIENT là mượn máy của phòng bên cạnh để in gấp tài liệu.",
    "translationHint": "Tiện lợi nhất thời, thực dụng",
    "collocations": ["an expedient solution", "an expedient fix"],
    "upgradeModule": {
      "simpleSentence": "This is a quick way to solve the problem for now.",
      "targetSlot": "quick way",
      "academicOptions": [
        { "text": "politically expedient", "nuance": "Tiện lợi về mặt chính trị nhưng có thể không đúng đắn về đạo đức.", "formalityScore": 9 },
        { "text": "pragmatic", "nuance": "Thực dụng, thực tế.", "formalityScore": 7 },
        { "text": "makeshift", "nuance": "Tạm bợ, dùng thay thế lúc cấp bách.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "ped-", "meaning": "chân (foot - nghĩa gốc là giải phóng cái chân đang bị vướng để đi cho nhanh)", "relatedWords": [{ "word": "pedal", "meaning": "bàn đạp" }, { "word": "pedestrian", "meaning": "người đi bộ" }, { "word": "expedition", "meaning": "cuộc thám hiểm" }] }
    }
  },
  {
    "id": "v182",
    "word": "EXTRANEOUS",
    "ipa": "ɪkˈstreɪniəs",
    "elo": 1250,
    "level": "advanced",
    "scenario": "Khi làm bài tập nhóm, em nên bỏ những đoạn EXTRANEOUS không liên quan đến chủ đề để bài viết gọn và rõ ràng hơn.",
    "translationHint": "Không liên quan, ngoài lề",
    "collocations": ["extraneous details", "extraneous information"],
    "upgradeModule": {
      "simpleSentence": "The report has too much unnecessary information.",
      "targetSlot": "unnecessary",
      "academicOptions": [
        { "text": "extraneous details", "nuance": "Các chi tiết thừa thãi, không liên quan đến cốt lõi vấn đề.", "formalityScore": 9 },
        { "text": "irrelevant", "nuance": "Không liên quan.", "formalityScore": 7 },
        { "text": "superfluous", "nuance": "Dư thừa, quá mức cần thiết.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "extra-", "meaning": "bên ngoài (outside)", "relatedWords": [{ "word": "extraordinary", "meaning": "phi thường" }, { "word": "extravagant", "meaning": "phung phí" }] },
      "root": { "text": "ane-", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v183",
    "word": "FALLACIOUS",
    "ipa": "fəˈleɪʃəs",
    "elo": 1270,
    "level": "advanced",
    "scenario": "Bạn ấy đưa ra lập luận FALLACIOUS rằng cứ học nhiều là chắc chắn được điểm cao, nên cả nhóm phải tranh luận mãi.",
    "translationHint": "Sai lầm, ngụy biện",
    "collocations": ["a fallacious argument", "fallacious reasoning"],
    "upgradeModule": {
      "simpleSentence": "His argument is based on false ideas.",
      "targetSlot": "based on false ideas",
      "academicOptions": [
        { "text": "fallacious reasoning", "nuance": "Cách suy luận có vẻ hợp lý nhưng thực chất là sai lầm logic.", "formalityScore": 9 },
        { "text": "erroneous", "nuance": "Sai lầm (mang tính khách quan hơn).", "formalityScore": 10 },
        { "text": "spurious", "nuance": "Giả mạo, không xác thực.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fall/fals-", "meaning": "lừa dối/sai (to deceive/false)", "relatedWords": [{ "word": "false", "meaning": "sai" }, { "word": "fail", "meaning": "thất bại" }, { "word": "fallible", "meaning": "có thể sai lầm" }] },
      "suffix": { "text": "-acious", "meaning": "đầy rẫy/có xu hướng", "relatedWords": [] }
    }
  },
  {
    "id": "v184",
    "word": "FASTIDIOUS",
    "ipa": "fæˈstɪdiəs",
    "elo": 1240,
    "level": "advanced",
    "scenario": "Chị Lan FASTIDIOUS khi chọn quán cà phê, ghế phải sạch, bàn không được dính nước, không thì chị nhất định không ngồi.",
    "translationHint": "Khó tính, cầu kỳ thái quá",
    "collocations": ["fastidious about details", "a fastidious eater"],
    "upgradeModule": {
      "simpleSentence": "He is very careful and hard to please.",
      "targetSlot": "very careful and hard to please",
      "academicOptions": [
        { "text": "fastidious attention", "nuance": "Sự chú ý cực kỳ kỹ lưỡng, đôi khi đến mức cực đoan.", "formalityScore": 9 },
        { "text": "meticulous", "nuance": "Tỉ mỉ (nghĩa tích cực hơn).", "formalityScore": 8 },
        { "text": "scrupulous", "nuance": "Cẩn trọng để không sai sót đạo đức hoặc kỹ thuật.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fasti-", "meaning": "sự ghê tởm/khinh miệt (disgust - nghĩa gốc là người dễ thấy ghê tởm nên cực kỳ kén chọn)", "relatedWords": [] },
      "suffix": { "text": "-idious", "meaning": "tính chất", "relatedWords": [{ "word": "insidious", "meaning": "âm hiểm" }] }
    }
  },
  {
    "id": "v185",
    "word": "FERVENT",
    "ipa": "ˈfɜːvənt",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Cô giáo dạy văn rất FERVENT với việc đọc sách, thường khuyên cả lớp mỗi tối đọc ít nhất hai mươi trang.",
    "translationHint": "Nồng nhiệt, tha thiết",
    "collocations": ["a fervent supporter", "fervent belief"],
    "upgradeModule": {
      "simpleSentence": "He has a very strong belief in his religion.",
      "targetSlot": "very strong belief",
      "academicOptions": [
        { "text": "fervent hope", "nuance": "Niềm hy vọng mãnh liệt và cháy bỏng.", "formalityScore": 8 },
        { "text": "ardent", "nuance": "Hăng hái, cuồng nhiệt.", "formalityScore": 9 },
        { "text": "vehement", "nuance": "Kịch liệt, dữ dội (thường dùng cho sự phản đối).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ferv-", "meaning": "sôi/nóng (to boil/glow)", "relatedWords": [{ "word": "fervor", "meaning": "sự nhiệt thành" }, { "word": "fever", "meaning": "cơn sốt" }, { "word": "effervescent", "meaning": "sủi bọt" }] }
    }
  },
  {
    "id": "v186",
    "word": "FLAGRANT",
    "ipa": "ˈfleɪɡrənt",
    "elo": 1210,
    "level": "advanced",
    "scenario": "Đăng lại ảnh của người khác mà không ghi nguồn là một hành vi FLAGRANT, ai nhìn vào cũng thấy rõ là vi phạm.",
    "translationHint": "Trắng trợn, lộ liễu",
    "collocations": ["a flagrant violation", "flagrant disregard"],
    "upgradeModule": {
      "simpleSentence": "This is a very obvious and bad mistake.",
      "targetSlot": "obvious and bad",
      "academicOptions": [
        { "text": "flagrant violation", "nuance": "Sự vi phạm trắng trợn, công khai coi thường luật lệ.", "formalityScore": 9 },
        { "text": "glaring", "nuance": "Chói mắt, không thể không thấy (thường dùng cho lỗi).", "formalityScore": 7 },
        { "text": "blatant", "nuance": "Rành rành, trơ tráo.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "flagr-", "meaning": "cháy rực (to burn/blaze - nghĩa là sai phạm 'cháy hừng hực' ai cũng thấy)", "relatedWords": [{ "word": "conflagration", "meaning": "đám cháy lớn" }, { "word": "flamboyant", "meaning": "rực rỡ" }] }
    }
  },
  {
    "id": "v187",
    "word": "FLEETING",
    "ipa": "ˈfliːtɪŋ",
    "elo": 1130,
    "level": "advanced",
    "scenario": "Khoảnh khắc FLEETING khi cả nhà cùng ngồi ăn cơm tối làm mẹ thấy mọi mệt mỏi trong ngày bỗng tan biến.",
    "translationHint": "Thoáng qua, phù du",
    "collocations": ["a fleeting moment", "fleeting interest"],
    "upgradeModule": {
      "simpleSentence": "I caught a very quick look at the movie star.",
      "targetSlot": "very quick look",
      "academicOptions": [
        { "text": "fleeting glimpse", "nuance": "Cái nhìn thoáng qua trong tích tắc.", "formalityScore": 8 },
        { "text": "transient", "nuance": "Tạm thời, ngắn ngủi.", "formalityScore": 9 },
        { "text": "ephemeral", "nuance": "Phù du (thường dùng cho vẻ đẹp/sự sống).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fleet-", "meaning": "trôi đi/nhanh (to float/swift)", "relatedWords": [{ "word": "fleet", "meaning": "hạm đội (những con tàu trôi đi)" }, { "word": "float", "meaning": "nổi" }] }
    }
  },
  {
    "id": "v188",
    "word": "FORTHRIGHT",
    "ipa": "ˈfɔːθraɪt",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Trong buổi phỏng vấn, anh ấy trả lời FORTHRIGHT rằng mình chưa biết dùng Excel và sẽ tự học thêm trong vài tháng.",
    "translationHint": "Thẳng thắn, bộc trực",
    "collocations": ["a forthright answer", "forthright about mistakes"],
    "upgradeModule": {
      "simpleSentence": "He is very direct and honest in his speech.",
      "targetSlot": "direct and honest",
      "academicOptions": [
        { "text": "forthright manner", "nuance": "Phong thái bộc trực, nói thẳng vào vấn đề không vòng vo.", "formalityScore": 8 },
        { "text": "candid", "nuance": "Thật thà, chân thành.", "formalityScore": 8 },
        { "text": "frank", "nuance": "Ngay thẳng (thường dùng cho thảo luận).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "forth-", "meaning": "về phía trước", "relatedWords": [] },
      "root": { "text": "right-", "meaning": "thẳng/đúng", "relatedWords": [] }
    }
  },
  {
    "id": "v189",
    "word": "FRUGAL",
    "ipa": "ˈfruːɡl",
    "elo": 1140,
    "level": "advanced",
    "scenario": "Sau khi ra trường, Minh sống rất FRUGAL: nấu cơm ở nhà, đi xe buýt và để dành tiền mua một chiếc laptop mới.",
    "translationHint": "Tiết kiệm, thanh đạm",
    "collocations": ["a frugal lifestyle", "frugal with money"],
    "upgradeModule": {
      "simpleSentence": "She is very careful with money and lives simply.",
      "targetSlot": "careful with money",
      "academicOptions": [
        { "text": "frugal lifestyle", "nuance": "Lối sống tiết kiệm, không hoang phí nhưng không phải bủn xỉn.", "formalityScore": 8 },
        { "text": "thrifty", "nuance": "Tằn tiện, khéo chi tiêu.", "formalityScore": 7 },
        { "text": "economical", "nuance": "Tiết kiệm (thường dùng cho phương pháp/máy móc).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "frug-", "meaning": "hoa quả/thành quả (fruit - nghĩa gốc là dùng thành quả một cách xứng đáng)", "relatedWords": [{ "word": "fruit", "meaning": "trái cây" }, { "word": "fructose", "meaning": "đường trái cây" }] }
    }
  },
  {
    "id": "v190",
    "word": "FUTILE",
    "ipa": "ˈfjuːtaɪl",
    "elo": 1170,
    "level": "advanced",
    "scenario": "Dù đã gọi điện nhiều lần, việc đòi lại tiền cọc phòng trọ vẫn FUTILE vì chủ nhà không chịu nghe máy.",
    "translationHint": "Vô ích, không kết quả",
    "collocations": ["a futile effort", "a futile attempt"],
    "upgradeModule": {
      "simpleSentence": "All his attempts to fix the machine were useless.",
      "targetSlot": "useless",
      "academicOptions": [
        { "text": "futile exercise", "nuance": "Một nỗ lực vô ích, làm tốn thời gian mà không đem lại gì.", "formalityScore": 9 },
        { "text": "fruitless", "nuance": "Không có thành quả.", "formalityScore": 8 },
        { "text": "vain", "nuance": "Uổng công (in vain).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fud/fut-", "meaning": "đổ ra (to pour - nghĩa là thứ gì đó dễ đổ ra, rò rỉ nên không giữ được giá trị)", "relatedWords": [{ "word": "confuse", "meaning": "lộn xộn (đổ chung lại)" }, { "word": "refuse", "meaning": "từ chối (đổ ngược lại)" }, { "word": "diffuse", "meaning": "khuếch tán" }] }
    }
  },
  {
    "id": "v191",
    "word": "GRATUITOUS",
    "ipa": "ɡrəˈtjuːɪtəs",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Phần giới thiệu app có quá nhiều hiệu ứng GRATUITOUS, không giúp người dùng hiểu thêm gì nên em bỏ qua luôn.",
    "translationHint": "Vô lý, không cần thiết",
    "collocations": ["gratuitous detail", "gratuitous comments"],
    "upgradeModule": {
      "simpleSentence": "The movie has too much unnecessary violence.",
      "targetSlot": "unnecessary",
      "academicOptions": [
        { "text": "gratuitous violence", "nuance": "Bạo lực vô lý, được đưa vào mà không có mục đích nghệ thuật hay cốt truyện.", "formalityScore": 9 },
        { "text": "unwarranted", "nuance": "Không có cơ sở, không đáng có.", "formalityScore": 10 },
        { "text": "needless", "nuance": "Không cần thiết.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "grat-", "meaning": "miễn phí/lòng tốt (pleasing/free)", "relatedWords": [{ "word": "grateful", "meaning": "biết ơn" }, { "word": "gratitude", "meaning": "lòng biết ơn" }, { "word": "gratuity", "meaning": "tiền tip (cho thêm miễn phí)" }] }
    }
  },
  {
    "id": "v192",
    "word": "HEGEMONY",
    "ipa": "hɪˈɡeməni",
    "elo": 1300,
    "level": "advanced",
    "scenario": "Quán cà phê chuỗi này có HEGEMONY ở khu trung tâm thành phố, gần như quán nào cũng phải cạnh tranh với họ.",
    "translationHint": "Sự bá quyền, thống trị",
    "collocations": ["market hegemony", "cultural hegemony"],
    "upgradeModule": {
      "simpleSentence": "The large country has control over its neighbors.",
      "targetSlot": "control over",
      "academicOptions": [
        { "text": "cultural hegemony", "nuance": "Sự thống trị về mặt văn hóa, áp đặt tư tưởng lên nhóm khác.", "formalityScore": 10 },
        { "text": "dominance", "nuance": "Sự thống trị (thông dụng).", "formalityScore": 8 },
        { "text": "supremacy", "nuance": "Sự tối cao, ưu thế tuyệt đối.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hegemon-", "meaning": "người lãnh đạo (leader/guide)", "relatedWords": [] }
    }
  },
  {
    "id": "v193",
    "word": "HUBRIS",
    "ipa": "ˈhjuːbrɪs",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Anh ấy tự tin quá mức, cho rằng không cần đọc lại bản thiết kế, và chính HUBRIS đó khiến cả nhóm làm lại từ đầu.",
    "translationHint": "Sự ngạo mạn quá mức",
    "collocations": ["sheer hubris", "a case of hubris"],
    "upgradeModule": {
      "simpleSentence": "His extreme pride led to his failure.",
      "targetSlot": "extreme pride",
      "academicOptions": [
        { "text": "tragic hubris", "nuance": "Sự kiêu ngạo quá mức của một anh hùng dẫn đến cái kết bi thảm.", "formalityScore": 10 },
        { "text": "arrogance", "nuance": "Sự kiêu căng.", "formalityScore": 8 },
        { "text": "conceit", "nuance": "Sự tự phụ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hubris", "meaning": "sự xấc xược/xâm phạm (insolence - bắt nguồn từ Hy Lạp cổ đại)", "relatedWords": [] }
    }
  },
  {
    "id": "v194",
    "word": "HYPOCRITICAL",
    "ipa": "ˌhɪpəˈkrɪtɪkl",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Thầy dặn cả lớp không dùng điện thoại trong giờ học, nhưng chính thầy lại nhắn tin suốt buổi, thật HYPOCRITICAL.",
    "translationHint": "Đạo đức giả",
    "collocations": ["hypocritical behavior", "a hypocritical attitude"],
    "upgradeModule": {
      "simpleSentence": "He says one thing but does another.",
      "targetSlot": "says one thing but does another",
      "academicOptions": [
        { "text": "hypocritical stance", "nuance": "Lập trường đạo đức giả, không nhất quán giữa lời nói và việc làm.", "formalityScore": 9 },
        { "text": "insincere", "nuance": "Không chân thành.", "formalityScore": 7 },
        { "text": "duplicitous", "nuance": "Hai mặt, dối trá.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "hypo-", "meaning": "ở dưới (under)", "relatedWords": [] },
      "root": { "text": "krit-", "meaning": "người phán xét/diễn viên (judge/actor - nghĩa là diễn viên đóng vai ở dưới lớp mặt nạ)", "relatedWords": [{ "word": "critic", "meaning": "nhà phê bình" }, { "word": "criterion", "meaning": "tiêu chí" }] }
    }
  },
  {
    "id": "v195",
    "word": "IDEALISTIC",
    "ipa": "aɪˌdɪəˈlɪstɪk",
    "elo": 1150,
    "level": "advanced",
    "scenario": "Bạn Hà muốn mở quán sách mà không vay vốn nào, ai cũng bảo ý tưởng đó IDEALISTIC, nhưng Hà vẫn lập kế hoạch kỹ.",
    "translationHint": "Lý tưởng hóa, xa rời thực tế",
    "collocations": ["idealistic goals", "an idealistic view"],
    "upgradeModule": {
      "simpleSentence": "He has very high goals that are hard to reach.",
      "targetSlot": "very high goals",
      "academicOptions": [
        { "text": "idealistic vision", "nuance": "Tầm nhìn đầy lý tưởng nhưng có thể thiếu tính khả thi.", "formalityScore": 8 },
        { "text": "quixotic", "nuance": "Viển vông, hào hiệp thái quá.", "formalityScore": 10 },
        { "text": "utopian", "nuance": "Không tưởng (về một xã hội hoàn hảo).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "idea-", "meaning": "hình dáng/ý tưởng (form/pattern)", "relatedWords": [{ "word": "idea", "meaning": "ý tưởng" }, { "word": "ideal", "meaning": "lý tưởng" }] },
      "suffix": { "text": "-istic", "meaning": "thuộc về niềm tin", "relatedWords": [] }
    }
  },
  {
    "id": "v196",
    "word": "INADVERTENT",
    "ipa": "ˌɪnədˈvɜːtnt",
    "elo": 1230,
    "level": "advanced",
    "scenario": "Trong lúc dọn máy, em xóa mất file báo cáo một cách INADVERTENT, may mà hôm qua em đã sao lưu lên đám mây.",
    "translationHint": "Vô ý, không chủ tâm",
    "collocations": ["an inadvertent mistake", "inadvertent deletion"],
    "upgradeModule": {
      "simpleSentence": "I accidentally deleted the file.",
      "targetSlot": "accidentally",
      "academicOptions": [
        { "text": "inadvertent error", "nuance": "Sai sót vô tình, không hề có ý định từ trước.", "formalityScore": 9 },
        { "text": "unintentional", "nuance": "Không cố ý.", "formalityScore": 8 },
        { "text": "unwitting", "nuance": "Vô tình (thường dùng cho người không biết mình đang làm gì).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không", "relatedWords": [] },
      "prefix2": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "vert-", "meaning": "xoay chuyển (to turn - nghĩa là 'không xoay sự chú ý đến')", "relatedWords": [{ "word": "divert", "meaning": "làm chệch hướng" }, { "word": "convert", "meaning": "chuyển đổi" }] }
    }
  },
  {
    "id": "v197",
    "word": "INCONGRUENT",
    "ipa": "ɪnˈkɒŋɡruənt",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Cách ăn mặc quá sang của anh ấy INCONGRUENT với không khí buổi họp lớp, nên mọi người nhìn anh hơi lạ.",
    "translationHint": "Không phù hợp, mâu thuẫn",
    "collocations": ["incongruent with the mood", "an incongruent detail"],
    "upgradeModule": {
      "simpleSentence": "His behavior doesn't match his words.",
      "targetSlot": "doesn't match",
      "academicOptions": [
        { "text": "incongruent with", "nuance": "Không khớp, mâu thuẫn với bối cảnh hoặc mong đợi.", "formalityScore": 10 },
        { "text": "inconsistent", "nuance": "Không nhất quán.", "formalityScore": 8 },
        { "text": "clashing", "nuance": "Xung đột, đối chọi nhau.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không", "relatedWords": [] },
      "root": { "text": "congru-", "meaning": "hợp nhau/đồng ý (to come together/agree)", "relatedWords": [{ "word": "congruent", "meaning": "bằng nhau/khớp nhau (hình học)" }] }
    }
  },
  {
    "id": "v198",
    "word": "INDOLENT",
    "ipa": "ˈɪndələnt",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Cậu em trai rất INDOLENT, cuối tuần chỉ nằm trên ghế xem phim, quên luôn việc rửa bát giúp mẹ.",
    "translationHint": "Lười biếng, nhác làm",
    "collocations": ["an indolent student", "indolent habits"],
    "upgradeModule": {
      "simpleSentence": "He is a very lazy person who hates working.",
      "targetSlot": "lazy",
      "academicOptions": [
        { "text": "indolent employee", "nuance": "Nhân viên lười biếng, thiếu động lực và trốn tránh công việc.", "formalityScore": 9 },
        { "text": "lethargic", "nuance": "Uể oải, thiếu năng lượng.", "formalityScore": 8 },
        { "text": "slothful", "nuance": "Lười biếng (như con lười).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không", "relatedWords": [] },
      "root": { "text": "dol-", "meaning": "đau đớn (pain - nghĩa gốc là 'không cảm thấy đau đớn/lo lắng' nên không thèm làm gì)", "relatedWords": [{ "word": "doleful", "meaning": "u sầu" }, { "word": "condolence", "meaning": "lời chia buồn" }] }
    }
  },
  {
    "id": "v199",
    "word": "INEXORABLE",
    "ipa": "ɪnˈeksərəbl",
    "elo": 1310,
    "level": "advanced",
    "scenario": "Điện thoại thông minh ngày càng phổ biến là một xu hướng INEXORABLE, đến ông bà ở quê cũng đã biết dùng app chuyển tiền.",
    "translationHint": "Không thể lay chuyển/ngăn cản",
    "collocations": ["an inexorable trend", "inexorable progress"],
    "upgradeModule": {
      "simpleSentence": "The process cannot be stopped.",
      "targetSlot": "cannot be stopped",
      "academicOptions": [
        { "text": "inexorable progress", "nuance": "Sự tiến triển không ngừng nghỉ và không thể bị tác động để dừng lại.", "formalityScore": 10 },
        { "text": "relentless", "nuance": "Tàn nhẫn, không nao núng.", "formalityScore": 9 },
        { "text": "inevitable", "nuance": "Không thể tránh khỏi.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không", "relatedWords": [] },
      "root": { "text": "exor-", "meaning": "cầu xin/lay chuyển (to pray/entreat - nghĩa là không thể cầu xin để nó dừng lại)", "relatedWords": [{ "word": "oracle", "meaning": "lời sấm truyền" }, { "word": "oration", "meaning": "bài diễn văn" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v200",
    "word": "INSIDIOUS",
    "ipa": "ɪnˈsɪdiəs",
    "elo": 1270,
    "level": "advanced",
    "scenario": "Thói quen lướt mạng xã hội trước khi ngủ là một tác hại INSIDIOUS: lúc đầu chỉ vài phút, lâu dần thì mất cả tiếng.",
    "translationHint": "Âm thầm nguy hại",
    "collocations": ["an insidious habit", "insidious effects"],
    "upgradeModule": {
      "simpleSentence": "The disease spreads secretly and dangerously.",
      "targetSlot": "secretly and dangerously",
      "academicOptions": [
        { "text": "insidious effect", "nuance": "Sự ảnh hưởng có vẻ vô hại lúc đầu nhưng dần dần gây hại nghiêm trọng.", "formalityScore": 10 },
        { "text": "pernicious", "nuance": "Độc hại ngầm.", "formalityScore": 10 },
        { "text": "stealthy", "nuance": "Lén lút.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong", "relatedWords": [] },
      "root": { "text": "sid-", "meaning": "ngồi (to sit - nghĩa là 'ngồi phục sẵn bên trong' để chờ thời cơ hại người)", "relatedWords": [{ "word": "resident", "meaning": "cư dân (ngồi lại ở đó)" }, { "word": "subside", "meaning": "lún xuống" }, { "word": "sediment", "meaning": "trầm tích" }] }
    }
  },
  {
    "id": "v201",
    "word": "INTRANSIGENT",
    "ipa": "ɪnˈtrænsɪdʒənt",
    "elo": 1290,
    "level": "advanced",
    "scenario": "Ông chủ nhà rất INTRANSIGENT về tiền cọc, không chịu giảm dù chỉ một trăm nghìn, nên hai bên bàn mãi vẫn chưa xong.",
    "translationHint": "Cố chấp, không nhượng bộ",
    "collocations": ["an intransigent negotiator", "intransigent on price"],
    "upgradeModule": {
      "simpleSentence": "He refuses to change his mind.",
      "targetSlot": "refuses to change his mind",
      "academicOptions": [
        { "text": "intransigent position", "nuance": "Lập trường cứng nhắc, hoàn toàn từ chối thỏa hiệp.", "formalityScore": 10 },
        { "text": "uncompromising", "nuance": "Không thỏa hiệp.", "formalityScore": 9 },
        { "text": "obdurate", "nuance": "Bướng bỉnh, cứng lòng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không", "relatedWords": [] },
      "root": { "text": "transig-", "meaning": "thỏa hiệp/thông qua (to come to an agreement)", "relatedWords": [{ "word": "transaction", "meaning": "giao dịch" }] }
    }
  },
  {
    "id": "v202",
    "word": "IRREVOCABLE",
    "ipa": "ɪˈrevəkəbl",
    "elo": 1300,
    "level": "advanced",
    "scenario": "Sau khi bấm nút chuyển tiền, giao dịch trở thành IRREVOCABLE, nên bạn nhớ kiểm tra lại số tài khoản trước khi xác nhận.",
    "translationHint": "Không thể thu hồi/thay đổi",
    "collocations": ["an irrevocable decision", "an irrevocable step"],
    "upgradeModule": {
      "simpleSentence": "The damage is done and cannot be fixed.",
      "targetSlot": "cannot be fixed",
      "academicOptions": [
        { "text": "irrevocable decision", "nuance": "Quyết định cuối cùng, không thể rút lại hoặc đảo ngược.", "formalityScore": 10 },
        { "text": "irreversible", "nuance": "Không thể đảo ngược.", "formalityScore": 9 },
        { "text": "final", "nuance": "Cuối cùng.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in/ir-", "meaning": "không", "relatedWords": [] },
      "prefix2": { "text": "re-", "meaning": "lại/ngược lại", "relatedWords": [] },
      "root": { "text": "voc-", "meaning": "tiếng nói/gọi (to call - nghĩa là không thể 'gọi ngược lại' được nữa)", "relatedWords": [{ "word": "revoke", "meaning": "thu hồi" }, { "word": "vocal", "meaning": "giọng nói" }] }
    }
  },
  {
    "id": "v203",
    "word": "LAMENTABLE",
    "ipa": "ˈlæməntəbl",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Kết quả kiểm tra giữa kỳ của cả lớp thật LAMENTABLE, hơn nửa số bạn chưa đạt điểm trung bình môn.",
    "translationHint": "Đáng buồn, đáng tiếc",
    "collocations": ["a lamentable result", "lamentable performance"],
    "upgradeModule": {
      "simpleSentence": "The company's lack of safety is very bad.",
      "targetSlot": "very bad",
      "academicOptions": [
        { "text": "lamentable state", "nuance": "Tình trạng tồi tệ đến mức đáng phải than thở, hối tiếc.", "formalityScore": 9 },
        { "text": "deplorable", "nuance": "Đáng bị lên án, rất tồi tệ.", "formalityScore": 10 },
        { "text": "pitiful", "nuance": "Đáng thương hại.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lament-", "meaning": "than vãn/tiếng khóc (wailing/moaning)", "relatedWords": [{ "word": "lament", "meaning": "lời than vãn" }] },
      "suffix": { "text": "-able", "meaning": "đáng bị", "relatedWords": [] }
    }
  },
  {
    "id": "v204",
    "word": "LETHARGIC",
    "ipa": "ləˈθɑːdʒɪk",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Sau một đêm ngủ không đủ giấc, sáng nay em thấy người LETHARGIC, cứ ngồi nhìn màn hình mà chẳng làm được gì.",
    "translationHint": "Uể oải, lờ đờ",
    "collocations": ["feel lethargic", "a lethargic afternoon"],
    "upgradeModule": {
      "simpleSentence": "The hot weather makes me feel tired and slow.",
      "targetSlot": "tired and slow",
      "academicOptions": [
        { "text": "feel lethargic", "nuance": "Cảm giác mệt mỏi rã rời, thiếu năng lượng sống.", "formalityScore": 8 },
        { "text": "sluggish", "nuance": "Chậm chạp như sên.", "formalityScore": 7 },
        { "text": "listless", "nuance": "Lờ đờ, không có chút hứng thú nào.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "letharg-", "meaning": "quên/buồn ngủ (forgetfulness/drowsiness - bắt nguồn từ dòng sông Lethe trong thần thoại Hy Lạp, ai uống nước sông này sẽ quên hết quá khứ)", "relatedWords": [{ "word": "lethargy", "meaning": "sự uể oải" }] }
    }
  },
  {
    "id": "v205",
    "word": "LUCID",
    "ipa": "ˈluːsɪd",
    "elo": 1140,
    "level": "advanced",
    "scenario": "Bạn Nam giải thích cách làm bài toán rất LUCID, từng bước rõ ràng nên cả lớp hiểu ngay trong mười phút.",
    "translationHint": "Sáng suốt, rõ ràng",
    "collocations": ["a lucid explanation", "lucid thinking"],
    "upgradeModule": {
      "simpleSentence": "He gave a very clear and easy to understand speech.",
      "targetSlot": "clear and easy to understand",
      "academicOptions": [
        { "text": "lucid explanation", "nuance": "Lời giải thích cực kỳ minh bạch, dễ hiểu dù vấn đề phức tạp.", "formalityScore": 9 },
        { "text": "articulate", "nuance": "Diễn đạt lưu loát.", "formalityScore": 8 },
        { "text": "perspicuous", "nuance": "Rõ ràng, mạch lạc (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "luc-", "meaning": "ánh sáng (light)", "relatedWords": [{ "word": "lucifer", "meaning": "sao mai (người mang ánh sáng)" }, { "word": "translucent", "meaning": "trong mờ" }, { "word": "elucidate", "meaning": "làm sáng tỏ" }] }
    }
  },
  {
    "id": "v206",
    "word": "MAGNANIMOUS",
    "ipa": "mæɡˈnænɪməs",
    "elo": 1250,
    "level": "advanced",
    "scenario": "Sau khi bạn làm mất bản tài liệu chung, chị Hoa vẫn MAGNANIMOUS, không trách móc gì và giúp bạn làm lại từ đầu.",
    "translationHint": "Hào hiệp, cao thượng",
    "collocations": ["a magnanimous gesture", "magnanimous in victory"],
    "upgradeModule": {
      "simpleSentence": "He was very kind and forgave his enemy.",
      "targetSlot": "kind and forgave his enemy",
      "academicOptions": [
        { "text": "magnanimous gesture", "nuance": "Một cử chỉ cao thượng, rộng lượng đối với đối thủ hoặc người kém thế.", "formalityScore": 10 },
        { "text": "benevolent", "nuance": "Nhân từ.", "formalityScore": 8 },
        { "text": "chivalrous", "nuance": "Hào hiệp (kiểu hiệp sĩ).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "magn-", "meaning": "to lớn (great)", "relatedWords": [{ "word": "magnify", "meaning": "phóng to" }, { "word": "magnificent", "meaning": "vĩ đại" }] },
      "root2": { "text": "anim-", "meaning": "tâm hồn (soul/mind - nghĩa là người có tâm hồn rộng lớn)", "relatedWords": [{ "word": "animal", "meaning": "động vật (thứ có linh hồn)" }, { "word": "unanimous", "meaning": "nhất trí (cùng tâm hồn)" }] }
    }
  },
  {
    "id": "v207",
    "word": "MALLEABLE",
    "ipa": "ˈmæliəbl",
    "elo": 1210,
    "level": "advanced",
    "scenario": "Các bạn sinh viên năm nhất thường còn MALLEABLE, dễ tiếp thu góp ý và thay đổi cách học khi được hướng dẫn tốt.",
    "translationHint": "Dễ bị tác động, dễ uốn nắn",
    "collocations": ["malleable minds", "a malleable material"],
    "upgradeModule": {
      "simpleSentence": "Children's minds are easy to influence.",
      "targetSlot": "easy to influence",
      "academicOptions": [
        { "text": "malleable personality", "nuance": "Tính cách dễ thay đổi hoặc chịu ảnh hưởng từ bên ngoài.", "formalityScore": 9 },
        { "text": "pliant", "nuance": "Dẻo dai, dễ uốn.", "formalityScore": 9 },
        { "text": "impressionable", "nuance": "Dễ bị ấn tượng/ảnh hưởng (thường dùng cho trẻ em).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "malle-", "meaning": "cái búa (hammer - nghĩa là có thể dùng búa đập thành hình dạng khác)", "relatedWords": [{ "word": "mallet", "meaning": "vồ gỗ" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v208",
    "word": "MENDACIOUS",
    "ipa": "menˈdeɪʃəs",
    "elo": 1320,
    "level": "advanced",
    "scenario": "Tin nhắn quảng cáo kia MENDACIOUS khi hứa giảm chín mươi phần trăm, nhưng lúc thanh toán thì giá vẫn y nguyên.",
    "translationHint": "Sai sự thật, giả dối",
    "collocations": ["mendacious claims", "a mendacious advertisement"],
    "upgradeModule": {
      "simpleSentence": "The politician made many false statements.",
      "targetSlot": "false statements",
      "academicOptions": [
        { "text": "mendacious propaganda", "nuance": "Những lời tuyên truyền dối trá, cố tình xuyên tạc sự thật.", "formalityScore": 10 },
        { "text": "deceitful", "nuance": "Dối trá.", "formalityScore": 8 },
        { "text": "fraudulent", "nuance": "Gian lận (thường dùng cho tài chính/pháp lý).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mend-", "meaning": "lỗi/thiếu sót (fault/defect)", "relatedWords": [{ "word": "amend", "meaning": "sửa đổi (bỏ lỗi đi)" }, { "word": "emend", "meaning": "hiệu đính" }] },
      "suffix": { "text": "-acious", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v209",
    "word": "MELANCHOLY",
    "ipa": "ˈmelənkɒli",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Trời mưa cả buổi chiều, ngồi bên cửa sổ nghe nhạc, em thấy lòng MELANCHOLY một cách khó tả.",
    "translationHint": "U sầu, buồn bã",
    "collocations": ["a melancholy mood", "melancholy music"],
    "upgradeModule": {
      "simpleSentence": "He felt a very deep sadness.",
      "targetSlot": "deep sadness",
      "academicOptions": [
        { "text": "melancholy reflection", "nuance": "Sự trầm tư đầy u sầu, buồn bã kéo dài.", "formalityScore": 9 },
        { "text": "somber", "nuance": "Ảm đạm, u tối.", "formalityScore": 8 },
        { "text": "wistful", "nuance": "Bâng khuâng, tiếc nuối.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "melan-", "meaning": "đen (black)", "relatedWords": [{ "word": "melanin", "meaning": "sắc tố đen" }, { "word": "melanoma", "meaning": "ung thư hắc tố" }] },
      "root2": { "text": "chol-", "meaning": "mật (bile - y học cổ đại tin rằng quá nhiều 'mật đen' sẽ gây trầm cảm)", "relatedWords": [{ "word": "cholera", "meaning": "bệnh tả" }, { "word": "cholesterol", "meaning": "cholesterol" }] }
    }
  },
  {
    "id": "v210",
    "word": "MOLLIFY",
    "ipa": "ˈmɒlɪfaɪ",
    "elo": 1130,
    "level": "advanced",
    "scenario": "Thấy em trai giận vì bị giành mất đồ chơi, mẹ phải kể chuyện và đưa kẹo để MOLLIFY con.",
    "translationHint": "Làm nguôi đi, xoa dịu",
    "collocations": ["mollify angry customers", "mollify someone's anger"],
    "upgradeModule": {
      "simpleSentence": "The manager tried to make the angry customer calm down.",
      "targetSlot": "make the angry customer calm down",
      "academicOptions": [
        { "text": "mollify the critics", "nuance": "Xoa dịu những lời chỉ trích bằng cách nhượng bộ hoặc giải thích.", "formalityScore": 9 },
        { "text": "appease", "nuance": "Nhượng bộ để cầu hòa (đôi khi mang nghĩa tiêu cực).", "formalityScore": 10 },
        { "text": "placate", "nuance": "Làm cho ai đó bớt giận.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "moll-", "meaning": "mềm (soft)", "relatedWords": [{ "word": "mollusk", "meaning": "động vật thân mềm" }, { "word": "emollient", "meaning": "thuốc làm mềm da" }] },
      "suffix": { "text": "-fy", "meaning": "làm cho", "relatedWords": [] }
    }
  },
  {
    "id": "v211",
    "word": "MERCURIAL",
    "ipa": "mɜːˈkjʊəriəl",
    "elo": 1110,
    "level": "advanced",
    "scenario": "Tính khí của cô bạn cùng phòng rất MERCURIAL: sáng vui vẻ, chiều đã im lặng và chẳng nói gì với ai.",
    "translationHint": "Thất thường, hay thay đổi",
    "collocations": ["a mercurial mood", "mercurial behavior"],
    "upgradeModule": {
      "simpleSentence": "He has a mood that changes very quickly.",
      "targetSlot": "mood that changes very quickly",
      "academicOptions": [
        { "text": "mercurial temperament", "nuance": "Tính khí thất thường, khó đoán định (như thủy ngân).", "formalityScore": 9 },
        { "text": "volatile", "nuance": "Dễ biến động, dễ bay hơi (thường dùng cho cảm xúc mạnh).", "formalityScore": 8 },
        { "text": "capricious", "nuance": "Thay đổi tùy hứng, thiếu lý do cụ thể.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mercury-", "meaning": "vị thần Mercury/thủy ngân (vị thần liên lạc nhanh nhẹn nhưng khó nắm bắt)", "relatedWords": [{ "word": "mercury", "meaning": "thủy ngân" }] }
    }
  },
  {
    "id": "v212",
    "word": "NEFARIOUS",
    "ipa": "nɪˈfeəriəs",
    "elo": 1310,
    "level": "advanced",
    "scenario": "Trong truyện, lão phù thủy có một kế hoạch NEFARIOUS nhằm chiếm lấy ngôi làng, cả nhóm đọc mà hồi hộp theo.",
    "translationHint": "Hung ác, bất chính",
    "collocations": ["a nefarious plan", "nefarious intentions"],
    "upgradeModule": {
      "simpleSentence": "They have a very evil plan to steal the money.",
      "targetSlot": "very evil",
      "academicOptions": [
        { "text": "nefarious activities", "nuance": "Các hoạt động phi pháp, độc ác và vô đạo đức.", "formalityScore": 10 },
        { "text": "villainous", "nuance": "Đểu giả, ác ôn (kiểu nhân vật phản diện).", "formalityScore": 7 },
        { "text": "iniquitous", "nuance": "Cực kỳ bất công và tội lỗi.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ne-", "meaning": "không (not)", "relatedWords": [] },
      "root2": { "text": "fas-", "meaning": "luật thần thánh/điều đúng đắn (divine law - nghĩa là làm trái với luật trời)", "relatedWords": [{ "word": "fatal", "meaning": "chết người (định mệnh từ trời)" }] },
      "suffix": { "text": "-ous", "meaning": "đầy rẫy", "relatedWords": [] }
    }
  },
  {
    "id": "v213",
    "word": "NONCHALANT",
    "ipa": "ˌnɒnʃəˈlɑːnt",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Biết mình trượt bài kiểm tra, bạn tôi vẫn NONCHALANT, chỉ cười rồi rủ đi ăn bánh tráng trộn.",
    "translationHint": "Thờ ơ, lãnh đạm",
    "collocations": ["a nonchalant attitude", "nonchalant about exams"],
    "upgradeModule": {
      "simpleSentence": "He behaved in a calm way that showed he didn't care.",
      "targetSlot": "calm way that showed he didn't care",
      "academicOptions": [
        { "text": "nonchalant attitude", "nuance": "Thái độ bình thản đến mức thờ ơ, không hề lo lắng.", "formalityScore": 8 },
        { "text": "insouciant", "nuance": "Vô tư lự, không mảy may bận tâm.", "formalityScore": 10 },
        { "text": "dispassionate", "nuance": "Thản nhiên, không để cảm xúc xen vào.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "non-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "chaloir-", "meaning": "làm nóng/quan tâm (to concern/heat - nghĩa là 'không thấy nóng' trong lòng khi gặp chuyện)", "relatedWords": [{ "word": "calorie", "meaning": "đơn vị nhiệt lượng" }, { "word": "scald", "meaning": "bỏng" }] }
    }
  },
  {
    "id": "v214",
    "word": "NOSTALGIC",
    "ipa": "nɒˈstældʒɪk",
    "elo": 1130,
    "level": "advanced",
    "scenario": "Lật lại cuốn album ảnh hồi cấp ba, mẹ thấy NOSTALGIC và kể cho cả nhà nghe những kỷ niệm ngày xưa.",
    "translationHint": "Hoài niệm",
    "collocations": ["feel nostalgic", "a nostalgic song"],
    "upgradeModule": {
      "simpleSentence": "Looking at old photos makes me feel sad and happy about the past.",
      "targetSlot": "feel sad and happy about the past",
      "academicOptions": [
        { "text": "deeply nostalgic", "nuance": "Cảm giác nhớ nhung quá khứ pha lẫn chút buồn tiếc.", "formalityScore": 8 },
        { "text": "wistful", "nuance": "Bâng khuâng, mong đợi một thứ đã qua.", "formalityScore": 9 },
        { "text": "reminiscent", "nuance": "Gợi nhớ lại kỷ niệm.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nostos-", "meaning": "về nhà (homecoming)", "relatedWords": [] },
      "root2": { "text": "algos-", "meaning": "đau đớn (pain - nghĩa gốc là nỗi đau vì nhớ nhà)", "relatedWords": [{ "word": "analgesic", "meaning": "thuốc giảm đau" }, { "word": "neuralgia", "meaning": "đau dây thần kinh" }] }
    }
  },
  {
    "id": "v215",
    "word": "OBLIVIOUS",
    "ipa": "əˈblɪviəs",
    "elo": 1160,
    "level": "advanced",
    "scenario": "Bạn ấy OBLIVIOUS trước việc cả nhóm đã đổi lịch họp, nên đến phòng đúng giờ cũ rồi chờ mãi.",
    "translationHint": "Vô tâm, không nhận thấy",
    "collocations": ["oblivious to the change", "oblivious to the noise"],
    "upgradeModule": {
      "simpleSentence": "He was not aware of the danger.",
      "targetSlot": "not aware of",
      "academicOptions": [
        { "text": "oblivious to", "nuance": "Hoàn toàn không hay biết hoặc không để ý đến xung quanh.", "formalityScore": 9 },
        { "text": "unmindful", "nuance": "Thiếu sự chú tâm.", "formalityScore": 8 },
        { "text": "unwitting", "nuance": "Vô tình (không biết mình đang làm gì).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "chống lại/ngang qua", "relatedWords": [] },
      "root": { "text": "liv/lev-", "meaning": "trơn trượt/mòn (smooth - nghĩa là ký ức bị trượt đi mất)", "relatedWords": [{ "word": "oblivion", "meaning": "sự lãng quên" }] }
    }
  },
  {
    "id": "v216",
    "word": "OMINOUS",
    "ipa": "ˈɒmɪnəs",
    "elo": 1180,
    "level": "advanced",
    "scenario": "Tin nhắn từ sếp chỉ có một dòng Mai gặp tôi, nhưng đọc lên nghe thật OMINOUS khiến ai cũng hồi hộp.",
    "translationHint": "Điềm xấu, đáng lo ngại",
    "collocations": ["an ominous sign", "ominous silence"],
    "upgradeModule": {
      "simpleSentence": "The black clouds look like a bad sign.",
      "targetSlot": "bad sign",
      "academicOptions": [
        { "text": "ominous silence", "nuance": "Sự im lặng đáng sợ, báo hiệu điều chẳng lành sắp tới.", "formalityScore": 9 },
        { "text": "foreboding", "nuance": "Linh tính điều xấu.", "formalityScore": 8 },
        { "text": "portentous", "nuance": "Báo điềm, hệ trọng (thường là xấu).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "omen-", "meaning": "điềm báo (sign/omen)", "relatedWords": [{ "word": "omen", "meaning": "điềm" }, { "word": "abominate", "meaning": "ghê tởm (coi là điềm xấu nên tránh xa)" }] }
    }
  },
  {
    "id": "v217",
    "word": "OPAQUE",
    "ipa": "əʊˈpeɪk",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Cách tính điểm của môn học này khá OPAQUE, sinh viên không biết chính xác phần nào được bao nhiêu điểm.",
    "translationHint": "Mập mờ, không minh bạch",
    "collocations": ["opaque rules", "an opaque process"],
    "upgradeModule": {
      "simpleSentence": "The rules of the game are very hard to understand.",
      "targetSlot": "hard to understand",
      "academicOptions": [
        { "text": "opaque regulations", "nuance": "Các quy định tối nghĩa, thiếu sự minh bạch cần thiết.", "formalityScore": 9 },
        { "text": "impenetrable", "nuance": "Không thể thấu hiểu/xuyên qua nổi.", "formalityScore": 10 },
        { "text": "obscure", "nuance": "Mờ mịt, ít người biết.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "opacus-", "meaning": "âm u/tối (shaded/dark)", "relatedWords": [{ "word": "opacity", "meaning": "độ đục/độ mờ" }] }
    }
  },
  {
    "id": "v218",
    "word": "OSTENTATIOUS",
    "ipa": "ˌɒstənˈteɪʃəs",
    "elo": 1300,
    "level": "advanced",
    "scenario": "Cô bạn vừa đi du lịch về khoe ảnh với bộ đồ hàng hiệu OSTENTATIOUS, khiến nhiều người trong nhóm chỉ mỉm cười.",
    "translationHint": "Phô trương, khoe mẽ",
    "collocations": ["ostentatious display", "an ostentatious car"],
    "upgradeModule": {
      "simpleSentence": "He bought a very expensive car just to show off.",
      "targetSlot": "show off",
      "academicOptions": [
        { "text": "ostentatious display of wealth", "nuance": "Sự phô trương giàu sang một cách lố bịch để gây chú ý.", "formalityScore": 9 },
        { "text": "pretentious", "nuance": "Tự phụ, làm bộ làm tịch.", "formalityScore": 8 },
        { "text": "flamboyant", "nuance": "Rực rỡ, khoa trương (đôi khi mang nghĩa tích cực về phong cách).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "trước mặt", "relatedWords": [] },
      "root": { "text": "tend/tens-", "meaning": "căng ra/vươn ra (to stretch - nghĩa là vươn ra cho thiên hạ thấy)", "relatedWords": [{ "word": "extend", "meaning": "mở rộng" }, { "word": "tendency", "meaning": "xu hướng" }] }
    }
  },
  {
    "id": "v219",
    "word": "PEDANTIC",
    "ipa": "pɪˈdæntɪk",
    "elo": 1250,
    "level": "advanced",
    "scenario": "Thầy hướng dẫn luận văn khá PEDANTIC, chỉ cần một dấu phẩy sai là thầy yêu cầu sửa lại cả trang.",
    "translationHint": "Câu nệ, soi xét tiểu tiết",
    "collocations": ["a pedantic teacher", "pedantic about details"],
    "upgradeModule": {
      "simpleSentence": "The teacher is too worried about small, unimportant rules.",
      "targetSlot": "too worried about small, unimportant rules",
      "academicOptions": [
        { "text": "pedantic insistence", "nuance": "Sự khăng khăng đòi hỏi đúng từng chi tiết nhỏ nhặt đến mức phiền phức.", "formalityScore": 9 },
        { "text": "fastidious", "nuance": "Khó tính, tỉ mỉ thái quá.", "formalityScore": 8 },
        { "text": "nitpicking", "nuance": "Bới lông tìm vết (thông tục).", "formalityScore": 5 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ped-", "meaning": "trẻ con (child - nghĩa gốc là giáo viên dạy trẻ con hay bắt lỗi vặt)", "relatedWords": [{ "word": "pediatrics", "meaning": "nhi khoa" }, { "word": "encyclopedia", "meaning": "bách khoa toàn thư (vòng tròn kiến thức cho trẻ)" }] }
    }
  },
  {
    "id": "v220",
    "word": "PERFIDIOUS",
    "ipa": "pəˈfɪdiəs",
    "elo": 1330,
    "level": "advanced",
    "scenario": "Trong truyện lịch sử, người bạn thân nhất của vua lại có hành động PERFIDIOUS, bí mật bán đứng cả đoàn quân.",
    "translationHint": "Phản bội, xảo trá",
    "collocations": ["perfidious betrayal", "a perfidious friend"],
    "upgradeModule": {
      "simpleSentence": "He was a disloyal friend who told my secrets.",
      "targetSlot": "disloyal",
      "academicOptions": [
        { "text": "perfidious act", "nuance": "Hành động phản bội lòng tin một cách đê hèn.", "formalityScore": 10 },
        { "text": "treacherous", "nuance": "Phản bội, nguy hiểm.", "formalityScore": 9 },
        { "text": "deceitful", "nuance": "Dối trá.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "xuyên qua/lệch lạc (nghĩa xấu)", "relatedWords": [] },
      "root": { "text": "fid-", "meaning": "niềm tin (faith - nghĩa là đi xuyên qua/phá vỡ niềm tin)", "relatedWords": [{ "word": "fidelity", "meaning": "sự chung thủy" }, { "word": "confidence", "meaning": "sự tin tưởng" }] }
    }
  },
  {
    "id": "v221",
    "word": "PERTINENT",
    "ipa": "ˈpɜːtɪnənt",
    "elo": 1150,
    "level": "advanced",
    "scenario": "Trong buổi họp lớp, câu hỏi của bạn Linh rất PERTINENT, đi thẳng vào vấn đề lịch thi cuối kỳ của cả lớp.",
    "translationHint": "Đúng trọng tâm, liên quan trực tiếp",
    "collocations": ["a pertinent question", "pertinent to the topic"],
    "upgradeModule": {
      "simpleSentence": "Your point is very relevant to the discussion.",
      "targetSlot": "very relevant",
      "academicOptions": [
        { "text": "pertinent information", "nuance": "Thông tin liên quan mật thiết và quan trọng đối với tình huống hiện tại.", "formalityScore": 9 },
        { "text": "germane", "nuance": "Có liên quan chặt chẽ về mặt ý tưởng.", "formalityScore": 10 },
        { "text": "applicable", "nuance": "Có thể áp dụng được.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "tin/tain-", "meaning": "giữ (to hold - nghĩa là 'giữ đúng' vào vị trí của nó)", "relatedWords": [{ "word": "contain", "meaning": "chứa đựng" }, { "word": "maintain", "meaning": "duy trì" }] }
    }
  },
  {
    "id": "v222",
    "word": "PHLEGMATIC",
    "ipa": "fleɡˈmætɪk",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Anh trai tôi PHLEGMATIC lắm, dù xe hỏng giữa đường cũng chỉ thở dài rồi gọi xe ôm đi tiếp.",
    "translationHint": "Điềm tĩnh, lạnh lùng",
    "collocations": ["a phlegmatic person", "phlegmatic about problems"],
    "upgradeModule": {
      "simpleSentence": "He is always calm and doesn't get excited easily.",
      "targetSlot": "calm and doesn't get excited easily",
      "academicOptions": [
        { "text": "phlegmatic disposition", "nuance": "Tính khí điềm đạm, ít khi biểu lộ cảm xúc dù gặp chuyện lớn.", "formalityScore": 9 },
        { "text": "composed", "nuance": "Bình tĩnh, tự chủ.", "formalityScore": 8 },
        { "text": "stolid", "nuance": "Thản nhiên đến mức hơi lỳ lợm/vô cảm.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "phlegm-", "meaning": "đờm (phlegm - y học cổ đại tin rằng người nhiều đờm sẽ có tính cách lạnh lùng, chậm chạp)", "relatedWords": [{ "word": "phlegm", "meaning": "đờm" }] }
    }
  },
  {
    "id": "v223",
    "word": "PLACID",
    "ipa": "ˈplæsɪd",
    "elo": 1200,
    "level": "advanced",
    "scenario": "Mặt hồ buổi sáng sớm PLACID, nước phẳng lặng, rất thích hợp để ngồi đọc sách và uống trà.",
    "translationHint": "Điềm tĩnh, lặng lẽ",
    "collocations": ["a placid lake", "placid waters"],
    "upgradeModule": {
      "simpleSentence": "The lake was very peaceful and quiet.",
      "targetSlot": "peaceful and quiet",
      "academicOptions": [
        { "text": "placid surface", "nuance": "Bề mặt phẳng lặng, yên bình (thường dùng cho thiên nhiên hoặc gương mặt).", "formalityScore": 8 },
        { "text": "serene", "nuance": "Thanh thản, yên bình (mức độ tâm linh cao hơn).", "formalityScore": 9 },
        { "text": "tranquil", "nuance": "Tĩnh lặng, không bị làm phiền.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "plac-", "meaning": "làm hài lòng/phẳng (to please/flat)", "relatedWords": [{ "word": "placate", "meaning": "xoa dịu" }, { "word": "complacent", "meaning": "tự mãn" }, { "word": "placebo", "meaning": "giả dược (thứ làm bệnh nhân hài lòng)" }] }
    }
  },
  {
    "id": "v224",
    "word": "POLARIZING",
    "ipa": "ˈpəʊləraɪzɪŋ",
    "elo": 1170,
    "level": "advanced",
    "scenario": "Chủ đề chọn đồ ăn cho buổi liên hoan rất POLARIZING, người thích cay, người lại kiên quyết không ăn cay.",
    "translationHint": "Gây chia rẽ, phân cực",
    "collocations": ["a polarizing topic", "polarizing opinions"],
    "upgradeModule": {
      "simpleSentence": "The new law divided the people into two opposing groups.",
      "targetSlot": "divided the people into two opposing groups",
      "academicOptions": [
        { "text": "polarizing figure", "nuance": "Nhân vật gây tranh cãi mạnh, khiến mọi người chia thành 2 phe yêu-ghét rõ rệt.", "formalityScore": 9 },
        { "text": "divisive", "nuance": "Gây chia rẽ.", "formalityScore": 8 },
        { "text": "contentious", "nuance": "Gây tranh cãi.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "polar-", "meaning": "điểm cực (pole - như cực Bắc/Nam)", "relatedWords": [{ "word": "pole", "meaning": "cái cột/cực" }, { "word": "polarity", "meaning": "tính phân cực" }] }
    }
  },
  {
    "id": "v225",
    "word": "POMPOUS",
    "ipa": "ˈpɒmpəs",
    "elo": 1220,
    "level": "advanced",
    "scenario": "Vị khách mời trong buổi hội thảo nói chuyện rất POMPOUS, toàn những câu nghe kêu nhưng không có ví dụ cụ thể.",
    "translationHint": "Hợm hĩnh, vênh váo",
    "collocations": ["a pompous speech", "pompous language"],
    "upgradeModule": {
      "simpleSentence": "He was behaving like he was more important than he really was.",
      "targetSlot": "behaving like he was more important",
      "academicOptions": [
        { "text": "pompous speech", "nuance": "Bài phát biểu mang tính khoe khoang, dùng từ ngữ to tát để tỏ ra quan trọng.", "formalityScore": 9 },
        { "text": "arrogant", "nuance": "Kiêu ngạo.", "formalityScore": 7 },
        { "text": "grandiose", "nuance": "Phô trương, vĩ cuồng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pomp-", "meaning": "lễ hội rước/long trọng (solemn procession)", "relatedWords": [{ "word": "pomp", "meaning": "sự hào nhoáng" }] }
    }
  },
  {
    "id": "v226",
    "word": "PUNCTILIOUS",
    "ipa": "pʌŋkˈtɪliəs",
    "elo": 1280,
    "level": "advanced",
    "scenario": "Chị kế toán trong công ty rất PUNCTILIOUS, khoản chi nào cũng phải có hóa đơn và chữ ký đầy đủ mới chịu duyệt.",
    "translationHint": "Kỹ lưỡng, câu nệ nghi thức",
    "collocations": ["punctilious about rules", "a punctilious accountant"],
    "upgradeModule": {
      "simpleSentence": "He is very careful about following rules and behavior.",
      "targetSlot": "careful about following rules",
      "academicOptions": [
        { "text": "punctilious observer", "nuance": "Người tuân thủ các quy tắc ứng xử hoặc chi tiết một cách cực kỳ nghiêm ngặt.", "formalityScore": 10 },
        { "text": "scrupulous", "nuance": "Cẩn trọng, có lương tâm.", "formalityScore": 9 },
        { "text": "meticulous", "nuance": "Tỉ mỉ.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "punct-", "meaning": "điểm/châm (point/prick)", "relatedWords": [{ "word": "punctual", "meaning": "đúng giờ (đúng điểm)" }, { "word": "puncture", "meaning": "đâm thủng" }, { "word": "punctuation", "meaning": "dấu câu" }] }
    }
  },
  {
    "id": "v227",
    "word": "PRECARIOUS",
    "ipa": "prɪˈkeəriəs",
    "elo": 1190,
    "level": "advanced",
    "scenario": "Sau khi công ty thu hẹp quy mô, công việc của nhiều người trở nên PRECARIOUS, không ai chắc tháng sau còn làm không.",
    "translationHint": "Bấp bênh, nguy hiểm",
    "collocations": ["a precarious situation", "precarious income"],
    "upgradeModule": {
      "simpleSentence": "His job is in a dangerous situation and might be lost.",
      "targetSlot": "in a dangerous situation",
      "academicOptions": [
        { "text": "precarious position", "nuance": "Vị thế không chắc chắn, có thể sụp đổ bất cứ lúc nào.", "formalityScore": 9 },
        { "text": "unstable", "nuance": "Không ổn định.", "formalityScore": 7 },
        { "text": "perilous", "nuance": "Hiểm nghèo.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "prec-", "meaning": "cầu xin (to pray - nghĩa gốc là thứ gì đó có được do 'cầu xin' nên không thuộc về mình, dễ mất)", "relatedWords": [{ "word": "pray", "meaning": "cầu nguyện" }, { "word": "imprecation", "meaning": "lời nguyền rủa" }] }
    }
  },
  {
    "id": "v228",
    "word": "PRESUMPTUOUS",
    "ipa": "prɪˈzʌmptʃuəs",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Mới vào nhóm mà bạn đã đề nghị đổi cả kiến trúc dự án thì hơi PRESUMPTUOUS, mọi người cần thời gian tìm hiểu trước.",
    "translationHint": "Tự phụ, quá trớn",
    "collocations": ["a presumptuous comment", "presumptuous of me"],
    "upgradeModule": {
      "simpleSentence": "It was rude of him to assume I would pay for him.",
      "targetSlot": "rude of him to assume",
      "academicOptions": [
        { "text": "it is presumptuous to", "nuance": "Quá trớn khi dám giả định hoặc làm gì đó mà không có quyền/sự cho phép.", "formalityScore": 9 },
        { "text": "audacious", "nuance": "Táo bạo (có thể tích cực hoặc tiêu cực).", "formalityScore": 9 },
        { "text": "overconfident", "nuance": "Quá tự tin.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pre-", "meaning": "trước", "relatedWords": [] },
      "root": { "text": "sum-", "meaning": "lấy (to take - nghĩa là chiếm lấy vị trí/quyền lợi trước khi được cho)", "relatedWords": [{ "word": "assume", "meaning": "giả định" }, { "word": "consume", "meaning": "tiêu thụ" }] }
    }
  },
  {
    "id": "v229",
    "word": "PRETENTIOUS",
    "ipa": "prɪˈtenʃəs",
    "elo": 1230,
    "level": "advanced",
    "scenario": "Quán cà phê đó PRETENTIOUS quá, tên món nào cũng dài dằng dặc nhưng ly cà phê thì nhạt thếch.",
    "translationHint": "Giả tạo, tự cao tự đại",
    "collocations": ["a pretentious restaurant", "pretentious language"],
    "upgradeModule": {
      "simpleSentence": "The restaurant is trying too hard to look fancy and expensive.",
      "targetSlot": "trying too hard to look fancy",
      "academicOptions": [
        { "text": "pretentious display", "nuance": "Sự làm màu, cố gắng tỏ ra đẳng cấp hoặc thông thái hơn thực tế.", "formalityScore": 8 },
        { "text": "ostentatious", "nuance": "Phô trương.", "formalityScore": 9 },
        { "text": "affected", "nuance": "Giả tạo, điệu bộ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pre-", "meaning": "trước", "relatedWords": [] },
      "root": { "text": "tend-", "meaning": "căng ra (to stretch - nghĩa là 'giăng cái bẫy' hình ảnh ra trước mặt người khác)", "relatedWords": [{ "word": "pretend", "meaning": "giả vờ" }, { "word": "extend", "meaning": "mở rộng" }] }
    }
  },
  {
    "id": "v230",
    "word": "PUGNACIOUS",
    "ipa": "pʌɡˈneɪʃəs",
    "elo": 1260,
    "level": "advanced",
    "scenario": "Trong nhóm chat, bạn Đức rất PUGNACIOUS, ai không đồng ý là bạn ấy tranh luận đến tận khuya.",
    "translationHint": "Hay gây gổ, hiếu chiến",
    "collocations": ["a pugnacious attitude", "pugnacious in debates"],
    "upgradeModule": {
      "simpleSentence": "He is always ready to fight or argue.",
      "targetSlot": "ready to fight or argue",
      "academicOptions": [
        { "text": "pugnacious character", "nuance": "Bản tính hung hăng, thích dùng nắm đấm hoặc tranh cãi nảy lửa.", "formalityScore": 9 },
        { "text": "belligerent", "nuance": "Hiếu chiến (thường dùng cho quốc gia/nhóm).", "formalityScore": 9 },
        { "text": "combative", "nuance": "Sẵn sàng chiến đấu.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pugn-", "meaning": "nắm đấm (fist)", "relatedWords": [{ "word": "impugn", "meaning": "công kích/phản bác" }, { "word": "repugnant", "meaning": "đáng ghét (đẩy ra bằng nắm đấm)" }] }
    }
  },
  {
    "id": "v231",
    "word": "ABNEGATION",
    "ipa": "ˌæbnɪˈɡeɪʃn",
    "elo": 1380,
    "level": "expert",
    "scenario": "Mẹ tôi đã sống với tinh thần ABNEGATION suốt nhiều năm, luôn nhường phần ngon cho con và tiết kiệm cho gia đình.",
    "translationHint": "Sự hy sinh, từ bỏ quyền lợi",
    "collocations": ["selfless abnegation", "an act of abnegation"],
    "upgradeModule": {
      "simpleSentence": "The king gave up his power for his people.",
      "targetSlot": "gave up his power",
      "academicOptions": [
        { "text": "self-abnegation", "nuance": "Sự quên mình, từ bỏ ý chí và ham muốn cá nhân vì mục tiêu cao cả.", "formalityScore": 10 },
        { "text": "renunciation", "nuance": "Sự từ bỏ (thường là quyền lực/niềm tin).", "formalityScore": 10 },
        { "text": "sacrifice", "nuance": "Hy sinh.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "xa rời/từ bỏ", "relatedWords": [] },
      "root": { "text": "neg-", "meaning": "phủ nhận (to deny)", "relatedWords": [{ "word": "negative", "meaning": "tiêu cực" }, { "word": "negate", "meaning": "phủ định" }] }
    }
  },
  {
    "id": "v232",
    "word": "ABSTEMIOUS",
    "ipa": "əbˈstiːmiəs",
    "elo": 1420,
    "level": "expert",
    "scenario": "Để giữ sức khỏe, anh Huy ABSTEMIOUS trong ăn uống, ít đường, không uống nước ngọt và chỉ uống một ly cà phê buổi sáng.",
    "translationHint": "Tiết chế, điều độ (ăn uống)",
    "collocations": ["an abstemious lifestyle", "abstemious eating habits"],
    "upgradeModule": {
      "simpleSentence": "He doesn't eat or drink much because he wants to be healthy.",
      "targetSlot": "doesn't eat or drink much",
      "academicOptions": [
        { "text": "abstemious habits", "nuance": "Thói quen ăn uống đạm bạc, kiêng khem và cực kỳ điều độ.", "formalityScore": 9 },
        { "text": "temperate", "nuance": "Chừng mực, điều độ.", "formalityScore": 9 },
        { "text": "austere", "nuance": "Khắc khổ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ab-", "meaning": "xa rời", "relatedWords": [] },
      "root": { "text": "temetum-", "meaning": "đồ uống có cồn/rượu (strong drink)", "relatedWords": [] }
    }
  },
  {
    "id": "v233",
    "word": "ACERBIC",
    "ipa": "əˈsɜːbɪk",
    "elo": 1390,
    "level": "expert",
    "scenario": "Lời nhận xét ACERBIC của thầy làm cả lớp im lặng, nhưng ai cũng thấy đúng là bài viết còn nhiều lỗi.",
    "translationHint": "Chua cay, gay gắt",
    "collocations": ["an acerbic comment", "acerbic wit"],
    "upgradeModule": {
      "simpleSentence": "He made a very sharp and mean comment.",
      "targetSlot": "sharp and mean",
      "academicOptions": [
        { "text": "acerbic wit", "nuance": "Sự hài hước chua cay, thông minh nhưng đầy tính công kích.", "formalityScore": 9 },
        { "text": "caustic", "nuance": "Châm chọc, ăn mòn (như hóa chất).", "formalityScore": 10 },
        { "text": "acidic", "nuance": "Chua như axit.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "acer-", "meaning": "sắc/nhọn/chua (sharp/sour)", "relatedWords": [{ "word": "acid", "meaning": "axit" }, { "word": "acrid", "meaning": "hăng/nồng" }, { "word": "exacerbate", "meaning": "làm tệ hại thêm" }] }
    }
  },
  {
    "id": "v234",
    "word": "ACUMEN",
    "ipa": "ˈækjʊmən",
    "elo": 1400,
    "level": "expert",
    "scenario": "Chị Thu có ACUMEN trong việc chọn đồ, nhìn qua là biết món nào sẽ bán chạy ở chợ đêm cuối tuần.",
    "translationHint": "Sự nhạy bén, sắc sảo",
    "collocations": ["business acumen", "financial acumen"],
    "upgradeModule": {
      "simpleSentence": "He has a great ability to understand and make good decisions in business.",
      "targetSlot": "ability to understand and make good decisions",
      "academicOptions": [
        { "text": "business acumen", "nuance": "Sự nhạy bén vượt trội trong việc phán đoán và ra quyết định kinh doanh.", "formalityScore": 9 },
        { "text": "shrewdness", "nuance": "Sự khôn ngoan, sắc sảo.", "formalityScore": 9 },
        { "text": "insight", "nuance": "Sự thấu suốt.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "acu-", "meaning": "nhọn/sắc (sharp)", "relatedWords": [{ "word": "acute", "meaning": "sắc bén/cấp tính" }, { "word": "acupuncture", "meaning": "châm cứu" }] }
    }
  },
  {
    "id": "v235",
    "word": "ADUMBRATE",
    "ipa": "ˈædʌmbreɪt",
    "elo": 1470,
    "level": "expert",
    "scenario": "Trong buổi khởi động dự án, sếp chỉ ADUMBRATE sơ qua về định hướng chung, còn chi tiết thì sẽ bàn sau.",
    "translationHint": "Phác thảo, ám chỉ sơ lược",
    "collocations": ["adumbrate the plan", "adumbrate a vision"],
    "upgradeModule": {
      "simpleSentence": "The report only gave a brief and dark outline of the problem.",
      "targetSlot": "brief and dark outline",
      "academicOptions": [
        { "text": "adumbrate the future", "nuance": "Phác thảo mờ nhạt hoặc tiên đoán lờ mờ về tương lai.", "formalityScore": 10 },
        { "text": "foreshadow", "nuance": "Báo trước, hé lộ (thường dùng trong văn học).", "formalityScore": 9 },
        { "text": "sketch out", "nuance": "Phác họa nhanh.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "umbra-", "meaning": "bóng tối (shadow)", "relatedWords": [{ "word": "umbrella", "meaning": "cái ô (thứ tạo ra bóng mát)" }, { "word": "penumbra", "meaning": "vùng nửa tối" }] }
    }
  },
  {
    "id": "v236",
    "word": "ANACHRONISM",
    "ipa": "əˈnækrənɪzəm",
    "elo": 1440,
    "level": "expert",
    "scenario": "Dùng đầu máy đĩa CD để nghe nhạc ở thời nay đúng là một ANACHRONISM, nhưng bố tôi vẫn thích thế.",
    "translationHint": "Sự lỗi thời, sai thời đại",
    "collocations": ["a clear anachronism", "an anachronism in the modern world"],
    "upgradeModule": {
      "simpleSentence": "The character in the movie wearing a watch in 1700 was a mistake.",
      "targetSlot": "mistake",
      "academicOptions": [
        { "text": "historical anachronism", "nuance": "Một sự vật/sự kiện bị đặt sai dòng thời gian lịch sử.", "formalityScore": 10 },
        { "text": "anomaly", "nuance": "Sự bất thường.", "formalityScore": 8 },
        { "text": "archaic", "nuance": "Cổ xưa, không còn hợp thời.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ana-", "meaning": "ngược lại (against)", "relatedWords": [] },
      "root": { "text": "chron-", "meaning": "thời gian (time)", "relatedWords": [{ "word": "chronology", "meaning": "niên đại học" }, { "word": "synchronize", "meaning": "đồng bộ" }] }
    }
  },
  {
    "id": "v237",
    "word": "ANATHEMA",
    "ipa": "əˈnæθəmə",
    "elo": 1460,
    "level": "expert",
    "scenario": "Với người làm việc tự do như chị, việc phải chấm công đúng từng phút là một ANATHEMA, chị không thể chịu nổi.",
    "translationHint": "Điều cực kỳ ghét bỏ",
    "collocations": ["anathema to creativity", "an anathema to freedom"],
    "upgradeModule": {
      "simpleSentence": "Violence is something he hates very much.",
      "targetSlot": "something he hates very much",
      "academicOptions": [
        { "text": "be anathema to", "nuance": "Một thứ gì đó bị coi là ghê tởm, đáng nguyền rủa hoặc hoàn toàn trái ngược với niềm tin.", "formalityScore": 10 },
        { "text": "abhorrent", "nuance": "Đáng ghét, đáng ghê tởm.", "formalityScore": 10 },
        { "text": "repugnant", "nuance": "Mâu thuẫn, đáng ghét.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ana-", "meaning": "lên trên", "relatedWords": [] },
      "root": { "text": "tithemi-", "meaning": "đặt (to set/place - nghĩa gốc là vật hiến tế đặt trên bàn thờ để nguyền rủa/loại bỏ)", "relatedWords": [{ "word": "theme", "meaning": "chủ đề (thứ được đặt ra)" }] }
    }
  },
  {
    "id": "v238",
    "word": "APOCRYPHAL",
    "ipa": "əˈpɒkrɪfl",
    "elo": 1450,
    "level": "expert",
    "scenario": "Câu chuyện về thần đồng biết làm web từ năm lên sáu tuổi nghe rất APOCRYPHAL, chưa ai kiểm chứng được.",
    "translationHint": "Không xác thực, bị bịa đặt",
    "collocations": ["an apocryphal story", "apocryphal tales"],
    "upgradeModule": {
      "simpleSentence": "The story about the ghost is probably not true.",
      "targetSlot": "probably not true",
      "academicOptions": [
        { "text": "apocryphal tale", "nuance": "Câu chuyện được lưu truyền rộng rãi nhưng tính xác thực cực kỳ nghi ngờ.", "formalityScore": 9 },
        { "text": "dubious", "nuance": "Đáng ngờ.", "formalityScore": 8 },
        { "text": "spurious", "nuance": "Giả mạo, sai trái.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "apo-", "meaning": "xa rời", "relatedWords": [] },
      "root": { "text": "kryptein-", "meaning": "che giấu (to hide)", "relatedWords": [{ "word": "crypt", "meaning": "hầm mộ" }, { "word": "cryptography", "meaning": "mật mã học" }, { "word": "cryptic", "meaning": "bí ẩn" }] }
    }
  },
  {
    "id": "v239",
    "word": "APOTHEOSIS",
    "ipa": "əˌɒθiˈəʊsɪs",
    "elo": 1490,
    "level": "expert",
    "scenario": "Buổi biểu diễn cuối năm là APOTHEOSIS của cả quá trình tập luyện, khán giả vỗ tay không ngớt.",
    "translationHint": "Đỉnh cao, sự thần thánh hóa",
    "collocations": ["the apotheosis of his career", "the apotheosis of the season"],
    "upgradeModule": {
      "simpleSentence": "Winning the Nobel prize was the best point of his life.",
      "targetSlot": "best point",
      "academicOptions": [
        { "text": "the apotheosis of", "nuance": "Giai đoạn phát triển rực rỡ nhất hoặc ví dụ hoàn hảo nhất về một thứ gì đó.", "formalityScore": 10 },
        { "text": "pinnacle", "nuance": "Đỉnh cao thành tựu.", "formalityScore": 9 },
        { "text": "epitome", "nuance": "Ví dụ điển hình nhất.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "apo-", "meaning": "thay đổi/xa rời", "relatedWords": [] },
      "root": { "text": "theos-", "meaning": "thần (god - nghĩa là biến một người thành thần)", "relatedWords": [{ "word": "theology", "meaning": "thần học" }, { "word": "atheism", "meaning": "thuyết vô thần" }] }
    }
  },
  {
    "id": "v240",
    "word": "APPROBATION",
    "ipa": "ˌæprəˈbeɪʃn",
    "elo": 1430,
    "level": "expert",
    "scenario": "Sau khi trình bày kế hoạch, nhóm nhận được sự APPROBATION của giáo viên hướng dẫn và được tiến hành.",
    "translationHint": "Sự tán thành, chấp thuận",
    "collocations": ["gain approbation", "public approbation"],
    "upgradeModule": {
      "simpleSentence": "The crowd showed their formal approval.",
      "targetSlot": "formal approval",
      "academicOptions": [
        { "text": "official approbation", "nuance": "Sự công nhận và khen ngợi chính thức từ cơ quan hoặc cấp trên.", "formalityScore": 10 },
        { "text": "commendation", "nuance": "Sự tuyên dương.", "formalityScore": 10 },
        { "text": "endorsement", "nuance": "Sự bảo đảm/xác nhận ủng hộ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ap-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "prob-", "meaning": "tốt/thử nghiệm (good/test - nghĩa gốc là công nhận cái gì đó đạt chuẩn tốt sau khi thử)", "relatedWords": [{ "word": "probe", "meaning": "thăm dò" }, { "word": "probable", "meaning": "có khả năng (có thể chứng minh)" }, { "word": "prove", "meaning": "chứng minh" }] }
    }
  },
  {
    "id": "v241",
    "word": "ARCANE",
    "ipa": "ɑːˈkeɪn",
    "elo": 1380,
    "level": "expert",
    "scenario": "Các ký hiệu trong sách toán này ARCANE đến mức em đọc cả buổi mà chưa hiểu nổi một trang nào.",
    "translationHint": "Bí ẩn, kỳ bí, khó hiểu",
    "collocations": ["arcane knowledge", "arcane rules"],
    "upgradeModule": {
      "simpleSentence": "The rules of the game were very old and secret.",
      "targetSlot": "old and secret",
      "academicOptions": [
        { "text": "arcane rituals", "nuance": "Những nghi lễ bí truyền, cổ xưa và cực kỳ khó hiểu với người ngoài.", "formalityScore": 9 },
        { "text": "esoteric", "nuance": "Chuyên sâu, bí truyền (thiên về kiến thức nhóm nhỏ).", "formalityScore": 9 },
        { "text": "recondite", "nuance": "Ít người biết, mờ mịt.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "arca-", "meaning": "cái rương/hòm (chest/box - nghĩa là thứ được cất kỹ trong hòm)", "relatedWords": [{ "word": "ark", "meaning": "con tàu cứu thế/hòm giao ước" }] }
    }
  },
  {
    "id": "v242",
    "word": "ARRANT",
    "ipa": "ˈærənt",
    "elo": 1460,
    "level": "expert",
    "scenario": "Câu chuyện ông ấy kể về việc tự học trong một tuần đúng là chuyện bịa ARRANT, không ai tin nổi.",
    "translationHint": "Hoàn toàn, hết sức (nghĩa xấu)",
    "collocations": ["arrant nonsense", "an arrant fool"],
    "upgradeModule": {
      "simpleSentence": "That is a complete lie.",
      "targetSlot": "complete",
      "academicOptions": [
        { "text": "arrant nonsense", "nuance": "Sự vô nghĩa hoàn toàn, không thể bào chữa được (dùng để nhấn mạnh sự tệ hại).", "formalityScore": 9 },
        { "text": "utter", "nuance": "Hoàn toàn (thông dụng).", "formalityScore": 7 },
        { "text": "unmitigated", "nuance": "Tuyệt đối, không hề giảm nhẹ (unmitigated disaster).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "errant-", "meaning": "đi lang thang (wandering - biến thể từ 'errant', ám chỉ những kẻ lừa đảo đi lang thang)", "relatedWords": [{ "word": "error", "meaning": "sai lầm" }, { "word": "erratic", "meaning": "thất thường" }] }
    }
  },
  {
    "id": "v243",
    "word": "ARTIFICE",
    "ipa": "ˈɑːtɪfɪs",
    "elo": 1420,
    "level": "expert",
    "scenario": "Quảng cáo kem dưỡng da này chỉ là một ARTIFICE: ảnh đã chỉnh sửa rất nhiều nên trông khác hẳn thực tế.",
    "translationHint": "Mưu mẹo, sự đánh tráo giả tạo",
    "collocations": ["a clever artifice", "mere artifice"],
    "upgradeModule": {
      "simpleSentence": "He used a clever trick to win the game.",
      "targetSlot": "clever trick",
      "academicOptions": [
        { "text": "political artifice", "nuance": "Thủ đoạn chính trị tinh vi nhằm đánh lừa dư luận.", "formalityScore": 10 },
        { "text": "stratagem", "nuance": "Chiến lược, mưu đồ để đánh bại đối thủ.", "formalityScore": 9 },
        { "text": "deception", "nuance": "Sự lừa dối.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "arti-", "meaning": "kỹ năng/nghệ thuật (skill)", "relatedWords": [{ "word": "art", "meaning": "nghệ thuật" }, { "word": "artifact", "meaning": "hiện vật (vật có bàn tay người làm)" }] },
      "root2": { "text": "fac/fic-", "meaning": "làm (to make)", "relatedWords": [{ "word": "factory", "meaning": "nhà máy" }, { "word": "fiction", "meaning": "hư cấu" }] }
    }
  },
  {
    "id": "v244",
    "word": "ASCETIC",
    "ipa": "əˈsetɪk",
    "elo": 1440,
    "level": "expert",
    "scenario": "Anh bạn tôi sống ASCETIC khi chuẩn bị thi chứng chỉ, không xem phim, không đi chơi, chỉ học và ngủ đúng giờ.",
    "translationHint": "Khổ hạnh, tu hành",
    "collocations": ["an ascetic lifestyle", "ascetic habits"],
    "upgradeModule": {
      "simpleSentence": "He lives a very simple life without any pleasure.",
      "targetSlot": "very simple life without any pleasure",
      "academicOptions": [
        { "text": "ascetic lifestyle", "nuance": "Lối sống khổ hạnh, tự kỷ luật nghiêm khắc và từ bỏ mọi thú vui vật chất.", "formalityScore": 10 },
        { "text": "austere", "nuance": "Khắc khổ, đơn giản.", "formalityScore": 9 },
        { "text": "spartan", "nuance": "Kỷ luật, thiếu tiện nghi (như người Sparta).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "askesis-", "meaning": "rèn luyện/luyện tập (exercise/training - nghĩa gốc là việc rèn luyện của vận động viên Hy Lạp)", "relatedWords": [] }
    }
  },
  {
    "id": "v245",
    "word": "ASSIDUOUS",
    "ipa": "əˈsɪdjuəs",
    "elo": 1390,
    "level": "expert",
    "scenario": "Bạn Hương ASSIDUOUS trong việc học tiếng Anh, tối nào cũng dành một tiếng luyện nghe và viết.",
    "translationHint": "Cần cù, siêng năng",
    "collocations": ["an assiduous student", "assiduous effort"],
    "upgradeModule": {
      "simpleSentence": "She is a very hard-working student.",
      "targetSlot": "hard-working",
      "academicOptions": [
        { "text": "assiduous effort", "nuance": "Sự nỗ lực kiên trì, làm việc bền bỉ và vô cùng tỉ mỉ.", "formalityScore": 9 },
        { "text": "diligent", "nuance": "Siêng năng (thông dụng hơn).", "formalityScore": 7 },
        { "text": "sedulous", "nuance": "Chăm chỉ, cần mẫn (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/tới", "relatedWords": [] },
      "root": { "text": "sed-", "meaning": "ngồi (to sit - nghĩa là ngồi lì một chỗ để làm việc cho xong)", "relatedWords": [{ "word": "sedentary", "meaning": "ít vận động (ngồi nhiều)" }, { "word": "sediment", "meaning": "trầm tích (thứ lắng xuống)" }, { "word": "resident", "meaning": "cư dân" }] }
    }
  },
  {
    "id": "v246",
    "word": "ATAVISTIC",
    "ipa": "ˌætəˈvɪstɪk",
    "elo": 1480,
    "level": "expert",
    "scenario": "Thấy con mèo nhỏ chạy vụt qua, anh ấy có phản ứng ATAVISTIC là đuổi theo ngay, dù chẳng biết để làm gì.",
    "translationHint": "Mang tính bản năng nguyên thủy",
    "collocations": ["an atavistic instinct", "atavistic fear"],
    "upgradeModule": {
      "simpleSentence": "The fear of the dark is a very old human feeling.",
      "targetSlot": "very old human feeling",
      "academicOptions": [
        { "text": "atavistic impulse", "nuance": "Một xung năng nguyên thủy, gợi lại những bản năng từ tổ tiên xa xưa.", "formalityScore": 10 },
        { "text": "primal", "nuance": "Nguyên thủy, căn bản nhất.", "formalityScore": 9 },
        { "text": "instinctive", "nuance": "Thuộc về bản năng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "atavus-", "meaning": "ông cụ/tổ tiên (great-grandfather's grandfather)", "relatedWords": [{ "word": "avuncular", "meaning": "thuộc về người chú" }] }
    }
  },
  {
    "id": "v247",
    "word": "ATTENUATE",
    "ipa": "əˈtenjueɪt",
    "elo": 1410,
    "level": "expert",
    "scenario": "Uống đủ nước và nghỉ ngơi hợp lý sẽ giúp ATTENUATE mệt mỏi sau những ngày học căng thẳng liên tục.",
    "translationHint": "Làm yếu đi, giảm cường độ",
    "collocations": ["attenuate the effect", "attenuate pressure"],
    "upgradeModule": {
      "simpleSentence": "The earplugs helped make the noise lower.",
      "targetSlot": "make the noise lower",
      "academicOptions": [
        { "text": "attenuate the signal", "nuance": "Làm suy giảm cường độ hoặc giá trị của một thứ gì đó (thường dùng trong kỹ thuật/vật lý).", "formalityScore": 9 },
        { "text": "weaken", "nuance": "Làm yếu đi (thông dụng).", "formalityScore": 6 },
        { "text": "diminish", "nuance": "Làm giảm bớt quy mô/tầm quan trọng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "tenu-", "meaning": "mỏng/mảnh (thin)", "relatedWords": [{ "word": "tenuous", "meaning": "mong manh" }, { "word": "tenuity", "meaning": "sự thanh mảnh" }, { "word": "extenuating", "meaning": "giảm nhẹ (tình tiết)" }] }
    }
  },
  {
    "id": "v248",
    "word": "AUGUST",
    "ipa": "ɔːˈɡʌst",
    "elo": 1370,
    "level": "expert",
    "scenario": "Phòng hội nghị có một hàng ghế AUGUST dành cho các diễn giả, trông rất trang trọng và nghiêm túc.",
    "translationHint": "Uy nghi, đáng kính",
    "collocations": ["an august assembly", "august company"],
    "upgradeModule": {
      "simpleSentence": "The old university is a very respected place.",
      "targetSlot": "respected",
      "academicOptions": [
        { "text": "august institution", "nuance": "Một tổ chức uy nghiêm, có lịch sử lâu đời và đáng kính trọng.", "formalityScore": 10 },
        { "text": "venerable", "nuance": "Đáng tôn kính (thường do tuổi tác/lịch sử).", "formalityScore": 10 },
        { "text": "distinguished", "nuance": "Lỗi lạc, xuất sắc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "aug-", "meaning": "tăng trưởng/thêm vào (to increase - nghĩa gốc là làm cho vĩ đại hơn)", "relatedWords": [{ "word": "augment", "meaning": "tăng cường" }, { "word": "auction", "meaning": "đấu giá (nơi giá tăng dần)" }, { "word": "author", "meaning": "tác giả (người tạo ra/làm lớn mạnh ý tưởng)" }] }
    }
  },
  {
    "id": "v249",
    "word": "AVARICE",
    "ipa": "ˈævərɪs",
    "elo": 1430,
    "level": "expert",
    "scenario": "Hắn ta chỉ nghĩ đến lợi nhuận riêng mà không quan tâm ai, sự AVARICE đó khiến nhiều người phải thiệt thòi.",
    "translationHint": "Lòng tham tiền bạc",
    "collocations": ["unchecked avarice", "a life of avarice"],
    "upgradeModule": {
      "simpleSentence": "He was driven by his desire for more money.",
      "targetSlot": "desire for more money",
      "academicOptions": [
        { "text": "insatiable avarice", "nuance": "Lòng tham không đáy đối với của cải và vật chất.", "formalityScore": 10 },
        { "text": "greed", "nuance": "Lòng tham (thông dụng).", "formalityScore": 6 },
        { "text": "cupidity", "nuance": "Sự tham lam quá mức.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "avere-", "meaning": "khao khát mạnh mẽ (to desire eagerly)", "relatedWords": [{ "word": "avid", "meaning": "khao khát/say mê" }] }
    }
  },
  {
    "id": "v250",
    "word": "BELLICOSE",
    "ipa": "ˈbelɪkəʊs",
    "elo": 1400,
    "level": "expert",
    "scenario": "Hôm nay anh trai tôi BELLICOSE quá, ai nhắc đến chuyện điểm số cũng bị cãi lại ngay lập tức.",
    "translationHint": "Hiếu chiến, thích gây hấn",
    "collocations": ["a bellicose tone", "bellicose behavior"],
    "upgradeModule": {
      "simpleSentence": "The leader's speech was very aggressive and sounded like he wanted war.",
      "targetSlot": "aggressive",
      "academicOptions": [
        { "text": "bellicose rhetoric", "nuance": "Những lời lẽ sặc mùi hiếu chiến, kích động xung đột.", "formalityScore": 10 },
        { "text": "belligerent", "nuance": "Hung hăng, sẵn sàng chiến đấu.", "formalityScore": 9 },
        { "text": "pugnacious", "nuance": "Thích tranh cãi (thiên về tính cách).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bell-", "meaning": "chiến tranh (war)", "relatedWords": [{ "word": "rebellion", "meaning": "cuộc nổi loạn" }, { "word": "belligerent", "meaning": "hiếu chiến" }] },
      "suffix": { "text": "-ose", "meaning": "đầy rẫy (full of)", "relatedWords": [{ "word": "verbose", "meaning": "dài dòng" }, { "word": "grandiose", "meaning": "phô trương" }] }
    }
  },
  {
    "id": "v251",
    "word": "BYZANTINE",
    "ipa": "ˈbɪzəntiːn",
    "elo": 1470,
    "level": "expert",
    "scenario": "Thủ tục đăng ký tạm trú ở phường này BYZANTINE quá, phải qua năm bước với bảy loại giấy tờ mới xong.",
    "translationHint": "Rắc rối, cực kỳ phức tạp",
    "collocations": ["byzantine rules", "a byzantine process"],
    "upgradeModule": {
      "simpleSentence": "The law is very complicated and difficult to follow.",
      "targetSlot": "complicated",
      "academicOptions": [
        { "text": "byzantine bureaucracy", "nuance": "Hệ thống quản lý cực kỳ rắc rối, cứng nhắc và thiếu minh bạch.", "formalityScore": 10 },
        { "text": "convoluted", "nuance": "Xoắn xuýt, phức tạp.", "formalityScore": 8 },
        { "text": "labyrinthine", "nuance": "Rắc rối như mê cung.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "Byzantium-", "meaning": "đế quốc Byzantine (nổi tiếng với bộ máy chính trị cực kỳ rắc rối và mưu mô)", "relatedWords": [] }
    }
  },
  {
    "id": "v252",
    "word": "CAPRICIOUS",
    "ipa": "kəˈprɪʃəs",
    "elo": 1390,
    "level": "expert",
    "scenario": "Khách hàng này CAPRICIOUS lắm, sáng chốt mẫu thiết kế này, chiều đã đổi sang mẫu khác hoàn toàn.",
    "translationHint": "Thất thường, hay thay đổi",
    "collocations": ["a capricious customer", "capricious moods"],
    "upgradeModule": {
      "simpleSentence": "The weather is very unstable today.",
      "targetSlot": "unstable",
      "academicOptions": [
        { "text": "capricious nature", "nuance": "Bản chất hay thay đổi đột ngột, không theo một quy luật nào.", "formalityScore": 9 },
        { "text": "fickle", "nuance": "Hay thay đổi (thường dùng cho tình cảm/sở thích).", "formalityScore": 7 },
        { "text": "mercurial", "nuance": "Thất thường, nhanh nhẹn nhưng khó đoán.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "capriccio-", "meaning": "con dê (goat - bắt nguồn từ việc con dê hay nhảy nhót lung tung không đoán được)", "relatedWords": [] }
    }
  },
  {
    "id": "v253",
    "word": "CASTIGATE",
    "ipa": "ˈkæstɪɡeɪt",
    "elo": 1450,
    "level": "expert",
    "scenario": "Trong buổi họp, trưởng nhóm CASTIGATE việc nộp báo cáo trễ, khiến cả nhóm im lặng suốt cả buổi.",
    "translationHint": "Chỉ trích dữ dội",
    "collocations": ["castigate someone publicly", "castigate the team"],
    "upgradeModule": {
      "simpleSentence": "The manager shouted at the employee for the mistake.",
      "targetSlot": "shouted at",
      "academicOptions": [
        { "text": "publicly castigate", "nuance": "Trừng phạt hoặc chỉ trích nặng nề trước đám đông.", "formalityScore": 10 },
        { "text": "reprimand", "nuance": "Khiển trách chính thức.", "formalityScore": 9 },
        { "text": "chastise", "nuance": "Trừng phạt, mắng nhiếc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cast-", "meaning": "thuần khiết (pure - nghĩa gốc là trừng phạt để làm cho người đó 'sạch tội')", "relatedWords": [{ "word": "caste", "meaning": "đẳng cấp" }, { "word": "chaste", "meaning": "trinh bạch/thuần khiết" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v254",
    "word": "CAUSTIC",
    "ipa": "ˈkɔːstɪk",
    "elo": 1410,
    "level": "expert",
    "scenario": "Bình luận CAUSTIC dưới bài đăng của bạn làm cả nhóm chat im bặt, không ai biết nên trả lời thế nào.",
    "translationHint": "Cay nghiệt, châm chọc",
    "collocations": ["a caustic comment", "caustic humor"],
    "upgradeModule": {
      "simpleSentence": "He made a very sharp and unkind remark.",
      "targetSlot": "sharp and unkind",
      "academicOptions": [
        { "text": "caustic wit", "nuance": "Sự hài hước chua cay, có tính sát thương cao bằng lời lẽ.", "formalityScore": 9 },
        { "text": "acerbic", "nuance": "Chua cay, sắc sảo.", "formalityScore": 9 },
        { "text": "mordant", "nuance": "Châm biếm cay độc (như vết cắn).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "kaustos-", "meaning": "đốt cháy (burnt - như hóa chất ăn mòn da)", "relatedWords": [{ "word": "holocaust", "meaning": "sự hủy diệt lớn (đốt cháy hoàn toàn)" }, { "word": "cauterize", "meaning": "đốt vết thương (để cầm máu)" }] }
    }
  },
  {
    "id": "v255",
    "word": "CHICANERY",
    "ipa": "ʃɪˈkeɪnəri",
    "elo": 1480,
    "level": "expert",
    "scenario": "Người bán hàng dùng nhiều CHICANERY để khách tưởng là đang được giảm giá, nhưng thực ra giá vẫn như cũ.",
    "translationHint": "Mánh khóe, thủ thuật lừa dối",
    "collocations": ["sheer chicanery", "financial chicanery"],
    "upgradeModule": {
      "simpleSentence": "The lawyer used clever tricks to win.",
      "targetSlot": "clever tricks",
      "academicOptions": [
        { "text": "legal chicanery", "nuance": "Việc sử dụng các kẽ hở pháp lý tinh vi để đánh lừa hoặc trục lợi.", "formalityScore": 10 },
        { "text": "subterfuge", "nuance": "Mưu đồ, thủ đoạn lén lút.", "formalityScore": 10 },
        { "text": "trickery", "nuance": "Sự lừa đảo (thông dụng).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "chicaner-", "meaning": "cãi vã/mưu mẹo (to quibble)", "relatedWords": [{ "word": "chicane", "meaning": "đường chữ S (để ngăn cản/đánh lừa tốc độ)" }] }
    }
  },
  {
    "id": "v256",
    "word": "CHURLISH",
    "ipa": "ˈtʃɜːlɪʃ",
    "elo": 1380,
    "level": "expert",
    "scenario": "Không trả lời tin nhắn công việc của bạn bè dù đã đọc là hành động CHURLISH, nhất là khi họ đang cần giúp đỡ.",
    "translationHint": "Thô lỗ, mất lịch sự",
    "collocations": ["a churlish reply", "churlish behavior"],
    "upgradeModule": {
      "simpleSentence": "It was very rude of him to refuse the gift.",
      "targetSlot": "rude",
      "academicOptions": [
        { "text": "churlish behavior", "nuance": "Hành xử thô lỗ, thiếu giáo dục và không biết điều.", "formalityScore": 9 },
        { "text": "boorish", "nuance": "Cục súc, thô bỉ.", "formalityScore": 10 },
        { "text": "surly", "nuance": "Cáu kỉnh, khó tính.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "churl-", "meaning": "người nông dân/người thô kệch (peasant/fellow)", "relatedWords": [] }
    }
  },
  {
    "id": "v257",
    "word": "CIRCUMLOCUTION",
    "ipa": "ˌsɜːkəmləˈkjuːʃn",
    "elo": 1490,
    "level": "expert",
    "scenario": "Thay vì nói thẳng là bài đã nộp trễ, bạn ấy dùng CIRCUMLOCUTION nên thầy phải hỏi lại tới ba lần.",
    "translationHint": "Cách nói vòng vo, dài dòng",
    "collocations": ["a lengthy circumlocution", "avoid circumlocution"],
    "upgradeModule": {
      "simpleSentence": "He used too many words to explain a simple thing.",
      "targetSlot": "used too many words",
      "academicOptions": [
        { "text": "evasive circumlocution", "nuance": "Cách nói vòng vo để né tránh câu trả lời trực tiếp.", "formalityScore": 10 },
        { "text": "periphrasis", "nuance": "Cách dùng cụm từ dài thay cho một từ ngắn (thuật ngữ ngôn ngữ học).", "formalityScore": 10 },
        { "text": "verbosity", "nuance": "Sự dài dòng văn tự.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "circum-", "meaning": "vòng quanh (around)", "relatedWords": [{ "word": "circumstance", "meaning": "hoàn cảnh" }] },
      "root": { "text": "loqu-", "meaning": "nói (to speak)", "relatedWords": [{ "word": "eloquent", "meaning": "hùng biện" }, { "word": "soliloquy", "meaning": "độc thoại" }, { "word": "colloquial", "meaning": "thông tục" }] }
    }
  },
  {
    "id": "v258",
    "word": "CLAIRVOYANT",
    "ipa": "kleəˈvɔɪənt",
    "elo": 1420,
    "level": "expert",
    "scenario": "Anh bạn đoán tỉ số trận bóng đá lần nào cũng đúng, nhiều người gọi anh là người CLAIRVOYANT.",
    "translationHint": "Sáng suốt, có khả năng tiên đoán",
    "collocations": ["a clairvoyant friend", "clairvoyant insight"],
    "upgradeModule": {
      "simpleSentence": "She seems to know the future.",
      "targetSlot": "know the future",
      "academicOptions": [
        { "text": "clairvoyant abilities", "nuance": "Khả năng nhìn thấu những thứ mắt thường không thấy hoặc tương lai.", "formalityScore": 9 },
        { "text": "prophetic", "nuance": "Mang tính tiên tri.", "formalityScore": 9 },
        { "text": "prescient", "nuance": "Biết trước việc gì sẽ xảy ra.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "clair-", "meaning": "sáng sủa/rõ ràng (clear)", "relatedWords": [{ "word": "clarify", "meaning": "làm rõ" }] },
      "root2": { "text": "voy-", "meaning": "nhìn thấy (to see)", "relatedWords": [{ "word": "vision", "meaning": "tầm nhìn" }, { "word": "visible", "meaning": "có thể thấy" }] }
    }
  },
  {
    "id": "v259",
    "word": "CLOYING",
    "ipa": "ˈklɔɪɪŋ",
    "elo": 1360,
    "level": "expert",
    "scenario": "Ly trà sữa này CLOYING quá, uống vài ngụm là thấy ngấy, đúng là không hợp với em chút nào.",
    "translationHint": "Ngọt xớt, giả tạo đến phát ngấy",
    "collocations": ["cloying sweetness", "a cloying taste"],
    "upgradeModule": {
      "simpleSentence": "The music was too sweet and sentimental.",
      "targetSlot": "too sweet and sentimental",
      "academicOptions": [
        { "text": "cloying sentimentality", "nuance": "Sự ủy mị sướt mướt thái quá gây cảm giác khó chịu.", "formalityScore": 9 },
        { "text": "saccharine", "nuance": "Ngọt xớt (như đường hóa học).", "formalityScore": 10 },
        { "text": "mawkish", "nuance": "Ủy mị đến mức buồn nôn.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cloie-", "meaning": "đóng đinh/lấp đầy (to nail/stop up - nghĩa là ăn ngọt quá mức làm 'lấp đầy' dạ dày không nạp thêm được gì)", "relatedWords": [] }
    }
  },
  {
    "id": "v260",
    "word": "COGENT",
    "ipa": "ˈkəʊdʒənt",
    "elo": 1380,
    "level": "expert",
    "scenario": "Bài thuyết trình của Minh rất COGENT, có số liệu rõ ràng và lập luận chặt chẽ nên cô giáo cho điểm cao.",
    "translationHint": "Vững chắc, có sức thuyết phục",
    "collocations": ["a cogent argument", "cogent reasons"],
    "upgradeModule": {
      "simpleSentence": "He gave a very strong and clear reason.",
      "targetSlot": "strong and clear reason",
      "academicOptions": [
        { "text": "cogent argument", "nuance": "Lập luận sắc bén, logic và vô cùng thuyết phục.", "formalityScore": 9 },
        { "text": "compelling", "nuance": "Hấp dẫn, đầy sức thuyết phục.", "formalityScore": 8 },
        { "text": "lucid", "nuance": "Sáng sủa, dễ hiểu.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau (together)", "relatedWords": [] },
      "root": { "text": "ag-", "meaning": "thúc đẩy/làm (to drive/do - nghĩa là gom đống lý lẽ lại để thúc đẩy lòng tin)", "relatedWords": [{ "word": "agent", "meaning": "đại diện" }, { "word": "agile", "meaning": "nhanh nhẹn" }] }
    }
  },
  {
    "id": "v261",
    "word": "COMPUNCTION",
    "ipa": "kəmˈpʌŋkʃn",
    "elo": 1430,
    "level": "expert",
    "scenario": "Cô ấy nói dối để được đi chơi mà không hề có COMPUNCTION, cũng chẳng thấy áy náy chút nào.",
    "translationHint": "Sự hối hận, cắn rứt lương tâm",
    "collocations": ["without compunction", "feel compunction"],
    "upgradeModule": {
      "simpleSentence": "He felt no regret for what he did.",
      "targetSlot": "regret",
      "academicOptions": [
        { "text": "no compunction about", "nuance": "Không một chút áy náy lương tâm khi làm điều gì đó sai trái.", "formalityScore": 10 },
        { "text": "remorse", "nuance": "Sự hối hận sâu sắc.", "formalityScore": 9 },
        { "text": "scruple", "nuance": "Sự đắn đo do lương tâm.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "pung/punct-", "meaning": "đâm/châm (to prick - nghĩa là cảm giác bị lương tâm 'châm chích')", "relatedWords": [{ "word": "puncture", "meaning": "đâm thủng" }, { "word": "pungent", "meaning": "hăng/cay nồng" }, { "word": "punctual", "meaning": "đúng giờ" }] }
    }
  },
  {
    "id": "v262",
    "word": "CONFLAGRATION",
    "ipa": "ˌkɒnfləˈɡreɪʃn",
    "elo": 1460,
    "level": "expert",
    "scenario": "Cuộc tranh cãi trong nhóm chat hôm qua đúng là một CONFLAGRATION, cả bọn cãi nhau từ tối đến khuya.",
    "translationHint": "Đám cháy lớn, sự xung đột dữ dội",
    "collocations": ["a sudden conflagration", "a social conflagration"],
    "upgradeModule": {
      "simpleSentence": "The small fire grew into a giant blaze.",
      "targetSlot": "giant blaze",
      "academicOptions": [
        { "text": "massive conflagration", "nuance": "Một vụ hỏa hoạn khổng lồ hoặc một cuộc xung đột thảm khốc tàn phá mọi thứ.", "formalityScore": 10 },
        { "text": "inferno", "nuance": "Biển lửa, địa ngục trần gian.", "formalityScore": 9 },
        { "text": "holocaust", "nuance": "Sự hủy diệt hàng loạt (đặc biệt là bằng lửa).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "flagr-", "meaning": "cháy rực (to burn)", "relatedWords": [{ "word": "flagrant", "meaning": "trắng trợn (cháy hừng hực)" }] }
    }
  },
  {
    "id": "v263",
    "word": "CONSTERNATION",
    "ipa": "ˌkɒnstəˈneɪʃn",
    "elo": 1460,
    "level": "expert",
    "scenario": "Khi cô giáo thông báo dời lịch thi sang tuần sau, cả lớp nhìn nhau với vẻ CONSTERNATION vì chưa kịp ôn bài.",
    "translationHint": "Sự kinh hoàng, tiệt vọng",
    "collocations": ["cause consternation", "general consternation"],
    "upgradeModule": {
      "simpleSentence": "The news caused a lot of shock and worry.",
      "targetSlot": "shock and worry",
      "academicOptions": [
        { "text": "utter consternation", "nuance": "Sự bàng hoàng, kinh ngạc pha lẫn lo sợ tột độ trước một tin xấu.", "formalityScore": 10 },
        { "text": "dismay", "nuance": "Sự mất tinh thần, thất vọng.", "formalityScore": 8 },
        { "text": "trepidation", "nuance": "Sự run rẩy, lo sợ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "stern-", "meaning": "trải ra/ném xuống (to strew/throw down - nghĩa là bị đánh gục hoàn toàn)", "relatedWords": [{ "word": "prostrate", "meaning": "phủ phục" }] }
    }
  },
  {
    "id": "v264",
    "word": "CRAVEN",
    "ipa": "ˈkreɪvən",
    "elo": 1400,
    "level": "expert",
    "scenario": "Anh ấy CRAVEN khi bị hỏi về lỗi của mình, lại đổ hết trách nhiệm cho bạn đồng đội đang vắng mặt.",
    "translationHint": "Hèn nhát",
    "collocations": ["a craven attitude", "craven behavior"],
    "upgradeModule": {
      "simpleSentence": "His behavior was very cowardly.",
      "targetSlot": "cowardly",
      "academicOptions": [
        { "text": "craven act", "nuance": "Hành động hèn nhát đến mức đáng khinh bỉ, thiếu hẳn lòng tự trọng.", "formalityScore": 10 },
        { "text": "pusillanimous", "nuance": "Nhút nhát, hèn mọn (rất trang trọng).", "formalityScore": 10 },
        { "text": "timid", "nuance": "Rụt rè.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cravant-", "meaning": "bị đánh bại/nghiền nát (crushed/defeated)", "relatedWords": [] }
    }
  },
  {
    "id": "v265",
    "word": "CONTRITE",
    "ipa": "ˈkɒntraɪt",
    "elo": 1370,
    "level": "expert",
    "scenario": "Cậu em trai CONTRITE xin lỗi mẹ vì đã làm vỡ chiếc bình hoa, đôi mắt vẫn đỏ hoe.",
    "translationHint": "Ăn năn, hối lỗi",
    "collocations": ["look contrite", "a contrite apology"],
    "upgradeModule": {
      "simpleSentence": "He felt very sorry for his mistake.",
      "targetSlot": "very sorry",
      "academicOptions": [
        { "text": "contrite heart", "nuance": "Sự ăn năn hối lỗi chân thành vì đã làm sai.", "formalityScore": 9 },
        { "text": "penitents", "nuance": "Người hối lỗi (thường dùng trong tôn giáo).", "formalityScore": 10 },
        { "text": "remorseful", "nuance": "Hối hận.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "trit-", "meaning": "chà xát/nghiền nát (to rub/wear away - nghĩa là bị mặc cảm tội lỗi nghiền nát)", "relatedWords": [{ "word": "attrition", "meaning": "sự hao mòn" }, { "word": "detritus", "meaning": "mảnh vụn" }, { "word": "trite", "meaning": "tầm thường (bị dùng mòn rồi)" }] }
    }
  },
  {
    "id": "v266",
    "word": "CONVIVIAL",
    "ipa": "kənˈvɪviəl",
    "elo": 1360,
    "level": "expert",
    "scenario": "Buổi họp mặt lớp cũ diễn ra rất CONVIVIAL, ai cũng kể chuyện vui và hát karaoke đến khuya mới chịu về.",
    "translationHint": "Vui vẻ, thân thiện",
    "collocations": ["a convivial atmosphere", "convivial company"],
    "upgradeModule": {
      "simpleSentence": "The party was full of life and friendly people.",
      "targetSlot": "full of life and friendly",
      "academicOptions": [
        { "text": "convivial atmosphere", "nuance": "Bầu không khí lễ hội vui tươi, mọi người hòa đồng và hiếu khách.", "formalityScore": 9 },
        { "text": "gregarious", "nuance": "Thích giao du, hòa đồng.", "formalityScore": 9 },
        { "text": "jovial", "nuance": "Vui vẻ, hớn hở.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "viv-", "meaning": "sống (to live - nghĩa gốc là 'sống cùng nhau' một cách vui vẻ)", "relatedWords": [{ "word": "revive", "meaning": "hồi sinh" }, { "word": "vivid", "meaning": "sống động" }, { "word": "survive", "meaning": "sống sót" }] }
    }
  },
  {
    "id": "v267",
    "word": "COPIOUS",
    "ipa": "ˈkəʊpiəs",
    "elo": 1370,
    "level": "expert",
    "scenario": "Bạn Mai ghi chú COPIOUS trong buổi học, mỗi slide đều có vài dòng tóm tắt nên ôn thi rất nhanh.",
    "translationHint": "Dồi dào, phong phú",
    "collocations": ["copious notes", "copious amounts"],
    "upgradeModule": {
      "simpleSentence": "She took many pages of notes.",
      "targetSlot": "many pages of",
      "academicOptions": [
        { "text": "copious amounts of", "nuance": "Một lượng rất lớn và dồi dào (thường dùng cho dữ liệu, thông tin, đồ uống).", "formalityScore": 9 },
        { "text": "abundant", "nuance": "Dư thừa, dồi dào.", "formalityScore": 7 },
        { "text": "profuse", "nuance": "Dồi dào quá mức (profuse sweating).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "copia-", "meaning": "dồi dào/nguồn lực (plenty/resources)", "relatedWords": [{ "word": "cornucopia", "meaning": "chiếc sừng sung túc" }, { "word": "copy", "meaning": "bản sao (nghĩa gốc là làm cho dồi dào thêm)" }] }
    }
  },
  {
    "id": "v268",
    "word": "CUPIDITY",
    "ipa": "kjuːˈpɪdɪti",
    "elo": 1450,
    "level": "expert",
    "scenario": "Chính lòng CUPIDITY muốn làm giàu nhanh đã khiến nhiều người đầu tư mù quáng vào những thứ không rõ ràng.",
    "translationHint": "Lòng tham (đặc biệt là tiền bạc)",
    "collocations": ["blind cupidity", "human cupidity"],
    "upgradeModule": {
      "simpleSentence": "The man's greed was his downfall.",
      "targetSlot": "greed",
      "academicOptions": [
        { "text": "naked cupidity", "nuance": "Lòng tham lam trần trụi đối với của cải, không hề che giấu.", "formalityScore": 10 },
        { "text": "avarice", "nuance": "Lòng tham tiền bạc (rất trang trọng).", "formalityScore": 10 },
        { "text": "rapacity", "nuance": "Sự tham tàn, cướp đoạt.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cupid-", "meaning": "khao khát/mong muốn (desire - thần tình ái Cupid)", "relatedWords": [{ "word": "covet", "meaning": "thèm muốn" }] }
    }
  },
  {
    "id": "v269",
    "word": "DEARTH",
    "ipa": "dɜːθ",
    "elo": 1390,
    "level": "expert",
    "scenario": "Mùa tuyển sinh này có một DEARTH chỗ trọ gần trường, sinh viên phải đi xa hơn mà vẫn khó tìm được phòng.",
    "translationHint": "Sự khan hiếm, thiếu thốn",
    "collocations": ["a dearth of housing", "a dearth of talent"],
    "upgradeModule": {
      "simpleSentence": "There is a lack of water in the desert.",
      "targetSlot": "lack",
      "academicOptions": [
        { "text": "dearth of resources", "nuance": "Sự thiếu hụt nghiêm trọng dẫn đến khó khăn.", "formalityScore": 9 },
        { "text": "scarcity", "nuance": "Sự khan hiếm.", "formalityScore": 9 },
        { "text": "paucity", "nuance": "Sự ít ỏi, thiếu thốn.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dere-", "meaning": "đắt đỏ/quý giá (dear - nghĩa là khi thứ gì đó khan hiếm thì nó sẽ trở nên rất đắt đỏ)", "relatedWords": [] }
    }
  },
  {
    "id": "v270",
    "word": "DEFERENCE",
    "ipa": "ˈdefərəns",
    "elo": 1400,
    "level": "expert",
    "scenario": "Khi nói chuyện với các cô chú lớn tuổi, em luôn giữ thái độ DEFERENCE, lắng nghe và không ngắt lời ai.",
    "translationHint": "Sự tôn trọng, cung kính",
    "collocations": ["show deference", "due deference"],
    "upgradeModule": {
      "simpleSentence": "He showed respect to his boss's decision.",
      "targetSlot": "respect",
      "academicOptions": [
        { "text": "show deference to", "nuance": "Sự nhường nhịn và tôn kính đối với người có địa vị hoặc kiến thức cao hơn.", "formalityScore": 9 },
        { "text": "veneration", "nuance": "Sự sùng kính.", "formalityScore": 10 },
        { "text": "obeisance", "nuance": "Sự phủ phục, tôn kính tuyệt đối.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry - nghĩa là 'mang' ý kiến của mình hạ xuống trước người khác)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "offer", "meaning": "đề nghị" }, { "word": "refer", "meaning": "tham chiếu" }] }
    }
  },
  {
    "id": "v271",
    "word": "DELETERIOUS",
    "ipa": "ˌdelɪˈtɪəriəs",
    "elo": 1440,
    "level": "expert",
    "scenario": "Thức khuya làm việc liên tục mà không vận động có thể DELETERIOUS đến sức khỏe và cột sống về lâu dài.",
    "translationHint": "Gây hại, có tác động xấu",
    "collocations": ["deleterious effect", "deleterious to health"],
    "upgradeModule": {
      "simpleSentence": "Stress is bad for your health.",
      "targetSlot": "bad for",
      "academicOptions": [
        { "text": "deleterious effect", "nuance": "Tác động gây hại nghiêm trọng, thường dùng trong ngữ cảnh khoa học hoặc xã hội.", "formalityScore": 10 },
        { "text": "detrimental", "nuance": "Gây bất lợi, có hại.", "formalityScore": 8 },
        { "text": "pernicious", "nuance": "Độc hại một cách âm thầm và hiểm độc.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "deleter-", "meaning": "kẻ hủy diệt/người xóa bỏ (destroyer)", "relatedWords": [{ "word": "delete", "meaning": "xóa bỏ" }, { "word": "indelible", "meaning": "không thể tẩy xóa" }] }
    }
  },
  {
    "id": "v272",
    "word": "DENOUEMENT",
    "ipa": "deɪˈnuːmɒŋ",
    "elo": 1460,
    "level": "expert",
    "scenario": "Cuốn tiểu thuyết có nhiều tình tiết rối rắm, nhưng phần DENOUEMENT ở cuối truyện lại rất rõ ràng và thuyết phục.",
    "translationHint": "Kết cục, hạ màn",
    "collocations": ["the denouement of the story", "a surprising denouement"],
    "upgradeModule": {
      "simpleSentence": "The end of the movie was very surprising.",
      "targetSlot": "end",
      "academicOptions": [
        { "text": "dramatic denouement", "nuance": "Đoạn kết nơi mọi nút thắt của cốt truyện được tháo gỡ.", "formalityScore": 10 },
        { "text": "culmination", "nuance": "Điểm cao trào dẫn đến kết thúc.", "formalityScore": 9 },
        { "text": "aftermath", "nuance": "Hệ quả sau một sự kiện lớn (thường là tiêu cực).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "mở ra/ngược lại", "relatedWords": [] },
      "root": { "text": "nouer-", "meaning": "thắt nút (to knot - nghĩa gốc là 'mở nút thắt')", "relatedWords": [{ "word": "node", "meaning": "nút/điểm nút" }, { "word": "nodule", "meaning": "nốt nhỏ" }] }
    }
  },
  {
    "id": "v273",
    "word": "DESULTORY",
    "ipa": "ˈdesəltri",
    "elo": 1470,
    "level": "expert",
    "scenario": "Anh ấy học tiếng Anh một cách DESULTORY, hôm nay đọc vài trang, tuần sau lại bỏ hẳn nên chưa tiến bộ được bao nhiêu.",
    "translationHint": "Rời rạc, thiếu hệ thống",
    "collocations": ["desultory reading", "desultory attempts"],
    "upgradeModule": {
      "simpleSentence": "He worked in a random way without a plan.",
      "targetSlot": "random way without a plan",
      "academicOptions": [
        { "text": "desultory fashion", "nuance": "Làm việc kiểu nhảy cóc, hời hợt, thiếu tập trung và mục đích.", "formalityScore": 9 },
        { "text": "haphazard", "nuance": "May rủi, ngẫu nhiên không tính toán.", "formalityScore": 8 },
        { "text": "perfunctory", "nuance": "Làm cho có lệ, chiếu lệ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "desultor-", "meaning": "người nhảy ngựa (vận động viên xiếc nhảy từ ngựa này sang ngựa khác)", "relatedWords": [{ "word": "salient", "meaning": "nổi bật (nhảy vọt lên)" }, { "word": "result", "meaning": "kết quả (nhảy ra từ...)" }] }
    }
  },
  {
    "id": "v274",
    "word": "INVETERATE",
    "ipa": "ɪnˈvetərət",
    "elo": 1410,
    "level": "expert",
    "scenario": "Bà tôi là người INVETERATE thích đi chợ sớm, dù sức khỏe không còn tốt, ngày nào bà cũng dậy từ năm giờ sáng.",
    "translationHint": "Thâm căn cố đế, khó bỏ",
    "collocations": ["an inveterate optimist", "inveterate habits"],
    "upgradeModule": {
      "simpleSentence": "He is a long-time gambler.",
      "targetSlot": "long-time",
      "academicOptions": [
        { "text": "inveterate gambler", "nuance": "Một thói quen đã ăn sâu vào máu, cực kỳ khó thay đổi.", "formalityScore": 9 },
        { "text": "chronic", "nuance": "Mãn tính (thường dùng cho bệnh lý).", "formalityScore": 7 },
        { "text": "entrenched", "nuance": "Đã bám rễ sâu, vững chắc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong/hoàn toàn", "relatedWords": [] },
      "root": { "text": "veter-", "meaning": "già/cũ (old)", "relatedWords": [{ "word": "veteran", "meaning": "cựu chiến binh" }, { "word": "veterinary", "meaning": "thú y (nghĩa gốc là chăm sóc súc vật già làm việc)" }] }
    }
  },
  {
    "id": "v275",
    "word": "LACHRYMOSE",
    "ipa": "ˈlækrɪməʊs",
    "elo": 1450,
    "level": "expert",
    "scenario": "Bộ phim cũ ấy có giọng điệu LACHRYMOSE, cảnh nào cũng đẫm nước mắt nên xem xong tôi thấy khá mệt.",
    "translationHint": "Hay khóc, ủy mị, gây xúc động mạnh",
    "collocations": ["lachrymose music", "a lachrymose story"],
    "upgradeModule": {
      "simpleSentence": "The movie was very sad and made everyone cry.",
      "targetSlot": "sad and made everyone cry",
      "academicOptions": [
        { "text": "lachrymose drama", "nuance": "Mang tính bi lụy, gợi nước mắt một cách thái quá.", "formalityScore": 10 },
        { "text": "tearful", "nuance": "Đẫm lệ.", "formalityScore": 6 },
        { "text": "maudlin", "nuance": "Ủy mị sướt mướt (thường do say xỉn hoặc quá đà).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lachrym-", "meaning": "nước mắt (tear)", "relatedWords": [{ "word": "lachrymal", "meaning": "thuộc về tuyến lệ" }] },
      "suffix": { "text": "-ose", "meaning": "đầy rẫy", "relatedWords": [{ "word": "verbose", "meaning": "dài dòng" }] }
    }
  },
  {
    "id": "v276",
    "word": "LAMBASTE",
    "ipa": "læmˈbeɪst",
    "elo": 1420,
    "level": "expert",
    "scenario": "Nhiều người dùng LAMBASTE nhà phát hành trên mạng xã hội vì bản cập nhật mới làm mất hết dữ liệu đã lưu.",
    "translationHint": "Chỉ trích gay gắt",
    "collocations": ["lambaste the decision", "lambaste the company"],
    "upgradeModule": {
      "simpleSentence": "The critics attacked the play severely.",
      "targetSlot": "attacked",
      "academicOptions": [
        { "text": "severely lambaste", "nuance": "Đánh đập bằng lời lẽ, phê bình không thương tiếc.", "formalityScore": 9 },
        { "text": "castigate", "nuance": "Trừng phạt bằng lời chỉ trích nặng nề.", "formalityScore": 10 },
        { "text": "berate", "nuance": "Mắng mỏ nhiếc móc.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lam-", "meaning": "đánh/vả (to beat)", "relatedWords": [] },
      "root2": { "text": "baste-", "meaning": "đánh bằng gậy (to thrash)", "relatedWords": [] }
    }
  },
  {
    "id": "v277",
    "word": "LANGUID",
    "ipa": "ˈlæŋɡwɪd",
    "elo": 1380,
    "level": "expert",
    "scenario": "Buổi chiều hè oi bức, ai nấy trong văn phòng đều LANGUID, mắt díu lại và chỉ muốn nghỉ ngơi một chút.",
    "translationHint": "Uể oải, lờ đờ",
    "collocations": ["a languid afternoon", "languid movements"],
    "upgradeModule": {
      "simpleSentence": "We had a slow and relaxed afternoon by the pool.",
      "targetSlot": "slow and relaxed",
      "academicOptions": [
        { "text": "languid pace", "nuance": "Chậm chạp, thiếu sức sống hoặc thư thái một cách lười biếng.", "formalityScore": 9 },
        { "text": "lethargic", "nuance": "Uể oải, hôn mê nhẹ.", "formalityScore": 8 },
        { "text": "listless", "nuance": "Lờ đờ, không có chút hứng thú nào.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lang-", "meaning": "lỏng lẻo/yếu (slack/loose)", "relatedWords": [{ "word": "languish", "meaning": "ốm yếu/hao mòn" }, { "word": "languor", "meaning": "sự tiều tụy" }] }
    }
  },
  {
    "id": "v278",
    "word": "LOQUACIOUS",
    "ipa": "ləˈkweɪʃəs",
    "elo": 1390,
    "level": "expert",
    "scenario": "Bác bán hàng rất LOQUACIOUS, hỏi một câu thì bác kể tận nửa tiếng về chuyện gia đình và giá rau ngoài chợ.",
    "translationHint": "Nói nhiều, huyên thuyên",
    "collocations": ["a loquacious host", "loquacious about his travels"],
    "upgradeModule": {
      "simpleSentence": "He is a very talkative person.",
      "targetSlot": "talkative",
      "academicOptions": [
        { "text": "loquacious guest", "nuance": "Người nói rất nhiều, thao thao bất tuyệt (đôi khi gây phiền).", "formalityScore": 9 },
        { "text": "garrulous", "nuance": "Ba hoa, nói những chuyện vụn vặt.", "formalityScore": 10 },
        { "text": "verbose", "nuance": "Dài dòng văn tự (thiên về văn viết).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "loqu-", "meaning": "nói (to speak)", "relatedWords": [{ "word": "eloquent", "meaning": "hùng biện" }, { "word": "colloquial", "meaning": "thông tục" }, { "word": "soliloquy", "meaning": "độc thoại" }] },
      "suffix": { "text": "-acious", "meaning": "đầy rẫy/có xu hướng", "relatedWords": [] }
    }
  },
  {
    "id": "v279",
    "word": "MACHIAVELLIAN",
    "ipa": "ˌmækiəˈveliən",
    "elo": 1490,
    "level": "expert",
    "scenario": "Trong cuốn tiểu thuyết công sở, nhân vật chính là một kẻ MACHIAVELLIAN, luôn tính toán từng bước để đạt quyền lực.",
    "translationHint": "Xảo quyệt, mưu mô chính trị",
    "collocations": ["machiavellian tactics", "a machiavellian plan"],
    "upgradeModule": {
      "simpleSentence": "He used clever and dishonest ways to get power.",
      "targetSlot": "clever and dishonest ways",
      "academicOptions": [
        { "text": "machiavellian scheme", "nuance": "Mưu đồ xảo quyệt, đặt mục đích lên trên đạo đức.", "formalityScore": 10 },
        { "text": "cunning", "nuance": "Láu cá, khôn vặt.", "formalityScore": 7 },
        { "text": "scheming", "nuance": "Luôn toan tính, lập mưu.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "Machiavelli-", "meaning": "Niccolò Machiavelli (tác giả cuốn 'Quân Vương', nổi tiếng với tư tưởng chính trị thực dụng/tàn nhẫn)", "relatedWords": [] }
    }
  },
  {
    "id": "v280",
    "word": "MAGNILOQUENT",
    "ipa": "mæɡˈnɪləkwənt",
    "elo": 1480,
    "level": "expert",
    "scenario": "Anh bạn vừa khởi nghiệp nói chuyện rất MAGNILOQUENT về kế hoạch thay đổi cả ngành, nghe hoành tráng nhưng chưa có sản phẩm nào.",
    "translationHint": "Nói khoác lác, khoa trương",
    "collocations": ["magniloquent speech", "a magniloquent promise"],
    "upgradeModule": {
      "simpleSentence": "The leader used very grand and impressive words.",
      "targetSlot": "grand and impressive words",
      "academicOptions": [
        { "text": "magniloquent style", "nuance": "Văn phong hoa mỹ quá mức nhằm gây ấn tượng một cách hợm hĩnh.", "formalityScore": 10 },
        { "text": "grandiloquent", "nuance": "Tương tự magniloquent.", "formalityScore": 10 },
        { "text": "pompous", "nuance": "Vênh váo, tự cao.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "magn-", "meaning": "to lớn (great)", "relatedWords": [{ "word": "magnify", "meaning": "phóng to" }] },
      "root2": { "text": "loqu-", "meaning": "nói (to speak)", "relatedWords": [] }
    }
  },
  {
    "id": "v281",
    "word": "MALADROIT",
    "ipa": "ˌmæləˈdrɔɪt",
    "elo": 1420,
    "level": "expert",
    "scenario": "Anh ấy khá MALADROIT trong giao tiếp, nên khi cần xin lỗi khách hàng lại nói làm mọi chuyện rối thêm.",
    "translationHint": "Vụng về, thiếu khéo léo",
    "collocations": ["maladroit attempt", "maladroit handling"],
    "upgradeModule": {
      "simpleSentence": "His handling of the situation was very clumsy.",
      "targetSlot": "clumsy",
      "academicOptions": [
        { "text": "maladroit attempt", "nuance": "Nỗ lực vụng về, thiếu sự tinh tế trong xử lý tình huống.", "formalityScore": 9 },
        { "text": "inept", "nuance": "Thiếu khả năng, dở tệ.", "formalityScore": 10 },
        { "text": "bungling", "nuance": "Làm hỏng việc do vụng về.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "mal-", "meaning": "xấu/tồi tệ", "relatedWords": [{ "word": "malfunction", "meaning": "lỗi" }] },
      "root": { "text": "adroit-", "meaning": "khéo léo (nghĩa gốc là 'tay phải' - người thuận tay phải thời xưa được coi là khéo hơn)", "relatedWords": [{ "word": "adroit", "meaning": "khéo léo" }] }
    }
  },
  {
    "id": "v282",
    "word": "MALAISE",
    "ipa": "məˈleɪz",
    "elo": 1400,
    "level": "expert",
    "scenario": "Sau nhiều tháng làm việc liên tục, cô ấy cảm thấy một MALAISE khó gọi tên, không hẳn buồn nhưng cũng chẳng vui.",
    "translationHint": "Sự khó chịu, bất an mơ hồ",
    "collocations": ["a sense of malaise", "general malaise"],
    "upgradeModule": {
      "simpleSentence": "The country is in a general feeling of unhappiness.",
      "targetSlot": "feeling of unhappiness",
      "academicOptions": [
        { "text": "economic malaise", "nuance": "Tình trạng trì trệ, khó chịu và bất ổn chung của nền kinh tế.", "formalityScore": 10 },
        { "text": "disquiet", "nuance": "Sự băn khoăn, không yên tâm.", "formalityScore": 9 },
        { "text": "ennui", "nuance": "Sự chán chường do thiếu mục đích sống.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "mal-", "meaning": "xấu/tệ", "relatedWords": [] },
      "root": { "text": "aise-", "meaning": "thoải mái (ease)", "relatedWords": [{ "word": "ease", "meaning": "sự dễ dàng" }, { "word": "disease", "meaning": "bệnh tật (không thoải mái)" }] }
    }
  },
  {
    "id": "v283",
    "word": "MERETRICIOUS",
    "ipa": "ˌmerɪˈtrɪʃəs",
    "elo": 1470,
    "level": "expert",
    "scenario": "Trang bìa của cuốn sách trông rất MERETRICIOUS, đầy màu mè và kim tuyến, nhưng nội dung bên trong thì khá rỗng.",
    "translationHint": "Hào nhoáng nhưng vô giá trị",
    "collocations": ["meretricious charm", "meretricious decoration"],
    "upgradeModule": {
      "simpleSentence": "The decorations were cheap and flashy.",
      "targetSlot": "cheap and flashy",
      "academicOptions": [
        { "text": "meretricious ornament", "nuance": "Vẻ đẹp giả tạo, hào nhoáng bề ngoài để lừa dối nhưng rỗng tuếch bên trong.", "formalityScore": 10 },
        { "text": "gaudy", "nuance": "Lòe loẹt, rẻ tiền.", "formalityScore": 7 },
        { "text": "specious", "nuance": "Có vẻ đúng/đẹp nhưng thực chất là sai/xấu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "meretric-", "meaning": "kỹ nữ (prostitute - nghĩa gốc là món đồ trang sức của kỹ nữ để thu hút khách)", "relatedWords": [{ "word": "merit", "meaning": "xứng đáng/công trạng (cùng gốc 'kiếm tiền')" }] }
    }
  },
  {
    "id": "v284",
    "word": "METTLESOME",
    "ipa": "ˈmetlsəm",
    "elo": 1440,
    "level": "expert",
    "scenario": "Cậu ấy là người METTLESOME, dù thi trượt hai lần vẫn đăng ký ôn lại và không hề nản chí.",
    "translationHint": "Dũng cảm, đầy nghị lực",
    "collocations": ["a mettlesome young man", "mettlesome spirit"],
    "upgradeModule": {
      "simpleSentence": "The young soldier was very brave.",
      "targetSlot": "brave",
      "academicOptions": [
        { "text": "mettlesome spirit", "nuance": "Tinh thần hăng hái, đầy dũng khí và không khuất phục.", "formalityScore": 9 },
        { "text": "plucky", "nuance": "Gan góc, can trường (thường dùng cho người nhỏ bé).", "formalityScore": 8 },
        { "text": "intrepid", "nuance": "Gan dạ, không biết sợ là gì.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mettle-", "meaning": "bản lĩnh/khí chất (biến thể từ 'metal' - kim loại quý trong con người)", "relatedWords": [{ "word": "metal", "meaning": "kim loại" }] }
    }
  },
  {
    "id": "v285",
    "word": "MISANTHROPIC",
    "ipa": "ˌmɪzənˈθrɒpɪk",
    "elo": 1460,
    "level": "expert",
    "scenario": "Nhân vật trong truyện là người MISANTHROPIC, suốt ngày khép cửa và tránh gặp gỡ bạn bè dù ai cũng muốn giúp.",
    "translationHint": "Ghét người, lánh đời",
    "collocations": ["misanthropic attitude", "a misanthropic writer"],
    "upgradeModule": {
      "simpleSentence": "He hates people and avoids society.",
      "targetSlot": "hates people",
      "academicOptions": [
        { "text": "misanthropic hermit", "nuance": "Thái độ chán ghét loài người và xa lánh xã hội.", "formalityScore": 10 },
        { "text": "cynical", "nuance": "Hoài nghi nhân thế.", "formalityScore": 8 },
        { "text": "asocial", "nuance": "Không thích giao du.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "mis-", "meaning": "ghét (hate)", "relatedWords": [{ "word": "misogyny", "meaning": "ghét phụ nữ" }, { "word": "misstep", "meaning": "bước sai (nghĩa khác)" }] },
      "root": { "text": "anthrop-", "meaning": "con người (human)", "relatedWords": [{ "word": "anthropology", "meaning": "nhân chủng học" }, { "word": "philanthropy", "meaning": "lòng yêu người/từ thiện" }] }
    }
  },
  {
    "id": "v286",
    "word": "MNEMONIC",
    "ipa": "nɪˈmɒnɪk",
    "elo": 1380,
    "level": "expert",
    "scenario": "Cô giáo dạy chúng tôi một MNEMONIC để nhớ thứ tự các hành tinh, mỗi chữ cái đầu ghép lại thành một câu dễ nhớ.",
    "translationHint": "Thuật ghi nhớ",
    "collocations": ["a useful mnemonic", "mnemonic device"],
    "upgradeModule": {
      "simpleSentence": "This is a good way to help you remember names.",
      "targetSlot": "way to help you remember",
      "academicOptions": [
        { "text": "mnemonic device", "nuance": "Công cụ hỗ trợ trí nhớ (như vè, thơ, hoặc từ viết tắt).", "formalityScore": 9 },
        { "text": "memory aid", "nuance": "Hỗ trợ trí nhớ (thông dụng).", "formalityScore": 7 },
        { "text": "aide-mémoire", "nuance": "Văn bản ghi nhớ/nhắc nhở (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mnemon-", "meaning": "trí nhớ (memory - vị thần Mnemosyne trong thần thoại Hy Lạp)", "relatedWords": [{ "word": "amnesia", "meaning": "chứng mất trí nhớ" }, { "word": "amnesty", "meaning": "ân xá (lãng quên tội lỗi)" }] }
    }
  },
  {
    "id": "v287",
    "word": "MORDANT",
    "ipa": "ˈmɔːdnt",
    "elo": 1430,
    "level": "expert",
    "scenario": "Bài báo viết theo giọng MORDANT, đọc khá vui nhưng nhiều câu châm biếm rất sắc, khiến người bị nhắc đến thấy khó chịu.",
    "translationHint": "Châm chọc, cay nghiệt",
    "collocations": ["mordant wit", "a mordant remark"],
    "upgradeModule": {
      "simpleSentence": "He has a very sharp and critical sense of humor.",
      "targetSlot": "sharp and critical",
      "academicOptions": [
        { "text": "mordant wit", "nuance": "Sự châm biếm sắc lẹm, có tính 'cắn xé' và gây đau đớn.", "formalityScore": 10 },
        { "text": "caustic", "nuance": "Châm chọc ăn mòn.", "formalityScore": 9 },
        { "text": "sardonic", "nuance": "Mỉa mai, nhạo báng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mord-", "meaning": "cắn (to bite)", "relatedWords": [{ "word": "remorse", "meaning": "hối hận (lương tâm cắn rứt)" }, { "word": "morsel", "meaning": "miếng nhỏ (vừa một miếng cắn)" }] }
    }
  },
  {
    "id": "v288",
    "word": "MUNIFICENT",
    "ipa": "mjuːˈnɪfɪsnt",
    "elo": 1410,
    "level": "expert",
    "scenario": "Quỹ học bổng của trường rất MUNIFICENT, mỗi năm hỗ trợ học phí và sinh hoạt cho hàng trăm sinh viên có hoàn cảnh khó khăn.",
    "translationHint": "Hào phóng, cực kỳ rộng rãi",
    "collocations": ["a munificent donation", "munificent gift"],
    "upgradeModule": {
      "simpleSentence": "The rich man gave a very big gift to the hospital.",
      "targetSlot": "very big gift",
      "academicOptions": [
        { "text": "munificent donation", "nuance": "Sự tặng thưởng cực kỳ hào phóng, vượt xa mong đợi.", "formalityScore": 10 },
        { "text": "magnanimous", "nuance": "Hào hiệp, cao thượng.", "formalityScore": 9 },
        { "text": "bountiful", "nuance": "Dồi dào, hậu hĩnh.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "munus-", "meaning": "quà tặng/nhiệm vụ (gift/service)", "relatedWords": [{ "word": "remuneration", "meaning": "tiền thù lao" }, { "word": "immunity", "meaning": "miễn dịch (miễn trừ nhiệm vụ)" }, { "word": "community", "meaning": "cộng đồng (cùng thực hiện nhiệm vụ)" }] },
      "root2": { "text": "fac/fic-", "meaning": "làm (to make)", "relatedWords": [] }
    }
  },
  {
    "id": "v289",
    "word": "NEBULOUS",
    "ipa": "ˈnebjʊləs",
    "elo": 1390,
    "level": "expert",
    "scenario": "Kế hoạch của nhóm vẫn còn NEBULOUS, chưa ai nắm rõ mục tiêu cuối cùng cũng như thời gian hoàn thành.",
    "translationHint": "Mơ hồ, mù mờ",
    "collocations": ["a nebulous idea", "nebulous plans"],
    "upgradeModule": {
      "simpleSentence": "His ideas for the project are still very unclear.",
      "targetSlot": "very unclear",
      "academicOptions": [
        { "text": "nebulous concept", "nuance": "Mơ hồ như một đám mây, thiếu hình dáng và chi tiết rõ ràng.", "formalityScore": 9 },
        { "text": "vague", "nuance": "Mơ hồ (thông dụng).", "formalityScore": 7 },
        { "text": "amorphous", "nuance": "Không có hình dạng nhất định.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nebul-", "meaning": "đám mây/sương mù (cloud/mist)", "relatedWords": [{ "word": "nebula", "meaning": "tinh vân" }] }
    }
  },
  {
    "id": "v290",
    "word": "NOISOME",
    "ipa": "ˈnɔɪsəm",
    "elo": 1420,
    "level": "expert",
    "scenario": "Tủ lạnh bỏ quên thức ăn cả tuần khiến cả căn bếp có mùi NOISOME, cả nhà phải mở cửa sổ và dọn ngay.",
    "translationHint": "Hôi thối, khó chịu kinh khủng",
    "collocations": ["a noisome smell", "noisome odor"],
    "upgradeModule": {
      "simpleSentence": "There is a very bad smell coming from the kitchen.",
      "targetSlot": "very bad smell",
      "academicOptions": [
        { "text": "noisome odor", "nuance": "Mùi hôi thối nồng nặc gây buồn nôn hoặc độc hại.", "formalityScore": 10 },
        { "text": "malodorous", "nuance": "Có mùi hôi (rất trang trọng).", "formalityScore": 10 },
        { "text": "fetid", "nuance": "Hôi thối.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "annoy-", "meaning": "làm phiền/gây hại (biến thể từ 'annoy' - nghĩa gốc là gây hại cho sức khỏe)", "relatedWords": [{ "word": "annoy", "meaning": "làm phiền" }] }
    }
  },
  {
    "id": "v291",
    "word": "OBDURATE",
    "ipa": "ˈɒbdjʊrət",
    "elo": 1440,
    "level": "expert",
    "scenario": "Ông ấy OBDURATE không chịu nghe góp ý, dù mọi người đã đưa ra nhiều bằng chứng rõ ràng về vấn đề này.",
    "translationHint": "Cứng đầu, ngoan cố",
    "collocations": ["obdurate refusal", "remain obdurate"],
    "upgradeModule": {
      "simpleSentence": "The leader was very stubborn and refused to change.",
      "targetSlot": "very stubborn",
      "academicOptions": [
        { "text": "obdurate resistance", "nuance": "Sự kháng cự cứng đầu, không hề lay chuyển trước lý lẽ hay tình cảm.", "formalityScore": 10 },
        { "text": "intransigent", "nuance": "Cứng nhắc, không thỏa hiệp.", "formalityScore": 9 },
        { "text": "obstinate", "nuance": "Lỳ lợm.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "chống lại/hoàn toàn", "relatedWords": [] },
      "root": { "text": "dur-", "meaning": "cứng/lâu dài (hard/lasting)", "relatedWords": [{ "word": "durable", "meaning": "bền bỉ" }, { "word": "endure", "meaning": "chịu đựng" }, { "word": "duress", "meaning": "sự cưỡng ép (cứng rắn)" }] }
    }
  },
  {
    "id": "v292",
    "word": "OBSTREPEROUS",
    "ipa": "əbˈstrepərəs",
    "elo": 1470,
    "level": "expert",
    "scenario": "Mấy đứa trẻ OBSTREPEROUS chạy nhảy la hét khắp hành lang, cô giáo phải nhắc nhiều lần mới chịu im lặng.",
    "translationHint": "Ồn ào bướng bỉnh, khó kiểm soát",
    "collocations": ["an obstreperous child", "obstreperous crowd"],
    "upgradeModule": {
      "simpleSentence": "The noisy and difficult crowd was hard to manage.",
      "targetSlot": "noisy and difficult",
      "academicOptions": [
        { "text": "obstreperous behavior", "nuance": "Hành vi ồn ào, ngang ngược và chống đối lại sự kiểm soát.", "formalityScore": 10 },
        { "text": "unruly", "nuance": "Ngỗ ngược, vô kỷ luật.", "formalityScore": 8 },
        { "text": "boisterous", "nuance": "Náo nhiệt, huyên náo (đôi khi mang nghĩa tích cực).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "chống lại", "relatedWords": [] },
      "root": { "text": "streper-", "meaning": "gây tiếng động lớn (to make a noise)", "relatedWords": [] }
    }
  },
  {
    "id": "v293",
    "word": "OBTUSE",
    "ipa": "əbˈtjuːs",
    "elo": 1380,
    "level": "expert",
    "scenario": "Anh ấy hơi OBTUSE khi gặp những câu nói ẩn ý, nên lúc nào cũng phải giải thích thêm mới hiểu được.",
    "translationHint": "Chậm hiểu, đần độn",
    "collocations": ["obtuse comment", "obtuse answer"],
    "upgradeModule": {
      "simpleSentence": "Are you being intentionally stupid?",
      "targetSlot": "stupid",
      "academicOptions": [
        { "text": "deliberately obtuse", "nuance": "Cố tình giả vờ chậm hiểu để né tránh vấn đề hoặc làm khó người khác.", "formalityScore": 9 },
        { "text": "dim-witted", "nuance": "Đần độn (thông dụng).", "formalityScore": 5 },
        { "text": "imperceptive", "nuance": "Thiếu nhạy bén, không nhận thức được.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "đối diện/ngược lại", "relatedWords": [] },
      "root": { "text": "tund/tus-", "meaning": "đánh/mài (to beat/dull - nghĩa là bị đánh cho cùn đi, không còn sắc bén)", "relatedWords": [{ "word": "contusion", "meaning": "vết bầm tím" }] }
    }
  },
  {
    "id": "v294",
    "word": "OFFICIOUS",
    "ipa": "əˈfɪʃəs",
    "elo": 1410,
    "level": "expert",
    "scenario": "Bác bảo vệ tỏ ra OFFICIOUS, cứ hỏi han từng người ra vào và bắt ghi sổ dù quy định không yêu cầu như vậy.",
    "translationHint": "Hay lanh chanh, thích can thiệp chuyện người khác",
    "collocations": ["officious manner", "officious staff"],
    "upgradeModule": {
      "simpleSentence": "He is always trying to tell people what to do when they don't want help.",
      "targetSlot": "trying to tell people what to do",
      "academicOptions": [
        { "text": "officious bystander", "nuance": "Người ngoài cuộc lanh chanh, thích can thiệp vào việc không phải của mình.", "formalityScore": 9 },
        { "text": "meddlesome", "nuance": "Hay can thiệp, xía vào chuyện người khác.", "formalityScore": 8 },
        { "text": "intrusive", "nuance": "Xâm phạm quyền riêng tư.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "offici-", "meaning": "nhiệm vụ/chức vụ (duty/office - nghĩa gốc là lạm dụng chức vụ để làm phiền)", "relatedWords": [{ "word": "office", "meaning": "văn phòng" }, { "word": "official", "meaning": "chính thức" }] }
    }
  },
  {
    "id": "v295",
    "word": "OLEAGINOUS",
    "ipa": "ˌəʊliˈædʒɪnəs",
    "elo": 1490,
    "level": "expert",
    "scenario": "Nhân viên mới có giọng điệu OLEAGINOUS khi nói chuyện với sếp, khen không ngớt nhưng ai cũng thấy hơi giả tạo.",
    "translationHint": "Nịnh bợ, bóng bẩy (nghĩa bóng)",
    "collocations": ["oleaginous flattery", "oleaginous smile"],
    "upgradeModule": {
      "simpleSentence": "He has a very oily and fake personality.",
      "targetSlot": "oily and fake",
      "academicOptions": [
        { "text": "oleaginous smile", "nuance": "Vẻ bóng bẩy, trơn tuột một cách giả tạo nhằm mục đích xu nịnh.", "formalityScore": 10 },
        { "text": "unctuous", "nuance": "Sặc mùi giả dối, nịnh hót trơn tru.", "formalityScore": 10 },
        { "text": "fawning", "nuance": "Khúm núm nịnh bợ.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "oleum-", "meaning": "dầu (oil)", "relatedWords": [{ "word": "oil", "meaning": "dầu" }, { "word": "petroleum", "meaning": "dầu mỏ (dầu đá)" }] }
    }
  },
  {
    "id": "v296",
    "word": "ONEROUS",
    "ipa": "ˈɒnərəs",
    "elo": 1370,
    "level": "expert",
    "scenario": "Việc chăm sóc hai đứa nhỏ và đi làm cùng lúc thật ONEROUS, nên cô ấy cần có người giúp đỡ vào cuối tuần.",
    "translationHint": "Nặng nề, khó nhọc",
    "collocations": ["onerous task", "onerous responsibilities"],
    "upgradeModule": {
      "simpleSentence": "The task was very difficult and tiring.",
      "targetSlot": "difficult and tiring",
      "academicOptions": [
        { "text": "onerous responsibility", "nuance": "Trách nhiệm nặng nề, gây áp lực và mệt mỏi cho người gánh vác.", "formalityScore": 9 },
        { "text": "burdensome", "nuance": "Nặng nề (như gánh nặng).", "formalityScore": 8 },
        { "text": "taxing", "nuance": "Đòi hỏi nhiều sức lực, gây kiệt quệ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "onus-", "meaning": "gánh nặng (burden)", "relatedWords": [{ "word": "onus", "meaning": "trách nhiệm/gánh nặng chứng minh" }] }
    }
  },
  {
    "id": "v297",
    "word": "OPPROBRIUM",
    "ipa": "əˈprəʊbriəm",
    "elo": 1460,
    "level": "expert",
    "scenario": "Quyết định sai lầm của công ty khiến họ phải hứng chịu OPPROBRIUM mạnh mẽ từ khách hàng trên nhiều diễn đàn.",
    "translationHint": "Sự chỉ trích dữ dội, vết nhục",
    "collocations": ["public opprobrium", "face opprobrium"],
    "upgradeModule": {
      "simpleSentence": "He suffered a lot of public shame after the scandal.",
      "targetSlot": "public shame",
      "academicOptions": [
        { "text": "public opprobrium", "nuance": "Sự sỉ nhục hoặc chỉ trích gay gắt từ dư luận xã hội.", "formalityScore": 10 },
        { "text": "ignominy", "nuance": "Sự ô nhục, nhục nhã.", "formalityScore": 10 },
        { "text": "infamy", "nuance": "Sự tai tiếng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "chống lại", "relatedWords": [] },
      "root": { "text": "probrum-", "meaning": "vết nhục/sự sỉ nhục (reproach)", "relatedWords": [] }
    }
  },
  {
    "id": "v298",
    "word": "PARSIMONIOUS",
    "ipa": "ˌpɑːsɪˈməʊniəs",
    "elo": 1430,
    "level": "expert",
    "scenario": "Ông chủ tiệm khá PARSIMONIOUS trong chuyện chi tiêu, nên ít khi nâng cấp máy móc dù doanh thu vẫn tốt.",
    "translationHint": "Bủn xỉn, cực kỳ keo kiệt",
    "collocations": ["parsimonious with money", "parsimonious budget"],
    "upgradeModule": {
      "simpleSentence": "He is very stingy and doesn't want to spend money.",
      "targetSlot": "stingy",
      "academicOptions": [
        { "text": "parsimonious nature", "nuance": "Bản tính tiết kiệm đến mức bủn xỉn, cực kỳ chi ly.", "formalityScore": 9 },
        { "text": "miserly", "nuance": "Keo kiệt (như một gã bủn xỉn).", "formalityScore": 8 },
        { "text": "penurious", "nuance": "Túng thiếu hoặc bủn xỉn quá mức.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "parsi-", "meaning": "tiết kiệm/dành dụm (to spare)", "relatedWords": [{ "word": "parsimony", "meaning": "sự bủn xỉn" }] }
    }
  },
  {
    "id": "v299",
    "word": "PEJORATIVE",
    "ipa": "pɪˈdʒɒrətɪv",
    "elo": 1420,
    "level": "expert",
    "scenario": "Khi học từ vựng, bạn nên chú ý những từ mang nghĩa PEJORATIVE, tức là có sắc thái chê bai hoặc coi thường.",
    "translationHint": "Mang nghĩa xấu, có tính miệt thị",
    "collocations": ["pejorative term", "pejorative meaning"],
    "upgradeModule": {
      "simpleSentence": "The word was used in a negative and insulting way.",
      "targetSlot": "negative and insulting",
      "academicOptions": [
        { "text": "pejorative term", "nuance": "Một từ ngữ được dùng với mục đích hạ thấp hoặc khinh bỉ.", "formalityScore": 10 },
        { "text": "derogatory", "nuance": "Xúc phạm, làm giảm giá trị.", "formalityScore": 9 },
        { "text": "disparaging", "nuance": "Miệt thị, coi rẻ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pejor-", "meaning": "tệ hơn (worse)", "relatedWords": [] }
    }
  },
  {
    "id": "v300",
    "word": "PENURIOUS",
    "ipa": "pɪˈnjʊəriəs",
    "elo": 1450,
    "level": "expert",
    "scenario": "Sau khi đóng học phí, cậu sinh viên sống trong hoàn cảnh PENURIOUS, phải nấu mì gói cả tuần để tiết kiệm.",
    "translationHint": "Nghèo túng, thiếu thốn tột cùng",
    "collocations": ["penurious lifestyle", "penurious student"],
    "upgradeModule": {
      "simpleSentence": "He lives in a very poor state.",
      "targetSlot": "poor",
      "academicOptions": [
        { "text": "penurious existence", "nuance": "Cuộc sống nghèo khổ cùng cực, thiếu thốn mọi bề.", "formalityScore": 10 },
        { "text": "destitute", "nuance": "Cơ cực, không một đồng dính túi.", "formalityScore": 9 },
        { "text": "impoverished", "nuance": "Bần cùng hóa.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "penur-", "meaning": "sự thiếu hụt/nghèo khổ (want/scarcity)", "relatedWords": [{ "word": "penury", "meaning": "sự nghèo túng" }] }
    }
  },
  {
    "id": "v301",
    "word": "PERSPECTIVE",
    "ipa": "pəˈspektɪv",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Đọc thêm sách về lịch sử giúp tôi có một PERSPECTIVE rộng hơn khi nhìn nhận các vấn đề trong cuộc sống.",
    "translationHint": "Góc nhìn, quan điểm",
    "collocations": ["a new perspective", "gain perspective"],
    "upgradeModule": {
      "simpleSentence": "He has a different way of looking at things.",
      "targetSlot": "way of looking at things",
      "academicOptions": [
        { "text": "broader perspective", "nuance": "Một cái nhìn rộng hơn, bao quát hơn về vấn đề.", "formalityScore": 8 },
        { "text": "outlook", "nuance": "Cách nhìn nhận cuộc sống/tương lai (thường mang tính thái độ).", "formalityScore": 7 },
        { "text": "viewpoint", "nuance": "Quan điểm cá nhân về một điểm cụ thể.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "xuyên qua (through)", "relatedWords": [] },
      "root": { "text": "spect-", "meaning": "nhìn (to look)", "relatedWords": [{ "word": "spectator", "meaning": "khán giả (người nhìn)" }, { "word": "inspect", "meaning": "thanh tra (nhìn vào bên trong)" }, { "word": "spectacle", "meaning": "kính mắt/quang cảnh" }] }
    }
  },
  {
    "id": "v302",
    "word": "AMBITIOUS",
    "ipa": "æmˈbɪʃəs",
    "elo": 850,
    "level": "beginner",
    "scenario": "Kế hoạch học tiếng Anh trong sáu tháng của cô ấy khá AMBITIOUS, nhưng cô vẫn quyết tâm học mỗi ngày một giờ.",
    "translationHint": "Tham vọng",
    "collocations": ["ambitious goal", "ambitious plan"],
    "upgradeModule": {
      "simpleSentence": "This is a very big plan that needs a lot of work.",
      "targetSlot": "very big plan",
      "academicOptions": [
        { "text": "ambitious undertaking", "nuance": "Một công việc mang tính thử thách cao và đầy tham vọng.", "formalityScore": 9 },
        { "text": "aspiring", "nuance": "Có khát vọng (thường dùng cho người).", "formalityScore": 8 },
        { "text": "audacious", "nuance": "Táo bạo, liều lĩnh.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ambit-", "meaning": "đi vòng quanh (to go around - nghĩa gốc là đi vận động tranh cử)", "relatedWords": [{ "word": "ambience", "meaning": "không gian xung quanh" }] },
      "suffix": { "text": "-ious", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v303",
    "word": "COLLABORATE",
    "ipa": "kəˈlæbəreɪt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Để nộp báo cáo đúng hạn, nhóm của chúng tôi phải COLLABORATE chặt chẽ, chia việc rõ ràng và cùng kiểm tra từng phần.",
    "translationHint": "Hợp tác, cộng tác",
    "collocations": ["collaborate with colleagues", "collaborate on a project"],
    "upgradeModule": {
      "simpleSentence": "The two teams worked together on the project.",
      "targetSlot": "worked together",
      "academicOptions": [
        { "text": "collaborate effectively", "nuance": "Hợp tác một cách hiệu quả để đạt mục tiêu chung.", "formalityScore": 8 },
        { "text": "cooperate", "nuance": "Phối hợp (nhấn mạnh vào việc tuân thủ hoặc hỗ trợ).", "formalityScore": 7 },
        { "text": "synergize", "nuance": "Tạo ra sức mạnh tổng hợp (vượt lên trên sự hợp tác thông thường).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "col-", "meaning": "cùng nhau (together)", "relatedWords": [{ "word": "collect", "meaning": "thu thập" }] },
      "root": { "text": "labor-", "meaning": "lao động (work)", "relatedWords": [{ "word": "laboratory", "meaning": "phòng thí nghiệm" }, { "word": "laborious", "meaning": "cần cù" }] }
    }
  },
  {
    "id": "v304",
    "word": "ADAPTABLE",
    "ipa": "əˈdæptəbl",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Sinh viên quốc tế thường phải ADAPTABLE với môi trường mới, từ bữa ăn hằng ngày đến cách học và cách giao tiếp.",
    "translationHint": "Dễ thích nghi",
    "collocations": ["adaptable person", "highly adaptable"],
    "upgradeModule": {
      "simpleSentence": "He is very good at changing to fit new situations.",
      "targetSlot": "good at changing to fit new situations",
      "academicOptions": [
        { "text": "highly adaptable", "nuance": "Khả năng thích ứng linh hoạt trong nhiều điều kiện khác nhau.", "formalityScore": 8 },
        { "text": "versatile", "nuance": "Đa năng, linh hoạt.", "formalityScore": 9 },
        { "text": "flexible", "nuance": "Linh hoạt (thông dụng).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "apt-", "meaning": "phù hợp (fit)", "relatedWords": [{ "word": "aptitude", "meaning": "năng khiếu" }, { "word": "adept", "meaning": "tinh thông/khéo léo" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v305",
    "word": "CONSISTENT",
    "ipa": "kənˈsɪstənt",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Muốn tiến bộ khi học tiếng Anh, bạn cần CONSISTENT, mỗi ngày học một chút thay vì học dồn rồi nghỉ cả tuần.",
    "translationHint": "Nhất quán, kiên trì",
    "collocations": ["consistent effort", "stay consistent"],
    "upgradeModule": {
      "simpleSentence": "He is always the same in his work and never changes.",
      "targetSlot": "always the same",
      "academicOptions": [
        { "text": "consistent performance", "nuance": "Phong độ ổn định, không thay đổi qua thời gian.", "formalityScore": 9 },
        { "text": "steady", "nuance": "Vững vàng, đều đặn.", "formalityScore": 6 },
        { "text": "uniform", "nuance": "Đồng nhất, đồng dạng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "sist-", "meaning": "đứng (to stand)", "relatedWords": [{ "word": "assist", "meaning": "hỗ trợ" }, { "word": "resist", "meaning": "chống lại" }, { "word": "persist", "meaning": "kiên trì" }] }
    }
  },
  {
    "id": "v306",
    "word": "OBTAIN",
    "ipa": "əbˈteɪn",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Sau hai tháng chờ đợi, anh ấy đã OBTAIN được giấy phép làm việc và có thể bắt đầu công việc mới ở thành phố khác.",
    "translationHint": "Đạt được, giành được",
    "collocations": ["obtain a license", "obtain permission"],
    "upgradeModule": {
      "simpleSentence": "He got the permission from his boss.",
      "targetSlot": "got",
      "academicOptions": [
        { "text": "obtain authorization", "nuance": "Nhận được sự cho phép hoặc ủy quyền chính thức.", "formalityScore": 10 },
        { "text": "acquire", "nuance": "Có được (thường dùng cho kỹ năng/tài sản).", "formalityScore": 9 },
        { "text": "procure", "nuance": "Kiếm được, thu mua được (thường cần nỗ lực).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "theo/đối diện", "relatedWords": [] },
      "root": { "text": "tain-", "meaning": "giữ (to hold)", "relatedWords": [{ "word": "contain", "meaning": "chứa đựng" }, { "word": "retain", "meaning": "giữ lại" }, { "word": "maintain", "meaning": "duy trì" }] }
    }
  },
  {
    "id": "v307",
    "word": "SPECIFIC",
    "ipa": "spəˈsɪfɪk",
    "elo": 830,
    "level": "beginner",
    "scenario": "Khi viết thư xin việc, bạn nên nêu SPECIFIC những kỹ năng và kinh nghiệm liên quan trực tiếp đến vị trí ứng tuyển.",
    "translationHint": "Cụ thể, rõ ràng",
    "collocations": ["specific details", "specific example"],
    "upgradeModule": {
      "simpleSentence": "I need clear instructions on what to do.",
      "targetSlot": "clear",
      "academicOptions": [
        { "text": "specific guidelines", "nuance": "Hướng dẫn cụ thể và chi tiết.", "formalityScore": 8 },
        { "text": "precise", "nuance": "Chính xác tuyệt đối.", "formalityScore": 9 },
        { "text": "explicit", "nuance": "Rõ ràng, không mập mờ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "spec-", "meaning": "nhìn/loại hình (kind/appearance)", "relatedWords": [{ "word": "species", "meaning": "loài" }, { "word": "specimen", "meaning": "mẫu vật" }] },
      "suffix": { "text": "-fic", "meaning": "làm cho (to make)", "relatedWords": [] }
    }
  },
  {
    "id": "v308",
    "word": "VALUABLE",
    "ipa": "ˈvæljuəbl",
    "elo": 840,
    "level": "beginner",
    "scenario": "Kinh nghiệm thực tập một năm là một tài sản VALUABLE, giúp tôi hiểu rõ môi trường làm việc trước khi ra trường.",
    "translationHint": "Quý giá, có giá trị",
    "collocations": ["valuable experience", "valuable advice"],
    "upgradeModule": {
      "simpleSentence": "This experience is very useful for my career.",
      "targetSlot": "very useful",
      "academicOptions": [
        { "text": "invaluable asset", "nuance": "Một tài sản vô giá (vượt lên trên cả giá trị tiền bạc).", "formalityScore": 10 },
        { "text": "precious", "nuance": "Quý báu (thường dùng cho tình cảm/kỷ niệm).", "formalityScore": 7 },
        { "text": "worthwhile", "nuance": "Đáng giá, xứng đáng công sức bỏ ra.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (strong/worth)", "relatedWords": [{ "word": "valid", "meaning": "hợp lệ" }, { "word": "value", "meaning": "giá trị" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v309",
    "word": "ESTIMATE",
    "ipa": "ˈestɪmeɪt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Trước khi đặt hàng, hãy ESTIMATE chi phí vận chuyển và thuế để biết tổng số tiền mình phải trả là bao nhiêu.",
    "translationHint": "Ước tính",
    "collocations": ["estimate the cost", "estimate the time"],
    "upgradeModule": {
      "simpleSentence": "Can you guess how much it will cost?",
      "targetSlot": "guess",
      "academicOptions": [
        { "text": "rough estimate", "nuance": "Số liệu ước tính sơ bộ (có thể sai số).", "formalityScore": 7 },
        { "text": "appraisal", "nuance": "Sự thẩm định giá trị chính thức.", "formalityScore": 10 },
        { "text": "projection", "nuance": "Sự dự phóng (dựa trên dữ liệu hiện tại cho tương lai).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "estim-", "meaning": "đánh giá/coi trọng (to value)", "relatedWords": [{ "word": "esteem", "meaning": "lòng tự trọng/kính trọng" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v310",
    "word": "TYPICAL",
    "ipa": "ˈtɪpɪkl",
    "elo": 820,
    "level": "beginner",
    "scenario": "Ăn sáng bằng bánh mì và cà phê sữa là thói quen TYPICAL của nhiều người Sài Gòn, nhất là vào buổi sáng đi làm.",
    "translationHint": "Điển hình, đặc trưng",
    "collocations": ["typical day", "typical behavior"],
    "upgradeModule": {
      "simpleSentence": "This is a normal example of his work.",
      "targetSlot": "normal example",
      "academicOptions": [
        { "text": "quintessential", "nuance": "Tinh túy, điển hình nhất.", "formalityScore": 10 },
        { "text": "representative", "nuance": "Mang tính đại diện cho một nhóm.", "formalityScore": 9 },
        { "text": "standard", "nuance": "Tiêu chuẩn.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "typ-", "meaning": "dấu vết/kiểu mẫu (blow/impression)", "relatedWords": [{ "word": "type", "meaning": "loại" }, { "word": "prototype", "meaning": "nguyên mẫu" }] }
    }
  },
  {
    "id": "v311",
    "word": "VERSATILE",
    "ipa": "ˈvɜːsətaɪl",
    "elo": 1050,
    "level": "intermediate",
    "scenario": "Chiếc máy tính xách tay này khá VERSATILE, vừa dùng để học, vừa chỉnh sửa ảnh và xem phim đều ổn định.",
    "translationHint": "Linh hoạt, đa năng",
    "collocations": ["versatile tool", "versatile performer"],
    "upgradeModule": {
      "simpleSentence": "He is a person with many different skills.",
      "targetSlot": "person with many different skills",
      "academicOptions": [
        { "text": "versatile talent", "nuance": "Tài năng đa dạng, có thể làm tốt nhiều lĩnh vực khác nhau.", "formalityScore": 9 },
        { "text": "all-rounder", "nuance": "Người toàn diện (thông dụng).", "formalityScore": 6 },
        { "text": "multi-talented", "nuance": "Đa tài.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vers-", "meaning": "xoay chuyển (to turn)", "relatedWords": [{ "word": "reverse", "meaning": "đảo ngược" }, { "word": "universe", "meaning": "vũ trụ" }] },
      "suffix": { "text": "-ile", "meaning": "có tính chất/có thể", "relatedWords": [{ "word": "fragile", "meaning": "dễ vỡ" }] }
    }
  },
  {
    "id": "v312",
    "word": "SUFFICIENT",
    "ipa": "səˈfɪʃnt",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Với mức lương hiện tại, khoản tiết kiệm này vẫn SUFFICIENT để trang trải chi phí sinh hoạt trong ba tháng.",
    "translationHint": "Đầy đủ, đủ dùng",
    "collocations": ["sufficient evidence", "sufficient time"],
    "upgradeModule": {
      "simpleSentence": "We have enough evidence to win.",
      "targetSlot": "enough",
      "academicOptions": [
        { "text": "sufficient proof", "nuance": "Bằng chứng đầy đủ để thỏa mãn yêu cầu pháp lý hoặc logic.", "formalityScore": 9 },
        { "text": "adequate", "nuance": "Thỏa đáng, vừa đủ (thường dùng cho chất lượng).", "formalityScore": 8 },
        { "text": "ample", "nuance": "Dư dả, phong phú.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "sub/suf-", "meaning": "từ dưới lên", "relatedWords": [] },
      "root": { "text": "fic-", "meaning": "làm (to do/make - nghĩa gốc là làm cho đến khi đạt mức yêu cầu)", "relatedWords": [{ "word": "efficient", "meaning": "hiệu quả" }, { "word": "sacrifice", "meaning": "hy sinh (làm cho linh thiêng)" }] }
    }
  },
  {
    "id": "v313",
    "word": "PRIORITY",
    "ipa": "praɪˈɒrəti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Với sinh viên năm cuối, việc hoàn thành khóa luận phải là PRIORITY, các hoạt động khác có thể để sau.",
    "translationHint": "Sự ưu tiên",
    "collocations": ["top priority", "priority task"],
    "upgradeModule": {
      "simpleSentence": "Safety is the most important thing for us.",
      "targetSlot": "most important thing",
      "academicOptions": [
        { "text": "top priority", "nuance": "Ưu tiên tối thượng cần được giải quyết ngay lập tức.", "formalityScore": 8 },
        { "text": "precedence", "nuance": "Quyền ưu tiên đi trước (trang trọng).", "formalityScore": 10 },
        { "text": "paramount importance", "nuance": "Tối quan trọng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "prior-", "meaning": "trước đây (former/before)", "relatedWords": [{ "word": "prior", "meaning": "trước đó" }] },
      "suffix": { "text": "-ity", "meaning": "hậu tố danh từ chỉ trạng thái", "relatedWords": [] }
    }
  },
  {
    "id": "v314",
    "word": "APPROACH",
    "ipa": "əˈprəʊtʃ",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Thay vì học thuộc lòng, tôi thử một APPROACH khác là luyện nói qua những tình huống thật trong đời sống hằng ngày.",
    "translationHint": "Cách tiếp cận, phương pháp",
    "collocations": ["a practical approach", "a new approach"],
    "upgradeModule": {
      "simpleSentence": "We need a new way to solve the problem.",
      "targetSlot": "way",
      "academicOptions": [
        { "text": "innovative approach", "nuance": "Cách tiếp cận đổi mới, sáng tạo.", "formalityScore": 9 },
        { "text": "methodology", "nuance": "Hệ phương pháp (mang tính khoa học/nghiên cứu).", "formalityScore": 10 },
        { "text": "strategy", "nuance": "Chiến lược lâu dài.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ap-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "proche-", "meaning": "gần (near)", "relatedWords": [{ "word": "proximity", "meaning": "sự gần gũi" }, { "word": "approximate", "meaning": "xấp xỉ" }] }
    }
  },
  {
    "id": "v315",
    "word": "CONVINCE",
    "ipa": "kənˈvɪns",
    "elo": 870,
    "level": "beginner",
    "scenario": "Tôi mất gần một tiếng để CONVINCE bố mẹ đồng ý cho tôi học thêm khóa lập trình vào cuối tuần.",
    "translationHint": "Thuyết phục",
    "collocations": ["convince someone of something", "convince a manager"],
    "upgradeModule": {
      "simpleSentence": "He tried to make me believe his story.",
      "targetSlot": "make me believe",
      "academicOptions": [
        { "text": "convince me otherwise", "nuance": "Thuyết phục tôi tin vào điều ngược lại.", "formalityScore": 9 },
        { "text": "persuade", "nuance": "Thuyết phục ai đó làm gì (convince thiên về tin, persuade thiên về hành động).", "formalityScore": 8 },
        { "text": "sway", "nuance": "Làm dao động, ảnh hưởng đến ý kiến.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "vinc-", "meaning": "chinh phục/chiến thắng (to conquer)", "relatedWords": [{ "word": "victory", "meaning": "chiến thắng" }, { "word": "invincible", "meaning": "bất khả chiến bại" }, { "word": "evict", "meaning": "đuổi ra (chiến thắng bằng cách đuổi đi)" }] }
    }
  },
  {
    "id": "v316",
    "word": "PROCEDURE",
    "ipa": "prəˈsiːdʒə",
    "elo": 950,
    "level": "intermediate",
    "scenario": "Trước khi vận hành máy, nhân viên phải làm đúng PROCEDURE an toàn đã được hướng dẫn trong sổ tay sử dụng.",
    "translationHint": "Quy trình, thủ tục",
    "collocations": ["standard procedure", "follow the procedure"],
    "upgradeModule": {
      "simpleSentence": "You must follow the steps to finish the task.",
      "targetSlot": "steps",
      "academicOptions": [
        { "text": "standard operating procedure", "nuance": "Quy trình vận hành tiêu chuẩn (SOP).", "formalityScore": 10 },
        { "text": "protocol", "nuance": "Nghi thức, quy tắc chính thức.", "formalityScore": 10 },
        { "text": "routine", "nuance": "Lệ thường, thói quen hằng ngày.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pro-", "meaning": "về phía trước", "relatedWords": [] },
      "root": { "text": "ced-", "meaning": "đi (to go)", "relatedWords": [{ "word": "precede", "meaning": "đi trước" }, { "word": "recede", "meaning": "lùi lại" }, { "word": "exceed", "meaning": "vượt quá" }] }
    }
  },
  {
    "id": "v317",
    "word": "SIGNIFICANCE",
    "ipa": "sɪɡˈnɪfɪkəns",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Bạn có hiểu SIGNIFICANCE của việc sao lưu dữ liệu trước khi cập nhật phần mềm không? Đây là việc rất quan trọng.",
    "translationHint": "Tầm quan trọng, ý nghĩa",
    "collocations": ["historical significance", "understand the significance"],
    "upgradeModule": {
      "simpleSentence": "What is the importance of this event?",
      "targetSlot": "importance",
      "academicOptions": [
        { "text": "profound significance", "nuance": "Tầm quan trọng sâu sắc, ảnh hưởng lớn lao.", "formalityScore": 10 },
        { "text": "magnitude", "nuance": "Độ lớn, tầm vóc khổng lồ của một sự kiện.", "formalityScore": 9 },
        { "text": "relevance", "nuance": "Sự liên quan/phù hợp trong hoàn cảnh.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sign-", "meaning": "dấu hiệu/đánh dấu (mark)", "relatedWords": [{ "word": "signal", "meaning": "tín hiệu" }, { "word": "design", "meaning": "thiết kế" }] },
      "suffix": { "text": "-icance", "meaning": "hậu tố danh từ chỉ trạng thái", "relatedWords": [] }
    }
  },
  {
    "id": "v318",
    "word": "REVEAL",
    "ipa": "rɪˈviːl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trong buổi họp lớp, cô ấy quyết định REVEAL kết quả học bổng vừa nhận được sau nhiều tháng chờ đợi.",
    "translationHint": "Tiết lộ, hé lộ",
    "collocations": ["reveal the truth", "reveal a secret"],
    "upgradeModule": {
      "simpleSentence": "The test results showed a health problem.",
      "targetSlot": "showed",
      "academicOptions": [
        { "text": "reveal the findings", "nuance": "Công bố các kết quả nghiên cứu/phát hiện.", "formalityScore": 9 },
        { "text": "unveil", "nuance": "Vén màn, ra mắt (thường dùng cho sản phẩm mới).", "formalityScore": 10 },
        { "text": "disclose", "nuance": "Tiết lộ thông tin mật.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "ngược lại", "relatedWords": [] },
      "root": { "text": "velum-", "meaning": "tấm màn/màn che (veil - nghĩa là vén màn che lại)", "relatedWords": [{ "word": "veil", "meaning": "màn che mặt" }] }
    }
  },
  {
    "id": "v319",
    "word": "CHALLENGING",
    "ipa": "ˈtʃælɪndʒɪŋ",
    "elo": 890,
    "level": "beginner",
    "scenario": "Dự án lập trình đầu tiên của nhóm khá CHALLENGING, vì phải học công nghệ mới trong thời gian rất ngắn.",
    "translationHint": "Đầy thách thức",
    "collocations": ["challenging task", "challenging course"],
    "upgradeModule": {
      "simpleSentence": "The task was very difficult for the team.",
      "targetSlot": "difficult",
      "academicOptions": [
        { "text": "intellectually challenging", "nuance": "Thách thức về mặt trí tuệ.", "formalityScore": 9 },
        { "text": "arduous", "nuance": "Gian nan, cực nhọc.", "formalityScore": 10 },
        { "text": "daunting", "nuance": "Làm nản chí (do độ khó cao).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "calumnia-", "meaning": "sự vu khống/khiêu khích (nghĩa gốc là đưa ra lời khiêu chiến)", "relatedWords": [] }
    }
  },
  {
    "id": "v320",
    "word": "ACQUIRE",
    "ipa": "əˈkwaɪə",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Qua ba năm làm việc ở công ty logistics, anh ấy ACQUIRE được kỹ năng quản lý kho và đàm phán với nhà cung cấp.",
    "translationHint": "Có được, thu nhận được",
    "collocations": ["acquire skills", "acquire knowledge"],
    "upgradeModule": {
      "simpleSentence": "He got many new skills during his trip.",
      "targetSlot": "got",
      "academicOptions": [
        { "text": "acquire proficiency", "nuance": "Đạt được sự thành thạo trong một kỹ năng.", "formalityScore": 10 },
        { "text": "obtain", "nuance": "Có được (qua yêu cầu hoặc nỗ lực).", "formalityScore": 9 },
        { "text": "garner", "nuance": "Thu lượm, tích góp được (thường là sự ủng hộ/chú ý).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ac-", "meaning": "hướng tới", "relatedWords": [] },
      "root": { "text": "quaer-", "meaning": "tìm kiếm/hỏi (to seek)", "relatedWords": [{ "word": "query", "meaning": "câu hỏi/truy vấn" }, { "word": "question", "meaning": "câu hỏi" }, { "word": "conquer", "meaning": "chinh phục" }] }
    }
  },
  {
    "id": "v321",
    "word": "BENEFICIAL",
    "ipa": "ˌbenɪˈfɪʃl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Ngủ đủ giấc và ăn nhiều rau củ rất BENEFICIAL cho làn da, nhất là khi phải ngồi trước máy tính nhiều giờ.",
    "translationHint": "Có lợi",
    "collocations": ["beneficial effect", "beneficial to health"],
    "upgradeModule": {
      "simpleSentence": "Regular exercise is good for your heart.",
      "targetSlot": "good for",
      "academicOptions": [
        { "text": "highly beneficial to", "nuance": "Cực kỳ có lợi cho mục tiêu lâu dài.", "formalityScore": 8 },
        { "text": "advantageous", "nuance": "Có lợi thế.", "formalityScore": 9 },
        { "text": "salutary", "nuance": "Có lợi (thường là sau một trải nghiệm khó khăn).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "bene-", "meaning": "tốt (well)", "relatedWords": [{ "word": "benefit", "meaning": "lợi ích" }, { "word": "benediction", "meaning": "lời chúc phúc" }] },
      "root": { "text": "fic-", "meaning": "làm (to make)", "relatedWords": [] }
    }
  },
  {
    "id": "v322",
    "word": "CAPABLE",
    "ipa": "ˈkeɪpəbl",
    "elo": 870,
    "level": "beginner",
    "scenario": "Cô ấy là một trưởng nhóm CAPABLE, biết phân công công việc hợp lý và giữ tiến độ dự án luôn ổn định.",
    "translationHint": "Có khả năng, năng lực",
    "collocations": ["capable of learning", "a capable leader"],
    "upgradeModule": {
      "simpleSentence": "He is a very good worker who can do anything.",
      "targetSlot": "very good worker who can do anything",
      "academicOptions": [
        { "text": "highly capable", "nuance": "Có năng lực vượt trội, đáng tin cậy trong công việc.", "formalityScore": 8 },
        { "text": "competent", "nuance": "Đủ năng lực (thỏa mãn yêu cầu).", "formalityScore": 9 },
        { "text": "proficient", "nuance": "Thành thạo, điêu luyện.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cap-", "meaning": "nắm giữ/chứa (to take/hold)", "relatedWords": [{ "word": "capacity", "meaning": "sức chứa" }, { "word": "capture", "meaning": "bắt giữ" }, { "word": "captive", "meaning": "con tin" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v323",
    "word": "CONTRADICT",
    "ipa": "ˌkɒntrəˈdɪkt",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Thông tin trong bài viết CONTRADICT với số liệu chính thức, nên bạn nên kiểm tra lại nguồn trước khi chia sẻ.",
    "translationHint": "Mâu thuẫn, trái ngược",
    "collocations": ["contradict each other", "contradict the evidence"],
    "upgradeModule": {
      "simpleSentence": "What he said today is different from what he said yesterday.",
      "targetSlot": "is different from",
      "academicOptions": [
        { "text": "contradict the evidence", "nuance": "Mâu thuẫn hoàn toàn với những bằng chứng đã có.", "formalityScore": 9 },
        { "text": "belie", "nuance": "Gây ấn tượng sai lầm về cái gì đó (nghĩa tinh tế hơn).", "formalityScore": 10 },
        { "text": "clash with", "nuance": "Xung đột với.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "contra-", "meaning": "chống lại/ngược lại (against)", "relatedWords": [{ "word": "contrast", "meaning": "tương phản" }, { "word": "controversial", "meaning": "gây tranh cãi" }] },
      "root": { "text": "dict-", "meaning": "nói (to speak)", "relatedWords": [{ "word": "dictate", "meaning": "đọc cho chép/mệnh lệnh" }, { "word": "predict", "meaning": "dự báo" }, { "word": "dictionary", "meaning": "từ điển" }] }
    }
  },
  {
    "id": "v324",
    "word": "DISTINCT",
    "ipa": "dɪˈstɪŋkt",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Hai loại cà phê này có hương vị DISTINCT, một bên đậm đắng còn bên kia có vị chua thanh của trái cây.",
    "translationHint": "Khác biệt rõ ràng",
    "collocations": ["a distinct flavor", "distinct difference"],
    "upgradeModule": {
      "simpleSentence": "There is a clear difference between the two styles.",
      "targetSlot": "clear difference",
      "academicOptions": [
        { "text": "distinct advantage", "nuance": "Một lợi thế rõ rệt, không thể nhầm lẫn được.", "formalityScore": 8 },
        { "text": "discrepancy", "nuance": "Sự khác biệt lớn (thường dùng cho số liệu/thông tin).", "formalityScore": 10 },
        { "text": "marked contrast", "nuance": "Sự tương phản rõ rệt.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "dis-", "meaning": "tách ra", "relatedWords": [] },
      "root": { "text": "stinguere-", "meaning": "châm/đánh dấu (to prick/mark - nghĩa là đánh dấu riêng ra để phân biệt)", "relatedWords": [{ "word": "distinguish", "meaning": "phân biệt" }, { "word": "extinguish", "meaning": "dập tắt" }] }
    }
  },
  {
    "id": "v325",
    "word": "ELIMINATE",
    "ipa": "ɪˈlɪmɪneɪt",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Để ELIMINATE lỗi chính tả trong bài luận, bạn nên đọc lại to từng câu và dùng thêm công cụ kiểm tra.",
    "translationHint": "Loại bỏ, triệt tiêu",
    "collocations": ["eliminate mistakes", "eliminate errors"],
    "upgradeModule": {
      "simpleSentence": "We need to get rid of all the waste.",
      "targetSlot": "get rid of",
      "academicOptions": [
        { "text": "eliminate the risk", "nuance": "Loại bỏ hoàn toàn rủi ro tiềm tàng.", "formalityScore": 9 },
        { "text": "eradicate", "nuance": "Diệt tận gốc (như nhổ cỏ/xóa sổ bệnh tật).", "formalityScore": 10 },
        { "text": "obviate", "nuance": "Loại bỏ sự cần thiết của cái gì đó.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "e-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "limin-", "meaning": "ngưỡng cửa (threshold - nghĩa gốc là đuổi ra khỏi cửa)", "relatedWords": [{ "word": "limit", "meaning": "giới hạn" }, { "word": "subliminal", "meaning": "dưới ngưỡng nhận thức" }] }
    }
  },
  {
    "id": "v326",
    "word": "GENERALIZE",
    "ipa": "ˈdʒenrəlaɪz",
    "elo": 950,
    "level": "intermediate",
    "scenario": "Bạn không nên GENERALIZE từ vài trải nghiệm cá nhân để kết luận về cả một nhóm người hay một thành phố.",
    "translationHint": "Khái quát hóa, đánh đồng",
    "collocations": ["generalize from a sample", "tend to generalize"],
    "upgradeModule": {
      "simpleSentence": "Don't say that everything is the same based on one example.",
      "targetSlot": "say that everything is the same",
      "academicOptions": [
        { "text": "sweepingly generalize", "nuance": "Vơ đũa cả nắm một cách phi lý và phiến diện.", "formalityScore": 9 },
        { "text": "extrapolate", "nuance": "Suy diễn từ cái cụ thể ra cái tổng quát hơn.", "formalityScore": 10 },
        { "text": "stereotype", "nuance": "Định kiến, rập khuôn.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gener-", "meaning": "loại/giống loài (kind/race)", "relatedWords": [{ "word": "genus", "meaning": "chi (sinh học)" }, { "word": "generic", "meaning": "chung chung" }] },
      "suffix": { "text": "-ize", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v327",
    "word": "HINDER",
    "ipa": "ˈhɪndə",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Tiếng ồn từ công trường bên cạnh HINDER việc học của sinh viên, nên thư viện phải chuyển lên tầng trên.",
    "translationHint": "Cản trở, kìm hãm",
    "collocations": ["hinder progress", "hinder learning"],
    "upgradeModule": {
      "simpleSentence": "The bad weather stopped the project from moving forward.",
      "targetSlot": "stopped",
      "academicOptions": [
        { "text": "hinder progress", "nuance": "Cản trở tiến độ phát triển của một cái gì đó.", "formalityScore": 9 },
        { "text": "impede", "nuance": "Làm chậm lại (thường dùng cho giao thông/quy trình).", "formalityScore": 10 },
        { "text": "obstruct", "nuance": "Gây tắc nghẽn, cản trở hoàn toàn.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hind-", "meaning": "phía sau (behind)", "relatedWords": [{ "word": "behind", "meaning": "phía sau" }, { "word": "hind", "meaning": "chân sau (động vật)" }] }
    }
  },
  {
    "id": "v328",
    "word": "IMPLEMENT",
    "ipa": "ˈɪmplɪment",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Nhóm kỹ thuật đã IMPLEMENT tính năng đăng nhập bằng vân tay trong bản cập nhật của tuần này.",
    "translationHint": "Triển khai, thực hiện",
    "collocations": ["implement a plan", "implement changes"],
    "upgradeModule": {
      "simpleSentence": "The company decided to use the new rules.",
      "targetSlot": "use",
      "academicOptions": [
        { "text": "implement policies", "nuance": "Triển khai các chính sách vào thực tế cuộc sống.", "formalityScore": 10 },
        { "text": "execute", "nuance": "Thi hành, thực hiện một lệnh hoặc kế hoạch.", "formalityScore": 9 },
        { "text": "deploy", "nuance": "Dàn quân/triển khai (thường dùng cho quân đội hoặc tech).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in/im-", "meaning": "vào trong", "relatedWords": [] },
      "root": { "text": "plere-", "meaning": "lấp đầy (to fill - nghĩa là đổ đầy hành động vào kế hoạch)", "relatedWords": [{ "word": "complete", "meaning": "hoàn thành" }, { "word": "complement", "meaning": "bổ sung" }, { "word": "replete", "meaning": "đầy đủ/no nê" }] }
    }
  },
  {
    "id": "v329",
    "word": "INADEQUATE",
    "ipa": "ɪnˈædɪkwət",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Hệ thống thông gió trong phòng học hiện nay còn INADEQUATE, nên lớp học khá ngột ngạt vào buổi chiều.",
    "translationHint": "Thiếu hụt, không thỏa đáng",
    "collocations": ["inadequate resources", "inadequate training"],
    "upgradeModule": {
      "simpleSentence": "The money was not enough for the trip.",
      "targetSlot": "not enough",
      "academicOptions": [
        { "text": "woefully inadequate", "nuance": "Thiếu hụt một cách thảm hại và đáng thương.", "formalityScore": 10 },
        { "text": "deficient", "nuance": "Thiếu hụt (thường là chất dinh dưỡng/kỹ năng).", "formalityScore": 9 },
        { "text": "insufficient", "nuance": "Không đủ lượng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "adequ-", "meaning": "ngang hàng/đủ (to make equal)", "relatedWords": [{ "word": "equal", "meaning": "công bằng" }, { "word": "equate", "meaning": "đánh đồng" }] }
    }
  },
  {
    "id": "v330",
    "word": "MAINTAIN",
    "ipa": "meɪnˈteɪn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Để MAINTAIN sức khỏe khi làm việc văn phòng, anh ấy đi bộ ba mươi phút mỗi ngày và uống đủ nước.",
    "translationHint": "Duy trì, bảo trì",
    "collocations": ["maintain a routine", "maintain balance"],
    "upgradeModule": {
      "simpleSentence": "He wants to keep his good reputation.",
      "targetSlot": "keep",
      "academicOptions": [
        { "text": "maintain stability", "nuance": "Duy trì sự ổn định bền vững.", "formalityScore": 9 },
        { "text": "uphold", "nuance": "Giữ vững, ủng hộ (luật lệ/truyền thống).", "formalityScore": 10 },
        { "text": "sustain", "nuance": "Duy trì sự tồn tại/chịu đựng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "man-", "meaning": "tay (hand)", "relatedWords": [{ "word": "manual", "meaning": "thủ công" }, { "word": "manuscript", "meaning": "bản viết tay" }] },
      "root2": { "text": "tain-", "meaning": "giữ (to hold - nghĩa là nắm giữ trong lòng bàn tay)", "relatedWords": [] }
    }
  },
  {
    "id": "v331",
    "word": "NOTABLE",
    "ipa": "ˈnəʊtəbl",
    "elo": 890,
    "level": "beginner",
    "scenario": "Điều NOTABLE nhất trong buổi triển lãm là các bức tranh do học sinh cấp ba thực hiện, rất có hồn.",
    "translationHint": "Đáng chú ý, nổi bật",
    "collocations": ["a notable achievement", "notable example"],
    "upgradeModule": {
      "simpleSentence": "This is a very important difference.",
      "targetSlot": "very important",
      "academicOptions": [
        { "text": "notable distinction", "nuance": "Một sự khác biệt rõ rệt đáng để tâm.", "formalityScore": 8 },
        { "text": "striking", "nuance": "Gây ấn tượng mạnh, đập vào mắt ngay lập tức.", "formalityScore": 9 },
        { "text": "prominent", "nuance": "Lỗi lạc, xuất chúng hoặc nhô cao rõ rệt.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "not-", "meaning": "đánh dấu/biết (to mark/know)", "relatedWords": [{ "word": "notice", "meaning": "nhận ra" }, { "word": "annotate", "meaning": "chú giải" }, { "word": "notorious", "meaning": "tai tiếng (nổi danh xấu)" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v332",
    "word": "OPTIMISTIC",
    "ipa": "ˌɒptɪˈmɪstɪk",
    "elo": 840,
    "level": "beginner",
    "scenario": "Dù kỳ thi khó, cô bạn vẫn OPTIMISTIC và tin rằng mình sẽ đạt điểm cao như mong muốn của gia đình.",
    "translationHint": "Lạc quan",
    "collocations": ["stay optimistic", "optimistic about the future"],
    "upgradeModule": {
      "simpleSentence": "He is very positive about the future.",
      "targetSlot": "positive",
      "academicOptions": [
        { "text": "cautiously optimistic", "nuance": "Lạc quan một cách thận trọng (thường dùng trong kinh doanh/kinh tế).", "formalityScore": 9 },
        { "text": "sanguine", "nuance": "Lạc quan, đầy hy vọng (ngay cả trong tình huống khó).", "formalityScore": 10 },
        { "text": "buoyant", "nuance": "Vui vẻ, sôi nổi (như phao nổi trên mặt nước).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "optim-", "meaning": "tốt nhất (best)", "relatedWords": [{ "word": "optimum", "meaning": "tối ưu" }, { "word": "optimize", "meaning": "tối ưu hóa" }] },
      "suffix": { "text": "-istic", "meaning": "thuộc về niềm tin/đặc điểm", "relatedWords": [] }
    }
  },
  {
    "id": "v333",
    "word": "PARTIAL",
    "ipa": "ˈpɑːʃl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Đây mới chỉ là bản PARTIAL của báo cáo, phần số liệu cuối cùng sẽ được bổ sung vào tuần sau.",
    "translationHint": "Một phần, thiên vị",
    "collocations": ["partial results", "partial payment"],
    "upgradeModule": {
      "simpleSentence": "The plan was only a small success.",
      "targetSlot": "small",
      "academicOptions": [
        { "text": "partial success", "nuance": "Thành công bước đầu, chưa trọn vẹn.", "formalityScore": 8 },
        { "text": "fragmentary", "nuance": "Rời rạc, chắp vá từ nhiều mảnh.", "formalityScore": 9 },
        { "text": "biased", "nuance": "Thiên vị (một nghĩa khác của partial).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "part-", "meaning": "phần (part)", "relatedWords": [{ "word": "partition", "meaning": "vách ngăn" }, { "word": "impartial", "meaning": "công bằng (không đứng về phía nào)" }] },
      "suffix": { "text": "-ial", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v334",
    "word": "PRACTICAL",
    "ipa": "ˈpræktɪkl",
    "elo": 870,
    "level": "beginner",
    "scenario": "Thay vì học lý thuyết dài dòng, bạn nên chọn một khóa học PRACTICAL có nhiều bài tập và tình huống thực tế.",
    "translationHint": "Thực tế, thực tiễn",
    "collocations": ["practical advice", "practical skills"],
    "upgradeModule": {
      "simpleSentence": "We need a realistic solution.",
      "targetSlot": "realistic",
      "academicOptions": [
        { "text": "pragmatic", "nuance": "Thực dụng, thực tế (nhấn mạnh vào hiệu quả).", "formalityScore": 9 },
        { "text": "feasible", "nuance": "Khả thi, có thể thực hiện được.", "formalityScore": 8 },
        { "text": "viable", "nuance": "Có khả năng tồn tại và phát triển thực tế.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pract/prag-", "meaning": "làm/hành động (to do/act)", "relatedWords": [{ "word": "practice", "meaning": "thực hành" }, { "word": "practitioner", "meaning": "người hành nghề" }, { "word": "pragmatic", "meaning": "thực tế" }] }
    }
  },
  {
    "id": "v335",
    "word": "QUICKLY",
    "ipa": "ˈkwɪkli",
    "elo": 800,
    "level": "beginner",
    "scenario": "Nhà hàng phục vụ rất QUICKLY, chỉ sau năm phút là tô bún bò đã được mang lên bàn cho chúng tôi.",
    "translationHint": "Nhanh chóng",
    "collocations": ["work quickly", "respond quickly"],
    "upgradeModule": {
      "simpleSentence": "The technology is changing very fast.",
      "targetSlot": "very fast",
      "academicOptions": [
        { "text": "rapidly evolving", "nuance": "Phát triển một cách nhanh chóng và mạnh mẽ.", "formalityScore": 9 },
        { "text": "swiftly", "nuance": "Nhanh nhẹn, không chậm trễ.", "formalityScore": 8 },
        { "text": "expeditiously", "nuance": "Khẩn trương và hiệu quả (thường dùng trong công việc).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "quick-", "meaning": "sống/nhanh (alive/swift - nghĩa gốc 'the quick and the dead')", "relatedWords": [{ "word": "quicken", "meaning": "làm nhanh thêm" }] },
      "suffix": { "text": "-ly", "meaning": "hậu tố trạng từ", "relatedWords": [] }
    }
  },
  {
    "id": "v336",
    "word": "REACTION",
    "ipa": "riˈækʃn",
    "elo": 820,
    "level": "beginner",
    "scenario": "REACTION của khán giả sau buổi biểu diễn rất tích cực, nhiều người đứng dậy vỗ tay kéo dài.",
    "translationHint": "Phản ứng",
    "collocations": ["a positive reaction", "reaction to the news"],
    "upgradeModule": {
      "simpleSentence": "What was his answer to your question?",
      "targetSlot": "answer",
      "academicOptions": [
        { "text": "immediate response", "nuance": "Sự phản hồi ngay lập tức.", "formalityScore": 8 },
        { "text": "backlash", "nuance": "Sự phản đối dữ dội từ cộng đồng.", "formalityScore": 9 },
        { "text": "reflex", "nuance": "Phản xạ tự nhiên.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "ngược lại", "relatedWords": [] },
      "root": { "text": "act-", "meaning": "làm (to do)", "relatedWords": [{ "word": "activate", "meaning": "kích hoạt" }, { "word": "transaction", "meaning": "giao dịch (làm xuyên suốt)" }] }
    }
  },
  {
    "id": "v337",
    "word": "SKEPTICISM",
    "ipa": "ˈskeptɪsɪzəm",
    "elo": 1040,
    "level": "intermediate",
    "scenario": "Khi đọc quảng cáo giảm giá chín mươi phần trăm, tôi nhìn nó với chút SKEPTICISM và kiểm tra giá gốc trước khi mua.",
    "translationHint": "Sự hoài nghi",
    "collocations": ["healthy skepticism", "express skepticism about"],
    "upgradeModule": {
      "simpleSentence": "There is a lot of doubt about the new plan.",
      "targetSlot": "doubt",
      "academicOptions": [
        { "text": "widespread skepticism", "nuance": "Sự ngờ vực lan rộng trong cộng đồng.", "formalityScore": 9 },
        { "text": "cynicism", "nuance": "Sự hoài nghi do niềm tin vào bản chất xấu của con người.", "formalityScore": 9 },
        { "text": "reservation", "nuance": "Sự dè dặt, chưa hoàn toàn tin tưởng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "skept-", "meaning": "xem xét/quan sát kỹ (to look/examine)", "relatedWords": [{ "word": "skeptic", "meaning": "người hay hoài nghi" }] },
      "suffix": { "text": "-ism", "meaning": "chủ nghĩa/trạng thái", "relatedWords": [] }
    }
  },
  {
    "id": "v338",
    "word": "TENDENCY",
    "ipa": "ˈtendənsi",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Trẻ em có TENDENCY bắt chước hành vi của người lớn, nên cha mẹ cần làm gương trong sinh hoạt hằng ngày.",
    "translationHint": "Xu hướng, khuynh hướng",
    "collocations": ["a tendency to", "tendency toward"],
    "upgradeModule": {
      "simpleSentence": "He usually forgets his keys.",
      "targetSlot": "usually forgets",
      "academicOptions": [
        { "text": "has a tendency to forget", "nuance": "Có xu hướng lặp lại một hành vi nào đó.", "formalityScore": 8 },
        { "text": "inclination", "nuance": "Sự thiên hướng, muốn làm gì đó.", "formalityScore": 9 },
        { "text": "propensity", "nuance": "Thiên hướng tự nhiên (thường dùng cho thói quen xấu).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "tend-", "meaning": "căng ra/vươn tới (to stretch)", "relatedWords": [{ "word": "extend", "meaning": "mở rộng" }, { "word": "intend", "meaning": "có ý định (vươn tới mục tiêu)" }, { "word": "tension", "meaning": "sự căng thẳng" }] },
      "suffix": { "text": "-ency", "meaning": "hậu tố danh từ", "relatedWords": [] }
    }
  },
  {
    "id": "v339",
    "word": "UNEXPECTED",
    "ipa": "ˌʌnɪkˈspektɪd",
    "elo": 850,
    "level": "beginner",
    "scenario": "Một tin nhắn UNEXPECTED từ người bạn cũ khiến cô ấy vui cả buổi chiều, sau nhiều năm không liên lạc.",
    "translationHint": "Bất ngờ, không mong đợi",
    "collocations": ["unexpected news", "unexpected visitor"],
    "upgradeModule": {
      "simpleSentence": "The rain was a surprise to us.",
      "targetSlot": "surprise",
      "academicOptions": [
        { "text": "unforeseen circumstance", "nuance": "Một tình huống không thể dự đoán trước được.", "formalityScore": 9 },
        { "text": "abrupt", "nuance": "Đột ngột, bất ngờ (đôi khi hơi thô lỗ).", "formalityScore": 8 },
        { "text": "fortuitous", "nuance": "Tình cờ, may mắn bất ngờ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "un-", "meaning": "không", "relatedWords": [] },
      "prefix2": { "text": "ex-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "spect-", "meaning": "nhìn (nghĩa là 'không nhìn thấy trước được')", "relatedWords": [{ "word": "spectacle", "meaning": "quang cảnh" }, { "word": "inspect", "meaning": "thanh tra" }] }
    }
  },
  {
    "id": "v340",
    "word": "VALIDATE",
    "ipa": "ˈvælɪdeɪt",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Trước khi gửi bản thảo, bạn nên nhờ thầy cô VALIDATE lại số liệu và cách trích dẫn trong bài viết.",
    "translationHint": "Xác nhận, phê chuẩn",
    "collocations": ["validate the data", "validate results"],
    "upgradeModule": {
      "simpleSentence": "The expert checked if the painting was real.",
      "targetSlot": "checked if the painting was real",
      "academicOptions": [
        { "text": "validate the authenticity", "nuance": "Xác thực tính nguyên bản/thật của một vật.", "formalityScore": 10 },
        { "text": "verify", "nuance": "Kiểm chứng (thông qua dữ liệu).", "formalityScore": 8 },
        { "text": "corroborate", "nuance": "Làm vững thêm chứng cứ bằng các lời khai khác.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh/giá trị (strong/worth)", "relatedWords": [{ "word": "valid", "meaning": "hợp lệ" }, { "word": "valor", "meaning": "dũng cảm" }, { "word": "value", "meaning": "giá trị" }] },
      "suffix": { "text": "-ate", "meaning": "hậu tố động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v341",
    "word": "WORTHWHILE",
    "ipa": "ˌwɜːθˈwaɪl",
    "elo": 900,
    "level": "intermediate",
    "scenario": "Dù phải dậy sớm để học thêm kỹ năng thuyết trình, tôi thấy công sức đó rất WORTHWHILE khi được nhận giải.",
    "translationHint": "Đáng công, xứng đáng",
    "collocations": ["worthwhile investment", "worthwhile experience"],
    "upgradeModule": {
      "simpleSentence": "Learning a new language is a good thing to do.",
      "targetSlot": "good thing to do",
      "academicOptions": [
        { "text": "worthwhile endeavor", "nuance": "Một nỗ lực xứng đáng với thời gian và công sức bỏ ra.", "formalityScore": 9 },
        { "text": "rewarding", "nuance": "Đáng bõ công, đem lại cảm giác mãn nguyện.", "formalityScore": 8 },
        { "text": "valuable", "nuance": "Có giá trị.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "worth-", "meaning": "giá trị (value)", "relatedWords": [{ "word": "worthy", "meaning": "xứng đáng" }] },
      "root2": { "text": "while-", "meaning": "khoảng thời gian (time - nghĩa là xứng đáng với thời gian bỏ ra)", "relatedWords": [{ "word": "meanwhile", "meaning": "trong khi đó" }] }
    }
  },
  {
    "id": "v342",
    "word": "YIELD",
    "ipa": "jiːld",
    "elo": 1020,
    "level": "intermediate",
    "scenario": "Khoản tiết kiệm gửi ngân hàng YIELD lãi suất ổn định mỗi tháng, phù hợp cho người mới bắt đầu tích lũy.",
    "translationHint": "Mang lại, sản sinh ra, nhượng bộ",
    "collocations": ["yield results", "yield a profit"],
    "upgradeModule": {
      "simpleSentence": "The farm produced a lot of corn this year.",
      "targetSlot": "produced",
      "academicOptions": [
        { "text": "yield significant results", "nuance": "Mang lại những kết quả đáng kể.", "formalityScore": 9 },
        { "text": "generate", "nuance": "Tạo ra (thường dùng cho năng lượng/doanh thu).", "formalityScore": 8 },
        { "text": "render", "nuance": "Làm cho, đưa ra (thường mang tính kỹ thuật).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "yield", "meaning": "trả lại/nộp (to pay/give up - từ gốc tiếng Anh cổ 'gieldan')", "relatedWords": [] }
    }
  },
  {
    "id": "v343",
    "word": "ABANDON",
    "ipa": "əˈbændən",
    "elo": 880,
    "level": "beginner",
    "scenario": "Dù gặp nhiều khó khăn khi học lập trình, cậu ấy không ABANDON dự án cá nhân và vẫn cập nhật mã nguồn mỗi tuần.",
    "translationHint": "Từ bỏ, bỏ rơi",
    "collocations": ["abandon a plan", "abandon the project"],
    "upgradeModule": {
      "simpleSentence": "They had to stop the project because of money.",
      "targetSlot": "stop",
      "academicOptions": [
        { "text": "abandon the initiative", "nuance": "Từ bỏ một sáng kiến hoặc dự án đang dang dở.", "formalityScore": 9 },
        { "text": "relinquish", "nuance": "Từ bỏ quyền lợi hoặc kiểm soát (rất trang trọng).", "formalityScore": 10 },
        { "text": "discard", "nuance": "Vứt bỏ thứ không còn dùng được.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "tới", "relatedWords": [] },
      "root": { "text": "ban-", "meaning": "mệnh lệnh/quyền kiểm soát (proclamation/jurisdiction - nghĩa là đưa ra khỏi tầm kiểm soát)", "relatedWords": [{ "word": "ban", "meaning": "lệnh cấm" }, { "word": "bandit", "meaning": "kẻ bị trục xuất/ngoài vòng pháp luật" }] }
    }
  },
  {
    "id": "v344",
    "word": "BRIEF",
    "ipa": "briːf",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trước buổi họp sáng mai, anh ấy gửi cho cả nhóm một BRIEF ngắn gọn về số liệu bán hàng trong quý này.",
    "translationHint": "Ngắn gọn, tóm tắt",
    "collocations": ["a brief summary", "brief meeting"],
    "upgradeModule": {
      "simpleSentence": "The meeting was very short.",
      "targetSlot": "short",
      "academicOptions": [
        { "text": "brief overview", "nuance": "Một cái nhìn tổng quan ngắn gọn.", "formalityScore": 8 },
        { "text": "concise", "nuance": "Súc tích, ít từ nhưng đủ ý.", "formalityScore": 9 },
        { "text": "succinct", "nuance": "Ngắn gọn và đi thẳng vào vấn đề.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "brevis-", "meaning": "ngắn (short)", "relatedWords": [{ "word": "abbreviate", "meaning": "viết tắt" }, { "word": "brevity", "meaning": "sự ngắn gọn" }] }
    }
  },
  {
    "id": "v345",
    "word": "CERTAIN",
    "ipa": "ˈsɜːtn",
    "elo": 810,
    "level": "beginner",
    "scenario": "Tôi CERTAIN rằng lịch học sẽ thay đổi vào tuần sau, nên hãy kiểm tra lại thông báo trên trang của trường.",
    "translationHint": "Chắc chắn",
    "collocations": ["be certain of", "certain about the date"],
    "upgradeModule": {
      "simpleSentence": "I am sure that the shop is closed.",
      "targetSlot": "sure",
      "academicOptions": [
        { "text": "absolutely certain", "nuance": "Chắc chắn tuyệt đối không chút nghi ngờ.", "formalityScore": 8 },
        { "text": "convinced", "nuance": "Bị thuyết phục, tin tưởng hoàn toàn.", "formalityScore": 8 },
        { "text": "indubitable", "nuance": "Không thể nghi ngờ được (cực kỳ trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "cert-", "meaning": "phân loại/quyết định (to sift/decide)", "relatedWords": [{ "word": "certificate", "meaning": "giấy chứng nhận" }, { "word": "discern", "meaning": "phân biệt (sàng lọc ra)" }, { "word": "ascertain", "meaning": "xác nhận rõ ràng" }] }
    }
  },
  {
    "id": "v346",
    "word": "DECLINE",
    "ipa": "dɪˈklaɪn",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Anh ấy lịch sự DECLINE lời mời dự tiệc vì phải chuẩn bị bài thuyết trình cho ngày hôm sau.",
    "translationHint": "Từ chối, suy giảm",
    "collocations": ["decline an invitation", "politely decline"],
    "upgradeModule": {
      "simpleSentence": "The number of smokers is going down.",
      "targetSlot": "going down",
      "academicOptions": [
        { "text": "steadily decline", "nuance": "Sự suy giảm đều đặn qua thời gian.", "formalityScore": 9 },
        { "text": "deteriorate", "nuance": "Xuống cấp, tệ đi (thường dùng cho sức khỏe/chất lượng).", "formalityScore": 10 },
        { "text": "dwindle", "nuance": "Thu nhỏ, teo tóp dần.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống", "relatedWords": [] },
      "root": { "text": "clin-", "meaning": "nghiêng/dựa (to lean/bend)", "relatedWords": [{ "word": "recline", "meaning": "ngả lưng" }, { "word": "inclined", "meaning": "có khuynh hướng" }, { "word": "clinic", "meaning": "phòng khám (nơi bệnh nhân nằm nghiêng/nghỉ)" }] }
    }
  },
  {
    "id": "v347",
    "word": "ACCOMMODATE",
    "ipa": "əˈkɒmədeɪt",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Phòng họp mới của công ty đủ rộng để ACCOMMODATE khoảng ba mươi người tham dự buổi đào tạo nội bộ.",
    "translationHint": "Đáp ứng, cung cấp chỗ ở",
    "collocations": ["accommodate guests", "accommodate a request"],
    "upgradeModule": {
      "simpleSentence": "We will try to follow your special requests.",
      "targetSlot": "follow your special requests",
      "academicOptions": [
        { "text": "accommodate the needs", "nuance": "Đáp ứng các nhu cầu hoặc điều kiện cụ thể.", "formalityScore": 9 },
        { "text": "cater to", "nuance": "Phục vụ cho một nhóm đối tượng/nhu cầu riêng biệt.", "formalityScore": 8 },
        { "text": "oblige", "nuance": "Giúp đỡ/làm ơn để vừa lòng ai đó.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "tới", "relatedWords": [] },
      "root": { "text": "mod-", "meaning": "đo lường/chừng mực (measure - nghĩa là làm cho phù hợp với khuôn mẫu)", "relatedWords": [{ "word": "modify", "meaning": "sửa đổi" }, { "word": "moderate", "meaning": "vừa phải" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v348",
    "word": "DELIBERATE",
    "ipa": "dɪˈlɪbərət",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Cô ấy đưa ra quyết định một cách DELIBERATE, cân nhắc kỹ từng lựa chọn trước khi ký hợp đồng thuê nhà.",
    "translationHint": "Cố ý, thận trọng",
    "collocations": ["deliberate choice", "deliberate decision"],
    "upgradeModule": {
      "simpleSentence": "It was not an accident; he did it on purpose.",
      "targetSlot": "on purpose",
      "academicOptions": [
        { "text": "deliberate act", "nuance": "Hành động có tính toán và chủ đích rõ ràng.", "formalityScore": 9 },
        { "text": "intentional", "nuance": "Có chủ ý.", "formalityScore": 8 },
        { "text": "premeditated", "nuance": "Có tính toán/sắp đặt từ trước (thường dùng trong pháp lý).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "libra-", "meaning": "cái cân (balance - nghĩa là cân nhắc kỹ lưỡng trước khi làm)", "relatedWords": [{ "word": "equilibrium", "meaning": "sự cân bằng" }, { "word": "Libra", "meaning": "Cung Thiên Bình" }] }
    }
  },
  {
    "id": "v349",
    "word": "FINANCIAL",
    "ipa": "faɪˈnænʃl",
    "elo": 840,
    "level": "beginner",
    "scenario": "Trước khi vay tiền mua xe, bạn nên xem xét kỹ tình hình FINANCIAL của gia đình và khả năng trả nợ hằng tháng.",
    "translationHint": "Thuộc về tài chính",
    "collocations": ["financial planning", "financial situation"],
    "upgradeModule": {
      "simpleSentence": "The company is having money problems.",
      "targetSlot": "money",
      "academicOptions": [
        { "text": "financial difficulties", "nuance": "Khó khăn về mặt tài chính (nghe chuyên nghiệp hơn 'hết tiền').", "formalityScore": 9 },
        { "text": "fiscal", "nuance": "Thuộc về ngân sách nhà nước/tài khóa.", "formalityScore": 10 },
        { "text": "monetary", "nuance": "Thuộc về tiền tệ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fin-", "meaning": "kết thúc/thanh toán (end/payment - nghĩa là kết thúc một khoản nợ)", "relatedWords": [{ "word": "finish", "meaning": "kết thúc" }, { "word": "fine", "meaning": "tiền phạt (khoản tiền để kết thúc rắc rối)" }] },
      "suffix": { "text": "-cial", "meaning": "thuộc về", "relatedWords": [] }
    }
  },
  {
    "id": "v350",
    "word": "GENEROUS",
    "ipa": "ˈdʒenərəs",
    "elo": 835,
    "level": "beginner",
    "scenario": "Chị ấy GENEROUS chia sẻ bữa cơm với hàng xóm, nên cả khu phố đều quý mến và thường ghé nhà chơi.",
    "translationHint": "Hào phóng, rộng lượng",
    "collocations": ["generous gift", "generous donation"],
    "upgradeModule": {
      "simpleSentence": "He gave a very big tip to the waiter.",
      "targetSlot": "big",
      "academicOptions": [
        { "text": "generous contribution", "nuance": "Sự đóng góp hào phóng và đáng kể.", "formalityScore": 8 },
        { "text": "magnanimous", "nuance": "Hào hiệp, cao thượng (vượt lên trên cả sự hào phóng tiền bạc).", "formalityScore": 10 },
        { "text": "bountiful", "nuance": "Dồi dào, hậu hĩnh.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gener-", "meaning": "giống nòi/sinh ra (race/birth - nghĩa gốc là người thuộc dòng dõi quý tộc nên hào phóng)", "relatedWords": [{ "word": "generate", "meaning": "tạo ra" }, { "word": "general", "meaning": "chung/phổ quát (thuộc về cả dòng giống)" }] }
    }
  },
  {
    "id": "v351",
    "word": "IMMEDIATE",
    "ipa": "ɪˈmiːdiət",
    "elo": 845,
    "level": "beginner",
    "scenario": "Nếu thấy triệu chứng bất thường, bạn nên liên hệ phòng khám để được tư vấn IMMEDIATE thay vì chờ đợi.",
    "translationHint": "Ngay lập tức",
    "collocations": ["immediate action", "immediate response"],
    "upgradeModule": {
      "simpleSentence": "We need to take action right now.",
      "targetSlot": "right now",
      "academicOptions": [
        { "text": "immediate attention", "nuance": "Sự chú ý cần được thực hiện ngay lập tức.", "formalityScore": 8 },
        { "text": "instantaneous", "nuance": "Tức thời (thường dùng cho phản ứng vật lý/kỹ thuật).", "formalityScore": 9 },
        { "text": "prompt", "nuance": "Kịp thời, nhanh chóng đúng lúc.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "medi-", "meaning": "ở giữa (middle - nghĩa gốc là không có cái gì ngăn ở giữa, đến thẳng luôn)", "relatedWords": [{ "word": "medium", "meaning": "trung bình" }, { "word": "mediate", "meaning": "hòa giải (đứng giữa)" }] }
    }
  },
  {
    "id": "v352",
    "word": "KNOWLEDGEABLE",
    "ipa": "ˈnɒlɪdʒəbl",
    "elo": 950,
    "level": "intermediate",
    "scenario": "Người hướng dẫn tour rất KNOWLEDGEABLE về lịch sử phố cổ, giới thiệu từng ngôi nhà với nhiều câu chuyện thú vị.",
    "translationHint": "Am hiểu, có kiến thức rộng",
    "collocations": ["knowledgeable staff", "knowledgeable about history"],
    "upgradeModule": {
      "simpleSentence": "He knows a lot about computers.",
      "targetSlot": "knows a lot",
      "academicOptions": [
        { "text": "highly knowledgeable", "nuance": "Cực kỳ am hiểu và có kiến thức chuyên sâu.", "formalityScore": 8 },
        { "text": "erudite", "nuance": "Thông thái, uyên bác (thường do đọc sách nhiều).", "formalityScore": 10 },
        { "text": "well-informed", "nuance": "Nắm bắt thông tin tốt.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "know-", "meaning": "biết", "relatedWords": [] },
      "root2": { "text": "ledge/log-", "meaning": "lý lẽ/lời nói", "relatedWords": [] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v353",
    "word": "MOTIVATE",
    "ipa": "ˈməʊtɪveɪt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Mục tiêu nhỏ mỗi tuần giúp tôi MOTIVATE bản thân học tiếng Anh đều đặn, vì nhìn thấy tiến bộ của mình mỗi tuần khiến người ta vui.",
    "translationHint": "Thúc đẩy, tạo động lực",
    "collocations": ["motivate students", "motivate yourself"],
    "upgradeModule": {
      "simpleSentence": "The teacher tried to make the students want to learn.",
      "targetSlot": "make the students want to learn",
      "academicOptions": [
        { "text": "motivate the staff", "nuance": "Truyền cảm hứng và động lực cho nhân viên.", "formalityScore": 8 },
        { "text": "incentivize", "nuance": "Khuyến khích bằng phần thưởng hoặc lợi ích.", "formalityScore": 10 },
        { "text": "inspire", "nuance": "Truyền cảm hứng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mot-", "meaning": "di chuyển (to move)", "relatedWords": [{ "word": "motion", "meaning": "chuyển động" }, { "word": "motor", "meaning": "động cơ" }, { "word": "remote", "meaning": "xa xôi (di chuyển ra xa)" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v354",
    "word": "NEGATIVE",
    "ipa": "ˈneɡətɪv",
    "elo": 810,
    "level": "beginner",
    "scenario": "Đừng để những bình luận NEGATIVE trên mạng làm bạn mất tự tin, hãy tập trung vào điều bạn đã làm được.",
    "translationHint": "Tiêu cực",
    "collocations": ["negative feedback", "negative comments"],
    "upgradeModule": {
      "simpleSentence": "The feedback from the customers was bad.",
      "targetSlot": "bad",
      "academicOptions": [
        { "text": "negative feedback", "nuance": "Phản hồi tiêu cực, không hài lòng.", "formalityScore": 8 },
        { "text": "adverse", "nuance": "Bất lợi, có hại (thường dùng cho tác dụng phụ hoặc điều kiện thời tiết).", "formalityScore": 10 },
        { "text": "pessimistic", "nuance": "Bi quan.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "neg-", "meaning": "không (no/not)", "relatedWords": [{ "word": "negate", "meaning": "phủ định" }, { "word": "negligent", "meaning": "cẩu thả (không quan tâm)" }] },
      "suffix": { "text": "-ive", "meaning": "tính chất", "relatedWords": [] }
    }
  },
  {
    "id": "v355",
    "word": "QUALITY",
    "ipa": "ˈkwɒləti",
    "elo": 805,
    "level": "beginner",
    "scenario": "Chiếc áo khoác này có QUALITY tốt, vải dày và đường may chắc chắn, giá lại hợp lý so với mặt bằng chung.",
    "translationHint": "Chất lượng",
    "collocations": ["high quality", "good quality"],
    "upgradeModule": {
      "simpleSentence": "The food in this restaurant is very good.",
      "targetSlot": "very good",
      "academicOptions": [
        { "text": "superior quality", "nuance": "Chất lượng vượt trội, cao cấp.", "formalityScore": 9 },
        { "text": "premium", "nuance": "Hạng sang, chất lượng cao đi kèm giá cao.", "formalityScore": 8 },
        { "text": "excellence", "nuance": "Sự xuất sắc, ưu tú.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "như thế nào (of what sort)", "relatedWords": [{ "word": "qualify", "meaning": "đủ tiêu chuẩn (xác định chất lượng)" }] }
    }
  },
  {
    "id": "v356",
    "word": "REASONABLE",
    "ipa": "ˈriːznəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Giá phòng trọ ở khu này khá REASONABLE, nằm gần trường và có chỗ để xe, nên nhiều sinh viên chọn thuê.",
    "translationHint": "Hợp lý, phải chăng",
    "collocations": ["reasonable price", "reasonable request"],
    "upgradeModule": {
      "simpleSentence": "The price of the house is fair.",
      "targetSlot": "fair",
      "academicOptions": [
        { "text": "reasonable request", "nuance": "Một yêu cầu hợp tình hợp lý.", "formalityScore": 8 },
        { "text": "justifiable", "nuance": "Chính đáng, có thể biện minh được.", "formalityScore": 10 },
        { "text": "affordable", "nuance": "Giá cả phải chăng (vừa túi tiền).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "reason-", "meaning": "lý trí/tính toán (to calculate/reckon)", "relatedWords": [{ "word": "rational", "meaning": "hợp lý" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v357",
    "word": "ULTIMATE",
    "ipa": "ˈʌltɪmət",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Mục tiêu ULTIMATE của tôi là làm việc ở một công ty quốc tế, nhưng trước mắt phải tích lũy đủ kinh nghiệm.",
    "translationHint": "Cuối cùng, tối thượng",
    "collocations": ["ultimate goal", "ultimate decision"],
    "upgradeModule": {
      "simpleSentence": "What is the final goal of your project?",
      "targetSlot": "final",
      "academicOptions": [
        { "text": "ultimate objective", "nuance": "Mục tiêu cuối cùng và quan trọng nhất.", "formalityScore": 9 },
        { "text": "definitive", "nuance": "Dứt khoát, mang tính kết luận cuối cùng.", "formalityScore": 10 },
        { "text": "paramount", "nuance": "Tối cao, quan trọng hơn tất cả.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ultim-", "meaning": "xa nhất/cuối cùng (last/farthest)", "relatedWords": [{ "word": "ultimatum", "meaning": "tối hậu thư" }, { "word": "ultra", "meaning": "vượt quá/cực đoan" }] }
    }
  },
  {
    "id": "v358",
    "word": "VAGUE",
    "ipa": "veɪɡ",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Hướng dẫn trong email khá VAGUE, không nói rõ hạn nộp bài và cách nộp, nên tôi phải hỏi lại cô giáo.",
    "translationHint": "Mơ hồ, mập mờ",
    "collocations": ["vague answer", "vague instructions"],
    "upgradeModule": {
      "simpleSentence": "The instructions were not clear.",
      "targetSlot": "not clear",
      "academicOptions": [
        { "text": "vague description", "nuance": "Sự mô tả lờ mờ, thiếu chi tiết.", "formalityScore": 8 },
        { "text": "ambiguous", "nuance": "Mơ hồ, có thể hiểu theo nhiều nghĩa.", "formalityScore": 10 },
        { "text": "obscure", "nuance": "Tối nghĩa, khó hiểu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vagus-", "meaning": "lang thang (wandering - nghĩa gốc là ý nghĩa 'đi lang thang' không tập trung vào một điểm)", "relatedWords": [{ "word": "vagrant", "meaning": "người sống lang thang" }, { "word": "extravagant", "meaning": "phung phí (đi quá giới hạn)" }] }
    }
  },
  {
    "id": "v359",
    "word": "DEPENDABLE",
    "ipa": "dɪˈpendəbl",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Anh Minh là đồng nghiệp DEPENDABLE, việc đã nhận thì luôn hoàn thành đúng hạn và báo trước nếu có vấn đề.",
    "translationHint": "Đáng tin cậy",
    "collocations": ["dependable friend", "dependable service"],
    "upgradeModule": {
      "simpleSentence": "He is a person you can trust.",
      "targetSlot": "person you can trust",
      "academicOptions": [
        { "text": "dependable ally", "nuance": "Một đồng minh đáng tin cậy.", "formalityScore": 9 },
        { "text": "reliable", "nuance": "Đáng tin (thông dụng).", "formalityScore": 7 },
        { "text": "steadfast", "nuance": "Kiên định, không lay chuyển.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống", "relatedWords": [] },
      "root": { "text": "pend-", "meaning": "treo (to hang - nghĩa gốc là treo/dựa dẫm vào cái gì đó)", "relatedWords": [{ "word": "pendant", "meaning": "mặt dây chuyền" }, { "word": "suspend", "meaning": "đình chỉ/treo lên" }, { "word": "appendix", "meaning": "phụ lục (treo thêm vào)" }] }
    }
  },
  {
    "id": "v360",
    "word": "EFFECTIVE",
    "ipa": "ɪˈfektɪv",
    "elo": 850,
    "level": "beginner",
    "scenario": "Pha một cốc nước ấm với mật ong là cách EFFECTIVE để dịu cổ họng khi phải nói nhiều trong ngày.",
    "translationHint": "Hiệu quả",
    "collocations": ["effective method", "effective solution"],
    "upgradeModule": {
      "simpleSentence": "This medicine is good at treating the flu.",
      "targetSlot": "good at treating",
      "academicOptions": [
        { "text": "highly effective", "nuance": "Đạt được hiệu quả mong muốn một cách rõ rệt.", "formalityScore": 8 },
        { "text": "efficacious", "nuance": "Có hiệu lực (thường dùng trong y tế/thuốc).", "formalityScore": 10 },
        { "text": "potent", "nuance": "Mạnh mẽ, có tác động lớn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex/ef-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "fic-", "meaning": "làm (to make - nghĩa là làm ra được kết quả bên ngoài)", "relatedWords": [{ "word": "efficient", "meaning": "năng suất" }, { "word": "fiction", "meaning": "hư cấu" }] }
    }
  },
  {
    "id": "v361",
    "word": "APPROPRIATE",
    "ipa": "əˈprəʊpriət",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Trước khi đi phỏng vấn, chị hỏi bạn xem bộ đồ này có APPROPRIATE cho môi trường công sở không.",
    "translationHint": "Phù hợp, thích hợp",
    "collocations": ["appropriate clothing", "an appropriate choice"],
    "upgradeModule": {
      "simpleSentence": "Is this formal dress right for the party?",
      "targetSlot": "right",
      "academicOptions": [
        { "text": "appropriate attire", "nuance": "Trang phục phù hợp với hoàn cảnh/nghi thức.", "formalityScore": 9 },
        { "text": "fitting", "nuance": "Xứng đáng, vừa vặn với tình huống.", "formalityScore": 7 },
        { "text": "apt", "nuance": "Thích hợp, khéo léo (apt remark).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ap-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "proprius-", "meaning": "riêng biệt/đặc hữu (one's own)", "relatedWords": [{ "word": "property", "meaning": "tài sản/thuộc tính" }, { "word": "proper", "meaning": "đúng mực" }, { "word": "proprietor", "meaning": "chủ sở hữu" }] }
    }
  },
  {
    "id": "v362",
    "word": "BEHAVE",
    "ipa": "bɪˈheɪv",
    "elo": 820,
    "level": "beginner",
    "scenario": "Khi đến thăm gia đình bạn gái, anh nên BEHAVE lịch sự, nói năng nhẹ nhàng và giữ phép tắc.",
    "translationHint": "Cư xử, ăn ở",
    "collocations": ["behave politely", "behave well at work"],
    "upgradeModule": {
      "simpleSentence": "The children acted very well during the trip.",
      "targetSlot": "acted",
      "academicOptions": [
        { "text": "behave professionally", "nuance": "Hành xử một cách chuyên nghiệp.", "formalityScore": 8 },
        { "text": "conduct oneself", "nuance": "Cách một người tự dẫn dắt/thể hiện bản thân (rất trang trọng).", "formalityScore": 10 },
        { "text": "comport", "nuance": "Cư xử phù hợp với địa vị/hoàn cảnh.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "be-", "meaning": "hoàn toàn/xung quanh", "relatedWords": [] },
      "root": { "text": "have-", "meaning": "có/giữ (to have - nghĩa gốc là 'tự giữ mình')", "relatedWords": [{ "word": "habit", "meaning": "thói quen (thứ mình giữ)" }] }
    }
  },
  {
    "id": "v363",
    "word": "COINCIDENCE",
    "ipa": "kəʊˈɪnsɪdəns",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Hai người cùng học một trường đại học, cùng sinh vào tháng 5 và cùng thích bóng đá, đúng là một COINCIDENCE thú vị.",
    "translationHint": "Sự trùng hợp ngẫu nhiên",
    "collocations": ["lucky coincidence", "pure coincidence"],
    "upgradeModule": {
      "simpleSentence": "It was just a chance that we met at the airport.",
      "targetSlot": "chance",
      "academicOptions": [
        { "text": "remarkable coincidence", "nuance": "Một sự trùng hợp đáng chú ý.", "formalityScore": 8 },
        { "text": "fluke", "nuance": "Sự may mắn/trùng hợp ngẫu nhiên (thông dụng).", "formalityScore": 5 },
        { "text": "serendipity", "nuance": "Sự tình cờ may mắn tìm được thứ quý giá.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau", "relatedWords": [] },
      "prefix2": { "text": "in-", "meaning": "vào/trên", "relatedWords": [] },
      "root": { "text": "cad/cid-", "meaning": "rơi (to fall - nghĩa là các sự kiện 'rơi vào nhau' cùng lúc)", "relatedWords": [{ "word": "accident", "meaning": "tai nạn (rơi vào bất ngờ)" }, { "word": "incident", "meaning": "sự cố" }, { "word": "deciduous", "meaning": "rụng lá (rơi xuống)" }] }
    }
  },
  {
    "id": "v364",
    "word": "DETERMINED",
    "ipa": "dɪˈtɜːmɪnd",
    "elo": 880,
    "level": "beginner",
    "scenario": "Sau lần thi trượt đầu tiên, Lan DETERMINED học thêm mỗi tối để đạt điểm cao trong kỳ thi tiếp theo.",
    "translationHint": "Quyết tâm, kiên quyết",
    "collocations": ["determined to succeed", "a determined student"],
    "upgradeModule": {
      "simpleSentence": "He is very firm about finishing the marathon.",
      "targetSlot": "firm",
      "academicOptions": [
        { "text": "resolute", "nuance": "Kiên định, không hề nao núng trước khó khăn.", "formalityScore": 9 },
        { "text": "dogged", "nuance": "Lỳ lợm, bền bỉ (như chó săn).", "formalityScore": 8 },
        { "text": "steadfast", "nuance": "Trung thành và kiên định.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "termin-", "meaning": "giới hạn/ranh giới (limit/end - nghĩa là đặt ra ranh giới cuối cùng, không thay đổi)", "relatedWords": [{ "word": "terminal", "meaning": "nhà ga cuối/cuối cùng" }, { "word": "terminate", "meaning": "chấm dứt" }, { "word": "exterminate", "meaning": "hủy diệt (đưa ra khỏi ranh giới)" }] }
    }
  },
  {
    "id": "v365",
    "word": "ENCOURAGE",
    "ipa": "ɪnˈkʌrɪdʒ",
    "elo": 860,
    "level": "beginner",
    "scenario": "Khi em muốn học vẽ, cô giáo luôn ENCOURAGE em luyện tập mỗi ngày và góp ý nhẹ nhàng khi cần.",
    "translationHint": "Khuyến khích, động viên",
    "collocations": ["encourage students", "encourage someone to try"],
    "upgradeModule": {
      "simpleSentence": "The boss told me to keep working hard.",
      "targetSlot": "told me to keep",
      "academicOptions": [
        { "text": "encourage growth", "nuance": "Thúc đẩy sự tăng trưởng.", "formalityScore": 8 },
        { "text": "incentivize", "nuance": "Khuyến khích bằng lợi ích/phần thưởng.", "formalityScore": 10 },
        { "text": "foster", "nuance": "Nuôi dưỡng, thúc đẩy (thường dùng cho kỹ năng/môi trường).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "en-", "meaning": "làm cho/vào trong", "relatedWords": [] },
      "root": { "text": "cour/cor-", "meaning": "trái tim (heart - nghĩa là truyền thêm 'tim'/sức mạnh cho ai đó)", "relatedWords": [{ "word": "core", "meaning": "cốt lõi" }, { "word": "cordial", "meaning": "thân ái (từ tận trái tim)" }, { "word": "courage", "meaning": "dũng cảm" }] }
    }
  },
  {
    "id": "v366",
    "word": "FAMILIAR",
    "ipa": "fəˈmɪliə(r)",
    "elo": 810,
    "level": "beginner",
    "scenario": "Vừa bước vào thư viện, em thấy mùi giấy cũ rất FAMILIAR, giống như những buổi chiều học bài ở trường cũ.",
    "translationHint": "Quen thuộc",
    "collocations": ["a familiar face", "familiar with the topic"],
    "upgradeModule": {
      "simpleSentence": "I know this place very well.",
      "targetSlot": "know this place very well",
      "academicOptions": [
        { "text": "intimately familiar with", "nuance": "Cực kỳ am tường, hiểu rõ như lòng bàn tay.", "formalityScore": 9 },
        { "text": "acquainted with", "nuance": "Quen biết, có biết qua (mức độ thấp hơn).", "formalityScore": 8 },
        { "text": "conversant with", "nuance": "Thông thạo, có thể nói chuyện sâu về vấn đề đó.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "famil-", "meaning": "gia đình (family - nghĩa là quen thuộc như người trong nhà)", "relatedWords": [{ "word": "family", "meaning": "gia đình" }, { "word": "familiarity", "meaning": "sự thân thuộc" }] }
    }
  },
  {
    "id": "v367",
    "word": "HINDER",
    "ipa": "ˈhɪndə(r)",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Tiếng ồn từ công trường bên cạnh HINDER việc học của tôi, nên tôi phải chuyển sang học ở thư viện.",
    "translationHint": "Cản trở, kìm hãm",
    "collocations": ["hinder progress", "hinder the process"],
    "upgradeModule": {
      "simpleSentence": "The noise made it hard to study.",
      "targetSlot": "made it hard",
      "academicOptions": [
        { "text": "hinder the process", "nuance": "Làm chậm hoặc gây khó khăn cho tiến trình.", "formalityScore": 8 },
        { "text": "impede", "nuance": "Làm trì trệ (thường dùng cho giao thông/quy trình).", "formalityScore": 10 },
        { "text": "obstruct", "nuance": "Gây tắc nghẽn, chặn đường hoàn toàn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hind-", "meaning": "phía sau (behind - nghĩa là giữ ai đó lại phía sau)", "relatedWords": [{ "word": "behind", "meaning": "phía sau" }, { "word": "hind", "meaning": "chân sau (động vật)" }] }
    }
  },
  {
    "id": "v368",
    "word": "IMITATE",
    "ipa": "ˈɪmɪteɪt",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Trong lớp luyện phát âm, nhiều bạn thường IMITATE giọng của giáo viên để nói tiếng Anh chuẩn hơn.",
    "translationHint": "Bắt chước, nhại lại",
    "collocations": ["imitate a native speaker", "imitate the accent"],
    "upgradeModule": {
      "simpleSentence": "He tried to copy the style of the famous artist.",
      "targetSlot": "copy",
      "academicOptions": [
        { "text": "emulate", "nuance": "Bắt chước để noi gương và cố gắng đạt được thành tựu tương tự.", "formalityScore": 9 },
        { "text": "mimic", "nuance": "Nhại lại (thường mang tính giải trí hoặc châm chọc).", "formalityScore": 6 },
        { "text": "replicate", "nuance": "Tái tạo, sao chép chính xác (trong thí nghiệm/sản xuất).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "imag-", "meaning": "hình ảnh (image/likeness)", "relatedWords": [{ "word": "image", "meaning": "hình ảnh" }, { "word": "imagination", "meaning": "tưởng tượng" }] },
      "suffix": { "text": "-ate", "meaning": "động từ", "relatedWords": [] }
    }
  },
  {
    "id": "v369",
    "word": "JEALOUS",
    "ipa": "ˈdʒeləs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Thấy bạn thân được thăng chức, Minh có chút JEALOUS, nhưng anh vẫn chúc mừng bạn một cách chân thành.",
    "translationHint": "Ghen tị, ghen tuông",
    "collocations": ["feel jealous of", "jealous of someone's success"],
    "upgradeModule": {
      "simpleSentence": "He was angry because his friend got a new car.",
      "targetSlot": "angry",
      "academicOptions": [
        { "text": "envious of", "nuance": "Thèm muốn thứ người khác có (jealous thường kèm cảm giác bảo vệ thứ mình có).", "formalityScore": 8 },
        { "text": "resentful", "nuance": "Bực bội, uất ức vì cảm thấy bất công.", "formalityScore": 9 },
        { "text": "green-eyed", "nuance": "Mắt xanh vì ghen tị (thành ngữ).", "formalityScore": 5 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "zelos-", "meaning": "nhiệt huyết (zeal - nghĩa gốc là sự nhiệt thành quá mức dẫn đến ghen tị)", "relatedWords": [{ "word": "zeal", "meaning": "lòng nhiệt thành" }, { "word": "zealous", "meaning": "hăng hái" }, { "word": "zealot", "meaning": "người cuồng tín" }] }
    }
  },
  {
    "id": "v370",
    "word": "LIMIT",
    "ipa": "ˈlɪmɪt",
    "elo": 815,
    "level": "beginner",
    "scenario": "Thẻ tín dụng của tôi có LIMIT một triệu đồng mỗi tháng, nên tôi luôn cố gắng kiểm soát chi tiêu.",
    "translationHint": "Giới hạn, hạn mức",
    "collocations": ["set a limit", "credit limit"],
    "upgradeModule": {
      "simpleSentence": "We need to stop the amount of sugar we eat.",
      "targetSlot": "stop the amount of",
      "academicOptions": [
        { "text": "curtail consumption", "nuance": "Cắt giảm sự tiêu thụ (rất trang trọng).", "formalityScore": 10 },
        { "text": "restrict", "nuance": "Hạn chế, thắt chặt (theo quy định).", "formalityScore": 8 },
        { "text": "cap", "nuance": "Đặt mức trần (thường dùng cho chi phí/ngân sách).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "limin-", "meaning": "ngưỡng cửa/ranh giới (threshold)", "relatedWords": [{ "word": "eliminate", "meaning": "loại bỏ (đưa ra khỏi ngưỡng)" }, { "word": "subliminal", "meaning": "dưới ngưỡng nhận thức" }] }
    }
  },
  {
    "id": "v371",
    "word": "NOTICE",
    "ipa": "ˈnəʊtɪs",
    "elo": 810,
    "level": "beginner",
    "scenario": "Mãi đến khi ra khỏi quán, tôi mới NOTICE là mình quên mang theo ví ở bàn ăn.",
    "translationHint": "Để ý thấy, nhận ra",
    "collocations": ["notice a mistake", "notice the change"],
    "upgradeModule": {
      "simpleSentence": "Did you see the small change in the room?",
      "targetSlot": "see",
      "academicOptions": [
        { "text": "observe the discrepancy", "nuance": "Quan sát thấy sự khác biệt/sai lệch.", "formalityScore": 9 },
        { "text": "perceive", "nuance": "Nhận thức/cảm nhận được.", "formalityScore": 10 },
        { "text": "detect", "nuance": "Dò tìm/phát hiện ra (thường là thứ khó thấy).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "not-", "meaning": "biết/đánh dấu (to know/mark)", "relatedWords": [{ "word": "note", "meaning": "ghi chú" }, { "word": "notable", "meaning": "đáng chú ý" }, { "word": "notorious", "meaning": "khét tiếng" }] }
    }
  },
  {
    "id": "v372",
    "word": "PATIENT",
    "ipa": "ˈpeɪʃnt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Cô giáo rất PATIENT khi giải thích lại bài toán cho cả lớp, dù có em hỏi đi hỏi lại nhiều lần.",
    "translationHint": "Kiên nhẫn",
    "collocations": ["be patient with", "a patient teacher"],
    "upgradeModule": {
      "simpleSentence": "You have to wait for the results.",
      "targetSlot": "wait",
      "academicOptions": [
        { "text": "be patient with", "nuance": "Kiên nhẫn với ai đó/việc gì đó.", "formalityScore": 7 },
        { "text": "forbearing", "nuance": "Chịu đựng, bao dung (rất trang trọng).", "formalityScore": 10 },
        { "text": "uncomplaining", "nuance": "Không than phiền, cam chịu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pas/path-", "meaning": "chịu đựng/cảm xúc (to suffer/feel)", "relatedWords": [{ "word": "passion", "meaning": "đam mê (nghĩa gốc là chịu khổ vì yêu)" }, { "word": "passive", "meaning": "bị động" }, { "word": "sympathy", "meaning": "đồng cảm" }] }
    }
  },
  {
    "id": "v373",
    "word": "QUARREL",
    "ipa": "ˈkwɒrəl",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Hai anh em QUARREL về việc ai sẽ rửa chén tối nay, cuối cùng cả hai đều phải làm chung.",
    "translationHint": "Cãi vã, tranh chấp",
    "collocations": ["quarrel with a friend", "quarrel over money"],
    "upgradeModule": {
      "simpleSentence": "The couple had a small fight about money.",
      "targetSlot": "fight",
      "academicOptions": [
        { "text": "domestic quarrel", "nuance": "Cuộc cãi vã trong gia đình.", "formalityScore": 8 },
        { "text": "altercation", "nuance": "Cuộc đấu khẩu ồn ào (thường ở nơi công cộng).", "formalityScore": 10 },
        { "text": "dispute", "nuance": "Tranh chấp (thường về lý lẽ/pháp lý).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "queri-", "meaning": "phàn nàn (to complain)", "relatedWords": [{ "word": "querulous", "meaning": "hay phàn nàn/cáu kỉnh" }] }
    }
  },
  {
    "id": "v374",
    "word": "STUBBORN",
    "ipa": "ˈstʌbən",
    "elo": 860,
    "level": "beginner",
    "scenario": "Dù bác sĩ đã khuyên nhiều lần, bác vẫn STUBBORN không chịu đi khám sức khỏe định kỳ.",
    "translationHint": "Bướng bỉnh, lỳ lợm",
    "collocations": ["stubborn habit", "stubborn attitude"],
    "upgradeModule": {
      "simpleSentence": "He refuses to change his mind.",
      "targetSlot": "refuses to change his mind",
      "academicOptions": [
        { "text": "stubbornly refuse", "nuance": "Từ chối một cách bướng bỉnh.", "formalityScore": 7 },
        { "text": "obstinate", "nuance": "Ngoan cố, khó bảo (mức độ nặng hơn).", "formalityScore": 9 },
        { "text": "intransigent", "nuance": "Cứng nhắc, không chịu thỏa hiệp.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "stub-", "meaning": "gốc cây (gốc từ 'stub' - cứng và khó nhổ như gốc cây)", "relatedWords": [{ "word": "stub", "meaning": "mẩu (thuốc lá/vé)" }] }
    }
  },
  {
    "id": "v375",
    "word": "TEMPORARY",
    "ipa": "ˈtemprəri",
    "elo": 870,
    "level": "beginner",
    "scenario": "Vì sửa nhà nên cả gia đình chuyển sang ở nhà bà ngoại trong một thời gian TEMPORARY.",
    "translationHint": "Tạm thời",
    "collocations": ["temporary job", "temporary solution"],
    "upgradeModule": {
      "simpleSentence": "This is a short-term solution.",
      "targetSlot": "short-term",
      "academicOptions": [
        { "text": "temporary measure", "nuance": "Biện pháp tạm thời.", "formalityScore": 8 },
        { "text": "transient", "nuance": "Thoáng qua, ngắn ngủi.", "formalityScore": 10 },
        { "text": "provisional", "nuance": "Tạm thời (chờ thay thế bằng cái chính thức).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "temp-", "meaning": "thời gian (time)", "relatedWords": [{ "word": "temple", "meaning": "thái dương (nơi đo thời gian/tuổi tác)" }, { "word": "tempo", "meaning": "nhịp độ" }, { "word": "contemporary", "meaning": "đương đại (cùng thời gian)" }] }
    }
  },
  {
    "id": "v376",
    "word": "URGENT",
    "ipa": "ˈɜːdʒənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Sếp gửi tin nhắn báo có việc URGENT cần xử lý trước 9 giờ sáng, nên tôi phải đến văn phòng sớm.",
    "translationHint": "Khẩn cấp",
    "collocations": ["urgent matter", "urgent request"],
    "upgradeModule": {
      "simpleSentence": "We need to fix this problem very soon.",
      "targetSlot": "very soon",
      "academicOptions": [
        { "text": "urgent matter", "nuance": "Vấn đề cấp bách cần xử lý ngay.", "formalityScore": 8 },
        { "text": "pressing issue", "nuance": "Vấn đề nhức nhối/cấp thiết.", "formalityScore": 9 },
        { "text": "imperative", "nuance": "Bắt buộc, khẩn thiết yếu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "urg-", "meaning": "thúc đẩy/ép (to press/drive)", "relatedWords": [{ "word": "urge", "meaning": "thúc giục" }] }
    }
  },
  {
    "id": "v377",
    "word": "WILLING",
    "ipa": "ˈwɪlɪŋ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Nếu bạn cần giúp chuyển nhà, tôi rất WILLING đến sớm để khiêng đồ và dọn dẹp cùng bạn.",
    "translationHint": "Sẵn lòng, tự nguyện",
    "collocations": ["willing to help", "be willing to compromise"],
    "upgradeModule": {
      "simpleSentence": "He is ready to help his neighbors.",
      "targetSlot": "ready",
      "academicOptions": [
        { "text": "willingness to cooperate", "nuance": "Sự sẵn lòng hợp tác.", "formalityScore": 8 },
        { "text": "amenable", "nuance": "Dễ bảo, sẵn lòng tuân theo.", "formalityScore": 10 },
        { "text": "inclined", "nuance": "Có xu hướng/muốn làm gì đó.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "will-", "meaning": "ý muốn (wish/will)", "relatedWords": [{ "word": "willpower", "meaning": "nghị lực" }] }
    }
  },
  {
    "id": "v378",
    "word": "ACCURATE",
    "ipa": "ˈækjərət",
    "elo": 880,
    "level": "beginner",
    "scenario": "Trước khi nộp báo cáo, nhóm cần kiểm tra lại số liệu để chắc chắn thông tin ACCURATE và đầy đủ.",
    "translationHint": "Chính xác",
    "collocations": ["accurate information", "accurate measurement"],
    "upgradeModule": {
      "simpleSentence": "The map is very correct.",
      "targetSlot": "correct",
      "academicOptions": [
        { "text": "highly accurate", "nuance": "Chính xác cao.", "formalityScore": 8 },
        { "text": "precise", "nuance": "Tỉ mỉ, chính xác tuyệt đối.", "formalityScore": 10 },
        { "text": "exact", "nuance": "Chuẩn xác.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ac-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "cur-", "meaning": "chăm sóc (care - nghĩa gốc là được làm với sự chăm sóc kỹ lưỡng)", "relatedWords": [{ "word": "cure", "meaning": "chữa trị" }, { "word": "curator", "meaning": "người quản lý bảo tàng" }, { "word": "secure", "meaning": "an toàn (không lo lắng)" }] }
    }
  },
  {
    "id": "v379",
    "word": "BELIEVABLE",
    "ipa": "bɪˈliːvəbl",
    "elo": 815,
    "level": "beginner",
    "scenario": "Lý do bạn đưa ra để xin nghỉ học nghe không BELIEVABLE lắm, giáo viên có thể sẽ hỏi thêm.",
    "translationHint": "Có thể tin được",
    "collocations": ["believable story", "sound believable"],
    "upgradeModule": {
      "simpleSentence": "His excuse sounds like it could be true.",
      "targetSlot": "sounds like it could be true",
      "academicOptions": [
        { "text": "plausible explanation", "nuance": "Lời giải thích hợp lý, đáng tin.", "formalityScore": 9 },
        { "text": "credible", "nuance": "Đáng tin cậy.", "formalityScore": 10 },
        { "text": "convincing", "nuance": "Có sức thuyết phục.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "believe-", "meaning": "tin tưởng/yêu quý (trust/love)", "relatedWords": [{ "word": "belief", "meaning": "niềm tin" }] },
      "suffix": { "text": "-able", "meaning": "có thể", "relatedWords": [] }
    }
  },
  {
    "id": "v380",
    "word": "CONVENIENT",
    "ipa": "kənˈviːniənt",
    "elo": 820,
    "level": "beginner",
    "scenario": "Ứng dụng đặt đồ ăn này rất CONVENIENT vì tôi chỉ cần vài bước là có thể thanh toán và theo dõi đơn hàng.",
    "translationHint": "Tiện lợi",
    "collocations": ["convenient location", "a convenient time"],
    "upgradeModule": {
      "simpleSentence": "The location of the hotel is very good for tourists.",
      "targetSlot": "good",
      "academicOptions": [
        { "text": "conveniently located", "nuance": "Vị trí thuận tiện.", "formalityScore": 8 },
        { "text": "advantageous", "nuance": "Có lợi thế.", "formalityScore": 10 },
        { "text": "expedient", "nuance": "Tiện lợi (thường mang tính thực dụng/nhất thời).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "ven-", "meaning": "đến (to come - nghĩa là các thứ 'đến cùng nhau' một cách hợp lý)", "relatedWords": [{ "word": "event", "meaning": "sự kiện" }, { "word": "prevent", "meaning": "ngăn chặn" }, { "word": "venue", "meaning": "địa điểm" }] }
    }
  },
  {
    "id": "v381",
    "word": "DEPENDABLE",
    "ipa": "dɪˈpendəbl",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Trong nhóm đi phượt, Hải là người DEPENDABLE nhất vì lúc nào anh cũng đúng giờ và lo chu đáo mọi việc.",
    "translationHint": "Đáng tin cậy",
    "collocations": ["dependable friend", "dependable service"],
    "upgradeModule": {
      "simpleSentence": "My car is old but I can trust it.",
      "targetSlot": "I can trust it",
      "academicOptions": [
        { "text": "highly dependable", "nuance": "Cực kỳ đáng tin cậy.", "formalityScore": 8 },
        { "text": "reliable", "nuance": "Đáng tin (thông dụng).", "formalityScore": 7 },
        { "text": "steadfast", "nuance": "Kiên định, không thay đổi.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống/từ", "relatedWords": [] },
      "root": { "text": "pend-", "meaning": "treo (to hang - nghĩa gốc là treo mình/dựa dẫm vào cái gì đó)", "relatedWords": [{ "word": "pendant", "meaning": "mặt dây chuyền" }, { "word": "suspend", "meaning": "đình chỉ/treo lên" }] }
    }
  },
  {
    "id": "v382",
    "word": "EFFECTIVE",
    "ipa": "ɪˈfektɪv",
    "elo": 850,
    "level": "beginner",
    "scenario": "Học từ vựng bằng thẻ ghi nhớ mỗi ngày là phương pháp EFFECTIVE, nhất là khi bạn ôn lại đều đặn.",
    "translationHint": "Hiệu quả",
    "collocations": ["effective method", "highly effective"],
    "upgradeModule": {
      "simpleSentence": "The new law is working well to reduce crime.",
      "targetSlot": "working well",
      "academicOptions": [
        { "text": "highly effective", "nuance": "Đạt được hiệu quả mong muốn rõ rệt.", "formalityScore": 8 },
        { "text": "efficacious", "nuance": "Có hiệu lực (thường dùng cho thuốc).", "formalityScore": 10 },
        { "text": "potent", "nuance": "Mạnh mẽ, có tác động lớn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex/ef-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "fic-", "meaning": "làm (to make - nghĩa là làm ra kết quả thực tế bên ngoài)", "relatedWords": [{ "word": "fiction", "meaning": "hư cấu" }, { "word": "sacrifice", "meaning": "hy sinh" }] }
    }
  },
  {
    "id": "v383",
    "word": "GRATEFUL",
    "ipa": "ˈɡreɪtfl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Tôi rất GRATEFUL khi cô giáo dành thời gian chấm lại bài giúp tôi, cảm ơn cô rất nhiều.",
    "translationHint": "Biết ơn",
    "collocations": ["grateful for your help", "feel grateful"],
    "upgradeModule": {
      "simpleSentence": "I am very thankful for your help.",
      "targetSlot": "thankful",
      "academicOptions": [
        { "text": "deeply grateful", "nuance": "Biết ơn sâu sắc.", "formalityScore": 8 },
        { "text": "indebted to", "nuance": "Mắc nợ/biết ơn ai đó (rất trang trọng).", "formalityScore": 10 },
        { "text": "appreciative", "nuance": "Biết trân trọng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "grat-", "meaning": "lòng tốt/miễn phí (pleasing/free)", "relatedWords": [{ "word": "gratitude", "meaning": "lòng biết ơn" }, { "word": "gratuitous", "meaning": "miễn phí/vô lý" }, { "word": "congratulate", "meaning": "chúc mừng" }] }
    }
  },
  {
    "id": "v384",
    "word": "HONEST",
    "ipa": "ˈɒnɪst",
    "elo": 810,
    "level": "beginner",
    "scenario": "Bạn có thể HONEST cho tôi biết ý kiến về bản thuyết trình này không? Góp ý thẳng thắn sẽ giúp tôi tiến bộ.",
    "translationHint": "Thành thật, chân thật",
    "collocations": ["honest opinion", "an honest answer"],
    "upgradeModule": {
      "simpleSentence": "He gave a very true answer.",
      "targetSlot": "true",
      "academicOptions": [
        { "text": "candid", "nuance": "Thẳng thắn, không che giấu.", "formalityScore": 9 },
        { "text": "forthright", "nuance": "Bộc trực, ngay thẳng.", "formalityScore": 10 },
        { "text": "sincere", "nuance": "Chân thành.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "honos-", "meaning": "danh dự (honor)", "relatedWords": [{ "word": "honor", "meaning": "danh dự" }, { "word": "honorary", "meaning": "danh dự (chức danh)" }] }
    }
  },
  {
    "id": "v385",
    "word": "IGNORE",
    "ipa": "ɪɡˈnɔː(r)",
    "elo": 820,
    "level": "beginner",
    "scenario": "Khi có người bình luận tiêu cực trên mạng, bạn nên IGNORE và tập trung vào việc học của mình.",
    "translationHint": "Phớt lờ, lờ đi",
    "collocations": ["ignore the comments", "ignore warning signs"],
    "upgradeModule": {
      "simpleSentence": "Don't pay attention to his mean comments.",
      "targetSlot": "Don't pay attention to",
      "academicOptions": [
        { "text": "disregard", "nuance": "Coi thường, không thèm để ý.", "formalityScore": 9 },
        { "text": "overlook", "nuance": "Vô tình bỏ qua.", "formalityScore": 8 },
        { "text": "neglect", "nuance": "Bỏ bê (thường dùng cho nhiệm vụ/trách nhiệm).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in/ig-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "gnor/gno-", "meaning": "biết (to know - nghĩa là 'không muốn biết')", "relatedWords": [{ "word": "know", "meaning": "biết" }, { "word": "agnostic", "meaning": "người theo thuyết bất khả tri" }, { "word": "recognize", "meaning": "nhận ra" }] }
    }
  },
  {
    "id": "v386",
    "word": "INTENTION",
    "ipa": "ɪnˈtenʃn",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Tôi hiểu INTENTION của anh là muốn giúp cả nhóm, nhưng cách chia việc hôm nay còn chưa hợp lý.",
    "translationHint": "Ý định, mục đích",
    "collocations": ["good intention", "clear intention"],
    "upgradeModule": {
      "simpleSentence": "What is your plan for the future?",
      "targetSlot": "plan",
      "academicOptions": [
        { "text": "clear intention", "nuance": "Ý định rõ ràng.", "formalityScore": 8 },
        { "text": "objective", "nuance": "Mục tiêu khách quan.", "formalityScore": 9 },
        { "text": "endeavor", "nuance": "Sự nỗ lực hướng tới mục tiêu (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào/hướng tới", "relatedWords": [] },
      "root": { "text": "tend/tens-", "meaning": "căng ra/vươn tới (to stretch - nghĩa là vươn tâm trí tới một mục tiêu)", "relatedWords": [{ "word": "extend", "meaning": "mở rộng" }, { "word": "tension", "meaning": "căng thẳng" }] }
    }
  },
  {
    "id": "v387",
    "word": "MANAGE",
    "ipa": "ˈmænɪdʒ",
    "elo": 850,
    "level": "beginner",
    "scenario": "Với lịch học dày đặc, Thảo phải MANAGE thời gian thật khéo để vừa đi làm thêm vừa ôn thi.",
    "translationHint": "Quản lý, xoay xở",
    "collocations": ["manage time", "manage expenses"],
    "upgradeModule": {
      "simpleSentence": "He can deal with difficult customers.",
      "targetSlot": "deal with",
      "academicOptions": [
        { "text": "effectively manage", "nuance": "Quản lý một cách hiệu quả.", "formalityScore": 8 },
        { "text": "administer", "nuance": "Điều hành, quản trị (hệ thống/thuốc).", "formalityScore": 10 },
        { "text": "supervise", "nuance": "Giám sát.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "man-", "meaning": "tay (hand - nghĩa gốc là điều khiển ngựa bằng tay)", "relatedWords": [{ "word": "manual", "meaning": "thủ công" }, { "word": "manipulate", "meaning": "thao túng" }] }
    }
  },
  {
    "id": "v388",
    "word": "NECESSARY",
    "ipa": "ˈnesəsəri",
    "elo": 840,
    "level": "beginner",
    "scenario": "Trước khi đi du lịch, bạn nên chuẩn bị một số giấy tờ NECESSARY như hộ chiếu, vé máy bay và bảo hiểm.",
    "translationHint": "Cần thiết",
    "collocations": ["necessary documents", "necessary steps"],
    "upgradeModule": {
      "simpleSentence": "Food is needed for survival.",
      "targetSlot": "needed",
      "academicOptions": [
        { "text": "absolutely necessary", "nuance": "Cần thiết tuyệt đối.", "formalityScore": 8 },
        { "text": "essential", "nuance": "Thiết yếu.", "formalityScore": 9 },
        { "text": "indispensable", "nuance": "Không thể thiếu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ne-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "ced-", "meaning": "nhường bước/đi (to yield - nghĩa gốc là thứ không thể nhường bước, phải có cho bằng được)", "relatedWords": [{ "word": "cede", "meaning": "nhượng bộ" }, { "word": "precede", "meaning": "đi trước" }] }
    }
  },
  {
    "id": "v389",
    "word": "OPTIMISTIC",
    "ipa": "ˌɒptɪˈmɪstɪk",
    "elo": 840,
    "level": "beginner",
    "scenario": "Dù kết quả thi chưa như mong đợi, em vẫn OPTIMISTIC và tin rằng mình sẽ tiến bộ trong kỳ tới.",
    "translationHint": "Lạc quan",
    "collocations": ["stay optimistic", "an optimistic outlook"],
    "upgradeModule": {
      "simpleSentence": "He is positive about the new project.",
      "targetSlot": "positive",
      "academicOptions": [
        { "text": "cautiously optimistic", "nuance": "Lạc quan một cách thận trọng.", "formalityScore": 9 },
        { "text": "sanguine", "nuance": "Lạc quan (ngay cả trong khó khăn).", "formalityScore": 10 },
        { "text": "buoyant", "nuance": "Vui vẻ, tràn đầy hy vọng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "optim-", "meaning": "tốt nhất (best)", "relatedWords": [{ "word": "optimum", "meaning": "tối ưu" }, { "word": "optimize", "meaning": "tối ưu hóa" }] }
    }
  },
  {
    "id": "v390",
    "word": "PARTIAL",
    "ipa": "ˈpɑːʃl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Báo cáo này mới chỉ là một PARTIAL kết quả, nhóm sẽ cập nhật đầy đủ số liệu vào tuần sau.",
    "translationHint": "Một phần, thiên vị",
    "collocations": ["partial results", "partial payment"],
    "upgradeModule": {
      "simpleSentence": "The results were only a small success.",
      "targetSlot": "small",
      "academicOptions": [
        { "text": "partial results", "nuance": "Kết quả bước đầu/chưa đầy đủ.", "formalityScore": 8 },
        { "text": "fragmentary", "nuance": "Rời rạc, từng mảnh.", "formalityScore": 10 },
        { "text": "biased", "nuance": "Thiên vị (một nghĩa khác của partial).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "part-", "meaning": "phần (part)", "relatedWords": [{ "word": "partition", "meaning": "vách ngăn" }, { "word": "impartial", "meaning": "công bằng" }] }
    }
  },
  {
    "id": "v391",
    "word": "SIGNIFICANT",
    "ipa": "sɪɡˈnɪfɪkənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Sau ba tháng tập thể dục đều đặn, Nam thấy có SIGNIFICANT thay đổi về sức khỏe và giấc ngủ của mình.",
    "translationHint": "Quan trọng, đáng kể",
    "collocations": ["significant improvement", "significant change"],
    "upgradeModule": {
      "simpleSentence": "There is a big difference between the two phones.",
      "targetSlot": "big",
      "academicOptions": [
        { "text": "significant disparity", "nuance": "Sự chênh lệch đáng kể và quan trọng.", "formalityScore": 9 },
        { "text": "substantial", "nuance": "Lớn lao, có giá trị thực chất.", "formalityScore": 8 },
        { "text": "considerable", "nuance": "Đáng kể (về lượng hoặc mức độ).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sign-", "meaning": "dấu hiệu/đánh dấu (mark)", "relatedWords": [{ "word": "signal", "meaning": "tín hiệu" }, { "word": "design", "meaning": "thiết kế" }, { "word": "signature", "meaning": "chữ ký" }] },
      "suffix": { "text": "-fic", "meaning": "làm (to make)", "relatedWords": [{ "word": "efficient", "meaning": "hiệu quả" }, { "word": "terrific", "meaning": "khủng khiếp" }] }
    }
  },
  {
    "id": "v392",
    "word": "TOLERATE",
    "ipa": "ˈtɒləreɪt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Anh ấy không thể TOLERATE việc đồng nghiệp đến họp trễ, nên luôn nhắc mọi người đến đúng giờ.",
    "translationHint": "Chịu đựng, tha thứ",
    "collocations": ["tolerate delays", "cannot tolerate noise"],
    "upgradeModule": {
      "simpleSentence": "I can't put up with this noise anymore.",
      "targetSlot": "put up with",
      "academicOptions": [
        { "text": "tolerate the disturbance", "nuance": "Chịu đựng sự làm phiền một cách nhẫn nhịn.", "formalityScore": 8 },
        { "text": "endure", "nuance": "Cam chịu, chịu đựng gian khổ lâu dài.", "formalityScore": 9 },
        { "text": "countenance", "nuance": "Chấp nhận hoặc cho phép điều gì đó (thường dùng trong phủ định).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "toler-", "meaning": "chịu đựng/gánh vác (to bear/endure)", "relatedWords": [{ "word": "tolerable", "meaning": "có thể chịu được" }, { "word": "intolerant", "meaning": "không khoan dung" }] }
    }
  },
  {
    "id": "v393",
    "word": "UTILIZE",
    "ipa": "ˈjuːtɪlaɪz",
    "elo": 860,
    "level": "beginner",
    "scenario": "Trong buổi học nhóm, chúng tôi UTILIZE máy chiếu và bảng trắng để trình bày ý tưởng một cách rõ ràng.",
    "translationHint": "Sử dụng, tận dụng",
    "collocations": ["utilize resources", "utilize space"],
    "upgradeModule": {
      "simpleSentence": "We should use all the tools we have.",
      "targetSlot": "use",
      "academicOptions": [
        { "text": "effectively utilize", "nuance": "Tận dụng một cách hiệu quả các nguồn lực có sẵn.", "formalityScore": 9 },
        { "text": "harness", "nuance": "Khai thác sức mạnh (thường dùng cho năng lượng/tiềm năng).", "formalityScore": 10 },
        { "text": "employ", "nuance": "Sử dụng (phương pháp/nhân lực).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "uti-", "meaning": "sử dụng (to use)", "relatedWords": [{ "word": "utility", "meaning": "tiện ích" }, { "word": "useful", "meaning": "hữu dụng" }, { "word": "usury", "meaning": "cho vay nặng lãi" }] }
    }
  },
  {
    "id": "v394",
    "word": "VALID",
    "ipa": "ˈvælɪd",
    "elo": 840,
    "level": "beginner",
    "scenario": "Vé của bạn chỉ VALID đến hết ngày mai, nhớ kiểm tra lại thời hạn trước khi đến rạp chiếu phim.",
    "translationHint": "Hợp lệ, có cơ sở",
    "collocations": ["valid ticket", "valid reason"],
    "upgradeModule": {
      "simpleSentence": "Do you have a good reason for being late?",
      "targetSlot": "good reason",
      "academicOptions": [
        { "text": "valid justification", "nuance": "Lý do chính đáng và có cơ sở pháp lý/logic.", "formalityScore": 9 },
        { "text": "legitimate", "nuance": "Hợp pháp, chính đáng.", "formalityScore": 9 },
        { "text": "sound", "nuance": "Vững chãi, logic (sound argument).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (strong/worth)", "relatedWords": [{ "word": "value", "meaning": "giá trị" }, { "word": "valor", "meaning": "dũng cảm" }, { "word": "prevail", "meaning": "chiếm ưu thế" }] }
    }
  },
  {
    "id": "v395",
    "word": "WONDER",
    "ipa": "ˈwʌndə(r)",
    "elo": 810,
    "level": "beginner",
    "scenario": "Tôi WONDER không biết lớp học thêm có đổi lịch không, vì trong nhóm chưa thấy thông báo nào.",
    "translationHint": "Tự hỏi, băn khoăn",
    "collocations": ["wonder why", "wonder if"],
    "upgradeModule": {
      "simpleSentence": "I am thinking about why he left early.",
      "targetSlot": "thinking about why",
      "academicOptions": [
        { "text": "pondering the reasons", "nuance": "Suy ngẫm kỹ về các lý do.", "formalityScore": 9 },
        { "text": "speculate", "nuance": "Suy đoán, đưa ra giả thuyết.", "formalityScore": 9 },
        { "text": "query", "nuance": "Đặt câu hỏi nghi vấn.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "wonder", "meaning": "kinh ngạc/sửng sốt (từ gốc tiếng Anh cổ 'wundor')", "relatedWords": [{ "word": "wonderful", "meaning": "tuyệt vời" }] }
    }
  },
  {
    "id": "v396",
    "word": "ADMIT",
    "ipa": "ədˈmɪt",
    "elo": 865,
    "level": "beginner",
    "scenario": "Sau một hồi suy nghĩ, anh ấy ADMIT là mình đã quên gửi email xác nhận cho khách hàng.",
    "translationHint": "Thừa nhận, nhận vào",
    "collocations": ["admit a mistake", "admit defeat"],
    "upgradeModule": {
      "simpleSentence": "He agreed that he made a mistake.",
      "targetSlot": "agreed",
      "academicOptions": [
        { "text": "admit liability", "nuance": "Thừa nhận trách nhiệm pháp lý.", "formalityScore": 10 },
        { "text": "concede", "nuance": "Thừa nhận (thường là miễn cưỡng).", "formalityScore": 9 },
        { "text": "acknowledge", "nuance": "Công nhận sự thật.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "miss/mit-", "meaning": "gửi đi (to send - nghĩa gốc là cho phép gửi đi hoặc cho phép vào)", "relatedWords": [{ "word": "mission", "meaning": "nhiệm vụ" }, { "word": "submit", "meaning": "nộp/khuất phục" }, { "word": "dismiss", "meaning": "sa thải" }] }
    }
  },
  {
    "id": "v397",
    "word": "BORING",
    "ipa": "ˈbɔːrɪŋ",
    "elo": 800,
    "level": "beginner",
    "scenario": "Buổi họp kéo dài hơn hai tiếng mà chưa chốt được việc gì, làm ai cũng thấy BORING và mệt mỏi.",
    "translationHint": "Buồn chán, tẻ nhạt",
    "collocations": ["boring lecture", "a boring job"],
    "upgradeModule": {
      "simpleSentence": "The movie was not interesting at all.",
      "targetSlot": "not interesting",
      "academicOptions": [
        { "text": "boring", "nuance": "Thiếu sự hấp dẫn, gây buồn chán.", "formalityScore": 6 },
        { "text": "monotonous", "nuance": "Đơn điệu, đều đều gây buồn chán.", "formalityScore": 9 },
        { "text": "tedious", "nuance": "Nhàm chán vì quá dài và chi tiết.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bore", "meaning": "khoan/đục (nghĩa bóng là làm cho ai đó thấy mệt mỏi như bị khoan vào người)", "relatedWords": [] }
    }
  },
  {
    "id": "v398",
    "word": "COMPLAIN",
    "ipa": "kəmˈpleɪn",
    "elo": 820,
    "level": "beginner",
    "scenario": "Khách hàng COMPLAIN về việc giao hàng chậm, nên nhân viên đã xin lỗi và gửi thêm mã giảm giá.",
    "translationHint": "Than phiền, phàn nàn",
    "collocations": ["complain about the service", "complain to the manager"],
    "upgradeModule": {
      "simpleSentence": "The customers said they were unhappy with the service.",
      "targetSlot": "said they were unhappy",
      "academicOptions": [
        { "text": "lodge a complaint", "nuance": "Đưa ra lời khiếu nại chính thức.", "formalityScore": 10 },
        { "text": "grumble", "nuance": "Càu nhàu, lầm bầm.", "formalityScore": 6 },
        { "text": "remonstrate", "nuance": "Phản đối, than phiền (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "plangere-", "meaning": "đánh vào ngực (to strike one's breast - biểu hiện của sự đau khổ/than khóc)", "relatedWords": [{ "word": "plaintive", "meaning": "than vãn/u sầu" }] }
    }
  },
  {
    "id": "v399",
    "word": "DOUBT",
    "ipa": "daʊt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Tôi DOUBT cửa hàng này bán hàng chính hãng, vì giá quá thấp so với mặt bằng chung của thị trường.",
    "translationHint": "Nghi ngờ",
    "collocations": ["doubt the accuracy", "doubt someone's word"],
    "upgradeModule": {
      "simpleSentence": "I am not sure if he is telling the truth.",
      "targetSlot": "not sure",
      "academicOptions": [
        { "text": "harbor doubts", "nuance": "Nuôi dưỡng sự nghi ngờ trong lòng.", "formalityScore": 9 },
        { "text": "skeptical", "nuance": "Hoài nghi (đòi hỏi bằng chứng).", "formalityScore": 8 },
        { "text": "dubious", "nuance": "Mơ hồ, đáng ngờ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dub-", "meaning": "hai (two - nghĩa gốc là phân vân giữa hai lựa chọn)", "relatedWords": [{ "word": "double", "meaning": "gấp đôi" }, { "word": "dubious", "meaning": "mơ hồ" }, { "word": "duplicity", "meaning": "sự hai mặt" }] }
    }
  },
  {
    "id": "v400",
    "word": "EAGER",
    "ipa": "ˈiːɡə(r)",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Các bạn sinh viên rất EAGER tham gia buổi trải nghiệm nghề nghiệp, ai cũng hỏi về kỹ năng phỏng vấn.",
    "translationHint": "Háo hức, hăm hở",
    "collocations": ["eager to learn", "an eager student"],
    "upgradeModule": {
      "simpleSentence": "The students want to learn more.",
      "targetSlot": "want to",
      "academicOptions": [
        { "text": "be eager to", "nuance": "Háo hức muốn làm gì đó.", "formalityScore": 7 },
        { "text": "keen to", "nuance": "Hăng hái, nhiệt tình.", "formalityScore": 8 },
        { "text": "enthusiastic about", "nuance": "Nhiệt huyết về cái gì đó.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "acer-", "meaning": "sắc/nhọn/chua (sharp - nghĩa gốc là tinh thần sắc bén, nôn nóng)", "relatedWords": [{ "word": "acid", "meaning": "axit" }, { "word": "acute", "meaning": "cấp tính/sắc bén" }] }
    }
  },
  {
    "id": "v401",
    "word": "FORCE",
    "ipa": "fɔːs",
    "elo": 840,
    "level": "beginner",
    "scenario": "Cô không nên FORCE con học thêm nhiều môn cùng lúc, con cần thời gian để nghỉ ngơi và chơi với bạn.",
    "translationHint": "Ép buộc, lực lượng",
    "collocations": ["force someone to", "force a decision"],
    "upgradeModule": {
      "simpleSentence": "The weather made them stay inside.",
      "targetSlot": "made them",
      "academicOptions": [
        { "text": "force someone to", "nuance": "Ép buộc ai đó làm gì.", "formalityScore": 7 },
        { "text": "compel", "nuance": "Bắt buộc (do hoàn cảnh/luật lệ).", "formalityScore": 10 },
        { "text": "coerce", "nuance": "Cưỡng bức, đe dọa để ép buộc.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fort-", "meaning": "mạnh mẽ (strong)", "relatedWords": [{ "word": "fort", "meaning": "pháo đài" }, { "word": "fortify", "meaning": "củng cố/làm mạnh thêm" }, { "word": "comfort", "meaning": "an ủi (làm cho mạnh mẽ lên)" }] }
    }
  },
  {
    "id": "v402",
    "word": "GATHER",
    "ipa": "ˈɡæðə(r)",
    "elo": 830,
    "level": "beginner",
    "scenario": "Cuối tuần này, cả lớp sẽ GATHER ở công viên để chụp ảnh kỷ niệm trước kỳ thi cuối kỳ.",
    "translationHint": "Tập hợp, thu thập",
    "collocations": ["gather information", "gather together"],
    "upgradeModule": {
      "simpleSentence": "The scientist collected a lot of data.",
      "targetSlot": "collected",
      "academicOptions": [
        { "text": "gather information", "nuance": "Thu thập thông tin.", "formalityScore": 8 },
        { "text": "accumulate", "nuance": "Tích lũy dần dần qua thời gian.", "formalityScore": 9 },
        { "text": "assemble", "nuance": "Lắp ráp/tập hợp các bộ phận lại.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gader-", "meaning": "cùng nhau (together - từ gốc tiếng Đức cổ)", "relatedWords": [{ "word": "together", "meaning": "cùng nhau" }] }
    }
  },
  {
    "id": "v403",
    "word": "HARDLY",
    "ipa": "ˈhɑːdli",
    "elo": 815,
    "level": "beginner",
    "scenario": "Dạo này làm việc nhiều, tôi HARDLY có thời gian gọi về nhà, nên thấy rất áy náy với gia đình.",
    "translationHint": "Hầu như không",
    "collocations": ["hardly ever", "hardly any"],
    "upgradeModule": {
      "simpleSentence": "I almost never see him these days.",
      "targetSlot": "almost never",
      "academicOptions": [
        { "text": "hardly ever", "nuance": "Hầu như không bao giờ.", "formalityScore": 7 },
        { "text": "scarcely", "nuance": "Vừa vặn mới đủ/hiếm khi (rất trang trọng).", "formalityScore": 10 },
        { "text": "seldom", "nuance": "Ít khi.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hard", "meaning": "khó khăn (nghĩa gốc là làm một việc gì đó khó khăn đến mức suýt soát mới xong)", "relatedWords": [] }
    }
  },
  {
    "id": "v404",
    "word": "IMAGINE",
    "ipa": "ɪˈmædʒɪn",
    "elo": 805,
    "level": "beginner",
    "scenario": "Bạn có thể IMAGINE cảnh biển xanh và bãi cát trắng trong kỳ nghỉ hè sắp tới không?",
    "translationHint": "Tưởng tượng",
    "collocations": ["imagine a future", "imagine how"],
    "upgradeModule": {
      "simpleSentence": "Try to think of a world without war.",
      "targetSlot": "think of",
      "academicOptions": [
        { "text": "envision", "nuance": "Hình dung về một tương lai hoặc khả năng.", "formalityScore": 10 },
        { "text": "conceive of", "nuance": "Hình thành ý niệm trong đầu.", "formalityScore": 10 },
        { "text": "visualize", "nuance": "Hình ảnh hóa trong tâm trí.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "imag-", "meaning": "hình ảnh/hình dáng (copy/likeness)", "relatedWords": [{ "word": "image", "meaning": "hình ảnh" }, { "word": "imitate", "meaning": "bắt chước" }] }
    }
  },
  {
    "id": "v405",
    "word": "KINDNESS",
    "ipa": "ˈkaɪndnəs",
    "elo": 820,
    "level": "beginner",
    "scenario": "Một lời cảm ơn và chút KINDNESS của người lạ đã khiến ngày làm việc của tôi nhẹ nhàng hơn nhiều.",
    "translationHint": "Sự tử tế, lòng tốt",
    "collocations": ["act of kindness", "show kindness"],
    "upgradeModule": {
      "simpleSentence": "We should show love to everyone.",
      "targetSlot": "love",
      "academicOptions": [
        { "text": "act of kindness", "nuance": "Hành động tử tế.", "formalityScore": 8 },
        { "text": "benevolence", "nuance": "Lòng nhân từ.", "formalityScore": 10 },
        { "text": "compassion", "nuance": "Lòng trắc ẩn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "kind", "meaning": "loại/giống (nghĩa gốc là đối xử tốt với những người cùng 'loại'/gia đình với mình)", "relatedWords": [{ "word": "kin", "meaning": "dòng tộc" }, { "word": "kindred", "meaning": "người thân" }] }
    }
  },
  {
    "id": "v406",
    "word": "LOOSE",
    "ipa": "luːs",
    "elo": 835,
    "level": "beginner",
    "scenario": "Sau khi giảm cân, chiếc quần jeans này trở nên LOOSE, tôi phải nhờ thợ may chỉnh lại phần eo.",
    "translationHint": "Lỏng lẻo, rộng",
    "collocations": ["loose clothing", "loose fit"],
    "upgradeModule": {
      "simpleSentence": "The rules are very free.",
      "targetSlot": "free",
      "academicOptions": [
        { "text": "loose interpretation", "nuance": "Cách giải thích lỏng lẻo/phóng khoáng.", "formalityScore": 9 },
        { "text": "lax", "nuance": "Lỏng lẻo, thiếu nghiêm ngặt (thường mang nghĩa tiêu cực).", "formalityScore": 10 },
        { "text": "slapdash", "nuance": "Cẩu thả, làm cho xong chuyện.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "leus-", "meaning": "nới lỏng/phân rã (to loosen)", "relatedWords": [{ "word": "lose", "meaning": "mất" }, { "word": "analysis", "meaning": "phân tích (tháo rời ra)" }, { "word": "release", "meaning": "thả ra" }] }
    }
  },
  {
    "id": "v407",
    "word": "MENTION",
    "ipa": "ˈmenʃn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Trong buổi họp, anh ấy chỉ MENTION sơ qua về kế hoạch quý tới chứ chưa đi vào chi tiết.",
    "translationHint": "Đề cập đến",
    "collocations": ["mention the deadline", "mention in passing"],
    "upgradeModule": {
      "simpleSentence": "He said something about the meeting.",
      "targetSlot": "said something about",
      "academicOptions": [
        { "text": "mention briefly", "nuance": "Đề cập ngắn gọn.", "formalityScore": 8 },
        { "text": "allude to", "nuance": "Nói bóng gió, ám chỉ đến.", "formalityScore": 10 },
        { "text": "cite", "nuance": "Trích dẫn (làm bằng chứng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "men-", "meaning": "tâm trí (mind - nghĩa gốc là gọi cái gì đó vào tâm trí)", "relatedWords": [{ "word": "mental", "meaning": "thuộc về tâm trí" }, { "word": "memory", "meaning": "trí nhớ" }, { "word": "remind", "meaning": "nhắc nhở" }] }
    }
  },
  {
    "id": "v408",
    "word": "OFFER",
    "ipa": "ˈɒfə(r)",
    "elo": 850,
    "level": "beginner",
    "scenario": "Công ty vừa OFFER cho em vị trí nhân viên marketing, em đang cân nhắc giữa mức lương và lộ trình thăng tiến.",
    "translationHint": "Đề nghị, mời chào",
    "collocations": ["job offer", "offer help"],
    "upgradeModule": {
      "simpleSentence": "The shop provided a big discount.",
      "targetSlot": "provided",
      "academicOptions": [
        { "text": "offer an incentive", "nuance": "Đưa ra một sự khuyến khích/ưu đãi.", "formalityScore": 9 },
        { "text": "tender", "nuance": "Đưa ra/nộp (thường dùng trong đấu thầu).", "formalityScore": 10 },
        { "text": "proffer", "nuance": "Chìa ra, đưa ra mời (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob/of-", "meaning": "đến/trước mặt", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry - nghĩa là mang cái gì đó đến trước mặt người khác)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "refer", "meaning": "tham chiếu" }, { "word": "fertile", "meaning": "màu mỡ (mang lại nhiều quả)" }] }
    }
  },
  {
    "id": "v409",
    "word": "PARTICULAR",
    "ipa": "pəˈtɪkjələ(r)",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Bạn có yêu cầu PARTICULAR nào về màu sắc hay kích cỡ khi đặt bánh sinh nhật không?",
    "translationHint": "Cụ thể, đặc biệt",
    "collocations": ["particular request", "in particular"],
    "upgradeModule": {
      "simpleSentence": "Is there a special reason for your call?",
      "targetSlot": "special",
      "academicOptions": [
        { "text": "particular emphasis", "nuance": "Sự nhấn mạnh đặc biệt.", "formalityScore": 9 },
        { "text": "specific", "nuance": "Cụ thể.", "formalityScore": 8 },
        { "text": "meticulous", "nuance": "Kỹ lưỡng, tỉ mỉ (khi nói về tính cách cầu kỳ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "part-", "meaning": "phần (part)", "relatedWords": [{ "word": "particle", "meaning": "hạt nhỏ" }, { "word": "partition", "meaning": "vách ngăn" }] }
    }
  },
  {
    "id": "v410",
    "word": "QUALIFY",
    "ipa": "ˈkwɒlɪfaɪ",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Để QUALIFY cho chương trình học bổng, em cần đạt chứng chỉ tiếng Anh và có điểm trung bình trên 8.",
    "translationHint": "Đủ điều kiện, tư cách",
    "collocations": ["qualify for a scholarship", "qualify for the program"],
    "upgradeModule": {
      "simpleSentence": "He has the right skills for the job.",
      "targetSlot": "has the right skills",
      "academicOptions": [
        { "text": "meet the qualifications", "nuance": "Đáp ứng đủ các tiêu chuẩn chuyên môn.", "formalityScore": 9 },
        { "text": "eligible", "nuance": "Đủ tư cách/điều kiện (theo luật lệ).", "formalityScore": 10 },
        { "text": "certified", "nuance": "Được cấp chứng chỉ.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "loại nào/thế nào (of what sort)", "relatedWords": [{ "word": "quality", "meaning": "chất lượng" }] },
      "suffix": { "text": "-fy", "meaning": "làm cho (to make)", "relatedWords": [{ "word": "simplify", "meaning": "đơn giản hóa" }] }
    }
  },
  {
    "id": "v411",
    "word": "STRUGGLE",
    "ipa": "ˈstrʌɡl",
    "elo": 880,
    "level": "beginner",
    "scenario": "Lúc mới chuyển sang học lập trình, tôi STRUGGLE rất nhiều với các khái niệm trừu tượng nhưng vẫn kiên trì học.",
    "translationHint": "Vật lộn, đấu tranh",
    "collocations": ["struggle with math", "struggle to focus"],
    "upgradeModule": {
      "simpleSentence": "He is having a hard time with the math problem.",
      "targetSlot": "having a hard time",
      "academicOptions": [
        { "text": "struggle to cope", "nuance": "Vật lộn để đối phó với khó khăn.", "formalityScore": 8 },
        { "text": "strive", "nuance": "Phấn đấu, nỗ lực (nghĩa tích cực hơn).", "formalityScore": 9 },
        { "text": "grapple with", "nuance": "Vật lộn/tìm cách giải quyết một vấn đề khó.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "strug-", "meaning": "từ gốc Scandinavi có nghĩa là 'đi khập khiễng/vất vả'", "relatedWords": [] }
    }
  },
  {
    "id": "v412",
    "word": "THOROUGH",
    "ipa": "ˈθʌrə",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Trước khi thuê phòng trọ, bạn nên kiểm tra THOROUGH hệ thống điện nước và cửa sổ để tránh phát sinh chi phí.",
    "translationHint": "Kỹ lưỡng, thấu đáo",
    "collocations": ["thorough inspection", "thorough review"],
    "upgradeModule": {
      "simpleSentence": "The police made a full search of the house.",
      "targetSlot": "full",
      "academicOptions": [
        { "text": "thorough investigation", "nuance": "Một cuộc điều tra kỹ lưỡng, không bỏ sót chi tiết nào.", "formalityScore": 9 },
        { "text": "exhaustive", "nuance": "Thấu đáo đến mức kiệt cùng.", "formalityScore": 10 },
        { "text": "comprehensive", "nuance": "Toàn diện, bao quát.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "through-", "meaning": "xuyên qua (nghĩa gốc là làm cái gì đó 'xuyên suốt' từ đầu đến cuối)", "relatedWords": [{ "word": "through", "meaning": "xuyên qua" }] }
    }
  },
  {
    "id": "v413",
    "word": "UNIQUE",
    "ipa": "juˈniːk",
    "elo": 860,
    "level": "beginner",
    "scenario": "Quán cà phê này có không gian UNIQUE, tường được trang trí bằng những bức tranh do các họa sĩ trẻ vẽ.",
    "translationHint": "Độc nhất, độc đáo",
    "collocations": ["unique style", "a unique experience"],
    "upgradeModule": {
      "simpleSentence": "This is a very special case.",
      "targetSlot": "special",
      "academicOptions": [
        { "text": "unique opportunity", "nuance": "Cơ hội có một không hai.", "formalityScore": 8 },
        { "text": "unparalleled", "nuance": "Vô song, không gì sánh bằng.", "formalityScore": 10 },
        { "text": "singular", "nuance": "Kỳ lạ, độc nhất vô nhị.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "uni-", "meaning": "một (one)", "relatedWords": [{ "word": "unit", "meaning": "đơn vị" }, { "word": "universe", "meaning": "vũ trụ" }, { "word": "unify", "meaning": "thống nhất" }] }
    }
  },
  {
    "id": "v414",
    "word": "WHISPER",
    "ipa": "ˈwɪspə(r)",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trong thư viện, mọi người thường WHISPER với nhau để không làm phiền những người đang đọc sách.",
    "translationHint": "Thì thầm",
    "collocations": ["whisper softly", "whisper to a friend"],
    "upgradeModule": {
      "simpleSentence": "He talked very quietly so no one could hear.",
      "targetSlot": "talked very quietly",
      "academicOptions": [
        { "text": "whisper softly", "nuance": "Thì thầm nhẹ nhàng.", "formalityScore": 7 },
        { "text": "murmur", "nuance": "Rì rầm (tiếng nói nhỏ không rõ từ).", "formalityScore": 9 },
        { "text": "mutter", "nuance": "Lầm bầm (thường mang nghĩa phàn nàn).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "whisper", "meaning": "từ tượng thanh (mô phỏng tiếng gió hoặc tiếng nói nhỏ)", "relatedWords": [{ "word": "whistle", "meaning": "huýt sáo" }] }
    }
  },
  {
    "id": "v415",
    "word": "ANNOYING",
    "ipa": "əˈnɔɪɪŋ",
    "elo": 820,
    "level": "beginner",
    "scenario": "Những cuộc gọi quảng cáo vào giữa trưa thật sự ANNOYING, nên tôi đã bật chế độ chặn số lạ trên điện thoại.",
    "translationHint": "Làm phiền, khó chịu",
    "collocations": ["annoying noise", "an annoying habit"],
    "upgradeModule": {
      "simpleSentence": "That sound is very bad.",
      "targetSlot": "bad",
      "academicOptions": [
        { "text": "highly annoying", "nuance": "Cực kỳ phiền phức.", "formalityScore": 7 },
        { "text": "exasperating", "nuance": "Làm bực mình đến phát điên.", "formalityScore": 10 },
        { "text": "irksome", "nuance": "Gây mệt mỏi, khó chịu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "odiousness-", "meaning": "đáng ghét (từ gốc Latin 'in odio' - đang trong sự ghét bỏ)", "relatedWords": [{ "word": "odious", "meaning": "ghê tởm" }, { "word": "noisome", "meaning": "hôi thối/độc hại" }] }
    }
  },
  {
    "id": "v416",
    "word": "BELIEVE",
    "ipa": "bɪˈliːv",
    "elo": 800,
    "level": "beginner",
    "scenario": "Tôi không thể BELIEVE được là bạn đã đậu học bổng toàn phần, chúc mừng bạn nhiều nhé.",
    "translationHint": "Tin tưởng",
    "collocations": ["believe in yourself", "hard to believe"],
    "upgradeModule": {
      "simpleSentence": "I think that he is right.",
      "targetSlot": "think",
      "academicOptions": [
        { "text": "firmly believe", "nuance": "Tin tưởng một cách kiên định.", "formalityScore": 8 },
        { "text": "maintain", "nuance": "Khẳng định, giữ vững quan điểm.", "formalityScore": 9 },
        { "text": "assert", "nuance": "Quả quyết, khẳng định.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lief-", "meaning": "yêu quý/quan tâm (dear/love - nghĩa gốc là coi cái gì đó là quý giá/đúng đắn)", "relatedWords": [{ "word": "belief", "meaning": "niềm tin" }, { "word": "libido", "meaning": "dục vọng" }] }
    }
  },
  {
    "id": "v417",
    "word": "CRITICAL",
    "ipa": "ˈkrɪtɪkl",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Trong dự án phần mềm này, bước kiểm thử cuối cùng là CRITICAL, vì nếu bỏ qua thì lỗi sẽ xuất hiện khi khách dùng.",
    "translationHint": "Quan trọng, nguy cấp, phê bình",
    "collocations": ["critical step", "critical thinking"],
    "upgradeModule": {
      "simpleSentence": "This is a very important time for the company.",
      "targetSlot": "very important",
      "academicOptions": [
        { "text": "critical juncture", "nuance": "Thời điểm bước ngoặt/quyết định.", "formalityScore": 10 },
        { "text": "pivotal", "nuance": "Then chốt, đóng vai trò trục xoay.", "formalityScore": 9 },
        { "text": "crucial", "nuance": "Cốt yếu, quyết định.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "crit-", "meaning": "phán xét/phân loại (judge/decide)", "relatedWords": [{ "word": "critic", "meaning": "nhà phê bình" }, { "word": "criterion", "meaning": "tiêu chí" }, { "word": "crisis", "meaning": "khủng hoảng (điểm cần đưa ra quyết định)" }] }
    }
  },
  {
    "id": "v418",
    "word": "DELIGHTED",
    "ipa": "dɪˈlaɪtɪd",
    "elo": 890,
    "level": "beginner",
    "scenario": "Mẹ tôi rất DELIGHTED khi nhận được bó hoa tôi tặng nhân ngày 8/3, dù mẹ vẫn nhắc tôi đừng tiêu tiền nhiều.",
    "translationHint": "Vui mừng, hài lòng",
    "collocations": ["delighted to hear", "delighted with the result"],
    "upgradeModule": {
      "simpleSentence": "She was very happy with the news.",
      "targetSlot": "very happy",
      "academicOptions": [
        { "text": "absolutely delighted", "nuance": "Vô cùng vui sướng và hài lòng.", "formalityScore": 8 },
        { "text": "elated", "nuance": "Phấn chấn, hân hoan (thường do thành công).", "formalityScore": 10 },
        { "text": "gratified", "nuance": "Hài lòng, mãn nguyện (thường do ước nguyện được đáp ứng).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "lactare-", "meaning": "dụ dỗ/lôi cuốn (to entice/lure - nghĩa là bị lôi cuốn bởi thứ gì đó đẹp đẽ)", "relatedWords": [{ "word": "delectable", "meaning": "ngon lành/thú vị" }] }
    }
  },
  {
    "id": "v419",
    "word": "FRUSTRATED",
    "ipa": "frʌˈstreɪtɪd",
    "elo": 870,
    "level": "beginner",
    "scenario": "Sau nhiều lần cài đặt mà vẫn không được, Hùng cảm thấy FRUSTRATED và quyết định nhờ bạn giúp.",
    "translationHint": "Bực bội, nản lòng",
    "collocations": ["feel frustrated", "frustrated customer"],
    "upgradeModule": {
      "simpleSentence": "I feel bad because I can't finish my work.",
      "targetSlot": "feel bad",
      "academicOptions": [
        { "text": "feel increasingly frustrated", "nuance": "Cảm thấy bực bội tích tụ do không đạt được mục tiêu.", "formalityScore": 8 },
        { "text": "disheartened", "nuance": "Nản lòng, mất tinh thần.", "formalityScore": 9 },
        { "text": "thwarted", "nuance": "Bị ngăn cản, bị làm cho thất bại.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "frustra-", "meaning": "vô ích/sai lầm (in vain)", "relatedWords": [{ "word": "frustrate", "meaning": "làm hỏng/vô hiệu hóa" }] }
    }
  },
  {
    "id": "v420",
    "word": "INFLUENCE",
    "ipa": "ˈɪnfluəns",
    "elo": 915,
    "level": "intermediate",
    "scenario": "Thầy giáo có INFLUENCE lớn đến cách tôi học tập và suy nghĩ, đến giờ tôi vẫn nhớ những lời thầy dạy.",
    "translationHint": "Ảnh hưởng, tác động",
    "collocations": ["strong influence", "influence on students"],
    "upgradeModule": {
      "simpleSentence": "He had a big effect on my choice.",
      "targetSlot": "big effect",
      "academicOptions": [
        { "text": "significant influence", "nuance": "Ảnh hưởng đáng kể.", "formalityScore": 9 },
        { "text": "leverage", "nuance": "Tận dụng lợi thế để gây ảnh hưởng.", "formalityScore": 10 },
        { "text": "sway", "nuance": "Làm dao động, thuyết phục theo ý mình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong", "relatedWords": [] },
      "root": { "text": "flu-", "meaning": "chảy (to flow - nghĩa gốc là một dòng chảy lực tác động vào cái gì đó)", "relatedWords": [{ "word": "fluent", "meaning": "trôi chảy" }, { "word": "fluid", "meaning": "chất lỏng" }, { "word": "affluent", "meaning": "giàu có (tiền chảy về)" }] }
    }
  },
  {
    "id": "v421",
    "word": "JUDGE",
    "ipa": "dʒʌdʒ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trước khi JUDGE một người qua lần gặp đầu tiên, bạn nên tìm hiểu thêm và lắng nghe kỹ hơn.",
    "translationHint": "Đánh giá, phán xét",
    "collocations": ["judge fairly", "judge a book"],
    "upgradeModule": {
      "simpleSentence": "He looked at the work and gave his opinion.",
      "targetSlot": "gave his opinion",
      "academicOptions": [
        { "text": "critically evaluate", "nuance": "Đánh giá một cách có phê phán và hệ thống.", "formalityScore": 10 },
        { "text": "appraise", "nuance": "Thẩm định giá trị hoặc chất lượng.", "formalityScore": 9 },
        { "text": "assess", "nuance": "Đánh giá mức độ/tình hình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "jus-", "meaning": "luật pháp (law)", "relatedWords": [{ "word": "justice", "meaning": "công lý" }, { "word": "jury", "meaning": "bồi thẩm đoàn" }] },
      "root2": { "text": "dic-", "meaning": "nói (to say - nghĩa là người nói ra luật)", "relatedWords": [{ "word": "dictate", "meaning": "tuyên bố/mệnh lệnh" }, { "word": "prediction", "meaning": "dự đoán" }] }
    }
  },
  {
    "id": "v422",
    "word": "KNOWLEDGE",
    "ipa": "ˈnɒlɪdʒ",
    "elo": 840,
    "level": "beginner",
    "scenario": "Ông Hùng chia sẻ KNOWLEDGE về nghề thiết kế cho các bạn trẻ trong câu lạc bộ mỗi tuần.",
    "translationHint": "Kiến thức, sự hiểu biết",
    "collocations": ["general knowledge", "share knowledge"],
    "upgradeModule": {
      "simpleSentence": "He has a lot of information about history.",
      "targetSlot": "information",
      "academicOptions": [
        { "text": "expertise", "nuance": "Kiến thức chuyên môn sâu.", "formalityScore": 9 },
        { "text": "erudition", "nuance": "Sự thông thái, uyên bác (do học rộng tài cao).", "formalityScore": 10 },
        { "text": "proficiency", "nuance": "Sự thành thạo/thông thạo.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gno-", "meaning": "biết (to know)", "relatedWords": [{ "word": "recognize", "meaning": "nhận ra" }, { "word": "ignore", "meaning": "lờ đi (không muốn biết)" }, { "word": "diagnosis", "meaning": "chẩn đoán" }] }
    }
  },
  {
    "id": "v423",
    "word": "LACK",
    "ipa": "læk",
    "elo": 810,
    "level": "beginner",
    "scenario": "Phòng học này LACK ánh sáng tự nhiên, nên sinh viên thường phải bật đèn ngay cả giữa ban ngày.",
    "translationHint": "Thiếu hụt",
    "collocations": ["lack of sleep", "lack experience"],
    "upgradeModule": {
      "simpleSentence": "There is not enough water in the village.",
      "targetSlot": "not enough",
      "academicOptions": [
        { "text": "dearth of", "nuance": "Sự khan hiếm trầm trọng.", "formalityScore": 10 },
        { "text": "deficiency", "nuance": "Sự thiếu hụt (về chất lượng hoặc thành phần).", "formalityScore": 9 },
        { "text": "scarcity", "nuance": "Sự ít ỏi, khó tìm.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lack", "meaning": "khiếm khuyết/thiếu (từ gốc Bắc Âu cổ)", "relatedWords": [] }
    }
  },
  {
    "id": "v424",
    "word": "MAINTAIN",
    "ipa": "meɪnˈteɪn",
    "elo": 865,
    "level": "beginner",
    "scenario": "Để MAINTAIN thói quen tập thể dục, tôi đặt báo thức sớm vào các buổi sáng thứ hai, thứ tư và thứ sáu.",
    "translationHint": "Duy trì, giữ vững",
    "collocations": ["maintain a routine", "maintain a healthy diet"],
    "upgradeModule": {
      "simpleSentence": "You should keep your car in good condition.",
      "targetSlot": "keep",
      "academicOptions": [
        { "text": "sustain", "nuance": "Duy trì sự tồn tại bền vững.", "formalityScore": 9 },
        { "text": "preserve", "nuance": "Bảo tồn, giữ gìn nguyên vẹn.", "formalityScore": 8 },
        { "text": "uphold", "nuance": "Giữ vững (tiêu chuẩn/luật lệ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "man-", "meaning": "tay (hand)", "relatedWords": [{ "word": "manual", "meaning": "thủ công" }, { "word": "manipulate", "meaning": "thao túng/điều khiển bằng tay" }] },
      "root2": { "text": "tain-", "meaning": "giữ (to hold)", "relatedWords": [{ "word": "contain", "meaning": "chứa đựng" }, { "word": "retain", "meaning": "giữ lại" }] }
    }
  },
  {
    "id": "v425",
    "word": "NERVOUS",
    "ipa": "ˈnɜːvəs",
    "elo": 815,
    "level": "beginner",
    "scenario": "Trước buổi phỏng vấn, Linh cảm thấy NERVOUS nên đã luyện trả lời câu hỏi trước gương nhiều lần.",
    "translationHint": "Lo lắng, hồi hộp",
    "collocations": ["feel nervous", "nervous before the exam"],
    "upgradeModule": {
      "simpleSentence": "She felt worried before the interview.",
      "targetSlot": "worried",
      "academicOptions": [
        { "text": "apprehensive", "nuance": "E sợ điều gì đó không hay sắp tới.", "formalityScore": 9 },
        { "text": "anxious", "nuance": "Lo âu, bồn chồn.", "formalityScore": 8 },
        { "text": "jittery", "nuance": "Run rẩy, đứng ngồi không yên (thông dụng).", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nerv-", "meaning": "dây thần kinh/sức mạnh (nerve/sinew)", "relatedWords": [{ "word": "nerve", "meaning": "thần kinh/dũng khí" }, { "word": "enervate", "meaning": "làm kiệt sức" }] }
    }
  },
  {
    "id": "v426",
    "word": "OPPORTUNITY",
    "ipa": "ˌɒpəˈtjuːnəti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Chương trình trao đổi sinh viên này là một OPPORTUNITY tốt để em làm quen với môi trường học tập quốc tế.",
    "translationHint": "Cơ hội",
    "collocations": ["great opportunity", "seize the opportunity"],
    "upgradeModule": {
      "simpleSentence": "This is a good chance to improve your skills.",
      "targetSlot": "good chance",
      "academicOptions": [
        { "text": "golden opportunity", "nuance": "Cơ hội ngàn vàng, cực kỳ hiếm.", "formalityScore": 8 },
        { "text": "prospect", "nuance": "Triển vọng, khả năng thành công trong tương lai.", "formalityScore": 9 },
        { "text": "opening", "nuance": "Một vị trí trống/kẽ hở cơ hội.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "hướng tới/đối diện", "relatedWords": [] },
      "root": { "text": "port-", "meaning": "cảng (harbor - nghĩa gốc là gió thổi con tàu hướng tới cảng)", "relatedWords": [{ "word": "port", "meaning": "cảng" }, { "word": "import", "meaning": "nhập khẩu" }, { "word": "transport", "meaning": "vận chuyển" }] }
    }
  },
  {
    "id": "v427",
    "word": "PREFER",
    "ipa": "prɪˈfɜː(r)",
    "elo": 820,
    "level": "beginner",
    "scenario": "Tôi PREFER học buổi sáng vì đầu óc tỉnh táo hơn, còn buổi tối thường thấy mệt và khó tập trung.",
    "translationHint": "Thích hơn",
    "collocations": ["prefer tea to coffee", "prefer to study"],
    "upgradeModule": {
      "simpleSentence": "I like tea more than coffee.",
      "targetSlot": "like",
      "academicOptions": [
        { "text": "have a preference for", "nuance": "Có sự ưu tiên/thiên vị cho cái gì.", "formalityScore": 8 },
        { "text": "favor", "nuance": "Ưu ái, ủng hộ cái gì hơn.", "formalityScore": 9 },
        { "text": "opt for", "nuance": "Lựa chọn (trong các phương án).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pre-", "meaning": "trước", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry - nghĩa gốc là mang một thứ đặt lên trước những thứ khác)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "offer", "meaning": "đề nghị" }] }
    }
  },
  {
    "id": "v428",
    "word": "QUALITY",
    "ipa": "ˈkwɒləti",
    "elo": 805,
    "level": "beginner",
    "scenario": "Khi mua giày chạy bộ, bạn nên ưu tiên QUALITY hơn giá rẻ, vì đế giày tốt sẽ bảo vệ chân khi tập luyện.",
    "translationHint": "Chất lượng, đặc tính",
    "collocations": ["high quality", "good quality"],
    "upgradeModule": {
      "simpleSentence": "The work is of a very high standard.",
      "targetSlot": "standard",
      "academicOptions": [
        { "text": "caliber", "nuance": "Tầm cỡ, năng lực (thường dùng cho con người).", "formalityScore": 10 },
        { "text": "excellence", "nuance": "Sự xuất sắc.", "formalityScore": 9 },
        { "text": "attribute", "nuance": "Thuộc tính, đặc điểm (nghĩa khác của quality).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "thế nào/loại nào (of what sort)", "relatedWords": [{ "word": "qualify", "meaning": "đủ tiêu chuẩn" }, { "word": "qualification", "meaning": "bằng cấp" }] }
    }
  },
  {
    "id": "v429",
    "word": "RECOGNIZE",
    "ipa": "ˈrekəɡnaɪz",
    "elo": 875,
    "level": "beginner",
    "scenario": "Sau nhiều năm không gặp, tôi suýt không RECOGNIZE được người bạn cũ vì anh ấy đã thay đổi kiểu tóc.",
    "translationHint": "Nhận ra, công nhận",
    "collocations": ["recognize a face", "recognize someone's effort"],
    "upgradeModule": {
      "simpleSentence": "The company said his hard work was good.",
      "targetSlot": "said his hard work was good",
      "academicOptions": [
        { "text": "acknowledge his contribution", "nuance": "Ghi nhận đóng góp của anh ấy.", "formalityScore": 9 },
        { "text": "identify", "nuance": "Nhận dạng, xác định.", "formalityScore": 8 },
        { "text": "commend", "nuance": "Khen ngợi/tuyên dương chính thức.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lại một lần nữa", "relatedWords": [] },
      "root": { "text": "cogn-", "meaning": "biết (to know - nghĩa là 'biết lại' một thứ đã từng biết)", "relatedWords": [{ "word": "cognitive", "meaning": "nhận thức" }, { "word": "incognito", "meaning": "ẩn danh (không cho biết)" }] }
    }
  },
  {
    "id": "v430",
    "word": "SENSITIVE",
    "ipa": "ˈsensətɪv",
    "elo": 935,
    "level": "intermediate",
    "scenario": "Chủ đề lương thưởng khá SENSITIVE trong công ty, nên bạn hãy cân nhắc khi nói chuyện trong nhóm.",
    "translationHint": "Nhạy cảm",
    "collocations": ["sensitive topic", "sensitive issue"],
    "upgradeModule": {
      "simpleSentence": "He is very easily hurt by what people say.",
      "targetSlot": "easily hurt",
      "academicOptions": [
        { "text": "highly sensitive", "nuance": "Cực kỳ nhạy cảm.", "formalityScore": 8 },
        { "text": "susceptible", "nuance": "Dễ bị ảnh hưởng/tác động (thường là tiêu cực).", "formalityScore": 10 },
        { "text": "vulnerable", "nuance": "Dễ bị tổn thương.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sens/sent-", "meaning": "cảm nhận/cảm xúc (to feel)", "relatedWords": [{ "word": "sense", "meaning": "giác quan" }, { "word": "sentiment", "meaning": "tình cảm" }, { "word": "consensus", "meaning": "sự đồng lòng" }] }
    }
  },
  {
    "id": "v431",
    "word": "TRUSTWORTHY",
    "ipa": "ˈtrʌstwɜːði",
    "elo": 925,
    "level": "intermediate",
    "scenario": "Anh Long là người TRUSTWORTHY, nên cả nhóm đều chọn anh giữ quỹ chung cho chuyến đi.",
    "translationHint": "Đáng tin cậy",
    "collocations": ["trustworthy source", "trustworthy friend"],
    "upgradeModule": {
      "simpleSentence": "She is a very honest person who you can trust.",
      "targetSlot": "person who you can trust",
      "academicOptions": [
        { "text": "reliable", "nuance": "Đáng tin cậy (dựa trên hiệu quả công việc).", "formalityScore": 8 },
        { "text": "dependable", "nuance": "Có thể dựa dẫm được.", "formalityScore": 7 },
        { "text": "credible", "nuance": "Đáng tin (thường dùng cho nguồn tin/lời giải thích).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "trust", "meaning": "tin tưởng", "relatedWords": [] },
      "root2": { "text": "worth-", "meaning": "giá trị/xứng đáng", "relatedWords": [{ "word": "worthy", "meaning": "xứng đáng" }] }
    }
  },
  {
    "id": "v432",
    "word": "URGENT",
    "ipa": "ˈɜːdʒənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Bạn cùng phòng nhắn tin URGENT hỏi tôi có mang chìa khóa không, vì cô ấy đang đứng ngoài cửa.",
    "translationHint": "Khẩn cấp",
    "collocations": ["urgent need", "urgent message"],
    "upgradeModule": {
      "simpleSentence": "This problem needs to be fixed right now.",
      "targetSlot": "needs to be fixed right now",
      "academicOptions": [
        { "text": "requires immediate attention", "nuance": "Yêu cầu sự chú ý ngay lập tức.", "formalityScore": 9 },
        { "text": "pressing", "nuance": "Cấp thiết, nhức nhối.", "formalityScore": 8 },
        { "text": "imperative", "nuance": "Bắt buộc, khẩn thiết yếu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "urg-", "meaning": "thúc đẩy/ép (to press)", "relatedWords": [{ "word": "urge", "meaning": "thúc giục" }] }
    }
  },
  {
    "id": "v433",
    "word": "VALUABLE",
    "ipa": "ˈvæljuəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Thời gian là tài sản VALUABLE nhất của sinh viên, nên hãy lên kế hoạch để không lãng phí nó vào việc vô ích.",
    "translationHint": "Quý giá",
    "collocations": ["valuable experience", "valuable advice"],
    "upgradeModule": {
      "simpleSentence": "Gold is a very expensive metal.",
      "targetSlot": "expensive",
      "academicOptions": [
        { "text": "precious", "nuance": "Quý báu (giá trị tinh thần hoặc vật chất cực cao).", "formalityScore": 9 },
        { "text": "invaluable", "nuance": "Vô giá.", "formalityScore": 10 },
        { "text": "worthwhile", "nuance": "Xứng đáng (thời gian/công sức).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị", "relatedWords": [{ "word": "valid", "meaning": "hợp lệ" }] }
    }
  },
  {
    "id": "v434",
    "word": "PARTICULAR",
    "ipa": "pəˈtɪkjələ(r)",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Mẹ tôi có PARTICULAR thích món canh chua nấu với cá, nên mỗi lần về quê tôi đều xin mẹ nấu món này.",
    "translationHint": "Cụ thể, đặc biệt",
    "collocations": ["particular interest", "a particular dish"],
    "upgradeModule": {
      "simpleSentence": "Is there a special reason for your visit?",
      "targetSlot": "special",
      "academicOptions": [
        { "text": "specific", "nuance": "Cụ thể.", "formalityScore": 8 },
        { "text": "meticulous", "nuance": "Tỉ mỉ, kỹ lưỡng (khi nói về tính cách cầu kỳ).", "formalityScore": 10 },
        { "text": "noteworthy", "nuance": "Đáng chú ý.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "part-", "meaning": "phần (part)", "relatedWords": [{ "word": "particle", "meaning": "hạt nhỏ" }, { "word": "partial", "meaning": "một phần" }] }
    }
  },
  {
    "id": "v435",
    "word": "QUALIFY",
    "ipa": "ˈkwɒlɪfaɪ",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Để QUALIFY làm việc tại chi nhánh Tokyo, anh cần đạt chứng chỉ tiếng Nhật và có kinh nghiệm ba năm.",
    "translationHint": "Đủ điều kiện, đủ tư cách",
    "collocations": ["qualify for a visa", "qualify for the job"],
    "upgradeModule": {
      "simpleSentence": "He has the right skills to do the job.",
      "targetSlot": "has the right skills",
      "academicOptions": [
        { "text": "meet the requirements", "nuance": "Đáp ứng các yêu cầu.", "formalityScore": 9 },
        { "text": "eligible for", "nuance": "Đủ tư cách/điều kiện (theo luật lệ).", "formalityScore": 10 },
        { "text": "certified", "nuance": "Được chứng nhận.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "thế nào/loại nào", "relatedWords": [{ "word": "quality", "meaning": "chất lượng" }] },
      "suffix": { "text": "-fy", "meaning": "làm cho (to make)", "relatedWords": [{ "word": "clarify", "meaning": "làm rõ" }] }
    }
  },
  {
    "id": "v436",
    "word": "REASONABLE",
    "ipa": "ˈriːznəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Giá phòng ở khu này khá REASONABLE so với mặt bằng chung, lại gần trường nên sinh viên rất thích.",
    "translationHint": "Hợp lý, giá cả phải chăng",
    "collocations": ["reasonable price", "reasonable request"],
    "upgradeModule": {
      "simpleSentence": "The price is okay for most people.",
      "targetSlot": "okay",
      "academicOptions": [
        { "text": "affordable", "nuance": "Giá cả phải chăng, vừa túi tiền.", "formalityScore": 7 },
        { "text": "justifiable", "nuance": "Chính đáng, có thể biện minh được.", "formalityScore": 10 },
        { "text": "rational", "nuance": "Hợp lý (dựa trên lý trí).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "ratio/reason-", "meaning": "tính toán/lý lẽ (to calculate/reckon)", "relatedWords": [{ "word": "ratio", "meaning": "tỉ lệ" }, { "word": "rational", "meaning": "hợp lý" }] }
    }
  },
  {
    "id": "v437",
    "word": "STRUGGLE",
    "ipa": "ˈstrʌɡl",
    "elo": 880,
    "level": "beginner",
    "scenario": "Mới chuyển đến thành phố lớn, tôi STRUGGLE tìm được nhà trọ vừa rẻ vừa gần chỗ làm.",
    "translationHint": "Vật lộn, đấu tranh",
    "collocations": ["struggle to find", "struggle with homework"],
    "upgradeModule": {
      "simpleSentence": "He is having a hard time with his new job.",
      "targetSlot": "having a hard time",
      "academicOptions": [
        { "text": "grappling with", "nuance": "Vật lộn để giải quyết một vấn đề khó.", "formalityScore": 9 },
        { "text": "endeavoring to", "nuance": "Nỗ lực hết mình để (rất trang trọng).", "formalityScore": 10 },
        { "text": "striving", "nuance": "Phấn đấu, nỗ lực (nghĩa tích cực).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "strug-", "meaning": "đi vất vả/khập khiễng (từ gốc Scandinavi)", "relatedWords": [] }
    }
  },
  {
    "id": "v438",
    "word": "THOROUGH",
    "ipa": "ˈθʌrə",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Trước khi thuê xe máy, bạn nên kiểm tra THOROUGH phanh, đèn và lốp xe để đảm bảo an toàn cho chuyến đi.",
    "translationHint": "Kỹ lưỡng, thấu đáo",
    "collocations": ["thorough check", "thorough research"],
    "upgradeModule": {
      "simpleSentence": "He did a full job of cleaning the house.",
      "targetSlot": "full",
      "academicOptions": [
        { "text": "comprehensive", "nuance": "Toàn diện, bao quát.", "formalityScore": 9 },
        { "text": "exhaustive", "nuance": "Thấu đáo đến mức kiệt cùng.", "formalityScore": 10 },
        { "text": "rigorous", "nuance": "Khắt khe, nghiêm ngặt.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "thorough", "meaning": "xuyên suốt (từ gốc của 'through')", "relatedWords": [{ "word": "through", "meaning": "xuyên qua" }] }
    }
  },
  {
    "id": "v439",
    "word": "UNIQUE",
    "ipa": "juˈniːk",
    "elo": 860,
    "level": "beginner",
    "scenario": "Chiếc bình gốm này có hoa văn UNIQUE vì do người thợ làng nghề tạo nên tay, không có cái nào giống cái nào.",
    "translationHint": "Độc nhất, độc đáo",
    "collocations": ["unique design", "unique opportunity"],
    "upgradeModule": {
      "simpleSentence": "This is a very special opportunity.",
      "targetSlot": "special",
      "academicOptions": [
        { "text": "singular", "nuance": "Độc nhất, kỳ lạ.", "formalityScore": 9 },
        { "text": "unparalleled", "nuance": "Vô song, chưa từng có.", "formalityScore": 10 },
        { "text": "distinctive", "nuance": "Dễ phân biệt, mang nét riêng.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "uni-", "meaning": "một (one)", "relatedWords": [{ "word": "unit", "meaning": "đơn vị" }, { "word": "unify", "meaning": "thống nhất" }, { "word": "universe", "meaning": "vũ trụ" }] }
    }
  },
  {
    "id": "v440",
    "word": "WHISPER",
    "ipa": "ˈwɪspə(r)",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trong buổi lễ tốt nghiệp, mấy bạn ngồi hàng sau WHISPER với nhau khi thầy hiệu trưởng đang phát biểu.",
    "translationHint": "Thì thầm",
    "collocations": ["whisper to each other", "whisper a secret"],
    "upgradeModule": {
      "simpleSentence": "She said it very quietly.",
      "targetSlot": "said it very quietly",
      "academicOptions": [
        { "text": "murmured softly", "nuance": "Thì thầm rì rầm.", "formalityScore": 8 },
        { "text": "muttered", "nuance": "Lầm bầm (thường là phàn nàn).", "formalityScore": 7 },
        { "text": "breathed", "nuance": "Thốt ra khẽ khàng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "whisper", "meaning": "tượng thanh (tiếng xì xào)", "relatedWords": [{ "word": "whistle", "meaning": "huýt sáo" }] }
    }
  },
  {
    "id": "v441",
    "word": "ANNOYING",
    "ipa": "əˈnɔɪɪŋ",
    "elo": 820,
    "level": "beginner",
    "scenario": "Tiếng thông báo liên tục từ nhóm chat lớp thật sự ANNOYING khi tôi đang cố ngủ trưa.",
    "translationHint": "Làm phiền, khó chịu",
    "collocations": ["annoying delay", "find it annoying"],
    "upgradeModule": {
      "simpleSentence": "The noise is very bad.",
      "targetSlot": "bad",
      "academicOptions": [
        { "text": "exasperating", "nuance": "Làm bực mình đến phát điên.", "formalityScore": 10 },
        { "text": "irksome", "nuance": "Gây khó chịu, mệt mỏi.", "formalityScore": 9 },
        { "text": "vexing", "nuance": "Gây rắc rối, bực bội.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "in odio-", "meaning": "trong sự ghét bỏ (at enmity)", "relatedWords": [{ "word": "odious", "meaning": "ghê tởm" }, { "word": "enmity", "meaning": "sự thù hằn" }] }
    }
  },
  {
    "id": "v442",
    "word": "BELIEVE",
    "ipa": "bɪˈliːv",
    "elo": 800,
    "level": "beginner",
    "scenario": "Cô bạn cùng lớp không thể BELIEVE điểm số của mình sau kỳ thi giữa kỳ, vì cô đã học rất chăm chỉ.",
    "translationHint": "Tin tưởng",
    "collocations": ["can hardly believe", "believe in your ability"],
    "upgradeModule": {
      "simpleSentence": "I think that his story is true.",
      "targetSlot": "think",
      "academicOptions": [
        { "text": "maintain", "nuance": "Khẳng định, giữ vững quan điểm.", "formalityScore": 9 },
        { "text": "assert", "nuance": "Quả quyết.", "formalityScore": 10 },
        { "text": "be convinced of", "nuance": "Bị thuyết phục/tin chắc vào.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lief-", "meaning": "yêu quý/quan tâm (dear)", "relatedWords": [{ "word": "belief", "meaning": "niềm tin" }, { "word": "libido", "meaning": "dục vọng" }] }
    }
  },
  {
    "id": "v443",
    "word": "CRITICAL",
    "ipa": "ˈkrɪtɪkl",
    "elo": 970,
    "level": "intermediate",
    "scenario": "Trong buổi kiểm tra chất lượng, nhóm chúng tôi xem điểm CRITICAL của sản phẩm trước khi quyết định ra mắt.",
    "translationHint": "Quan trọng, nguy cấp, phê bình",
    "collocations": ["critical point", "critical review"],
    "upgradeModule": {
      "simpleSentence": "The situation is very dangerous and important.",
      "targetSlot": "dangerous and important",
      "academicOptions": [
        { "text": "pivotal moment", "nuance": "Thời điểm then chốt, mang tính xoay chuyển.", "formalityScore": 9 },
        { "text": "dire situation", "nuance": "Tình huống cực kỳ thảm khốc/nguy kịch.", "formalityScore": 10 },
        { "text": "crucial", "nuance": "Quyết định, cốt yếu.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "crit-", "meaning": "phán xét/phân loại (judge/decide)", "relatedWords": [{ "word": "critic", "meaning": "nhà phê bình" }, { "word": "crisis", "meaning": "khủng hoảng (điểm quyết định)" }, { "word": "criterion", "meaning": "tiêu chí" }] }
    }
  },
  {
    "id": "v444",
    "word": "DELIGHTED",
    "ipa": "dɪˈlaɪtɪd",
    "elo": 890,
    "level": "beginner",
    "scenario": "Cả nhà rất DELIGHTED khi cô con gái được nhận vào đội tuyển của trường, ai cũng gọi điện chúc mừng.",
    "translationHint": "Vui mừng, hài lòng",
    "collocations": ["delighted to hear", "delighted with the results"],
    "upgradeModule": {
      "simpleSentence": "She was very happy with the gift.",
      "targetSlot": "very happy",
      "academicOptions": [
        { "text": "elated", "nuance": "Phấn chấn, hân hoan (thường do thành công).", "formalityScore": 10 },
        { "text": "gratified", "nuance": "Hài lòng, mãn nguyện (do ước nguyện được đáp ứng).", "formalityScore": 9 },
        { "text": "overjoyed", "nuance": "Vui mừng khôn xiết.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "lact-", "meaning": "lôi cuốn (entice)", "relatedWords": [{ "word": "delectable", "meaning": "ngon lành/thú vị" }] }
    }
  },
  {
    "id": "v445",
    "word": "FRUSTRATED",
    "ipa": "frʌˈstreɪtɪd",
    "elo": 870,
    "level": "beginner",
    "scenario": "Cảm giác FRUSTRATED thật khó chịu khi thanh toán đơn hàng mà app ngân hàng cứ báo lỗi nhiều lần.",
    "translationHint": "Bực bội, nản lòng",
    "collocations": ["frustrated with the process", "become frustrated"],
    "upgradeModule": {
      "simpleSentence": "He feels bad because he can't solve the problem.",
      "targetSlot": "feels bad",
      "academicOptions": [
        { "text": "disheartened", "nuance": "Nản lòng, mất tinh thần.", "formalityScore": 9 },
        { "text": "exasperated", "nuance": "Bực tức đến cực độ.", "formalityScore": 10 },
        { "text": "thwarted", "nuance": "Bị ngăn cản, làm cho thất bại.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "frustra-", "meaning": "vô ích (in vain)", "relatedWords": [{ "word": "frustrate", "meaning": "làm hỏng kế hoạch/vô hiệu hóa" }] }
    }
  },
  {
    "id": "v446",
    "word": "GENUINE",
    "ipa": "ˈdʒenjuɪn",
    "elo": 880,
    "level": "beginner",
    "scenario": "Cô ấy là người GENUINE, luôn lắng nghe và nói lời cảm ơn thật lòng khi bạn giúp đỡ mình.",
    "translationHint": "Thật lòng, chân thành",
    "collocations": ["genuine smile", "genuine interest"],
    "upgradeModule": {
      "simpleSentence": "Is this a real leather bag?",
      "targetSlot": "real",
      "academicOptions": [
        { "text": "authentic", "nuance": "Xác thực, có nguồn gốc đáng tin.", "formalityScore": 10 },
        { "text": "sincere", "nuance": "Chân thành (cho cảm xúc/lời nói).", "formalityScore": 8 },
        { "text": "bona fide", "nuance": "Thật sự, thiện chí (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gen-", "meaning": "sinh ra (birth/race)", "relatedWords": [{ "word": "gender", "meaning": "giới tính" }, { "word": "gene", "meaning": "gen di truyền" }, { "word": "general", "meaning": "chung/phổ quát" }] }
    }
  },
  {
    "id": "v447",
    "word": "HESITATE",
    "ipa": "ˈhezɪteɪt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Nếu bạn cần giúp đỡ về bài tập, đừng HESITATE mà hãy hỏi tôi bất cứ lúc nào nhé.",
    "translationHint": "Do dự, ngập ngừng",
    "collocations": ["hesitate to ask", "don't hesitate to"],
    "upgradeModule": {
      "simpleSentence": "Don't wait, just do it.",
      "targetSlot": "wait",
      "academicOptions": [
        { "text": "vacillate", "nuance": "Lưỡng lự, thay đổi ý kiến liên tục.", "formalityScore": 10 },
        { "text": "waver", "nuance": "Dao động, không kiên định.", "formalityScore": 9 },
        { "text": "pause", "nuance": "Tạm dừng lại.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hes-", "meaning": "dính chặt/mắc kẹt (to stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính vào" }, { "word": "coherent", "meaning": "mạch lạc (dính kết)" }] }
    }
  },
  {
    "id": "v448",
    "word": "INFLUENCE",
    "ipa": "ˈɪnfluəns",
    "elo": 915,
    "level": "intermediate",
    "scenario": "Phong cách học tập của nhóm chúng tôi chịu INFLUENCE rõ rệt từ các video hướng dẫn trên YouTube.",
    "translationHint": "Ảnh hưởng, tác động",
    "collocations": ["social influence", "influence others"],
    "upgradeModule": {
      "simpleSentence": "The leader had a big effect on the group.",
      "targetSlot": "big effect",
      "academicOptions": [
        { "text": "profound impact", "nuance": "Tác động sâu sắc.", "formalityScore": 10 },
        { "text": "leverage", "nuance": "Tận dụng lợi thế để gây ảnh hưởng.", "formalityScore": 10 },
        { "text": "sway", "nuance": "Thuyết phục, làm dao động ý kiến.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong", "relatedWords": [] },
      "root": { "text": "flu-", "meaning": "chảy (to flow)", "relatedWords": [{ "word": "fluid", "meaning": "chất lỏng" }, { "word": "fluent", "meaning": "trôi chảy" }, { "word": "affluent", "meaning": "giàu có (tiền đổ về)" }] }
    }
  },
  {
    "id": "v449",
    "word": "URGENT",
    "ipa": "ˈɜːdʒənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Trường gửi thông báo URGENT yêu cầu sinh viên nộp lại hồ sơ đăng ký trước 5 giờ chiều nay.",
    "translationHint": "Khẩn cấp",
    "collocations": ["urgent deadline", "urgent action"],
    "upgradeModule": {
      "simpleSentence": "We need help right now.",
      "targetSlot": "right now",
      "academicOptions": [
        { "text": "immediate assistance", "nuance": "Sự trợ giúp tức thì.", "formalityScore": 9 },
        { "text": "imperative", "nuance": "Bắt buộc, khẩn thiết.", "formalityScore": 10 },
        { "text": "exigent", "nuance": "Cấp bách, đòi hỏi hành động ngay.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "urg-", "meaning": "thúc đẩy (to press)", "relatedWords": [{ "word": "urge", "meaning": "thúc giục" }] }
    }
  },
  {
    "id": "v450",
    "word": "VALUABLE",
    "ipa": "ˈvæljuəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Mỗi lần học nhóm, bạn ấy thường chia sẻ ghi chú VALUABLE giúp cả lớp hiểu bài nhanh hơn.",
    "translationHint": "Quý giá, có giá trị",
    "collocations": ["valuable feedback", "valuable lesson"],
    "upgradeModule": {
      "simpleSentence": "This watch is very expensive.",
      "targetSlot": "expensive",
      "academicOptions": [
        { "text": "precious", "nuance": "Quý báu (giá trị tinh thần).", "formalityScore": 9 },
        { "text": "inestimable", "nuance": "Không thể ước lượng được (giá trị quá lớn).", "formalityScore": 10 },
        { "text": "noteworthy", "nuance": "Đáng chú ý/có giá trị ghi nhận.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị", "relatedWords": [{ "word": "valid", "meaning": "hợp lệ" }, { "word": "valor", "meaning": "dũng cảm" }] }
    }
  },
  {
    "id": "v451",
    "word": "APPROPRIATE",
    "ipa": "əˈprəʊpriət",
    "elo": 960,
    "level": "intermediate",
    "scenario": "Trước khi đi dự đám cưới, Lan hỏi bạn xem bộ đồ này có APPROPRIATE không, hay nên chọn áo sơ mi lịch sự hơn.",
    "translationHint": "Phù hợp, thích hợp",
    "collocations": ["appropriate attire", "appropriate for the occasion"],
    "upgradeModule": {
      "simpleSentence": "Is this formal dress right for the party?",
      "targetSlot": "right",
      "academicOptions": [
        { "text": "appropriate attire", "nuance": "Trang phục phù hợp với hoàn cảnh/nghi thức.", "formalityScore": 9 },
        { "text": "fitting", "nuance": "Xứng đáng, vừa vặn với tình huống.", "formalityScore": 7 },
        { "text": "apt", "nuance": "Thích hợp, khéo léo (apt remark).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ap-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "proprius-", "meaning": "riêng biệt/đặc hữu (one's own)", "relatedWords": [{ "word": "property", "meaning": "tài sản/thuộc tính" }, { "word": "proper", "meaning": "đúng mực" }, { "word": "proprietor", "meaning": "chủ sở hữu" }] }
    }
  },
  {
    "id": "v452",
    "word": "BEHAVE",
    "ipa": "bɪˈheɪv",
    "elo": 820,
    "level": "beginner",
    "scenario": "Lần đầu gặp bố mẹ người yêu, Minh tự nhắc mình phải BEHAVE lịch sự và nói năng nhẹ nhàng.",
    "translationHint": "Cư xử, ăn ở",
    "collocations": ["behave politely", "behave well in public"],
    "upgradeModule": {
      "simpleSentence": "The children acted very well during the trip.",
      "targetSlot": "acted",
      "academicOptions": [
        { "text": "behave professionally", "nuance": "Hành xử một cách chuyên nghiệp.", "formalityScore": 8 },
        { "text": "conduct oneself", "nuance": "Cách một người tự dẫn dắt/thể hiện bản thân (rất trang trọng).", "formalityScore": 10 },
        { "text": "comport", "nuance": "Cư xử phù hợp với địa vị/hoàn cảnh.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "be-", "meaning": "hoàn toàn/xung quanh", "relatedWords": [] },
      "root": { "text": "have-", "meaning": "có/giữ (to have - nghĩa gốc là 'tự giữ mình')", "relatedWords": [{ "word": "habit", "meaning": "thói quen (thứ mình giữ)" }] }
    }
  },
  {
    "id": "v453",
    "word": "COINCIDENCE",
    "ipa": "kəʊˈɪnsɪdəns",
    "elo": 980,
    "level": "intermediate",
    "scenario": "Hôm nay mình gặp lại cô bạn cũ ở sân bay, đúng là một COINCIDENCE vì cả hai đều bay cùng một chuyến.",
    "translationHint": "Sự trùng hợp ngẫu nhiên",
    "collocations": ["by coincidence", "pure coincidence"],
    "upgradeModule": {
      "simpleSentence": "It was just a chance that we met at the airport.",
      "targetSlot": "chance",
      "academicOptions": [
        { "text": "remarkable coincidence", "nuance": "Một sự trùng hợp đáng chú ý.", "formalityScore": 8 },
        { "text": "fluke", "nuance": "Sự may mắn/trùng hợp ngẫu nhiên (thông dụng).", "formalityScore": 5 },
        { "text": "serendipity", "nuance": "Sự tình cờ may mắn tìm được thứ quý giá.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "co-", "meaning": "cùng nhau", "relatedWords": [] },
      "prefix2": { "text": "in-", "meaning": "vào/trên", "relatedWords": [] },
      "root": { "text": "cad/cid-", "meaning": "rơi (to fall - nghĩa là các sự kiện 'rơi vào nhau' cùng lúc)", "relatedWords": [{ "word": "accident", "meaning": "tai nạn" }, { "word": "incident", "meaning": "sự cố" }, { "word": "deciduous", "meaning": "rụng lá" }] }
    }
  },
  {
    "id": "v454",
    "word": "DETERMINED",
    "ipa": "dɪˈtɜːmɪnd",
    "elo": 880,
    "level": "beginner",
    "scenario": "Sau khi thi trượt một lần, An rất DETERMINED ôn lại từng chương và đặt mục tiêu đậu vào năm sau.",
    "translationHint": "Quyết tâm, kiên quyết",
    "collocations": ["determined to succeed", "a determined effort"],
    "upgradeModule": {
      "simpleSentence": "He is very firm about finishing the marathon.",
      "targetSlot": "firm",
      "academicOptions": [
        { "text": "resolute", "nuance": "Kiên định, không hề nao núng trước khó khăn.", "formalityScore": 9 },
        { "text": "dogged", "nuance": "Lỳ lợm, bền bỉ (như chó săn).", "formalityScore": 8 },
        { "text": "steadfast", "nuance": "Trung thành và kiên định.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "termin-", "meaning": "giới hạn/ranh giới (limit/end)", "relatedWords": [{ "word": "terminal", "meaning": "nhà ga cuối" }, { "word": "terminate", "meaning": "chấm dứt" }, { "word": "exterminate", "meaning": "hủy diệt" }] }
    }
  },
  {
    "id": "v455",
    "word": "ENCOURAGE",
    "ipa": "ɪnˈkʌrɪdʒ",
    "elo": 860,
    "level": "beginner",
    "scenario": "Cô giáo luôn ENCOURAGE học sinh nói tiếng Anh dù còn mắc lỗi, vì như vậy các em sẽ tự tin hơn.",
    "translationHint": "Khuyến khích, động viên",
    "collocations": ["encourage students", "encourage someone to speak"],
    "upgradeModule": {
      "simpleSentence": "The boss told me to keep working hard.",
      "targetSlot": "told me to keep",
      "academicOptions": [
        { "text": "encourage growth", "nuance": "Thúc đẩy sự tăng trưởng.", "formalityScore": 8 },
        { "text": "incentivize", "nuance": "Khuyến khích bằng lợi ích/phần thưởng.", "formalityScore": 10 },
        { "text": "foster", "nuance": "Nuôi dưỡng, thúc đẩy (thường dùng cho kỹ năng/môi trường).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "en-", "meaning": "làm cho/vào trong", "relatedWords": [] },
      "root": { "text": "cour/cor-", "meaning": "trái tim (heart - nghĩa là truyền thêm 'tim'/sức mạnh cho ai đó)", "relatedWords": [{ "word": "core", "meaning": "cốt lõi" }, { "word": "cordial", "meaning": "thân ái" }, { "word": "courage", "meaning": "dũng cảm" }] }
    }
  },
  {
    "id": "v456",
    "word": "FAMILIAR",
    "ipa": "fəˈmɪliə(r)",
    "elo": 810,
    "level": "beginner",
    "scenario": "Vừa bước vào quán cà phê nhỏ ở góc phố, Hương thấy không khí rất FAMILIAR như thể đã đến đây nhiều lần.",
    "translationHint": "Quen thuộc",
    "collocations": ["familiar face", "familiar with the topic"],
    "upgradeModule": {
      "simpleSentence": "I know this place very well.",
      "targetSlot": "know this place very well",
      "academicOptions": [
        { "text": "intimately familiar with", "nuance": "Cực kỳ am tường, hiểu rõ như lòng bàn tay.", "formalityScore": 9 },
        { "text": "acquainted with", "nuance": "Quen biết, có biết qua (mức độ thấp hơn).", "formalityScore": 8 },
        { "text": "conversant with", "nuance": "Thông thạo, có thể nói chuyện sâu về vấn đề đó.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "famil-", "meaning": "gia đình (family - nghĩa là quen thuộc như người trong nhà)", "relatedWords": [{ "word": "family", "meaning": "gia đình" }, { "word": "familiarity", "meaning": "sự thân thuộc" }] }
    }
  },
  {
    "id": "v457",
    "word": "GENEROUS",
    "ipa": "ˈdʒenərəs",
    "elo": 835,
    "level": "beginner",
    "scenario": "Chú chủ quán phở hôm nay rất GENEROUS, cho thêm một tô thịt bò mà không tính thêm tiền.",
    "translationHint": "Hào phóng, rộng lượng",
    "collocations": ["generous tip", "generous with their time"],
    "upgradeModule": {
      "simpleSentence": "He gave a very big tip to the waiter.",
      "targetSlot": "big",
      "academicOptions": [
        { "text": "generous contribution", "nuance": "Sự đóng góp hào phóng và đáng kể.", "formalityScore": 8 },
        { "text": "magnanimous", "nuance": "Hào hiệp, cao thượng.", "formalityScore": 10 },
        { "text": "bountiful", "nuance": "Dồi dào, hậu hĩnh.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gener-", "meaning": "giống nòi/sinh ra (race/birth)", "relatedWords": [{ "word": "generate", "meaning": "tạo ra" }, { "word": "general", "meaning": "chung/phổ quát" }] }
    }
  },
  {
    "id": "v458",
    "word": "HESITATE",
    "ipa": "ˈhezɪteɪt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Khi cô nhân viên hỏi có muốn thêm bánh không, tôi HESITATE một lúc rồi mới gật đầu.",
    "translationHint": "Do dự, ngập ngừng",
    "collocations": ["hesitate to ask", "hesitate before answering"],
    "upgradeModule": {
      "simpleSentence": "Don't wait, just do it.",
      "targetSlot": "wait",
      "academicOptions": [
        { "text": "vacillate", "nuance": "Lưỡng lự, thay đổi ý kiến liên tục.", "formalityScore": 10 },
        { "text": "waver", "nuance": "Dao động, không kiên định.", "formalityScore": 9 },
        { "text": "pause", "nuance": "Tạm dừng lại.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hes-", "meaning": "dính chặt/mắc kẹt (to stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính vào" }, { "word": "coherent", "meaning": "mạch lạc" }] }
    }
  },
  {
    "id": "v459",
    "word": "IMITATE",
    "ipa": "ˈɪmɪteɪt",
    "elo": 940,
    "level": "intermediate",
    "scenario": "Bé An rất thích IMITATE cách bố nói chuyện điện thoại, cả nhà nghe xong đều bật cười.",
    "translationHint": "Bắt chước, nhại lại",
    "collocations": ["imitate a teacher", "imitate someone's accent"],
    "upgradeModule": {
      "simpleSentence": "He tried to copy the style of the famous artist.",
      "targetSlot": "copy",
      "academicOptions": [
        { "text": "emulate", "nuance": "Bắt chước để noi gương và cố gắng đạt được thành tựu tương tự.", "formalityScore": 9 },
        { "text": "mimic", "nuance": "Nhại lại (thường mang tính giải trí hoặc châm chọc).", "formalityScore": 6 },
        { "text": "replicate", "nuance": "Tái tạo, sao chép chính xác.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "imag-", "meaning": "hình ảnh (image/likeness)", "relatedWords": [{ "word": "image", "meaning": "hình ảnh" }, { "word": "imagination", "meaning": "tưởng tượng" }] }
    }
  },
  {
    "id": "v460",
    "word": "JEALOUS",
    "ipa": "ˈdʒeləs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Thấy bạn thân được thăng chức, Hải cảm thấy hơi JEALOUS nhưng vẫn chúc mừng bạn thật lòng.",
    "translationHint": "Ghen tị, ghen tuông",
    "collocations": ["feel jealous", "jealous of someone"],
    "upgradeModule": {
      "simpleSentence": "He was angry because his friend got a new car.",
      "targetSlot": "angry",
      "academicOptions": [
        { "text": "envious of", "nuance": "Thèm muốn thứ người khác có.", "formalityScore": 8 },
        { "text": "resentful", "nuance": "Bực bội, uất ức vì cảm thấy bất công.", "formalityScore": 9 },
        { "text": "green-eyed", "nuance": "Mắt xanh vì ghen tị (thành ngữ).", "formalityScore": 5 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "zelos-", "meaning": "nhiệt huyết (zeal)", "relatedWords": [{ "word": "zeal", "meaning": "lòng nhiệt thành" }, { "word": "zealous", "meaning": "hăng hái" }] }
    }
  },
  {
    "id": "v461",
    "word": "KNOWLEDGEABLE",
    "ipa": "ˈnɒlɪdʒəbl",
    "elo": 950,
    "level": "intermediate",
    "scenario": "Ông Tuấn rất KNOWLEDGEABLE về lịch sử nên buổi hướng dẫn tham quan bảo tàng rất thú vị.",
    "translationHint": "Am hiểu, có kiến thức rộng",
    "collocations": ["knowledgeable about history", "knowledgeable staff"],
    "upgradeModule": {
      "simpleSentence": "He knows a lot about computers.",
      "targetSlot": "knows a lot",
      "academicOptions": [
        { "text": "highly knowledgeable", "nuance": "Cực kỳ am hiểu và có kiến thức chuyên sâu.", "formalityScore": 8 },
        { "text": "erudite", "nuance": "Thông thái, uyên bác.", "formalityScore": 10 },
        { "text": "well-informed", "nuance": "Nắm bắt thông tin tốt.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "know-", "meaning": "biết", "relatedWords": [] },
      "root2": { "text": "ledge/log-", "meaning": "lý lẽ/lời nói", "relatedWords": [] }
    }
  },
  {
    "id": "v462",
    "word": "LIMIT",
    "ipa": "ˈlɪmɪt",
    "elo": 815,
    "level": "beginner",
    "scenario": "Ứng dụng ngân hàng có LIMIT số tiền chuyển khoản mỗi ngày, nên bạn nên kiểm tra trước khi thanh toán.",
    "translationHint": "Giới hạn",
    "collocations": ["daily limit", "set a limit"],
    "upgradeModule": {
      "simpleSentence": "We need to stop the amount of sugar we eat.",
      "targetSlot": "stop the amount of",
      "academicOptions": [
        { "text": "curtail consumption", "nuance": "Cắt giảm sự tiêu thụ (rất trang trọng).", "formalityScore": 10 },
        { "text": "restrict", "nuance": "Hạn chế, thắt chặt (theo quy định).", "formalityScore": 8 },
        { "text": "cap", "nuance": "Đặt mức trần.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "limin-", "meaning": "ngưỡng cửa/ranh giới (threshold)", "relatedWords": [{ "word": "eliminate", "meaning": "loại bỏ" }, { "word": "subliminal", "meaning": "dưới ngưỡng nhận thức" }] }
    }
  },
  {
    "id": "v463",
    "word": "MOTIVATE",
    "ipa": "ˈməʊtɪveɪt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Mục tiêu chạy bộ 5 km vào cuối tháng MOTIVATE Linh đi tập đều đặn mỗi sáng.",
    "translationHint": "Thúc đẩy, tạo động lực",
    "collocations": ["motivate employees", "motivate yourself"],
    "upgradeModule": {
      "simpleSentence": "The teacher tried to make the students want to learn.",
      "targetSlot": "make the students want to learn",
      "academicOptions": [
        { "text": "motivate the staff", "nuance": "Truyền cảm hứng và động lực cho nhân viên.", "formalityScore": 8 },
        { "text": "incentivize", "nuance": "Khuyến khích bằng phần thưởng hoặc lợi ích.", "formalityScore": 10 },
        { "text": "inspire", "nuance": "Truyền cảm hứng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "mot-", "meaning": "di chuyển (to move)", "relatedWords": [{ "word": "motion", "meaning": "chuyển động" }, { "word": "motor", "meaning": "động cơ" }] }
    }
  },
  {
    "id": "v464",
    "word": "NOTICE",
    "ipa": "ˈnəʊtɪs",
    "elo": 810,
    "level": "beginner",
    "scenario": "Khi đi ngang qua công viên, Nam NOTICE một chú chó con đang run rẩy bên bờ hồ.",
    "translationHint": "Để ý thấy, nhận ra",
    "collocations": ["notice a mistake", "notice the change"],
    "upgradeModule": {
      "simpleSentence": "Did you see the small change in the room?",
      "targetSlot": "see",
      "academicOptions": [
        { "text": "observe the discrepancy", "nuance": "Quan sát thấy sự khác biệt/sai lệch.", "formalityScore": 9 },
        { "text": "perceive", "nuance": "Nhận thức/cảm nhận được.", "formalityScore": 10 },
        { "text": "detect", "nuance": "Dò tìm/phát hiện ra.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "not-", "meaning": "biết/đánh dấu (to know/mark)", "relatedWords": [{ "word": "note", "meaning": "ghi chú" }, { "word": "notable", "meaning": "đáng chú ý" }] }
    }
  },
  {
    "id": "v465",
    "word": "OBVIOUS",
    "ipa": "ˈɒbviəs",
    "elo": 815,
    "level": "beginner",
    "scenario": "Bài toán này khá OBVIOUS: nếu nhân hai vế với 2 thì bạn sẽ thấy đáp án ngay.",
    "translationHint": "Rõ ràng, hiển nhiên",
    "collocations": ["obvious answer", "it is obvious that"],
    "upgradeModule": {
      "simpleSentence": "The answer is very easy to see.",
      "targetSlot": "easy to see",
      "academicOptions": [
        { "text": "it is glaringly obvious", "nuance": "Rõ ràng một cách chói mắt.", "formalityScore": 8 },
        { "text": "evident", "nuance": "Hiển nhiên qua bằng chứng.", "formalityScore": 9 },
        { "text": "manifest", "nuance": "Lộ rõ, biểu hiện rõ ràng.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "đối diện/ngang qua", "relatedWords": [] },
      "root": { "text": "via-", "meaning": "con đường (way)", "relatedWords": [{ "word": "via", "meaning": "thông qua" }, { "word": "deviate", "meaning": "chệch đường" }] }
    }
  },
  {
    "id": "v466",
    "word": "PATIENT",
    "ipa": "ˈpeɪʃnt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Dạy con đi xe đạp đòi hỏi bố mẹ phải PATIENT, vì con sẽ ngã nhiều lần trước khi làm được.",
    "translationHint": "Kiên nhẫn",
    "collocations": ["be patient", "patient with children"],
    "upgradeModule": {
      "simpleSentence": "You have to wait for the results.",
      "targetSlot": "wait",
      "academicOptions": [
        { "text": "be patient with", "nuance": "Kiên nhẫn với ai đó/việc gì đó.", "formalityScore": 7 },
        { "text": "forbearing", "nuance": "Chịu đựng, bao dung.", "formalityScore": 10 },
        { "text": "uncomplaining", "nuance": "Không than phiền, cam chịu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "pas/path-", "meaning": "chịu đựng/cảm xúc", "relatedWords": [{ "word": "passion", "meaning": "đam mê" }, { "word": "passive", "meaning": "bị động" }] }
    }
  },
  {
    "id": "v467",
    "word": "QUARREL",
    "ipa": "ˈkwɒrəl",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Hai anh em trong nhà thường QUARREL về chuyện ai được dùng máy tính trước, nhưng tối đến lại làm hòa.",
    "translationHint": "Cãi vã, tranh chấp",
    "collocations": ["quarrel over money", "quarrel with a friend"],
    "upgradeModule": {
      "simpleSentence": "The couple had a small fight about money.",
      "targetSlot": "fight",
      "academicOptions": [
        { "text": "domestic quarrel", "nuance": "Cuộc cãi vã trong gia đình.", "formalityScore": 8 },
        { "text": "altercation", "nuance": "Cuộc đấu khẩu ồn ào.", "formalityScore": 10 },
        { "text": "dispute", "nuance": "Tranh chấp.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "queri-", "meaning": "phàn nàn (to complain)", "relatedWords": [{ "word": "querulous", "meaning": "hay phàn nàn" }] }
    }
  },
  {
    "id": "v468",
    "word": "REASONABLE",
    "ipa": "ˈriːznəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Giá vé xem phim ở rạp này khá REASONABLE so với mặt bằng chung, nên nhóm bạn quyết định đi thử.",
    "translationHint": "Hợp lý, phải chăng",
    "collocations": ["reasonable price", "reasonable request"],
    "upgradeModule": {
      "simpleSentence": "The price of the house is fair.",
      "targetSlot": "fair",
      "academicOptions": [
        { "text": "reasonable request", "nuance": "Một yêu cầu hợp tình hợp lý.", "formalityScore": 8 },
        { "text": "justifiable", "nuance": "Chính đáng.", "formalityScore": 10 },
        { "text": "affordable", "nuance": "Giá cả phải chăng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "reason-", "meaning": "lý trí/tính toán", "relatedWords": [{ "word": "rational", "meaning": "hợp lý" }] }
    }
  },
  {
    "id": "v469",
    "word": "STUBBORN",
    "ipa": "ˈstʌbən",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bà nội rất STUBBORN, dù con cháu khuyên thế nào bà cũng nhất định làm theo ý mình.",
    "translationHint": "Bướng bỉnh, lỳ lợm",
    "collocations": ["stubborn stain", "stubborn child"],
    "upgradeModule": {
      "simpleSentence": "He refuses to change his mind.",
      "targetSlot": "refuses to change his mind",
      "academicOptions": [
        { "text": "stubbornly refuse", "nuance": "Từ chối một cách bướng bỉnh.", "formalityScore": 7 },
        { "text": "obstinate", "nuance": "Ngoan cố, khó bảo.", "formalityScore": 9 },
        { "text": "intransigent", "nuance": "Cứng nhắc, không thỏa hiệp.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "stub-", "meaning": "gốc cây", "relatedWords": [{ "word": "stub", "meaning": "mẩu" }] }
    }
  },
  {
    "id": "v470",
    "word": "TEMPORARY",
    "ipa": "ˈtemprəri",
    "elo": 870,
    "level": "beginner",
    "scenario": "Vì phòng chính đang sửa điện, văn phòng đặt một bàn TEMPORARY gần cửa sổ cho nhân viên làm việc.",
    "translationHint": "Tạm thời",
    "collocations": ["temporary job", "temporary solution"],
    "upgradeModule": {
      "simpleSentence": "This is a short-term solution.",
      "targetSlot": "short-term",
      "academicOptions": [
        { "text": "temporary measure", "nuance": "Biện pháp tạm thời.", "formalityScore": 8 },
        { "text": "transient", "nuance": "Thoáng qua, ngắn ngủi.", "formalityScore": 10 },
        { "text": "provisional", "nuance": "Tạm thời (chờ thay thế).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "temp-", "meaning": "thời gian", "relatedWords": [{ "word": "tempo", "meaning": "nhịp độ" }, { "word": "contemporary", "meaning": "đương đại" }] }
    }
  },
  {
    "id": "v471",
    "word": "URGENT",
    "ipa": "ˈɜːdʒənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Đồng nghiệp gửi email URGENT lúc 8 giờ tối nhờ kiểm tra lại bảng số liệu trước sáng mai.",
    "translationHint": "Khẩn cấp",
    "collocations": ["urgent matter", "urgent need"],
    "upgradeModule": {
      "simpleSentence": "We need to fix this problem very soon.",
      "targetSlot": "very soon",
      "academicOptions": [
        { "text": "urgent matter", "nuance": "Vấn đề cấp bách cần xử lý ngay.", "formalityScore": 8 },
        { "text": "pressing issue", "nuance": "Vấn đề nhức nhối/cấp thiết.", "formalityScore": 9 },
        { "text": "imperative", "nuance": "Bắt buộc, khẩn thiết yếu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "urg-", "meaning": "thúc đẩy/ép", "relatedWords": [{ "word": "urge", "meaning": "thúc giục" }] }
    }
  },
  {
    "id": "v472",
    "word": "VAGUE",
    "ipa": "veɪɡ",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Hướng dẫn trong sách về cách cài đặt phần mềm khá VAGUE, nên tôi phải tìm thêm video để làm theo.",
    "translationHint": "Mơ hồ, không rõ ràng",
    "collocations": ["vague answer", "vague idea"],
    "upgradeModule": {
      "simpleSentence": "The instructions were not clear.",
      "targetSlot": "not clear",
      "academicOptions": [
        { "text": "vague description", "nuance": "Sự mô tả lờ mờ, thiếu chi tiết.", "formalityScore": 8 },
        { "text": "ambiguous", "nuance": "Mơ hồ, có thể hiểu theo nhiều nghĩa.", "formalityScore": 10 },
        { "text": "obscure", "nuance": "Tối nghĩa, khó hiểu.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "vagus-", "meaning": "lang thang (nghĩa gốc là ý nghĩa 'đi lang thang')", "relatedWords": [{ "word": "vagrant", "meaning": "người sống lang thang" }] }
    }
  },
  {
    "id": "v473",
    "word": "WILLING",
    "ipa": "ˈwɪlɪŋ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Chị Mai rất WILLING giúp các bạn trẻ chỉnh sửa CV, và chị luôn trả lời tin nhắn rất nhanh.",
    "translationHint": "Sẵn lòng, tự nguyện",
    "collocations": ["willing to help", "willing to compromise"],
    "upgradeModule": {
      "simpleSentence": "He is ready to help his neighbors.",
      "targetSlot": "ready",
      "academicOptions": [
        { "text": "willingness to cooperate", "nuance": "Sự sẵn lòng hợp tác.", "formalityScore": 8 },
        { "text": "amenable", "nuance": "Dễ bảo, sẵn lòng tuân theo.", "formalityScore": 10 },
        { "text": "inclined", "nuance": "Có xu hướng/muốn làm gì đó.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "will-", "meaning": "ý muốn", "relatedWords": [{ "word": "willpower", "meaning": "nghị lực" }] }
    }
  },
  {
    "id": "v474",
    "word": "ACCURATE",
    "ipa": "ˈækjərət",
    "elo": 880,
    "level": "beginner",
    "scenario": "Trước khi nộp báo cáo, Hà kiểm tra lại từng con số để chắc rằng mọi thông tin đều ACCURATE.",
    "translationHint": "Chính xác",
    "collocations": ["accurate information", "accurate estimate"],
    "upgradeModule": {
      "simpleSentence": "The map is very correct.",
      "targetSlot": "correct",
      "academicOptions": [
        { "text": "highly accurate", "nuance": "Chính xác cao.", "formalityScore": 8 },
        { "text": "precise", "nuance": "Tỉ mỉ, chính xác tuyệt đối.", "formalityScore": 10 },
        { "text": "exact", "nuance": "Chuẩn xác.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad/ac-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "cur-", "meaning": "chăm sóc (care - nghĩa gốc là được làm với sự chăm sóc kỹ lưỡng)", "relatedWords": [{ "word": "cure", "meaning": "chữa trị" }, { "word": "secure", "meaning": "an toàn" }] }
    }
  },
  {
    "id": "v475",
    "word": "BELIEVABLE",
    "ipa": "bɪˈliːvəbl",
    "elo": 815,
    "level": "beginner",
    "scenario": "Câu chuyện bạn quên ví ở nhà nghe không BELIEVABLE lắm, nên tôi muốn xem lại hóa đơn.",
    "translationHint": "Có thể tin được",
    "collocations": ["believable story", "believable excuse"],
    "upgradeModule": {
      "simpleSentence": "His excuse sounds like it could be true.",
      "targetSlot": "sounds like it could be true",
      "academicOptions": [
        { "text": "plausible explanation", "nuance": "Lời giải thích hợp lý, đáng tin.", "formalityScore": 9 },
        { "text": "credible", "nuance": "Đáng tin cậy.", "formalityScore": 10 },
        { "text": "convincing", "nuance": "Có sức thuyết phục.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "believe-", "meaning": "tin tưởng/yêu quý", "relatedWords": [{ "word": "belief", "meaning": "niềm tin" }] }
    }
  },
  {
    "id": "v476",
    "word": "CONVENIENT",
    "ipa": "kənˈviːniənt",
    "elo": 820,
    "level": "beginner",
    "scenario": "Ứng dụng đặt xe này rất CONVENIENT vì chỉ cần vài bước là có xe đến đón trước cổng nhà.",
    "translationHint": "Tiện lợi",
    "collocations": ["convenient location", "convenient for everyone"],
    "upgradeModule": {
      "simpleSentence": "The hotel location is very good for tourists.",
      "targetSlot": "good",
      "academicOptions": [
        { "text": "conveniently located", "nuance": "Vị trí thuận tiện.", "formalityScore": 8 },
        { "text": "advantageous", "nuance": "Có lợi thế.", "formalityScore": 10 },
        { "text": "expedient", "nuance": "Tiện lợi (thực dụng).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "ven-", "meaning": "đến (to come)", "relatedWords": [{ "word": "event", "meaning": "sự kiện" }, { "word": "venue", "meaning": "địa điểm" }] }
    }
  },
  {
    "id": "v477",
    "word": "DEPENDABLE",
    "ipa": "dɪˈpendəbl",
    "elo": 930,
    "level": "intermediate",
    "scenario": "Anh Hùng là người DEPENDABLE trong nhóm dự án, lúc nào cũng hoàn thành việc đúng hạn.",
    "translationHint": "Đáng tin cậy",
    "collocations": ["dependable friend", "dependable service"],
    "upgradeModule": {
      "simpleSentence": "My car is old but I can trust it.",
      "targetSlot": "I can trust it",
      "academicOptions": [
        { "text": "highly dependable", "nuance": "Cực kỳ đáng tin cậy.", "formalityScore": 8 },
        { "text": "reliable", "nuance": "Đáng tin.", "formalityScore": 7 },
        { "text": "steadfast", "nuance": "Kiên định.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "de-", "meaning": "xuống/từ", "relatedWords": [] },
      "root": { "text": "pend-", "meaning": "treo (to hang - nghĩa gốc là treo mình/dựa dẫm vào cái gì đó)", "relatedWords": [{ "word": "pendant", "meaning": "mặt dây chuyền" }, { "word": "suspend", "meaning": "đình chỉ" }] }
    }
  },
  {
    "id": "v478",
    "word": "EFFECTIVE",
    "ipa": "ɪˈfektɪv",
    "elo": 850,
    "level": "beginner",
    "scenario": "Chia nhỏ bài tập thành từng phần là cách EFFECTIVE để học nhanh và nhớ lâu hơn.",
    "translationHint": "Hiệu quả",
    "collocations": ["effective method", "effective way to learn"],
    "upgradeModule": {
      "simpleSentence": "The new law is working well.",
      "targetSlot": "working well",
      "academicOptions": [
        { "text": "highly effective", "nuance": "Đạt được hiệu quả mong muốn rõ rệt.", "formalityScore": 8 },
        { "text": "efficacious", "nuance": "Có hiệu lực (thuốc).", "formalityScore": 10 },
        { "text": "potent", "nuance": "Mạnh mẽ, có tác động lớn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex/ef-", "meaning": "ra ngoài", "relatedWords": [] },
      "root": { "text": "fic-", "meaning": "làm (to make)", "relatedWords": [{ "word": "efficient", "meaning": "năng suất" }] }
    }
  },
  {
    "id": "v479",
    "word": "GRATEFUL",
    "ipa": "ˈɡreɪtfl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Cảm ơn bạn đã đến giúp tôi chuyển nhà, tôi rất GRATEFUL vì bạn đã dành cả buổi sáng cuối tuần.",
    "translationHint": "Biết ơn",
    "collocations": ["grateful for your help", "feel grateful"],
    "upgradeModule": {
      "simpleSentence": "I am very thankful for your help.",
      "targetSlot": "thankful",
      "academicOptions": [
        { "text": "deeply grateful", "nuance": "Biết ơn sâu sắc.", "formalityScore": 8 },
        { "text": "indebted to", "nuance": "Mắc nợ/biết ơn ai đó.", "formalityScore": 10 },
        { "text": "appreciative", "nuance": "Biết trân trọng.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "grat-", "meaning": "lòng tốt/miễn phí", "relatedWords": [{ "word": "gratitude", "meaning": "lòng biết ơn" }, { "word": "gratuitous", "meaning": "miễn phí" }] }
    }
  },
  {
    "id": "v480",
    "word": "HONEST",
    "ipa": "ˈɒnɪst",
    "elo": 810,
    "level": "beginner",
    "scenario": "Khi bạn hỏi ý kiến về bài thuyết trình, tôi sẽ HONEST nói rằng phần mở đầu còn hơi dài.",
    "translationHint": "Thành thật",
    "collocations": ["honest opinion", "be honest with someone"],
    "upgradeModule": {
      "simpleSentence": "He gave a very true answer.",
      "targetSlot": "true",
      "academicOptions": [
        { "text": "candid", "nuance": "Thẳng thắn.", "formalityScore": 9 },
        { "text": "forthright", "nuance": "Bộc trực.", "formalityScore": 10 },
        { "text": "sincere", "nuance": "Chân thành.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "honos-", "meaning": "danh dự", "relatedWords": [{ "word": "honor", "meaning": "danh dự" }] }
    }
  },
  {
    "id": "v481",
    "word": "IGNORE",
    "ipa": "ɪɡˈnɔː(r)",
    "elo": 820,
    "level": "beginner",
    "scenario": "Khi có người bình luận tiêu cực dưới bài đăng, tốt nhất bạn nên IGNORE và tập trung vào nội dung của mình.",
    "translationHint": "Phớt lờ, lờ đi",
    "collocations": ["ignore the comments", "ignore the warning"],
    "upgradeModule": {
      "simpleSentence": "Don't pay attention to his mean comments.",
      "targetSlot": "Don't pay attention to",
      "academicOptions": [
        { "text": "disregard", "nuance": "Coi thường, không thèm để ý.", "formalityScore": 9 },
        { "text": "overlook", "nuance": "Vô tình bỏ qua hoặc lờ đi (lỗi lầm).", "formalityScore": 8 },
        { "text": "neglect", "nuance": "Bỏ bê (thường dùng cho nhiệm vụ/trách nhiệm).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in/ig-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "gno-", "meaning": "biết (to know - nghĩa gốc là 'không muốn biết')", "relatedWords": [{ "word": "know", "meaning": "biết" }, { "word": "recognize", "meaning": "nhận ra" }, { "word": "agnostic", "meaning": "người theo thuyết bất khả tri" }] }
    }
  },
  {
    "id": "v482",
    "word": "INTENTION",
    "ipa": "ɪnˈtenʃn",
    "elo": 910,
    "level": "intermediate",
    "scenario": "Dù INTENTION của bạn là tốt, nhưng việc tự ý đổi lịch họp đã khiến cả nhóm bị động.",
    "translationHint": "Ý định, mục đích",
    "collocations": ["good intention", "clear intention"],
    "upgradeModule": {
      "simpleSentence": "What is your plan for the future?",
      "targetSlot": "plan",
      "academicOptions": [
        { "text": "objective", "nuance": "Mục tiêu cụ thể, khách quan.", "formalityScore": 9 },
        { "text": "endeavor", "nuance": "Sự nỗ lực hướng tới mục tiêu (rất trang trọng).", "formalityScore": 10 },
        { "text": "aspiration", "nuance": "Nguyện vọng, khát vọng.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào/hướng tới", "relatedWords": [] },
      "root": { "text": "tend/tens-", "meaning": "căng ra/vươn tới (to stretch - vươn tâm trí tới một mục tiêu)", "relatedWords": [{ "word": "extend", "meaning": "mở rộng" }, { "word": "tension", "meaning": "căng thẳng" }, { "word": "tendency", "meaning": "xu hướng" }] }
    }
  },
  {
    "id": "v483",
    "word": "MANAGE",
    "ipa": "ˈmænɪdʒ",
    "elo": 850,
    "level": "beginner",
    "scenario": "Sinh viên năm nhất phải MANAGE thời gian giữa việc học, làm thêm và sinh hoạt câu lạc bộ.",
    "translationHint": "Quản lý, xoay xở",
    "collocations": ["manage time", "manage a budget"],
    "upgradeModule": {
      "simpleSentence": "He can deal with difficult customers.",
      "targetSlot": "deal with",
      "academicOptions": [
        { "text": "effectively manage", "nuance": "Quản lý một cách hiệu quả.", "formalityScore": 8 },
        { "text": "administer", "nuance": "Điều hành, quản trị (hệ thống/thuốc).", "formalityScore": 10 },
        { "text": "supervise", "nuance": "Giám sát công việc của người khác.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "man-", "meaning": "tay (hand - nghĩa gốc là huấn luyện/điều khiển ngựa bằng tay)", "relatedWords": [{ "word": "manual", "meaning": "thủ công" }, { "word": "manipulate", "meaning": "thao túng/điều khiển" }, { "word": "manuscript", "meaning": "bản viết tay" }] }
    }
  },
  {
    "id": "v484",
    "word": "NECESSARY",
    "ipa": "ˈnesəsəri",
    "elo": 840,
    "level": "beginner",
    "scenario": "Trước chuyến đi biển, cả nhà kiểm tra danh sách đồ dùng NECESSARY như kem chống nắng và thuốc cảm.",
    "translationHint": "Cần thiết",
    "collocations": ["necessary documents", "it is necessary to"],
    "upgradeModule": {
      "simpleSentence": "Food is needed for survival.",
      "targetSlot": "needed",
      "academicOptions": [
        { "text": "essential", "nuance": "Thiết yếu, thuộc về bản chất.", "formalityScore": 9 },
        { "text": "indispensable", "nuance": "Không thể thiếu, không thể thay thế.", "formalityScore": 10 },
        { "text": "imperative", "nuance": "Cấp bách, bắt buộc.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ne-", "meaning": "không (not)", "relatedWords": [] },
      "root": { "text": "ced-", "meaning": "nhường bước/đi (to yield - nghĩa gốc là thứ không thể nhường bước/bỏ qua)", "relatedWords": [{ "word": "cede", "meaning": "nhượng bộ" }, { "word": "precede", "meaning": "đi trước" }, { "word": "process", "meaning": "quá trình" }] }
    }
  },
  {
    "id": "v485",
    "word": "OPTIMISTIC",
    "ipa": "ˌɒptɪˈmɪstɪk",
    "elo": 840,
    "level": "beginner",
    "scenario": "Dù kết quả đầu tiên chưa tốt, Thảo vẫn OPTIMISTIC rằng dự án sẽ thành công trong vài tháng tới.",
    "translationHint": "Lạc quan",
    "collocations": ["optimistic about the future", "stay optimistic"],
    "upgradeModule": {
      "simpleSentence": "He is very positive about the new project.",
      "targetSlot": "positive",
      "academicOptions": [
        { "text": "cautiously optimistic", "nuance": "Lạc quan một cách thận trọng.", "formalityScore": 9 },
        { "text": "sanguine", "nuance": "Lạc quan, tràn đầy hy vọng (ngay cả khi khó khăn).", "formalityScore": 10 },
        { "text": "buoyant", "nuance": "Vui vẻ, sôi nổi, dễ phục hồi tinh thần.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "optim-", "meaning": "tốt nhất (best)", "relatedWords": [{ "word": "optimum", "meaning": "tối ưu" }, { "word": "optimize", "meaning": "tối ưu hóa" }] },
      "suffix": { "text": "-istic", "meaning": "thuộc về niềm tin/đặc điểm", "relatedWords": [] }
    }
  },
  {
    "id": "v486",
    "word": "PARTIAL",
    "ipa": "ˈpɑːʃl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bản tóm tắt này chỉ là PARTIAL nội dung của cuộc họp, bạn cần đọc thêm biên bản đầy đủ.",
    "translationHint": "Một phần, thiên vị",
    "collocations": ["partial payment", "partial answer"],
    "upgradeModule": {
      "simpleSentence": "The results were only a small success.",
      "targetSlot": "small",
      "academicOptions": [
        { "text": "partial results", "nuance": "Kết quả bước đầu/chưa đầy đủ.", "formalityScore": 8 },
        { "text": "fragmentary", "nuance": "Rời rạc, gồm nhiều mảnh nhỏ.", "formalityScore": 10 },
        { "text": "biased", "nuance": "Thiên vị (một nghĩa khác của partial).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "part-", "meaning": "phần (part)", "relatedWords": [{ "word": "partition", "meaning": "vách ngăn" }, { "word": "impartial", "meaning": "công bằng (không đứng về phe nào)" }, { "word": "particle", "meaning": "hạt nhỏ" }] }
    }
  },
  {
    "id": "v487",
    "word": "QUICKLY",
    "ipa": "ˈkwɪkli",
    "elo": 800,
    "level": "beginner",
    "scenario": "Nếu cần giấy tờ gấp, bộ phận hành chính có thể in và gửi lại QUICKLY trong buổi sáng.",
    "translationHint": "Nhanh chóng",
    "collocations": ["respond quickly", "work quickly"],
    "upgradeModule": {
      "simpleSentence": "The technology is changing very fast.",
      "targetSlot": "very fast",
      "academicOptions": [
        { "text": "rapidly evolving", "nuance": "Phát triển một cách nhanh chóng và mạnh mẽ.", "formalityScore": 9 },
        { "text": "swiftly", "nuance": "Nhanh nhẹn, không chậm trễ.", "formalityScore": 8 },
        { "text": "expeditiously", "nuance": "Khẩn trương và hiệu quả (thường dùng trong công việc).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "quick-", "meaning": "sống/nhanh (alive/swift - nghĩa gốc là còn sống, cử động nhanh)", "relatedWords": [{ "word": "quicken", "meaning": "làm nhanh thêm" }] }
    }
  },
  {
    "id": "v488",
    "word": "REACTION",
    "ipa": "riˈækʃn",
    "elo": 820,
    "level": "beginner",
    "scenario": "REACTION của khách hàng khi nhận được món quà rất vui, ai cũng khen thiết kế đẹp và tinh tế.",
    "translationHint": "Phản ứng",
    "collocations": ["first reaction", "positive reaction"],
    "upgradeModule": {
      "simpleSentence": "What was his answer to your question?",
      "targetSlot": "answer",
      "academicOptions": [
        { "text": "immediate response", "nuance": "Sự phản hồi ngay lập tức.", "formalityScore": 8 },
        { "text": "backlash", "nuance": "Sự phản đối dữ dội từ cộng đồng.", "formalityScore": 10 },
        { "text": "reflex", "nuance": "Phản xạ tự nhiên.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "ngược lại", "relatedWords": [] },
      "root": { "text": "act-", "meaning": "làm (to do)", "relatedWords": [{ "word": "activate", "meaning": "kích hoạt" }, { "word": "transaction", "meaning": "giao dịch" }] }
    }
  },
  {
    "id": "v489",
    "word": "SIGNIFICANT",
    "ipa": "sɪɡˈnɪfɪkənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Việc giảm 10% chi phí vận hành là một thay đổi SIGNIFICANT đối với một công ty nhỏ như chúng tôi.",
    "translationHint": "Quan trọng, đáng kể",
    "collocations": ["significant change", "significant difference"],
    "upgradeModule": {
      "simpleSentence": "There is a big difference between the two products.",
      "targetSlot": "big",
      "academicOptions": [
        { "text": "significant disparity", "nuance": "Sự chênh lệch đáng kể và quan trọng.", "formalityScore": 9 },
        { "text": "substantial", "nuance": "Lớn lao, có giá trị thực chất.", "formalityScore": 8 },
        { "text": "considerable", "nuance": "Đáng kể (về lượng hoặc mức độ).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sign-", "meaning": "dấu hiệu/đánh dấu (mark)", "relatedWords": [{ "word": "signal", "meaning": "tín hiệu" }, { "word": "signature", "meaning": "chữ ký" }] },
      "suffix": { "text": "-fic", "meaning": "làm (to make)", "relatedWords": [] }
    }
  },
  {
    "id": "v490",
    "word": "TOLERATE",
    "ipa": "ˈtɒləreɪt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Nhà trọ này không TOLERATE tiếng ồn sau 10 giờ đêm, nên mọi người cần giữ yên lặng.",
    "translationHint": "Chịu đựng, tha thứ",
    "collocations": ["tolerate noise", "not tolerate rudeness"],
    "upgradeModule": {
      "simpleSentence": "I can't put up with his bad temper anymore.",
      "targetSlot": "put up with",
      "academicOptions": [
        { "text": "tolerate the behavior", "nuance": "Chịu đựng hành vi một cách nhẫn nhịn.", "formalityScore": 8 },
        { "text": "endure", "nuance": "Cam chịu, chịu đựng gian khổ lâu dài.", "formalityScore": 9 },
        { "text": "brook", "nuance": "Chịu đựng (thường dùng trong phủ định, rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "toler-", "meaning": "chịu đựng/gánh vác (to bear/endure)", "relatedWords": [{ "word": "tolerable", "meaning": "có thể chịu được" }, { "word": "intolerant", "meaning": "không khoan dung" }] }
    }
  },
  {
    "id": "v491",
    "word": "UTILIZE",
    "ipa": "ˈjuːtɪlaɪz",
    "elo": 860,
    "level": "beginner",
    "scenario": "Thư viện mở thêm khu tự học, sinh viên có thể UTILIZE không gian này để ôn thi theo nhóm.",
    "translationHint": "Tận dụng, sử dụng",
    "collocations": ["utilize resources", "utilize the space"],
    "upgradeModule": {
      "simpleSentence": "We should use all the available tools.",
      "targetSlot": "use",
      "academicOptions": [
        { "text": "effectively utilize", "nuance": "Tận dụng một cách hiệu quả các nguồn lực.", "formalityScore": 9 },
        { "text": "harness", "nuance": "Khai thác sức mạnh (thường dùng cho tiềm năng).", "formalityScore": 10 },
        { "text": "employ", "nuance": "Sử dụng (phương pháp/nhân lực).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "uti-", "meaning": "sử dụng (to use)", "relatedWords": [{ "word": "utility", "meaning": "tiện ích" }, { "word": "usury", "meaning": "cho vay nặng lãi (dùng tiền sai cách)" }] }
    }
  },
  {
    "id": "v492",
    "word": "VALID",
    "ipa": "ˈvælɪd",
    "elo": 840,
    "level": "beginner",
    "scenario": "Vé của bạn chỉ VALID trong vòng 30 ngày kể từ ngày mua, nên hãy sử dụng trước hạn.",
    "translationHint": "Hợp lệ, có cơ sở",
    "collocations": ["valid ticket", "valid passport"],
    "upgradeModule": {
      "simpleSentence": "Is your ticket still good for today?",
      "targetSlot": "good",
      "academicOptions": [
        { "text": "valid justification", "nuance": "Lý do chính đáng và có cơ sở.", "formalityScore": 9 },
        { "text": "legitimate", "nuance": "Hợp pháp, chính đáng.", "formalityScore": 9 },
        { "text": "sound", "nuance": "Vững chãi, logic (sound logic).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị (strong/worth)", "relatedWords": [{ "word": "value", "meaning": "giá trị" }, { "word": "prevail", "meaning": "chiếm ưu thế" }] }
    }
  },
  {
    "id": "v493",
    "word": "WONDER",
    "ipa": "ˈwʌndə(r)",
    "elo": 810,
    "level": "beginner",
    "scenario": "Sau buổi phỏng vấn, tôi WONDER không biết mình có được chọn hay không.",
    "translationHint": "Tự hỏi, băn khoăn",
    "collocations": ["wonder why", "wonder whether"],
    "upgradeModule": {
      "simpleSentence": "I am thinking about why he left early.",
      "targetSlot": "thinking about why",
      "academicOptions": [
        { "text": "pondering the reasons", "nuance": "Suy ngẫm kỹ về các lý do.", "formalityScore": 9 },
        { "text": "speculate", "nuance": "Suy đoán, đưa ra giả thuyết.", "formalityScore": 9 },
        { "text": "query", "nuance": "Đặt câu hỏi nghi vấn.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "wonder", "meaning": "kinh ngạc (từ gốc tiếng Anh cổ 'wundor')", "relatedWords": [{ "word": "wonderful", "meaning": "tuyệt vời" }] }
    }
  },
  {
    "id": "v494",
    "word": "ADMIT",
    "ipa": "ədˈmɪt",
    "elo": 865,
    "level": "beginner",
    "scenario": "Sau khi xem lại video, Khoa phải ADMIT rằng mình đã nói sai thông tin trong buổi thuyết trình.",
    "translationHint": "Thừa nhận",
    "collocations": ["admit a mistake", "admit defeat"],
    "upgradeModule": {
      "simpleSentence": "He agreed that he made a mistake.",
      "targetSlot": "agreed",
      "academicOptions": [
        { "text": "admit liability", "nuance": "Thừa nhận trách nhiệm pháp lý.", "formalityScore": 10 },
        { "text": "concede", "nuance": "Thừa nhận (thường là miễn cưỡng).", "formalityScore": 9 },
        { "text": "acknowledge", "nuance": "Công nhận sự thật.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "mit-", "meaning": "gửi đi (to send - nghĩa gốc là cho phép gửi đi hoặc cho phép vào)", "relatedWords": [{ "word": "mission", "meaning": "nhiệm vụ" }, { "word": "submit", "meaning": "nộp/khuất phục" }, { "word": "dismiss", "meaning": "sa thải" }] }
    }
  },
  {
    "id": "v495",
    "word": "BORING",
    "ipa": "ˈbɔːrɪŋ",
    "elo": 800,
    "level": "beginner",
    "scenario": "Buổi học thêm kéo dài ba tiếng mà chỉ đọc slide nên ai cũng thấy BORING.",
    "translationHint": "Buồn chán",
    "collocations": ["boring lecture", "boring routine"],
    "upgradeModule": {
      "simpleSentence": "The movie was not interesting at all.",
      "targetSlot": "not interesting",
      "academicOptions": [
        { "text": "monotonous", "nuance": "Đơn điệu, đều đều gây buồn chán.", "formalityScore": 9 },
        { "text": "tedious", "nuance": "Nhàm chán vì quá dài và chi tiết.", "formalityScore": 8 },
        { "text": "insipid", "nuance": "Nhạt nhẽo, thiếu sức sống.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bore", "meaning": "khoan/đục (làm cho ai đó thấy mệt mỏi như bị khoan vào người)", "relatedWords": [] }
    }
  },
  {
    "id": "v496",
    "word": "COMPLAIN",
    "ipa": "kəmˈpleɪn",
    "elo": 820,
    "level": "beginner",
    "scenario": "Nếu món ăn nguội, bạn có thể COMPLAIN với nhân viên phục vụ để họ đổi món mới.",
    "translationHint": "Than phiền, phàn nàn",
    "collocations": ["complain about the service", "complain to the manager"],
    "upgradeModule": {
      "simpleSentence": "The customers said they were unhappy with the service.",
      "targetSlot": "said they were unhappy",
      "academicOptions": [
        { "text": "lodge a complaint", "nuance": "Đưa ra lời khiếu nại chính thức.", "formalityScore": 10 },
        { "text": "grumble", "nuance": "Càu nhàu, lầm bầm.", "formalityScore": 6 },
        { "text": "remonstrate", "nuance": "Phản đối, than phiền (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "plangere-", "meaning": "đánh vào ngực (to strike one's breast - biểu hiện của sự đau khổ/than khóc)", "relatedWords": [{ "word": "plaintive", "meaning": "than vãn/u sầu" }] }
    }
  },
  {
    "id": "v497",
    "word": "DOUBT",
    "ipa": "daʊt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Tôi DOUBT cuộc họp sáng mai sẽ kết thúc đúng giờ vì còn nhiều việc chưa chốt.",
    "translationHint": "Nghi ngờ",
    "collocations": ["doubt someone's word", "I doubt it"],
    "upgradeModule": {
      "simpleSentence": "I am not sure if he is telling the truth.",
      "targetSlot": "not sure",
      "academicOptions": [
        { "text": "harbor doubts", "nuance": "Nuôi dưỡng sự nghi ngờ trong lòng.", "formalityScore": 9 },
        { "text": "skeptical", "nuance": "Hoài nghi (đòi hỏi bằng chứng).", "formalityScore": 8 },
        { "text": "dubious", "nuance": "Mơ hồ, đáng ngờ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dub-", "meaning": "hai (two - nghĩa gốc là phân vân giữa hai lựa chọn)", "relatedWords": [{ "word": "double", "meaning": "gấp đôi" }, { "word": "duplicity", "meaning": "sự hai mặt" }] }
    }
  },
  {
    "id": "v498",
    "word": "EAGER",
    "ipa": "ˈiːɡə(r)",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Các em nhỏ EAGER chờ đến giờ ra chơi để xuống sân đá cầu cùng nhau.",
    "translationHint": "Háo hức, hăm hở",
    "collocations": ["eager to learn", "eager students"],
    "upgradeModule": {
      "simpleSentence": "The students want to learn more.",
      "targetSlot": "want to",
      "academicOptions": [
        { "text": "be eager to", "nuance": "Háo hức muốn làm gì đó.", "formalityScore": 7 },
        { "text": "keen to", "nuance": "Hăng hái, nhiệt tình.", "formalityScore": 8 },
        { "text": "enthusiastic about", "nuance": "Nhiệt huyết về cái gì đó.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "acer-", "meaning": "sắc/nhọn/chua (sharp - nghĩa gốc là tinh thần sắc bén, nôn nóng)", "relatedWords": [{ "word": "acid", "meaning": "axit" }, { "word": "acute", "meaning": "cấp tính/sắc bén" }] }
    }
  },
  {
    "id": "v499",
    "word": "FORCE",
    "ipa": "fɔːs",
    "elo": 840,
    "level": "beginner",
    "scenario": "Anh trai tôi không muốn đi khám răng, và mẹ không thể FORCE anh ấy đi nếu anh không đồng ý.",
    "translationHint": "Ép buộc",
    "collocations": ["force someone to", "force a decision"],
    "upgradeModule": {
      "simpleSentence": "The weather made them stay inside.",
      "targetSlot": "made them",
      "academicOptions": [
        { "text": "force someone to", "nuance": "Ép buộc ai đó làm gì.", "formalityScore": 7 },
        { "text": "compel", "nuance": "Bắt buộc (do hoàn cảnh/luật lệ).", "formalityScore": 10 },
        { "text": "coerce", "nuance": "Cưỡng bức, đe dọa để ép buộc.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fort-", "meaning": "mạnh mẽ (strong)", "relatedWords": [{ "word": "fort", "meaning": "pháo đài" }, { "word": "fortify", "meaning": "làm mạnh thêm" }, { "word": "comfort", "meaning": "an ủi (làm cho mạnh mẽ lên)" }] }
    }
  },
  {
    "id": "v500",
    "word": "GATHER",
    "ipa": "ˈɡæðə(r)",
    "elo": 830,
    "level": "beginner",
    "scenario": "Cuối tuần này cả lớp sẽ GATHER ở quán cà phê gần trường để chúc mừng sinh nhật cô giáo.",
    "translationHint": "Tụ họp, tập hợp",
    "collocations": ["gather together", "gather information"],
    "upgradeModule": {
      "simpleSentence": "The scientist collected a lot of data.",
      "targetSlot": "collected",
      "academicOptions": [
        { "text": "gather information", "nuance": "Thu thập thông tin.", "formalityScore": 8 },
        { "text": "accumulate", "nuance": "Tích lũy dần dần qua thời gian.", "formalityScore": 9 },
        { "text": "assemble", "nuance": "Lắp ráp/tập hợp các bộ phận lại.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gader-", "meaning": "cùng nhau (together - từ gốc tiếng Đức cổ)", "relatedWords": [{ "word": "together", "meaning": "cùng nhau" }] }
    }
  },
  {
    "id": "v501",
    "word": "HARDLY",
    "ipa": "ˈhɑːdli",
    "elo": 815,
    "level": "beginner",
    "scenario": "Từ khi có con nhỏ, Hoa HARDLY có thời gian đi chợ, nên cả tuần đều đặt đồ ăn online.",
    "translationHint": "Hầu như không",
    "collocations": ["hardly ever", "hardly any time"],
    "upgradeModule": {
      "simpleSentence": "I almost never see him these days.",
      "targetSlot": "almost never",
      "academicOptions": [
        { "text": "hardly ever", "nuance": "Hầu như không bao giờ.", "formalityScore": 7 },
        { "text": "scarcely", "nuance": "Vừa vặn mới đủ/hiếm khi (rất trang trọng).", "formalityScore": 10 },
        { "text": "seldom", "nuance": "Ít khi.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hard", "meaning": "khó khăn (nghĩa gốc là làm một việc gì đó khó khăn đến mức suýt soát mới xong)", "relatedWords": [] }
    }
  },
  {
    "id": "v502",
    "word": "IMAGINE",
    "ipa": "ɪˈmædʒɪn",
    "elo": 805,
    "level": "beginner",
    "scenario": "Bạn có thể IMAGINE cảnh cả lớp học ngoài trời dưới bóng cây trong buổi sáng mùa thu không?",
    "translationHint": "Tưởng tượng",
    "collocations": ["imagine a future", "imagine what it is like"],
    "upgradeModule": {
      "simpleSentence": "Try to think of a world without war.",
      "targetSlot": "think of",
      "academicOptions": [
        { "text": "envision", "nuance": "Hình dung về một tương lai hoặc khả năng.", "formalityScore": 10 },
        { "text": "conceive of", "nuance": "Hình thành ý niệm trong đầu.", "formalityScore": 10 },
        { "text": "visualize", "nuance": "Hình ảnh hóa trong tâm trí.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "imag-", "meaning": "hình ảnh/hình dáng (copy/likeness)", "relatedWords": [{ "word": "image", "meaning": "hình ảnh" }, { "word": "imitate", "meaning": "bắt chước" }] }
    }
  },
  {
    "id": "v503",
    "word": "KINDNESS",
    "ipa": "ˈkaɪndnəs",
    "elo": 820,
    "level": "beginner",
    "scenario": "Một cái gật đầu chào buổi sáng hay một lời cảm ơn nhỏ cũng là KINDNESS đáng quý giữa mọi người.",
    "translationHint": "Lòng tốt, sự tử tế",
    "collocations": ["show kindness", "random kindness"],
    "upgradeModule": {
      "simpleSentence": "We should show love to everyone.",
      "targetSlot": "love",
      "academicOptions": [
        { "text": "act of kindness", "nuance": "Hành động tử tế.", "formalityScore": 8 },
        { "text": "benevolence", "nuance": "Lòng nhân từ.", "formalityScore": 10 },
        { "text": "compassion", "nuance": "Lòng trắc ẩn.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "kind", "meaning": "loại/giống (nghĩa gốc là đối xử tốt với những người cùng 'loại'/gia đình với mình)", "relatedWords": [{ "word": "kin", "meaning": "dòng tộc" }, { "word": "kindred", "meaning": "người thân" }] }
    }
  },
  {
    "id": "v504",
    "word": "LOOSE",
    "ipa": "luːs",
    "elo": 835,
    "level": "beginner",
    "scenario": "Dây giày của con bị LOOSE nên dễ vấp, bố hãy buộc lại giúp con trước khi đi học.",
    "translationHint": "Lỏng, lỏng lẻo",
    "collocations": ["loose screw", "loose clothes"],
    "upgradeModule": {
      "simpleSentence": "The rules are very free.",
      "targetSlot": "free",
      "academicOptions": [
        { "text": "loose interpretation", "nuance": "Cách giải thích lỏng lẻo/phóng khoáng.", "formalityScore": 9 },
        { "text": "lax", "nuance": "Lỏng lẻo, thiếu nghiêm ngặt (thường mang nghĩa tiêu cực).", "formalityScore": 10 },
        { "text": "slapdash", "nuance": "Cẩu thả, làm cho xong chuyện.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "leus-", "meaning": "nới lỏng/phân rã (to loosen)", "relatedWords": [{ "word": "lose", "meaning": "mất" }, { "word": "release", "meaning": "thả ra" }] }
    }
  },
  {
    "id": "v505",
    "word": "MENTION",
    "ipa": "ˈmenʃn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Trong buổi họp hôm nay, sếp không MENTION gì đến kế hoạch tăng lương, nên nhân viên có phần thất vọng.",
    "translationHint": "Đề cập đến",
    "collocations": ["mention the deadline", "without mentioning"],
    "upgradeModule": {
      "simpleSentence": "He said something about the meeting.",
      "targetSlot": "said something about",
      "academicOptions": [
        { "text": "mention briefly", "nuance": "Đề cập ngắn gọn.", "formalityScore": 8 },
        { "text": "allude to", "nuance": "Nói bóng gió, ám chỉ đến.", "formalityScore": 10 },
        { "text": "cite", "nuance": "Trích dẫn (làm bằng chứng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "men-", "meaning": "tâm trí (mind - nghĩa gốc là gọi cái gì đó vào tâm trí)", "relatedWords": [{ "word": "mental", "meaning": "thuộc về tâm trí" }, { "word": "memory", "meaning": "trí nhớ" }, { "word": "remind", "meaning": "nhắc nhở" }] }
    }
  },
  {
    "id": "v506",
    "word": "NOTICE",
    "ipa": "ˈnəʊtɪs",
    "elo": 810,
    "level": "beginner",
    "scenario": "Khi Thu đổi kiểu tóc mới, bạn cùng lớp là người NOTICE đầu tiên và khen rất nhiều.",
    "translationHint": "Nhận ra, để ý thấy",
    "collocations": ["notice the difference", "notice a change"],
    "upgradeModule": {
      "simpleSentence": "Did you see the small change in the room?",
      "targetSlot": "see",
      "academicOptions": [
        { "text": "observe the discrepancy", "nuance": "Quan sát thấy sự khác biệt/sai lệch.", "formalityScore": 9 },
        { "text": "perceive", "nuance": "Nhận thức/cảm nhận được.", "formalityScore": 10 },
        { "text": "detect", "nuance": "Dò tìm/phát hiện ra (thường là thứ khó thấy).", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "not-", "meaning": "biết/đánh dấu (to know/mark)", "relatedWords": [{ "word": "note", "meaning": "ghi chú" }, { "word": "notable", "meaning": "đáng chú ý" }, { "word": "notorious", "meaning": "khét tiếng" }] }
    }
  },
  {
    "id": "v507",
    "word": "OFFER",
    "ipa": "ˈɒfə(r)",
    "elo": 850,
    "level": "beginner",
    "scenario": "Quán cà phê này OFFER chỗ ngồi ngoài trời cho khách đi cùng thú cưng vào buổi chiều.",
    "translationHint": "Đề nghị, mời chào",
    "collocations": ["offer a discount", "job offer"],
    "upgradeModule": {
      "simpleSentence": "The shop provided a big discount.",
      "targetSlot": "provided",
      "academicOptions": [
        { "text": "offer an incentive", "nuance": "Đưa ra một sự khuyến khích/ưu đãi.", "formalityScore": 9 },
        { "text": "tender", "nuance": "Đưa ra/nộp (thường dùng trong đấu thầu).", "formalityScore": 10 },
        { "text": "proffer", "nuance": "Chìa ra, đưa ra mời (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob/of-", "meaning": "đến/trước mặt", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry - nghĩa là mang cái gì đó đến trước mặt người khác)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "refer", "meaning": "tham chiếu" }, { "word": "fertile", "meaning": "màu mỡ (mang lại nhiều quả)" }] }
    }
  },
  {
    "id": "v508",
    "word": "PERCEIVE",
    "ipa": "pəˈsiːv",
    "elo": 1010,
    "level": "intermediate",
    "scenario": "Nhiều người PERCEIVE khóa học online là dễ hơn lớp học trực tiếp, nhưng thực ra cần tự giác rất nhiều.",
    "translationHint": "Nhận thức, nhìn nhận",
    "collocations": ["perceive as", "perceive the risk"],
    "upgradeModule": {
      "simpleSentence": "People think of him as a great leader.",
      "targetSlot": "think of him as",
      "academicOptions": [
        { "text": "perceive as", "nuance": "Nhìn nhận hoặc cảm nhận ai đó/cái gì đó theo một cách cụ thể.", "formalityScore": 9 },
        { "text": "regard as", "nuance": "Xem như là, coi là.", "formalityScore": 8 },
        { "text": "envisage", "nuance": "Hình dung, tưởng tượng ra.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "per-", "meaning": "hoàn toàn/xuyên suốt", "relatedWords": [] },
      "root": { "text": "ceive-", "meaning": "nắm lấy (to take/seize)", "relatedWords": [{ "word": "receive", "meaning": "nhận (lấy về)" }, { "word": "conceive", "meaning": "hình thành ý tưởng" }, { "word": "deceive", "meaning": "lừa dối (lấy đi niềm tin)" }] }
    }
  },
  {
    "id": "v509",
    "word": "QUALITY",
    "ipa": "ˈkwɒləti",
    "elo": 805,
    "level": "beginner",
    "scenario": "Quán bánh mì này nổi tiếng nhờ QUALITY nguyên liệu tươi và giá phải chăng, nên lúc nào cũng đông khách.",
    "translationHint": "Chất lượng",
    "collocations": ["high quality", "quality of service"],
    "upgradeModule": {
      "simpleSentence": "The food in this restaurant is very good.",
      "targetSlot": "very good",
      "academicOptions": [
        { "text": "superior quality", "nuance": "Chất lượng vượt trội, cao cấp.", "formalityScore": 9 },
        { "text": "premium", "nuance": "Hạng sang, chất lượng cao đi kèm giá cao.", "formalityScore": 8 },
        { "text": "excellence", "nuance": "Sự xuất sắc, ưu tú.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "như thế nào (of what sort)", "relatedWords": [{ "word": "qualify", "meaning": "đủ tiêu chuẩn (xác định chất lượng)" }] }
    }
  },
  {
    "id": "v510",
    "word": "RECOGNIZE",
    "ipa": "ˈrekəɡnaɪz",
    "elo": 875,
    "level": "beginner",
    "scenario": "Sau nhiều năm xa cách, tôi gần như không RECOGNIZE người bạn cũ khi gặp lại ở sân bay.",
    "translationHint": "Nhận ra",
    "collocations": ["recognize a face", "recognize someone's voice"],
    "upgradeModule": {
      "simpleSentence": "The company said his hard work was good.",
      "targetSlot": "said his hard work was good",
      "academicOptions": [
        { "text": "acknowledge his contribution", "nuance": "Ghi nhận đóng góp của anh ấy.", "formalityScore": 9 },
        { "text": "identify", "nuance": "Nhận dạng, xác định.", "formalityScore": 8 },
        { "text": "commend", "nuance": "Khen ngợi/tuyên dương chính thức.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lại một lần nữa", "relatedWords": [] },
      "root": { "text": "cogn-", "meaning": "biết (to know - nghĩa là 'biết lại' một thứ đã từng biết)", "relatedWords": [{ "word": "cognitive", "meaning": "nhận thức" }, { "word": "incognito", "meaning": "ẩn danh (không cho biết)" }] }
    }
  },
  {
    "id": "v511",
    "word": "SENSITIVE",
    "ipa": "ˈsensətɪv",
    "elo": 935,
    "level": "intermediate",
    "scenario": "Đây là vấn đề khá SENSITIVE với gia đình, nên khi nói chuyện bạn nên nhẹ nhàng và tế nhị.",
    "translationHint": "Nhạy cảm",
    "collocations": ["sensitive topic", "sensitive skin"],
    "upgradeModule": {
      "simpleSentence": "He is very easily hurt by what people say.",
      "targetSlot": "easily hurt",
      "academicOptions": [
        { "text": "highly sensitive", "nuance": "Cực kỳ nhạy cảm, dễ bị tác động.", "formalityScore": 8 },
        { "text": "susceptible", "nuance": "Dễ bị ảnh hưởng/tác động (thường là tiêu cực).", "formalityScore": 10 },
        { "text": "vulnerable", "nuance": "Dễ bị tổn thương.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "sens/sent-", "meaning": "cảm nhận/cảm xúc (to feel)", "relatedWords": [{ "word": "sense", "meaning": "giác quan" }, { "word": "sentiment", "meaning": "tình cảm" }, { "word": "consensus", "meaning": "sự đồng lòng" }] }
    }
  },
  {
    "id": "v512",
    "word": "TRUSTWORTHY",
    "ipa": "ˈtrʌstwɜːði",
    "elo": 925,
    "level": "intermediate",
    "scenario": "Trước khi thuê người giữ trẻ, chị Lan tìm hiểu kỹ để chắc chắn họ là người TRUSTWORTHY.",
    "translationHint": "Đáng tin cậy",
    "collocations": ["trustworthy person", "trustworthy source"],
    "upgradeModule": {
      "simpleSentence": "She is a very honest person who you can trust.",
      "targetSlot": "person who you can trust",
      "academicOptions": [
        { "text": "reliable", "nuance": "Đáng tin cậy (dựa trên hiệu quả thực tế).", "formalityScore": 8 },
        { "text": "dependable", "nuance": "Có thể dựa dẫm được.", "formalityScore": 7 },
        { "text": "credible", "nuance": "Đáng tin (thường dùng cho nguồn tin/lời giải thích).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "trust", "meaning": "tin tưởng", "relatedWords": [] },
      "root2": { "text": "worth-", "meaning": "giá trị/xứng đáng", "relatedWords": [{ "word": "worthy", "meaning": "xứng đáng" }] }
    }
  },
  {
    "id": "v513",
    "word": "UNEXPECTED",
    "ipa": "ˌʌnɪkˈspektɪd",
    "elo": 850,
    "level": "beginner",
    "scenario": "Buổi tối đang đọc sách thì có một cuộc gọi UNEXPECTED từ bạn học cũ, và hai người nói chuyện rất lâu.",
    "translationHint": "Bất ngờ, không mong đợi",
    "collocations": ["unexpected guest", "unexpected result"],
    "upgradeModule": {
      "simpleSentence": "The rain was a surprise to us.",
      "targetSlot": "surprise",
      "academicOptions": [
        { "text": "unforeseen circumstance", "nuance": "Một tình huống không thể dự đoán trước được.", "formalityScore": 9 },
        { "text": "abrupt", "nuance": "Đột ngột, bất ngờ (đôi khi hơi thô lỗ).", "formalityScore": 8 },
        { "text": "fortuitous", "nuance": "Tình cờ, may mắn bất ngờ.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "un-", "meaning": "không", "relatedWords": [] },
      "root": { "text": "spect-", "meaning": "nhìn (nghĩa là 'không nhìn thấy trước được')", "relatedWords": [{ "word": "spectacle", "meaning": "quang cảnh" }, { "word": "inspect", "meaning": "thanh tra" }] }
    }
  },
  {
    "id": "v514",
    "word": "VALUABLE",
    "ipa": "ˈvæljuəbl",
    "elo": 855,
    "level": "beginner",
    "scenario": "Những lời góp ý thẳng thắn của đồng nghiệp là VALUABLE, vì giúp tôi nhìn ra điểm yếu của mình.",
    "translationHint": "Quý giá, có giá trị",
    "collocations": ["valuable experience", "valuable advice"],
    "upgradeModule": {
      "simpleSentence": "This watch is very expensive.",
      "targetSlot": "expensive",
      "academicOptions": [
        { "text": "precious", "nuance": "Quý báu (giá trị tinh thần).", "formalityScore": 9 },
        { "text": "inestimable", "nuance": "Không thể ước lượng được (giá trị quá lớn).", "formalityScore": 10 },
        { "text": "noteworthy", "nuance": "Đáng chú ý/có giá trị ghi nhận.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "val-", "meaning": "mạnh mẽ/giá trị", "relatedWords": [{ "word": "valid", "meaning": "hợp lệ" }, { "word": "valor", "meaning": "dũng cảm" }] }
    }
  },
  {
    "id": "v515",
    "word": "WILLING",
    "ipa": "ˈwɪlɪŋ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bố luôn WILLING đưa con đến trường mỗi sáng, dù nhà cách trường khá xa.",
    "translationHint": "Sẵn lòng, tự nguyện",
    "collocations": ["willing to try", "willing to help"],
    "upgradeModule": {
      "simpleSentence": "He is ready to help his neighbors.",
      "targetSlot": "ready",
      "academicOptions": [
        { "text": "willingness to cooperate", "nuance": "Sự sẵn lòng hợp tác.", "formalityScore": 8 },
        { "text": "amenable", "nuance": "Dễ bảo, sẵn lòng tuân theo.", "formalityScore": 10 },
        { "text": "inclined", "nuance": "Có xu hướng/muốn làm gì đó.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "will-", "meaning": "ý muốn", "relatedWords": [{ "word": "willpower", "meaning": "nghị lực" }] }
    }
  },
  {
    "id": "v516",
    "word": "ANNOYING",
    "ipa": "əˈnɔɪɪŋ",
    "elo": 820,
    "level": "beginner",
    "scenario": "Tiếng quảng cáo tự bật trên điện thoại thật sự ANNOYING, nhất là khi đang xem video.",
    "translationHint": "Làm phiền, gây khó chịu",
    "collocations": ["annoying noise", "annoying habit"],
    "upgradeModule": {
      "simpleSentence": "That sound is very bad.",
      "targetSlot": "bad",
      "academicOptions": [
        { "text": "exasperating", "nuance": "Làm bực mình đến phát điên.", "formalityScore": 10 },
        { "text": "irksome", "nuance": "Gây khó chịu, mệt mỏi.", "formalityScore": 9 },
        { "text": "vexing", "nuance": "Gây rắc rối, bực bội.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "in odio-", "meaning": "trong sự ghét bỏ (at enmity)", "relatedWords": [{ "word": "odious", "meaning": "ghê tởm" }, { "word": "enmity", "meaning": "sự thù hằn" }] }
    }
  },
  {
    "id": "v517",
    "word": "BELIEVABLE",
    "ipa": "bɪˈliːvəbl",
    "elo": 815,
    "level": "beginner",
    "scenario": "Lời giải thích của anh ấy về việc đến trễ nghe khá BELIEVABLE vì hôm đó đường kẹt xe thật.",
    "translationHint": "Có thể tin được",
    "collocations": ["believable explanation", "hardly believable"],
    "upgradeModule": {
      "simpleSentence": "His excuse sounds like it could be true.",
      "targetSlot": "sounds like it could be true",
      "academicOptions": [
        { "text": "plausible explanation", "nuance": "Lời giải thích hợp lý, đáng tin.", "formalityScore": 9 },
        { "text": "credible", "nuance": "Đáng tin cậy.", "formalityScore": 10 },
        { "text": "convincing", "nuance": "Có sức thuyết phục.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "believe-", "meaning": "tin tưởng/yêu quý", "relatedWords": [{ "word": "belief", "meaning": "niềm tin" }] }
    }
  },
  {
    "id": "v518",
    "word": "CONVENIENT",
    "ipa": "kənˈviːniənt",
    "elo": 820,
    "level": "beginner",
    "scenario": "Siêu thị gần nhà rất CONVENIENT, lúc nào muốn mua đồ ăn tối cũng chỉ mất vài phút đi bộ.",
    "translationHint": "Tiện lợi",
    "collocations": ["convenient parking", "convenient to reach"],
    "upgradeModule": {
      "simpleSentence": "The hotel location is very good for tourists.",
      "targetSlot": "good",
      "academicOptions": [
        { "text": "conveniently located", "nuance": "Vị trí thuận tiện.", "formalityScore": 8 },
        { "text": "advantageous", "nuance": "Có lợi thế.", "formalityScore": 10 },
        { "text": "expedient", "nuance": "Tiện lợi (thực dụng).", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "con-", "meaning": "cùng nhau", "relatedWords": [] },
      "root": { "text": "ven-", "meaning": "đến (to come)", "relatedWords": [{ "word": "event", "meaning": "sự kiện" }, { "word": "venue", "meaning": "địa điểm" }] }
    }
  },
  {
    "id": "v519",
    "word": "DOUBT",
    "ipa": "daʊt",
    "elo": 855,
    "level": "beginner",
    "scenario": "Tôi DOUBT anh ấy sẽ trả lại tiền đúng hạn vì lần trước đã hẹn nhiều lần mà không làm.",
    "translationHint": "Nghi ngờ",
    "collocations": ["beyond doubt", "no doubt"],
    "upgradeModule": {
      "simpleSentence": "I am not sure if he is telling the truth.",
      "targetSlot": "not sure",
      "academicOptions": [
        { "text": "harbor doubts", "nuance": "Nuôi dưỡng sự nghi ngờ trong lòng.", "formalityScore": 9 },
        { "text": "skeptical", "nuance": "Hoài nghi (đòi hỏi bằng chứng).", "formalityScore": 8 },
        { "text": "dubious", "nuance": "Mơ hồ, đáng ngờ.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "dub-", "meaning": "hai (two - nghĩa gốc là phân vân giữa hai lựa chọn)", "relatedWords": [{ "word": "double", "meaning": "gấp đôi" }, { "word": "duplicity", "meaning": "sự hai mặt" }] }
    }
  },
  {
    "id": "v520",
    "word": "EFFICIENT",
    "ipa": "ɪˈfɪʃnt",
    "elo": 920,
    "level": "intermediate",
    "scenario": "Nhóm họp nhanh 15 phút mỗi sáng là cách EFFICIENT để cập nhật tiến độ mà không mất thời gian.",
    "translationHint": "Hiệu quả, năng suất",
    "collocations": ["efficient use of time", "efficient system"],
    "upgradeModule": {
      "simpleSentence": "We need a faster way to finish the project.",
      "targetSlot": "faster way",
      "academicOptions": [
        { "text": "efficient methodology", "nuance": "Phương pháp luận tối ưu hóa thời gian và nguồn lực.", "formalityScore": 9 },
        { "text": "streamlined process", "nuance": "Quy trình được tinh gọn để tăng hiệu quả.", "formalityScore": 8 },
        { "text": "cost-effective", "nuance": "Hiệu quả về mặt chi phí.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ex/ef-", "meaning": "ra ngoài (out)", "relatedWords": [] },
      "root": { "text": "fic/fac-", "meaning": "làm (to do/make)", "relatedWords": [{ "word": "fiction", "meaning": "hư cấu" }, { "word": "deficient", "meaning": "thiếu hụt" }] }
    }
  },
  {
    "id": "v521",
    "word": "FRUSTRATED",
    "ipa": "frʌˈstreɪtɪd",
    "elo": 870,
    "level": "beginner",
    "scenario": "Đang soạn tin nhắn dài thì điện thoại bị đơ, Hùng cảm thấy FRUSTRATED và tắt máy luôn.",
    "translationHint": "Bực bội, nản lòng",
    "collocations": ["feel frustrated", "frustrated with the slow internet"],
    "upgradeModule": {
      "simpleSentence": "He feels bad because he can't solve the problem.",
      "targetSlot": "feels bad",
      "academicOptions": [
        { "text": "disheartened", "nuance": "Nản lòng, mất tinh thần.", "formalityScore": 9 },
        { "text": "exasperated", "nuance": "Bực tức đến cực độ.", "formalityScore": 10 },
        { "text": "thwarted", "nuance": "Bị ngăn cản, làm cho thất bại.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "frustra-", "meaning": "vô ích (in vain)", "relatedWords": [{ "word": "frustrate", "meaning": "làm hỏng kế hoạch" }] }
    }
  },
  {
    "id": "v522",
    "word": "GENUINE",
    "ipa": "ˈdʒenjuɪn",
    "elo": 880,
    "level": "beginner",
    "scenario": "Lời xin lỗi của anh ấy nghe rất GENUINE, không giống mấy câu xã giao cho qua chuyện.",
    "translationHint": "Thật lòng, chân thành",
    "collocations": ["genuine apology", "genuine interest"],
    "upgradeModule": {
      "simpleSentence": "Is this a real leather bag?",
      "targetSlot": "real",
      "academicOptions": [
        { "text": "authentic", "nuance": "Xác thực, có nguồn gốc đáng tin.", "formalityScore": 10 },
        { "text": "sincere", "nuance": "Chân thành (cho cảm xúc/lời nói).", "formalityScore": 8 },
        { "text": "bona fide", "nuance": "Thật sự, thiện chí (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "gen-", "meaning": "sinh ra (birth/race)", "relatedWords": [{ "word": "gender", "meaning": "giới tính" }, { "word": "gene", "meaning": "gen di truyền" }] }
    }
  },
  {
    "id": "v523",
    "word": "HESITATE",
    "ipa": "ˈhezɪteɪt",
    "elo": 825,
    "level": "beginner",
    "scenario": "Nếu bạn muốn đăng ký lớp tiếng Anh này, đừng HESITATE vì số lượng chỗ rất có hạn.",
    "translationHint": "Do dự, ngập ngừng",
    "collocations": ["don't hesitate to ask", "hesitate for a moment"],
    "upgradeModule": {
      "simpleSentence": "Don't wait, just do it.",
      "targetSlot": "wait",
      "academicOptions": [
        { "text": "vacillate", "nuance": "Lưỡng lự, thay đổi ý kiến liên tục.", "formalityScore": 10 },
        { "text": "waver", "nuance": "Dao động, không kiên định.", "formalityScore": 9 },
        { "text": "pause", "nuance": "Tạm dừng lại.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hes-", "meaning": "dính chặt/mắc kẹt (to stick)", "relatedWords": [{ "word": "adhere", "meaning": "dính vào" }, { "word": "coherent", "meaning": "mạch lạc" }] }
    }
  },
  {
    "id": "v524",
    "word": "INFLUENCE",
    "ipa": "ˈɪnfluəns",
    "elo": 915,
    "level": "intermediate",
    "scenario": "Thầy giáo cũ có INFLUENCE lớn đến cách tôi học tiếng Anh và chọn nghề sau này.",
    "translationHint": "Ảnh hưởng, tác động",
    "collocations": ["strong influence", "influence someone's decision"],
    "upgradeModule": {
      "simpleSentence": "The leader had a big effect on the group.",
      "targetSlot": "big effect",
      "academicOptions": [
        { "text": "profound impact", "nuance": "Tác động sâu sắc.", "formalityScore": 10 },
        { "text": "leverage", "nuance": "Tận dụng lợi thế để gây ảnh hưởng.", "formalityScore": 10 },
        { "text": "sway", "nuance": "Thuyết phục, làm dao động ý kiến.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "in-", "meaning": "vào trong", "relatedWords": [] },
      "root": { "text": "flu-", "meaning": "chảy (to flow)", "relatedWords": [{ "word": "fluid", "meaning": "chất lỏng" }, { "word": "fluent", "meaning": "trôi chảy" }, { "word": "affluent", "meaning": "giàu có" }] }
    }
  },
  {
    "id": "v525",
    "word": "JUDGE",
    "ipa": "dʒʌdʒ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bạn đừng JUDGE người khác qua bề ngoài, vì mỗi người đều có một hoàn cảnh riêng.",
    "translationHint": "Đánh giá, phán xét",
    "collocations": ["judge a person", "judge by appearance"],
    "upgradeModule": {
      "simpleSentence": "He looked at the work and gave his opinion.",
      "targetSlot": "gave his opinion",
      "academicOptions": [
        { "text": "critically evaluate", "nuance": "Đánh giá một cách có phê phán và hệ thống.", "formalityScore": 10 },
        { "text": "appraise", "nuance": "Thẩm định giá trị hoặc chất lượng.", "formalityScore": 9 },
        { "text": "assess", "nuance": "Đánh giá mức độ/tình hình.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "jus-", "meaning": "luật pháp (law)", "relatedWords": [{ "word": "justice", "meaning": "công lý" }, { "word": "jury", "meaning": "bồi thẩm đoàn" }] },
      "root2": { "text": "dic-", "meaning": "nói (to say)", "relatedWords": [{ "word": "dictate", "meaning": "mệnh lệnh" }] }
    }
  },
  {
    "id": "v526",
    "word": "LACK",
    "ipa": "læk",
    "elo": 810,
    "level": "beginner",
    "scenario": "Dự án này LACK nhân sự nên cả nhóm phải làm thêm vào cuối tuần để kịp tiến độ.",
    "translationHint": "Thiếu hụt",
    "collocations": ["lack of experience", "lack confidence"],
    "upgradeModule": {
      "simpleSentence": "There is not enough water in the village.",
      "targetSlot": "not enough",
      "academicOptions": [
        { "text": "dearth of", "nuance": "Sự khan hiếm trầm trọng.", "formalityScore": 10 },
        { "text": "deficiency", "nuance": "Sự thiếu hụt (về chất lượng hoặc thành phần).", "formalityScore": 9 },
        { "text": "scarcity", "nuance": "Sự ít ỏi, khó tìm.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "lack", "meaning": "khiếm khuyết/thiếu", "relatedWords": [] }
    }
  },
  {
    "id": "v527",
    "word": "MAINTAIN",
    "ipa": "meɪnˈteɪn",
    "elo": 865,
    "level": "beginner",
    "scenario": "Để MAINTAIN sức khỏe, anh Dũng đi bộ đều mỗi tối và ăn nhiều rau xanh hơn.",
    "translationHint": "Duy trì, giữ vững",
    "collocations": ["maintain a routine", "maintain relationships"],
    "upgradeModule": {
      "simpleSentence": "You should keep your car in good condition.",
      "targetSlot": "keep",
      "academicOptions": [
        { "text": "sustain", "nuance": "Duy trì sự tồn tại bền vững.", "formalityScore": 9 },
        { "text": "preserve", "nuance": "Bảo tồn, giữ gìn nguyên vẹn.", "formalityScore": 8 },
        { "text": "uphold", "nuance": "Giữ vững (tiêu chuẩn/luật lệ).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "man-", "meaning": "tay (hand)", "relatedWords": [{ "word": "manual", "meaning": "thủ công" }] },
      "root2": { "text": "tain-", "meaning": "giữ (to hold)", "relatedWords": [{ "word": "contain", "meaning": "chứa đựng" }] }
    }
  },
  {
    "id": "v528",
    "word": "NERVOUS",
    "ipa": "ˈnɜːvəs",
    "elo": 815,
    "level": "beginner",
    "scenario": "Trước buổi phỏng vấn đầu tiên, Mai NERVOUS đến mức không ăn nổi bữa sáng.",
    "translationHint": "Lo lắng, hồi hộp",
    "collocations": ["feel nervous", "nervous about the exam"],
    "upgradeModule": {
      "simpleSentence": "She felt worried before the interview.",
      "targetSlot": "worried",
      "academicOptions": [
        { "text": "apprehensive", "nuance": "E sợ điều gì đó không hay sắp tới.", "formalityScore": 9 },
        { "text": "anxious", "nuance": "Lo âu, bồn chồn.", "formalityScore": 8 },
        { "text": "jittery", "nuance": "Run rẩy, đứng ngồi không yên.", "formalityScore": 6 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "nerv-", "meaning": "dây thần kinh/sức mạnh", "relatedWords": [{ "word": "nerve", "meaning": "thần kinh" }, { "word": "enervate", "meaning": "làm kiệt sức" }] }
    }
  },
  {
    "id": "v529",
    "word": "OPPORTUNITY",
    "ipa": "ˌɒpəˈtjuːnəti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Chương trình trao đổi sinh viên là một OPPORTUNITY tốt để em học hỏi và mở rộng kiến thức.",
    "translationHint": "Cơ hội",
    "collocations": ["great opportunity", "seize the opportunity"],
    "upgradeModule": {
      "simpleSentence": "This is a good chance to improve your skills.",
      "targetSlot": "good chance",
      "academicOptions": [
        { "text": "golden opportunity", "nuance": "Cơ hội ngàn vàng, cực kỳ hiếm.", "formalityScore": 8 },
        { "text": "prospect", "nuance": "Triển vọng, khả năng thành công trong tương lai.", "formalityScore": 9 },
        { "text": "opening", "nuance": "Một vị trí trống/kẽ hở cơ hội.", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob-", "meaning": "hướng tới/đối diện", "relatedWords": [] },
      "root": { "text": "port-", "meaning": "cảng (harbor)", "relatedWords": [{ "word": "port", "meaning": "cảng" }, { "word": "transport", "meaning": "vận chuyển" }] }
    }
  },
  {
    "id": "v530",
    "word": "PREFER",
    "ipa": "prɪˈfɜː(r)",
    "elo": 820,
    "level": "beginner",
    "scenario": "Mình PREFER học buổi sáng vì đầu óc minh mẫn hơn, còn buổi tối thường hay mệt.",
    "translationHint": "Thích hơn",
    "collocations": ["prefer tea to coffee", "prefer to stay home"],
    "upgradeModule": {
      "simpleSentence": "I like tea more than coffee.",
      "targetSlot": "like",
      "academicOptions": [
        { "text": "have a preference for", "nuance": "Có sự ưu tiên/thiên vị cho cái gì.", "formalityScore": 8 },
        { "text": "favor", "nuance": "Ưu ái, ủng hộ cái gì hơn.", "formalityScore": 9 },
        { "text": "opt for", "nuance": "Lựa chọn (trong các phương án).", "formalityScore": 7 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "pre-", "meaning": "trước", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "offer", "meaning": "đề nghị" }] }
    }
  },
  {
    "id": "v531",
    "word": "QUALITY",
    "ipa": "ˈkwɒləti",
    "elo": 805,
    "level": "beginner",
    "scenario": "Khi chọn mua tai nghe, bạn nên xem QUALITY âm thanh và độ bền, không chỉ nhìn vào giá.",
    "translationHint": "Chất lượng",
    "collocations": ["good quality", "quality control"],
    "upgradeModule": {
      "simpleSentence": "The work is of a very high standard.",
      "targetSlot": "standard",
      "academicOptions": [
        { "text": "caliber", "nuance": "Tầm cỡ, năng lực (thường dùng cho con người).", "formalityScore": 10 },
        { "text": "excellence", "nuance": "Sự xuất sắc.", "formalityScore": 9 },
        { "text": "attribute", "nuance": "Thuộc tính, đặc điểm.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "qual-", "meaning": "thế nào/loại nào", "relatedWords": [{ "word": "qualify", "meaning": "đủ tiêu chuẩn" }] }
    }
  },
  {
    "id": "v532",
    "word": "RECOGNIZE",
    "ipa": "ˈrekəɡnaɪz",
    "elo": 875,
    "level": "beginner",
    "scenario": "Đứng giữa đám đông trước cổng trường, tôi không RECOGNIZE được bạn cũ dù đã hẹn trước.",
    "translationHint": "Nhận ra",
    "collocations": ["recognize the name", "hard to recognize"],
    "upgradeModule": {
      "simpleSentence": "The company said his hard work was good.",
      "targetSlot": "said his hard work was good",
      "academicOptions": [
        { "text": "acknowledge his contribution", "nuance": "Ghi nhận đóng góp của anh ấy.", "formalityScore": 9 },
        { "text": "identify", "nuance": "Nhận dạng, xác định.", "formalityScore": 8 },
        { "text": "commend", "nuance": "Khen ngợi/tuyên dương chính thức.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "re-", "meaning": "lại một lần nữa", "relatedWords": [] },
      "root": { "text": "cogn-", "meaning": "biết (to know)", "relatedWords": [{ "word": "cognitive", "meaning": "nhận thức" }, { "word": "incognito", "meaning": "ẩn danh" }] }
    }
  },
  {
    "id": "v533",
    "word": "URGENT",
    "ipa": "ˈɜːdʒənt",
    "elo": 845,
    "level": "beginner",
    "scenario": "Bệnh viện gọi điện báo có ca URGENT cần bác sĩ có mặt ngay, nên anh ấy phải đổi lịch hẹn.",
    "translationHint": "Khẩn cấp",
    "collocations": ["urgent care", "urgent request"],
    "upgradeModule": {
      "simpleSentence": "This problem needs to be fixed right now.",
      "targetSlot": "needs to be fixed right now",
      "academicOptions": [
        { "text": "requires immediate attention", "nuance": "Yêu cầu sự chú ý ngay lập tức.", "formalityScore": 9 },
        { "text": "pressing", "nuance": "Cấp thiết, nhức nhối.", "formalityScore": 8 },
        { "text": "imperative", "nuance": "Bắt buộc, khẩn thiết yếu.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "urg-", "meaning": "thúc đẩy/ép (to press)", "relatedWords": [{ "word": "urge", "meaning": "thúc giục" }] }
    }
  },
  {
    "id": "v534",
    "word": "ADMIT",
    "ipa": "ədˈmɪt",
    "elo": 865,
    "level": "beginner",
    "scenario": "Cô ấy phải ADMIT rằng bài viết của mình chưa đủ rõ ràng và sẵn sàng sửa theo góp ý.",
    "translationHint": "Thừa nhận",
    "collocations": ["admit a mistake", "admit that"],
    "upgradeModule": {
      "simpleSentence": "He agreed that he made a mistake.",
      "targetSlot": "agreed",
      "academicOptions": [
        { "text": "admit liability", "nuance": "Thừa nhận trách nhiệm pháp lý.", "formalityScore": 10 },
        { "text": "concede", "nuance": "Thừa nhận (thường là miễn cưỡng).", "formalityScore": 9 },
        { "text": "acknowledge", "nuance": "Công nhận sự thật.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ad-", "meaning": "đến/hướng tới", "relatedWords": [] },
      "root": { "text": "mit-", "meaning": "gửi đi (to send)", "relatedWords": [{ "word": "mission", "meaning": "nhiệm vụ" }, { "word": "submit", "meaning": "nộp/khuất phục" }] }
    }
  },
  {
    "id": "v535",
    "word": "BORING",
    "ipa": "ˈbɔːrɪŋ",
    "elo": 800,
    "level": "beginner",
    "scenario": "Thứ Bảy mà không có kế hoạch gì thì đúng là BORING, nên mình rủ bạn đi xem triển lãm tranh.",
    "translationHint": "Buồn chán",
    "collocations": ["boring weekend", "boring job"],
    "upgradeModule": {
      "simpleSentence": "The movie was not interesting at all.",
      "targetSlot": "not interesting",
      "academicOptions": [
        { "text": "monotonous", "nuance": "Đơn điệu, đều đều gây buồn chán.", "formalityScore": 9 },
        { "text": "tedious", "nuance": "Nhàm chán vì quá dài và chi tiết.", "formalityScore": 8 },
        { "text": "insipid", "nuance": "Nhạt nhẽo, thiếu sức sống.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "bore", "meaning": "khoan/đục", "relatedWords": [] }
    }
  },
  {
    "id": "v536",
    "word": "COMPLAIN",
    "ipa": "kəmˈpleɪn",
    "elo": 820,
    "level": "beginner",
    "scenario": "Nếu bạn thấy phí dịch vụ không hợp lý, hãy COMPLAIN với bộ phận chăm sóc khách hàng để được giải quyết.",
    "translationHint": "Than phiền, phàn nàn",
    "collocations": ["complain about", "complain to customer service"],
    "upgradeModule": {
      "simpleSentence": "The customers said they were unhappy with the service.",
      "targetSlot": "said they were unhappy",
      "academicOptions": [
        { "text": "lodge a complaint", "nuance": "Đưa ra lời khiếu nại chính thức.", "formalityScore": 10 },
        { "text": "grumble", "nuance": "Càu nhàu, lầm bầm.", "formalityScore": 6 },
        { "text": "remonstrate", "nuance": "Phản đối, than phiền (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "com-", "meaning": "hoàn toàn", "relatedWords": [] },
      "root": { "text": "plangere-", "meaning": "đánh vào ngực (biểu hiện sự đau khổ)", "relatedWords": [{ "word": "plaintive", "meaning": "u sầu" }] }
    }
  },
  {
    "id": "v537",
    "word": "FORCE",
    "ipa": "fɔːs",
    "elo": 840,
    "level": "beginner",
    "scenario": "Huấn luyện viên không nên FORCE học viên tập quá sức, vì như vậy sẽ không hiệu quả.",
    "translationHint": "Ép buộc",
    "collocations": ["force yourself to", "force a smile"],
    "upgradeModule": {
      "simpleSentence": "The weather made them stay inside.",
      "targetSlot": "made them",
      "academicOptions": [
        { "text": "force someone to", "nuance": "Ép buộc ai đó làm gì.", "formalityScore": 7 },
        { "text": "compel", "nuance": "Bắt buộc (do hoàn cảnh/luật lệ).", "formalityScore": 10 },
        { "text": "coerce", "nuance": "Cưỡng bức, đe dọa để ép buộc.", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "fort-", "meaning": "mạnh mẽ (strong)", "relatedWords": [{ "word": "fort", "meaning": "pháo đài" }, { "word": "fortify", "meaning": "củng cố" }] }
    }
  },
  {
    "id": "v538",
    "word": "HARDLY",
    "ipa": "ˈhɑːdli",
    "elo": 815,
    "level": "beginner",
    "scenario": "Từ khi bắt đầu đi làm, Nam HARDLY có thời gian gọi điện cho gia đình ở quê.",
    "translationHint": "Hầu như không",
    "collocations": ["hardly any time", "hardly ever"],
    "upgradeModule": {
      "simpleSentence": "I almost never see him these days.",
      "targetSlot": "almost never",
      "academicOptions": [
        { "text": "hardly ever", "nuance": "Hầu như không bao giờ.", "formalityScore": 7 },
        { "text": "scarcely", "nuance": "Vừa vặn mới đủ/hiếm khi (rất trang trọng).", "formalityScore": 10 },
        { "text": "seldom", "nuance": "Ít khi.", "formalityScore": 9 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "hard", "meaning": "khó khăn", "relatedWords": [] }
    }
  },
  {
    "id": "v539",
    "word": "OFFER",
    "ipa": "ˈɒfə(r)",
    "elo": 850,
    "level": "beginner",
    "scenario": "Tiệm sách này OFFER giảm giá cho sinh viên mỗi thứ Tư, nên bạn nhớ mang theo thẻ sinh viên.",
    "translationHint": "Đề nghị, mời chào",
    "collocations": ["offer a discount", "special offer"],
    "upgradeModule": {
      "simpleSentence": "The shop provided a big discount.",
      "targetSlot": "provided",
      "academicOptions": [
        { "text": "offer an incentive", "nuance": "Đưa ra một sự khuyến khích/ưu đãi.", "formalityScore": 9 },
        { "text": "tender", "nuance": "Đưa ra/nộp (thường dùng trong đấu thầu).", "formalityScore": 10 },
        { "text": "proffer", "nuance": "Chìa ra, đưa ra mời (rất trang trọng).", "formalityScore": 10 }
      ]
    },
    "surgeryModule": {
      "prefix": { "text": "ob/of-", "meaning": "đến/trước mặt", "relatedWords": [] },
      "root": { "text": "fer-", "meaning": "mang/vác (to carry)", "relatedWords": [{ "word": "transfer", "meaning": "chuyển giao" }, { "word": "refer", "meaning": "tham chiếu" }] }
    }
  },
  {
    "id": "v540",
    "word": "NOTICE",
    "ipa": "ˈnəʊtɪs",
    "elo": 810,
    "level": "beginner",
    "scenario": "Mình NOTICE bạn cùng phòng luôn để bếp rất sạch sẽ, nên mình muốn cảm ơn bạn.",
    "translationHint": "Để ý thấy, nhận ra",
    "collocations": ["notice a detail", "without notice"],
    "upgradeModule": {
      "simpleSentence": "Did you see the small change in the room?",
      "targetSlot": "see",
      "academicOptions": [
        { "text": "observe the discrepancy", "nuance": "Quan sát thấy sự khác biệt/sai lệch.", "formalityScore": 9 },
        { "text": "perceive", "nuance": "Nhận thức/cảm nhận được.", "formalityScore": 10 },
        { "text": "detect", "nuance": "Dò tìm/phát hiện ra.", "formalityScore": 8 }
      ]
    },
    "surgeryModule": {
      "root": { "text": "not-", "meaning": "biết/đánh dấu (to know/mark)", "relatedWords": [{ "word": "note", "meaning": "ghi chú" }, { "word": "notable", "meaning": "đáng chú ý" }] }
    }
  },
  {
    "id": "v541",
    "word": "DETERMINE",
    "ipa": "dɪˈtɜː(r)mɪn",
    "elo": 900,
    "level": "beginner",
    "scenario": "Kết quả bài kiểm tra đầu vào sẽ DETERMINE bạn được xếp vào lớp nào trong khoá học mùa hè.",
    "translationHint": "Quyết định, xác định",
    "collocations": [
      "determine the cause",
      "be determined to"
    ],
    "upgradeModule": {
      "simpleSentence": "Doctors are trying to find out why the patient is ill.",
      "targetSlot": "find out",
      "academicOptions": [
        {
          "text": "determine",
          "nuance": "Xác định rõ ràng sau khi xem xét.",
          "formalityScore": 8
        },
        {
          "text": "ascertain",
          "nuance": "Tìm cho chắc chắn (rất trang trọng).",
          "formalityScore": 10
        },
        {
          "text": "establish",
          "nuance": "Xác lập bằng chứng cứ, dùng nhiều trong báo cáo.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "hoàn toàn",
        "relatedWords": [
          {
            "word": "declare",
            "meaning": "tuyên bố"
          },
          {
            "word": "describe",
            "meaning": "mô tả"
          }
        ]
      },
      "root": {
        "text": "termin-",
        "meaning": "giới hạn, ranh giới (limit)",
        "relatedWords": [
          {
            "word": "terminal",
            "meaning": "nhà ga cuối, điểm cuối"
          },
          {
            "word": "terminate",
            "meaning": "chấm dứt"
          },
          {
            "word": "term",
            "meaning": "kỳ hạn, thuật ngữ"
          }
        ]
      }
    }
  },
  {
    "id": "v542",
    "word": "PURPOSE",
    "ipa": "ˈpɜːpəs",
    "elo": 870,
    "level": "beginner",
    "scenario": "Trước khi viết đoạn mở bài, bạn nên tự hỏi PURPOSE của bài luận này là thuyết phục hay chỉ giải thích.",
    "translationHint": "Mục đích",
    "collocations": [
      "the main purpose",
      "on purpose"
    ],
    "upgradeModule": {
      "simpleSentence": "The goal of this study is to help poor families.",
      "targetSlot": "The goal",
      "academicOptions": [
        {
          "text": "The primary purpose",
          "nuance": "Mục đích chính, nghe chuẩn mực trong bài viết.",
          "formalityScore": 8
        },
        {
          "text": "The objective",
          "nuance": "Mục tiêu cụ thể, đo được.",
          "formalityScore": 9
        },
        {
          "text": "The aim",
          "nuance": "Đích hướng tới, gọn và phổ biến trong học thuật.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pur-/pro-",
        "meaning": "về phía trước",
        "relatedWords": [
          {
            "word": "pursue",
            "meaning": "theo đuổi"
          },
          {
            "word": "propose",
            "meaning": "đề xuất"
          }
        ]
      },
      "root": {
        "text": "pos-",
        "meaning": "đặt, để (to put)",
        "relatedWords": [
          {
            "word": "position",
            "meaning": "vị trí"
          },
          {
            "word": "compose",
            "meaning": "soạn, sáng tác"
          },
          {
            "word": "deposit",
            "meaning": "đặt cọc, gửi tiền"
          }
        ]
      }
    }
  },
  {
    "id": "v543",
    "word": "GAIN",
    "ipa": "ɡeɪn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Sau ba tháng thực tập ở công ty du lịch, Linh GAIN được rất nhiều kinh nghiệm làm việc với khách nước ngoài.",
    "translationHint": "Đạt được, thu được",
    "collocations": [
      "gain experience",
      "gain weight"
    ],
    "upgradeModule": {
      "simpleSentence": "She got a lot of skills from her part-time job.",
      "targetSlot": "got",
      "academicOptions": [
        {
          "text": "gained",
          "nuance": "Thu được dần qua thời gian, tự nhiên hơn 'got'.",
          "formalityScore": 7
        },
        {
          "text": "acquired",
          "nuance": "Tiếp thu, có được (trang trọng, hay dùng với kỹ năng).",
          "formalityScore": 9
        },
        {
          "text": "developed",
          "nuance": "Phát triển dần lên, nhấn vào quá trình.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "gain",
        "meaning": "kiếm được, giành được (tiếng Pháp cổ gaaignier)",
        "relatedWords": [
          {
            "word": "regain",
            "meaning": "lấy lại"
          },
          {
            "word": "gainful",
            "meaning": "có lợi, có thu nhập"
          }
        ]
      }
    }
  },
  {
    "id": "v544",
    "word": "OCCUR",
    "ipa": "əˈkɜː",
    "elo": 900,
    "level": "beginner",
    "scenario": "Tai nạn giao thông thường OCCUR vào giờ cao điểm buổi chiều, khi ai cũng vội về nhà.",
    "translationHint": "Xảy ra",
    "collocations": [
      "occur naturally",
      "it occurred to me"
    ],
    "upgradeModule": {
      "simpleSentence": "Floods happen often in this area.",
      "targetSlot": "happen often",
      "academicOptions": [
        {
          "text": "occur frequently",
          "nuance": "Xảy ra thường xuyên, chuẩn văn viết.",
          "formalityScore": 8
        },
        {
          "text": "are a recurrent problem",
          "nuance": "Là vấn đề lặp đi lặp lại.",
          "formalityScore": 9
        },
        {
          "text": "are commonplace",
          "nuance": "Là chuyện thường gặp.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "oc-/ob-",
        "meaning": "về phía, hướng tới",
        "relatedWords": [
          {
            "word": "occasion",
            "meaning": "dịp"
          },
          {
            "word": "oppose",
            "meaning": "phản đối"
          }
        ]
      },
      "root": {
        "text": "cur-",
        "meaning": "chạy (to run)",
        "relatedWords": [
          {
            "word": "current",
            "meaning": "dòng chảy, hiện tại"
          },
          {
            "word": "recur",
            "meaning": "lặp lại"
          },
          {
            "word": "excursion",
            "meaning": "chuyến tham quan"
          }
        ]
      }
    }
  },
  {
    "id": "v545",
    "word": "DEPEND",
    "ipa": "dɪˈpend",
    "elo": 880,
    "level": "beginner",
    "scenario": "Mình chưa chắc cuối tuần có đi biển không, còn DEPEND vào việc trời có mưa hay không.",
    "translationHint": "Phụ thuộc, tuỳ vào",
    "collocations": [
      "depend on",
      "it depends"
    ],
    "upgradeModule": {
      "simpleSentence": "Many families need tourism to make money.",
      "targetSlot": "need",
      "academicOptions": [
        {
          "text": "depend on",
          "nuance": "Phụ thuộc vào, trung tính.",
          "formalityScore": 7
        },
        {
          "text": "rely heavily on",
          "nuance": "Dựa nhiều vào, nhấn mức độ.",
          "formalityScore": 8
        },
        {
          "text": "are reliant on",
          "nuance": "Lệ thuộc vào (văn viết).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "xuống, từ trên",
        "relatedWords": [
          {
            "word": "descend",
            "meaning": "đi xuống"
          },
          {
            "word": "decline",
            "meaning": "suy giảm"
          }
        ]
      },
      "root": {
        "text": "pend-",
        "meaning": "treo (to hang)",
        "relatedWords": [
          {
            "word": "pendant",
            "meaning": "mặt dây chuyền"
          },
          {
            "word": "suspend",
            "meaning": "treo, đình chỉ"
          },
          {
            "word": "pendulum",
            "meaning": "con lắc"
          }
        ]
      }
    }
  },
  {
    "id": "v546",
    "word": "MAJORITY",
    "ipa": "məˈdʒɒrɪti",
    "elo": 890,
    "level": "beginner",
    "scenario": "Trong cuộc khảo sát của lớp, MAJORITY sinh viên nói rằng họ thích học nhóm hơn học một mình.",
    "translationHint": "Đa số, phần lớn",
    "collocations": [
      "the vast majority",
      "majority of people"
    ],
    "upgradeModule": {
      "simpleSentence": "Most people in the city use motorbikes.",
      "targetSlot": "Most people",
      "academicOptions": [
        {
          "text": "The majority of residents",
          "nuance": "Đa số cư dân, chuẩn văn viết.",
          "formalityScore": 8
        },
        {
          "text": "The vast majority of inhabitants",
          "nuance": "Tuyệt đại đa số, nhấn mạnh tỉ lệ rất lớn.",
          "formalityScore": 9
        },
        {
          "text": "A large proportion of the population",
          "nuance": "Một tỉ lệ lớn dân số, hợp với mô tả số liệu.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "major",
        "meaning": "lớn hơn (greater)",
        "relatedWords": [
          {
            "word": "major",
            "meaning": "chính, lớn"
          },
          {
            "word": "majesty",
            "meaning": "uy nghi, bệ hạ"
          }
        ]
      },
      "suffix": {
        "text": "-ity",
        "meaning": "tính chất, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "minority",
            "meaning": "thiểu số"
          },
          {
            "word": "quality",
            "meaning": "chất lượng"
          },
          {
            "word": "ability",
            "meaning": "khả năng"
          }
        ]
      }
    }
  },
  {
    "id": "v547",
    "word": "RECOMMEND",
    "ipa": "ˌrekəˈmend",
    "elo": 880,
    "level": "beginner",
    "scenario": "Cô giáo RECOMMEND cả lớp đọc báo tiếng Anh mỗi sáng để quen với từ vựng học thuật.",
    "translationHint": "Khuyên, giới thiệu",
    "collocations": [
      "highly recommend",
      "recommend a book"
    ],
    "upgradeModule": {
      "simpleSentence": "The report says the city should build more parks.",
      "targetSlot": "says",
      "academicOptions": [
        {
          "text": "recommends that",
          "nuance": "Khuyến nghị rằng, dùng chuẩn trong báo cáo.",
          "formalityScore": 8
        },
        {
          "text": "advocates",
          "nuance": "Ủng hộ, kêu gọi một cách mạnh mẽ.",
          "formalityScore": 9
        },
        {
          "text": "proposes that",
          "nuance": "Đề xuất rằng, trung tính.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "nhấn mạnh",
        "relatedWords": [
          {
            "word": "remind",
            "meaning": "nhắc nhở"
          },
          {
            "word": "reveal",
            "meaning": "tiết lộ"
          }
        ]
      },
      "root": {
        "text": "mend-/mand-",
        "meaning": "giao phó (to entrust)",
        "relatedWords": [
          {
            "word": "commend",
            "meaning": "khen ngợi"
          },
          {
            "word": "command",
            "meaning": "ra lệnh"
          },
          {
            "word": "mandate",
            "meaning": "uỷ nhiệm"
          }
        ]
      }
    }
  },
  {
    "id": "v548",
    "word": "REQUEST",
    "ipa": "rɪˈkwest",
    "elo": 890,
    "level": "beginner",
    "scenario": "Nếu muốn đổi phòng ký túc xá, bạn phải gửi REQUEST cho văn phòng trước ngày mười lăm.",
    "translationHint": "Yêu cầu, lời đề nghị",
    "collocations": [
      "make a request",
      "on request"
    ],
    "upgradeModule": {
      "simpleSentence": "I am writing to ask for more information about the course.",
      "targetSlot": "ask for",
      "academicOptions": [
        {
          "text": "request",
          "nuance": "Đề nghị một cách lịch sự, hợp thư trang trọng.",
          "formalityScore": 8
        },
        {
          "text": "enquire about",
          "nuance": "Hỏi thăm thông tin (thư trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "seek",
          "nuance": "Tìm kiếm, xin (văn viết).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, lần nữa",
        "relatedWords": [
          {
            "word": "repeat",
            "meaning": "lặp lại"
          },
          {
            "word": "return",
            "meaning": "trở lại"
          }
        ]
      },
      "root": {
        "text": "quest-/quer-",
        "meaning": "tìm, hỏi (to seek, to ask)",
        "relatedWords": [
          {
            "word": "question",
            "meaning": "câu hỏi"
          },
          {
            "word": "inquire",
            "meaning": "hỏi han"
          },
          {
            "word": "conquest",
            "meaning": "cuộc chinh phục"
          }
        ]
      }
    }
  },
  {
    "id": "v549",
    "word": "BUDGET",
    "ipa": "ˈbʌdʒɪt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Tháng này mình đặt BUDGET chỉ hai triệu cho tiền ăn, nên phải nấu cơm ở nhà nhiều hơn.",
    "translationHint": "Ngân sách, khoản chi dự tính",
    "collocations": [
      "a tight budget",
      "budget cuts"
    ],
    "upgradeModule": {
      "simpleSentence": "The school does not have enough money for new computers.",
      "targetSlot": "does not have enough money",
      "academicOptions": [
        {
          "text": "lacks the budget",
          "nuance": "Thiếu ngân sách, gọn và trang trọng.",
          "formalityScore": 8
        },
        {
          "text": "has insufficient funding",
          "nuance": "Không đủ kinh phí, văn viết.",
          "formalityScore": 9
        },
        {
          "text": "faces financial constraints",
          "nuance": "Gặp hạn chế về tài chính.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "budg-",
        "meaning": "túi da nhỏ (tiếng Pháp cổ bougette)",
        "relatedWords": [
          {
            "word": "bulge",
            "meaning": "chỗ phình ra (cùng gốc Latin bulga)"
          },
          {
            "word": "budgetary",
            "meaning": "thuộc về ngân sách"
          }
        ]
      }
    }
  },
  {
    "id": "v550",
    "word": "PREVENT",
    "ipa": "prɪˈvent",
    "elo": 880,
    "level": "beginner",
    "scenario": "Rửa tay thường xuyên là cách đơn giản nhất để PREVENT cảm cúm lây lan trong văn phòng.",
    "translationHint": "Ngăn chặn, phòng ngừa",
    "collocations": [
      "prevent disease",
      "prevent someone from"
    ],
    "upgradeModule": {
      "simpleSentence": "We must stop pollution from getting worse.",
      "targetSlot": "stop",
      "academicOptions": [
        {
          "text": "prevent",
          "nuance": "Ngăn không cho xảy ra, chuẩn văn viết.",
          "formalityScore": 8
        },
        {
          "text": "curb",
          "nuance": "Kiềm chế, hạn chế đà tăng.",
          "formalityScore": 9
        },
        {
          "text": "avert",
          "nuance": "Ngăn chặn kịp thời một điều xấu (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pre-",
        "meaning": "trước",
        "relatedWords": [
          {
            "word": "predict",
            "meaning": "dự đoán"
          },
          {
            "word": "prepare",
            "meaning": "chuẩn bị"
          }
        ]
      },
      "root": {
        "text": "vent-/ven-",
        "meaning": "đến (to come)",
        "relatedWords": [
          {
            "word": "event",
            "meaning": "sự kiện"
          },
          {
            "word": "convention",
            "meaning": "hội nghị, quy ước"
          },
          {
            "word": "intervene",
            "meaning": "can thiệp"
          }
        ]
      }
    }
  },
  {
    "id": "v551",
    "word": "AWARE",
    "ipa": "əˈweə",
    "elo": 880,
    "level": "beginner",
    "scenario": "Nhiều người không AWARE rằng uống nước ngọt mỗi ngày có thể gây hại cho răng và cân nặng.",
    "translationHint": "Nhận thức được, biết rõ",
    "collocations": [
      "be aware of",
      "environmentally aware"
    ],
    "upgradeModule": {
      "simpleSentence": "Young people know more about climate change now.",
      "targetSlot": "know more about",
      "academicOptions": [
        {
          "text": "are more aware of",
          "nuance": "Nhận thức rõ hơn, chuẩn văn viết.",
          "formalityScore": 8
        },
        {
          "text": "are increasingly conscious of",
          "nuance": "Ngày càng ý thức về, nhấn xu hướng.",
          "formalityScore": 9
        },
        {
          "text": "have a greater understanding of",
          "nuance": "Hiểu biết sâu hơn về.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "a-",
        "meaning": "nhấn mạnh",
        "relatedWords": [
          {
            "word": "awake",
            "meaning": "thức tỉnh"
          },
          {
            "word": "arise",
            "meaning": "nảy sinh"
          }
        ]
      },
      "root": {
        "text": "ware",
        "meaning": "cẩn trọng, để ý (tiếng Anh cổ)",
        "relatedWords": [
          {
            "word": "beware",
            "meaning": "coi chừng"
          },
          {
            "word": "wary",
            "meaning": "thận trọng, dè chừng"
          }
        ]
      }
    }
  },
  {
    "id": "v552",
    "word": "EXCHANGE",
    "ipa": "eksˈtʃeɪndʒ",
    "elo": 870,
    "level": "beginner",
    "scenario": "Trong chuyến đi Nhật, nhóm sinh viên được EXCHANGE ý tưởng với bạn bè cùng tuổi ở Osaka.",
    "translationHint": "Trao đổi",
    "collocations": [
      "exchange ideas",
      "exchange rate"
    ],
    "upgradeModule": {
      "simpleSentence": "Students from different countries share their cultures.",
      "targetSlot": "share",
      "academicOptions": [
        {
          "text": "exchange",
          "nuance": "Trao đổi qua lại hai chiều.",
          "formalityScore": 7
        },
        {
          "text": "engage in cultural exchange about",
          "nuance": "Tham gia giao lưu văn hoá (văn viết).",
          "formalityScore": 9
        },
        {
          "text": "gain exposure to each other's",
          "nuance": "Được tiếp xúc với văn hoá của nhau.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ex-",
        "meaning": "ra ngoài, hoàn toàn",
        "relatedWords": [
          {
            "word": "export",
            "meaning": "xuất khẩu"
          },
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "change",
        "meaning": "thay đổi, đổi",
        "relatedWords": [
          {
            "word": "interchange",
            "meaning": "sự trao đổi qua lại, nút giao"
          },
          {
            "word": "changeable",
            "meaning": "hay thay đổi"
          }
        ]
      }
    }
  },
  {
    "id": "v553",
    "word": "INDEPENDENT",
    "ipa": "ˌɪndɪˈpendənt",
    "elo": 900,
    "level": "beginner",
    "scenario": "Đi du học một mình giúp Huy trở nên INDEPENDENT hơn, từ nấu ăn đến tự quản lý tiền bạc.",
    "translationHint": "Độc lập, tự lập",
    "collocations": [
      "financially independent",
      "independent study"
    ],
    "upgradeModule": {
      "simpleSentence": "Living alone helps young people do things by themselves.",
      "targetSlot": "do things by themselves",
      "academicOptions": [
        {
          "text": "become more independent",
          "nuance": "Trở nên độc lập hơn, trung tính.",
          "formalityScore": 7
        },
        {
          "text": "develop self-reliance",
          "nuance": "Phát triển tính tự lực (văn viết).",
          "formalityScore": 9
        },
        {
          "text": "gain autonomy",
          "nuance": "Có được quyền tự chủ.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "không",
        "relatedWords": [
          {
            "word": "invisible",
            "meaning": "vô hình"
          },
          {
            "word": "incorrect",
            "meaning": "sai"
          }
        ]
      },
      "root": {
        "text": "pend-",
        "meaning": "treo (to hang)",
        "relatedWords": [
          {
            "word": "depend",
            "meaning": "phụ thuộc"
          },
          {
            "word": "suspend",
            "meaning": "treo, đình chỉ"
          }
        ]
      },
      "suffix": {
        "text": "-ent",
        "meaning": "có tính chất (tính từ)",
        "relatedWords": [
          {
            "word": "different",
            "meaning": "khác biệt"
          },
          {
            "word": "patient",
            "meaning": "kiên nhẫn"
          }
        ]
      }
    }
  },
  {
    "id": "v554",
    "word": "ANNOUNCE",
    "ipa": "əˈnaʊns",
    "elo": 890,
    "level": "beginner",
    "scenario": "Sáng nay nhà trường vừa ANNOUNCE rằng học sinh sẽ được nghỉ thêm một ngày vì bão.",
    "translationHint": "Thông báo, công bố",
    "collocations": [
      "announce a decision",
      "officially announced"
    ],
    "upgradeModule": {
      "simpleSentence": "The government said it will raise taxes next year.",
      "targetSlot": "said",
      "academicOptions": [
        {
          "text": "announced",
          "nuance": "Công bố chính thức.",
          "formalityScore": 8
        },
        {
          "text": "declared",
          "nuance": "Tuyên bố, mạnh và dứt khoát.",
          "formalityScore": 9
        },
        {
          "text": "made public its plan",
          "nuance": "Công khai kế hoạch.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "an-/ad-",
        "meaning": "đến, hướng tới",
        "relatedWords": [
          {
            "word": "attract",
            "meaning": "thu hút"
          },
          {
            "word": "admit",
            "meaning": "thừa nhận"
          }
        ]
      },
      "root": {
        "text": "nounce-/nunci-",
        "meaning": "báo tin (to report)",
        "relatedWords": [
          {
            "word": "pronounce",
            "meaning": "phát âm"
          },
          {
            "word": "denounce",
            "meaning": "tố cáo, lên án"
          }
        ]
      }
    }
  },
  {
    "id": "v555",
    "word": "DIFFICULTY",
    "ipa": "ˈdɪfɪkəlti",
    "elo": 870,
    "level": "beginner",
    "scenario": "Tuần đầu đi làm, Mai gặp DIFFICULTY khi phải nghe đồng nghiệp người Úc nói rất nhanh.",
    "translationHint": "Sự khó khăn",
    "collocations": [
      "have difficulty",
      "financial difficulty"
    ],
    "upgradeModule": {
      "simpleSentence": "Many old people find it hard to use smartphones.",
      "targetSlot": "find it hard",
      "academicOptions": [
        {
          "text": "have difficulty",
          "nuance": "Gặp khó khăn (đi với V-ing), chuẩn văn viết.",
          "formalityScore": 8
        },
        {
          "text": "struggle",
          "nuance": "Vật lộn, cố gắng mà vẫn khó.",
          "formalityScore": 7
        },
        {
          "text": "encounter obstacles",
          "nuance": "Gặp trở ngại (trang trọng).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "dif-/dis-",
        "meaning": "không, ngược lại",
        "relatedWords": [
          {
            "word": "dislike",
            "meaning": "không thích"
          },
          {
            "word": "dishonest",
            "meaning": "không trung thực"
          }
        ]
      },
      "root": {
        "text": "fic-/fac-",
        "meaning": "làm (to do, to make)",
        "relatedWords": [
          {
            "word": "efficient",
            "meaning": "hiệu quả"
          },
          {
            "word": "factory",
            "meaning": "nhà máy"
          },
          {
            "word": "facility",
            "meaning": "cơ sở vật chất"
          }
        ]
      }
    }
  },
  {
    "id": "v556",
    "word": "COMMITMENT",
    "ipa": "kəˈmɪtmənt",
    "elo": 920,
    "level": "beginner",
    "scenario": "Học đàn piano cần COMMITMENT thật sự, vì bạn phải tập ít nhất ba mươi phút mỗi ngày.",
    "translationHint": "Sự cam kết, tận tâm",
    "collocations": [
      "make a commitment",
      "long-term commitment"
    ],
    "upgradeModule": {
      "simpleSentence": "The company promised to cut plastic waste.",
      "targetSlot": "promised",
      "academicOptions": [
        {
          "text": "made a commitment",
          "nuance": "Đưa ra cam kết, nghe nghiêm túc hơn 'promise'.",
          "formalityScore": 8
        },
        {
          "text": "pledged",
          "nuance": "Cam kết công khai, long trọng.",
          "formalityScore": 9
        },
        {
          "text": "undertook",
          "nuance": "Nhận trách nhiệm làm (rất trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng, hoàn toàn",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "compare",
            "meaning": "so sánh"
          }
        ]
      },
      "root": {
        "text": "mit-/miss-",
        "meaning": "gửi (to send)",
        "relatedWords": [
          {
            "word": "submit",
            "meaning": "nộp"
          },
          {
            "word": "transmit",
            "meaning": "truyền đi"
          },
          {
            "word": "mission",
            "meaning": "nhiệm vụ"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "agreement",
            "meaning": "sự đồng ý"
          },
          {
            "word": "payment",
            "meaning": "khoản thanh toán"
          }
        ]
      }
    }
  },
  {
    "id": "v557",
    "word": "EXPLORE",
    "ipa": "ɪkˈsplɔː",
    "elo": 880,
    "level": "beginner",
    "scenario": "Cuối tuần này cả nhóm định thuê xe máy để EXPLORE những con đường nhỏ quanh Đà Lạt.",
    "translationHint": "Khám phá, tìm hiểu",
    "collocations": [
      "explore the city",
      "explore options"
    ],
    "upgradeModule": {
      "simpleSentence": "This essay will look at the causes of stress.",
      "targetSlot": "look at",
      "academicOptions": [
        {
          "text": "explore",
          "nuance": "Tìm hiểu kỹ nhiều khía cạnh.",
          "formalityScore": 8
        },
        {
          "text": "examine",
          "nuance": "Xem xét cẩn thận.",
          "formalityScore": 8
        },
        {
          "text": "investigate",
          "nuance": "Điều tra, nghiên cứu có hệ thống.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "exit",
            "meaning": "lối ra"
          },
          {
            "word": "expand",
            "meaning": "mở rộng"
          }
        ]
      },
      "root": {
        "text": "plor-",
        "meaning": "kêu to (to cry out)",
        "relatedWords": [
          {
            "word": "implore",
            "meaning": "khẩn cầu"
          },
          {
            "word": "deplore",
            "meaning": "lấy làm tiếc, phản đối"
          }
        ]
      }
    }
  },
  {
    "id": "v558",
    "word": "INVESTIGATE",
    "ipa": "ɪnˈvestəɡeɪt",
    "elo": 930,
    "level": "beginner",
    "scenario": "Công an đang INVESTIGATE nguyên nhân vụ cháy ở chợ đêm hôm qua, chưa ai bị thương.",
    "translationHint": "Điều tra, nghiên cứu",
    "collocations": [
      "investigate the cause",
      "investigate a claim"
    ],
    "upgradeModule": {
      "simpleSentence": "Scientists are checking how sleep affects memory.",
      "targetSlot": "checking",
      "academicOptions": [
        {
          "text": "investigating",
          "nuance": "Nghiên cứu có hệ thống.",
          "formalityScore": 9
        },
        {
          "text": "examining",
          "nuance": "Xem xét kỹ lưỡng.",
          "formalityScore": 8
        },
        {
          "text": "looking into",
          "nuance": "Tìm hiểu, đỡ trang trọng hơn.",
          "formalityScore": 6
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "vào trong",
        "relatedWords": [
          {
            "word": "include",
            "meaning": "bao gồm"
          },
          {
            "word": "insert",
            "meaning": "chèn vào"
          }
        ]
      },
      "root": {
        "text": "vestig-",
        "meaning": "dấu vết, dấu chân (track)",
        "relatedWords": [
          {
            "word": "vestige",
            "meaning": "dấu tích còn sót lại"
          }
        ]
      },
      "suffix": {
        "text": "-ate",
        "meaning": "làm cho, thực hiện (động từ)",
        "relatedWords": [
          {
            "word": "activate",
            "meaning": "kích hoạt"
          },
          {
            "word": "calculate",
            "meaning": "tính toán"
          }
        ]
      }
    }
  },
  {
    "id": "v559",
    "word": "NEGOTIATE",
    "ipa": "nɪˈɡəʊʃieɪt",
    "elo": 990,
    "level": "intermediate",
    "scenario": "Trước khi ký hợp đồng, bạn nên NEGOTIATE lại mức lương vì công việc này nhiều trách nhiệm hơn.",
    "translationHint": "Đàm phán, thương lượng",
    "collocations": [
      "negotiate a deal",
      "negotiate with"
    ],
    "upgradeModule": {
      "simpleSentence": "The two countries talked to reach an agreement.",
      "targetSlot": "talked",
      "academicOptions": [
        {
          "text": "negotiated",
          "nuance": "Đàm phán để đi tới thoả thuận.",
          "formalityScore": 8
        },
        {
          "text": "held talks",
          "nuance": "Tổ chức hội đàm (ngôn ngữ báo chí).",
          "formalityScore": 8
        },
        {
          "text": "entered into dialogue",
          "nuance": "Bắt đầu đối thoại chính thức.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "neg-",
        "meaning": "không",
        "relatedWords": [
          {
            "word": "negative",
            "meaning": "tiêu cực"
          },
          {
            "word": "neglect",
            "meaning": "sao nhãng"
          }
        ]
      },
      "root": {
        "text": "oti-",
        "meaning": "thảnh thơi (Latin otium)",
        "relatedWords": [
          {
            "word": "otiose",
            "meaning": "vô ích, thừa (rất trang trọng)"
          }
        ]
      },
      "suffix": {
        "text": "-ate",
        "meaning": "làm cho, thực hiện (động từ)",
        "relatedWords": [
          {
            "word": "participate",
            "meaning": "tham gia"
          },
          {
            "word": "create",
            "meaning": "tạo ra"
          }
        ]
      }
    }
  },
  {
    "id": "v560",
    "word": "UNDERTAKE",
    "ipa": "ˌʌndəˈteɪk",
    "elo": 1000,
    "level": "intermediate",
    "scenario": "Năm nay khoa sẽ UNDERTAKE một dự án lớn về rác thải nhựa cùng các trường ở miền Trung.",
    "translationHint": "Đảm nhận, tiến hành",
    "collocations": [
      "undertake research",
      "undertake a task"
    ],
    "upgradeModule": {
      "simpleSentence": "The students did a survey of local shops.",
      "targetSlot": "did",
      "academicOptions": [
        {
          "text": "undertook",
          "nuance": "Tiến hành, nhận làm (trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "conducted",
          "nuance": "Thực hiện (khảo sát, nghiên cứu).",
          "formalityScore": 9
        },
        {
          "text": "carried out",
          "nuance": "Thực hiện, trung tính.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "under-",
        "meaning": "dưới, gánh lấy",
        "relatedWords": [
          {
            "word": "undergo",
            "meaning": "trải qua"
          },
          {
            "word": "understand",
            "meaning": "hiểu"
          }
        ]
      },
      "root": {
        "text": "take",
        "meaning": "nhận, lấy",
        "relatedWords": [
          {
            "word": "overtake",
            "meaning": "vượt lên"
          },
          {
            "word": "intake",
            "meaning": "lượng tiếp nhận"
          }
        ]
      }
    }
  },
  {
    "id": "v561",
    "word": "CLAIM",
    "ipa": "kleɪm",
    "elo": 840,
    "level": "beginner",
    "scenario": "Quảng cáo CLAIM rằng loại kem này giúp da trắng sau bảy ngày, nhưng mình chẳng thấy gì khác.",
    "translationHint": "Khẳng định, tuyên bố (là đúng)",
    "collocations": [
      "claim that",
      "make a claim"
    ],
    "upgradeModule": {
      "simpleSentence": "Some people say that coffee is bad for your heart.",
      "targetSlot": "say",
      "academicOptions": [
        {
          "text": "claim",
          "nuance": "Khẳng định, ngầm ý chưa chắc đúng.",
          "formalityScore": 8
        },
        {
          "text": "assert",
          "nuance": "Quả quyết, nói chắc nịch.",
          "formalityScore": 9
        },
        {
          "text": "contend",
          "nuance": "Lập luận, cho rằng (trong tranh luận).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "clam-/claim-",
        "meaning": "kêu to, gọi (to cry out)",
        "relatedWords": [
          {
            "word": "exclaim",
            "meaning": "thốt lên"
          },
          {
            "word": "proclaim",
            "meaning": "công bố"
          },
          {
            "word": "clamour",
            "meaning": "sự la ó"
          }
        ]
      }
    }
  },
  {
    "id": "v562",
    "word": "RELATIONSHIP",
    "ipa": "rɪˈleɪʃnʃɪp",
    "elo": 840,
    "level": "beginner",
    "scenario": "Sau một năm du học, RELATIONSHIP giữa Hà và bố mẹ lại gần gũi hơn vì ngày nào cũng gọi video.",
    "translationHint": "Mối quan hệ",
    "collocations": [
      "close relationship",
      "relationship between"
    ],
    "upgradeModule": {
      "simpleSentence": "There is a link between stress and poor sleep.",
      "targetSlot": "a link",
      "academicOptions": [
        {
          "text": "a strong relationship",
          "nuance": "Mối quan hệ chặt chẽ.",
          "formalityScore": 8
        },
        {
          "text": "a correlation",
          "nuance": "Tương quan (thống kê).",
          "formalityScore": 9
        },
        {
          "text": "a causal connection",
          "nuance": "Mối liên hệ nhân quả.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "lat-",
        "meaning": "mang (to carry)",
        "relatedWords": [
          {
            "word": "relate",
            "meaning": "liên quan"
          },
          {
            "word": "translate",
            "meaning": "dịch"
          }
        ]
      },
      "suffix": {
        "text": "-ship",
        "meaning": "trạng thái, mối quan hệ (danh từ)",
        "relatedWords": [
          {
            "word": "friendship",
            "meaning": "tình bạn"
          },
          {
            "word": "leadership",
            "meaning": "sự lãnh đạo"
          }
        ]
      }
    }
  },
  {
    "id": "v563",
    "word": "IMPROVE",
    "ipa": "ɪmˈpruːv",
    "elo": 830,
    "level": "beginner",
    "scenario": "Nghe podcast mỗi tối trên đường về giúp Tuấn IMPROVE kỹ năng nghe nhanh hơn hẳn.",
    "translationHint": "Cải thiện, tiến bộ",
    "collocations": [
      "improve skills",
      "greatly improve"
    ],
    "upgradeModule": {
      "simpleSentence": "The new road made life better for villagers.",
      "targetSlot": "made life better",
      "academicOptions": [
        {
          "text": "improved the quality of life",
          "nuance": "Nâng cao chất lượng sống.",
          "formalityScore": 8
        },
        {
          "text": "enhanced living standards",
          "nuance": "Nâng mức sống (trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "brought tangible benefits",
          "nuance": "Đem lại lợi ích thấy rõ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "im-/en-",
        "meaning": "làm cho",
        "relatedWords": [
          {
            "word": "enrich",
            "meaning": "làm giàu thêm"
          },
          {
            "word": "enable",
            "meaning": "giúp có thể"
          }
        ]
      },
      "root": {
        "text": "prove (prou-)",
        "meaning": "lợi ích (tiếng Pháp cổ prou)",
        "relatedWords": [
          {
            "word": "improvement",
            "meaning": "sự cải thiện"
          }
        ]
      }
    }
  },
  {
    "id": "v564",
    "word": "REGARD",
    "ipa": "rɪˈɡɑːd",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ở công ty này, chị Lan được REGARD là người làm việc cẩn thận nhất phòng kế toán.",
    "translationHint": "Coi như, xem là",
    "collocations": [
      "regard as",
      "with regard to"
    ],
    "upgradeModule": {
      "simpleSentence": "Many people think of teaching as a noble job.",
      "targetSlot": "think of",
      "academicOptions": [
        {
          "text": "regard",
          "nuance": "Coi, xem là (trung tính, văn viết).",
          "formalityScore": 8
        },
        {
          "text": "consider",
          "nuance": "Cho là, xét là.",
          "formalityScore": 8
        },
        {
          "text": "perceive",
          "nuance": "Nhìn nhận như (thiên về cảm nhận).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, ngoái lại",
        "relatedWords": [
          {
            "word": "review",
            "meaning": "xem lại"
          },
          {
            "word": "respect",
            "meaning": "tôn trọng"
          }
        ]
      },
      "root": {
        "text": "gard-",
        "meaning": "canh, trông chừng (to watch)",
        "relatedWords": [
          {
            "word": "guard",
            "meaning": "bảo vệ"
          },
          {
            "word": "guardian",
            "meaning": "người giám hộ"
          },
          {
            "word": "reward",
            "meaning": "phần thưởng"
          }
        ]
      }
    }
  },
  {
    "id": "v565",
    "word": "RANGE",
    "ipa": "reɪndʒ",
    "elo": 850,
    "level": "beginner",
    "scenario": "Cửa hàng mới có RANGE sản phẩm rất rộng, từ đồ ăn vặt đến đồ gia dụng giá rẻ.",
    "translationHint": "Phạm vi, loạt, dãy",
    "collocations": [
      "a wide range",
      "range from... to"
    ],
    "upgradeModule": {
      "simpleSentence": "The museum has many kinds of old tools.",
      "targetSlot": "many kinds of",
      "academicOptions": [
        {
          "text": "a wide range of",
          "nuance": "Nhiều loại khác nhau.",
          "formalityScore": 7
        },
        {
          "text": "a diverse array of",
          "nuance": "Một loạt đa dạng (trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "an extensive collection of",
          "nuance": "Bộ sưu tập phong phú.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "rang-",
        "meaning": "hàng, dãy (row)",
        "relatedWords": [
          {
            "word": "rank",
            "meaning": "cấp bậc"
          },
          {
            "word": "arrange",
            "meaning": "sắp xếp"
          }
        ]
      }
    }
  },
  {
    "id": "v566",
    "word": "MEASURE",
    "ipa": "ˈmeʒə",
    "elo": 850,
    "level": "beginner",
    "scenario": "Thành phố đang áp dụng MEASURE mới để giảm kẹt xe, như cấm xe tải vào giờ cao điểm.",
    "translationHint": "Biện pháp; đo lường",
    "collocations": [
      "take measures",
      "measure the impact"
    ],
    "upgradeModule": {
      "simpleSentence": "The government must do something to stop pollution.",
      "targetSlot": "do something",
      "academicOptions": [
        {
          "text": "take measures",
          "nuance": "Áp dụng biện pháp.",
          "formalityScore": 8
        },
        {
          "text": "take decisive action",
          "nuance": "Hành động quyết liệt.",
          "formalityScore": 8
        },
        {
          "text": "implement policies",
          "nuance": "Thực thi chính sách.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "meas-/mens-",
        "meaning": "đo (to measure)",
        "relatedWords": [
          {
            "word": "dimension",
            "meaning": "kích thước"
          },
          {
            "word": "immense",
            "meaning": "mênh mông"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "pressure",
            "meaning": "áp lực"
          },
          {
            "word": "failure",
            "meaning": "thất bại"
          }
        ]
      }
    }
  },
  {
    "id": "v567",
    "word": "LIKELY",
    "ipa": "ˈlaɪkli",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nhìn mây đen kéo tới thế kia, chiều nay LIKELY sẽ có mưa to, bạn nhớ mang áo mưa.",
    "translationHint": "Có khả năng, có thể",
    "collocations": [
      "highly likely",
      "be likely to"
    ],
    "upgradeModule": {
      "simpleSentence": "Prices will probably go up next year.",
      "targetSlot": "will probably go up",
      "academicOptions": [
        {
          "text": "are likely to rise",
          "nuance": "Có khả năng tăng.",
          "formalityScore": 8
        },
        {
          "text": "are expected to increase",
          "nuance": "Được dự đoán sẽ tăng.",
          "formalityScore": 8
        },
        {
          "text": "will in all likelihood rise",
          "nuance": "Rất có khả năng tăng (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "like",
        "meaning": "giống, hợp với",
        "relatedWords": [
          {
            "word": "alike",
            "meaning": "giống nhau"
          },
          {
            "word": "likewise",
            "meaning": "tương tự"
          }
        ]
      },
      "suffix": {
        "text": "-ly",
        "meaning": "có tính chất (tính từ)",
        "relatedWords": [
          {
            "word": "friendly",
            "meaning": "thân thiện"
          },
          {
            "word": "lovely",
            "meaning": "dễ thương"
          }
        ]
      }
    }
  },
  {
    "id": "v568",
    "word": "SECURITY",
    "ipa": "sɪˈkjʊərɪti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Ở sân bay, SECURITY rất chặt nên bạn phải bỏ hết chai nước ra khỏi túi trước khi soi chiếu.",
    "translationHint": "An ninh, sự an toàn",
    "collocations": [
      "job security",
      "security check"
    ],
    "upgradeModule": {
      "simpleSentence": "People want a job that will not disappear.",
      "targetSlot": "a job that will not disappear",
      "academicOptions": [
        {
          "text": "job security",
          "nuance": "Công việc ổn định, khó mất.",
          "formalityScore": 8
        },
        {
          "text": "stable employment",
          "nuance": "Việc làm ổn định.",
          "formalityScore": 9
        },
        {
          "text": "long-term job prospects",
          "nuance": "Triển vọng việc làm lâu dài.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "se-",
        "meaning": "tách khỏi, không có",
        "relatedWords": [
          {
            "word": "separate",
            "meaning": "tách rời"
          },
          {
            "word": "select",
            "meaning": "chọn lọc"
          }
        ]
      },
      "root": {
        "text": "cur-",
        "meaning": "lo lắng, chăm lo (care)",
        "relatedWords": [
          {
            "word": "cure",
            "meaning": "chữa trị"
          },
          {
            "word": "accurate",
            "meaning": "chính xác"
          },
          {
            "word": "curious",
            "meaning": "tò mò"
          }
        ]
      },
      "suffix": {
        "text": "-ity",
        "meaning": "tính chất, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "quality",
            "meaning": "chất lượng"
          },
          {
            "word": "ability",
            "meaning": "khả năng"
          }
        ]
      }
    }
  },
  {
    "id": "v569",
    "word": "STANDARD",
    "ipa": "ˈstændəd",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nhà hàng này giữ STANDARD vệ sinh rất cao, bếp lúc nào cũng sạch bóng.",
    "translationHint": "Tiêu chuẩn, mức chuẩn",
    "collocations": [
      "high standards",
      "standard of living"
    ],
    "upgradeModule": {
      "simpleSentence": "Life in cities is better than before.",
      "targetSlot": "Life",
      "academicOptions": [
        {
          "text": "The standard of living",
          "nuance": "Mức sống.",
          "formalityScore": 8
        },
        {
          "text": "Living conditions",
          "nuance": "Điều kiện sống.",
          "formalityScore": 8
        },
        {
          "text": "Quality of life",
          "nuance": "Chất lượng cuộc sống.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "stand",
        "meaning": "đứng, dựng lên",
        "relatedWords": [
          {
            "word": "stance",
            "meaning": "lập trường"
          },
          {
            "word": "outstanding",
            "meaning": "nổi bật"
          }
        ]
      },
      "suffix": {
        "text": "-ard",
        "meaning": "người, vật mang đặc điểm (danh từ)",
        "relatedWords": [
          {
            "word": "coward",
            "meaning": "kẻ hèn nhát"
          },
          {
            "word": "drunkard",
            "meaning": "kẻ nghiện rượu"
          }
        ]
      }
    }
  },
  {
    "id": "v570",
    "word": "REALIZE",
    "ipa": "ˈrɪəlaɪz",
    "elo": 840,
    "level": "beginner",
    "scenario": "Đến khi lên xe buýt, Nam mới REALIZE là mình để quên ví ở quán cà phê.",
    "translationHint": "Nhận ra; biến thành hiện thực",
    "collocations": [
      "realize the importance",
      "realize a dream"
    ],
    "upgradeModule": {
      "simpleSentence": "People are starting to see that plastic is a problem.",
      "targetSlot": "see",
      "academicOptions": [
        {
          "text": "realize",
          "nuance": "Nhận ra.",
          "formalityScore": 7
        },
        {
          "text": "recognise",
          "nuance": "Thừa nhận, nhận thức rõ.",
          "formalityScore": 8
        },
        {
          "text": "acknowledge",
          "nuance": "Công nhận (trang trọng).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "real",
        "meaning": "thật",
        "relatedWords": [
          {
            "word": "reality",
            "meaning": "thực tế"
          },
          {
            "word": "really",
            "meaning": "thật sự"
          }
        ]
      },
      "suffix": {
        "text": "-ize",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "modernize",
            "meaning": "hiện đại hoá"
          },
          {
            "word": "organize",
            "meaning": "tổ chức"
          }
        ]
      }
    }
  },
  {
    "id": "v571",
    "word": "ACCEPT",
    "ipa": "əkˈsept",
    "elo": 830,
    "level": "beginner",
    "scenario": "Sau khi suy nghĩ hai ngày, Linh quyết định ACCEPT lời mời làm việc ở Đà Nẵng.",
    "translationHint": "Chấp nhận, nhận",
    "collocations": [
      "accept an offer",
      "widely accepted"
    ],
    "upgradeModule": {
      "simpleSentence": "Most scientists agree with this idea.",
      "targetSlot": "agree with",
      "academicOptions": [
        {
          "text": "accept",
          "nuance": "Chấp nhận là đúng.",
          "formalityScore": 7
        },
        {
          "text": "endorse",
          "nuance": "Tán thành, ủng hộ.",
          "formalityScore": 9
        },
        {
          "text": "subscribe to",
          "nuance": "Đồng tình với quan điểm (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ac-/ad-",
        "meaning": "đến, hướng tới",
        "relatedWords": [
          {
            "word": "access",
            "meaning": "tiếp cận"
          },
          {
            "word": "accompany",
            "meaning": "đi cùng"
          }
        ]
      },
      "root": {
        "text": "cept-/cap-",
        "meaning": "lấy, nắm (to take)",
        "relatedWords": [
          {
            "word": "concept",
            "meaning": "khái niệm"
          },
          {
            "word": "receive",
            "meaning": "nhận"
          },
          {
            "word": "capture",
            "meaning": "bắt giữ"
          }
        ]
      }
    }
  },
  {
    "id": "v572",
    "word": "SOCIETY",
    "ipa": "səˈsaɪəti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Người già sống một mình ngày càng nhiều, và SOCIETY cần quan tâm đến họ hơn.",
    "translationHint": "Xã hội",
    "collocations": [
      "modern society",
      "society as a whole"
    ],
    "upgradeModule": {
      "simpleSentence": "Crime is bad for everyone.",
      "targetSlot": "everyone",
      "academicOptions": [
        {
          "text": "society as a whole",
          "nuance": "Toàn xã hội.",
          "formalityScore": 8
        },
        {
          "text": "the wider community",
          "nuance": "Cộng đồng rộng lớn.",
          "formalityScore": 8
        },
        {
          "text": "the general public",
          "nuance": "Công chúng.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "soci-",
        "meaning": "bạn đồng hành (companion)",
        "relatedWords": [
          {
            "word": "social",
            "meaning": "thuộc xã hội"
          },
          {
            "word": "associate",
            "meaning": "liên kết"
          }
        ]
      },
      "suffix": {
        "text": "-ety/-ity",
        "meaning": "tính chất, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "variety",
            "meaning": "sự đa dạng"
          },
          {
            "word": "anxiety",
            "meaning": "sự lo âu"
          }
        ]
      }
    }
  },
  {
    "id": "v573",
    "word": "CHOICE",
    "ipa": "tʃɔɪs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Giữa học thạc sĩ và đi làm ngay, Minh thấy CHOICE nào cũng có cái giá của nó.",
    "translationHint": "Sự lựa chọn",
    "collocations": [
      "make a choice",
      "freedom of choice"
    ],
    "upgradeModule": {
      "simpleSentence": "Shoppers today can pick from many products.",
      "targetSlot": "can pick from many products",
      "academicOptions": [
        {
          "text": "have a wide choice",
          "nuance": "Có nhiều lựa chọn.",
          "formalityScore": 7
        },
        {
          "text": "are spoilt for choice",
          "nuance": "Có quá nhiều lựa chọn.",
          "formalityScore": 7
        },
        {
          "text": "have access to a vast array of products",
          "nuance": "Tiếp cận vô số sản phẩm.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "choi-/choos-",
        "meaning": "chọn (tiếng Pháp cổ choisir)",
        "relatedWords": [
          {
            "word": "choose",
            "meaning": "chọn"
          },
          {
            "word": "chosen",
            "meaning": "được chọn"
          }
        ]
      }
    }
  },
  {
    "id": "v574",
    "word": "EFFORT",
    "ipa": "ˈefət",
    "elo": 840,
    "level": "beginner",
    "scenario": "Mất ba tháng EFFORT mỗi ngày, cuối cùng Hương cũng chạy được trọn mười cây số.",
    "translationHint": "Nỗ lực, công sức",
    "collocations": [
      "make an effort",
      "joint effort"
    ],
    "upgradeModule": {
      "simpleSentence": "Countries are trying hard to cut carbon.",
      "targetSlot": "trying hard",
      "academicOptions": [
        {
          "text": "making efforts",
          "nuance": "Đang nỗ lực.",
          "formalityScore": 8
        },
        {
          "text": "striving",
          "nuance": "Phấn đấu, gắng sức.",
          "formalityScore": 9
        },
        {
          "text": "endeavouring",
          "nuance": "Cố gắng (rất trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ef-/ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "export",
            "meaning": "xuất khẩu"
          },
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "fort-",
        "meaning": "mạnh (strong)",
        "relatedWords": [
          {
            "word": "force",
            "meaning": "sức mạnh"
          },
          {
            "word": "comfort",
            "meaning": "sự thoải mái"
          },
          {
            "word": "fortify",
            "meaning": "củng cố"
          }
        ]
      }
    }
  },
  {
    "id": "v575",
    "word": "ATTENTION",
    "ipa": "əˈtenʃn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Thầy giáo bật một đoạn phim ngắn để thu hút ATTENTION của cả lớp sau giờ ăn trưa.",
    "translationHint": "Sự chú ý",
    "collocations": [
      "pay attention",
      "attract attention"
    ],
    "upgradeModule": {
      "simpleSentence": "This problem needs to be looked at now.",
      "targetSlot": "needs to be looked at now",
      "academicOptions": [
        {
          "text": "requires urgent attention",
          "nuance": "Cần được chú ý gấp.",
          "formalityScore": 8
        },
        {
          "text": "should be addressed immediately",
          "nuance": "Cần được giải quyết ngay.",
          "formalityScore": 9
        },
        {
          "text": "warrants prompt action",
          "nuance": "Đáng được hành động kịp thời.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "at-/ad-",
        "meaning": "hướng tới",
        "relatedWords": [
          {
            "word": "attract",
            "meaning": "thu hút"
          },
          {
            "word": "attach",
            "meaning": "gắn vào"
          }
        ]
      },
      "root": {
        "text": "tent-/tend-",
        "meaning": "căng ra, hướng về (to stretch)",
        "relatedWords": [
          {
            "word": "intend",
            "meaning": "dự định"
          },
          {
            "word": "extend",
            "meaning": "kéo dài"
          },
          {
            "word": "tension",
            "meaning": "sự căng thẳng"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "action",
            "meaning": "hành động"
          },
          {
            "word": "decision",
            "meaning": "quyết định"
          }
        ]
      }
    }
  },
  {
    "id": "v576",
    "word": "REDUCE",
    "ipa": "rɪˈdjuːs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Từ khi mang bình nước riêng đi làm, Hải đã REDUCE được gần hết chai nhựa phải vứt mỗi tuần.",
    "translationHint": "Giảm, cắt giảm",
    "collocations": [
      "reduce costs",
      "significantly reduce"
    ],
    "upgradeModule": {
      "simpleSentence": "We need to cut the number of cars in the city centre.",
      "targetSlot": "cut",
      "academicOptions": [
        {
          "text": "reduce",
          "nuance": "Giảm, trung tính.",
          "formalityScore": 7
        },
        {
          "text": "curb",
          "nuance": "Kiềm chế, hạn chế.",
          "formalityScore": 9
        },
        {
          "text": "minimise",
          "nuance": "Giảm tới mức thấp nhất.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lùi lại, về",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "quay lại"
          },
          {
            "word": "retreat",
            "meaning": "rút lui"
          }
        ]
      },
      "root": {
        "text": "duc-/duct-",
        "meaning": "dẫn (to lead)",
        "relatedWords": [
          {
            "word": "produce",
            "meaning": "sản xuất"
          },
          {
            "word": "introduce",
            "meaning": "giới thiệu"
          },
          {
            "word": "conduct",
            "meaning": "tiến hành"
          }
        ]
      }
    }
  },
  {
    "id": "v577",
    "word": "EVIDENCE",
    "ipa": "ˈevɪdəns",
    "elo": 860,
    "level": "beginner",
    "scenario": "Cảnh sát chưa có đủ EVIDENCE để kết luận ai đã lấy chiếc xe máy trước cổng trường.",
    "translationHint": "Bằng chứng",
    "collocations": [
      "strong evidence",
      "evidence suggests"
    ],
    "upgradeModule": {
      "simpleSentence": "Studies show that exercise helps memory.",
      "targetSlot": "Studies show",
      "academicOptions": [
        {
          "text": "Evidence suggests",
          "nuance": "Bằng chứng cho thấy.",
          "formalityScore": 8
        },
        {
          "text": "Research indicates",
          "nuance": "Nghiên cứu chỉ ra.",
          "formalityScore": 9
        },
        {
          "text": "There is compelling evidence",
          "nuance": "Có bằng chứng thuyết phục.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "e-/ex-",
        "meaning": "ra ngoài, rõ ra",
        "relatedWords": [
          {
            "word": "emerge",
            "meaning": "nổi lên"
          },
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "vid-/vis-",
        "meaning": "nhìn (to see)",
        "relatedWords": [
          {
            "word": "video",
            "meaning": "video"
          },
          {
            "word": "vision",
            "meaning": "tầm nhìn"
          },
          {
            "word": "provide",
            "meaning": "cung cấp"
          }
        ]
      },
      "suffix": {
        "text": "-ence",
        "meaning": "trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "difference",
            "meaning": "sự khác biệt"
          },
          {
            "word": "patience",
            "meaning": "sự kiên nhẫn"
          }
        ]
      }
    }
  },
  {
    "id": "v578",
    "word": "EXIST",
    "ipa": "ɪɡˈzɪst",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ngôi chùa này đã EXIST hơn ba trăm năm, trải qua bao nhiêu trận lũ mà vẫn đứng vững.",
    "translationHint": "Tồn tại",
    "collocations": [
      "still exist",
      "exist alongside"
    ],
    "upgradeModule": {
      "simpleSentence": "There are many problems with the old system.",
      "targetSlot": "There are",
      "academicOptions": [
        {
          "text": "There exist",
          "nuance": "Tồn tại (văn viết).",
          "formalityScore": 9
        },
        {
          "text": "There remain",
          "nuance": "Vẫn còn tồn tại.",
          "formalityScore": 9
        },
        {
          "text": "One finds",
          "nuance": "Có thể thấy (rất trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "exhale",
            "meaning": "thở ra"
          },
          {
            "word": "expose",
            "meaning": "phơi bày"
          }
        ]
      },
      "root": {
        "text": "sist-",
        "meaning": "đứng (to stand)",
        "relatedWords": [
          {
            "word": "insist",
            "meaning": "khăng khăng"
          },
          {
            "word": "consist",
            "meaning": "bao gồm"
          },
          {
            "word": "resist",
            "meaning": "chống lại"
          }
        ]
      }
    }
  },
  {
    "id": "v579",
    "word": "SIMILAR",
    "ipa": "ˈsɪmɪlə",
    "elo": 840,
    "level": "beginner",
    "scenario": "Hai chị em sinh đôi có giọng nói SIMILAR đến mức mẹ nghe điện thoại cũng nhầm.",
    "translationHint": "Giống, tương tự",
    "collocations": [
      "similar to",
      "very similar"
    ],
    "upgradeModule": {
      "simpleSentence": "The two cities are almost the same in size.",
      "targetSlot": "almost the same",
      "academicOptions": [
        {
          "text": "broadly similar",
          "nuance": "Nhìn chung tương tự.",
          "formalityScore": 8
        },
        {
          "text": "comparable",
          "nuance": "Có thể so sánh, ngang nhau.",
          "formalityScore": 9
        },
        {
          "text": "roughly equivalent",
          "nuance": "Gần tương đương.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "simil-",
        "meaning": "giống (like)",
        "relatedWords": [
          {
            "word": "simulate",
            "meaning": "mô phỏng"
          },
          {
            "word": "resemble",
            "meaning": "giống với"
          }
        ]
      },
      "suffix": {
        "text": "-ar",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "popular",
            "meaning": "phổ biến"
          },
          {
            "word": "regular",
            "meaning": "đều đặn"
          }
        ]
      }
    }
  },
  {
    "id": "v580",
    "word": "PREPARE",
    "ipa": "prɪˈpeə",
    "elo": 830,
    "level": "beginner",
    "scenario": "Mỗi tối chủ nhật, chị Mai PREPARE sẵn đồ ăn trưa cho cả tuần để khỏi phải ăn ngoài.",
    "translationHint": "Chuẩn bị",
    "collocations": [
      "prepare for",
      "well prepared"
    ],
    "upgradeModule": {
      "simpleSentence": "Schools should get students ready for real life.",
      "targetSlot": "get students ready",
      "academicOptions": [
        {
          "text": "prepare students",
          "nuance": "Chuẩn bị cho học sinh.",
          "formalityScore": 7
        },
        {
          "text": "equip students",
          "nuance": "Trang bị cho học sinh.",
          "formalityScore": 9
        },
        {
          "text": "ready students",
          "nuance": "Giúp học sinh sẵn sàng.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pre-",
        "meaning": "trước",
        "relatedWords": [
          {
            "word": "predict",
            "meaning": "dự đoán"
          },
          {
            "word": "prevent",
            "meaning": "ngăn chặn"
          }
        ]
      },
      "root": {
        "text": "par-",
        "meaning": "sắp đặt, sửa soạn (to make ready)",
        "relatedWords": [
          {
            "word": "repair",
            "meaning": "sửa chữa"
          },
          {
            "word": "apparatus",
            "meaning": "bộ máy, dụng cụ"
          }
        ]
      }
    }
  },
  {
    "id": "v581",
    "word": "DISCUSS",
    "ipa": "dɪˈskʌs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Cả nhóm hẹn nhau ở thư viện để DISCUSS cách chia việc cho bài thuyết trình thứ Sáu.",
    "translationHint": "Thảo luận, bàn bạc",
    "collocations": [
      "discuss the issue",
      "discuss with"
    ],
    "upgradeModule": {
      "simpleSentence": "This essay will talk about both sides of the issue.",
      "targetSlot": "talk about",
      "academicOptions": [
        {
          "text": "discuss",
          "nuance": "Thảo luận.",
          "formalityScore": 7
        },
        {
          "text": "examine",
          "nuance": "Xem xét kỹ.",
          "formalityScore": 8
        },
        {
          "text": "evaluate",
          "nuance": "Đánh giá.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "dis-",
        "meaning": "tách ra",
        "relatedWords": [
          {
            "word": "distribute",
            "meaning": "phân phát"
          },
          {
            "word": "dismiss",
            "meaning": "giải tán"
          }
        ]
      },
      "root": {
        "text": "cuss-",
        "meaning": "đập, lắc (to shake, to strike)",
        "relatedWords": [
          {
            "word": "percussion",
            "meaning": "bộ gõ"
          },
          {
            "word": "concussion",
            "meaning": "chấn động não"
          }
        ]
      }
    }
  },
  {
    "id": "v582",
    "word": "RESPONSE",
    "ipa": "rɪˈspɒns",
    "elo": 850,
    "level": "beginner",
    "scenario": "Bài đăng xin nuôi mèo của Vy nhận được RESPONSE rất nhanh, chỉ sau một giờ đã có người nhận.",
    "translationHint": "Sự phản hồi, đáp lại",
    "collocations": [
      "in response to",
      "quick response"
    ],
    "upgradeModule": {
      "simpleSentence": "The government acted fast after the flood.",
      "targetSlot": "acted fast",
      "academicOptions": [
        {
          "text": "responded swiftly",
          "nuance": "Phản ứng nhanh chóng.",
          "formalityScore": 8
        },
        {
          "text": "took prompt action",
          "nuance": "Hành động kịp thời.",
          "formalityScore": 8
        },
        {
          "text": "mounted a rapid response",
          "nuance": "Triển khai phản ứng nhanh.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, đáp lại",
        "relatedWords": [
          {
            "word": "reply",
            "meaning": "trả lời"
          },
          {
            "word": "react",
            "meaning": "phản ứng"
          }
        ]
      },
      "root": {
        "text": "spons-",
        "meaning": "hứa, cam kết (to promise)",
        "relatedWords": [
          {
            "word": "sponsor",
            "meaning": "nhà tài trợ"
          },
          {
            "word": "spouse",
            "meaning": "vợ/chồng"
          }
        ]
      }
    }
  },
  {
    "id": "v583",
    "word": "SUPPOSE",
    "ipa": "səˈpəʊz",
    "elo": 860,
    "level": "beginner",
    "scenario": "Mình SUPPOSE là bạn đã đọc tin nhắn rồi, nên mình không gọi nhắc lại nữa.",
    "translationHint": "Cho rằng, giả sử",
    "collocations": [
      "I suppose",
      "be supposed to"
    ],
    "upgradeModule": {
      "simpleSentence": "Let us imagine that cars were banned in the city.",
      "targetSlot": "Let us imagine",
      "academicOptions": [
        {
          "text": "Suppose",
          "nuance": "Giả sử.",
          "formalityScore": 7
        },
        {
          "text": "Assume",
          "nuance": "Giả định.",
          "formalityScore": 8
        },
        {
          "text": "Hypothetically, if",
          "nuance": "Theo giả thuyết, nếu.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "sup-/sub-",
        "meaning": "dưới",
        "relatedWords": [
          {
            "word": "support",
            "meaning": "ủng hộ"
          },
          {
            "word": "submit",
            "meaning": "nộp"
          }
        ]
      },
      "root": {
        "text": "pos-",
        "meaning": "đặt (to put)",
        "relatedWords": [
          {
            "word": "position",
            "meaning": "vị trí"
          },
          {
            "word": "expose",
            "meaning": "phơi bày"
          }
        ]
      }
    }
  },
  {
    "id": "v584",
    "word": "APPLY",
    "ipa": "əˈplaɪ",
    "elo": 840,
    "level": "beginner",
    "scenario": "Năm nay Trang định APPLY học bổng của trường ở Úc, nên đang luyện viết bài luận mỗi tối.",
    "translationHint": "Nộp đơn; áp dụng",
    "collocations": [
      "apply for",
      "apply to"
    ],
    "upgradeModule": {
      "simpleSentence": "Students should use what they learn in real life.",
      "targetSlot": "use",
      "academicOptions": [
        {
          "text": "apply",
          "nuance": "Áp dụng.",
          "formalityScore": 7
        },
        {
          "text": "put into practice",
          "nuance": "Đưa vào thực tế.",
          "formalityScore": 8
        },
        {
          "text": "translate into real-world skills",
          "nuance": "Chuyển thành kỹ năng thực tế.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ap-/ad-",
        "meaning": "vào, gắn vào",
        "relatedWords": [
          {
            "word": "approach",
            "meaning": "tiếp cận"
          },
          {
            "word": "appoint",
            "meaning": "bổ nhiệm"
          }
        ]
      },
      "root": {
        "text": "ply-/plic-",
        "meaning": "gấp, gắn (to fold)",
        "relatedWords": [
          {
            "word": "reply",
            "meaning": "trả lời"
          },
          {
            "word": "imply",
            "meaning": "ngụ ý"
          },
          {
            "word": "complicate",
            "meaning": "làm phức tạp"
          }
        ]
      }
    }
  },
  {
    "id": "v585",
    "word": "COMPARE",
    "ipa": "kəmˈpeə",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trước khi mua điện thoại, Long dành cả buổi tối để COMPARE giá ở năm cửa hàng.",
    "translationHint": "So sánh",
    "collocations": [
      "compare with",
      "compared to"
    ],
    "upgradeModule": {
      "simpleSentence": "City life is more stressful than country life.",
      "targetSlot": "is more stressful than",
      "academicOptions": [
        {
          "text": "is more stressful compared to",
          "nuance": "Căng thẳng hơn so với.",
          "formalityScore": 7
        },
        {
          "text": "is considerably more stressful than",
          "nuance": "Căng thẳng hơn đáng kể.",
          "formalityScore": 8
        },
        {
          "text": "places far greater demands on people than",
          "nuance": "Đòi hỏi con người nhiều hơn hẳn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "compose",
            "meaning": "soạn"
          }
        ]
      },
      "root": {
        "text": "par-",
        "meaning": "ngang bằng (equal)",
        "relatedWords": [
          {
            "word": "pair",
            "meaning": "cặp"
          },
          {
            "word": "parity",
            "meaning": "sự ngang bằng"
          },
          {
            "word": "peer",
            "meaning": "người ngang hàng"
          }
        ]
      }
    }
  },
  {
    "id": "v586",
    "word": "SOURCE",
    "ipa": "sɔːs",
    "elo": 840,
    "level": "beginner",
    "scenario": "Khi viết bài, nhớ ghi rõ SOURCE của số liệu, đừng lấy đại từ mạng xã hội.",
    "translationHint": "Nguồn",
    "collocations": [
      "main source",
      "source of income"
    ],
    "upgradeModule": {
      "simpleSentence": "Tourism brings in most of the money for the island.",
      "targetSlot": "brings in most of the money",
      "academicOptions": [
        {
          "text": "is the main source of income",
          "nuance": "Là nguồn thu chính.",
          "formalityScore": 8
        },
        {
          "text": "generates the bulk of revenue",
          "nuance": "Tạo ra phần lớn doanh thu.",
          "formalityScore": 9
        },
        {
          "text": "is the economic mainstay",
          "nuance": "Là trụ cột kinh tế.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "sour-/surg-",
        "meaning": "dâng lên, trào ra (to rise)",
        "relatedWords": [
          {
            "word": "surge",
            "meaning": "sự tăng vọt"
          },
          {
            "word": "resource",
            "meaning": "tài nguyên"
          },
          {
            "word": "resurgence",
            "meaning": "sự trỗi dậy"
          }
        ]
      }
    }
  },
  {
    "id": "v587",
    "word": "AFFECT",
    "ipa": "əˈfekt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Thức khuya liên tục đã AFFECT trí nhớ của Hùng, giờ học từ mới cứ quên ngay hôm sau.",
    "translationHint": "Ảnh hưởng đến",
    "collocations": [
      "seriously affect",
      "directly affect"
    ],
    "upgradeModule": {
      "simpleSentence": "Noise can change how well children learn.",
      "targetSlot": "change",
      "academicOptions": [
        {
          "text": "affect",
          "nuance": "Ảnh hưởng.",
          "formalityScore": 7
        },
        {
          "text": "have an impact on",
          "nuance": "Tác động tới.",
          "formalityScore": 8
        },
        {
          "text": "impair",
          "nuance": "Làm suy giảm (tác động xấu).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "af-/ad-",
        "meaning": "lên, hướng tới",
        "relatedWords": [
          {
            "word": "afford",
            "meaning": "có đủ khả năng"
          },
          {
            "word": "affirm",
            "meaning": "khẳng định"
          }
        ]
      },
      "root": {
        "text": "fect-/fac-",
        "meaning": "làm (to do)",
        "relatedWords": [
          {
            "word": "effect",
            "meaning": "tác động"
          },
          {
            "word": "perfect",
            "meaning": "hoàn hảo"
          },
          {
            "word": "infect",
            "meaning": "lây nhiễm"
          }
        ]
      }
    }
  },
  {
    "id": "v588",
    "word": "RELATE",
    "ipa": "rɪˈleɪt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bài hát này kể chuyện xa nhà, nên sinh viên tỉnh lẻ như mình RELATE được ngay.",
    "translationHint": "Liên quan; đồng cảm",
    "collocations": [
      "relate to",
      "closely related"
    ],
    "upgradeModule": {
      "simpleSentence": "Many health problems are connected to diet.",
      "targetSlot": "are connected to",
      "academicOptions": [
        {
          "text": "are related to",
          "nuance": "Có liên quan đến.",
          "formalityScore": 7
        },
        {
          "text": "are linked to",
          "nuance": "Gắn với.",
          "formalityScore": 8
        },
        {
          "text": "are associated with",
          "nuance": "Có liên hệ với (văn viết).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, trở lại",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "trở lại"
          },
          {
            "word": "repeat",
            "meaning": "lặp lại"
          }
        ]
      },
      "root": {
        "text": "lat-",
        "meaning": "mang (to carry)",
        "relatedWords": [
          {
            "word": "translate",
            "meaning": "dịch"
          },
          {
            "word": "collate",
            "meaning": "đối chiếu"
          }
        ]
      }
    }
  },
  {
    "id": "v589",
    "word": "REPRESENT",
    "ipa": "ˌreprɪˈzent",
    "elo": 850,
    "level": "beginner",
    "scenario": "Lớp mình chọn Ngọc REPRESENT cả khối tham gia cuộc thi hùng biện tiếng Anh cấp thành phố.",
    "translationHint": "Đại diện; thể hiện",
    "collocations": [
      "represent the school",
      "represent a change"
    ],
    "upgradeModule": {
      "simpleSentence": "Women are only 20% of engineers.",
      "targetSlot": "are only",
      "academicOptions": [
        {
          "text": "represent only",
          "nuance": "Chỉ chiếm.",
          "formalityScore": 8
        },
        {
          "text": "account for just",
          "nuance": "Chỉ chiếm (số liệu).",
          "formalityScore": 9
        },
        {
          "text": "make up a mere",
          "nuance": "Chỉ chiếm một phần nhỏ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, một lần nữa",
        "relatedWords": [
          {
            "word": "renew",
            "meaning": "làm mới"
          },
          {
            "word": "reuse",
            "meaning": "dùng lại"
          }
        ]
      },
      "root": {
        "text": "present",
        "meaning": "có mặt, đưa ra",
        "relatedWords": [
          {
            "word": "presence",
            "meaning": "sự có mặt"
          },
          {
            "word": "presentation",
            "meaning": "bài thuyết trình"
          }
        ]
      }
    }
  },
  {
    "id": "v590",
    "word": "CONTAIN",
    "ipa": "kənˈteɪn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nhiều loại nước ép đóng chai CONTAIN rất nhiều đường, nhiều hơn cả một lon nước ngọt.",
    "translationHint": "Chứa, bao gồm",
    "collocations": [
      "contain sugar",
      "contain information"
    ],
    "upgradeModule": {
      "simpleSentence": "Fast food has a lot of salt.",
      "targetSlot": "has",
      "academicOptions": [
        {
          "text": "contains",
          "nuance": "Chứa.",
          "formalityScore": 7
        },
        {
          "text": "is high in",
          "nuance": "Có hàm lượng cao.",
          "formalityScore": 8
        },
        {
          "text": "is laden with",
          "nuance": "Chứa đầy (thường nghĩa xấu).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng, bên trong",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "construct",
            "meaning": "xây dựng"
          }
        ]
      },
      "root": {
        "text": "tain-/ten-",
        "meaning": "giữ (to hold)",
        "relatedWords": [
          {
            "word": "maintain",
            "meaning": "duy trì"
          },
          {
            "word": "retain",
            "meaning": "giữ lại"
          },
          {
            "word": "obtain",
            "meaning": "đạt được"
          }
        ]
      }
    }
  },
  {
    "id": "v591",
    "word": "STRUCTURE",
    "ipa": "ˈstrʌktʃə",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bài luận của bạn ý hay nhưng STRUCTURE còn lộn xộn, đoạn thân bài nên tách làm hai.",
    "translationHint": "Cấu trúc",
    "collocations": [
      "sentence structure",
      "social structure"
    ],
    "upgradeModule": {
      "simpleSentence": "The way the company is organised is very simple.",
      "targetSlot": "The way the company is organised",
      "academicOptions": [
        {
          "text": "The company structure",
          "nuance": "Cơ cấu công ty.",
          "formalityScore": 8
        },
        {
          "text": "The organisational structure",
          "nuance": "Cơ cấu tổ chức.",
          "formalityScore": 9
        },
        {
          "text": "The corporate hierarchy",
          "nuance": "Hệ thống cấp bậc trong công ty.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "struct-",
        "meaning": "xây dựng (to build)",
        "relatedWords": [
          {
            "word": "construct",
            "meaning": "xây dựng"
          },
          {
            "word": "instruct",
            "meaning": "hướng dẫn"
          },
          {
            "word": "destroy",
            "meaning": "phá huỷ"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "kết quả, hành động (danh từ)",
        "relatedWords": [
          {
            "word": "pressure",
            "meaning": "áp lực"
          },
          {
            "word": "mixture",
            "meaning": "hỗn hợp"
          }
        ]
      }
    }
  },
  {
    "id": "v592",
    "word": "REGION",
    "ipa": "ˈriːdʒən",
    "elo": 850,
    "level": "beginner",
    "scenario": "Mùa này REGION Tây Bắc lạnh nhất nước, có nơi còn có băng giá vào sáng sớm.",
    "translationHint": "Vùng, khu vực",
    "collocations": [
      "coastal region",
      "rural regions"
    ],
    "upgradeModule": {
      "simpleSentence": "People in poor areas often lack clean water.",
      "targetSlot": "poor areas",
      "academicOptions": [
        {
          "text": "deprived regions",
          "nuance": "Vùng khó khăn.",
          "formalityScore": 9
        },
        {
          "text": "less developed regions",
          "nuance": "Vùng kém phát triển.",
          "formalityScore": 8
        },
        {
          "text": "impoverished areas",
          "nuance": "Khu vực nghèo khó.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "reg-",
        "meaning": "cai quản, chỉ đạo (to rule)",
        "relatedWords": [
          {
            "word": "regulate",
            "meaning": "điều tiết"
          },
          {
            "word": "regime",
            "meaning": "chế độ"
          },
          {
            "word": "reign",
            "meaning": "triều đại"
          }
        ]
      }
    }
  },
  {
    "id": "v593",
    "word": "GROWTH",
    "ipa": "ɡrəʊθ",
    "elo": 840,
    "level": "beginner",
    "scenario": "Năm nay GROWTH của quán cà phê nhỏ nhà Tú rất nhanh, đã mở thêm chi nhánh thứ hai.",
    "translationHint": "Sự tăng trưởng, phát triển",
    "collocations": [
      "economic growth",
      "rapid growth"
    ],
    "upgradeModule": {
      "simpleSentence": "The number of tourists went up quickly.",
      "targetSlot": "went up quickly",
      "academicOptions": [
        {
          "text": "saw rapid growth",
          "nuance": "Tăng trưởng nhanh.",
          "formalityScore": 8
        },
        {
          "text": "rose sharply",
          "nuance": "Tăng mạnh.",
          "formalityScore": 8
        },
        {
          "text": "experienced a surge",
          "nuance": "Tăng vọt.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "grow",
        "meaning": "lớn lên, mọc",
        "relatedWords": [
          {
            "word": "grown",
            "meaning": "trưởng thành"
          },
          {
            "word": "outgrow",
            "meaning": "lớn vượt quá"
          }
        ]
      },
      "suffix": {
        "text": "-th",
        "meaning": "trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "strength",
            "meaning": "sức mạnh"
          },
          {
            "word": "width",
            "meaning": "chiều rộng"
          },
          {
            "word": "health",
            "meaning": "sức khoẻ"
          }
        ]
      }
    }
  },
  {
    "id": "v594",
    "word": "RESPECT",
    "ipa": "rɪˈspekt",
    "elo": 830,
    "level": "beginner",
    "scenario": "Dù không đồng ý, Nam vẫn RESPECT ý kiến của bố và bình tĩnh giải thích lại.",
    "translationHint": "Tôn trọng",
    "collocations": [
      "show respect",
      "in this respect"
    ],
    "upgradeModule": {
      "simpleSentence": "Children should be nice to old people.",
      "targetSlot": "be nice to",
      "academicOptions": [
        {
          "text": "show respect for",
          "nuance": "Thể hiện sự tôn trọng.",
          "formalityScore": 8
        },
        {
          "text": "treat with courtesy",
          "nuance": "Đối xử lịch sự.",
          "formalityScore": 9
        },
        {
          "text": "hold in high regard",
          "nuance": "Hết sức kính trọng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, ngoái lại",
        "relatedWords": [
          {
            "word": "review",
            "meaning": "xem lại"
          },
          {
            "word": "recall",
            "meaning": "gợi nhớ"
          }
        ]
      },
      "root": {
        "text": "spect-",
        "meaning": "nhìn (to look)",
        "relatedWords": [
          {
            "word": "inspect",
            "meaning": "kiểm tra"
          },
          {
            "word": "spectator",
            "meaning": "khán giả"
          },
          {
            "word": "perspective",
            "meaning": "góc nhìn"
          }
        ]
      }
    }
  },
  {
    "id": "v595",
    "word": "VARIOUS",
    "ipa": "ˈveəriəs",
    "elo": 850,
    "level": "beginner",
    "scenario": "Hội chợ sách có VARIOUS hoạt động cho trẻ em, từ vẽ tranh đến kể chuyện bằng tiếng Anh.",
    "translationHint": "Nhiều loại khác nhau",
    "collocations": [
      "various reasons",
      "in various ways"
    ],
    "upgradeModule": {
      "simpleSentence": "There are many different reasons for this trend.",
      "targetSlot": "many different",
      "academicOptions": [
        {
          "text": "various",
          "nuance": "Nhiều loại.",
          "formalityScore": 7
        },
        {
          "text": "a number of",
          "nuance": "Một số.",
          "formalityScore": 8
        },
        {
          "text": "a multitude of",
          "nuance": "Vô số (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "vari-",
        "meaning": "thay đổi, khác (to change)",
        "relatedWords": [
          {
            "word": "vary",
            "meaning": "thay đổi"
          },
          {
            "word": "variable",
            "meaning": "biến số"
          },
          {
            "word": "variety",
            "meaning": "sự đa dạng"
          }
        ]
      },
      "suffix": {
        "text": "-ous",
        "meaning": "có tính chất (tính từ)",
        "relatedWords": [
          {
            "word": "famous",
            "meaning": "nổi tiếng"
          },
          {
            "word": "dangerous",
            "meaning": "nguy hiểm"
          }
        ]
      }
    }
  },
  {
    "id": "v596",
    "word": "ATTEMPT",
    "ipa": "əˈtempt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Lần ATTEMPT đầu tiên thi bằng lái xe, Quân trượt phần đi hình số tám.",
    "translationHint": "Sự cố gắng, nỗ lực thử",
    "collocations": [
      "make an attempt",
      "first attempt"
    ],
    "upgradeModule": {
      "simpleSentence": "The city tried to reduce traffic, but it failed.",
      "targetSlot": "tried",
      "academicOptions": [
        {
          "text": "attempted",
          "nuance": "Cố thử.",
          "formalityScore": 8
        },
        {
          "text": "made an effort",
          "nuance": "Nỗ lực.",
          "formalityScore": 7
        },
        {
          "text": "sought",
          "nuance": "Tìm cách (trang trọng).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "at-/ad-",
        "meaning": "hướng tới",
        "relatedWords": [
          {
            "word": "attract",
            "meaning": "thu hút"
          },
          {
            "word": "attend",
            "meaning": "tham dự"
          }
        ]
      },
      "root": {
        "text": "tempt-",
        "meaning": "thử (to try)",
        "relatedWords": [
          {
            "word": "tempt",
            "meaning": "cám dỗ"
          },
          {
            "word": "temptation",
            "meaning": "sự cám dỗ"
          }
        ]
      }
    }
  },
  {
    "id": "v597",
    "word": "AVERAGE",
    "ipa": "ˈævərɪdʒ",
    "elo": 840,
    "level": "beginner",
    "scenario": "AVERAGE thời gian Phương dùng điện thoại mỗi ngày là gần bảy tiếng, nhiều hơn cả giờ ngủ.",
    "translationHint": "Trung bình",
    "collocations": [
      "on average",
      "above average"
    ],
    "upgradeModule": {
      "simpleSentence": "Most families have about two children.",
      "targetSlot": "Most families have about",
      "academicOptions": [
        {
          "text": "On average, families have",
          "nuance": "Trung bình mỗi gia đình có.",
          "formalityScore": 8
        },
        {
          "text": "The typical family has",
          "nuance": "Gia đình điển hình có.",
          "formalityScore": 8
        },
        {
          "text": "The mean number of children per family is",
          "nuance": "Số con trung bình mỗi gia đình là.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "average",
        "meaning": "phí tổn chia đều (tiếng Ý avaria, khi hàng trên tàu hư hỏng)",
        "relatedWords": []
      }
    }
  },
  {
    "id": "v598",
    "word": "ESTABLISH",
    "ipa": "ɪˈstæblɪʃ",
    "elo": 870,
    "level": "beginner",
    "scenario": "Ông nội mình ESTABLISH tiệm sửa xe này từ năm 1985, đến giờ bố mình vẫn giữ.",
    "translationHint": "Thành lập; xác lập",
    "collocations": [
      "establish a company",
      "well established"
    ],
    "upgradeModule": {
      "simpleSentence": "The school was started in 1990.",
      "targetSlot": "was started",
      "academicOptions": [
        {
          "text": "was established",
          "nuance": "Được thành lập.",
          "formalityScore": 8
        },
        {
          "text": "was founded",
          "nuance": "Được sáng lập.",
          "formalityScore": 8
        },
        {
          "text": "came into being",
          "nuance": "Ra đời.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "stab-/sta-",
        "meaning": "đứng vững (to stand)",
        "relatedWords": [
          {
            "word": "stable",
            "meaning": "ổn định"
          },
          {
            "word": "stability",
            "meaning": "sự ổn định"
          },
          {
            "word": "station",
            "meaning": "nhà ga"
          }
        ]
      },
      "suffix": {
        "text": "-ish",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "finish",
            "meaning": "hoàn thành"
          },
          {
            "word": "publish",
            "meaning": "xuất bản"
          }
        ]
      }
    }
  },
  {
    "id": "v599",
    "word": "ECONOMY",
    "ipa": "ɪˈkɒnəmi",
    "elo": 850,
    "level": "beginner",
    "scenario": "Khi du lịch hồi phục, ECONOMY của cả thị trấn ven biển cũng sống lại.",
    "translationHint": "Nền kinh tế",
    "collocations": [
      "global economy",
      "boost the economy"
    ],
    "upgradeModule": {
      "simpleSentence": "Tourism helps the country make money.",
      "targetSlot": "helps the country make money",
      "academicOptions": [
        {
          "text": "boosts the economy",
          "nuance": "Thúc đẩy nền kinh tế.",
          "formalityScore": 8
        },
        {
          "text": "contributes to economic growth",
          "nuance": "Đóng góp vào tăng trưởng kinh tế.",
          "formalityScore": 9
        },
        {
          "text": "generates national revenue",
          "nuance": "Tạo nguồn thu cho quốc gia.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "eco-",
        "meaning": "nhà, môi trường sống (oikos)",
        "relatedWords": [
          {
            "word": "ecology",
            "meaning": "sinh thái học"
          },
          {
            "word": "ecosystem",
            "meaning": "hệ sinh thái"
          }
        ]
      },
      "root": {
        "text": "nom-",
        "meaning": "quản lý, luật (nomos)",
        "relatedWords": [
          {
            "word": "autonomy",
            "meaning": "quyền tự chủ"
          },
          {
            "word": "astronomy",
            "meaning": "thiên văn học"
          }
        ]
      }
    }
  },
  {
    "id": "v600",
    "word": "FUNCTION",
    "ipa": "ˈfʌŋkʃən",
    "elo": 860,
    "level": "beginner",
    "scenario": "Chiếc máy giặt cũ mười năm tuổi vẫn FUNCTION tốt, chỉ là hơi ồn mỗi khi vắt đồ.",
    "translationHint": "Chức năng; hoạt động",
    "collocations": [
      "main function",
      "function properly"
    ],
    "upgradeModule": {
      "simpleSentence": "The heart's job is to pump blood.",
      "targetSlot": "job",
      "academicOptions": [
        {
          "text": "function",
          "nuance": "Chức năng.",
          "formalityScore": 8
        },
        {
          "text": "primary role",
          "nuance": "Vai trò chính.",
          "formalityScore": 8
        },
        {
          "text": "purpose",
          "nuance": "Mục đích.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "funct-",
        "meaning": "thực hiện (to perform)",
        "relatedWords": [
          {
            "word": "defunct",
            "meaning": "không còn hoạt động"
          },
          {
            "word": "perfunctory",
            "meaning": "chiếu lệ, qua loa"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "action",
            "meaning": "hành động"
          },
          {
            "word": "decision",
            "meaning": "quyết định"
          }
        ]
      }
    }
  },
  {
    "id": "v601",
    "word": "POPULATION",
    "ipa": "ˌpɒpjʊˈleɪʃən",
    "elo": 840,
    "level": "beginner",
    "scenario": "Thành phố này có POPULATION gần mười triệu người, nên giờ tan tầm đường nào cũng kẹt.",
    "translationHint": "Dân số",
    "collocations": [
      "growing population",
      "ageing population"
    ],
    "upgradeModule": {
      "simpleSentence": "More and more people live in the city.",
      "targetSlot": "More and more people live in",
      "academicOptions": [
        {
          "text": "The population of",
          "nuance": "Dân số của.",
          "formalityScore": 8
        },
        {
          "text": "The urban population is growing in",
          "nuance": "Dân số đô thị đang tăng ở.",
          "formalityScore": 9
        },
        {
          "text": "There is a steady influx of residents into",
          "nuance": "Dân cư đổ về đều đặn.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "popul-",
        "meaning": "dân (people)",
        "relatedWords": [
          {
            "word": "popular",
            "meaning": "được ưa chuộng"
          },
          {
            "word": "people",
            "meaning": "con người"
          }
        ]
      },
      "suffix": {
        "text": "-ation",
        "meaning": "quá trình, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "education",
            "meaning": "giáo dục"
          },
          {
            "word": "information",
            "meaning": "thông tin"
          }
        ]
      }
    }
  },
  {
    "id": "v602",
    "word": "ENVIRONMENT",
    "ipa": "ɪnˈvaɪrəmənt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Công ty mới của Thảo có ENVIRONMENT làm việc thoải mái, ai cũng sẵn lòng giúp người mới.",
    "translationHint": "Môi trường",
    "collocations": [
      "protect the environment",
      "working environment"
    ],
    "upgradeModule": {
      "simpleSentence": "Plastic is bad for nature.",
      "targetSlot": "bad for nature",
      "academicOptions": [
        {
          "text": "harmful to the environment",
          "nuance": "Có hại cho môi trường.",
          "formalityScore": 8
        },
        {
          "text": "environmentally damaging",
          "nuance": "Gây hại môi trường.",
          "formalityScore": 9
        },
        {
          "text": "detrimental to ecosystems",
          "nuance": "Gây tổn hại hệ sinh thái.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "en-",
        "meaning": "trong, xung quanh",
        "relatedWords": [
          {
            "word": "enclose",
            "meaning": "bao quanh"
          },
          {
            "word": "encircle",
            "meaning": "vây quanh"
          }
        ]
      },
      "root": {
        "text": "viron-",
        "meaning": "vòng quanh (circle)",
        "relatedWords": [
          {
            "word": "environs",
            "meaning": "vùng xung quanh"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "kết quả, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "development",
            "meaning": "sự phát triển"
          },
          {
            "word": "government",
            "meaning": "chính phủ"
          }
        ]
      }
    }
  },
  {
    "id": "v603",
    "word": "COMMENT",
    "ipa": "ˈkɒment",
    "elo": 840,
    "level": "beginner",
    "scenario": "Video nấu ăn của Hạnh có hơn một nghìn COMMENT, phần lớn hỏi công thức nước sốt.",
    "translationHint": "Bình luận, nhận xét",
    "collocations": [
      "make a comment",
      "no comment"
    ],
    "upgradeModule": {
      "simpleSentence": "The teacher said something about my handwriting.",
      "targetSlot": "said something about",
      "academicOptions": [
        {
          "text": "commented on",
          "nuance": "Nhận xét về.",
          "formalityScore": 7
        },
        {
          "text": "remarked on",
          "nuance": "Lưu ý, nhận xét về.",
          "formalityScore": 8
        },
        {
          "text": "gave feedback on",
          "nuance": "Góp ý về.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "hoàn toàn",
        "relatedWords": [
          {
            "word": "complete",
            "meaning": "hoàn thành"
          },
          {
            "word": "compose",
            "meaning": "soạn"
          }
        ]
      },
      "root": {
        "text": "ment-",
        "meaning": "tâm trí (mind)",
        "relatedWords": [
          {
            "word": "mental",
            "meaning": "thuộc tinh thần"
          },
          {
            "word": "mention",
            "meaning": "đề cập"
          }
        ]
      }
    }
  },
  {
    "id": "v604",
    "word": "ARGUE",
    "ipa": "ˈɑːɡjuː",
    "elo": 850,
    "level": "beginner",
    "scenario": "Có người ARGUE rằng mạng xã hội làm giới trẻ cô đơn hơn, dù họ kết nối nhiều hơn.",
    "translationHint": "Lập luận; tranh cãi",
    "collocations": [
      "argue that",
      "argue about"
    ],
    "upgradeModule": {
      "simpleSentence": "Some people think that zoos are cruel.",
      "targetSlot": "think",
      "academicOptions": [
        {
          "text": "argue",
          "nuance": "Lập luận rằng.",
          "formalityScore": 8
        },
        {
          "text": "maintain",
          "nuance": "Giữ quan điểm rằng.",
          "formalityScore": 9
        },
        {
          "text": "contend",
          "nuance": "Cho rằng (trong tranh luận).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "argu-",
        "meaning": "làm sáng tỏ, chứng minh (to make clear)",
        "relatedWords": [
          {
            "word": "argument",
            "meaning": "lập luận"
          },
          {
            "word": "argumentative",
            "meaning": "thích tranh cãi"
          }
        ]
      }
    }
  },
  {
    "id": "v605",
    "word": "ACHIEVE",
    "ipa": "əˈtʃiːv",
    "elo": 840,
    "level": "beginner",
    "scenario": "Sau hai năm tiết kiệm, cuối cùng Dũng cũng ACHIEVE được mục tiêu mua xe trả thẳng.",
    "translationHint": "Đạt được",
    "collocations": [
      "achieve a goal",
      "achieve success"
    ],
    "upgradeModule": {
      "simpleSentence": "She finally got the score she wanted.",
      "targetSlot": "got",
      "academicOptions": [
        {
          "text": "achieved",
          "nuance": "Đạt được.",
          "formalityScore": 8
        },
        {
          "text": "attained",
          "nuance": "Đạt tới (trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "secured",
          "nuance": "Giành được chắc chắn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "a-/ad-",
        "meaning": "tới",
        "relatedWords": [
          {
            "word": "arrive",
            "meaning": "đến nơi"
          },
          {
            "word": "approach",
            "meaning": "tiếp cận"
          }
        ]
      },
      "root": {
        "text": "chiev-/chief",
        "meaning": "đầu, đỉnh (head)",
        "relatedWords": [
          {
            "word": "chief",
            "meaning": "người đứng đầu"
          },
          {
            "word": "chef",
            "meaning": "bếp trưởng"
          },
          {
            "word": "mischief",
            "meaning": "trò nghịch ngợm"
          }
        ]
      }
    }
  },
  {
    "id": "v606",
    "word": "PROVE",
    "ipa": "pruːv",
    "elo": 840,
    "level": "beginner",
    "scenario": "Để PROVE mình đã đi làm đúng giờ, Hoà đưa ra ảnh chụp máy chấm công.",
    "translationHint": "Chứng minh; hoá ra",
    "collocations": [
      "prove that",
      "prove useful"
    ],
    "upgradeModule": {
      "simpleSentence": "The new policy turned out to be a failure.",
      "targetSlot": "turned out to be",
      "academicOptions": [
        {
          "text": "proved to be",
          "nuance": "Hoá ra là.",
          "formalityScore": 8
        },
        {
          "text": "was shown to be",
          "nuance": "Được cho thấy là.",
          "formalityScore": 9
        },
        {
          "text": "was revealed as",
          "nuance": "Lộ rõ là.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "prov-/prob-",
        "meaning": "thử, kiểm chứng (to test)",
        "relatedWords": [
          {
            "word": "probe",
            "meaning": "thăm dò"
          },
          {
            "word": "probable",
            "meaning": "có thể xảy ra"
          },
          {
            "word": "approve",
            "meaning": "tán thành"
          }
        ]
      }
    }
  },
  {
    "id": "v607",
    "word": "METHOD",
    "ipa": "ˈmeθəd",
    "elo": 860,
    "level": "beginner",
    "scenario": "Thầy dạy toán có METHOD giải bài rất lạ, chỉ vẽ hình là cả lớp hiểu ngay.",
    "translationHint": "Phương pháp",
    "collocations": [
      "teaching method",
      "method of payment"
    ],
    "upgradeModule": {
      "simpleSentence": "This is a good way to learn new words.",
      "targetSlot": "a good way",
      "academicOptions": [
        {
          "text": "an effective method",
          "nuance": "Phương pháp hiệu quả.",
          "formalityScore": 8
        },
        {
          "text": "a useful technique",
          "nuance": "Kỹ thuật hữu ích.",
          "formalityScore": 7
        },
        {
          "text": "a proven strategy",
          "nuance": "Chiến lược đã được chứng minh.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "meta-",
        "meaning": "theo sau, vượt qua",
        "relatedWords": [
          {
            "word": "metaphor",
            "meaning": "phép ẩn dụ"
          },
          {
            "word": "metabolism",
            "meaning": "sự trao đổi chất"
          }
        ]
      },
      "root": {
        "text": "hod-",
        "meaning": "con đường (way)",
        "relatedWords": [
          {
            "word": "period",
            "meaning": "giai đoạn"
          },
          {
            "word": "episode",
            "meaning": "tập phim"
          },
          {
            "word": "exodus",
            "meaning": "cuộc di cư"
          }
        ]
      }
    }
  },
  {
    "id": "v608",
    "word": "ANALYSIS",
    "ipa": "əˈnælɪsɪs",
    "elo": 870,
    "level": "beginner",
    "scenario": "Sau khi đọc ANALYSIS của chuyên gia, Bảo quyết định không mua thêm cổ phiếu đó nữa.",
    "translationHint": "Sự phân tích",
    "collocations": [
      "data analysis",
      "careful analysis"
    ],
    "upgradeModule": {
      "simpleSentence": "A close look at the data shows a clear trend.",
      "targetSlot": "A close look at",
      "academicOptions": [
        {
          "text": "An analysis of",
          "nuance": "Phân tích.",
          "formalityScore": 8
        },
        {
          "text": "A detailed examination of",
          "nuance": "Xem xét chi tiết.",
          "formalityScore": 9
        },
        {
          "text": "Closer scrutiny of",
          "nuance": "Soi xét kỹ hơn.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ana-",
        "meaning": "hoàn toàn, ngược lên",
        "relatedWords": [
          {
            "word": "anatomy",
            "meaning": "giải phẫu học"
          },
          {
            "word": "analogy",
            "meaning": "phép loại suy"
          }
        ]
      },
      "root": {
        "text": "lys-",
        "meaning": "tháo rời (to loosen)",
        "relatedWords": [
          {
            "word": "paralysis",
            "meaning": "chứng tê liệt"
          },
          {
            "word": "catalyst",
            "meaning": "chất xúc tác"
          }
        ]
      }
    }
  },
  {
    "id": "v609",
    "word": "CHALLENGE",
    "ipa": "ˈtʃælɪndʒ",
    "elo": 830,
    "level": "beginner",
    "scenario": "Làm việc với khách hàng nước ngoài là CHALLENGE lớn nhất của Trâm trong năm đầu đi làm.",
    "translationHint": "Thử thách",
    "collocations": [
      "face a challenge",
      "a major challenge"
    ],
    "upgradeModule": {
      "simpleSentence": "Climate change is a big problem for farmers.",
      "targetSlot": "a big problem",
      "academicOptions": [
        {
          "text": "a major challenge",
          "nuance": "Một thử thách lớn.",
          "formalityScore": 8
        },
        {
          "text": "a serious threat",
          "nuance": "Một mối đe doạ nghiêm trọng.",
          "formalityScore": 8
        },
        {
          "text": "a formidable obstacle",
          "nuance": "Một trở ngại ghê gớm.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "chall-/calumn-",
        "meaning": "vu khống, buộc tội (Latin calumnia)",
        "relatedWords": [
          {
            "word": "calumny",
            "meaning": "lời vu khống"
          }
        ]
      }
    }
  },
  {
    "id": "v610",
    "word": "STATEMENT",
    "ipa": "ˈsteɪtmənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Công ty đưa ra STATEMENT xin lỗi khách hàng sau sự cố mất dữ liệu tuần trước.",
    "translationHint": "Lời tuyên bố, phát biểu",
    "collocations": [
      "make a statement",
      "official statement"
    ],
    "upgradeModule": {
      "simpleSentence": "Do you agree with what the writer says?",
      "targetSlot": "what the writer says",
      "academicOptions": [
        {
          "text": "the following statement",
          "nuance": "Phát biểu sau.",
          "formalityScore": 8
        },
        {
          "text": "this assertion",
          "nuance": "Lời khẳng định này.",
          "formalityScore": 9
        },
        {
          "text": "the writer's claim",
          "nuance": "Luận điểm của người viết.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "state",
        "meaning": "nêu ra; tình trạng (status)",
        "relatedWords": [
          {
            "word": "status",
            "meaning": "địa vị"
          },
          {
            "word": "estate",
            "meaning": "bất động sản"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "kết quả, hành động (danh từ)",
        "relatedWords": [
          {
            "word": "agreement",
            "meaning": "sự đồng ý"
          },
          {
            "word": "payment",
            "meaning": "thanh toán"
          }
        ]
      }
    }
  },
  {
    "id": "v611",
    "word": "INDUSTRY",
    "ipa": "ˈɪndəstri",
    "elo": 860,
    "level": "beginner",
    "scenario": "INDUSTRY du lịch ở Hội An tuyển rất nhiều người biết tiếng Anh vào mùa hè.",
    "translationHint": "Ngành công nghiệp, ngành nghề",
    "collocations": [
      "tourism industry",
      "heavy industry"
    ],
    "upgradeModule": {
      "simpleSentence": "Many factories in this area make clothes.",
      "targetSlot": "Many factories in this area make clothes",
      "academicOptions": [
        {
          "text": "The textile industry dominates this area",
          "nuance": "Ngành dệt may chiếm ưu thế ở vùng này.",
          "formalityScore": 9
        },
        {
          "text": "This area is a hub of garment manufacturing",
          "nuance": "Vùng này là trung tâm sản xuất may mặc.",
          "formalityScore": 9
        },
        {
          "text": "The local economy relies on the clothing industry",
          "nuance": "Kinh tế địa phương dựa vào ngành may.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "indu-/endo-",
        "meaning": "bên trong",
        "relatedWords": [
          {
            "word": "indigenous",
            "meaning": "bản địa"
          }
        ]
      },
      "root": {
        "text": "stru-",
        "meaning": "xây dựng (to build)",
        "relatedWords": [
          {
            "word": "structure",
            "meaning": "cấu trúc"
          },
          {
            "word": "construct",
            "meaning": "xây dựng"
          }
        ]
      }
    }
  },
  {
    "id": "v612",
    "word": "RISK",
    "ipa": "rɪsk",
    "elo": 850,
    "level": "beginner",
    "scenario": "Đi xe máy mà không đội mũ bảo hiểm là RISK quá lớn, dù chỉ chạy ra đầu ngõ.",
    "translationHint": "Rủi ro, nguy cơ",
    "collocations": [
      "take a risk",
      "at risk"
    ],
    "upgradeModule": {
      "simpleSentence": "Smoking makes you more likely to get cancer.",
      "targetSlot": "makes you more likely to get",
      "academicOptions": [
        {
          "text": "increases the risk of",
          "nuance": "Làm tăng nguy cơ.",
          "formalityScore": 8
        },
        {
          "text": "raises the likelihood of developing",
          "nuance": "Tăng khả năng mắc.",
          "formalityScore": 9
        },
        {
          "text": "predisposes people to",
          "nuance": "Khiến dễ mắc (y khoa).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "risk",
        "meaning": "mối nguy (tiếng Ý risco)",
        "relatedWords": [
          {
            "word": "risky",
            "meaning": "mạo hiểm"
          }
        ]
      }
    }
  },
  {
    "id": "v613",
    "word": "TRADE",
    "ipa": "treɪd",
    "elo": 860,
    "level": "beginner",
    "scenario": "Việt Nam TRADE nhiều nhất với Trung Quốc và Mỹ, chủ yếu là hàng điện tử và quần áo.",
    "translationHint": "Buôn bán, thương mại",
    "collocations": [
      "international trade",
      "trade with"
    ],
    "upgradeModule": {
      "simpleSentence": "The two countries buy and sell a lot with each other.",
      "targetSlot": "buy and sell a lot with each other",
      "academicOptions": [
        {
          "text": "trade extensively",
          "nuance": "Buôn bán nhiều với nhau.",
          "formalityScore": 8
        },
        {
          "text": "have strong trade ties",
          "nuance": "Có quan hệ thương mại mạnh.",
          "formalityScore": 9
        },
        {
          "text": "are major trading partners",
          "nuance": "Là đối tác thương mại lớn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "trade",
        "meaning": "con đường, lối đi quen (tiếng Đức cổ trada)",
        "relatedWords": [
          {
            "word": "tread",
            "meaning": "bước đi"
          },
          {
            "word": "trader",
            "meaning": "thương nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v614",
    "word": "PERFORMANCE",
    "ipa": "pəˈfɔːməns",
    "elo": 860,
    "level": "beginner",
    "scenario": "PERFORMANCE của đội bóng trường mình năm nay tốt hơn hẳn, vào tới bán kết thành phố.",
    "translationHint": "Thành tích; màn trình diễn",
    "collocations": [
      "academic performance",
      "live performance"
    ],
    "upgradeModule": {
      "simpleSentence": "Students who sleep well do better at school.",
      "targetSlot": "do better at school",
      "academicOptions": [
        {
          "text": "perform better academically",
          "nuance": "Học tốt hơn.",
          "formalityScore": 8
        },
        {
          "text": "achieve higher grades",
          "nuance": "Đạt điểm cao hơn.",
          "formalityScore": 8
        },
        {
          "text": "show improved academic performance",
          "nuance": "Có kết quả học tập tốt hơn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "per-",
        "meaning": "hoàn toàn, xuyên suốt",
        "relatedWords": [
          {
            "word": "perfect",
            "meaning": "hoàn hảo"
          },
          {
            "word": "persist",
            "meaning": "kiên trì"
          }
        ]
      },
      "root": {
        "text": "form-",
        "meaning": "hình dạng, làm thành",
        "relatedWords": [
          {
            "word": "form",
            "meaning": "hình thức"
          },
          {
            "word": "reform",
            "meaning": "cải cách"
          }
        ]
      },
      "suffix": {
        "text": "-ance",
        "meaning": "hành động, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "appearance",
            "meaning": "vẻ ngoài"
          },
          {
            "word": "importance",
            "meaning": "tầm quan trọng"
          }
        ]
      }
    }
  },
  {
    "id": "v615",
    "word": "TECHNOLOGY",
    "ipa": "tekˈnɒlədʒi",
    "elo": 850,
    "level": "beginner",
    "scenario": "Nhờ TECHNOLOGY mới, bà ngoại ở quê có thể gọi video với cháu bên Canada mỗi tối.",
    "translationHint": "Công nghệ",
    "collocations": [
      "modern technology",
      "information technology"
    ],
    "upgradeModule": {
      "simpleSentence": "Computers have changed the way we work.",
      "targetSlot": "Computers",
      "academicOptions": [
        {
          "text": "Technology",
          "nuance": "Công nghệ.",
          "formalityScore": 7
        },
        {
          "text": "Digital technology",
          "nuance": "Công nghệ số.",
          "formalityScore": 8
        },
        {
          "text": "Technological advances",
          "nuance": "Những tiến bộ công nghệ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "techn-",
        "meaning": "tay nghề, kỹ thuật (art, skill)",
        "relatedWords": [
          {
            "word": "technique",
            "meaning": "kỹ thuật"
          },
          {
            "word": "technical",
            "meaning": "thuộc kỹ thuật"
          }
        ]
      },
      "suffix": {
        "text": "-logy",
        "meaning": "môn học, khoa học về",
        "relatedWords": [
          {
            "word": "biology",
            "meaning": "sinh học"
          },
          {
            "word": "psychology",
            "meaning": "tâm lý học"
          }
        ]
      }
    }
  },
  {
    "id": "v616",
    "word": "CULTURE",
    "ipa": "ˈkʌltʃə",
    "elo": 850,
    "level": "beginner",
    "scenario": "Sống ở Nhật một năm, Vân mới hiểu CULTURE xếp hàng và giữ yên lặng nơi công cộng.",
    "translationHint": "Văn hoá",
    "collocations": [
      "local culture",
      "culture shock"
    ],
    "upgradeModule": {
      "simpleSentence": "Travelling helps you learn about other ways of life.",
      "targetSlot": "other ways of life",
      "academicOptions": [
        {
          "text": "other cultures",
          "nuance": "Các nền văn hoá khác.",
          "formalityScore": 7
        },
        {
          "text": "different cultural traditions",
          "nuance": "Các truyền thống văn hoá khác nhau.",
          "formalityScore": 8
        },
        {
          "text": "diverse cultural practices",
          "nuance": "Các tập quán văn hoá đa dạng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "cult-",
        "meaning": "trồng trọt, vun đắp (to till)",
        "relatedWords": [
          {
            "word": "agriculture",
            "meaning": "nông nghiệp"
          },
          {
            "word": "cultivate",
            "meaning": "trồng trọt, vun đắp"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "kết quả, hành động (danh từ)",
        "relatedWords": [
          {
            "word": "nature",
            "meaning": "tự nhiên"
          },
          {
            "word": "pressure",
            "meaning": "áp lực"
          }
        ]
      }
    }
  },
  {
    "id": "v617",
    "word": "MATERIAL",
    "ipa": "məˈtɪəriəl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Cô giáo gửi thêm MATERIAL luyện nghe cho cả lớp qua nhóm chat, ai cần thì tải về.",
    "translationHint": "Tài liệu; vật liệu",
    "collocations": [
      "raw materials",
      "teaching material"
    ],
    "upgradeModule": {
      "simpleSentence": "Houses here are made with things from the local area.",
      "targetSlot": "things from the local area",
      "academicOptions": [
        {
          "text": "local materials",
          "nuance": "Vật liệu địa phương.",
          "formalityScore": 7
        },
        {
          "text": "locally sourced materials",
          "nuance": "Vật liệu có nguồn gốc địa phương.",
          "formalityScore": 9
        },
        {
          "text": "indigenous building materials",
          "nuance": "Vật liệu xây dựng bản địa.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "mater-",
        "meaning": "mẹ, vật chất gốc (mother, matter)",
        "relatedWords": [
          {
            "word": "matter",
            "meaning": "vật chất"
          },
          {
            "word": "maternal",
            "meaning": "thuộc về mẹ"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ, danh từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "cultural",
            "meaning": "thuộc văn hoá"
          }
        ]
      }
    }
  },
  {
    "id": "v618",
    "word": "CURRENT",
    "ipa": "ˈkʌrənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Công việc CURRENT của Bình là kế toán, nhưng anh đang học thêm lập trình buổi tối.",
    "translationHint": "Hiện tại; dòng chảy",
    "collocations": [
      "current situation",
      "current affairs"
    ],
    "upgradeModule": {
      "simpleSentence": "The way things are now is not good for students.",
      "targetSlot": "The way things are now",
      "academicOptions": [
        {
          "text": "The current situation",
          "nuance": "Tình hình hiện tại.",
          "formalityScore": 7
        },
        {
          "text": "The present state of affairs",
          "nuance": "Tình trạng hiện nay.",
          "formalityScore": 9
        },
        {
          "text": "The status quo",
          "nuance": "Hiện trạng (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "cur-",
        "meaning": "chạy (to run)",
        "relatedWords": [
          {
            "word": "occur",
            "meaning": "xảy ra"
          },
          {
            "word": "recur",
            "meaning": "lặp lại"
          },
          {
            "word": "excursion",
            "meaning": "chuyến tham quan"
          }
        ]
      },
      "suffix": {
        "text": "-ent",
        "meaning": "đang ở trạng thái (tính từ)",
        "relatedWords": [
          {
            "word": "different",
            "meaning": "khác biệt"
          },
          {
            "word": "present",
            "meaning": "hiện tại"
          }
        ]
      }
    }
  },
  {
    "id": "v619",
    "word": "CENTURY",
    "ipa": "ˈsentʃəri",
    "elo": 840,
    "level": "beginner",
    "scenario": "Ngôi nhà cổ này được xây từ CENTURY mười chín, trên tường vẫn còn chữ Hán khắc gỗ.",
    "translationHint": "Thế kỷ",
    "collocations": [
      "the 21st century",
      "over the past century"
    ],
    "upgradeModule": {
      "simpleSentence": "Life has changed a lot in the last hundred years.",
      "targetSlot": "in the last hundred years",
      "academicOptions": [
        {
          "text": "over the past century",
          "nuance": "Trong thế kỷ qua.",
          "formalityScore": 8
        },
        {
          "text": "in the course of the last century",
          "nuance": "Trong suốt thế kỷ trước.",
          "formalityScore": 9
        },
        {
          "text": "since the turn of the century",
          "nuance": "Từ đầu thế kỷ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "cent-",
        "meaning": "một trăm (hundred)",
        "relatedWords": [
          {
            "word": "percent",
            "meaning": "phần trăm"
          },
          {
            "word": "centimetre",
            "meaning": "xăng-ti-mét"
          },
          {
            "word": "centenary",
            "meaning": "lễ kỷ niệm trăm năm"
          }
        ]
      }
    }
  },
  {
    "id": "v620",
    "word": "FORMER",
    "ipa": "ˈfɔːmə",
    "elo": 870,
    "level": "beginner",
    "scenario": "Ông Hải là FORMER hiệu trưởng trường mình, giờ về hưu mở lớp dạy cờ cho trẻ con.",
    "translationHint": "Trước đây, cũ",
    "collocations": [
      "former president",
      "the former"
    ],
    "upgradeModule": {
      "simpleSentence": "The building used to be a factory.",
      "targetSlot": "used to be",
      "academicOptions": [
        {
          "text": "was formerly",
          "nuance": "Trước đây là.",
          "formalityScore": 8
        },
        {
          "text": "was once",
          "nuance": "Đã từng là.",
          "formalityScore": 7
        },
        {
          "text": "previously served as",
          "nuance": "Trước kia được dùng làm.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "fore-/for-",
        "meaning": "trước (before)",
        "relatedWords": [
          {
            "word": "before",
            "meaning": "trước"
          },
          {
            "word": "foremost",
            "meaning": "hàng đầu"
          }
        ]
      },
      "suffix": {
        "text": "-er",
        "meaning": "hơn (so sánh hơn cổ)",
        "relatedWords": [
          {
            "word": "latter",
            "meaning": "cái sau"
          },
          {
            "word": "upper",
            "meaning": "phía trên"
          }
        ]
      }
    }
  },
  {
    "id": "v621",
    "word": "PARTICULARLY",
    "ipa": "pəˈtɪkjələli",
    "elo": 860,
    "level": "beginner",
    "scenario": "Mình thích mọi món ở quán này, PARTICULARLY là bánh xèo giòn chấm nước mắm chua ngọt.",
    "translationHint": "Đặc biệt là",
    "collocations": [
      "particularly important",
      "particularly true"
    ],
    "upgradeModule": {
      "simpleSentence": "This is very true for young people.",
      "targetSlot": "very",
      "academicOptions": [
        {
          "text": "particularly",
          "nuance": "Đặc biệt.",
          "formalityScore": 8
        },
        {
          "text": "especially",
          "nuance": "Nhất là.",
          "formalityScore": 7
        },
        {
          "text": "notably",
          "nuance": "Đáng chú ý là.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "part-",
        "meaning": "phần (part)",
        "relatedWords": [
          {
            "word": "partial",
            "meaning": "một phần"
          },
          {
            "word": "participate",
            "meaning": "tham gia"
          }
        ]
      },
      "suffix": {
        "text": "-ly",
        "meaning": "một cách (trạng từ)",
        "relatedWords": [
          {
            "word": "quickly",
            "meaning": "nhanh chóng"
          },
          {
            "word": "clearly",
            "meaning": "rõ ràng"
          }
        ]
      }
    }
  },
  {
    "id": "v622",
    "word": "OFFICIAL",
    "ipa": "əˈfɪʃəl",
    "elo": 870,
    "level": "beginner",
    "scenario": "Kết quả OFFICIAL của kỳ thi sẽ có vào thứ Hai, mấy tin trên mạng bây giờ chưa chắc đúng.",
    "translationHint": "Chính thức; quan chức",
    "collocations": [
      "official website",
      "government official"
    ],
    "upgradeModule": {
      "simpleSentence": "The real number of visitors has not been published yet.",
      "targetSlot": "real",
      "academicOptions": [
        {
          "text": "official",
          "nuance": "Chính thức.",
          "formalityScore": 8
        },
        {
          "text": "verified",
          "nuance": "Đã kiểm chứng.",
          "formalityScore": 8
        },
        {
          "text": "authoritative",
          "nuance": "Có thẩm quyền, đáng tin.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "offic-",
        "meaning": "việc làm, bổn phận (duty)",
        "relatedWords": [
          {
            "word": "office",
            "meaning": "văn phòng"
          },
          {
            "word": "officer",
            "meaning": "sĩ quan, cán bộ"
          }
        ]
      },
      "suffix": {
        "text": "-ial",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "social",
            "meaning": "thuộc xã hội"
          },
          {
            "word": "special",
            "meaning": "đặc biệt"
          }
        ]
      }
    }
  },
  {
    "id": "v623",
    "word": "PRIVATE",
    "ipa": "ˈpraɪvɪt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Vy học ở một trường PRIVATE nên học phí cao, nhưng lớp chỉ có hai mươi bạn.",
    "translationHint": "Riêng tư; tư nhân",
    "collocations": [
      "private school",
      "private life"
    ],
    "upgradeModule": {
      "simpleSentence": "Companies that are not run by the state can be more efficient.",
      "targetSlot": "Companies that are not run by the state",
      "academicOptions": [
        {
          "text": "Private companies",
          "nuance": "Doanh nghiệp tư nhân.",
          "formalityScore": 7
        },
        {
          "text": "Private-sector firms",
          "nuance": "Doanh nghiệp khu vực tư nhân.",
          "formalityScore": 9
        },
        {
          "text": "Privately owned enterprises",
          "nuance": "Doanh nghiệp thuộc sở hữu tư nhân.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "priv-",
        "meaning": "riêng, tách ra (single, apart)",
        "relatedWords": [
          {
            "word": "privacy",
            "meaning": "sự riêng tư"
          },
          {
            "word": "privilege",
            "meaning": "đặc quyền"
          },
          {
            "word": "deprive",
            "meaning": "tước đoạt"
          }
        ]
      }
    }
  },
  {
    "id": "v624",
    "word": "FEATURE",
    "ipa": "ˈfiːtʃə",
    "elo": 860,
    "level": "beginner",
    "scenario": "FEATURE mình thích nhất của chiếc điện thoại mới là pin dùng được gần hai ngày.",
    "translationHint": "Đặc điểm, tính năng",
    "collocations": [
      "key feature",
      "feature of"
    ],
    "upgradeModule": {
      "simpleSentence": "One good thing about the city is its parks.",
      "targetSlot": "One good thing about",
      "academicOptions": [
        {
          "text": "One notable feature of",
          "nuance": "Một điểm nổi bật của.",
          "formalityScore": 8
        },
        {
          "text": "A defining characteristic of",
          "nuance": "Một đặc trưng tiêu biểu của.",
          "formalityScore": 9
        },
        {
          "text": "One of the main attractions of",
          "nuance": "Một sức hút chính của.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "feat-/fac-",
        "meaning": "làm, tạo hình (to make)",
        "relatedWords": [
          {
            "word": "feat",
            "meaning": "kỳ tích"
          },
          {
            "word": "factor",
            "meaning": "yếu tố"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "creature",
            "meaning": "sinh vật"
          },
          {
            "word": "mixture",
            "meaning": "hỗn hợp"
          }
        ]
      }
    }
  },
  {
    "id": "v625",
    "word": "FACTOR",
    "ipa": "ˈfæktə",
    "elo": 870,
    "level": "beginner",
    "scenario": "Giá thuê nhà là FACTOR quan trọng nhất khi Thắng chọn chỗ ở gần công ty.",
    "translationHint": "Yếu tố, nhân tố",
    "collocations": [
      "key factor",
      "a major factor"
    ],
    "upgradeModule": {
      "simpleSentence": "Money is one reason why people move to cities.",
      "targetSlot": "one reason",
      "academicOptions": [
        {
          "text": "a key factor",
          "nuance": "Một yếu tố then chốt.",
          "formalityScore": 8
        },
        {
          "text": "a major driver",
          "nuance": "Một động lực lớn.",
          "formalityScore": 9
        },
        {
          "text": "a contributing factor",
          "nuance": "Một yếu tố góp phần.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "fac-/fact-",
        "meaning": "làm (to do, to make)",
        "relatedWords": [
          {
            "word": "factory",
            "meaning": "nhà máy"
          },
          {
            "word": "manufacture",
            "meaning": "sản xuất"
          }
        ]
      },
      "suffix": {
        "text": "-or",
        "meaning": "người, vật làm việc gì",
        "relatedWords": [
          {
            "word": "actor",
            "meaning": "diễn viên"
          },
          {
            "word": "editor",
            "meaning": "biên tập viên"
          }
        ]
      }
    }
  },
  {
    "id": "v626",
    "word": "OPINION",
    "ipa": "əˈpɪnjən",
    "elo": 840,
    "level": "beginner",
    "scenario": "Theo OPINION của mình, phim này hay nhưng đoạn kết hơi vội, như thiếu mất một tập.",
    "translationHint": "Ý kiến, quan điểm",
    "collocations": [
      "in my opinion",
      "public opinion"
    ],
    "upgradeModule": {
      "simpleSentence": "I think that homework is useful.",
      "targetSlot": "I think",
      "academicOptions": [
        {
          "text": "In my opinion,",
          "nuance": "Theo ý tôi.",
          "formalityScore": 7
        },
        {
          "text": "From my perspective,",
          "nuance": "Từ góc nhìn của tôi.",
          "formalityScore": 8
        },
        {
          "text": "I would contend",
          "nuance": "Tôi cho rằng (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "opin-",
        "meaning": "nghĩ, cho rằng (to think)",
        "relatedWords": [
          {
            "word": "opine",
            "meaning": "phát biểu ý kiến"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "decision",
            "meaning": "quyết định"
          },
          {
            "word": "action",
            "meaning": "hành động"
          }
        ]
      }
    }
  },
  {
    "id": "v627",
    "word": "MANAGEMENT",
    "ipa": "ˈmænɪdʒmənt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Sau khi đổi MANAGEMENT, nhà hàng phục vụ nhanh hơn và nhân viên cũng vui vẻ hơn hẳn.",
    "translationHint": "Sự quản lý; ban quản lý",
    "collocations": [
      "time management",
      "senior management"
    ],
    "upgradeModule": {
      "simpleSentence": "Good planning of time helps students reduce stress.",
      "targetSlot": "Good planning of time",
      "academicOptions": [
        {
          "text": "Effective time management",
          "nuance": "Quản lý thời gian hiệu quả.",
          "formalityScore": 8
        },
        {
          "text": "Careful scheduling",
          "nuance": "Lên lịch cẩn thận.",
          "formalityScore": 8
        },
        {
          "text": "Prudent allocation of time",
          "nuance": "Phân bổ thời gian khôn ngoan.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "man-",
        "meaning": "bàn tay (hand)",
        "relatedWords": [
          {
            "word": "manual",
            "meaning": "bằng tay"
          },
          {
            "word": "manufacture",
            "meaning": "sản xuất"
          },
          {
            "word": "manipulate",
            "meaning": "thao túng"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "development",
            "meaning": "sự phát triển"
          },
          {
            "word": "payment",
            "meaning": "thanh toán"
          }
        ]
      }
    }
  },
  {
    "id": "v628",
    "word": "CHARACTER",
    "ipa": "ˈkærɪktə",
    "elo": 850,
    "level": "beginner",
    "scenario": "CHARACTER chính trong cuốn tiểu thuyết là một cô gái mồ côi tự học để thành bác sĩ.",
    "translationHint": "Nhân vật; tính cách",
    "collocations": [
      "main character",
      "strong character"
    ],
    "upgradeModule": {
      "simpleSentence": "Sport helps young people become strong inside.",
      "targetSlot": "become strong inside",
      "academicOptions": [
        {
          "text": "build character",
          "nuance": "Rèn luyện tính cách.",
          "formalityScore": 8
        },
        {
          "text": "develop resilience",
          "nuance": "Phát triển sức bật tinh thần.",
          "formalityScore": 9
        },
        {
          "text": "develop strength of character",
          "nuance": "Rèn bản lĩnh.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "charact-",
        "meaning": "khắc, đóng dấu (to engrave)",
        "relatedWords": [
          {
            "word": "characteristic",
            "meaning": "đặc điểm"
          },
          {
            "word": "characterize",
            "meaning": "mô tả đặc điểm"
          }
        ]
      }
    }
  },
  {
    "id": "v629",
    "word": "INDEED",
    "ipa": "ɪnˈdiːd",
    "elo": 900,
    "level": "beginner",
    "scenario": "Món phở ở đây INDEED ngon như lời đồn, nước dùng ngọt thanh mà không hề có bột ngọt.",
    "translationHint": "Quả thực, thật vậy",
    "collocations": [
      "very... indeed",
      "indeed true"
    ],
    "upgradeModule": {
      "simpleSentence": "It is true that cities are getting more crowded.",
      "targetSlot": "It is true that",
      "academicOptions": [
        {
          "text": "Indeed,",
          "nuance": "Quả thực.",
          "formalityScore": 8
        },
        {
          "text": "Admittedly,",
          "nuance": "Phải thừa nhận là.",
          "formalityScore": 9
        },
        {
          "text": "Undeniably,",
          "nuance": "Không thể phủ nhận là.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "trong",
        "relatedWords": [
          {
            "word": "inside",
            "meaning": "bên trong"
          },
          {
            "word": "income",
            "meaning": "thu nhập"
          }
        ]
      },
      "root": {
        "text": "deed",
        "meaning": "việc làm, hành động (thực tế)",
        "relatedWords": [
          {
            "word": "misdeed",
            "meaning": "hành vi sai trái"
          }
        ]
      }
    }
  },
  {
    "id": "v630",
    "word": "RESOURCE",
    "ipa": "rɪˈzɔːs",
    "elo": 860,
    "level": "beginner",
    "scenario": "Thư viện trường có nhiều RESOURCE luyện thi tiếng Anh miễn phí, chỉ cần mang thẻ sinh viên.",
    "translationHint": "Tài nguyên, nguồn lực",
    "collocations": [
      "natural resources",
      "limited resources"
    ],
    "upgradeModule": {
      "simpleSentence": "We are using up the earth's water, oil and forests.",
      "targetSlot": "the earth's water, oil and forests",
      "academicOptions": [
        {
          "text": "natural resources",
          "nuance": "Tài nguyên thiên nhiên.",
          "formalityScore": 8
        },
        {
          "text": "finite resources",
          "nuance": "Tài nguyên hữu hạn.",
          "formalityScore": 9
        },
        {
          "text": "the planet's reserves",
          "nuance": "Trữ lượng của Trái Đất.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, một lần nữa",
        "relatedWords": [
          {
            "word": "renew",
            "meaning": "làm mới"
          },
          {
            "word": "recover",
            "meaning": "hồi phục"
          }
        ]
      },
      "root": {
        "text": "sour-/surg-",
        "meaning": "dâng lên (to rise)",
        "relatedWords": [
          {
            "word": "source",
            "meaning": "nguồn"
          },
          {
            "word": "surge",
            "meaning": "sự dâng trào"
          }
        ]
      }
    }
  },
  {
    "id": "v631",
    "word": "ADDITION",
    "ipa": "əˈdɪʃən",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ngoài tiếng Anh, Khoa học thêm tiếng Hàn như một ADDITION cho hồ sơ xin việc.",
    "translationHint": "Sự thêm vào, phần bổ sung",
    "collocations": [
      "in addition",
      "a welcome addition"
    ],
    "upgradeModule": {
      "simpleSentence": "Also, parks make people happier.",
      "targetSlot": "Also,",
      "academicOptions": [
        {
          "text": "In addition,",
          "nuance": "Thêm vào đó.",
          "formalityScore": 8
        },
        {
          "text": "Furthermore,",
          "nuance": "Hơn nữa.",
          "formalityScore": 9
        },
        {
          "text": "Moreover,",
          "nuance": "Hơn thế nữa.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ad-",
        "meaning": "thêm vào, đến",
        "relatedWords": [
          {
            "word": "admit",
            "meaning": "thừa nhận"
          },
          {
            "word": "adjust",
            "meaning": "điều chỉnh"
          }
        ]
      },
      "root": {
        "text": "dit-/dat-",
        "meaning": "đưa, cho (to give)",
        "relatedWords": [
          {
            "word": "edition",
            "meaning": "ấn bản"
          },
          {
            "word": "data",
            "meaning": "dữ liệu"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "action",
            "meaning": "hành động"
          },
          {
            "word": "decision",
            "meaning": "quyết định"
          }
        ]
      }
    }
  },
  {
    "id": "v632",
    "word": "PRODUCTION",
    "ipa": "prəˈdʌkʃn",
    "elo": 870,
    "level": "beginner",
    "scenario": "Nhà máy tăng PRODUCTION khẩu trang gấp ba lần trong mùa dịch để kịp đơn hàng.",
    "translationHint": "Sự sản xuất",
    "collocations": [
      "mass production",
      "food production"
    ],
    "upgradeModule": {
      "simpleSentence": "Farms make much more rice than before.",
      "targetSlot": "make much more rice",
      "academicOptions": [
        {
          "text": "produce far more rice",
          "nuance": "Sản xuất nhiều gạo hơn hẳn.",
          "formalityScore": 7
        },
        {
          "text": "have greatly increased rice production",
          "nuance": "Tăng mạnh sản lượng gạo.",
          "formalityScore": 9
        },
        {
          "text": "achieve much higher rice yields",
          "nuance": "Đạt năng suất lúa cao hơn nhiều.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "ra phía trước",
        "relatedWords": [
          {
            "word": "progress",
            "meaning": "tiến bộ"
          },
          {
            "word": "promote",
            "meaning": "thúc đẩy"
          }
        ]
      },
      "root": {
        "text": "duc-/duct-",
        "meaning": "dẫn (to lead)",
        "relatedWords": [
          {
            "word": "introduce",
            "meaning": "giới thiệu"
          },
          {
            "word": "conduct",
            "meaning": "tiến hành"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "action",
            "meaning": "hành động"
          },
          {
            "word": "creation",
            "meaning": "sự sáng tạo"
          }
        ]
      }
    }
  },
  {
    "id": "v633",
    "word": "CONTRACT",
    "ipa": "ˈkɒntrækt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Trước khi ký CONTRACT thuê nhà, nhớ đọc kỹ điều khoản về tiền cọc và tiền điện.",
    "translationHint": "Hợp đồng",
    "collocations": [
      "sign a contract",
      "employment contract"
    ],
    "upgradeModule": {
      "simpleSentence": "Many young workers only have short-term jobs.",
      "targetSlot": "short-term jobs",
      "academicOptions": [
        {
          "text": "short-term contracts",
          "nuance": "Hợp đồng ngắn hạn.",
          "formalityScore": 8
        },
        {
          "text": "temporary employment",
          "nuance": "Việc làm tạm thời.",
          "formalityScore": 9
        },
        {
          "text": "precarious work",
          "nuance": "Việc làm bấp bênh.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "combine",
            "meaning": "kết hợp"
          }
        ]
      },
      "root": {
        "text": "tract-",
        "meaning": "kéo (to pull)",
        "relatedWords": [
          {
            "word": "attract",
            "meaning": "thu hút"
          },
          {
            "word": "tractor",
            "meaning": "máy kéo"
          },
          {
            "word": "distract",
            "meaning": "làm xao lãng"
          }
        ]
      }
    }
  },
  {
    "id": "v634",
    "word": "SUCCESS",
    "ipa": "səkˈses",
    "elo": 840,
    "level": "beginner",
    "scenario": "SUCCESS của quán bún nhỏ đến từ một điều đơn giản: nước dùng ngày nào cũng nấu mới.",
    "translationHint": "Sự thành công",
    "collocations": [
      "great success",
      "key to success"
    ],
    "upgradeModule": {
      "simpleSentence": "Hard work is the main reason people do well.",
      "targetSlot": "people do well",
      "academicOptions": [
        {
          "text": "success",
          "nuance": "Sự thành công.",
          "formalityScore": 7
        },
        {
          "text": "people achieve success",
          "nuance": "Người ta đạt thành công.",
          "formalityScore": 8
        },
        {
          "text": "people prosper",
          "nuance": "Người ta phát đạt (trang trọng).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "suc-/sub-",
        "meaning": "tiếp theo, dưới",
        "relatedWords": [
          {
            "word": "succeed",
            "meaning": "thành công, kế nhiệm"
          },
          {
            "word": "suffer",
            "meaning": "chịu đựng"
          }
        ]
      },
      "root": {
        "text": "cess-/ced-",
        "meaning": "đi (to go)",
        "relatedWords": [
          {
            "word": "process",
            "meaning": "quá trình"
          },
          {
            "word": "access",
            "meaning": "tiếp cận"
          },
          {
            "word": "exceed",
            "meaning": "vượt quá"
          }
        ]
      }
    }
  },
  {
    "id": "v635",
    "word": "REVIEW",
    "ipa": "rɪˈvjuː",
    "elo": 850,
    "level": "beginner",
    "scenario": "Trước khi đặt phòng, Hằng luôn đọc REVIEW của khách cũ, nhất là mấy đánh giá một sao.",
    "translationHint": "Đánh giá; xem lại",
    "collocations": [
      "read reviews",
      "review the lesson"
    ],
    "upgradeModule": {
      "simpleSentence": "The school will look again at its rules on phones.",
      "targetSlot": "look again at",
      "academicOptions": [
        {
          "text": "review",
          "nuance": "Xem xét lại.",
          "formalityScore": 8
        },
        {
          "text": "reassess",
          "nuance": "Đánh giá lại.",
          "formalityScore": 9
        },
        {
          "text": "reconsider",
          "nuance": "Cân nhắc lại.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại",
        "relatedWords": [
          {
            "word": "replay",
            "meaning": "phát lại"
          },
          {
            "word": "rewrite",
            "meaning": "viết lại"
          }
        ]
      },
      "root": {
        "text": "view/vid-",
        "meaning": "nhìn (to see)",
        "relatedWords": [
          {
            "word": "interview",
            "meaning": "phỏng vấn"
          },
          {
            "word": "preview",
            "meaning": "xem trước"
          }
        ]
      }
    }
  },
  {
    "id": "v636",
    "word": "INTRODUCE",
    "ipa": "ˌɪntrəˈdjuːs",
    "elo": 860,
    "level": "beginner",
    "scenario": "Thành phố vừa INTRODUCE xe buýt điện, chạy êm và không có khói như xe cũ.",
    "translationHint": "Giới thiệu; đưa vào áp dụng",
    "collocations": [
      "introduce a law",
      "introduce yourself"
    ],
    "upgradeModule": {
      "simpleSentence": "The government should bring in a tax on sugary drinks.",
      "targetSlot": "bring in",
      "academicOptions": [
        {
          "text": "introduce",
          "nuance": "Đưa vào áp dụng.",
          "formalityScore": 8
        },
        {
          "text": "implement",
          "nuance": "Thực thi.",
          "formalityScore": 9
        },
        {
          "text": "impose",
          "nuance": "Áp đặt (thuế, luật).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "intro-",
        "meaning": "vào trong",
        "relatedWords": [
          {
            "word": "introvert",
            "meaning": "người hướng nội"
          }
        ]
      },
      "root": {
        "text": "duc-",
        "meaning": "dẫn (to lead)",
        "relatedWords": [
          {
            "word": "produce",
            "meaning": "sản xuất"
          },
          {
            "word": "reduce",
            "meaning": "giảm"
          },
          {
            "word": "educate",
            "meaning": "giáo dục"
          }
        ]
      }
    }
  },
  {
    "id": "v637",
    "word": "ADVANTAGE",
    "ipa": "ədˈvɑːntɪdʒ",
    "elo": 850,
    "level": "beginner",
    "scenario": "ADVANTAGE lớn nhất của việc ở gần trường là sáng nào mình cũng ngủ thêm được nửa tiếng.",
    "translationHint": "Lợi thế, ưu điểm",
    "collocations": [
      "take advantage of",
      "main advantage"
    ],
    "upgradeModule": {
      "simpleSentence": "One good point of online learning is its flexibility.",
      "targetSlot": "One good point",
      "academicOptions": [
        {
          "text": "One advantage",
          "nuance": "Một ưu điểm.",
          "formalityScore": 7
        },
        {
          "text": "A key benefit",
          "nuance": "Một lợi ích then chốt.",
          "formalityScore": 8
        },
        {
          "text": "A notable merit",
          "nuance": "Một ưu điểm đáng kể.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "avant-/ante-",
        "meaning": "phía trước (before)",
        "relatedWords": [
          {
            "word": "advance",
            "meaning": "tiến lên"
          },
          {
            "word": "ancestor",
            "meaning": "tổ tiên"
          }
        ]
      },
      "suffix": {
        "text": "-age",
        "meaning": "tình trạng, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "marriage",
            "meaning": "hôn nhân"
          },
          {
            "word": "shortage",
            "meaning": "sự thiếu hụt"
          }
        ]
      }
    }
  },
  {
    "id": "v638",
    "word": "SEEK",
    "ipa": "siːk",
    "elo": 900,
    "level": "beginner",
    "scenario": "Nhiều người trẻ rời quê lên thành phố để SEEK cơ hội việc làm với mức lương cao hơn.",
    "translationHint": "Tìm kiếm",
    "collocations": [
      "seek advice",
      "seek help"
    ],
    "upgradeModule": {
      "simpleSentence": "If you feel sad for a long time, you should look for help.",
      "targetSlot": "look for",
      "academicOptions": [
        {
          "text": "seek",
          "nuance": "Tìm kiếm (trang trọng hơn).",
          "formalityScore": 8
        },
        {
          "text": "ask for professional",
          "nuance": "Nhờ chuyên gia.",
          "formalityScore": 7
        },
        {
          "text": "obtain",
          "nuance": "Nhận được, có được.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "seek",
        "meaning": "tìm (tiếng Anh cổ secan)",
        "relatedWords": [
          {
            "word": "beseech",
            "meaning": "khẩn cầu"
          },
          {
            "word": "sought",
            "meaning": "đã tìm (quá khứ)"
          }
        ]
      }
    }
  },
  {
    "id": "v639",
    "word": "ABILITY",
    "ipa": "əˈbɪləti",
    "elo": 840,
    "level": "beginner",
    "scenario": "Bé Na mới bốn tuổi đã có ABILITY nhớ đường về nhà, đi một lần là thuộc.",
    "translationHint": "Khả năng, năng lực",
    "collocations": [
      "ability to",
      "natural ability"
    ],
    "upgradeModule": {
      "simpleSentence": "Reading helps children think better.",
      "targetSlot": "think better",
      "academicOptions": [
        {
          "text": "improve their ability to think",
          "nuance": "Cải thiện khả năng tư duy.",
          "formalityScore": 8
        },
        {
          "text": "develop cognitive abilities",
          "nuance": "Phát triển khả năng nhận thức.",
          "formalityScore": 9
        },
        {
          "text": "sharpen critical thinking skills",
          "nuance": "Mài giũa tư duy phản biện.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "abil-/hab-",
        "meaning": "có thể, nắm giữ (to hold)",
        "relatedWords": [
          {
            "word": "able",
            "meaning": "có thể"
          },
          {
            "word": "habit",
            "meaning": "thói quen"
          }
        ]
      },
      "suffix": {
        "text": "-ity",
        "meaning": "tính chất (danh từ)",
        "relatedWords": [
          {
            "word": "quality",
            "meaning": "chất lượng"
          },
          {
            "word": "security",
            "meaning": "an ninh"
          }
        ]
      }
    }
  },
  {
    "id": "v640",
    "word": "SOLUTION",
    "ipa": "səˈluːʃn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Không có SOLUTION nào hoàn hảo cho kẹt xe, nhưng mở thêm tuyến metro chắc chắn sẽ giúp ích.",
    "translationHint": "Giải pháp",
    "collocations": [
      "find a solution",
      "practical solution"
    ],
    "upgradeModule": {
      "simpleSentence": "One answer to this problem is to build more schools.",
      "targetSlot": "One answer to",
      "academicOptions": [
        {
          "text": "One solution to",
          "nuance": "Một giải pháp cho.",
          "formalityScore": 7
        },
        {
          "text": "One way to tackle",
          "nuance": "Một cách để giải quyết.",
          "formalityScore": 8
        },
        {
          "text": "One viable remedy for",
          "nuance": "Một biện pháp khả thi cho.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "solu-/solv-",
        "meaning": "tháo, cởi (to loosen)",
        "relatedWords": [
          {
            "word": "solve",
            "meaning": "giải quyết"
          },
          {
            "word": "dissolve",
            "meaning": "hoà tan"
          },
          {
            "word": "absolute",
            "meaning": "tuyệt đối"
          }
        ]
      },
      "suffix": {
        "text": "-tion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "action",
            "meaning": "hành động"
          },
          {
            "word": "education",
            "meaning": "giáo dục"
          }
        ]
      }
    }
  },
  {
    "id": "v641",
    "word": "POPULAR",
    "ipa": "ˈpɒpjʊlə",
    "elo": 830,
    "level": "beginner",
    "scenario": "Trà sữa vẫn rất POPULAR với học sinh, quán nào gần trường giờ tan học cũng xếp hàng dài.",
    "translationHint": "Phổ biến, được ưa chuộng",
    "collocations": [
      "popular with",
      "increasingly popular"
    ],
    "upgradeModule": {
      "simpleSentence": "Online shopping is liked by many people.",
      "targetSlot": "is liked by many people",
      "academicOptions": [
        {
          "text": "is very popular",
          "nuance": "Rất phổ biến.",
          "formalityScore": 7
        },
        {
          "text": "has gained widespread popularity",
          "nuance": "Được ưa chuộng rộng rãi.",
          "formalityScore": 9
        },
        {
          "text": "enjoys broad appeal",
          "nuance": "Thu hút nhiều người.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "popul-",
        "meaning": "dân (people)",
        "relatedWords": [
          {
            "word": "population",
            "meaning": "dân số"
          },
          {
            "word": "public",
            "meaning": "công chúng"
          }
        ]
      },
      "suffix": {
        "text": "-ar",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "similar",
            "meaning": "tương tự"
          },
          {
            "word": "regular",
            "meaning": "đều đặn"
          }
        ]
      }
    }
  },
  {
    "id": "v642",
    "word": "TARGET",
    "ipa": "ˈtɑːɡɪt",
    "elo": 850,
    "level": "beginner",
    "scenario": "TARGET của mình năm nay là đạt 6.5 điểm tiếng Anh, nên tối nào cũng dành một tiếng luyện viết.",
    "translationHint": "Mục tiêu; đối tượng nhắm tới",
    "collocations": [
      "set a target",
      "target audience"
    ],
    "upgradeModule": {
      "simpleSentence": "These adverts are aimed at children.",
      "targetSlot": "are aimed at",
      "academicOptions": [
        {
          "text": "target",
          "nuance": "Nhắm vào.",
          "formalityScore": 8
        },
        {
          "text": "are directed at",
          "nuance": "Hướng tới.",
          "formalityScore": 8
        },
        {
          "text": "are tailored to",
          "nuance": "Được thiết kế riêng cho.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "targ-",
        "meaning": "tấm khiên nhỏ (tiếng Pháp cổ targe)",
        "relatedWords": [
          {
            "word": "targeted",
            "meaning": "có mục tiêu rõ"
          }
        ]
      }
    }
  },
  {
    "id": "v643",
    "word": "DEGREE",
    "ipa": "dɪˈɡriː",
    "elo": 840,
    "level": "beginner",
    "scenario": "Có DEGREE đại học rồi, nhưng chị Hà vẫn đi học thêm nghề làm bánh vì thích.",
    "translationHint": "Bằng cấp; mức độ",
    "collocations": [
      "university degree",
      "to some degree"
    ],
    "upgradeModule": {
      "simpleSentence": "This is true in some ways.",
      "targetSlot": "in some ways",
      "academicOptions": [
        {
          "text": "to some degree",
          "nuance": "Ở một mức độ nào đó.",
          "formalityScore": 8
        },
        {
          "text": "to a certain extent",
          "nuance": "Đến một mức độ nhất định.",
          "formalityScore": 9
        },
        {
          "text": "in part",
          "nuance": "Một phần.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "xuống",
        "relatedWords": [
          {
            "word": "decline",
            "meaning": "suy giảm"
          },
          {
            "word": "descend",
            "meaning": "đi xuống"
          }
        ]
      },
      "root": {
        "text": "gree-/grad-",
        "meaning": "bậc, bước (step)",
        "relatedWords": [
          {
            "word": "grade",
            "meaning": "cấp lớp, điểm"
          },
          {
            "word": "gradual",
            "meaning": "dần dần"
          }
        ]
      }
    }
  },
  {
    "id": "v644",
    "word": "ACCESS",
    "ipa": "ˈækses",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ở vùng núi, nhiều em nhỏ vẫn chưa có ACCESS internet để học trực tuyến.",
    "translationHint": "Sự tiếp cận, quyền truy cập",
    "collocations": [
      "access to",
      "easy access"
    ],
    "upgradeModule": {
      "simpleSentence": "Poor people often cannot get good healthcare.",
      "targetSlot": "cannot get",
      "academicOptions": [
        {
          "text": "lack access to",
          "nuance": "Thiếu khả năng tiếp cận.",
          "formalityScore": 8
        },
        {
          "text": "are denied access to",
          "nuance": "Bị từ chối tiếp cận.",
          "formalityScore": 9
        },
        {
          "text": "are excluded from",
          "nuance": "Bị gạt ra khỏi.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ac-/ad-",
        "meaning": "tới",
        "relatedWords": [
          {
            "word": "accept",
            "meaning": "chấp nhận"
          },
          {
            "word": "accompany",
            "meaning": "đi cùng"
          }
        ]
      },
      "root": {
        "text": "cess-",
        "meaning": "đi (to go)",
        "relatedWords": [
          {
            "word": "process",
            "meaning": "quá trình"
          },
          {
            "word": "success",
            "meaning": "thành công"
          },
          {
            "word": "recess",
            "meaning": "giờ giải lao"
          }
        ]
      }
    }
  },
  {
    "id": "v645",
    "word": "IDENTIFY",
    "ipa": "aɪˈdentɪfaɪ",
    "elo": 880,
    "level": "beginner",
    "scenario": "Bác sĩ phải làm thêm xét nghiệm máu mới IDENTIFY được nguyên nhân Minh sốt cao.",
    "translationHint": "Nhận diện, xác định",
    "collocations": [
      "identify the problem",
      "identify with"
    ],
    "upgradeModule": {
      "simpleSentence": "The study found three main causes.",
      "targetSlot": "found",
      "academicOptions": [
        {
          "text": "identified",
          "nuance": "Xác định được.",
          "formalityScore": 8
        },
        {
          "text": "pinpointed",
          "nuance": "Chỉ ra chính xác.",
          "formalityScore": 9
        },
        {
          "text": "isolated",
          "nuance": "Tách riêng ra được.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "ident-",
        "meaning": "giống hệt, chính là (same)",
        "relatedWords": [
          {
            "word": "identity",
            "meaning": "danh tính"
          },
          {
            "word": "identical",
            "meaning": "giống hệt"
          }
        ]
      },
      "suffix": {
        "text": "-ify",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "simplify",
            "meaning": "đơn giản hoá"
          },
          {
            "word": "clarify",
            "meaning": "làm rõ"
          }
        ]
      }
    }
  },
  {
    "id": "v646",
    "word": "PRESSURE",
    "ipa": "ˈpreʃə",
    "elo": 840,
    "level": "beginner",
    "scenario": "Gần đến kỳ thi, PRESSURE từ bố mẹ làm Hưng mất ngủ mấy đêm liền.",
    "translationHint": "Áp lực",
    "collocations": [
      "peer pressure",
      "under pressure"
    ],
    "upgradeModule": {
      "simpleSentence": "Students today feel a lot of stress to do well.",
      "targetSlot": "feel a lot of stress to do well",
      "academicOptions": [
        {
          "text": "are under pressure to perform",
          "nuance": "Chịu áp lực phải học giỏi.",
          "formalityScore": 8
        },
        {
          "text": "face intense academic pressure",
          "nuance": "Đối mặt áp lực học tập lớn.",
          "formalityScore": 9
        },
        {
          "text": "are burdened by high expectations",
          "nuance": "Bị đè nặng bởi kỳ vọng cao.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "press-",
        "meaning": "ép, đè (to press)",
        "relatedWords": [
          {
            "word": "express",
            "meaning": "bày tỏ"
          },
          {
            "word": "impress",
            "meaning": "gây ấn tượng"
          },
          {
            "word": "depress",
            "meaning": "làm chán nản"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "trạng thái, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "failure",
            "meaning": "thất bại"
          },
          {
            "word": "closure",
            "meaning": "sự đóng cửa"
          }
        ]
      }
    }
  },
  {
    "id": "v647",
    "word": "TREATMENT",
    "ipa": "ˈtriːtmənt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Sau ba tuần TREATMENT ở bệnh viện, chân của ông nội đã đi lại được bình thường.",
    "translationHint": "Sự điều trị; cách đối xử",
    "collocations": [
      "medical treatment",
      "fair treatment"
    ],
    "upgradeModule": {
      "simpleSentence": "Animals in zoos are sometimes not looked after well.",
      "targetSlot": "not looked after well",
      "academicOptions": [
        {
          "text": "given poor treatment",
          "nuance": "Bị đối xử tệ.",
          "formalityScore": 8
        },
        {
          "text": "kept in poor conditions",
          "nuance": "Bị nuôi trong điều kiện kém.",
          "formalityScore": 8
        },
        {
          "text": "subjected to neglect",
          "nuance": "Bị bỏ bê (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "treat-/tract-",
        "meaning": "kéo, xử lý (to handle)",
        "relatedWords": [
          {
            "word": "treaty",
            "meaning": "hiệp ước"
          },
          {
            "word": "retreat",
            "meaning": "rút lui"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "payment",
            "meaning": "thanh toán"
          },
          {
            "word": "agreement",
            "meaning": "sự đồng ý"
          }
        ]
      }
    }
  },
  {
    "id": "v648",
    "word": "SUPPLY",
    "ipa": "səˈplaɪ",
    "elo": 860,
    "level": "beginner",
    "scenario": "Sau bão, SUPPLY nước sạch ở xã bị cắt hai ngày, ai cũng phải đi xách nước giếng.",
    "translationHint": "Nguồn cung; cung cấp",
    "collocations": [
      "water supply",
      "supply and demand"
    ],
    "upgradeModule": {
      "simpleSentence": "The farm gives vegetables to local schools.",
      "targetSlot": "gives",
      "academicOptions": [
        {
          "text": "supplies",
          "nuance": "Cung cấp.",
          "formalityScore": 8
        },
        {
          "text": "provides",
          "nuance": "Cung cấp, mang lại.",
          "formalityScore": 7
        },
        {
          "text": "furnishes",
          "nuance": "Cung ứng (rất trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "sup-/sub-",
        "meaning": "từ dưới lên",
        "relatedWords": [
          {
            "word": "support",
            "meaning": "hỗ trợ"
          },
          {
            "word": "suppose",
            "meaning": "cho rằng"
          }
        ]
      },
      "root": {
        "text": "ply-/plen-",
        "meaning": "làm đầy (to fill)",
        "relatedWords": [
          {
            "word": "plenty",
            "meaning": "nhiều"
          },
          {
            "word": "complete",
            "meaning": "hoàn thành"
          }
        ]
      }
    }
  },
  {
    "id": "v649",
    "word": "EXPRESS",
    "ipa": "ɪkˈspres",
    "elo": 850,
    "level": "beginner",
    "scenario": "Ngại nói thẳng, Quỳnh viết một lá thư để EXPRESS lòng biết ơn với cô chủ nhiệm.",
    "translationHint": "Bày tỏ, diễn đạt",
    "collocations": [
      "express feelings",
      "express concern"
    ],
    "upgradeModule": {
      "simpleSentence": "Many people have said they are worried about the new airport.",
      "targetSlot": "said they are worried",
      "academicOptions": [
        {
          "text": "expressed concern",
          "nuance": "Bày tỏ lo ngại.",
          "formalityScore": 8
        },
        {
          "text": "voiced their concerns",
          "nuance": "Lên tiếng về mối lo.",
          "formalityScore": 9
        },
        {
          "text": "raised objections",
          "nuance": "Nêu ý phản đối.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "export",
            "meaning": "xuất khẩu"
          },
          {
            "word": "exhale",
            "meaning": "thở ra"
          }
        ]
      },
      "root": {
        "text": "press-",
        "meaning": "ép, đè (to press)",
        "relatedWords": [
          {
            "word": "pressure",
            "meaning": "áp lực"
          },
          {
            "word": "impress",
            "meaning": "gây ấn tượng"
          }
        ]
      }
    }
  },
  {
    "id": "v650",
    "word": "INDICATE",
    "ipa": "ˈɪndɪkeɪt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Đèn đỏ trên máy giặt INDICATE là cửa chưa đóng chặt, đóng lại là máy chạy ngay.",
    "translationHint": "Cho thấy, chỉ ra",
    "collocations": [
      "indicate that",
      "clearly indicate"
    ],
    "upgradeModule": {
      "simpleSentence": "The graph shows that sales went up.",
      "targetSlot": "shows",
      "academicOptions": [
        {
          "text": "indicates",
          "nuance": "Chỉ ra.",
          "formalityScore": 8
        },
        {
          "text": "illustrates",
          "nuance": "Minh hoạ.",
          "formalityScore": 8
        },
        {
          "text": "demonstrates",
          "nuance": "Chứng tỏ rõ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "vào, hướng vào",
        "relatedWords": [
          {
            "word": "include",
            "meaning": "bao gồm"
          },
          {
            "word": "insert",
            "meaning": "chèn vào"
          }
        ]
      },
      "root": {
        "text": "dic-",
        "meaning": "chỉ, nói (to point, to say)",
        "relatedWords": [
          {
            "word": "dictate",
            "meaning": "ra lệnh"
          },
          {
            "word": "predict",
            "meaning": "dự đoán"
          }
        ]
      },
      "suffix": {
        "text": "-ate",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "activate",
            "meaning": "kích hoạt"
          },
          {
            "word": "create",
            "meaning": "tạo ra"
          }
        ]
      }
    }
  },
  {
    "id": "v651",
    "word": "ATTEND",
    "ipa": "əˈtend",
    "elo": 850,
    "level": "beginner",
    "scenario": "Năm nay hơn năm trăm người ATTEND hội thảo du học, phòng chật đến mức phải đứng ở ngoài.",
    "translationHint": "Tham dự, có mặt",
    "collocations": [
      "attend a meeting",
      "attend school"
    ],
    "upgradeModule": {
      "simpleSentence": "Fewer people go to church these days.",
      "targetSlot": "go to",
      "academicOptions": [
        {
          "text": "attend",
          "nuance": "Tham dự.",
          "formalityScore": 8
        },
        {
          "text": "take part in services at",
          "nuance": "Tham gia lễ tại.",
          "formalityScore": 8
        },
        {
          "text": "are regular attendees of",
          "nuance": "Là người dự đều đặn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "at-/ad-",
        "meaning": "hướng tới",
        "relatedWords": [
          {
            "word": "attract",
            "meaning": "thu hút"
          },
          {
            "word": "attach",
            "meaning": "gắn vào"
          }
        ]
      },
      "root": {
        "text": "tend-",
        "meaning": "vươn, hướng về (to stretch)",
        "relatedWords": [
          {
            "word": "extend",
            "meaning": "mở rộng"
          },
          {
            "word": "intend",
            "meaning": "dự định"
          },
          {
            "word": "tendency",
            "meaning": "xu hướng"
          }
        ]
      }
    }
  },
  {
    "id": "v652",
    "word": "INVESTMENT",
    "ipa": "ɪnˈvestmənt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Mua laptop tốt để học là INVESTMENT đáng tiền nhất mà Đạt làm trong năm nhất.",
    "translationHint": "Sự đầu tư; khoản đầu tư",
    "collocations": [
      "foreign investment",
      "a good investment"
    ],
    "upgradeModule": {
      "simpleSentence": "The government should put more money into schools.",
      "targetSlot": "put more money into",
      "academicOptions": [
        {
          "text": "invest more in",
          "nuance": "Đầu tư nhiều hơn vào.",
          "formalityScore": 8
        },
        {
          "text": "increase investment in",
          "nuance": "Tăng đầu tư vào.",
          "formalityScore": 8
        },
        {
          "text": "allocate greater funding to",
          "nuance": "Phân bổ nhiều ngân sách hơn cho.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "vào trong",
        "relatedWords": [
          {
            "word": "include",
            "meaning": "bao gồm"
          },
          {
            "word": "inside",
            "meaning": "bên trong"
          }
        ]
      },
      "root": {
        "text": "vest-",
        "meaning": "áo, mặc vào (to clothe)",
        "relatedWords": [
          {
            "word": "vest",
            "meaning": "áo gi-lê"
          },
          {
            "word": "vestment",
            "meaning": "lễ phục"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "payment",
            "meaning": "thanh toán"
          },
          {
            "word": "treatment",
            "meaning": "điều trị"
          }
        ]
      }
    }
  },
  {
    "id": "v653",
    "word": "POTENTIAL",
    "ipa": "pəˈtenʃl",
    "elo": 880,
    "level": "beginner",
    "scenario": "Thầy nói Hoa có POTENTIAL thành vận động viên bơi giỏi, chỉ cần tập đều hơn.",
    "translationHint": "Tiềm năng; tiềm ẩn",
    "collocations": [
      "great potential",
      "potential risks"
    ],
    "upgradeModule": {
      "simpleSentence": "Online learning could help millions of children.",
      "targetSlot": "could help",
      "academicOptions": [
        {
          "text": "has the potential to help",
          "nuance": "Có tiềm năng giúp.",
          "formalityScore": 8
        },
        {
          "text": "could benefit",
          "nuance": "Có thể mang lợi ích cho.",
          "formalityScore": 8
        },
        {
          "text": "holds great promise for",
          "nuance": "Hứa hẹn nhiều cho.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "pot-",
        "meaning": "có thể, có sức (able, powerful)",
        "relatedWords": [
          {
            "word": "potent",
            "meaning": "mạnh, có hiệu lực"
          },
          {
            "word": "possible",
            "meaning": "có thể"
          }
        ]
      },
      "suffix": {
        "text": "-ial",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "official",
            "meaning": "chính thức"
          },
          {
            "word": "social",
            "meaning": "thuộc xã hội"
          }
        ]
      }
    }
  },
  {
    "id": "v654",
    "word": "STRATEGY",
    "ipa": "ˈstrætədʒi",
    "elo": 870,
    "level": "beginner",
    "scenario": "STRATEGY làm bài đọc của Mai là đọc câu hỏi trước rồi mới lướt tìm từ khoá trong bài.",
    "translationHint": "Chiến lược",
    "collocations": [
      "effective strategy",
      "long-term strategy"
    ],
    "upgradeModule": {
      "simpleSentence": "The city needs a plan to deal with waste.",
      "targetSlot": "a plan",
      "academicOptions": [
        {
          "text": "a strategy",
          "nuance": "Một chiến lược.",
          "formalityScore": 8
        },
        {
          "text": "a comprehensive plan",
          "nuance": "Một kế hoạch toàn diện.",
          "formalityScore": 8
        },
        {
          "text": "a coherent policy",
          "nuance": "Một chính sách nhất quán.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "strat-",
        "meaning": "quân đội (army)",
        "relatedWords": [
          {
            "word": "strategic",
            "meaning": "chiến lược"
          },
          {
            "word": "stratagem",
            "meaning": "mưu kế"
          }
        ]
      },
      "suffix": {
        "text": "-egy/-agy",
        "meaning": "dẫn dắt (agein)",
        "relatedWords": [
          {
            "word": "pedagogy",
            "meaning": "giáo dục học"
          }
        ]
      }
    }
  },
  {
    "id": "v655",
    "word": "AVOID",
    "ipa": "əˈvɔɪd",
    "elo": 830,
    "level": "beginner",
    "scenario": "Để AVOID kẹt xe buổi sáng, chị Thư đi làm sớm hơn mười lăm phút và ăn sáng ở công ty.",
    "translationHint": "Tránh",
    "collocations": [
      "avoid doing",
      "avoid mistakes"
    ],
    "upgradeModule": {
      "simpleSentence": "People should stay away from junk food.",
      "targetSlot": "stay away from",
      "academicOptions": [
        {
          "text": "avoid",
          "nuance": "Tránh.",
          "formalityScore": 7
        },
        {
          "text": "refrain from eating",
          "nuance": "Kiềm chế không ăn.",
          "formalityScore": 9
        },
        {
          "text": "steer clear of",
          "nuance": "Tránh xa.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "a-/ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "void",
        "meaning": "trống rỗng (empty)",
        "relatedWords": [
          {
            "word": "void",
            "meaning": "khoảng trống"
          },
          {
            "word": "devoid",
            "meaning": "hoàn toàn không có"
          }
        ]
      }
    }
  },
  {
    "id": "v656",
    "word": "OPTION",
    "ipa": "ˈɒpʃn",
    "elo": 850,
    "level": "beginner",
    "scenario": "Nếu hết vé tàu, OPTION còn lại là đi xe khách đêm, hơi mệt nhưng rẻ hơn máy bay.",
    "translationHint": "Lựa chọn",
    "collocations": [
      "the best option",
      "have no option"
    ],
    "upgradeModule": {
      "simpleSentence": "People in the countryside do not have many choices for jobs.",
      "targetSlot": "many choices for jobs",
      "academicOptions": [
        {
          "text": "many employment options",
          "nuance": "Nhiều lựa chọn việc làm.",
          "formalityScore": 8
        },
        {
          "text": "a wide range of career options",
          "nuance": "Nhiều lựa chọn nghề nghiệp.",
          "formalityScore": 8
        },
        {
          "text": "diverse job opportunities",
          "nuance": "Cơ hội việc làm đa dạng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "opt-",
        "meaning": "chọn (to choose)",
        "relatedWords": [
          {
            "word": "opt",
            "meaning": "chọn"
          },
          {
            "word": "adopt",
            "meaning": "nhận nuôi, áp dụng"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "decision",
            "meaning": "quyết định"
          },
          {
            "word": "action",
            "meaning": "hành động"
          }
        ]
      }
    }
  },
  {
    "id": "v657",
    "word": "THEORY",
    "ipa": "ˈθɪəri",
    "elo": 870,
    "level": "beginner",
    "scenario": "Học THEORY lái xe thì dễ, nhưng ra đường thật mới thấy khó nhất là canh khoảng cách.",
    "translationHint": "Lý thuyết, học thuyết",
    "collocations": [
      "in theory",
      "theory of"
    ],
    "upgradeModule": {
      "simpleSentence": "In ideas, the plan sounds good, but it is hard to do.",
      "targetSlot": "In ideas",
      "academicOptions": [
        {
          "text": "In theory",
          "nuance": "Về lý thuyết.",
          "formalityScore": 8
        },
        {
          "text": "On paper",
          "nuance": "Trên giấy tờ.",
          "formalityScore": 7
        },
        {
          "text": "In principle",
          "nuance": "Về nguyên tắc.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "theor-",
        "meaning": "nhìn ngắm, xem xét (to look at)",
        "relatedWords": [
          {
            "word": "theatre",
            "meaning": "nhà hát"
          },
          {
            "word": "theorem",
            "meaning": "định lý"
          }
        ]
      }
    }
  },
  {
    "id": "v658",
    "word": "PROPOSE",
    "ipa": "prəˈpəʊz",
    "elo": 880,
    "level": "beginner",
    "scenario": "Trong buổi họp lớp, Duy PROPOSE tổ chức đi Vũng Tàu thay vì ăn lẩu như mọi năm.",
    "translationHint": "Đề xuất; cầu hôn",
    "collocations": [
      "propose a plan",
      "propose that"
    ],
    "upgradeModule": {
      "simpleSentence": "I want to suggest a new way to reduce waste.",
      "targetSlot": "suggest",
      "academicOptions": [
        {
          "text": "propose",
          "nuance": "Đề xuất.",
          "formalityScore": 8
        },
        {
          "text": "put forward",
          "nuance": "Đưa ra (ý kiến).",
          "formalityScore": 8
        },
        {
          "text": "advocate",
          "nuance": "Ủng hộ mạnh mẽ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "về phía trước",
        "relatedWords": [
          {
            "word": "promote",
            "meaning": "thúc đẩy"
          },
          {
            "word": "progress",
            "meaning": "tiến bộ"
          }
        ]
      },
      "root": {
        "text": "pos-",
        "meaning": "đặt (to put)",
        "relatedWords": [
          {
            "word": "position",
            "meaning": "vị trí"
          },
          {
            "word": "compose",
            "meaning": "soạn"
          },
          {
            "word": "expose",
            "meaning": "phơi bày"
          }
        ]
      }
    }
  },
  {
    "id": "v659",
    "word": "PATTERN",
    "ipa": "ˈpætn",
    "elo": 870,
    "level": "beginner",
    "scenario": "Nhìn PATTERN chi tiêu ba tháng qua, Lâm thấy tiền cà phê còn nhiều hơn tiền ăn trưa.",
    "translationHint": "Mẫu, khuôn mẫu, xu hướng lặp lại",
    "collocations": [
      "sleep pattern",
      "pattern of"
    ],
    "upgradeModule": {
      "simpleSentence": "The way people shop has changed.",
      "targetSlot": "The way people shop",
      "academicOptions": [
        {
          "text": "Shopping patterns",
          "nuance": "Thói quen mua sắm.",
          "formalityScore": 8
        },
        {
          "text": "Consumer behaviour",
          "nuance": "Hành vi tiêu dùng.",
          "formalityScore": 9
        },
        {
          "text": "Purchasing habits",
          "nuance": "Thói quen mua hàng.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "patr-",
        "meaning": "cha, khuôn mẫu (father, model)",
        "relatedWords": [
          {
            "word": "patron",
            "meaning": "người bảo trợ"
          },
          {
            "word": "paternal",
            "meaning": "thuộc về cha"
          }
        ]
      }
    }
  },
  {
    "id": "v660",
    "word": "CAREER",
    "ipa": "kəˈrɪə",
    "elo": 850,
    "level": "beginner",
    "scenario": "Sau mười năm làm ngân hàng, chị Yến đổi CAREER sang dạy yoga và thấy vui hơn hẳn.",
    "translationHint": "Sự nghiệp, nghề nghiệp",
    "collocations": [
      "career path",
      "change career"
    ],
    "upgradeModule": {
      "simpleSentence": "A good job is very important to young people.",
      "targetSlot": "A good job",
      "academicOptions": [
        {
          "text": "A successful career",
          "nuance": "Sự nghiệp thành công.",
          "formalityScore": 8
        },
        {
          "text": "Professional success",
          "nuance": "Thành công nghề nghiệp.",
          "formalityScore": 9
        },
        {
          "text": "Career advancement",
          "nuance": "Thăng tiến sự nghiệp.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "car-",
        "meaning": "xe, đường chạy (road for vehicles)",
        "relatedWords": [
          {
            "word": "car",
            "meaning": "xe hơi"
          },
          {
            "word": "carriage",
            "meaning": "cỗ xe"
          }
        ]
      }
    }
  },
  {
    "id": "v661",
    "word": "FUND",
    "ipa": "fʌnd",
    "elo": 870,
    "level": "beginner",
    "scenario": "Cả lớp góp tiền lập một FUND nhỏ để mua quà sinh nhật cho các bạn trong năm.",
    "translationHint": "Quỹ; cấp vốn",
    "collocations": [
      "raise funds",
      "fund a project"
    ],
    "upgradeModule": {
      "simpleSentence": "The government pays for free school meals.",
      "targetSlot": "pays for",
      "academicOptions": [
        {
          "text": "funds",
          "nuance": "Cấp kinh phí cho.",
          "formalityScore": 8
        },
        {
          "text": "finances",
          "nuance": "Tài trợ tài chính.",
          "formalityScore": 9
        },
        {
          "text": "subsidises",
          "nuance": "Trợ cấp, bù giá.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "fund-",
        "meaning": "đáy, nền móng (bottom, base)",
        "relatedWords": [
          {
            "word": "fundamental",
            "meaning": "cơ bản"
          },
          {
            "word": "foundation",
            "meaning": "nền tảng"
          },
          {
            "word": "profound",
            "meaning": "sâu sắc"
          }
        ]
      }
    }
  },
  {
    "id": "v662",
    "word": "EDUCATION",
    "ipa": "ˌedʒʊˈkeɪʃən",
    "elo": 840,
    "level": "beginner",
    "scenario": "Bố mẹ Tâm bán cả mảnh vườn để lo EDUCATION cho ba anh em học hết đại học.",
    "translationHint": "Giáo dục, việc học hành",
    "collocations": [
      "higher education",
      "access to education"
    ],
    "upgradeModule": {
      "simpleSentence": "Going to school is the best way out of poverty.",
      "targetSlot": "Going to school",
      "academicOptions": [
        {
          "text": "Education",
          "nuance": "Giáo dục.",
          "formalityScore": 7
        },
        {
          "text": "Access to quality education",
          "nuance": "Tiếp cận giáo dục chất lượng.",
          "formalityScore": 9
        },
        {
          "text": "Formal schooling",
          "nuance": "Việc học chính quy.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "e-/ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "emerge",
            "meaning": "nổi lên"
          },
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "duc-",
        "meaning": "dẫn dắt (to lead)",
        "relatedWords": [
          {
            "word": "produce",
            "meaning": "sản xuất"
          },
          {
            "word": "introduce",
            "meaning": "giới thiệu"
          },
          {
            "word": "conduct",
            "meaning": "tiến hành"
          }
        ]
      },
      "suffix": {
        "text": "-ation",
        "meaning": "quá trình, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "information",
            "meaning": "thông tin"
          },
          {
            "word": "population",
            "meaning": "dân số"
          }
        ]
      }
    }
  },
  {
    "id": "v663",
    "word": "SKILL",
    "ipa": "skɪl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Làm thêm ở quán cà phê giúp Nhi học được SKILL nói chuyện với người lạ mà không ngại.",
    "translationHint": "Kỹ năng",
    "collocations": [
      "soft skills",
      "develop skills"
    ],
    "upgradeModule": {
      "simpleSentence": "Young people need to be good at many things to get a job.",
      "targetSlot": "be good at many things",
      "academicOptions": [
        {
          "text": "have a wide range of skills",
          "nuance": "Có nhiều kỹ năng.",
          "formalityScore": 8
        },
        {
          "text": "possess diverse skill sets",
          "nuance": "Sở hữu nhiều bộ kỹ năng.",
          "formalityScore": 9
        },
        {
          "text": "be highly skilled",
          "nuance": "Có tay nghề cao.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "skill",
        "meaning": "sự phân biệt, hiểu biết (tiếng Bắc Âu cổ skil)",
        "relatedWords": [
          {
            "word": "skilful",
            "meaning": "khéo léo"
          },
          {
            "word": "skilled",
            "meaning": "lành nghề"
          }
        ]
      }
    }
  },
  {
    "id": "v664",
    "word": "NATURE",
    "ipa": "ˈneɪtʃə",
    "elo": 840,
    "level": "beginner",
    "scenario": "Cuối tuần, cả nhà Phúc lên Ba Vì cắm trại để bọn trẻ được gần gũi NATURE hơn.",
    "translationHint": "Thiên nhiên; bản chất",
    "collocations": [
      "in nature",
      "human nature"
    ],
    "upgradeModule": {
      "simpleSentence": "Children in cities spend little time outside with trees and animals.",
      "targetSlot": "outside with trees and animals",
      "academicOptions": [
        {
          "text": "in nature",
          "nuance": "Ở giữa thiên nhiên.",
          "formalityScore": 7
        },
        {
          "text": "in the natural world",
          "nuance": "Trong thế giới tự nhiên.",
          "formalityScore": 8
        },
        {
          "text": "in green spaces",
          "nuance": "Ở không gian xanh.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "nat-",
        "meaning": "sinh ra (to be born)",
        "relatedWords": [
          {
            "word": "native",
            "meaning": "bản xứ"
          },
          {
            "word": "nation",
            "meaning": "quốc gia"
          },
          {
            "word": "innate",
            "meaning": "bẩm sinh"
          }
        ]
      },
      "suffix": {
        "text": "-ure",
        "meaning": "kết quả, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "culture",
            "meaning": "văn hoá"
          },
          {
            "word": "pressure",
            "meaning": "áp lực"
          }
        ]
      }
    }
  },
  {
    "id": "v665",
    "word": "CONTACT",
    "ipa": "ˈkɒntækt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Nếu xe có vấn đề, bạn cứ CONTACT số tổng đài in trên giấy bảo hành, họ trực cả ngày.",
    "translationHint": "Liên lạc; sự tiếp xúc",
    "collocations": [
      "keep in contact",
      "contact details"
    ],
    "upgradeModule": {
      "simpleSentence": "Old people living alone rarely see other people.",
      "targetSlot": "rarely see other people",
      "academicOptions": [
        {
          "text": "have little social contact",
          "nuance": "Ít tiếp xúc xã hội.",
          "formalityScore": 8
        },
        {
          "text": "are socially isolated",
          "nuance": "Bị cô lập xã hội.",
          "formalityScore": 9
        },
        {
          "text": "lack regular human interaction",
          "nuance": "Thiếu giao tiếp thường xuyên.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "combine",
            "meaning": "kết hợp"
          }
        ]
      },
      "root": {
        "text": "tact-/tang-",
        "meaning": "chạm (to touch)",
        "relatedWords": [
          {
            "word": "tactile",
            "meaning": "thuộc xúc giác"
          },
          {
            "word": "tangible",
            "meaning": "hữu hình"
          },
          {
            "word": "intact",
            "meaning": "nguyên vẹn"
          }
        ]
      }
    }
  },
  {
    "id": "v666",
    "word": "IMAGE",
    "ipa": "ˈɪmɪdʒ",
    "elo": 860,
    "level": "beginner",
    "scenario": "Sau vụ đồ ăn bẩn, IMAGE của chuỗi nhà hàng bị ảnh hưởng nặng, khách giảm hẳn một nửa.",
    "translationHint": "Hình ảnh; hình tượng",
    "collocations": [
      "public image",
      "body image"
    ],
    "upgradeModule": {
      "simpleSentence": "Social media makes young girls unhappy with how they look.",
      "targetSlot": "unhappy with how they look",
      "academicOptions": [
        {
          "text": "have a negative body image",
          "nuance": "Có cái nhìn tiêu cực về cơ thể.",
          "formalityScore": 9
        },
        {
          "text": "dissatisfied with their appearance",
          "nuance": "Không hài lòng với ngoại hình.",
          "formalityScore": 8
        },
        {
          "text": "self-conscious about their looks",
          "nuance": "Tự ti về vẻ ngoài.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "imag-",
        "meaning": "hình, bản sao (copy, likeness)",
        "relatedWords": [
          {
            "word": "imagine",
            "meaning": "tưởng tượng"
          },
          {
            "word": "imagination",
            "meaning": "trí tưởng tượng"
          },
          {
            "word": "imitate",
            "meaning": "bắt chước"
          }
        ]
      }
    }
  },
  {
    "id": "v667",
    "word": "DIRECT",
    "ipa": "daɪˈrekt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Từ Hà Nội có chuyến bay DIRECT đến Tokyo, không phải đổi máy bay ở đâu cả.",
    "translationHint": "Trực tiếp, thẳng",
    "collocations": [
      "direct flight",
      "direct effect"
    ],
    "upgradeModule": {
      "simpleSentence": "Pollution has a clear effect on people's health.",
      "targetSlot": "a clear effect",
      "academicOptions": [
        {
          "text": "a direct impact",
          "nuance": "Tác động trực tiếp.",
          "formalityScore": 8
        },
        {
          "text": "an immediate effect",
          "nuance": "Tác động tức thì.",
          "formalityScore": 8
        },
        {
          "text": "a measurable impact",
          "nuance": "Tác động đo được.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "di-/dis-",
        "meaning": "tách ra, khắp phía",
        "relatedWords": [
          {
            "word": "divide",
            "meaning": "chia ra"
          },
          {
            "word": "distribute",
            "meaning": "phân phát"
          }
        ]
      },
      "root": {
        "text": "rect-/reg-",
        "meaning": "thẳng, dẫn dắt (straight, to rule)",
        "relatedWords": [
          {
            "word": "correct",
            "meaning": "đúng"
          },
          {
            "word": "erect",
            "meaning": "dựng thẳng"
          },
          {
            "word": "rectangle",
            "meaning": "hình chữ nhật"
          }
        ]
      }
    }
  },
  {
    "id": "v668",
    "word": "CAPITAL",
    "ipa": "ˈkæpɪtl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Để mở tiệm bánh, chị Thoa cần CAPITAL khoảng hai trăm triệu, nên đang vay thêm ngân hàng.",
    "translationHint": "Vốn; thủ đô; chữ in hoa",
    "collocations": [
      "start-up capital",
      "capital city"
    ],
    "upgradeModule": {
      "simpleSentence": "Small businesses often lack money to grow.",
      "targetSlot": "money to grow",
      "academicOptions": [
        {
          "text": "capital to expand",
          "nuance": "Vốn để mở rộng.",
          "formalityScore": 8
        },
        {
          "text": "the funds needed for expansion",
          "nuance": "Khoản vốn cần để mở rộng.",
          "formalityScore": 9
        },
        {
          "text": "access to investment capital",
          "nuance": "Khả năng tiếp cận vốn đầu tư.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "capit-",
        "meaning": "cái đầu (head)",
        "relatedWords": [
          {
            "word": "captain",
            "meaning": "thuyền trưởng"
          },
          {
            "word": "chapter",
            "meaning": "chương sách"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ, danh từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "personal",
            "meaning": "cá nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v669",
    "word": "MOVEMENT",
    "ipa": "ˈmuːvmənt",
    "elo": 870,
    "level": "beginner",
    "scenario": "MOVEMENT nói không với túi nylon lan nhanh, nhiều chợ ở Đà Nẵng giờ gói rau bằng lá chuối.",
    "translationHint": "Phong trào; sự chuyển động",
    "collocations": [
      "social movement",
      "freedom of movement"
    ],
    "upgradeModule": {
      "simpleSentence": "More and more people are joining the effort to protect animals.",
      "targetSlot": "the effort",
      "academicOptions": [
        {
          "text": "the movement",
          "nuance": "Phong trào.",
          "formalityScore": 8
        },
        {
          "text": "the campaign",
          "nuance": "Chiến dịch.",
          "formalityScore": 8
        },
        {
          "text": "the cause",
          "nuance": "Lý tưởng, mục tiêu chung.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "mov-/mot-",
        "meaning": "di chuyển (to move)",
        "relatedWords": [
          {
            "word": "motion",
            "meaning": "chuyển động"
          },
          {
            "word": "motive",
            "meaning": "động cơ"
          },
          {
            "word": "remove",
            "meaning": "gỡ bỏ"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "development",
            "meaning": "sự phát triển"
          },
          {
            "word": "payment",
            "meaning": "thanh toán"
          }
        ]
      }
    }
  },
  {
    "id": "v670",
    "word": "TREAT",
    "ipa": "triːt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Ông bà luôn TREAT các cháu như nhau, không bao giờ thiên vị đứa nào.",
    "translationHint": "Đối xử; điều trị; chiêu đãi",
    "collocations": [
      "treat fairly",
      "treat a disease"
    ],
    "upgradeModule": {
      "simpleSentence": "Doctors can now cure this disease easily.",
      "targetSlot": "cure",
      "academicOptions": [
        {
          "text": "treat",
          "nuance": "Điều trị.",
          "formalityScore": 8
        },
        {
          "text": "manage",
          "nuance": "Kiểm soát (bệnh).",
          "formalityScore": 8
        },
        {
          "text": "effectively combat",
          "nuance": "Chống lại hiệu quả.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "treat-/tract-",
        "meaning": "kéo, xử lý (to handle)",
        "relatedWords": [
          {
            "word": "treatment",
            "meaning": "điều trị"
          },
          {
            "word": "treaty",
            "meaning": "hiệp ước"
          },
          {
            "word": "retreat",
            "meaning": "rút lui"
          }
        ]
      }
    }
  },
  {
    "id": "v671",
    "word": "LOSS",
    "ipa": "lɒs",
    "elo": 850,
    "level": "beginner",
    "scenario": "Mất việc giữa năm là LOSS lớn với anh Toàn, vì cả nhà đang trông vào lương của anh.",
    "translationHint": "Sự mất mát; thua lỗ",
    "collocations": [
      "job loss",
      "weight loss"
    ],
    "upgradeModule": {
      "simpleSentence": "Many animals are dying because their forests are being cut down.",
      "targetSlot": "their forests are being cut down",
      "academicOptions": [
        {
          "text": "of habitat loss",
          "nuance": "Do mất môi trường sống.",
          "formalityScore": 9
        },
        {
          "text": "of deforestation",
          "nuance": "Do nạn phá rừng.",
          "formalityScore": 9
        },
        {
          "text": "their habitats are disappearing",
          "nuance": "Nơi sống của chúng đang biến mất.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "los-",
        "meaning": "mất, rời ra (tiếng Anh cổ los)",
        "relatedWords": [
          {
            "word": "lose",
            "meaning": "mất"
          },
          {
            "word": "lost",
            "meaning": "bị lạc, đã mất"
          },
          {
            "word": "loose",
            "meaning": "lỏng"
          }
        ]
      }
    }
  },
  {
    "id": "v672",
    "word": "NATURAL",
    "ipa": "ˈnætʃrəl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Dầu gội này làm từ nguyên liệu NATURAL như bồ kết và vỏ bưởi, nên mùi rất dễ chịu.",
    "translationHint": "Tự nhiên",
    "collocations": [
      "natural resources",
      "natural disaster"
    ],
    "upgradeModule": {
      "simpleSentence": "Floods and storms are getting worse.",
      "targetSlot": "Floods and storms",
      "academicOptions": [
        {
          "text": "Natural disasters",
          "nuance": "Thiên tai.",
          "formalityScore": 8
        },
        {
          "text": "Extreme weather events",
          "nuance": "Hiện tượng thời tiết cực đoan.",
          "formalityScore": 9
        },
        {
          "text": "Natural hazards",
          "nuance": "Hiểm hoạ tự nhiên.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "nat-",
        "meaning": "sinh ra (to be born)",
        "relatedWords": [
          {
            "word": "nature",
            "meaning": "thiên nhiên"
          },
          {
            "word": "native",
            "meaning": "bản xứ"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "cultural",
            "meaning": "thuộc văn hoá"
          },
          {
            "word": "personal",
            "meaning": "cá nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v673",
    "word": "ORGANIZE",
    "ipa": "ˈɔːɡənaɪz",
    "elo": 840,
    "level": "beginner",
    "scenario": "Năm nào Hiếu cũng ORGANIZE buổi họp lớp cấp ba, từ đặt nhà hàng đến gọi điện từng người.",
    "translationHint": "Tổ chức; sắp xếp",
    "collocations": [
      "organize an event",
      "well organized"
    ],
    "upgradeModule": {
      "simpleSentence": "The school set up a trip to the museum.",
      "targetSlot": "set up",
      "academicOptions": [
        {
          "text": "organised",
          "nuance": "Tổ chức.",
          "formalityScore": 7
        },
        {
          "text": "arranged",
          "nuance": "Sắp xếp.",
          "formalityScore": 8
        },
        {
          "text": "coordinated",
          "nuance": "Điều phối.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "organ-",
        "meaning": "công cụ, bộ phận (tool)",
        "relatedWords": [
          {
            "word": "organ",
            "meaning": "cơ quan, đàn ống"
          },
          {
            "word": "organism",
            "meaning": "sinh vật"
          }
        ]
      },
      "suffix": {
        "text": "-ize",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "modernize",
            "meaning": "hiện đại hoá"
          },
          {
            "word": "realize",
            "meaning": "nhận ra"
          }
        ]
      }
    }
  },
  {
    "id": "v674",
    "word": "ENERGY",
    "ipa": "ˈenədʒi",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nhà Hà lắp pin mặt trời trên mái, giờ ENERGY dùng cho cả nhà gần như không tốn tiền điện.",
    "translationHint": "Năng lượng; sức lực",
    "collocations": [
      "renewable energy",
      "save energy"
    ],
    "upgradeModule": {
      "simpleSentence": "We should use power from the sun and wind.",
      "targetSlot": "power from the sun and wind",
      "academicOptions": [
        {
          "text": "renewable energy",
          "nuance": "Năng lượng tái tạo.",
          "formalityScore": 8
        },
        {
          "text": "solar and wind energy",
          "nuance": "Điện mặt trời và điện gió.",
          "formalityScore": 8
        },
        {
          "text": "clean energy sources",
          "nuance": "Nguồn năng lượng sạch.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "en-",
        "meaning": "trong",
        "relatedWords": [
          {
            "word": "enclose",
            "meaning": "bao quanh"
          },
          {
            "word": "enrich",
            "meaning": "làm giàu"
          }
        ]
      },
      "root": {
        "text": "erg-",
        "meaning": "công việc (work)",
        "relatedWords": [
          {
            "word": "ergonomic",
            "meaning": "tiện dụng cho người dùng"
          },
          {
            "word": "allergy",
            "meaning": "dị ứng"
          }
        ]
      }
    }
  },
  {
    "id": "v675",
    "word": "GOAL",
    "ipa": "ɡəʊl",
    "elo": 830,
    "level": "beginner",
    "scenario": "GOAL năm nay của bố là bỏ thuốc lá hoàn toàn, đến giờ đã được ba tháng rồi.",
    "translationHint": "Mục tiêu; bàn thắng",
    "collocations": [
      "achieve a goal",
      "long-term goal"
    ],
    "upgradeModule": {
      "simpleSentence": "The main thing the project wants is to help poor children.",
      "targetSlot": "The main thing the project wants",
      "academicOptions": [
        {
          "text": "The main goal of the project",
          "nuance": "Mục tiêu chính của dự án.",
          "formalityScore": 8
        },
        {
          "text": "The primary objective of the project",
          "nuance": "Mục tiêu hàng đầu của dự án.",
          "formalityScore": 9
        },
        {
          "text": "The overarching aim of the project",
          "nuance": "Mục đích bao trùm của dự án.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "goal",
        "meaning": "ranh giới, đích (tiếng Anh trung đại gol)",
        "relatedWords": [
          {
            "word": "goalkeeper",
            "meaning": "thủ môn"
          }
        ]
      }
    }
  },
  {
    "id": "v676",
    "word": "ASSOCIATE",
    "ipa": "əˈsəʊʃieɪt",
    "elo": 890,
    "level": "beginner",
    "scenario": "Nhiều người vẫn ASSOCIATE nghề đầu bếp với đàn ông, dù bếp trưởng giỏi nhất khách sạn là phụ nữ.",
    "translationHint": "Liên tưởng, gắn với",
    "collocations": [
      "associate with",
      "closely associated"
    ],
    "upgradeModule": {
      "simpleSentence": "Eating too much sugar is linked with heart disease.",
      "targetSlot": "is linked with",
      "academicOptions": [
        {
          "text": "is associated with",
          "nuance": "Có liên quan với.",
          "formalityScore": 9
        },
        {
          "text": "is correlated with",
          "nuance": "Có tương quan với.",
          "formalityScore": 9
        },
        {
          "text": "has been connected to",
          "nuance": "Được cho là có liên hệ với.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "as-/ad-",
        "meaning": "tới, với",
        "relatedWords": [
          {
            "word": "assist",
            "meaning": "giúp đỡ"
          },
          {
            "word": "assign",
            "meaning": "giao việc"
          }
        ]
      },
      "root": {
        "text": "soci-",
        "meaning": "bạn đồng hành (companion)",
        "relatedWords": [
          {
            "word": "social",
            "meaning": "thuộc xã hội"
          },
          {
            "word": "society",
            "meaning": "xã hội"
          }
        ]
      },
      "suffix": {
        "text": "-ate",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "create",
            "meaning": "tạo ra"
          },
          {
            "word": "activate",
            "meaning": "kích hoạt"
          }
        ]
      }
    }
  },
  {
    "id": "v677",
    "word": "POSITIVE",
    "ipa": "ˈpɒzətɪv",
    "elo": 840,
    "level": "beginner",
    "scenario": "Dù trượt phỏng vấn, Lan vẫn POSITIVE và coi đó là một lần tập dượt cho lần sau.",
    "translationHint": "Tích cực; khả quan",
    "collocations": [
      "positive attitude",
      "positive effect"
    ],
    "upgradeModule": {
      "simpleSentence": "Volunteering has good effects on young people.",
      "targetSlot": "good effects",
      "academicOptions": [
        {
          "text": "positive effects",
          "nuance": "Tác động tích cực.",
          "formalityScore": 7
        },
        {
          "text": "beneficial effects",
          "nuance": "Tác động có lợi.",
          "formalityScore": 8
        },
        {
          "text": "a favourable influence",
          "nuance": "Ảnh hưởng thuận lợi.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "pos-",
        "meaning": "đặt (to put, to place)",
        "relatedWords": [
          {
            "word": "position",
            "meaning": "vị trí"
          },
          {
            "word": "posture",
            "meaning": "tư thế"
          }
        ]
      },
      "suffix": {
        "text": "-ive",
        "meaning": "có tính chất (tính từ)",
        "relatedWords": [
          {
            "word": "active",
            "meaning": "năng động"
          },
          {
            "word": "creative",
            "meaning": "sáng tạo"
          }
        ]
      }
    }
  },
  {
    "id": "v678",
    "word": "SEPARATE",
    "ipa": "ˈsepərət",
    "elo": 850,
    "level": "beginner",
    "scenario": "Ở chung cư mới, mỗi tầng có thùng rác SEPARATE cho nhựa, giấy và rác hữu cơ.",
    "translationHint": "Riêng biệt; tách ra",
    "collocations": [
      "separate from",
      "keep separate"
    ],
    "upgradeModule": {
      "simpleSentence": "Boys and girls should study in different classes.",
      "targetSlot": "different",
      "academicOptions": [
        {
          "text": "separate",
          "nuance": "Riêng biệt.",
          "formalityScore": 7
        },
        {
          "text": "single-sex",
          "nuance": "Chỉ một giới.",
          "formalityScore": 9
        },
        {
          "text": "segregated",
          "nuance": "Bị tách riêng (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "se-",
        "meaning": "tách ra (apart)",
        "relatedWords": [
          {
            "word": "select",
            "meaning": "chọn"
          },
          {
            "word": "secure",
            "meaning": "an toàn"
          }
        ]
      },
      "root": {
        "text": "par-",
        "meaning": "sắp xếp, chuẩn bị (to arrange)",
        "relatedWords": [
          {
            "word": "prepare",
            "meaning": "chuẩn bị"
          },
          {
            "word": "repair",
            "meaning": "sửa chữa"
          }
        ]
      }
    }
  },
  {
    "id": "v679",
    "word": "PROFIT",
    "ipa": "ˈprɒfɪt",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bán hàng online ba tháng, Quang mới có PROFIT đầu tiên, chỉ đủ mua một bữa lẩu.",
    "translationHint": "Lợi nhuận",
    "collocations": [
      "make a profit",
      "profit margin"
    ],
    "upgradeModule": {
      "simpleSentence": "Big companies only care about making money.",
      "targetSlot": "making money",
      "academicOptions": [
        {
          "text": "maximising profits",
          "nuance": "Tối đa hoá lợi nhuận.",
          "formalityScore": 9
        },
        {
          "text": "the bottom line",
          "nuance": "Lợi nhuận cuối cùng.",
          "formalityScore": 8
        },
        {
          "text": "financial gain",
          "nuance": "Lợi ích tài chính.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "về phía trước",
        "relatedWords": [
          {
            "word": "progress",
            "meaning": "tiến bộ"
          },
          {
            "word": "promote",
            "meaning": "thúc đẩy"
          }
        ]
      },
      "root": {
        "text": "fic-/fac-",
        "meaning": "làm (to do, to make)",
        "relatedWords": [
          {
            "word": "efficient",
            "meaning": "hiệu quả"
          },
          {
            "word": "factory",
            "meaning": "nhà máy"
          }
        ]
      }
    }
  },
  {
    "id": "v680",
    "word": "PROTECT",
    "ipa": "prəˈtekt",
    "elo": 830,
    "level": "beginner",
    "scenario": "Nhớ bôi kem chống nắng trước khi ra biển để PROTECT da khỏi bị cháy nắng.",
    "translationHint": "Bảo vệ",
    "collocations": [
      "protect from",
      "protect the environment"
    ],
    "upgradeModule": {
      "simpleSentence": "We must keep wild animals safe from hunters.",
      "targetSlot": "keep wild animals safe",
      "academicOptions": [
        {
          "text": "protect wildlife",
          "nuance": "Bảo vệ động vật hoang dã.",
          "formalityScore": 8
        },
        {
          "text": "safeguard endangered species",
          "nuance": "Bảo vệ loài nguy cấp.",
          "formalityScore": 9
        },
        {
          "text": "preserve wildlife",
          "nuance": "Bảo tồn động vật hoang dã.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "phía trước",
        "relatedWords": [
          {
            "word": "provide",
            "meaning": "cung cấp"
          },
          {
            "word": "progress",
            "meaning": "tiến bộ"
          }
        ]
      },
      "root": {
        "text": "tect-/teg-",
        "meaning": "che phủ (to cover)",
        "relatedWords": [
          {
            "word": "detect",
            "meaning": "phát hiện"
          },
          {
            "word": "detective",
            "meaning": "thám tử"
          }
        ]
      }
    }
  },
  {
    "id": "v681",
    "word": "BALANCE",
    "ipa": "ˈbæləns",
    "elo": 850,
    "level": "beginner",
    "scenario": "Từ khi làm việc ở nhà, Uyên thấy khó giữ BALANCE giữa công việc và việc nhà hơn trước.",
    "translationHint": "Sự cân bằng; số dư",
    "collocations": [
      "work-life balance",
      "strike a balance"
    ],
    "upgradeModule": {
      "simpleSentence": "People need to find a middle way between work and rest.",
      "targetSlot": "find a middle way",
      "academicOptions": [
        {
          "text": "strike a balance",
          "nuance": "Tìm sự cân bằng.",
          "formalityScore": 8
        },
        {
          "text": "achieve equilibrium",
          "nuance": "Đạt trạng thái cân bằng.",
          "formalityScore": 10
        },
        {
          "text": "maintain a healthy balance",
          "nuance": "Duy trì cân bằng lành mạnh.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "bi-/ba-",
        "meaning": "hai (two)",
        "relatedWords": [
          {
            "word": "bicycle",
            "meaning": "xe đạp"
          },
          {
            "word": "bilingual",
            "meaning": "song ngữ"
          }
        ]
      },
      "root": {
        "text": "lanc-",
        "meaning": "đĩa cân (Latin lanx)",
        "relatedWords": [
          {
            "word": "balanced",
            "meaning": "cân bằng"
          }
        ]
      }
    }
  },
  {
    "id": "v682",
    "word": "DAMAGE",
    "ipa": "ˈdæmɪdʒ",
    "elo": 840,
    "level": "beginner",
    "scenario": "Cơn bão tối qua gây DAMAGE nặng cho mái nhà, cả xóm phải đi mượn bạt để che tạm.",
    "translationHint": "Sự thiệt hại; làm hư hại",
    "collocations": [
      "cause damage",
      "serious damage"
    ],
    "upgradeModule": {
      "simpleSentence": "Too much screen time can hurt children's eyes.",
      "targetSlot": "hurt",
      "academicOptions": [
        {
          "text": "damage",
          "nuance": "Làm hại.",
          "formalityScore": 7
        },
        {
          "text": "impair",
          "nuance": "Làm suy giảm.",
          "formalityScore": 9
        },
        {
          "text": "be detrimental to",
          "nuance": "Gây hại cho (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "dam-",
        "meaning": "tổn hại, mất mát (loss)",
        "relatedWords": [
          {
            "word": "condemn",
            "meaning": "lên án"
          },
          {
            "word": "indemnity",
            "meaning": "tiền bồi thường"
          }
        ]
      },
      "suffix": {
        "text": "-age",
        "meaning": "kết quả, tình trạng (danh từ)",
        "relatedWords": [
          {
            "word": "shortage",
            "meaning": "sự thiếu hụt"
          },
          {
            "word": "marriage",
            "meaning": "hôn nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v683",
    "word": "BASIS",
    "ipa": "ˈbeɪsɪs",
    "elo": 880,
    "level": "beginner",
    "scenario": "Công ty trả thưởng trên BASIS doanh số mỗi quý, ai bán nhiều thì nhận nhiều.",
    "translationHint": "Nền tảng, cơ sở",
    "collocations": [
      "on a daily basis",
      "basis for"
    ],
    "upgradeModule": {
      "simpleSentence": "This idea is the start of all his later work.",
      "targetSlot": "the start of",
      "academicOptions": [
        {
          "text": "the basis of",
          "nuance": "Nền tảng của.",
          "formalityScore": 8
        },
        {
          "text": "the foundation of",
          "nuance": "Cơ sở của.",
          "formalityScore": 8
        },
        {
          "text": "the cornerstone of",
          "nuance": "Viên đá tảng của.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "bas-",
        "meaning": "bước, nền (step, base)",
        "relatedWords": [
          {
            "word": "base",
            "meaning": "nền"
          },
          {
            "word": "basic",
            "meaning": "cơ bản"
          }
        ]
      }
    }
  },
  {
    "id": "v684",
    "word": "REFLECT",
    "ipa": "rɪˈflekt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Cách bạn ăn mặc khi đi phỏng vấn REFLECT thái độ của bạn với công việc đó.",
    "translationHint": "Phản ánh; suy ngẫm",
    "collocations": [
      "reflect on",
      "reflect the fact"
    ],
    "upgradeModule": {
      "simpleSentence": "The results show how hard the students worked.",
      "targetSlot": "show",
      "academicOptions": [
        {
          "text": "reflect",
          "nuance": "Phản ánh.",
          "formalityScore": 8
        },
        {
          "text": "are a testament to",
          "nuance": "Là minh chứng cho.",
          "formalityScore": 10
        },
        {
          "text": "mirror",
          "nuance": "Phản chiếu đúng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, ngược lại",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "trở lại"
          },
          {
            "word": "react",
            "meaning": "phản ứng"
          }
        ]
      },
      "root": {
        "text": "flect-/flex-",
        "meaning": "uốn cong (to bend)",
        "relatedWords": [
          {
            "word": "flexible",
            "meaning": "linh hoạt"
          },
          {
            "word": "deflect",
            "meaning": "làm chệch hướng"
          }
        ]
      }
    }
  },
  {
    "id": "v685",
    "word": "PREVIOUS",
    "ipa": "ˈpriːviəs",
    "elo": 870,
    "level": "beginner",
    "scenario": "So với PREVIOUS công việc, chỗ làm mới xa nhà hơn nhưng lương cao gần gấp đôi.",
    "translationHint": "Trước, trước đó",
    "collocations": [
      "previous year",
      "previous experience"
    ],
    "upgradeModule": {
      "simpleSentence": "Prices are higher than last year.",
      "targetSlot": "last year",
      "academicOptions": [
        {
          "text": "the previous year",
          "nuance": "Năm trước đó.",
          "formalityScore": 8
        },
        {
          "text": "the preceding year",
          "nuance": "Năm liền trước.",
          "formalityScore": 9
        },
        {
          "text": "in prior years",
          "nuance": "Những năm trước.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pre-",
        "meaning": "trước",
        "relatedWords": [
          {
            "word": "predict",
            "meaning": "dự đoán"
          },
          {
            "word": "prevent",
            "meaning": "ngăn chặn"
          }
        ]
      },
      "root": {
        "text": "vi-/via",
        "meaning": "con đường (way)",
        "relatedWords": [
          {
            "word": "via",
            "meaning": "qua, thông qua"
          },
          {
            "word": "obvious",
            "meaning": "hiển nhiên"
          },
          {
            "word": "trivial",
            "meaning": "tầm thường"
          }
        ]
      }
    }
  },
  {
    "id": "v686",
    "word": "EARN",
    "ipa": "ɜːn",
    "elo": 840,
    "level": "beginner",
    "scenario": "Mùa hè này Khánh EARN được gần năm triệu nhờ dạy kèm tiếng Anh cho hai em lớp sáu.",
    "translationHint": "Kiếm được (tiền); xứng đáng nhận",
    "collocations": [
      "earn money",
      "earn a living"
    ],
    "upgradeModule": {
      "simpleSentence": "Nurses get very little money for their work.",
      "targetSlot": "get very little money",
      "academicOptions": [
        {
          "text": "earn low wages",
          "nuance": "Nhận lương thấp.",
          "formalityScore": 8
        },
        {
          "text": "are poorly paid",
          "nuance": "Được trả lương kém.",
          "formalityScore": 8
        },
        {
          "text": "receive inadequate pay",
          "nuance": "Nhận mức lương không xứng đáng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "earn",
        "meaning": "thu hoạch, công lao (tiếng Anh cổ earnian)",
        "relatedWords": [
          {
            "word": "earnings",
            "meaning": "thu nhập"
          }
        ]
      }
    }
  },
  {
    "id": "v687",
    "word": "PROFESSIONAL",
    "ipa": "prəˈfeʃənl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Đám cưới chị Hai thuê thợ chụp ảnh PROFESSIONAL, ảnh đẹp như trong tạp chí.",
    "translationHint": "Chuyên nghiệp; người làm chuyên môn",
    "collocations": [
      "professional advice",
      "health professionals"
    ],
    "upgradeModule": {
      "simpleSentence": "If you have money problems, talk to an expert.",
      "targetSlot": "talk to an expert",
      "academicOptions": [
        {
          "text": "seek professional advice",
          "nuance": "Tìm lời khuyên chuyên môn.",
          "formalityScore": 8
        },
        {
          "text": "consult a professional",
          "nuance": "Hỏi ý kiến chuyên gia.",
          "formalityScore": 9
        },
        {
          "text": "consult a financial adviser",
          "nuance": "Hỏi ý kiến cố vấn tài chính.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "trước, công khai",
        "relatedWords": [
          {
            "word": "proclaim",
            "meaning": "tuyên bố"
          },
          {
            "word": "progress",
            "meaning": "tiến bộ"
          }
        ]
      },
      "root": {
        "text": "fess-",
        "meaning": "nói, thú nhận (to declare)",
        "relatedWords": [
          {
            "word": "confess",
            "meaning": "thú nhận"
          },
          {
            "word": "profess",
            "meaning": "tuyên bố"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "personal",
            "meaning": "cá nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v688",
    "word": "DEFINE",
    "ipa": "dɪˈfaɪn",
    "elo": 880,
    "level": "beginner",
    "scenario": "Mỗi người DEFINE thành công một kiểu, với Hưng đó là có thời gian ăn tối cùng gia đình.",
    "translationHint": "Định nghĩa, xác định",
    "collocations": [
      "define the term",
      "clearly defined"
    ],
    "upgradeModule": {
      "simpleSentence": "It is hard to say exactly what happiness is.",
      "targetSlot": "say exactly what happiness is",
      "academicOptions": [
        {
          "text": "define happiness",
          "nuance": "Định nghĩa hạnh phúc.",
          "formalityScore": 8
        },
        {
          "text": "pin down what happiness means",
          "nuance": "Xác định rõ hạnh phúc là gì.",
          "formalityScore": 8
        },
        {
          "text": "articulate the nature of happiness",
          "nuance": "Diễn đạt bản chất hạnh phúc.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "hoàn toàn",
        "relatedWords": [
          {
            "word": "declare",
            "meaning": "tuyên bố"
          },
          {
            "word": "describe",
            "meaning": "mô tả"
          }
        ]
      },
      "root": {
        "text": "fin-",
        "meaning": "giới hạn, kết thúc (end, limit)",
        "relatedWords": [
          {
            "word": "final",
            "meaning": "cuối cùng"
          },
          {
            "word": "finish",
            "meaning": "hoàn thành"
          },
          {
            "word": "infinite",
            "meaning": "vô tận"
          }
        ]
      }
    }
  },
  {
    "id": "v689",
    "word": "CONCLUSION",
    "ipa": "kənˈkluːʒn",
    "elo": 870,
    "level": "beginner",
    "scenario": "Đọc hết các đánh giá, Thảo đi tới CONCLUSION là nên mua máy cũ đời cao thay vì máy mới đời thấp.",
    "translationHint": "Kết luận",
    "collocations": [
      "in conclusion",
      "reach a conclusion"
    ],
    "upgradeModule": {
      "simpleSentence": "So, I think both sides have good points.",
      "targetSlot": "So,",
      "academicOptions": [
        {
          "text": "In conclusion,",
          "nuance": "Tóm lại.",
          "formalityScore": 8
        },
        {
          "text": "To sum up,",
          "nuance": "Tóm lại.",
          "formalityScore": 7
        },
        {
          "text": "All things considered,",
          "nuance": "Xét mọi mặt.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "hoàn toàn",
        "relatedWords": [
          {
            "word": "complete",
            "meaning": "hoàn thành"
          },
          {
            "word": "confirm",
            "meaning": "xác nhận"
          }
        ]
      },
      "root": {
        "text": "clus-/clud-",
        "meaning": "đóng lại (to shut)",
        "relatedWords": [
          {
            "word": "include",
            "meaning": "bao gồm"
          },
          {
            "word": "exclude",
            "meaning": "loại trừ"
          },
          {
            "word": "closet",
            "meaning": "tủ quần áo"
          }
        ]
      },
      "suffix": {
        "text": "-ion",
        "meaning": "hành động, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "decision",
            "meaning": "quyết định"
          },
          {
            "word": "action",
            "meaning": "hành động"
          }
        ]
      }
    }
  },
  {
    "id": "v690",
    "word": "DEBATE",
    "ipa": "dɪˈbeɪt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Chuyện có nên cấm điện thoại trong trường đang là DEBATE nóng trên các nhóm phụ huynh.",
    "translationHint": "Cuộc tranh luận; tranh luận",
    "collocations": [
      "heated debate",
      "debate about"
    ],
    "upgradeModule": {
      "simpleSentence": "People do not agree about whether zoos should exist.",
      "targetSlot": "People do not agree about",
      "academicOptions": [
        {
          "text": "There is much debate over",
          "nuance": "Có nhiều tranh luận về.",
          "formalityScore": 8
        },
        {
          "text": "Opinions are divided on",
          "nuance": "Ý kiến còn chia rẽ về.",
          "formalityScore": 9
        },
        {
          "text": "It remains a contentious issue",
          "nuance": "Vẫn là vấn đề gây tranh cãi.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "xuống, hoàn toàn",
        "relatedWords": [
          {
            "word": "decline",
            "meaning": "suy giảm"
          },
          {
            "word": "destroy",
            "meaning": "phá huỷ"
          }
        ]
      },
      "root": {
        "text": "bat-",
        "meaning": "đánh (to beat)",
        "relatedWords": [
          {
            "word": "battle",
            "meaning": "trận đánh"
          },
          {
            "word": "combat",
            "meaning": "chiến đấu"
          }
        ]
      }
    }
  },
  {
    "id": "v691",
    "word": "MEMORY",
    "ipa": "ˈmeməri",
    "elo": 840,
    "level": "beginner",
    "scenario": "Món canh chua của bà là MEMORY đẹp nhất về tuổi thơ của Hải, giờ đi đâu cũng nhớ.",
    "translationHint": "Ký ức; trí nhớ",
    "collocations": [
      "childhood memories",
      "short-term memory"
    ],
    "upgradeModule": {
      "simpleSentence": "Sleep helps you remember things better.",
      "targetSlot": "remember things better",
      "academicOptions": [
        {
          "text": "improves memory",
          "nuance": "Cải thiện trí nhớ.",
          "formalityScore": 8
        },
        {
          "text": "enhances memory retention",
          "nuance": "Tăng khả năng ghi nhớ.",
          "formalityScore": 9
        },
        {
          "text": "consolidates memories",
          "nuance": "Củng cố ký ức.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "mem-",
        "meaning": "nhớ (mindful)",
        "relatedWords": [
          {
            "word": "remember",
            "meaning": "nhớ"
          },
          {
            "word": "memorial",
            "meaning": "đài tưởng niệm"
          },
          {
            "word": "memorize",
            "meaning": "học thuộc"
          }
        ]
      }
    }
  },
  {
    "id": "v692",
    "word": "EXTEND",
    "ipa": "ɪkˈstend",
    "elo": 870,
    "level": "beginner",
    "scenario": "Thư viện trường EXTEND giờ mở cửa đến mười giờ tối trong mùa thi.",
    "translationHint": "Kéo dài, mở rộng",
    "collocations": [
      "extend a deadline",
      "extend the time"
    ],
    "upgradeModule": {
      "simpleSentence": "The company made the contract longer by two years.",
      "targetSlot": "made the contract longer",
      "academicOptions": [
        {
          "text": "extended the contract",
          "nuance": "Gia hạn hợp đồng.",
          "formalityScore": 8
        },
        {
          "text": "renewed the contract",
          "nuance": "Gia hạn lại hợp đồng.",
          "formalityScore": 8
        },
        {
          "text": "prolonged the agreement",
          "nuance": "Kéo dài thoả thuận.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "expand",
            "meaning": "mở rộng"
          },
          {
            "word": "export",
            "meaning": "xuất khẩu"
          }
        ]
      },
      "root": {
        "text": "tend-",
        "meaning": "vươn, căng ra (to stretch)",
        "relatedWords": [
          {
            "word": "attend",
            "meaning": "tham dự"
          },
          {
            "word": "intend",
            "meaning": "dự định"
          },
          {
            "word": "tension",
            "meaning": "căng thẳng"
          }
        ]
      }
    }
  },
  {
    "id": "v693",
    "word": "POSSIBILITY",
    "ipa": "ˌpɒsəˈbɪləti",
    "elo": 860,
    "level": "beginner",
    "scenario": "Dự báo nói có POSSIBILITY bão đổ bộ cuối tuần, nên chuyến đi biển tạm hoãn.",
    "translationHint": "Khả năng (có thể xảy ra)",
    "collocations": [
      "real possibility",
      "rule out the possibility"
    ],
    "upgradeModule": {
      "simpleSentence": "Maybe robots will replace teachers one day.",
      "targetSlot": "Maybe robots will",
      "academicOptions": [
        {
          "text": "It is possible that robots will",
          "nuance": "Có khả năng robot sẽ.",
          "formalityScore": 8
        },
        {
          "text": "There is a possibility that robots will",
          "nuance": "Có khả năng là robot sẽ.",
          "formalityScore": 8
        },
        {
          "text": "Robots may conceivably",
          "nuance": "Robot có thể hình dung là sẽ.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "poss-/pot-",
        "meaning": "có thể (to be able)",
        "relatedWords": [
          {
            "word": "possible",
            "meaning": "có thể"
          },
          {
            "word": "potent",
            "meaning": "mạnh"
          },
          {
            "word": "potential",
            "meaning": "tiềm năng"
          }
        ]
      },
      "suffix": {
        "text": "-ility",
        "meaning": "tính chất (danh từ)",
        "relatedWords": [
          {
            "word": "ability",
            "meaning": "khả năng"
          },
          {
            "word": "stability",
            "meaning": "sự ổn định"
          }
        ]
      }
    }
  },
  {
    "id": "v694",
    "word": "FACILITY",
    "ipa": "fəˈsɪləti",
    "elo": 880,
    "level": "beginner",
    "scenario": "Ký túc xá mới có đủ FACILITY: phòng gym, phòng giặt chung và cả một góc tự học.",
    "translationHint": "Cơ sở vật chất, tiện nghi",
    "collocations": [
      "sports facilities",
      "modern facilities"
    ],
    "upgradeModule": {
      "simpleSentence": "Small towns do not have good hospitals and schools.",
      "targetSlot": "good hospitals and schools",
      "academicOptions": [
        {
          "text": "adequate public facilities",
          "nuance": "Cơ sở công cộng đầy đủ.",
          "formalityScore": 9
        },
        {
          "text": "basic amenities",
          "nuance": "Tiện nghi cơ bản.",
          "formalityScore": 9
        },
        {
          "text": "essential services",
          "nuance": "Dịch vụ thiết yếu.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "facil-/fac-",
        "meaning": "dễ làm (easy to do)",
        "relatedWords": [
          {
            "word": "facilitate",
            "meaning": "tạo điều kiện"
          },
          {
            "word": "facile",
            "meaning": "dễ dãi"
          }
        ]
      },
      "suffix": {
        "text": "-ity",
        "meaning": "tính chất (danh từ)",
        "relatedWords": [
          {
            "word": "ability",
            "meaning": "khả năng"
          },
          {
            "word": "security",
            "meaning": "an ninh"
          }
        ]
      }
    }
  },
  {
    "id": "v695",
    "word": "VARIETY",
    "ipa": "vəˈraɪəti",
    "elo": 850,
    "level": "beginner",
    "scenario": "Chợ đêm Đà Lạt có VARIETY món ăn vặt nhiều đến mức đi ba tối vẫn chưa thử hết.",
    "translationHint": "Sự đa dạng; nhiều loại",
    "collocations": [
      "a variety of",
      "wide variety"
    ],
    "upgradeModule": {
      "simpleSentence": "The city offers many different jobs.",
      "targetSlot": "many different jobs",
      "academicOptions": [
        {
          "text": "a variety of jobs",
          "nuance": "Nhiều loại việc làm.",
          "formalityScore": 7
        },
        {
          "text": "a diverse range of employment",
          "nuance": "Nhiều loại việc làm đa dạng.",
          "formalityScore": 9
        },
        {
          "text": "a wealth of job opportunities",
          "nuance": "Vô số cơ hội việc làm.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "vari-",
        "meaning": "thay đổi, khác (to change)",
        "relatedWords": [
          {
            "word": "vary",
            "meaning": "thay đổi"
          },
          {
            "word": "various",
            "meaning": "khác nhau"
          },
          {
            "word": "variable",
            "meaning": "biến số"
          }
        ]
      },
      "suffix": {
        "text": "-ety",
        "meaning": "tính chất (danh từ)",
        "relatedWords": [
          {
            "word": "society",
            "meaning": "xã hội"
          },
          {
            "word": "anxiety",
            "meaning": "lo âu"
          }
        ]
      }
    }
  },
  {
    "id": "v696",
    "word": "RESPONSIBILITY",
    "ipa": "rɪˌspɒnsəˈbɪləti",
    "elo": 870,
    "level": "beginner",
    "scenario": "Làm lớp trưởng nghĩa là có RESPONSIBILITY nhắc cả lớp nộp bài đúng hạn.",
    "translationHint": "Trách nhiệm",
    "collocations": [
      "take responsibility",
      "sense of responsibility"
    ],
    "upgradeModule": {
      "simpleSentence": "Parents should teach children to look after their pets.",
      "targetSlot": "to look after their pets",
      "academicOptions": [
        {
          "text": "responsibility for their pets",
          "nuance": "Trách nhiệm với thú cưng.",
          "formalityScore": 8
        },
        {
          "text": "to be accountable for their pets",
          "nuance": "Chịu trách nhiệm với thú cưng.",
          "formalityScore": 9
        },
        {
          "text": "a sense of duty towards their pets",
          "nuance": "Ý thức bổn phận với thú cưng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, đáp lại",
        "relatedWords": [
          {
            "word": "reply",
            "meaning": "trả lời"
          },
          {
            "word": "react",
            "meaning": "phản ứng"
          }
        ]
      },
      "root": {
        "text": "spons-",
        "meaning": "hứa, cam kết (to promise)",
        "relatedWords": [
          {
            "word": "sponsor",
            "meaning": "nhà tài trợ"
          },
          {
            "word": "response",
            "meaning": "phản hồi"
          }
        ]
      },
      "suffix": {
        "text": "-ibility",
        "meaning": "khả năng, tính chất (danh từ)",
        "relatedWords": [
          {
            "word": "possibility",
            "meaning": "khả năng"
          },
          {
            "word": "flexibility",
            "meaning": "sự linh hoạt"
          }
        ]
      }
    }
  },
  {
    "id": "v697",
    "word": "ORIGINAL",
    "ipa": "əˈrɪdʒənl",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bức tranh trong phòng khách chỉ là bản sao, bản ORIGINAL đang ở bảo tàng Mỹ thuật.",
    "translationHint": "Gốc, nguyên bản; độc đáo",
    "collocations": [
      "original idea",
      "original version"
    ],
    "upgradeModule": {
      "simpleSentence": "The film is not as good as the first book.",
      "targetSlot": "the first book",
      "academicOptions": [
        {
          "text": "the original novel",
          "nuance": "Tiểu thuyết gốc.",
          "formalityScore": 8
        },
        {
          "text": "the source material",
          "nuance": "Tác phẩm gốc.",
          "formalityScore": 9
        },
        {
          "text": "the book it was adapted from",
          "nuance": "Cuốn sách được chuyển thể.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "orig-/ori-",
        "meaning": "mọc lên, bắt đầu (to rise)",
        "relatedWords": [
          {
            "word": "origin",
            "meaning": "nguồn gốc"
          },
          {
            "word": "orient",
            "meaning": "phương Đông, định hướng"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "cultural",
            "meaning": "văn hoá"
          }
        ]
      }
    }
  },
  {
    "id": "v698",
    "word": "COMMUNICATION",
    "ipa": "kəˌmjuːnɪˈkeɪʃn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Vợ chồng chị Ngân cãi nhau hoài chỉ vì thiếu COMMUNICATION, chuyện gì cũng giữ trong lòng.",
    "translationHint": "Sự giao tiếp, truyền đạt",
    "collocations": [
      "communication skills",
      "means of communication"
    ],
    "upgradeModule": {
      "simpleSentence": "Phones have changed the way people talk to each other.",
      "targetSlot": "the way people talk to each other",
      "academicOptions": [
        {
          "text": "the way people communicate",
          "nuance": "Cách mọi người giao tiếp.",
          "formalityScore": 7
        },
        {
          "text": "interpersonal communication",
          "nuance": "Giao tiếp giữa người với người.",
          "formalityScore": 9
        },
        {
          "text": "patterns of social interaction",
          "nuance": "Kiểu tương tác xã hội.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "compare",
            "meaning": "so sánh"
          }
        ]
      },
      "root": {
        "text": "mun-",
        "meaning": "chung, chia sẻ (common, shared)",
        "relatedWords": [
          {
            "word": "community",
            "meaning": "cộng đồng"
          },
          {
            "word": "common",
            "meaning": "chung"
          }
        ]
      },
      "suffix": {
        "text": "-ication",
        "meaning": "quá trình (danh từ)",
        "relatedWords": [
          {
            "word": "application",
            "meaning": "đơn xin, ứng dụng"
          },
          {
            "word": "publication",
            "meaning": "ấn phẩm"
          }
        ]
      }
    }
  },
  {
    "id": "v699",
    "word": "TRADITIONAL",
    "ipa": "trəˈdɪʃənl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Tết năm nay cả nhà mặc áo dài TRADITIONAL đi chúc Tết họ hàng, ông bà vui lắm.",
    "translationHint": "Truyền thống",
    "collocations": [
      "traditional food",
      "traditional values"
    ],
    "upgradeModule": {
      "simpleSentence": "Old ways of life are disappearing in villages.",
      "targetSlot": "Old ways of life",
      "academicOptions": [
        {
          "text": "Traditional lifestyles",
          "nuance": "Lối sống truyền thống.",
          "formalityScore": 8
        },
        {
          "text": "Age-old customs",
          "nuance": "Phong tục lâu đời.",
          "formalityScore": 9
        },
        {
          "text": "Long-standing traditions",
          "nuance": "Truyền thống lâu năm.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "tra-/trans-",
        "meaning": "qua, sang",
        "relatedWords": [
          {
            "word": "transfer",
            "meaning": "chuyển"
          },
          {
            "word": "translate",
            "meaning": "dịch"
          }
        ]
      },
      "root": {
        "text": "dit-/dat-",
        "meaning": "trao, cho (to give)",
        "relatedWords": [
          {
            "word": "edition",
            "meaning": "ấn bản"
          },
          {
            "word": "data",
            "meaning": "dữ liệu"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "personal",
            "meaning": "cá nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v700",
    "word": "REPLACE",
    "ipa": "rɪˈpleɪs",
    "elo": 850,
    "level": "beginner",
    "scenario": "Cửa hàng đồng ý REPLACE chiếc tai nghe bị lỗi bằng một chiếc mới, không mất thêm tiền.",
    "translationHint": "Thay thế",
    "collocations": [
      "replace with",
      "be replaced by"
    ],
    "upgradeModule": {
      "simpleSentence": "Machines may take the place of many workers.",
      "targetSlot": "take the place of",
      "academicOptions": [
        {
          "text": "replace",
          "nuance": "Thay thế.",
          "formalityScore": 7
        },
        {
          "text": "supplant",
          "nuance": "Chiếm chỗ, thay thế (trang trọng).",
          "formalityScore": 10
        },
        {
          "text": "render obsolete",
          "nuance": "Khiến trở nên lỗi thời.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "trở lại"
          },
          {
            "word": "repeat",
            "meaning": "lặp lại"
          }
        ]
      },
      "root": {
        "text": "plac-",
        "meaning": "chỗ, nơi (place)",
        "relatedWords": [
          {
            "word": "place",
            "meaning": "nơi chốn"
          },
          {
            "word": "displace",
            "meaning": "làm di dời"
          }
        ]
      }
    }
  },
  {
    "id": "v701",
    "word": "GENERATION",
    "ipa": "ˌdʒenəˈreɪʃn",
    "elo": 860,
    "level": "beginner",
    "scenario": "GENERATION của ông bà mình lớn lên không có điện thoại, mà vẫn liên lạc với nhau rất đều.",
    "translationHint": "Thế hệ; sự tạo ra",
    "collocations": [
      "younger generation",
      "future generations"
    ],
    "upgradeModule": {
      "simpleSentence": "We should protect the earth for our children and grandchildren.",
      "targetSlot": "our children and grandchildren",
      "academicOptions": [
        {
          "text": "future generations",
          "nuance": "Các thế hệ tương lai.",
          "formalityScore": 8
        },
        {
          "text": "generations to come",
          "nuance": "Những thế hệ sau.",
          "formalityScore": 8
        },
        {
          "text": "our descendants",
          "nuance": "Con cháu chúng ta.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "gen-",
        "meaning": "sinh ra, giống loài (birth, kind)",
        "relatedWords": [
          {
            "word": "gene",
            "meaning": "gen"
          },
          {
            "word": "generate",
            "meaning": "tạo ra"
          },
          {
            "word": "genius",
            "meaning": "thiên tài"
          }
        ]
      },
      "suffix": {
        "text": "-ation",
        "meaning": "quá trình, kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "education",
            "meaning": "giáo dục"
          },
          {
            "word": "population",
            "meaning": "dân số"
          }
        ]
      }
    }
  },
  {
    "id": "v702",
    "word": "PURCHASE",
    "ipa": "ˈpɜːtʃəs",
    "elo": 880,
    "level": "beginner",
    "scenario": "Hoá đơn ghi rõ ngày PURCHASE, nên bạn giữ lại để còn đổi hàng trong vòng bảy ngày.",
    "translationHint": "Việc mua; mua",
    "collocations": [
      "make a purchase",
      "online purchase"
    ],
    "upgradeModule": {
      "simpleSentence": "More people now buy things on the internet.",
      "targetSlot": "buy things",
      "academicOptions": [
        {
          "text": "purchase goods",
          "nuance": "Mua hàng hoá.",
          "formalityScore": 8
        },
        {
          "text": "make purchases",
          "nuance": "Thực hiện mua sắm.",
          "formalityScore": 9
        },
        {
          "text": "shop",
          "nuance": "Mua sắm.",
          "formalityScore": 6
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pur-/pro-",
        "meaning": "về phía trước",
        "relatedWords": [
          {
            "word": "pursue",
            "meaning": "theo đuổi"
          },
          {
            "word": "purpose",
            "meaning": "mục đích"
          }
        ]
      },
      "root": {
        "text": "chase",
        "meaning": "đuổi theo, săn bắt (to hunt)",
        "relatedWords": [
          {
            "word": "chase",
            "meaning": "đuổi theo"
          },
          {
            "word": "catch",
            "meaning": "bắt"
          }
        ]
      }
    }
  },
  {
    "id": "v703",
    "word": "SURVEY",
    "ipa": "ˈsɜːveɪ",
    "elo": 860,
    "level": "beginner",
    "scenario": "Theo SURVEY của trường, gần một nửa sinh viên đi làm thêm hơn hai mươi giờ mỗi tuần.",
    "translationHint": "Cuộc khảo sát",
    "collocations": [
      "conduct a survey",
      "survey shows"
    ],
    "upgradeModule": {
      "simpleSentence": "A study asked 500 people about their sleep.",
      "targetSlot": "A study asked",
      "academicOptions": [
        {
          "text": "A survey of",
          "nuance": "Một khảo sát với.",
          "formalityScore": 7
        },
        {
          "text": "A questionnaire was given to",
          "nuance": "Một bảng hỏi được phát cho.",
          "formalityScore": 9
        },
        {
          "text": "Researchers polled",
          "nuance": "Các nhà nghiên cứu thăm dò.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "sur-/super-",
        "meaning": "bên trên",
        "relatedWords": [
          {
            "word": "surface",
            "meaning": "bề mặt"
          },
          {
            "word": "surpass",
            "meaning": "vượt qua"
          }
        ]
      },
      "root": {
        "text": "vey-/vid-",
        "meaning": "nhìn (to see)",
        "relatedWords": [
          {
            "word": "view",
            "meaning": "quang cảnh"
          },
          {
            "word": "video",
            "meaning": "video"
          }
        ]
      }
    }
  },
  {
    "id": "v704",
    "word": "ELEMENT",
    "ipa": "ˈelɪmənt",
    "elo": 880,
    "level": "beginner",
    "scenario": "Sự bất ngờ là ELEMENT quan trọng nhất làm nên một bộ phim kinh dị hay.",
    "translationHint": "Yếu tố, thành phần",
    "collocations": [
      "key element",
      "an element of"
    ],
    "upgradeModule": {
      "simpleSentence": "Trust is an important part of any friendship.",
      "targetSlot": "an important part",
      "academicOptions": [
        {
          "text": "a key element",
          "nuance": "Một yếu tố then chốt.",
          "formalityScore": 8
        },
        {
          "text": "an essential component",
          "nuance": "Một thành phần thiết yếu.",
          "formalityScore": 9
        },
        {
          "text": "a cornerstone",
          "nuance": "Một nền tảng.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "element",
        "meaning": "chất cơ bản (Latin elementum)",
        "relatedWords": [
          {
            "word": "elementary",
            "meaning": "sơ cấp, cơ bản"
          }
        ]
      }
    }
  },
  {
    "id": "v705",
    "word": "HANDLE",
    "ipa": "ˈhændl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Chị quản lý HANDLE lời phàn nàn của khách rất khéo, cuối cùng khách còn để lại tiền tip.",
    "translationHint": "Xử lý, đối phó",
    "collocations": [
      "handle stress",
      "handle a situation"
    ],
    "upgradeModule": {
      "simpleSentence": "Young people need to learn how to deal with money.",
      "targetSlot": "deal with money",
      "academicOptions": [
        {
          "text": "handle money",
          "nuance": "Xử lý tiền bạc.",
          "formalityScore": 7
        },
        {
          "text": "manage their finances",
          "nuance": "Quản lý tài chính.",
          "formalityScore": 8
        },
        {
          "text": "budget responsibly",
          "nuance": "Chi tiêu có kế hoạch.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "hand",
        "meaning": "bàn tay",
        "relatedWords": [
          {
            "word": "handy",
            "meaning": "tiện tay"
          },
          {
            "word": "handful",
            "meaning": "một nắm"
          }
        ]
      },
      "suffix": {
        "text": "-le",
        "meaning": "lặp lại, làm nhỏ (động từ, danh từ)",
        "relatedWords": [
          {
            "word": "sparkle",
            "meaning": "lấp lánh"
          },
          {
            "word": "crumble",
            "meaning": "vỡ vụn"
          }
        ]
      }
    }
  },
  {
    "id": "v706",
    "word": "STRESS",
    "ipa": "stres",
    "elo": 830,
    "level": "beginner",
    "scenario": "Mùa chạy dự án, STRESS làm Hoàng mất ngủ, sáng nào cũng phải uống hai ly cà phê.",
    "translationHint": "Căng thẳng; nhấn mạnh",
    "collocations": [
      "under stress",
      "reduce stress"
    ],
    "upgradeModule": {
      "simpleSentence": "Students today feel very worried about exams.",
      "targetSlot": "feel very worried",
      "academicOptions": [
        {
          "text": "experience high levels of stress",
          "nuance": "Bị căng thẳng nhiều.",
          "formalityScore": 8
        },
        {
          "text": "suffer from exam anxiety",
          "nuance": "Mắc chứng lo âu thi cử.",
          "formalityScore": 9
        },
        {
          "text": "are under immense pressure",
          "nuance": "Chịu áp lực rất lớn.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "stress/strict-",
        "meaning": "siết chặt (to draw tight)",
        "relatedWords": [
          {
            "word": "strict",
            "meaning": "nghiêm khắc"
          },
          {
            "word": "distress",
            "meaning": "nỗi đau khổ"
          },
          {
            "word": "restrict",
            "meaning": "hạn chế"
          }
        ]
      }
    }
  },
  {
    "id": "v707",
    "word": "COMPLEX",
    "ipa": "ˈkɒmpleks",
    "elo": 870,
    "level": "beginner",
    "scenario": "Thủ tục xin visa du học khá COMPLEX, nên Quân nhờ một trung tâm tư vấn giúp.",
    "translationHint": "Phức tạp; khu phức hợp",
    "collocations": [
      "complex issue",
      "highly complex"
    ],
    "upgradeModule": {
      "simpleSentence": "Climate change is a hard problem with many parts.",
      "targetSlot": "a hard problem with many parts",
      "academicOptions": [
        {
          "text": "a complex issue",
          "nuance": "Một vấn đề phức tạp.",
          "formalityScore": 8
        },
        {
          "text": "a multifaceted problem",
          "nuance": "Vấn đề nhiều mặt.",
          "formalityScore": 10
        },
        {
          "text": "an intricate challenge",
          "nuance": "Thách thức rắc rối.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "compose",
            "meaning": "soạn"
          }
        ]
      },
      "root": {
        "text": "plex-/plic-",
        "meaning": "đan, gấp (to weave, to fold)",
        "relatedWords": [
          {
            "word": "perplex",
            "meaning": "làm bối rối"
          },
          {
            "word": "complicated",
            "meaning": "phức tạp"
          },
          {
            "word": "duplex",
            "meaning": "căn hộ hai tầng"
          }
        ]
      }
    }
  },
  {
    "id": "v708",
    "word": "CONTEXT",
    "ipa": "ˈkɒntekst",
    "elo": 890,
    "level": "beginner",
    "scenario": "Muốn hiểu câu đùa này, bạn phải biết CONTEXT là cả nhóm vừa đi ăn mà quên mang ví.",
    "translationHint": "Ngữ cảnh, bối cảnh",
    "collocations": [
      "in this context",
      "historical context"
    ],
    "upgradeModule": {
      "simpleSentence": "In this situation, the word means something else.",
      "targetSlot": "In this situation",
      "academicOptions": [
        {
          "text": "In this context",
          "nuance": "Trong ngữ cảnh này.",
          "formalityScore": 8
        },
        {
          "text": "Within this framework",
          "nuance": "Trong khuôn khổ này.",
          "formalityScore": 9
        },
        {
          "text": "In these circumstances",
          "nuance": "Trong hoàn cảnh này.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "contain",
            "meaning": "chứa"
          }
        ]
      },
      "root": {
        "text": "text-",
        "meaning": "dệt (to weave)",
        "relatedWords": [
          {
            "word": "textile",
            "meaning": "hàng dệt"
          },
          {
            "word": "texture",
            "meaning": "kết cấu"
          },
          {
            "word": "text",
            "meaning": "văn bản"
          }
        ]
      }
    }
  },
  {
    "id": "v709",
    "word": "REMOVE",
    "ipa": "rɪˈmuːv",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nhân viên cây xanh đến REMOVE cái cây đổ chắn ngang đường ngay sáng hôm sau cơn bão.",
    "translationHint": "Loại bỏ, dời đi",
    "collocations": [
      "remove from",
      "remove barriers"
    ],
    "upgradeModule": {
      "simpleSentence": "The school took away sugary drinks from the canteen.",
      "targetSlot": "took away",
      "academicOptions": [
        {
          "text": "removed",
          "nuance": "Loại bỏ.",
          "formalityScore": 7
        },
        {
          "text": "eliminated",
          "nuance": "Loại trừ hoàn toàn.",
          "formalityScore": 9
        },
        {
          "text": "phased out",
          "nuance": "Loại bỏ dần.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lùi lại, đi khỏi",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "trở lại"
          },
          {
            "word": "retreat",
            "meaning": "rút lui"
          }
        ]
      },
      "root": {
        "text": "mov-",
        "meaning": "di chuyển (to move)",
        "relatedWords": [
          {
            "word": "move",
            "meaning": "di chuyển"
          },
          {
            "word": "motion",
            "meaning": "chuyển động"
          }
        ]
      }
    }
  },
  {
    "id": "v710",
    "word": "CONDUCT",
    "ipa": "kənˈdʌkt",
    "elo": 900,
    "level": "beginner",
    "scenario": "Nhóm sinh viên CONDUCT một cuộc phỏng vấn với hai trăm người bán hàng rong ở phố cổ.",
    "translationHint": "Tiến hành; hạnh kiểm",
    "collocations": [
      "conduct research",
      "code of conduct"
    ],
    "upgradeModule": {
      "simpleSentence": "Scientists did many tests on the new drug.",
      "targetSlot": "did",
      "academicOptions": [
        {
          "text": "conducted",
          "nuance": "Tiến hành.",
          "formalityScore": 9
        },
        {
          "text": "carried out",
          "nuance": "Thực hiện.",
          "formalityScore": 7
        },
        {
          "text": "performed",
          "nuance": "Thực hiện (thí nghiệm).",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "combine",
            "meaning": "kết hợp"
          }
        ]
      },
      "root": {
        "text": "duct-",
        "meaning": "dẫn dắt (to lead)",
        "relatedWords": [
          {
            "word": "product",
            "meaning": "sản phẩm"
          },
          {
            "word": "educate",
            "meaning": "giáo dục"
          },
          {
            "word": "introduce",
            "meaning": "giới thiệu"
          }
        ]
      }
    }
  },
  {
    "id": "v711",
    "word": "AMOUNT",
    "ipa": "əˈmaʊnt",
    "elo": 840,
    "level": "beginner",
    "scenario": "Mỗi tháng Linh để dành một AMOUNT nhỏ từ lương để cuối năm đưa bố mẹ đi du lịch.",
    "translationHint": "Số lượng, khoản (tiền)",
    "collocations": [
      "a large amount of",
      "the amount of"
    ],
    "upgradeModule": {
      "simpleSentence": "People throw away a lot of food.",
      "targetSlot": "a lot of",
      "academicOptions": [
        {
          "text": "a large amount of",
          "nuance": "Một lượng lớn.",
          "formalityScore": 7
        },
        {
          "text": "vast quantities of",
          "nuance": "Số lượng khổng lồ.",
          "formalityScore": 9
        },
        {
          "text": "a considerable amount of",
          "nuance": "Một lượng đáng kể.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "a-/ad-",
        "meaning": "tới, lên",
        "relatedWords": [
          {
            "word": "arrive",
            "meaning": "đến nơi"
          },
          {
            "word": "ascend",
            "meaning": "đi lên"
          }
        ]
      },
      "root": {
        "text": "mount-",
        "meaning": "núi, leo lên (mountain)",
        "relatedWords": [
          {
            "word": "mount",
            "meaning": "leo lên"
          },
          {
            "word": "mountain",
            "meaning": "ngọn núi"
          },
          {
            "word": "paramount",
            "meaning": "tối quan trọng"
          }
        ]
      }
    }
  },
  {
    "id": "v712",
    "word": "ORGANIZATION",
    "ipa": "ˌɔːɡənaɪˈzeɪʃn",
    "elo": 850,
    "level": "beginner",
    "scenario": "Hà làm tình nguyện cho một ORGANIZATION chuyên dạy bơi miễn phí cho trẻ em vùng lũ.",
    "translationHint": "Tổ chức",
    "collocations": [
      "non-profit organization",
      "international organization"
    ],
    "upgradeModule": {
      "simpleSentence": "Groups that help animals need more money.",
      "targetSlot": "Groups that help animals",
      "academicOptions": [
        {
          "text": "Animal welfare organisations",
          "nuance": "Các tổ chức bảo vệ động vật.",
          "formalityScore": 9
        },
        {
          "text": "Animal charities",
          "nuance": "Các tổ chức từ thiện vì động vật.",
          "formalityScore": 8
        },
        {
          "text": "Non-profit groups for animals",
          "nuance": "Các nhóm phi lợi nhuận vì động vật.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "organ-",
        "meaning": "công cụ, bộ phận (tool)",
        "relatedWords": [
          {
            "word": "organ",
            "meaning": "cơ quan"
          },
          {
            "word": "organism",
            "meaning": "sinh vật"
          }
        ]
      },
      "suffix": {
        "text": "-ization",
        "meaning": "quá trình làm cho (danh từ)",
        "relatedWords": [
          {
            "word": "globalization",
            "meaning": "toàn cầu hoá"
          },
          {
            "word": "modernization",
            "meaning": "hiện đại hoá"
          }
        ]
      }
    }
  },
  {
    "id": "v713",
    "word": "PROJECT",
    "ipa": "ˈprɒdʒekt",
    "elo": 840,
    "level": "beginner",
    "scenario": "PROJECT cuối kỳ của nhóm Nam là làm một ứng dụng nhắc uống nước cho dân văn phòng.",
    "translationHint": "Dự án; đề án",
    "collocations": [
      "research project",
      "project manager"
    ],
    "upgradeModule": {
      "simpleSentence": "The city is building a new bridge, which will take five years.",
      "targetSlot": "a new bridge, which will take five years",
      "academicOptions": [
        {
          "text": "a five-year bridge project",
          "nuance": "Dự án cầu kéo dài năm năm.",
          "formalityScore": 8
        },
        {
          "text": "a large-scale infrastructure project",
          "nuance": "Dự án hạ tầng quy mô lớn.",
          "formalityScore": 9
        },
        {
          "text": "an ambitious construction scheme",
          "nuance": "Kế hoạch xây dựng đầy tham vọng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "ra phía trước",
        "relatedWords": [
          {
            "word": "progress",
            "meaning": "tiến bộ"
          },
          {
            "word": "promote",
            "meaning": "thúc đẩy"
          }
        ]
      },
      "root": {
        "text": "ject-",
        "meaning": "ném (to throw)",
        "relatedWords": [
          {
            "word": "reject",
            "meaning": "từ chối"
          },
          {
            "word": "inject",
            "meaning": "tiêm"
          },
          {
            "word": "object",
            "meaning": "đồ vật, phản đối"
          }
        ]
      }
    }
  },
  {
    "id": "v714",
    "word": "THEREFORE",
    "ipa": "ˈðeəfɔː",
    "elo": 880,
    "level": "beginner",
    "scenario": "Hôm nay trời mưa to và đường ngập, THEREFORE buổi học thể dục ngoài trời bị huỷ.",
    "translationHint": "Vì vậy, do đó",
    "collocations": [
      "and therefore",
      "therefore, it is"
    ],
    "upgradeModule": {
      "simpleSentence": "Cars cause pollution, so cities should ban them.",
      "targetSlot": "so",
      "academicOptions": [
        {
          "text": "therefore",
          "nuance": "Do đó.",
          "formalityScore": 8
        },
        {
          "text": "consequently",
          "nuance": "Hệ quả là.",
          "formalityScore": 9
        },
        {
          "text": "it follows that",
          "nuance": "Từ đó suy ra.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "there + fore",
        "meaning": "ở đó + vì (for that)",
        "relatedWords": [
          {
            "word": "before",
            "meaning": "trước"
          },
          {
            "word": "wherefore",
            "meaning": "vì sao (cổ)"
          }
        ]
      }
    }
  },
  {
    "id": "v715",
    "word": "SERVE",
    "ipa": "sɜːv",
    "elo": 840,
    "level": "beginner",
    "scenario": "Quán cơm này SERVE bữa trưa từ mười một giờ, đến mười hai giờ là gần hết món.",
    "translationHint": "Phục vụ; dọn (món ăn)",
    "collocations": [
      "serve customers",
      "serve a purpose"
    ],
    "upgradeModule": {
      "simpleSentence": "This road is used by thousands of people every day.",
      "targetSlot": "is used by",
      "academicOptions": [
        {
          "text": "serves",
          "nuance": "Phục vụ.",
          "formalityScore": 8
        },
        {
          "text": "caters for",
          "nuance": "Đáp ứng nhu cầu của.",
          "formalityScore": 9
        },
        {
          "text": "provides access for",
          "nuance": "Cung cấp lối đi cho.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "serv-",
        "meaning": "phục vụ, nô lệ (to serve, slave)",
        "relatedWords": [
          {
            "word": "servant",
            "meaning": "người hầu"
          },
          {
            "word": "service",
            "meaning": "dịch vụ"
          },
          {
            "word": "deserve",
            "meaning": "xứng đáng"
          }
        ]
      }
    }
  },
  {
    "id": "v716",
    "word": "CERTAINLY",
    "ipa": "ˈsɜːtnli",
    "elo": 840,
    "level": "beginner",
    "scenario": "Nếu bạn ôn đều mỗi ngày như thế, bạn CERTAINLY sẽ qua môn này mà không cần học dồn.",
    "translationHint": "Chắc chắn",
    "collocations": [
      "certainly not",
      "almost certainly"
    ],
    "upgradeModule": {
      "simpleSentence": "This is surely the best way to learn a language.",
      "targetSlot": "surely",
      "academicOptions": [
        {
          "text": "certainly",
          "nuance": "Chắc chắn.",
          "formalityScore": 7
        },
        {
          "text": "undoubtedly",
          "nuance": "Không nghi ngờ gì.",
          "formalityScore": 9
        },
        {
          "text": "unquestionably",
          "nuance": "Không thể bàn cãi.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "cert-",
        "meaning": "chắc chắn, đã quyết (sure, decided)",
        "relatedWords": [
          {
            "word": "certain",
            "meaning": "chắc chắn"
          },
          {
            "word": "certificate",
            "meaning": "chứng chỉ"
          },
          {
            "word": "ascertain",
            "meaning": "xác minh"
          }
        ]
      },
      "suffix": {
        "text": "-ly",
        "meaning": "một cách (trạng từ)",
        "relatedWords": [
          {
            "word": "clearly",
            "meaning": "rõ ràng"
          },
          {
            "word": "quickly",
            "meaning": "nhanh"
          }
        ]
      }
    }
  },
  {
    "id": "v717",
    "word": "NATIONAL",
    "ipa": "ˈnæʃnəl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Tối qua đội tuyển NATIONAL thắng trận, phố nào cũng đông nghẹt người cầm cờ đi cổ vũ.",
    "translationHint": "Thuộc quốc gia",
    "collocations": [
      "national park",
      "national identity"
    ],
    "upgradeModule": {
      "simpleSentence": "Football is the most loved sport in the country.",
      "targetSlot": "in the country",
      "academicOptions": [
        {
          "text": "nationwide",
          "nuance": "Trên toàn quốc.",
          "formalityScore": 8
        },
        {
          "text": "across the nation",
          "nuance": "Khắp cả nước.",
          "formalityScore": 8
        },
        {
          "text": "at the national level",
          "nuance": "Ở cấp quốc gia.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "nat-",
        "meaning": "sinh ra (to be born)",
        "relatedWords": [
          {
            "word": "nation",
            "meaning": "quốc gia"
          },
          {
            "word": "native",
            "meaning": "bản xứ"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "personal",
            "meaning": "cá nhân"
          }
        ]
      }
    }
  },
  {
    "id": "v718",
    "word": "DATA",
    "ipa": "ˈdeɪtə",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ứng dụng này thu thập DATA về giấc ngủ, nên sáng nào Hùng cũng xem mình ngủ sâu bao lâu.",
    "translationHint": "Dữ liệu",
    "collocations": [
      "collect data",
      "personal data"
    ],
    "upgradeModule": {
      "simpleSentence": "The numbers show that crime is falling.",
      "targetSlot": "The numbers",
      "academicOptions": [
        {
          "text": "The data",
          "nuance": "Dữ liệu.",
          "formalityScore": 8
        },
        {
          "text": "The statistics",
          "nuance": "Số liệu thống kê.",
          "formalityScore": 8
        },
        {
          "text": "The figures",
          "nuance": "Các con số.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "dat-",
        "meaning": "được trao, cho (given)",
        "relatedWords": [
          {
            "word": "date",
            "meaning": "ngày tháng"
          },
          {
            "word": "donate",
            "meaning": "quyên góp"
          }
        ]
      }
    }
  },
  {
    "id": "v719",
    "word": "ADDRESS",
    "ipa": "əˈdres",
    "elo": 880,
    "level": "beginner",
    "scenario": "Chính quyền hứa sẽ ADDRESS chuyện ngập nước ở khu này trước mùa mưa năm sau.",
    "translationHint": "Giải quyết; địa chỉ; phát biểu",
    "collocations": [
      "address the problem",
      "email address"
    ],
    "upgradeModule": {
      "simpleSentence": "The government must deal with housing problems.",
      "targetSlot": "deal with",
      "academicOptions": [
        {
          "text": "address",
          "nuance": "Giải quyết (vấn đề).",
          "formalityScore": 8
        },
        {
          "text": "tackle",
          "nuance": "Xử lý quyết liệt.",
          "formalityScore": 8
        },
        {
          "text": "confront",
          "nuance": "Đối mặt trực diện.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ad-",
        "meaning": "hướng tới",
        "relatedWords": [
          {
            "word": "admit",
            "meaning": "thừa nhận"
          },
          {
            "word": "adjust",
            "meaning": "điều chỉnh"
          }
        ]
      },
      "root": {
        "text": "dress-/direct-",
        "meaning": "làm thẳng, hướng dẫn (to straighten)",
        "relatedWords": [
          {
            "word": "direct",
            "meaning": "trực tiếp"
          },
          {
            "word": "dress",
            "meaning": "mặc, sửa soạn"
          }
        ]
      }
    }
  },
  {
    "id": "v720",
    "word": "COMMON",
    "ipa": "ˈkɒmən",
    "elo": 830,
    "level": "beginner",
    "scenario": "Đau lưng là bệnh rất COMMON ở dân văn phòng ngồi máy tính tám tiếng mỗi ngày.",
    "translationHint": "Phổ biến, thông thường; chung",
    "collocations": [
      "common problem",
      "in common"
    ],
    "upgradeModule": {
      "simpleSentence": "Obesity is seen a lot in rich countries.",
      "targetSlot": "is seen a lot",
      "academicOptions": [
        {
          "text": "is common",
          "nuance": "Phổ biến.",
          "formalityScore": 7
        },
        {
          "text": "is prevalent",
          "nuance": "Lan rộng, phổ biến (trang trọng).",
          "formalityScore": 9
        },
        {
          "text": "is widespread",
          "nuance": "Phổ biến rộng rãi.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "compare",
            "meaning": "so sánh"
          }
        ]
      },
      "root": {
        "text": "mun-",
        "meaning": "chia sẻ, bổn phận (shared)",
        "relatedWords": [
          {
            "word": "community",
            "meaning": "cộng đồng"
          },
          {
            "word": "communicate",
            "meaning": "giao tiếp"
          }
        ]
      }
    }
  },
  {
    "id": "v721",
    "word": "TOTAL",
    "ipa": "ˈtəʊtl",
    "elo": 840,
    "level": "beginner",
    "scenario": "TOTAL tiền ăn của cả nhóm hết một triệu hai, chia ra mỗi người hai trăm nghìn.",
    "translationHint": "Tổng cộng; hoàn toàn",
    "collocations": [
      "in total",
      "total cost"
    ],
    "upgradeModule": {
      "simpleSentence": "All together, 2 million people visited the city.",
      "targetSlot": "All together",
      "academicOptions": [
        {
          "text": "In total",
          "nuance": "Tổng cộng.",
          "formalityScore": 7
        },
        {
          "text": "Overall",
          "nuance": "Nhìn chung, tính tổng.",
          "formalityScore": 8
        },
        {
          "text": "Altogether",
          "nuance": "Tất cả gộp lại.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "tot-",
        "meaning": "tất cả, toàn bộ (all, whole)",
        "relatedWords": [
          {
            "word": "totally",
            "meaning": "hoàn toàn"
          },
          {
            "word": "totalitarian",
            "meaning": "toàn trị"
          }
        ]
      }
    }
  },
  {
    "id": "v722",
    "word": "COMPLETE",
    "ipa": "kəmˈpliːt",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bạn phải COMPLETE hết bài tập trên mạng trước thứ Sáu, quá hạn là hệ thống khoá.",
    "translationHint": "Hoàn thành; đầy đủ",
    "collocations": [
      "complete a task",
      "complete control"
    ],
    "upgradeModule": {
      "simpleSentence": "Most students finish the course in two years.",
      "targetSlot": "finish",
      "academicOptions": [
        {
          "text": "complete",
          "nuance": "Hoàn thành.",
          "formalityScore": 7
        },
        {
          "text": "successfully complete",
          "nuance": "Hoàn thành thành công.",
          "formalityScore": 8
        },
        {
          "text": "graduate from",
          "nuance": "Tốt nghiệp.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "hoàn toàn",
        "relatedWords": [
          {
            "word": "compose",
            "meaning": "soạn"
          },
          {
            "word": "compare",
            "meaning": "so sánh"
          }
        ]
      },
      "root": {
        "text": "ple-",
        "meaning": "làm đầy (to fill)",
        "relatedWords": [
          {
            "word": "plenty",
            "meaning": "nhiều"
          },
          {
            "word": "supply",
            "meaning": "cung cấp"
          },
          {
            "word": "deplete",
            "meaning": "làm cạn kiệt"
          }
        ]
      }
    }
  },
  {
    "id": "v723",
    "word": "PERSONAL",
    "ipa": "ˈpɜːsənl",
    "elo": 840,
    "level": "beginner",
    "scenario": "Đừng hỏi lương của đồng nghiệp, ở nhiều công ty đó là chuyện PERSONAL không ai muốn nói.",
    "translationHint": "Cá nhân, riêng tư",
    "collocations": [
      "personal information",
      "personal experience"
    ],
    "upgradeModule": {
      "simpleSentence": "From what I have seen myself, homework helps.",
      "targetSlot": "From what I have seen myself",
      "academicOptions": [
        {
          "text": "From my personal experience",
          "nuance": "Từ trải nghiệm cá nhân.",
          "formalityScore": 8
        },
        {
          "text": "In my own experience",
          "nuance": "Theo kinh nghiệm của tôi.",
          "formalityScore": 8
        },
        {
          "text": "Based on first-hand experience",
          "nuance": "Dựa trên trải nghiệm trực tiếp.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "person-",
        "meaning": "mặt nạ, vai diễn (mask)",
        "relatedWords": [
          {
            "word": "person",
            "meaning": "người"
          },
          {
            "word": "personality",
            "meaning": "tính cách"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "national",
            "meaning": "quốc gia"
          },
          {
            "word": "natural",
            "meaning": "tự nhiên"
          }
        ]
      }
    }
  },
  {
    "id": "v724",
    "word": "EMPLOYEE",
    "ipa": "ˌemplɔɪˈiː",
    "elo": 860,
    "level": "beginner",
    "scenario": "Công ty của Phong có hơn hai trăm EMPLOYEE nhưng chỉ có một chiếc thang máy nhỏ.",
    "translationHint": "Nhân viên, người làm thuê",
    "collocations": [
      "full-time employee",
      "employee benefits"
    ],
    "upgradeModule": {
      "simpleSentence": "Workers who are happy work harder.",
      "targetSlot": "Workers who are happy",
      "academicOptions": [
        {
          "text": "Satisfied employees",
          "nuance": "Nhân viên hài lòng.",
          "formalityScore": 8
        },
        {
          "text": "Contented staff",
          "nuance": "Nhân viên mãn nguyện.",
          "formalityScore": 9
        },
        {
          "text": "Motivated employees",
          "nuance": "Nhân viên có động lực.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "em-/in-",
        "meaning": "vào trong",
        "relatedWords": [
          {
            "word": "embrace",
            "meaning": "ôm"
          },
          {
            "word": "employ",
            "meaning": "thuê làm"
          }
        ]
      },
      "root": {
        "text": "ploy-/plic-",
        "meaning": "gấp, gắn vào (to fold)",
        "relatedWords": [
          {
            "word": "deploy",
            "meaning": "triển khai"
          },
          {
            "word": "apply",
            "meaning": "áp dụng"
          }
        ]
      },
      "suffix": {
        "text": "-ee",
        "meaning": "người nhận hành động",
        "relatedWords": [
          {
            "word": "trainee",
            "meaning": "thực tập sinh"
          },
          {
            "word": "interviewee",
            "meaning": "người được phỏng vấn"
          }
        ]
      }
    }
  },
  {
    "id": "v725",
    "word": "ARTICLE",
    "ipa": "ˈɑːtɪkl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Sáng nào Thuý cũng đọc một ARTICLE tiếng Anh trên đường đi làm để luyện đọc.",
    "translationHint": "Bài báo; mạo từ",
    "collocations": [
      "newspaper article",
      "write an article"
    ],
    "upgradeModule": {
      "simpleSentence": "I read a piece in the newspaper about plastic.",
      "targetSlot": "a piece in the newspaper",
      "academicOptions": [
        {
          "text": "a newspaper article",
          "nuance": "Một bài báo.",
          "formalityScore": 7
        },
        {
          "text": "a report",
          "nuance": "Một bài tường thuật.",
          "formalityScore": 8
        },
        {
          "text": "a feature",
          "nuance": "Một bài phóng sự.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "art-",
        "meaning": "khớp, phần nhỏ (joint)",
        "relatedWords": [
          {
            "word": "articulate",
            "meaning": "diễn đạt rõ"
          },
          {
            "word": "artery",
            "meaning": "động mạch"
          }
        ]
      },
      "suffix": {
        "text": "-icle",
        "meaning": "nhỏ (danh từ giảm nhẹ)",
        "relatedWords": [
          {
            "word": "particle",
            "meaning": "hạt nhỏ"
          },
          {
            "word": "vehicle",
            "meaning": "phương tiện"
          }
        ]
      }
    }
  },
  {
    "id": "v726",
    "word": "FOREIGN",
    "ipa": "ˈfɒrən",
    "elo": 840,
    "level": "beginner",
    "scenario": "Học một FOREIGN ngôn ngữ thứ hai giúp Hoàng tự tin hơn khi xin việc ở công ty nước ngoài.",
    "translationHint": "Nước ngoài, ngoại",
    "collocations": [
      "foreign language",
      "foreign investment"
    ],
    "upgradeModule": {
      "simpleSentence": "More tourists from other countries are coming to Vietnam.",
      "targetSlot": "from other countries",
      "academicOptions": [
        {
          "text": "foreign tourists",
          "nuance": "Khách du lịch nước ngoài.",
          "formalityScore": 7
        },
        {
          "text": "international visitors",
          "nuance": "Du khách quốc tế.",
          "formalityScore": 8
        },
        {
          "text": "overseas travellers",
          "nuance": "Du khách từ nước ngoài.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "for-",
        "meaning": "cánh cửa, bên ngoài (door, outside)",
        "relatedWords": [
          {
            "word": "forest",
            "meaning": "rừng (vùng bên ngoài)"
          },
          {
            "word": "forfeit",
            "meaning": "bị tước"
          }
        ]
      }
    }
  },
  {
    "id": "v727",
    "word": "CAMPAIGN",
    "ipa": "kæmˈpeɪn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Trường mở CAMPAIGN quyên góp sách cũ, một tuần đã gom được hơn ba nghìn cuốn.",
    "translationHint": "Chiến dịch",
    "collocations": [
      "advertising campaign",
      "launch a campaign"
    ],
    "upgradeModule": {
      "simpleSentence": "The government started a plan to make people eat less salt.",
      "targetSlot": "a plan",
      "academicOptions": [
        {
          "text": "a campaign",
          "nuance": "Một chiến dịch.",
          "formalityScore": 8
        },
        {
          "text": "a public awareness campaign",
          "nuance": "Chiến dịch nâng cao nhận thức.",
          "formalityScore": 9
        },
        {
          "text": "a health initiative",
          "nuance": "Một sáng kiến y tế.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "camp-",
        "meaning": "cánh đồng (field)",
        "relatedWords": [
          {
            "word": "camp",
            "meaning": "trại"
          },
          {
            "word": "champion",
            "meaning": "nhà vô địch"
          },
          {
            "word": "campus",
            "meaning": "khuôn viên"
          }
        ]
      }
    }
  },
  {
    "id": "v728",
    "word": "FINAL",
    "ipa": "ˈfaɪnl",
    "elo": 830,
    "level": "beginner",
    "scenario": "FINAL chặng đường của cuộc chạy là con dốc dài, ai cũng phải đi bộ một đoạn.",
    "translationHint": "Cuối cùng; trận chung kết",
    "collocations": [
      "final exam",
      "final decision"
    ],
    "upgradeModule": {
      "simpleSentence": "The last step is to check your writing for mistakes.",
      "targetSlot": "The last step",
      "academicOptions": [
        {
          "text": "The final step",
          "nuance": "Bước cuối cùng.",
          "formalityScore": 7
        },
        {
          "text": "The concluding stage",
          "nuance": "Giai đoạn kết thúc.",
          "formalityScore": 9
        },
        {
          "text": "Lastly,",
          "nuance": "Cuối cùng.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "fin-",
        "meaning": "kết thúc, giới hạn (end)",
        "relatedWords": [
          {
            "word": "finish",
            "meaning": "hoàn thành"
          },
          {
            "word": "define",
            "meaning": "định nghĩa"
          },
          {
            "word": "infinite",
            "meaning": "vô tận"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "national",
            "meaning": "quốc gia"
          }
        ]
      }
    }
  },
  {
    "id": "v729",
    "word": "FAIL",
    "ipa": "feɪl",
    "elo": 830,
    "level": "beginner",
    "scenario": "Lần đầu thi bằng lái, Vinh FAIL ở bài lùi chuồng vì quá hồi hộp.",
    "translationHint": "Thất bại, trượt",
    "collocations": [
      "fail an exam",
      "fail to do"
    ],
    "upgradeModule": {
      "simpleSentence": "Many new shops do not succeed in their first year.",
      "targetSlot": "do not succeed",
      "academicOptions": [
        {
          "text": "fail",
          "nuance": "Thất bại.",
          "formalityScore": 7
        },
        {
          "text": "go out of business",
          "nuance": "Phá sản, đóng cửa.",
          "formalityScore": 8
        },
        {
          "text": "collapse",
          "nuance": "Sụp đổ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "fall-/fail-",
        "meaning": "lừa, vấp ngã (to deceive, to trip)",
        "relatedWords": [
          {
            "word": "failure",
            "meaning": "sự thất bại"
          },
          {
            "word": "fallible",
            "meaning": "có thể sai"
          }
        ]
      }
    }
  },
  {
    "id": "v730",
    "word": "SERIES",
    "ipa": "ˈsɪəriːz",
    "elo": 860,
    "level": "beginner",
    "scenario": "Mình vừa xem hết SERIES phim Hàn mười sáu tập chỉ trong hai ngày cuối tuần.",
    "translationHint": "Loạt, chuỗi; bộ phim nhiều tập",
    "collocations": [
      "a series of",
      "TV series"
    ],
    "upgradeModule": {
      "simpleSentence": "The government made many changes to the school system.",
      "targetSlot": "many changes",
      "academicOptions": [
        {
          "text": "a series of reforms",
          "nuance": "Một loạt cải cách.",
          "formalityScore": 8
        },
        {
          "text": "a succession of reforms",
          "nuance": "Hàng loạt cải cách nối tiếp.",
          "formalityScore": 9
        },
        {
          "text": "sweeping reforms",
          "nuance": "Cải cách sâu rộng.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "ser-",
        "meaning": "nối, xâu chuỗi (to join)",
        "relatedWords": [
          {
            "word": "serial",
            "meaning": "nối tiếp"
          },
          {
            "word": "insert",
            "meaning": "chèn vào"
          }
        ]
      }
    }
  },
  {
    "id": "v731",
    "word": "ELECTION",
    "ipa": "ɪˈlekʃn",
    "elo": 870,
    "level": "beginner",
    "scenario": "Trong ELECTION lớp trưởng năm nay, Hiền thắng nhờ hứa sẽ đổi chỗ ngồi mỗi tháng.",
    "translationHint": "Cuộc bầu cử",
    "collocations": [
      "general election",
      "win an election"
    ],
    "upgradeModule": {
      "simpleSentence": "Young people should vote when leaders are chosen.",
      "targetSlot": "when leaders are chosen",
      "academicOptions": [
        {
          "text": "in elections",
          "nuance": "Trong các cuộc bầu cử.",
          "formalityScore": 8
        },
        {
          "text": "at the ballot box",
          "nuance": "Bằng lá phiếu.",
          "formalityScore": 9
        },
        {
          "text": "in the democratic process",
          "nuance": "Trong tiến trình dân chủ.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "e-/ex-",
        "meaning": "ra ngoài",
        "relatedWords": [
          {
            "word": "emerge",
            "meaning": "nổi lên"
          },
          {
            "word": "exit",
            "meaning": "lối ra"
          }
        ]
      },
      "root": {
        "text": "lect-/leg-",
        "meaning": "chọn, nhặt (to choose)",
        "relatedWords": [
          {
            "word": "select",
            "meaning": "chọn lọc"
          },
          {
            "word": "collect",
            "meaning": "thu thập"
          },
          {
            "word": "elegant",
            "meaning": "thanh lịch"
          }
        ]
      }
    }
  },
  {
    "id": "v732",
    "word": "DESPITE",
    "ipa": "dɪˈspaɪt",
    "elo": 860,
    "level": "beginner",
    "scenario": "DESPITE trời mưa to, cả đội vẫn đến sân tập đầy đủ và đúng giờ.",
    "translationHint": "Mặc dù, bất chấp",
    "collocations": [
      "despite the fact that",
      "despite this"
    ],
    "upgradeModule": {
      "simpleSentence": "Although it is expensive, many people buy organic food.",
      "targetSlot": "Although it is expensive",
      "academicOptions": [
        {
          "text": "Despite the high cost",
          "nuance": "Mặc dù giá cao.",
          "formalityScore": 8
        },
        {
          "text": "In spite of its price",
          "nuance": "Bất chấp giá của nó.",
          "formalityScore": 8
        },
        {
          "text": "Notwithstanding the cost",
          "nuance": "Bất kể chi phí (rất trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "de-",
        "meaning": "xuống, coi thường",
        "relatedWords": [
          {
            "word": "decline",
            "meaning": "suy giảm"
          },
          {
            "word": "despise",
            "meaning": "khinh thường"
          }
        ]
      },
      "root": {
        "text": "spit-/spec-",
        "meaning": "nhìn (to look)",
        "relatedWords": [
          {
            "word": "spite",
            "meaning": "sự ác ý"
          },
          {
            "word": "spectator",
            "meaning": "khán giả"
          }
        ]
      }
    }
  },
  {
    "id": "v733",
    "word": "AGREEMENT",
    "ipa": "əˈɡriːmənt",
    "elo": 850,
    "level": "beginner",
    "scenario": "Hai bên đã đạt AGREEMENT về giá thuê, chủ nhà còn đồng ý sơn lại phòng.",
    "translationHint": "Sự đồng ý; thoả thuận",
    "collocations": [
      "reach an agreement",
      "in agreement"
    ],
    "upgradeModule": {
      "simpleSentence": "The two countries made a deal to cut carbon.",
      "targetSlot": "made a deal",
      "academicOptions": [
        {
          "text": "reached an agreement",
          "nuance": "Đạt được thoả thuận.",
          "formalityScore": 8
        },
        {
          "text": "signed an accord",
          "nuance": "Ký hiệp định.",
          "formalityScore": 9
        },
        {
          "text": "struck a deal",
          "nuance": "Chốt thoả thuận.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "a-/ad-",
        "meaning": "tới, hướng về",
        "relatedWords": [
          {
            "word": "arrive",
            "meaning": "đến nơi"
          },
          {
            "word": "accept",
            "meaning": "chấp nhận"
          }
        ]
      },
      "root": {
        "text": "gree-/grat-",
        "meaning": "dễ chịu, ưng ý (pleasing)",
        "relatedWords": [
          {
            "word": "agreeable",
            "meaning": "dễ chịu"
          },
          {
            "word": "grateful",
            "meaning": "biết ơn"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "payment",
            "meaning": "thanh toán"
          },
          {
            "word": "treatment",
            "meaning": "điều trị"
          }
        ]
      }
    }
  },
  {
    "id": "v734",
    "word": "RELEASE",
    "ipa": "rɪˈliːs",
    "elo": 860,
    "level": "beginner",
    "scenario": "Ca sĩ yêu thích của Thư vừa RELEASE album mới, chỉ một ngày đã đứng đầu bảng xếp hạng.",
    "translationHint": "Phát hành; thả ra; giải phóng",
    "collocations": [
      "release a film",
      "release stress"
    ],
    "upgradeModule": {
      "simpleSentence": "Factories put dangerous gases into the air.",
      "targetSlot": "put",
      "academicOptions": [
        {
          "text": "release",
          "nuance": "Thải ra.",
          "formalityScore": 8
        },
        {
          "text": "emit",
          "nuance": "Phát thải.",
          "formalityScore": 9
        },
        {
          "text": "discharge",
          "nuance": "Xả thải.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "lại, trở về",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "quay lại"
          },
          {
            "word": "relax",
            "meaning": "thư giãn"
          }
        ]
      },
      "root": {
        "text": "lax-/leas-",
        "meaning": "nới lỏng (to loosen)",
        "relatedWords": [
          {
            "word": "relax",
            "meaning": "thư giãn"
          },
          {
            "word": "lease",
            "meaning": "cho thuê"
          },
          {
            "word": "laxative",
            "meaning": "thuốc nhuận tràng"
          }
        ]
      }
    }
  },
  {
    "id": "v735",
    "word": "SERIOUS",
    "ipa": "ˈsɪəriəs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bác sĩ nói vết thương không SERIOUS, chỉ cần băng lại và nghỉ ngơi vài ngày.",
    "translationHint": "Nghiêm trọng; nghiêm túc",
    "collocations": [
      "serious problem",
      "take seriously"
    ],
    "upgradeModule": {
      "simpleSentence": "Air pollution is a very bad problem in big cities.",
      "targetSlot": "a very bad problem",
      "academicOptions": [
        {
          "text": "a serious problem",
          "nuance": "Vấn đề nghiêm trọng.",
          "formalityScore": 7
        },
        {
          "text": "a grave concern",
          "nuance": "Mối lo hệ trọng.",
          "formalityScore": 9
        },
        {
          "text": "an acute issue",
          "nuance": "Vấn đề gay gắt.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "seri-",
        "meaning": "nặng nề, nghiêm (heavy, grave)",
        "relatedWords": [
          {
            "word": "seriousness",
            "meaning": "sự nghiêm túc"
          }
        ]
      },
      "suffix": {
        "text": "-ous",
        "meaning": "có tính chất (tính từ)",
        "relatedWords": [
          {
            "word": "famous",
            "meaning": "nổi tiếng"
          },
          {
            "word": "dangerous",
            "meaning": "nguy hiểm"
          }
        ]
      }
    }
  },
  {
    "id": "v736",
    "word": "MODERN",
    "ipa": "ˈmɒdn",
    "elo": 830,
    "level": "beginner",
    "scenario": "Căn hộ được thiết kế MODERN với bếp mở, nhưng bà nội vẫn thích nấu ở bếp củi dưới quê.",
    "translationHint": "Hiện đại",
    "collocations": [
      "modern life",
      "modern technology"
    ],
    "upgradeModule": {
      "simpleSentence": "Life today is very busy.",
      "targetSlot": "Life today",
      "academicOptions": [
        {
          "text": "Modern life",
          "nuance": "Cuộc sống hiện đại.",
          "formalityScore": 7
        },
        {
          "text": "Contemporary society",
          "nuance": "Xã hội đương đại.",
          "formalityScore": 9
        },
        {
          "text": "Twenty-first-century living",
          "nuance": "Lối sống thế kỷ 21.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "mod-",
        "meaning": "cách thức, đo lường (manner, measure)",
        "relatedWords": [
          {
            "word": "mode",
            "meaning": "chế độ"
          },
          {
            "word": "model",
            "meaning": "mô hình"
          },
          {
            "word": "moderate",
            "meaning": "vừa phải"
          }
        ]
      }
    }
  },
  {
    "id": "v737",
    "word": "CONFERENCE",
    "ipa": "ˈkɒnfərəns",
    "elo": 880,
    "level": "beginner",
    "scenario": "Tháng sau cô giáo đi CONFERENCE ở Singapore, nên lớp sẽ học bù vào thứ Bảy.",
    "translationHint": "Hội nghị, hội thảo",
    "collocations": [
      "attend a conference",
      "press conference"
    ],
    "upgradeModule": {
      "simpleSentence": "Experts met to talk about climate change.",
      "targetSlot": "met to talk about",
      "academicOptions": [
        {
          "text": "held a conference on",
          "nuance": "Tổ chức hội nghị về.",
          "formalityScore": 8
        },
        {
          "text": "convened to discuss",
          "nuance": "Họp lại để thảo luận.",
          "formalityScore": 10
        },
        {
          "text": "gathered for a summit on",
          "nuance": "Nhóm họp thượng đỉnh về.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "con-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "connect",
            "meaning": "kết nối"
          },
          {
            "word": "combine",
            "meaning": "kết hợp"
          }
        ]
      },
      "root": {
        "text": "fer-",
        "meaning": "mang (to carry)",
        "relatedWords": [
          {
            "word": "transfer",
            "meaning": "chuyển"
          },
          {
            "word": "refer",
            "meaning": "tham chiếu"
          },
          {
            "word": "offer",
            "meaning": "đề nghị"
          }
        ]
      },
      "suffix": {
        "text": "-ence",
        "meaning": "hành động, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "difference",
            "meaning": "sự khác biệt"
          },
          {
            "word": "evidence",
            "meaning": "bằng chứng"
          }
        ]
      }
    }
  },
  {
    "id": "v738",
    "word": "WORTH",
    "ipa": "wɜːθ",
    "elo": 850,
    "level": "beginner",
    "scenario": "Đi bộ ba tiếng lên đỉnh núi mệt thật, nhưng cảnh mây bên dưới hoàn toàn WORTH công sức.",
    "translationHint": "Đáng giá",
    "collocations": [
      "worth it",
      "worth doing"
    ],
    "upgradeModule": {
      "simpleSentence": "Learning a second language is a good use of time.",
      "targetSlot": "is a good use of time",
      "academicOptions": [
        {
          "text": "is worth the effort",
          "nuance": "Đáng công sức.",
          "formalityScore": 7
        },
        {
          "text": "is a worthwhile investment",
          "nuance": "Là khoản đầu tư xứng đáng.",
          "formalityScore": 9
        },
        {
          "text": "pays off in the long run",
          "nuance": "Sinh lời về lâu dài.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "worth",
        "meaning": "giá trị (tiếng Anh cổ weorth)",
        "relatedWords": [
          {
            "word": "worthy",
            "meaning": "xứng đáng"
          },
          {
            "word": "worthwhile",
            "meaning": "đáng làm"
          }
        ]
      }
    }
  },
  {
    "id": "v739",
    "word": "PROMISE",
    "ipa": "ˈprɒmɪs",
    "elo": 830,
    "level": "beginner",
    "scenario": "Bố PROMISE sẽ đưa cả nhà đi Phú Quốc nếu em đậu cấp ba trường chuyên.",
    "translationHint": "Hứa; lời hứa",
    "collocations": [
      "keep a promise",
      "make a promise"
    ],
    "upgradeModule": {
      "simpleSentence": "The leader said he would create more jobs.",
      "targetSlot": "said he would",
      "academicOptions": [
        {
          "text": "pledged to",
          "nuance": "Cam kết.",
          "formalityScore": 9
        },
        {
          "text": "promised to",
          "nuance": "Hứa sẽ.",
          "formalityScore": 7
        },
        {
          "text": "vowed to",
          "nuance": "Thề sẽ.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "pro-",
        "meaning": "ra phía trước",
        "relatedWords": [
          {
            "word": "progress",
            "meaning": "tiến bộ"
          },
          {
            "word": "propose",
            "meaning": "đề xuất"
          }
        ]
      },
      "root": {
        "text": "mis-/mit-",
        "meaning": "gửi đi (to send)",
        "relatedWords": [
          {
            "word": "mission",
            "meaning": "nhiệm vụ"
          },
          {
            "word": "submit",
            "meaning": "nộp"
          },
          {
            "word": "dismiss",
            "meaning": "giải tán"
          }
        ]
      }
    }
  },
  {
    "id": "v740",
    "word": "SUFFER",
    "ipa": "ˈsʌfə",
    "elo": 840,
    "level": "beginner",
    "scenario": "Mùa nồm, bà ngoại SUFFER đau khớp nên chỉ ngồi trong nhà, không đi chợ được.",
    "translationHint": "Chịu đựng, bị (bệnh, đau)",
    "collocations": [
      "suffer from",
      "suffer losses"
    ],
    "upgradeModule": {
      "simpleSentence": "Many people in big cities have breathing problems.",
      "targetSlot": "have",
      "academicOptions": [
        {
          "text": "suffer from",
          "nuance": "Bị, mắc phải.",
          "formalityScore": 8
        },
        {
          "text": "are afflicted by",
          "nuance": "Bị dày vò bởi.",
          "formalityScore": 10
        },
        {
          "text": "struggle with",
          "nuance": "Vật lộn với.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "suf-/sub-",
        "meaning": "dưới",
        "relatedWords": [
          {
            "word": "support",
            "meaning": "đỡ"
          },
          {
            "word": "submit",
            "meaning": "nộp"
          }
        ]
      },
      "root": {
        "text": "fer-",
        "meaning": "mang, gánh (to carry)",
        "relatedWords": [
          {
            "word": "transfer",
            "meaning": "chuyển"
          },
          {
            "word": "refer",
            "meaning": "tham chiếu"
          }
        ]
      }
    }
  },
  {
    "id": "v741",
    "word": "TEND",
    "ipa": "tend",
    "elo": 870,
    "level": "beginner",
    "scenario": "Người già TEND dậy sớm hơn người trẻ, nhiều ông bà bốn giờ sáng đã ra công viên.",
    "translationHint": "Có xu hướng",
    "collocations": [
      "tend to",
      "tend to be"
    ],
    "upgradeModule": {
      "simpleSentence": "Women usually live longer than men.",
      "targetSlot": "usually live",
      "academicOptions": [
        {
          "text": "tend to live",
          "nuance": "Có xu hướng sống.",
          "formalityScore": 8
        },
        {
          "text": "generally live",
          "nuance": "Nhìn chung sống.",
          "formalityScore": 8
        },
        {
          "text": "are inclined to live",
          "nuance": "Có khuynh hướng sống.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "tend-",
        "meaning": "vươn ra, hướng về (to stretch)",
        "relatedWords": [
          {
            "word": "tendency",
            "meaning": "xu hướng"
          },
          {
            "word": "extend",
            "meaning": "mở rộng"
          },
          {
            "word": "attend",
            "meaning": "tham dự"
          }
        ]
      }
    }
  },
  {
    "id": "v742",
    "word": "ADVANCE",
    "ipa": "ədˈvɑːns",
    "elo": 870,
    "level": "beginner",
    "scenario": "Nhờ ADVANCE của y học, bệnh này giờ chữa được chỉ trong vài tuần thay vì vài tháng.",
    "translationHint": "Sự tiến bộ; tiến lên; trước",
    "collocations": [
      "in advance",
      "technological advances"
    ],
    "upgradeModule": {
      "simpleSentence": "New medicine has made people live longer.",
      "targetSlot": "New medicine",
      "academicOptions": [
        {
          "text": "Medical advances",
          "nuance": "Những tiến bộ y học.",
          "formalityScore": 8
        },
        {
          "text": "Breakthroughs in medicine",
          "nuance": "Đột phá trong y học.",
          "formalityScore": 9
        },
        {
          "text": "Progress in healthcare",
          "nuance": "Tiến bộ trong chăm sóc sức khoẻ.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "avant-/ante-",
        "meaning": "phía trước (before)",
        "relatedWords": [
          {
            "word": "advantage",
            "meaning": "lợi thế"
          },
          {
            "word": "ancestor",
            "meaning": "tổ tiên"
          }
        ]
      }
    }
  },
  {
    "id": "v743",
    "word": "GENERALLY",
    "ipa": "ˈdʒenrəli",
    "elo": 840,
    "level": "beginner",
    "scenario": "GENERALLY thì chuyến xe buýt số tám đến đúng giờ, chỉ hôm nào mưa mới bị trễ.",
    "translationHint": "Nói chung, thường thì",
    "collocations": [
      "generally speaking",
      "generally accepted"
    ],
    "upgradeModule": {
      "simpleSentence": "Most of the time, students prefer group work.",
      "targetSlot": "Most of the time",
      "academicOptions": [
        {
          "text": "Generally,",
          "nuance": "Nói chung.",
          "formalityScore": 7
        },
        {
          "text": "By and large,",
          "nuance": "Nhìn chung.",
          "formalityScore": 8
        },
        {
          "text": "As a general rule,",
          "nuance": "Theo lệ thường.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "gen-",
        "meaning": "giống, loài, chung (kind)",
        "relatedWords": [
          {
            "word": "general",
            "meaning": "chung"
          },
          {
            "word": "generic",
            "meaning": "chung chung"
          },
          {
            "word": "genre",
            "meaning": "thể loại"
          }
        ]
      },
      "suffix": {
        "text": "-ly",
        "meaning": "một cách (trạng từ)",
        "relatedWords": [
          {
            "word": "usually",
            "meaning": "thường"
          },
          {
            "word": "clearly",
            "meaning": "rõ ràng"
          }
        ]
      }
    }
  },
  {
    "id": "v744",
    "word": "OPERATION",
    "ipa": "ˌɒpəˈreɪʃn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Sau OPERATION tim, ông ngoại phải ở viện thêm hai tuần để bác sĩ theo dõi.",
    "translationHint": "Ca phẫu thuật; sự vận hành",
    "collocations": [
      "have an operation",
      "in operation"
    ],
    "upgradeModule": {
      "simpleSentence": "The new metro line will start working next year.",
      "targetSlot": "start working",
      "academicOptions": [
        {
          "text": "come into operation",
          "nuance": "Đi vào hoạt động.",
          "formalityScore": 9
        },
        {
          "text": "become operational",
          "nuance": "Bắt đầu vận hành.",
          "formalityScore": 9
        },
        {
          "text": "open to the public",
          "nuance": "Mở cửa cho người dân.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "oper-",
        "meaning": "công việc (work)",
        "relatedWords": [
          {
            "word": "operate",
            "meaning": "vận hành"
          },
          {
            "word": "opera",
            "meaning": "nhạc kịch"
          },
          {
            "word": "cooperate",
            "meaning": "hợp tác"
          }
        ]
      },
      "suffix": {
        "text": "-ation",
        "meaning": "quá trình (danh từ)",
        "relatedWords": [
          {
            "word": "education",
            "meaning": "giáo dục"
          },
          {
            "word": "population",
            "meaning": "dân số"
          }
        ]
      }
    }
  },
  {
    "id": "v745",
    "word": "TASK",
    "ipa": "tɑːsk",
    "elo": 840,
    "level": "beginner",
    "scenario": "TASK đầu tiên của nhân viên mới là đọc hết quy trình làm việc trong một buổi sáng.",
    "translationHint": "Nhiệm vụ, việc phải làm",
    "collocations": [
      "complete a task",
      "a difficult task"
    ],
    "upgradeModule": {
      "simpleSentence": "Robots can do jobs that are boring for people.",
      "targetSlot": "jobs that are boring",
      "academicOptions": [
        {
          "text": "repetitive tasks",
          "nuance": "Việc lặp đi lặp lại.",
          "formalityScore": 8
        },
        {
          "text": "mundane tasks",
          "nuance": "Việc nhàm chán.",
          "formalityScore": 9
        },
        {
          "text": "routine chores",
          "nuance": "Việc vặt thường ngày.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "task/tax-",
        "meaning": "phần việc, thuế phải nộp (Latin taxa)",
        "relatedWords": [
          {
            "word": "tax",
            "meaning": "thuế"
          },
          {
            "word": "taxing",
            "meaning": "vất vả"
          }
        ]
      }
    }
  },
  {
    "id": "v746",
    "word": "NORMAL",
    "ipa": "ˈnɔːml",
    "elo": 830,
    "level": "beginner",
    "scenario": "Hơi hồi hộp trước buổi phỏng vấn đầu tiên là chuyện NORMAL, ai cũng từng như vậy.",
    "translationHint": "Bình thường",
    "collocations": [
      "back to normal",
      "normal life"
    ],
    "upgradeModule": {
      "simpleSentence": "It is usual for teenagers to argue with their parents.",
      "targetSlot": "usual",
      "academicOptions": [
        {
          "text": "normal",
          "nuance": "Bình thường.",
          "formalityScore": 7
        },
        {
          "text": "natural",
          "nuance": "Tự nhiên.",
          "formalityScore": 7
        },
        {
          "text": "a common phenomenon",
          "nuance": "Hiện tượng phổ biến.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "norm-",
        "meaning": "cái thước thợ, chuẩn mực (rule)",
        "relatedWords": [
          {
            "word": "norm",
            "meaning": "chuẩn mực"
          },
          {
            "word": "enormous",
            "meaning": "khổng lồ (vượt chuẩn)"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "formal",
            "meaning": "trang trọng"
          },
          {
            "word": "natural",
            "meaning": "tự nhiên"
          }
        ]
      }
    }
  },
  {
    "id": "v747",
    "word": "INSTANCE",
    "ipa": "ˈɪnstəns",
    "elo": 880,
    "level": "beginner",
    "scenario": "Có nhiều cách tiết kiệm, for INSTANCE tự nấu cơm trưa mang đi làm thay vì gọi đồ ăn mỗi ngày.",
    "translationHint": "Ví dụ, trường hợp",
    "collocations": [
      "for instance",
      "in this instance"
    ],
    "upgradeModule": {
      "simpleSentence": "Some animals, like tigers, are in danger.",
      "targetSlot": "like",
      "academicOptions": [
        {
          "text": "for instance",
          "nuance": "Chẳng hạn như.",
          "formalityScore": 8
        },
        {
          "text": "such as",
          "nuance": "Như là.",
          "formalityScore": 7
        },
        {
          "text": "notably",
          "nuance": "Đáng chú ý là.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "trên, vào",
        "relatedWords": [
          {
            "word": "insist",
            "meaning": "khăng khăng"
          },
          {
            "word": "include",
            "meaning": "bao gồm"
          }
        ]
      },
      "root": {
        "text": "sta-/st-",
        "meaning": "đứng (to stand)",
        "relatedWords": [
          {
            "word": "stand",
            "meaning": "đứng"
          },
          {
            "word": "distance",
            "meaning": "khoảng cách"
          },
          {
            "word": "constant",
            "meaning": "bất biến"
          }
        ]
      }
    }
  },
  {
    "id": "v748",
    "word": "REFER",
    "ipa": "rɪˈfɜː",
    "elo": 880,
    "level": "beginner",
    "scenario": "Khi viết luận, nhớ REFER đến nguồn số liệu, đừng ghi chung chung là theo nghiên cứu.",
    "translationHint": "Đề cập, tham khảo; nhắc đến",
    "collocations": [
      "refer to",
      "referred to as"
    ],
    "upgradeModule": {
      "simpleSentence": "The word \"green\" here means good for nature.",
      "targetSlot": "means",
      "academicOptions": [
        {
          "text": "refers to",
          "nuance": "Chỉ, ám chỉ.",
          "formalityScore": 8
        },
        {
          "text": "denotes",
          "nuance": "Biểu thị.",
          "formalityScore": 10
        },
        {
          "text": "describes",
          "nuance": "Mô tả.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "re-",
        "meaning": "trở lại",
        "relatedWords": [
          {
            "word": "return",
            "meaning": "trở lại"
          },
          {
            "word": "repeat",
            "meaning": "lặp lại"
          }
        ]
      },
      "root": {
        "text": "fer-",
        "meaning": "mang (to carry)",
        "relatedWords": [
          {
            "word": "transfer",
            "meaning": "chuyển"
          },
          {
            "word": "offer",
            "meaning": "đề nghị"
          },
          {
            "word": "suffer",
            "meaning": "chịu đựng"
          }
        ]
      }
    }
  },
  {
    "id": "v749",
    "word": "ASSUME",
    "ipa": "əˈsjuːm",
    "elo": 890,
    "level": "beginner",
    "scenario": "Đừng ASSUME là ai đeo kính cũng học giỏi, bạn mình cận nặng mà vẫn hay trượt môn.",
    "translationHint": "Cho rằng, giả định; đảm nhận",
    "collocations": [
      "assume that",
      "assume responsibility"
    ],
    "upgradeModule": {
      "simpleSentence": "Many people think without checking that natural food is safe.",
      "targetSlot": "think without checking",
      "academicOptions": [
        {
          "text": "assume",
          "nuance": "Mặc định cho rằng.",
          "formalityScore": 8
        },
        {
          "text": "take it for granted",
          "nuance": "Coi là đương nhiên.",
          "formalityScore": 8
        },
        {
          "text": "presume",
          "nuance": "Đoán là (trang trọng).",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "as-/ad-",
        "meaning": "tới, vào",
        "relatedWords": [
          {
            "word": "assist",
            "meaning": "giúp đỡ"
          },
          {
            "word": "attach",
            "meaning": "gắn vào"
          }
        ]
      },
      "root": {
        "text": "sum-",
        "meaning": "lấy (to take)",
        "relatedWords": [
          {
            "word": "consume",
            "meaning": "tiêu thụ"
          },
          {
            "word": "resume",
            "meaning": "tiếp tục"
          },
          {
            "word": "presume",
            "meaning": "đoán là"
          }
        ]
      }
    }
  },
  {
    "id": "v750",
    "word": "COMPETITION",
    "ipa": "ˌkɒmpəˈtɪʃn",
    "elo": 860,
    "level": "beginner",
    "scenario": "COMPETITION giữa các quán cà phê trên phố này rất gắt, quán nào cũng giảm giá cuối tuần.",
    "translationHint": "Sự cạnh tranh; cuộc thi",
    "collocations": [
      "fierce competition",
      "win a competition"
    ],
    "upgradeModule": {
      "simpleSentence": "Students fight hard for places at top universities.",
      "targetSlot": "fight hard for",
      "academicOptions": [
        {
          "text": "compete fiercely for",
          "nuance": "Cạnh tranh gay gắt.",
          "formalityScore": 8
        },
        {
          "text": "face intense competition for",
          "nuance": "Đối mặt cạnh tranh khốc liệt.",
          "formalityScore": 9
        },
        {
          "text": "vie for",
          "nuance": "Tranh giành (trang trọng).",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "com-",
        "meaning": "cùng nhau",
        "relatedWords": [
          {
            "word": "combine",
            "meaning": "kết hợp"
          },
          {
            "word": "connect",
            "meaning": "kết nối"
          }
        ]
      },
      "root": {
        "text": "pet-",
        "meaning": "tìm kiếm, theo đuổi (to seek)",
        "relatedWords": [
          {
            "word": "appetite",
            "meaning": "sự thèm ăn"
          },
          {
            "word": "petition",
            "meaning": "kiến nghị"
          }
        ]
      },
      "suffix": {
        "text": "-ition",
        "meaning": "hành động (danh từ)",
        "relatedWords": [
          {
            "word": "addition",
            "meaning": "phần thêm"
          },
          {
            "word": "position",
            "meaning": "vị trí"
          }
        ]
      }
    }
  },
  {
    "id": "v751",
    "word": "ARGUMENT",
    "ipa": "ˈɑːɡjumənt",
    "elo": 860,
    "level": "beginner",
    "scenario": "ARGUMENT mạnh nhất của Kiên là xe đạp vừa rẻ vừa tốt cho sức khoẻ, nên cả nhóm đồng ý.",
    "translationHint": "Lập luận; cuộc cãi vã",
    "collocations": [
      "strong argument",
      "have an argument"
    ],
    "upgradeModule": {
      "simpleSentence": "One reason against zoos is that animals lose their freedom.",
      "targetSlot": "One reason against",
      "academicOptions": [
        {
          "text": "One argument against",
          "nuance": "Một lập luận phản đối.",
          "formalityScore": 8
        },
        {
          "text": "A key objection to",
          "nuance": "Một lý do phản đối chính.",
          "formalityScore": 9
        },
        {
          "text": "A major criticism of",
          "nuance": "Một chỉ trích lớn đối với.",
          "formalityScore": 9
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "argu-",
        "meaning": "làm sáng tỏ (to make clear)",
        "relatedWords": [
          {
            "word": "argue",
            "meaning": "lập luận"
          }
        ]
      },
      "suffix": {
        "text": "-ment",
        "meaning": "kết quả (danh từ)",
        "relatedWords": [
          {
            "word": "statement",
            "meaning": "tuyên bố"
          },
          {
            "word": "agreement",
            "meaning": "sự đồng ý"
          }
        ]
      }
    }
  },
  {
    "id": "v752",
    "word": "APPLICATION",
    "ipa": "ˌæplɪˈkeɪʃn",
    "elo": 860,
    "level": "beginner",
    "scenario": "Hạn nộp APPLICATION học bổng là cuối tháng này, mà Vân vẫn chưa xin được thư giới thiệu.",
    "translationHint": "Đơn xin; sự ứng dụng; ứng dụng",
    "collocations": [
      "job application",
      "practical application"
    ],
    "upgradeModule": {
      "simpleSentence": "Science has many uses in daily life.",
      "targetSlot": "many uses",
      "academicOptions": [
        {
          "text": "numerous applications",
          "nuance": "Nhiều ứng dụng.",
          "formalityScore": 9
        },
        {
          "text": "wide-ranging uses",
          "nuance": "Công dụng rộng rãi.",
          "formalityScore": 8
        },
        {
          "text": "practical applications",
          "nuance": "Ứng dụng thực tế.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ap-/ad-",
        "meaning": "vào",
        "relatedWords": [
          {
            "word": "approach",
            "meaning": "tiếp cận"
          },
          {
            "word": "appoint",
            "meaning": "bổ nhiệm"
          }
        ]
      },
      "root": {
        "text": "plic-",
        "meaning": "gấp, gắn (to fold)",
        "relatedWords": [
          {
            "word": "complicate",
            "meaning": "làm phức tạp"
          },
          {
            "word": "duplicate",
            "meaning": "nhân đôi"
          }
        ]
      },
      "suffix": {
        "text": "-ation",
        "meaning": "quá trình (danh từ)",
        "relatedWords": [
          {
            "word": "education",
            "meaning": "giáo dục"
          },
          {
            "word": "information",
            "meaning": "thông tin"
          }
        ]
      }
    }
  },
  {
    "id": "v753",
    "word": "OBVIOUSLY",
    "ipa": "ˈɒbviəsli",
    "elo": 860,
    "level": "beginner",
    "scenario": "Bánh để quên trong tủ cả tuần thì OBVIOUSLY không ăn được nữa, bạn bỏ đi nhé.",
    "translationHint": "Rõ ràng là, hiển nhiên",
    "collocations": [
      "obviously true",
      "quite obviously"
    ],
    "upgradeModule": {
      "simpleSentence": "Of course, money cannot buy happiness.",
      "targetSlot": "Of course",
      "academicOptions": [
        {
          "text": "Obviously",
          "nuance": "Hiển nhiên.",
          "formalityScore": 7
        },
        {
          "text": "Clearly",
          "nuance": "Rõ ràng.",
          "formalityScore": 8
        },
        {
          "text": "Self-evidently",
          "nuance": "Tự thân đã rõ.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "ob-",
        "meaning": "đối diện, chắn",
        "relatedWords": [
          {
            "word": "obstacle",
            "meaning": "trở ngại"
          },
          {
            "word": "object",
            "meaning": "đồ vật"
          }
        ]
      },
      "root": {
        "text": "vi-/via",
        "meaning": "con đường (way)",
        "relatedWords": [
          {
            "word": "via",
            "meaning": "qua"
          },
          {
            "word": "previous",
            "meaning": "trước đó"
          }
        ]
      },
      "suffix": {
        "text": "-ously",
        "meaning": "một cách (trạng từ)",
        "relatedWords": [
          {
            "word": "seriously",
            "meaning": "nghiêm túc"
          },
          {
            "word": "previously",
            "meaning": "trước đây"
          }
        ]
      }
    }
  },
  {
    "id": "v754",
    "word": "CENTRAL",
    "ipa": "ˈsentrəl",
    "elo": 850,
    "level": "beginner",
    "scenario": "Khách sạn nằm ở vị trí CENTRAL, đi bộ năm phút là ra chợ Bến Thành.",
    "translationHint": "Trung tâm; chủ yếu",
    "collocations": [
      "central role",
      "central area"
    ],
    "upgradeModule": {
      "simpleSentence": "Family is very important in Vietnamese culture.",
      "targetSlot": "very important",
      "academicOptions": [
        {
          "text": "central",
          "nuance": "Giữ vị trí trung tâm.",
          "formalityScore": 8
        },
        {
          "text": "of paramount importance",
          "nuance": "Quan trọng hàng đầu.",
          "formalityScore": 10
        },
        {
          "text": "at the heart of",
          "nuance": "Ở cốt lõi của.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "centr-",
        "meaning": "tâm, điểm giữa (centre)",
        "relatedWords": [
          {
            "word": "centre",
            "meaning": "trung tâm"
          },
          {
            "word": "concentrate",
            "meaning": "tập trung"
          },
          {
            "word": "eccentric",
            "meaning": "lập dị"
          }
        ]
      },
      "suffix": {
        "text": "-al",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "natural",
            "meaning": "tự nhiên"
          },
          {
            "word": "national",
            "meaning": "quốc gia"
          }
        ]
      }
    }
  },
  {
    "id": "v755",
    "word": "THROUGHOUT",
    "ipa": "θruːˈaʊt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Mưa kéo dài THROUGHOUT cả tuần lễ cưới, nên ảnh cưới của chị Hai đều chụp trong nhà.",
    "translationHint": "Suốt, khắp",
    "collocations": [
      "throughout the year",
      "throughout the world"
    ],
    "upgradeModule": {
      "simpleSentence": "This festival is popular in every part of the country.",
      "targetSlot": "in every part of",
      "academicOptions": [
        {
          "text": "throughout",
          "nuance": "Khắp.",
          "formalityScore": 8
        },
        {
          "text": "across the length and breadth of",
          "nuance": "Trên khắp chiều dài, chiều rộng.",
          "formalityScore": 9
        },
        {
          "text": "nationwide in",
          "nuance": "Trên toàn quốc.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "through + out",
        "meaning": "xuyên qua + hết",
        "relatedWords": [
          {
            "word": "through",
            "meaning": "xuyên qua"
          },
          {
            "word": "thorough",
            "meaning": "kỹ lưỡng"
          }
        ]
      }
    }
  },
  {
    "id": "v756",
    "word": "DISEASE",
    "ipa": "dɪˈziːz",
    "elo": 850,
    "level": "beginner",
    "scenario": "Muỗi mùa mưa mang theo DISEASE sốt xuất huyết, nên nhà nào cũng phải dọn nước đọng.",
    "translationHint": "Bệnh, dịch bệnh",
    "collocations": [
      "heart disease",
      "spread of disease"
    ],
    "upgradeModule": {
      "simpleSentence": "Washing hands stops illnesses from spreading.",
      "targetSlot": "illnesses",
      "academicOptions": [
        {
          "text": "diseases",
          "nuance": "Bệnh tật.",
          "formalityScore": 7
        },
        {
          "text": "infectious diseases",
          "nuance": "Bệnh truyền nhiễm.",
          "formalityScore": 9
        },
        {
          "text": "pathogens",
          "nuance": "Mầm bệnh.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "dis-",
        "meaning": "không, mất",
        "relatedWords": [
          {
            "word": "dislike",
            "meaning": "không thích"
          },
          {
            "word": "disagree",
            "meaning": "không đồng ý"
          }
        ]
      },
      "root": {
        "text": "ease",
        "meaning": "sự thoải mái",
        "relatedWords": [
          {
            "word": "ease",
            "meaning": "sự dễ chịu"
          },
          {
            "word": "easy",
            "meaning": "dễ dàng"
          }
        ]
      }
    }
  },
  {
    "id": "v757",
    "word": "BASIC",
    "ipa": "ˈbeɪsɪk",
    "elo": 830,
    "level": "beginner",
    "scenario": "Đi du lịch nước ngoài, bạn chỉ cần biết vài câu BASIC như hỏi đường và gọi món.",
    "translationHint": "Cơ bản",
    "collocations": [
      "basic needs",
      "basic skills"
    ],
    "upgradeModule": {
      "simpleSentence": "Everyone has the right to food and a home.",
      "targetSlot": "food and a home",
      "academicOptions": [
        {
          "text": "basic necessities",
          "nuance": "Nhu cầu thiết yếu.",
          "formalityScore": 9
        },
        {
          "text": "fundamental needs",
          "nuance": "Nhu cầu cơ bản.",
          "formalityScore": 9
        },
        {
          "text": "the essentials of life",
          "nuance": "Những thứ thiết yếu của cuộc sống.",
          "formalityScore": 8
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "bas-",
        "meaning": "nền, đáy (base)",
        "relatedWords": [
          {
            "word": "base",
            "meaning": "nền"
          },
          {
            "word": "basis",
            "meaning": "cơ sở"
          }
        ]
      },
      "suffix": {
        "text": "-ic",
        "meaning": "thuộc về (tính từ)",
        "relatedWords": [
          {
            "word": "economic",
            "meaning": "thuộc kinh tế"
          },
          {
            "word": "historic",
            "meaning": "lịch sử"
          }
        ]
      }
    }
  },
  {
    "id": "v758",
    "word": "OPERATE",
    "ipa": "ˈɒpəreɪt",
    "elo": 870,
    "level": "beginner",
    "scenario": "Bác thợ dạy Long cách OPERATE máy cắt cỏ mới, chỉ mất năm phút là quen.",
    "translationHint": "Vận hành; hoạt động; phẫu thuật",
    "collocations": [
      "operate a machine",
      "operate on"
    ],
    "upgradeModule": {
      "simpleSentence": "The company works in twenty countries.",
      "targetSlot": "works",
      "academicOptions": [
        {
          "text": "operates",
          "nuance": "Hoạt động.",
          "formalityScore": 8
        },
        {
          "text": "has a presence",
          "nuance": "Có mặt.",
          "formalityScore": 9
        },
        {
          "text": "does business",
          "nuance": "Kinh doanh.",
          "formalityScore": 7
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "oper-",
        "meaning": "công việc (work)",
        "relatedWords": [
          {
            "word": "operation",
            "meaning": "sự vận hành"
          },
          {
            "word": "cooperate",
            "meaning": "hợp tác"
          }
        ]
      },
      "suffix": {
        "text": "-ate",
        "meaning": "làm cho (động từ)",
        "relatedWords": [
          {
            "word": "create",
            "meaning": "tạo ra"
          },
          {
            "word": "activate",
            "meaning": "kích hoạt"
          }
        ]
      }
    }
  },
  {
    "id": "v759",
    "word": "INCOME",
    "ipa": "ˈɪnkʌm",
    "elo": 850,
    "level": "beginner",
    "scenario": "Từ khi mở thêm lớp dạy vẽ cuối tuần, INCOME của chị Nhung tăng gần gấp rưỡi.",
    "translationHint": "Thu nhập",
    "collocations": [
      "low income",
      "source of income"
    ],
    "upgradeModule": {
      "simpleSentence": "Poor families do not have enough money for healthcare.",
      "targetSlot": "Poor families",
      "academicOptions": [
        {
          "text": "Low-income families",
          "nuance": "Gia đình thu nhập thấp.",
          "formalityScore": 8
        },
        {
          "text": "Households on modest incomes",
          "nuance": "Hộ gia đình thu nhập khiêm tốn.",
          "formalityScore": 9
        },
        {
          "text": "Economically disadvantaged families",
          "nuance": "Gia đình khó khăn về kinh tế.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "prefix": {
        "text": "in-",
        "meaning": "vào trong",
        "relatedWords": [
          {
            "word": "input",
            "meaning": "đầu vào"
          },
          {
            "word": "inside",
            "meaning": "bên trong"
          }
        ]
      },
      "root": {
        "text": "come",
        "meaning": "đến",
        "relatedWords": [
          {
            "word": "outcome",
            "meaning": "kết quả"
          },
          {
            "word": "welcome",
            "meaning": "chào đón"
          }
        ]
      }
    }
  },
  {
    "id": "v760",
    "word": "PROPERTY",
    "ipa": "ˈprɒpəti",
    "elo": 870,
    "level": "beginner",
    "scenario": "Giá PROPERTY ở trung tâm tăng quá nhanh, vợ chồng trẻ đành mua nhà ở ngoại thành.",
    "translationHint": "Tài sản, bất động sản; đặc tính",
    "collocations": [
      "private property",
      "property prices"
    ],
    "upgradeModule": {
      "simpleSentence": "Houses in the city cost too much.",
      "targetSlot": "Houses in the city cost too much",
      "academicOptions": [
        {
          "text": "Property prices in cities are too high",
          "nuance": "Giá nhà đất ở thành phố quá cao.",
          "formalityScore": 8
        },
        {
          "text": "Urban housing is unaffordable",
          "nuance": "Nhà ở đô thị vượt khả năng chi trả.",
          "formalityScore": 9
        },
        {
          "text": "City real estate is prohibitively expensive",
          "nuance": "Bất động sản đô thị đắt đến mức không mua nổi.",
          "formalityScore": 10
        }
      ]
    },
    "surgeryModule": {
      "root": {
        "text": "propr-",
        "meaning": "của riêng (one's own)",
        "relatedWords": [
          {
            "word": "proper",
            "meaning": "thích hợp"
          },
          {
            "word": "appropriate",
            "meaning": "phù hợp"
          }
        ]
      },
      "suffix": {
        "text": "-ty",
        "meaning": "tính chất, trạng thái (danh từ)",
        "relatedWords": [
          {
            "word": "safety",
            "meaning": "sự an toàn"
          },
          {
            "word": "liberty",
            "meaning": "tự do"
          }
        ]
      }
    }
  }
];

/**
 * Helper function to get random cards by ELO range
 */
export function getCardsByEloRange(minElo: number, maxElo: number, count: number = 10): Omit<VocabCardData, 'state'>[] {
  const filtered = VOCAB_DATABASE.filter(card => card.elo >= minElo && card.elo <= maxElo);
  const shuffled = [...filtered].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
