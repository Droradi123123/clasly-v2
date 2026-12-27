# Lectures cluster plan: one page per query

Owner request (2026-12-24): grow the audience for lectures and make the lecture pages reach people organically on Google.
The daily article run, the weekly review and the SEO agent read this file before touching a lecture page. No traffic numbers here: the repo is public.

## 1. What was wrong (Search Console, 28 days to 2026-12-24)

- `/lectures` sat far down for its own queries, while four or five of our pages competed for the same lecture queries.
- Lecture articles had only 1 to 4 internal links each, and some anchors were loose ("הרצאה לעובדים", "הרצאה להנהלה").
- `/lectures` never used the word "מרצה", although people search for a speaker as often as for a lecture.

## 2. Target map

Each query has one target page. Every other page that mentions the topic links to the target with the exact anchor.

| Query family | Target page | Exact anchor |
|---|---|---|
| הרצאה על בינה מלאכותית, הרצאת AI לארגונים, הרצאת AI לחברות, מרצה AI לארגונים, מרצה בינה מלאכותית | `/lectures` | הרצאה על בינה מלאכותית / הרצאת AI לארגונים |
| הרצאת בינה מלאכותית לעובדים | `/blog/ai-lecture-for-employees-what-to-include` | הרצאת בינה מלאכותית לעובדים |
| הרצאת בינה מלאכותית למנהלים, הרצאת AI למנהלים, הרצאה להנהלה | `/blog/ai-lecture-for-senior-management` | הרצאת בינה מלאכותית למנהלים |
| הרצאה על AI לכנס | `/blog/ai-lecture-for-conferences-mistakes` | הרצאה על AI לכנס |
| הרצאת AI לכנס מכירות, הרצאה לאירוע חברה | `/blog/ai-lecture-for-sales-conference` | הרצאת AI לכנס מכירות |
| הרצאת AI ליזמים, הרצאת AI לסטארטאפים | `/blog/ai-lecture-for-entrepreneurs` | הרצאת AI ליזמים |
| הרצאת AI למגייסים, הרצאות למגייסים, מרצה לבינה מלאכותית בגיוס | `/blog/ai-lecture-for-recruiters` | הרצאת AI למגייסים |
| איך בוחרים מרצה בינה מלאכותית | `/blog/how-to-choose-an-ai-speaker` | איך בוחרים מרצה בינה מלאכותית |
| הרצאת העשרה על בינה מלאכותית, הרצאת העשרה לעובדים על AI | `/blog/ai-enrichment-lecture-for-employees` | הרצאת העשרה על בינה מלאכותית |
| יום עיון AI לעובדים | `/blog/ai-day-for-employees` | יום עיון AI לעובדים |

Pages that rank for a lecture query but are not its target (`/companies`, `/team`, `/blog/ai-workshop-for-managers`, `/blog/ai-course-for-managers`, `/blog/ai-course-for-employees-sample-syllabus`, `/blog/ai-training-for-recruiters`) keep their own focus phrase and link to the target.

## 3. Rules

1. No new article may target a query that the map already assigns. A new angle goes into the target page as a section.
2. A new lecture article is allowed only for a new audience (a profession or an event type), with its own focus phrase "הרצאת AI ל<קהל>". The queue is in section B of `content/keywords.md`. Add the article to the map and to the guides list of `/lectures` in `src/data/offers.ts`.
3. Every lecture article links to `/lectures` and to at least two other lecture articles, with the exact anchors above.
4. Facts about the lecture (45, 60 or 90 minutes, 15 participants and up, a 20-minute preparation call, in person or Zoom) come only from `src/data/offers.ts`.
5. No redirects or merged pages in this cluster before the academia consolidation is evaluated (2026-12-27). If two pages still compete for one query 28 days after 2026-12-24, merge the weaker into the target.

## 4. Done on 2026-12-24

- `/lectures`: title now carries "מרצה AI", a section on who the speakers are (by role), a four-step booking section, three FAQ entries, and three more audience guides (sales conference, entrepreneurs, recruiters).
- 21 internal links with exact anchors across 17 pages, including `/team` to `/lectures`.
- The AI agents hub said a lecture lasts "an hour to two hours". Fixed to 45 to 90 minutes, per `offers.ts`.

## 5. What content alone will not do

Commercial queries on `/lectures` need links from other sites: event pages of conferences and organizations where a lecture was given, and speaker directories. This is the owner's part. A short video clip and a list of lecture topics on `/lectures` would also help visitors who search for a speaker; both need material from the owner.

## 6. Evaluate

- 2027-01-07 (14 days): positions of the map's queries, and which page Google picks for each.
- 2027-01-21 (28 days): decide on merges per rule 5.
