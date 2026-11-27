import type { VolunteerProfile } from "../lib/domain/types";
import { emptyProfile } from "../lib/domain/schema";
const slot = (date: string, startLocal: string, endLocal: string) => ({
  date,
  startLocal,
  endLocal,
  timezone: "Asia/Taipei" as const,
});
export const personas: {
  id: string;
  label: string;
  description: string;
  prompt: string;
  profile: VolunteerProfile;
}[] = [
  {
    id: "student",
    label: "高中生",
    description: "16 歲，Python 與英文，週六下午；虛構角色",
    prompt:
      "我是16歲的合成志工，會Python與英文，喜歡教育和科技，想做教學。我2026年12月5日13:00到17:00有空，我能前往台北。監護人已同意，組織監督已在示例確認。我沒有照護執照。請整理資料讓我核對。",
    profile: {
      ...emptyProfile,
      age: 16,
      skills: ["Python", "英文"],
      interests: ["教育", "科技"],
      serviceTypes: ["教學"],
      availability: [slot("2026-12-05", "13:00", "17:00")],
      qualifications: [{ code: "care_license", status: "absent" }],
      guardianConsent: "confirmed",
      supervision: "confirmed",
      location: "台北",
      travelConfirmed: true,
      travelLocations: ["台北"],
    },
  },
  {
    id: "professional",
    label: "上班族",
    description: "23 歲，翻譯與專案管理，週六晚上；虛構角色",
    prompt:
      "我是23歲的合成志工，會英文、翻譯和專案管理，對語言和社區有興趣，想遠距做文書。我2026年12月5日19:00到21:00有空，住台北。請整理並追問缺少的資訊。",
    profile: {
      ...emptyProfile,
      age: 23,
      skills: ["英文", "翻譯", "專案管理"],
      interests: ["語言", "社區"],
      serviceTypes: ["文書"],
      availability: [slot("2026-12-05", "19:00", "21:00")],
      location: "台北",
    },
  },
  {
    id: "senior",
    label: "銀髮志工",
    description: "62 歲，閱讀與社區陪伴，偏好台北；虛構角色",
    prompt:
      "我是62歲的合成志工，會閱讀和文書，喜歡閱讀、社區和可及性，想做社區陪伴。我2026年12月5日13:00到17:00及12月6日9:00到11:00有空，我能前往台北。我沒有照護執照或急救證照。請整理。",
    profile: {
      ...emptyProfile,
      age: 62,
      skills: ["閱讀", "文書"],
      interests: ["閱讀", "社區", "可及性"],
      serviceTypes: ["社區陪伴"],
      availability: [
        slot("2026-12-05", "13:00", "17:00"),
        slot("2026-12-06", "09:00", "11:00"),
      ],
      qualifications: [
        { code: "care_license", status: "absent" },
        { code: "first_aid", status: "absent" },
      ],
      location: "台北",
      travelConfirmed: true,
      travelLocations: ["台北"],
    },
  },
];
