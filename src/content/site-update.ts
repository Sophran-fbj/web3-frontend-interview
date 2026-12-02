export type SiteUpdate = {
  id: string;
  date: string;
  title: string;
  description: string;
  details?: readonly { label: string; value: string }[];
};

export const currentSiteUpdate: SiteUpdate = {
  id: "2026-12-02-questions-238",
  date: "2026-12-02",
  title: "题库新增 45 道题",
  description: "题库现已收录 238 道题。",
  details: [
    { label: "初级", value: "20 道" },
    { label: "中级", value: "12 道" },
    { label: "高级", value: "13 道" },
  ],
};
