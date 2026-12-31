# Keyword map: what we want to rank for

The goal is traffic first and leads second. Every query here is something Israelis type into Google, and each one has a page that answers it better than what ranks today.

Search volumes are estimates, because Keyword Planner and Search Console data aren't available yet. Once Search Console has data, reorder this list by impressions.

How to use it:
- The daily article routine takes the first open item in section A, or every third day the first open item in section B.
- When a page goes live, strike the item and write its URL next to it (`✅ /blog/slug`).
- Before writing, check the RESERVED map in `scripts/content-check.mjs` and the existing focus phrases. No two pages may target the same query.

## A. Informational queries with high demand (traffic)
Each one gets an article or a glossary term page.

### Claude and Anthropic
1. ~~מה זה Claude ואיך משתמשים בו בעברית~~ ✅ `/blog/what-is-claude`
2. Claude לעומת ChatGPT: מה מתאים לעבודה. Skipped 2026-12-02: the focus phrase is a near-duplicate of `/blog/claude-code-vs-chatgpt-for-building` ("Claude Code לעומת ChatGPT"), and current ChatGPT plan details live on chatgpt.com, which the session network blocks.
3. ~~Claude Projects: איך מארגנים ידע ושיחות לפי פרויקט~~ ✅ `/blog/claude-projects-guide`
4. ~~Claude Skills: מה זה ואיך בונים סקיל ראשון~~ ✅ `/blog/claude-skills-guide`
5. ~~Claude Cowork: מה זה ולמי זה מתאים~~ ✅ `/blog/what-is-claude-cowork`
6. ~~קובץ CLAUDE.md~~ ✅ `/blog/how-to-write-claude-md`
7. ~~איך מתקינים Claude Code: מדריך למתחילים~~ ✅ `/blog/how-to-install-claude-code`
8. ~~Claude Code פקודות שימושיות: מדריך מהיר~~ ✅ `/blog/claude-code-commands`

### Prompts and daily use at work
9. ~~איך כותבים פרומפט טוב: מבנה ודוגמאות בעברית~~ ✅ `/blog/how-to-write-a-good-prompt`
10. ~~פרומפטים לעבודה: תבניות להעתקה לפי תפקיד~~ ✅ `/tools/prompts` (ספריית פרומפטים)
11. ~~AI לסיכום מסמכים ופגישות: איך עושים את זה נכון~~ ✅ `/blog/ai-document-meeting-summary`
12. ~~AI לכתיבת מיילים בעברית: מה עובד ומה לא~~ ✅ `/blog/ai-for-writing-emails-hebrew`
13. ~~AI לאקסל ולניתוח נתונים: מדריך מעשי~~ ✅ `/blog/ai-for-excel`

### AI agents and automation
14. ~~איך בונים סוכן AI: מדריך למתחילים בלי קוד~~ ✅ `/blog/how-to-build-ai-agent-no-code`
15. ~~מדריך n8n למתחילים בעברית~~ ✅ `/blog/n8n-beginners-guide` (2026-11-18). Fallback pick: no section D/E item or data gap was open; B41 skipped (covered by `/blog/ai-course-for-universities-and-colleges` and `/ai-for/students`, and "תלמידים" implies schools, which we do not offer); A2 skipped (OpenAI sources blocked).
16. ~~n8n התקנה: ענן או שרת משלכם, צעד אחרי צעד~~ ✅ `/blog/n8n-installation-guide` (2026-11-19). Fallback pick: no open section D/E item or data gap; A2 still blocked (OpenAI sources).
17. ~~n8n ו-WhatsApp: בוט AI לעסק~~ ✅ `/blog/n8n-whatsapp-bot` (2026-11-20). Fallback pick: no open section D/E item or data gap; A2 still blocked (OpenAI sources).
18. ~~אוטומציות AI לעסק קטן: 10 רעיונות שאפשר לבנות השבוע~~ ✅ `/blog/ai-automations-for-small-business` (2026-11-21). Fallback pick: no open section D/E item or data gap; section B (day divisible by 3) has only B41, already covered; A2 still blocked.
19. ~~Vibe coding: מה זה, למי זה מתאים ואיפה זה נשבר~~ ✅ `/blog/what-is-vibe-coding` (2026-11-24). Fallback pick: no open D/E item or data gap; section B (day divisible by 3) has only B41, already covered; A2 still blocked.
54. ~~סוכני AI אוטונומיים: הגל השלישי (Claude Duet, dots, Muse, Instinct)~~ ✅ `/blog/autonomous-ai-agents` (2026-12-11). Owner request.
55. ~~Claude Duet: מה זה ואיך מתחילים~~ ✅ `/blog/claude-duet-guide` (2026-12-11). Owner request. Update when Duet reaches the EEA/UK or the Team rollout changes.
56. ~~OpenAI dots: מה זה ואיך מתחילים~~ ✅ `/blog/openai-dots-guide` (2026-12-12). Fallback pick: no search data (D1 not connected) and section B had no open item.
57. ~~סוכן AI אישי בארגון: מדיניות לסוכנים שעובדים ברקע~~ ✅ `/blog/personal-ai-agents-policy` (2026-12-13). Fallback pick: no search data (D1 not connected).

### AI by profession (long tail with clear intent)
20. ~~AI לעורכי דין: שימושים, סיכונים וכללים~~ ✅ `/ai-for/lawyers`
21. ~~AI לרואי חשבון ולכספים~~ ✅ `/ai-for/accountants`
22. ~~AI למורים: הכנת שיעורים, מטלות ובדיקה~~ ✅ `/ai-for/teachers`
23. ~~AI לסטודנטים: איך משתמשים בלי להיכשל במטלות~~ ✅ `/ai-for/students`
24. ~~AI למשאבי אנוש: גיוס, קליטה ושאלות עובדים~~ ✅ `/ai-for/hr`
25. ~~AI לשיווק: כלים ותהליכים לצוות קטן~~ ✅ `/ai-for/marketing`
26. ~~AI למנהלי מוצר~~ ✅ `/ai-for/product-managers`
27. ~~AI לאנשי מכירות~~ ✅ `/ai-for/sales`

### Careers and learning
28. ~~איך ללמוד AI: מסלול לפי תפקיד ורמה~~ ✅ `/blog/how-to-learn-ai` (2026-11-25). Fallback pick: no open D/E item or data gap; A2 still blocked.
29. ~~מקצועות AI: אילו תפקידים נפתחים ומה צריך לדעת~~ ✅ `/blog/ai-professions` (2026-11-26). Written as "how roles change", since the sources show change within roles rather than lists of new job titles. Fallback pick: no open D/E item or data gap; A2 still blocked.
30. ~~כישורי AI שמעסיקים מחפשים בראיון עבודה~~ ✅ `/blog/ai-skills-for-job-interviews` (2026-11-27). Written from the candidate side, to stay distinct from `/blog/ai-professions`. Fallback pick: no open D/E item or data gap; section B (day divisible by 3) has only B41, already covered; A2 still blocked.

### Regulation and safety
31. רגולציה של AI בישראל: מה ארגון צריך לדעת (skipped on 2026-11-28: gov.il, eur-lex and EU sites are blocked from the session network)
32. ה-AI Act האירופי: מה זה אומר לחברה ישראלית (skipped on 2026-11-28: gov.il, eur-lex and EU sites are blocked from the session network)
33. ~~פרטיות ו-AI: מה מותר להעלות לצ׳אט~~ ✅ `/blog/privacy-and-ai-chat` (2026-11-28). Fallback pick: no open D/E item or data gap; A2, A31 and A32 skipped (sources blocked).
34. ~~MCP למתחילים: איך מחברים את Claude למערכות של הארגון~~ ✅ `/blog/mcp-for-beginners` (2026-11-29). Fallback pick: no open D/E item or data gap; A2, A31 and A32 still blocked.
35. Evals לסוכן AI: איך בודקים שסוכן עובד לפני שמעלים אותו. Skipped 2026-11-30: covered by `/glossary/evals`, which ranks for the same query and already walks through building a first eval set. (sources: Claude docs "develop tests" and use-case guides; `/glossary/evals` ranks at position 1.8 for "מה זה evals")
36. Claude בעברית: מה עובד, מה פחות, ואיך מנסחים בקשות. Skipped 2026-11-30: covered by the Hebrew section of `/blog/what-is-claude`, whose title and keywords hold "Claude בעברית". (source: Claude docs multilingual support and prompting best practices)
37. ~~אוטומציות מתוזמנות ב-n8n: דוחות ותזכורות שרצים לבד~~ ✅ `/blog/n8n-scheduled-automations` (2026-11-30). Fallback pick: no data gap, B41 covered, A35 and A36 skipped as covered.
38. ~~Prompt caching: איך מורידים את עלות ה-API של סוכן~~ ✅ `/blog/prompt-caching-guide` (2026-12-02). Fallback pick: every education gap query is already in the target map, D items need strengthening rather than new pages, E is empty, A2 skipped.
39. ~~Claude עם Google Workspace: לחבר Gmail, יומן ו-Drive ומה לבקש מהם~~ ✅ `/blog/claude-google-workspace` (2026-12-03). Fallback pick on a day divisible by 3: B41, the only open B item, is covered, and the search data had no unmapped gap.
40. ~~Claude עם Microsoft 365: חיבור, הרשאות ושימושים לארגון~~ ✅ `/blog/claude-microsoft-365` (2026-12-04). Fallback pick: the search data had no unmapped gap.
41. ~~משימות מתוזמנות ב-Claude Cowork: תדריך בוקר ודוח שבועי שרצים לבד~~ ✅ `/blog/claude-cowork-scheduled-tasks` (2026-12-05). Fallback pick: the search data had no unmapped gap.
42. ~~הזיכרון של Claude: איך הוא עובד, מה הוא זוכר ואיך מנהלים אותו~~ ✅ `/blog/claude-memory-guide` (2026-12-06). Fallback pick: no unmapped search gap, and section B (day divisible by 3) had no open items.
43. ~~Hooks ב-Claude Code: כללים שהסוכן לא יכול לעקוף~~ ✅ `/blog/claude-code-hooks` (2026-12-07). Fallback pick: the search data had no unmapped gap.
44. ~~Claude ב-Chrome: סוכן שעובד בדפדפן, הרשאות ושימוש בטוח~~ ✅ `/blog/claude-in-chrome-guide` (2026-12-08). Fallback pick: no new unmapped search gap. (sources: Claude Help Center "Get started with Claude in Chrome", "Use Claude in Chrome safely", "Claude in Chrome permissions guide"; added 2026-12-04)
45. ~~Research ב-Claude: מתי להשתמש במחקר מעמיק ומתי בחיפוש רגיל~~ ✅ `/blog/claude-research-guide`
46. ~~שיתוף Artifacts ב-Claude: לבנות כלי קטן ולשתף אותו עם הצוות~~ ✅ `/blog/claude-artifacts-sharing`
47. ~~Claude Meetings: סיכום פגישות מתוך היומן, מה הוא שומר ואיך מנהלים אותו~~ ✅ `/blog/claude-meetings-guide` (2026-12-15). Fallback pick: the search candidates were already assigned in the education target map, covered, or would cannibalize `/blog/ai-training-for-recruiters`.
48. ~~ניהול Skills בארגון: איך מפיצים Skills לכל הצוות~~ ✅ `/blog/claude-skills-for-organizations` (2026-12-17). Fallback pick: the open D items are marked for the weekly review, and the data gaps were covered ("סדנת ai למנהלי תכניות לימוד" is already in the department heads article) or would cannibalize existing pages.
49. ~~מגבלות שימוש ב-Claude: למה נגמרות ההודעות ואיך עובדים חכם יותר~~ ✅ `/blog/claude-usage-limits` (2026-12-22). Fallback pick: section E has no open items, the open D items are weekly-review items, and the only data gap ("סדנת ai למנהלי תכניות לימוד") is already covered by `/blog/ai-workshop-for-department-heads` (D22).
50. ~~יצירת קבצים ב-Claude: Excel, Word, PowerPoint ו-PDF מתוך שיחה~~ ✅ `/blog/claude-file-creation` (2026-12-24: section A fallback; section B had no open items and every education gap query was already mapped)
51. ~~מצב קולי ב-Claude: לדבר עם AI בדרך לעבודה, מה עובד ומה לא~~ ✅ `/blog/claude-voice-mode` (2026-12-29, section A fallback) (source: Claude Help Center "Use voice mode")
52. Connectors ב-Claude: מה זה, איך מחברים ומה ההבדל בין מחשב לדפדפן (sources: Claude Help Center "Use connectors to extend Claude's capabilities", "When to use desktop and web connectors"; check overlap with `/blog/mcp-for-beginners` first) Skipped 2026-12-31: covered by `/blog/mcp-for-beginners`, which already walks through ready connectors, custom connectors and desktop extensions, where they work, and cites both Help Center articles.
53. ~~Plugins ב-Claude: לנהל Skills, Connectors ותוספים מעמוד אחד (sources: Claude Help Center "Manage plugins, skills, and connectors from one Plugins page", "Browse skills, connectors, and plugins in one directory")~~ ✅ `/blog/claude-plugins-guide`
58. Claude Sheets: גיליון בתוך Claude, מתי הוא עדיף על Excel (source: Claude Help Center "Available beta and research preview features", then the linked Claude Sheets article; link with `/blog/ai-for-excel`; added 2026-12-15)
59. Claude Whiteboards: לוח משותף לסיעור מוחות ולתכנון עם הצוות (source: Claude Help Center "Available beta and research preview features", then the linked Whiteboards article; link with `/blog/claude-meetings-guide` and `/blog/claude-artifacts-sharing`; added 2026-12-15)
60. Claude Data: לשאול שאלות על נתוני הארגון בלי SQL (source: Claude Help Center "Get started with Claude Data"; added 2026-12-15)
61. מעקב הוצאות על Claude לפי מחלקה: קודי עלות ותגיות פרויקט (source: Claude Help Center "Available beta and research preview features", then the linked "Track spend by cost code with project tags" article; link with `/blog/token-costs-how-to-control-llm-spend`; added 2026-12-15)
62. להתקין Artifact כאפליקציה: כלי פנימי קטן שנפתח כמו אפליקציה (source: Claude Help Center "Available beta and research preview features", then the linked "Install artifacts as apps" article; check overlap with `/blog/claude-artifacts-sharing` first; added 2026-12-15)
63. תוויות רגישות ב-Claude: לחסום קבצים ומיילים מסווגים מהמודל (source: Claude Help Center "Block files and email from Claude by sensitivity label"; added 2026-12-29)
64. Security Center ב-Claude: איך בודקים את מצב האבטחה של הארגון (source: Claude Help Center "Review your organization's security posture with the Security Center"; added 2026-12-29)
65. Computer use בצוות: מה מגדירים לפני שנותנים ל-Claude לעבוד במחשב (source: Claude Help Center "Set up computer use for Team and Enterprise plans"; check overlap with `/blog/claude-in-chrome-guide` first; added 2026-12-29)
66. Explore ב-Claude: למצוא Artifacts מוכנים ולהתאים אותם לצוות (sources: Claude Help Center "Use Explore to find and make your own artifacts", "Manage Explore on Team and Enterprise plans"; check overlap with `/blog/claude-artifacts-sharing` first; added 2026-12-29)
67. Quick write ב-Claude Desktop: לנסח טקסט בכל אפליקציה בלי לעבור חלון (source: Claude Help Center "Use quick write in Claude Desktop"; added 2026-12-29)

## B. Commercial queries close to a purchase (leads)
Each one gets an article that links to its money page, or a landing page. Don't repeat the RESERVED phrases.
Lecture items follow `content/lectures-plan.md`: one audience per article, focus phrase "הרצאת AI ל<קהל>", never a query the plan's target map already assigns.

34. ~~קורס n8n לצוותים~~ ✅ `/courses/n8n` (עמוד נחיתה)
35. ~~קורס Claude Code לארגונים~~ ✅ `/courses/claude-code` (עמוד נחיתה)
36. ~~קורס סוכני AI~~ ✅ `/courses/ai-agents` (עמוד נחיתה)
37. ~~יום עיון AI לעובדים~~ ✅ `/blog/ai-day-for-employees`
38. ~~הרצאת AI לכנס מכירות או לאירוע חברה~~ ✅ `/blog/ai-lecture-for-sales-conference` (section B fallback on 2026-11-15: every education gap query was already mapped).
39. ~~סדנת פרומפטים לארגון~~ ✅ `/blog/prompt-workshop-for-organizations`
40. ~~הכשרת AI למנהלים~~ ✅ covered by `/blog/ai-course-for-managers` (2026-11-14).
41. תוכנית AI לתלמידים ולסטודנטים במוסד אקדמי. Skipped 2026-12-03: covered by `/blog/ai-course-for-universities-and-colleges` and the academic course guides. There is no schools offer, so the student side stays informational.
42. ~~סדנת AI לחברת תעשייה וייצור: מנהלה, פיתוח וניהול ייצור, עם אוטומציה על המשימות היומיומיות~~ ✅ `/blog/ai-workshop-for-manufacturing` (2026-12-09). Fallback pick: the D1 search data was unreachable (Cloudflare connector not signed in). Added 2026-12-06 from a real inbound request by an industrial manufacturer (the first email lead), so it goes first in the next section B run. Link to `/workshops` and `/companies`; facts on formats only from `src/data/offers.ts`; never name the company.
43. ~~הרצאת העשרה על בינה מלאכותית לעובדים: מה מתאים לשעה אחת באמצע יום עבודה~~ ✅ `/blog/ai-enrichment-lecture-for-employees` (2026-12-27, section B fallback: every gap query in the snapshot was already mapped) (added 2026-12-24, lectures plan; link to `/lectures` and `/blog/ai-lecture-for-employees-what-to-include`)
44. הרצאת AI למשאבי אנוש: מה מראים לצוות HR ומה נשאר החלטה של אדם (added 2026-12-24; different format from `/blog/ai-workshop-for-hr-teams`, link both ways)
45. הרצאת AI לצוות שיווק: דוגמאות, גבולות ומה עושים למחרת (added 2026-12-24; link with `/blog/ai-workshop-for-marketing-teams`)
46. הרצאת AI לצוותי שירות לקוחות (added 2026-12-24; link with `/blog/ai-training-for-customer-service-teams`)
47. הרצאת AI לאנשי כספים ולהנהלת חשבונות (added 2026-12-24; link with `/blog/accounting-firm-automation` and `/blog/ai-for-excel`)
48. הרצאת AI ב-Zoom: איך מעבירים הרצאה מרחוק בלי לאבד את הקהל (added 2026-12-24; the format facts only from `src/data/offers.ts`)

## C. Glossary term pages ("מה זה X")
Live:
- rag, llm, token, context-window, prompt, system-prompt, mcp, ai-agent, human-in-the-loop, embedding, hallucination, zero-shot-few-shot, evals, fine-tuning.

Next:
- vibe-coding, api, webhook, geo, ai-literacy, tool-use, agent-memory, coding-agent, no-code, workflow, automation.

These need sources that the cloud session can currently reach. Most need network access to Wikipedia and the vendor docs.

## D. Opportunities from Search Console
Built from real search data (28 days to 2026-11-04). The daily article run takes the first open item that the data still supports, and the weekly review updates this list. Impressions and positions are for the query at the time the item was added; never quote them in an article.

The academia cluster brings most of the demand (991 of 1,587 impressions). Almost all of it lands on one article, `/blog/ai-workshop-for-faculty-and-teachers`, which can't answer every sub-intent. Each item below gets its own focused page, linked both ways with that article and with `/academia`.

1. ~~סדנת AI למחקר אקדמי ולחוקרים~~ ✅ `/blog/ai-workshop-for-academic-research` ("סדנת ai לחוקרים באוניברסיטה" 47 impressions, position 17; "סדנת ai למחקר אקדמי" 44, 14).
2. ~~קורס AI לסגל אקדמי~~ ✅ `/blog/ai-course-for-faculty` ("קורס בינה מלאכותית לסגל אקדמי" 94 impressions, position 16.9 on 2026-11-05).
3. ~~סדנת AI לסגל מנהלי ולעובדי אוניברסיטה~~ ✅ `/blog/ai-workshop-for-university-staff` ("סדנת ai לעובדי אוניברסיטה" 33 impressions, position 24.8; "סדנת ai לסגל מנהלי באוניברסיטה" 23, 15.8 on 2026-11-05).
4. ~~סדנת AI לסגל הוראה ולמרצים~~ ✅ `/blog/ai-workshop-for-lecturers` ("סדנת ai לסגל הוראה" 44 impressions, position 16.4; "סדנת ai בהוראה אקדמית" 37, 36.8; "סדנת בינה מלאכותית למרצים" 25+18 on 2026-11-06).
5. איך מודדים ROI של סוכן AI: "כיצד מודדים roi של פתרון agentic ai?" (8, 8.6), "כיצד מודדים roi והצלחה עסקית של פתרון ai או ai agent בארגון?" (7, 6.4). These now land on `/topics/ai-roi`. Not yet: on 2026-11-06 both queries were already at positions 6.4 and 8.6 on `/topics/ai-roi`; weekly review to decide.
6. ~~n8n עם GPT ו-CRM: אוטומציה לניהול לידים מקצה לקצה~~ ✅ `/blog/n8n-lead-management-automation` (six long queries, 57 impressions, positions 41.7 to 59 on 2026-11-12; sourced from docs.n8n.io).
7. ~~סדנת AI למוסדות אקדמיים ולאוניברסיטאות~~ ✅ `/blog/ai-workshop-for-academic-institutions` ("סדנת ai למוסדות אקדמיים" 56 impressions, position 19.2; "סדנת ai לאוניברסיטאות" 53+20, best position 31.3; "סדנת בינה מלאכותית לאוניברסיטאות" 53, 50.1; "סדנת ai למכללות" 25+10, best 19.6 on 2026-11-07). Institution-level intent: the buyer plans for the whole university or college.
8. ~~ChatGPT לסגל אקדמי~~ ✅ `/blog/chatgpt-course-for-faculty` (2026-12-01). On 2026-12-01 the group had 1,185 impressions across five queries at positions 22 to 38, and openai.com plus help.openai.com were reachable. History: "סדנת chatgpt לסגל אקדמי" (54 impressions, position 13.7), "קורס chatgpt לסגל אקדמי" (50, 12.5), "סדנת chatgpt לאוניברסיטאות" (9, 24.6), "סדנת chatgpt למרצים" (6, 6.7) on 2026-11-09. The fastest-growing query group in the cluster. Still blocked on 2026-11-10: the OpenAI hosts are allowed in the environment, but openai.com, help.openai.com and platform.openai.com answer automated requests with 403. We never write unsourced claims about a product, so this waits for a source we can open. Still blocked on 2026-11-17: openai.com returns 403, and the cluster now has about 400 impressions across 10 pages.
9. ~~הרצאת בינה מלאכותית לעובדים ולמנהלים~~ ✅ retargeted on 2026-11-10: `/blog/ai-lecture-for-employees-what-to-include` now targets "הרצאת בינה מלאכותית לעובדים" (109 impressions, 76.2) and `/blog/ai-lecture-for-senior-management` targets "הרצאת בינה מלאכותית למנהלים" (89, 63.2). `/lectures` links to both with those phrases.
10. ~~סדנאות בינה מלאכותית לארגונים: סוגים ואיך בוחרים~~ ✅ `/blog/ai-workshops-for-organizations-guide` ("סדנאות בינה מלאכותית לארגונים" 37 impressions, position 80.9; "סדנת ai לארגונים" 36, 67.3 on 2026-11-10). A buying guide, not the offer page: it links to `/workshops` and to every workshop article.
11. ~~קורס AI לאוניברסיטאות ולמכללות~~ ✅ `/blog/ai-course-for-universities-and-colleges` (four queries, 108 impressions, positions 51 to 85 on `/academia` on 2026-11-10).
12. ~~AI לגיוס עובדים ולמגייסים~~ ✅ `/blog/ai-for-recruiting` ("סדנת גיוס בבינה מלאכותית" 24 impressions, position 94; "כלי ai לגיוס עובדים" 23, 78.3; "קורס גיוס בבינה מלאכותית" 18, 66.1; "הדרכת בינה מלאכותית למגייסים" 13, 66.3 on 2026-11-11).
13. ~~קורס בינה מלאכותית למנהלים~~ ✅ `/blog/ai-course-for-managers` ("הדרכת בינה מלאכותית למנהלים" 18 impressions, position 39; "קורס בינה מלאכותית למנהלים" 16, 75.9; "הכשרת מנהלים בבינה מלאכותית" 4, 77.5; "קורס ai למנהלים" 3, 70 on 2026-11-14).
14. ~~קורס בינה מלאכותית לארגונים: סוגים ואיך בוחרים~~ ✅ `/blog/ai-courses-for-organizations-guide` ("קורס ai לארגונים" 45 impressions, position 68.9 on `/workshops` on 2026-11-13). A buying guide that links to `/courses` and to each course page.
15. ~~קיצור תהליכי עבודה עם AI~~ ✅ `/blog/shorten-work-processes-with-ai` (2026-11-17). Linked from `/topics/ai-roi` and the employee course syllabus. Original note: קיצור תהליכי עבודה עם AI: "קיצור תהליכי עבודה עם ai" (18 impressions, position 60.1 on `/blog/ai-course-for-employees-sample-syllabus`) on 2026-11-15. No page targets it. Write a practical guide: how to map a process, which steps AI shortens, and how to measure. Link to `/workshops` and the employee course syllabus.
16. ~~AI לחוויית לקוח~~ ✅ `/blog/ai-customer-experience` (2026-11-17). Focus "AI לחוויית לקוח". Linked from both customer-service articles. Original note: AI לחוויית לקוח: "חווית לקוח ai" (17, 52.1 on `/blog/ai-training-for-customer-service-teams`) on 2026-11-15. The customer-service training article covers the team, not the customer experience. Write a focused article and link both ways with it and with `/blog/automate-customer-service-with-n8n-and-ai`.
17. ~~אוטומציה לרואי חשבון~~ ✅ `/blog/accounting-firm-automation` (2026-11-16). Focus "אוטומציה לרואי חשבון". Linked both ways with `/ai-for/accountants` and from `/topics/n8n`. Original note: אוטומציה לרואי חשבון: "ai לרואי חשבון" (41, 85.9) and "אוטומציה לרואי חשבון" (14, 79.6) on `/ai-for/accountants` on 2026-11-15. The profession page ranks far down. Write "אוטומציה למשרד רואי חשבון עם AI" (processes, tools, client-data rules) and link both ways with `/ai-for/accountants`.
18. מרצה AI לארגונים: "מרצה ai לארגונים" (42, 80 on `/team`) and "מרצה לחברות" (16, 90.1 on `/lectures`) on 2026-11-15. Not an article gap: `/blog/how-to-choose-an-ai-speaker` should target "מרצה AI לארגונים" in its title and H2, and `/lectures` should link to it with that phrase. Weekly review item.
19. הטמעת AI בארגונים: "הטמעת ai בארגונים" (15, 95.1 on `/topics/ai-adoption`) on 2026-11-15. The hub targets the singular "הטמעת AI בארגון" and ranks at 95. Needs authority (links from other sites) more than new content; add the plural form to the hub's title or first paragraph in the next review.
20. ~~הדרכת AI למגייסים~~ ✅ `/blog/ai-training-for-recruiters` (2026-11-17). "הדרכת בינה מלאכותית למגייסים" (29 impressions, position 47.4 on `/blog`), "סדנת גיוס בבינה מלאכותית" (29, 92.8 on `/workshops`), "קורס גיוס בבינה מלאכותית" (18, 66.1), "קורס ai למגייסים" (16, 64.3), "קורס בינה מלאכותית למגייסים" (15, 48.3), "סדנת בינה מלאכותית למגייסים" (15, 54) on 2026-11-17. Training intent spread over `/blog/ai-for-recruiting`, the courses guide and `/workshops`; now one target, linked from `/blog/ai-for-recruiting` and `/blog/ai-workshop-for-hr-teams`.
21. ~~הרצאת AI ליזמים~~ ✅ `/blog/ai-lecture-for-entrepreneurs` (2026-11-22). "הרצאת ai ליזמים" (7 impressions, position 16 on `/blog/ai-lecture-for-sales-conference`) on 2026-11-22. No page targeted founders; linked from the sales conference article and the build-without-developers guide.
22. ~~סדנת AI למנהלי תכניות לימוד~~ ✅ done in the 2026-11-22 weekly review: `/blog/ai-workshop-for-department-heads` now names ראשי תוכניות לימוד in its title, description and first paragraph.
23. ~~סדנת AI למנהלים~~ ✅ `/blog/ai-workshop-for-managers` (2026-11-23). On 2026-11-23 "סדנת בינה מלאכותית למנהלים" had 52 impressions at 49.3 and "סדנת ai למנהלים" 17 at 76.9, both on `/blog/ai-course-for-managers`. Linked from that article and the managers hub. Original note: סדנת AI למנהלים: "סדנת בינה מלאכותית למנהלים" (51 impressions, position 50.4), "ai למנהלים" (21, 59.1), "סדנת ai למנהלים" (19, 76.9) on 2026-11-22, all new this week. `/blog/ai-course-for-managers` targets the course intent and `/executive` the one-to-one coaching; no page targets a one-day workshop for managers. Write "סדנת AI למנהלים: מה עושים ביום אחד ומה יוצאים איתו" (facts from offers.ts) and link both ways with the managers course article.
24. קורס הטמעת AI בארגונים: "קורס הטמעת ai בארגונים" (16, 21.4) on 2026-11-22 on `/blog/ai-courses-for-organizations-guide`. Small; strengthen the guide with an H2 on adoption courses before writing a new page.
25. CTR on the recruiter article: "הכשרת מגייסים בבינה מלאכותית" (249 impressions, position 9.5, 0 clicks) on 2026-11-29. Title and description now include the phrase (weekly review 2026-11-29). Re-check next week.
26. "סדנת ai למרצים": best page on 2026-11-29 is the `/blog` index at 9.0, while `/blog/ai-workshop-for-lecturers` sits at 16.8 (392 impressions). Watch; if it persists, add the query to the lecturers article FAQ and strengthen its internal links.
27. Weekly review 2026-12-06 (28 days to 2026-12-05). "סדנת ai למרצים" now 558 impressions at 17.7 on `/blog/ai-workshop-for-lecturers` (D26 still open): FAQ entry added for "סדנת בינה מלאכותית למרצים" (417, 21.1) and an exact-anchor link "סדנת AI בהוראה אקדמית" from the research article, which ranked 10.0 for that lecturers query. Re-check next week.
28. CTR on the research article: "סדנת ai למחקר אקדמי" (642, 8.8, 0 clicks) and "סדנת ai לחוקרים באוניברסיטה" (546, 8.0, 0 clicks). Title and description rewritten 2026-12-06. Re-check next week.
29. CTR on department heads: "סדנת ai לדיקנים" (105, 6.6, 0 clicks). Title now reads "סדנת AI למנהלי חוגים ודיקנים", with the focus phrase kept (2026-12-06). Re-check next week.
30. Course queries without a mapped winner: "קורס ai למרצים" (822, 12.4), "קורס ai לסגל אקדמי" (858, 23.2), "קורס ai למכללות" (460, 27.6), "קורס ai לאוניברסיטאות" (364, 38.8). Their pages fall outside the 500-row queryPages sample, so the ranking page is unknown. Next review: check in the Search Console UI which page ranks, then strengthen `/blog/ai-course-for-faculty` (מרצים, סגל) and `/blog/ai-course-for-universities-and-colleges` (מכללות, אוניברסיטאות) with these exact phrases in H2s.
31. Cannibalization to decide: "סדנת ai לסגל אקדמי" (208 at 14.8 on the target `/blog/ai-workshop-for-faculty-and-teachers`, best 9.2 on `/blog/ai-course-for-faculty`) and "סדנאות בינה מלאכותית לסגל אקדמי" (best 13.0 on the course page). The exact-anchor link already exists; if this persists next week, consider moving these queries to the course page in the target map instead of fighting Google.

32. Weekly review 2026-12-13 (28 days to 2026-12-13, first run with D1 data after the token outage). Re-check of D25, D28, D29: "הדרכת בינה מלאכותית למגייסים" 393 impressions at 2.0, "הכשרת מגייסים בבינה מלאכותית" 267 at 8, "סדנת ai למחקר אקדמי" 707 at 10, "סדנת ai לחוקרים באוניברסיטה" 556 at 7, "סדנת ai לדיקנים" 139 at 12, all with 0 clicks. Zero clicks at positions 2 to 10 across more than 2,000 impressions is far below any normal click rate, so a large part of these impressions is probably automated (rank tracking) or answered on the results page. Treat education impressions as a ranking signal, not as demand; judge pages by clicks, contact clicks and leads.
33. Recruiter article title test (2026-12-13): title now leads with the concrete program ("4 מפגשים, תרגילים וכללים"), description names HR teams. If clicks stay at 0 by 2026-12-27 at the same positions, stop optimizing snippets in this cluster and move effort to queries with real clicks.
34. "הכשרת מנהלים בבינה מלאכותית" (376 at 17) and "הדרכת בינה מלאכותית למנהלים" (366 at 25) on `/blog/ai-course-for-managers`: title, description and an H2 now name הכשרה and הדרכה, with the four formats from `src/data/offers.ts` (2026-12-13). "הדרכות בינה מלאכותית לסגל אקדמי" (1,180 across five pages; best 8 on `/topics/ai-in-education`, target at 20): exact-anchor sentence added in the hub pointing to the faculty workshop (2026-12-13).

35. Consolidation for the core academia queries (2026-12-13, owner request "top 3"). `/blog/ai-workshop-for-faculty-and-teachers` merged into `/blog/ai-course-for-faculty`; `/blog/ai-workshop-for-academic-institutions` and `/blog/ai-course-for-academia-what-is-different` merged into `/blog/ai-course-for-universities-and-colleges`. 301s in `public/_redirects`, internal links repointed with exact anchors, `/academia` and the hub updated. Expect 2 to 6 weeks of movement. Re-check from 2026-12-27: positions of "קורס ai לסגל אקדמי", "הדרכות בינה מלאכותית לסגל אקדמי", "סדנת בינה מלאכותית לסגל אקדמי" on the faculty page, and "סדנת ai לאוניברסיטאות", "סדנת ai למוסדות אקדמיים" on the institutions page. Don't open new articles on these queries.

36. ~~הרצאת AI למגייסים~~ ✅ `/blog/ai-lecture-for-recruiters` (2026-12-20). "הרצאות למגייסים" (126 impressions, position 17.3) and "מרצה לבינה מלאכותית בגיוס" (98, 11.8), both landing on `/blog/ai-training-for-recruiters`, which targets the multi-session training intent. No page targeted the lecture intent for recruiting teams. Linked from the training article and `/blog/ai-for-recruiting`. The workshop sub-intent ("סדנת ai למגייסים" 199, 32.3) stays with the training article and `/blog/ai-workshop-for-hr-teams`; weekly review to decide.

37. Weekly review 2026-12-20 (28 days to 2026-12-20, one week after the consolidation). Education cluster down from 13,803 to 9,313 impressions, weighted position 28.4 to 31.5, clicks 8 to 9 (most of them on `/blog/what-is-claude-for-education`, a student audience). Top 10 on the target page: "סדנת ai לחוקרים באוניברסיטה" (469, 7.5) and "סדנת ai לאוניברסיטאות" (468, 8.0). Top 3: none. Most consolidated queries slipped 3 to 10 positions, and Google still shows the redirected `/blog/ai-workshop-for-faculty-and-teachers` for "סדנת ai לסגל הוראה" (17.3) and "סדנאות בינה מלאכותית לסגל אקדמי" (22.6), so the merge is not yet reindexed. Several course queries ("קורס ai לסגל אקדמי", "סדנת בינה מלאכותית לסגל אקדמי") fell out of the query list entirely, which supports D32: much of this demand was automated. No title changes this week, to keep the 2026-12-27 evaluation clean. Two exact-anchor links added: "הדרכות בינה מלאכותית לסגל אקדמי" from the organizations workshop guide (ranks 10.0 for it) to the faculty page, and "סדנת AI למוסדות אקדמיים" from the lecturers article (ranks 9.3 for it) to the institutions page.
38. Open cannibalization to watch on 2026-12-27: "סדנת ai בהוראה אקדמית" (134, target lecturers at 45.1, best 10.0 on the research article, still after D27), "סדנת ai לדיקנים" (146, target 22.0, best 11.0 on the home page), "סדנת ai למכללות" (198, target 18.7, best 9.0 on `/workshops`). If the research article keeps winning the teaching query, move it to the research row of the target map instead of fighting it.
39. Weekly review 2026-12-27 (28 days to 2026-12-27, two weeks after the consolidation). Totals: 23,231 impressions (27,842 a week earlier), 30 clicks (38), average position 37.9 (33.3). The daily average position was 36 to 41 until 2026-12-17 and 44 to 52 from 2026-12-19, on untouched pages too (`/companies`, `/courses`, the manager and recruiter articles), so the slide is site-wide and not caused by the merge alone. Google's December 2026 core update finished rolling out on 2026-12-18 according to industry reports; the timing matches. Target queries on their target pages, now (last week): "סדנת ai לחוקרים באוניברסיטה" 9.3 (7.5), "סדנת ai לאוניברסיטאות" 10.1 (8.0), "סדנת ai למחקר אקדמי" 18.7 (12.4), "סדנת ai למכללות" 20.9 (18.7), "סדנאות ai לפיתוח מקצועי למרצים" 21.3 (14.6), "סדנת ai לסגל אקדמי" 24.0 (15.7), "סדנת ai למוסדות אקדמיים" 27.2 (24.5), "סדנת ai למרצים" 28.4 (21.7), "הדרכות בינה מלאכותית לסגל אקדמי" 28.5 (17.1), "סדנת ai לדיקנים" 29.6 (22.0), "סדנת ai למנהלי חוגים" 41.2 (35.3). Top 10: one. Top 3: none. Verdicts: D35 (consolidation) not working yet, and Google still reports the two redirected URLs (2,043 and 495 impressions), so the merge is still not reindexed; keep it, no reversal, re-check on 2027-01-10. The two exact-anchor links from 2026-12-20 did not help. D33 (recruiter title test): clicks still 0 and the page fell from 13.5 to 25.5, so the test failed; stop snippet work in this cluster, and consider restoring the earlier title after 2027-01-03 (21-day rule). D38: the lecturers page never used the phrase "הוראה אקדמית" in its body, which explains why other pages win "סדנת ai בהוראה אקדמית"; fixed below.
40. Data correction (2026-12-27): the query lists in the snapshots were an arbitrary sample. The Search Console API sorts by clicks, and with almost no clicks a limit of 250 or 500 rows returned random zero-click rows (140 of 250 queries had 2 impressions or fewer, while queries with 500 impressions were missing). The conclusions in D32 and D37 that queries "fell out of the list" or that demand "was automated" rested on that sample and are withdrawn; zero clicks at positions 8 to 30 are normal. Fixed in `src/lib/analytics.ts`: fetch widely, keep the top rows by impressions (500 queries, 1,000 query and page pairs). Week-over-week query comparisons are reliable from the first snapshot after this deploy.
41. Fixes on 2026-12-27: `/blog/ai-workshop-for-lecturers` now uses "סדנת AI בהוראה אקדמית" in the opening and in a new FAQ; `/topics/ai-in-education` links to it with that exact anchor; `/blog/ai-workshop-for-department-heads` got a FAQ for "סדנת AI לדיקנים ולמנהלי תוכניות לימוד" (the managers course article outranks it for both queries). Re-check on 2027-01-10.

## E. Education cluster queue (plan: `content/education-plan.md`)
The daily article run takes the first open item here once section D has nothing open that the data supports. Each article links to `/topics/ai-in-education`, to `/academia` or `/workshops`, and to at least two cluster articles. Add a link to it from at least one existing cluster page. Teacher and school articles are informational: `src/data/offers.ts` has no schools offer, so never claim school clients or a schools program.

1. ~~השתלמות AI למורים: מה לומדים ואיך בונים השתלמות לצוות בית הספר~~ ✅ `/blog/ai-training-for-teachers`. Focus "השתלמות AI למורים". Sources: claude.com/solutions/teachers, anthropic.com/news/anthropic-teach-for-all, the Iceland national pilot announcement. Link from `/ai-for/teachers`.
2. ~~סדנת AI לראשי חוגים ודיקנים: החלטות, מדיניות ותקציב~~ ✅ `/blog/ai-workshop-for-department-heads` (focus "סדנת AI למנהלי חוגים", the larger query; 25 impressions, position 92.2 on 2026-11-09). Focus "סדנת AI לדיקנים". Data: "סדנת ai למנהלי חוגים" (20 impressions, position 92.3), "סדנת ai לדיקנים" (5, 89.2) on 2026-11-07. Sources: the Anthropic educators report, Claude for Education pages.
3. ~~מה זה Claude for Education ומה מקבל מוסד אקדמי~~ ✅ `/blog/what-is-claude-for-education`. Focus "Claude for Education". Sources: anthropic.com/news/introducing-claude-for-education, anthropic.com/news/advancing-claude-for-education, claude.com/solutions/education.
4. ~~מצב למידה ב-Claude: איך סטודנטים לומדים עם AI בלי לקבל תשובות מוכנות~~ ✅ `/blog/claude-learning-mode`. Focus "מצב למידה ב-Claude". Sources: the Claude for Education announcement, the student report, Claude help center pages on learning mode if reachable.
5. ~~מערך שיעור עם AI: מדריך למורים צעד אחרי צעד~~ ✅ `/blog/ai-lesson-plan`. Focus "מערך שיעור עם AI". Sources: claude.com/solutions/teachers, prompting best practices docs.
6. ~~מדיניות AI לאוניברסיטה ולמכללה: מה כותבים ואיך מיישמים~~ ✅ `/blog/ai-policy-for-universities`. Focus "מדיניות AI למוסד אקדמי". Sources: Anthropic education reports, Claude for Education privacy statements. Link both ways with `/blog/ai-usage-policy-template`.
7. ~~AI בבית הספר: מה מותר להעלות על תלמידים ואיך שומרים על פרטיות~~ ✅ `/blog/student-privacy-and-ai`. Focus "פרטיות תלמידים ו-AI". Sources: claude.com/solutions/teachers, anthropic.com/legal/k12-terms if reachable.
