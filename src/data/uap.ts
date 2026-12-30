// Verified from university/department pages on 30 December 2026.
// Dates below describe the actual event, not the date an article was retrieved.
export const uapPhoto = {path:"/images/bangladesh/uap-campus.jpg",title:"University of Asia Pacific, Dhaka campus (2017)",author:"Aashaa",source:"https://commons.wikimedia.org/wiki/File:UAP_Dhaka_Campus.jpg"} as const;
export const uapLinks = [
  {title:"University website",url:"https://uap-bd.edu/",description:"University information"},
  {title:"News, notices and events",url:"https://uap-bd.edu/news-events.php",description:"Official campus updates"},
  {title:"UCAM student portal",url:"https://ucam.uap-bd.edu/",description:"Student login and academic services"},
  {title:"Academic calendar",url:"https://uap-bd.edu/AcademicCalendar.php",description:"Semester schedules"},
  {title:"Admissions",url:"https://admission.uap-bd.edu/Admission/Home",description:"Admissions portal"},
  {title:"Library catalogue (OPAC)",url:"http://library.uap-bd.edu/",description:"Library resources"},
  {title:"CSE department",url:"https://cse.uap-bd.edu/",description:"Department announcements"},
  {title:"CSE alumni association",url:"https://cseaa.uap-bd.edu/events",description:"Alumni events"},
  {title:"Cyber Security Club",url:"https://cybersecurity.uap-bd.edu/events.php",description:"Club workshops and events"},
  {title:"Department of Law",url:"https://www.lhr.uap-bd.edu/activities.php",description:"Department activities"},
  {title:"University newsletter",url:"https://uap-bd.edu/news_letter.php",description:"Campus coverage"},
] as const;
export type UapUpdate = {id:string;title:string;kind:"Notice"|"News"|"Past event";dateLabel:string;description:string;url:string};
export const uapUpdates: UapUpdate[] = [
  {id:"registration-fall26",title:"Fall 2026 registration and payment deadlines",kind:"Notice",dateLabel:"Current notice · checked 30 Dec 2026",description:"Read the university's official schedule for registration and installment deadlines.",url:"https://uap-bd.edu/news-events/RegDeadline-fall26.php"},
  {id:"winter26",title:"Winter vacation notice",kind:"Notice",dateLabel:"2026 · checked 30 Dec",description:"Consult the official holiday notice for applicable dates and instructions.",url:"https://uap-bd.edu/notice/wintervacation26.pdf"},
  {id:"moot26",title:"UAP team succeeds at international moot court",kind:"News",dateLabel:"10–12 Dec 2026",description:"UAP placed fourth overall and second in the applicant memorial category at BRAC University's competition.",url:"https://uap-bd.edu/news-events/24122026a.php"},
  {id:"bnc26",title:"English Department represented at BNC 2026",kind:"News",dateLabel:"4–5 Dec 2026",description:"UAP faculty, students and alumni contributed to an academic conference hosted by Daffodil International University.",url:"https://uap-bd.edu/news-events/24122026b.php"},
  {id:"nextgen26",title:"NextGen IT Leaders: mentorship and career roadmap",kind:"Past event",dateLabel:"4 Dec 2026",description:"Completed career workshop listed by the CSE Cyber Security Club.",url:"https://cybersecurity.uap-bd.edu/events.php"},
  {id:"career26",title:"UAP Career Fair 2026",kind:"Past event",dateLabel:"2–3 Nov 2026",description:"The Directorate of Students’ Welfare partnered with BD Jobs Live on a two-day career fair at UAP Plaza.",url:"https://uap-bd.edu/news-events/News-Career_Fair_2026.php"},
  {id:"certificate26",title:"DSW certificate giving ceremony",kind:"Past event",dateLabel:"1 Nov 2026",description:"Outgoing central club members and university volunteers were recognised at the UAP Auditorium.",url:"https://uap-bd.edu/news-events/News-Certificate_Giving_Ceremony.php"},
  {id:"industry26",title:"BBA industrial visit to TIC Manufacturing",kind:"Past event",dateLabel:"31 Oct 2026",description:"Business Administration students visited TIC Manufacturing (Bangladesh) as part of their operations coursework.",url:"https://uap-bd.edu/news-events/01122026a.php"},
  {id:"csefair26",title:"UAP CSE Career Workshop & Job Fair",kind:"Past event",dateLabel:"11 Oct 2026",description:"Career programme listed in the CSE Alumni Association's archive.",url:"https://cseaa.uap-bd.edu/events"},
  {id:"smartpls26",title:"Hands-on SmartPLS research workshop",kind:"Past event",dateLabel:"1–3 Oct 2026",description:"Three-day Department of Business Administration workshop held at DSE Tower in Dhaka.",url:"https://uap-bd.edu/news-events/25112026a.php"},
];
