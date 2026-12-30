# Bangladesh public reference data and image credits

Snapshot checked: **30 December 2026**. Public reference data is distinct from user-generated database records, actual platform metrics and partnership claims. Every external provider/organizer is independent of SohayDesk unless a separately documented relationship exists.

## Location and universities

- Bangladesh National Portal — [district list](https://bangladesh.gov.bd/views/district-list/): 8 divisions, 64 districts.
- University Grants Commission Bangladesh — [public universities](https://www.ugc-universities.gov.bd/public-universities), [private universities](https://www.ugc-universities.gov.bd/private-universities), [university directory](https://www.ugc.gov.bd/universities).
- [List of universities in Bangladesh](https://en.wikipedia.org/wiki/List_of_universities_in_Bangladesh), extracted table snapshot on 30 December 2026, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The 190 distinct rows in `src/data/universities.json` preserve all institution rows: 63 public, 108 private, 2 international, 13 affiliate colleges, and 4 proposed institutions. Counts are of the source list—not claims of current operation, accreditation or UGC approval. Listed website links are taken from the table (UAP uses its official HTTPS main site). Missing websites have a reference link only. Proposed institutions and affiliate colleges are not selectable university affiliations.

## Public event announcements

| Official organizer source | Announced event dates |
| --- | --- |
| [Daffodil International University — ICMRIA 2027](https://icmria.daffodilvarsity.edu.bd/) | 9–10 Jan 2027 |
| [CUET — ICIURP 2027](https://iciurp.cuet.ac.bd/) | 28–29 Jan 2027 |
| [Sylhet Agricultural University — MediCon 2027](https://medicon.sau.ac.bd/) | 29–30 Jan 2027 |
| [University of Dhaka — DUEIC 2027](https://econduconference.du.ac.bd/) | 31 Jan–1 Feb 2027 |
| [Asian University of Bangladesh — National Conference on Higher Education](https://aub.ac.bd/notice-details/282) | 5–6 Feb 2027 |

Dates and registration notes are a snapshot, not a guarantee of future availability. External events do not create SohayDesk registrations. No capacity, claimed attendance, unannounced pricing or sponsor statistics were filled in. Confirm details on official websites. Past announcements automatically hide from the upcoming list using the Asia/Dhaka calendar.

## Learning

- [Muktopaath](https://muktopaath.gov.bd/) — [a2i description](https://marketplace.a2i.gov.bd/productShow/4).
- [National Skills Portal](https://www.skillsportal.gov.bd/) — National Skills Development Authority.

Course schedules, certificates, durations and prices depend on the providers. No self-issued or auto-verified provider certificate.

## Included real Bangladesh photographs

Campus JPEG files are bundled locally. The UAP photo was resized and recompressed for the site. Images show the named campuses, not specific events or platform participants. They may be resized/cropped in the UI; filenames were changed for local use. All are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); attribution and source links are visible beside the photographs.

| Local file | Subject | Photographer and original file |
| --- | --- | --- |
| `public/images/bangladesh/curzon-hall.jpg` | Curzon Hall, University of Dhaka | [Aashaa — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Curzon_Hall,_University_of_Dhaka_2023_aerial_view.jpg) |
| `public/images/bangladesh/buet-ece.jpg` | BUET ECE Building | [ANKAN — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ECE_Building,_BUET_at_winter.jpg) |
| `public/images/bangladesh/rajshahi-campus.jpg` | Rajshahi University administration building | [Nahid.rajbd — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rajshahi_University_Admin_Building.jpg) |
| `public/images/bangladesh/uap-campus.jpg` | UAP Dhaka campus (19 December 2017) | [Aashaa — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:UAP_Dhaka_Campus.jpg) |
| `public/images/bangladesh/sau-campus.jpg` | Sylhet Agricultural University | [NahidSultan — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sylhet_Agricultural_University_(04).jpg) |

No stock headshot represents a person. A member's submitted avatar is optional; otherwise an initial or neutral icon is displayed.

## Keeping the data trustworthy

- Recheck source URLs, dates, registration status and fees before updates.
- Modify `src/data/bangladesh.ts` and the associated source links only after verifying official notices. Keep an explicit checked date.
- Do not invent user profiles, jobs, endorsements, scholarship amounts, attendance, awards, or provider partnerships to fill an empty screen.
- New community information is submitted by actual account holders; accounts/affiliation and self-reported skills still require verification processes. Admin-approved content is not automatically an independent external fact.
- Audit older databases using the read-only legacy audit script. Review linked records before migration.

## UAP priority campus
- [Official news and notices](https://uap-bd.edu/news-events.php) and [registration notice](https://uap-bd.edu/news-events/RegDeadline-fall26.php).
- [International moot court result](https://uap-bd.edu/news-events/24122026a.php), [BNC conference participation](https://uap-bd.edu/news-events/24122026b.php), [UAP Career Fair](https://uap-bd.edu/news-events/News-Career_Fair_2026.php), [DSW certificate ceremony](https://uap-bd.edu/news-events/News-Certificate_Giving_Ceremony.php), [BBA industrial visit](https://uap-bd.edu/news-events/01122026a.php), [SmartPLS workshop](https://uap-bd.edu/news-events/25112026a.php).
- [CSE Cyber Security Club events](https://cybersecurity.uap-bd.edu/events.php) and [CSE alumni events](https://cseaa.uap-bd.edu/events).
- All ten updates are linked in `src/data/uap.ts`; article publication and underlying event dates may differ. Past events are historical and never presented as open registrations. No independently confirmed upcoming UAP event was added to this snapshot. Official portals are linked; no credentials are collected by SohayDesk for external portals.

## Event providers (optional)
- [SerpApi Google Events](https://serpapi.com/google-events-api). The engine currently documents US/English mobile results; requests use explicit Bangladesh/Dhaka search terms and require local address evidence. Coverage is not guaranteed.
- [Codeforces API](https://codeforces.com/apiHelp/methods#contest.list), upcoming public contests only. These are global online events, not claimed to be Bangladesh events.
- Results go to a separate private PostgreSQL cache. Admin review is required before publication. Dates lacking an explicit year require administrator verification, and approved cached listings expire after 21 days without a fresh source sighting. No provider response samples are seeded into the application.
