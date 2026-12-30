// Public reference data, checked 2026-12-30. These are independent sources,
// not SohayDesk partners, user accounts, endorsements, or registrations.
export const sources = {
  universities: "https://www.ugc.gov.bd/universities",
  publicUniversities: "https://www.ugc-universities.gov.bd/public-universities",
  privateUniversities: "https://www.ugc-universities.gov.bd/private-universities",
  districts: "https://bangladesh.gov.bd/views/district-list/",
} as const;

export const districtsByDivision = [
  { division: "Barishal", districts: ["Barguna", "Barishal", "Bhola", "Jhalakathi", "Patuakhali", "Pirojpur"] },
  { division: "Chattogram", districts: ["Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla", "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali", "Rangamati"] },
  { division: "Dhaka", districts: ["Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur", "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari", "Shariatpur", "Tangail"] },
  { division: "Khulna", districts: ["Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia", "Magura", "Meherpur", "Narail", "Satkhira"] },
  { division: "Mymensingh", districts: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"] },
  { division: "Rajshahi", districts: ["Bogura", "Chapainawabganj", "Joypurhat", "Naogaon", "Natore", "Pabna", "Rajshahi", "Sirajganj"] },
  { division: "Rangpur", districts: ["Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari", "Panchagarh", "Rangpur", "Thakurgaon"] },
  { division: "Sylhet", districts: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"] },
] as const;

export const districtLocations: string[] = districtsByDivision.flatMap(({ districts }) =>
  districts.map((district) => `${district}, Bangladesh`)
);
export function isBangladeshDistrict(value: unknown): value is string {
  return typeof value === "string" && districtLocations.includes(value);
}

export type CampusKind = "Public" | "Private" | "International" | "Affiliate" | "Proposed";
export type Campus = { name:string; shortName:string; kind:CampusKind; location:string; division:string; category:string; year?:string; wikiUrl:string; url?:string };
import universityRows from "./universities.json";
export const universityListSource = "https://en.wikipedia.org/wiki/List_of_universities_in_Bangladesh";
export const universityDirectory = universityRows as Campus[];
export const campuses = universityDirectory.filter(c => c.kind !== "Affiliate" && c.kind !== "Proposed");

export const campusPhotos = [
  {path:"/images/bangladesh/curzon-hall.jpg",title:"Curzon Hall, University of Dhaka",author:"Aashaa",source:"https://commons.wikimedia.org/wiki/File:Curzon_Hall,_University_of_Dhaka_2023_aerial_view.jpg"},
  {path:"/images/bangladesh/buet-ece.jpg",title:"ECE Building, BUET, Dhaka",author:"ANKAN",source:"https://commons.wikimedia.org/wiki/File:ECE_Building,_BUET_at_winter.jpg"},
  {path:"/images/bangladesh/rajshahi-campus.jpg",title:"University of Rajshahi administration building",author:"Nahid.rajbd",source:"https://commons.wikimedia.org/wiki/File:Rajshahi_University_Admin_Building.jpg"},
  {path:"/images/bangladesh/sau-campus.jpg",title:"Sylhet Agricultural University",author:"NahidSultan",source:"https://commons.wikimedia.org/wiki/File:Sylhet_Agricultural_University_(04).jpg"},
] as const;
export const photoLicense = "https://creativecommons.org/licenses/by-sa/4.0/";

type PublicEvent = {
  id:string; title:string; university:string; location:string; category:"conference";
  start:string; end:string; dateLabel:string; description:string; officialLink:string;
  registrationNote:string; feeNote:string; photo?: typeof campusPhotos[number];
};
export const publicEvents: PublicEvent[] = [
  {id:"icmria-2027",title:"ICMRIA 2027",university:"Daffodil International University",location:"Daffodil Smart City, Savar, Dhaka",category:"conference",start:"2027-01-09",end:"2027-01-10",dateLabel:"9–10 January 2027",description:"Multidisciplinary research and innovation conference, with onsite and online participation.",officialLink:"https://icmria.daffodilvarsity.edu.bd/",registrationNote:"Published registration deadline: 26 December 2026. Ask the organizer about late availability.",feeNote:"Category-dependent; see the official fee schedule."},
  {id:"iciurp-2027",title:"International Conference on Integrated Urban and Regional Planning (ICIURP 2027)",university:"Chittagong University of Engineering and Technology",location:"Department of Urban and Regional Planning, CUET, Chattogram (hybrid)",category:"conference",start:"2027-01-28",end:"2027-01-29",dateLabel:"28–29 January 2027",description:"Academic conference on sustainable, resilient and inclusive urban and regional development.",officialLink:"https://iciurp.cuet.ac.bd/",registrationNote:"Consult the organizer for registration deadlines and attendance options.",feeNote:"Check the organizer's registration page."},
  {id:"medicon-2027",title:"MediCon 2027 — Scientific Conference on Veterinary Medicine",university:"Sylhet Agricultural University",location:"Sylhet Agricultural University, Sylhet",category:"conference",start:"2027-01-29",end:"2027-01-30",dateLabel:"29–30 January 2027",description:"A veterinary medicine research conference organized by SAU's Department of Medicine.",officialLink:"https://medicon.sau.ac.bd/",registrationNote:"Early-bird: 22–31 December 2026; regular: 1–5 January 2027.",feeNote:"Local listed fees vary by category and period (BDT 1,000–3,000). Verify eligibility on the official page.",photo:campusPhotos[3]},
  {id:"dueic-2027",title:"DU Economics International Conference (DUEIC) 2027",university:"University of Dhaka",location:"University of Dhaka, Bangladesh",category:"conference",start:"2027-01-31",end:"2027-02-01",dateLabel:"31 January–1 February 2027",description:"Economics research and policy dialogue on growth, equity and economic governance.",officialLink:"https://econduconference.du.ac.bd/",registrationNote:"Consult the organizer for the participant registration process.",feeNote:"Check official registration details.",photo:campusPhotos[0]},
  {id:"aub-2027",title:"National Conference on Higher Education in Bangladesh: Potentials and Challenges",university:"Asian University of Bangladesh",location:"AUB permanent campus, Ashulia, Dhaka",category:"conference",start:"2027-02-05",end:"2027-02-06",dateLabel:"5–6 February 2027",description:"Research conference covering higher education, quality assurance, policy and employability.",officialLink:"https://aub.ac.bd/notice-details/282",registrationNote:"Abstract deadline: 31 December 2026; full paper/slides: 15 January 2027.",feeNote:"The organizer announces free registration for its 31st anniversary."},
];

export function bangladeshDate(now = new Date()): string {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone:"Asia/Dhaka", year:"numeric",month:"2-digit",day:"2-digit" }).formatToParts(now);
  const get = (t:string) => p.find(x => x.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function upcomingPublicEvents(now = new Date()) {
  const today = bangladeshDate(now);
  return publicEvents.filter(e => e.end >= today).sort((a,b) => a.start.localeCompare(b.start));
}

export const learningResources = [
  {name:"Muktopaath (মুক্তপাঠ)",provider:"a2i",description:"Bengali-language learning platform with professional and vocational courses.",url:"https://muktopaath.gov.bd/",source:"https://marketplace.a2i.gov.bd/productShow/4"},
  {name:"National Skills Portal",provider:"National Skills Development Authority (NSDA)",description:"Discover registered training providers, skills standards, assessments and training materials.",url:"https://www.skillsportal.gov.bd/",source:"https://www.skillsportal.gov.bd/"},
] as const;
