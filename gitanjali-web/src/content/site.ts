/**
 * Site content for Phase 1.
 * Everything here is PLACEHOLDER content. In Phase 3 this moves into the
 * admin CMS (Spring Boot API) and these values become fallbacks.
 */

export type Style = "classical" | "freestyle";

export const academy = {
  name: "Gitanjali Dance Academy",
  shortName: "Gitanjali",
  // TODO(real data): replace with the academy's real details
  phoneDisplay: "+91 90000 00000",
  phoneHref: "tel:+919000000000",
  whatsappNumber: "919000000000", // digits only, with country code
  email: "hello@gitanjalidance.example",
  address: "12 Example Road, Your City 400001",
  mapUrl: "https://maps.google.com/?q=Gitanjali+Dance+Academy",
  hours: "Mon to Sat, 7 am to 9 pm",
  instagram: "https://www.instagram.com/gitanjaliofficial_/",
  youtube: "https://youtube.com/",
};

export type Program = {
  id: string;
  style: Style;
  name: string;
  summary: string;
  ages: string;
  levels: string[];
  monthlyFee: number;
  imageUrl?: string | null;
};

export const programs: Program[] = [
  {
    id: "bharatanatyam",
    style: "classical",
    name: "Bharatanatyam",
    summary:
      "Adavus, hastas and abhinaya in the Pandanallur tradition, taught in small batches so every student is corrected by name.",
    ages: "Ages 5 and up",
    levels: ["Foundation", "Intermediate", "Advanced", "Arangetram preparation"],
    monthlyFee: 2000,
  },
  {
    id: "kathak",
    style: "classical",
    name: "Kathak",
    summary:
      "Tatkaar, chakkars and storytelling from the Lucknow gharana, with live tabla accompaniment once a month.",
    ages: "Ages 6 and up",
    levels: ["Prarambhik", "Praveshika", "Madhyama", "Visharad"],
    monthlyFee: 2000,
  },
  {
    id: "hiphop",
    style: "freestyle",
    name: "Hip-hop",
    summary: "Grooves, foundations, freestyle and choreography. Build your own style, then battle with it.",
    ages: "Ages 8 and up",
    levels: ["Beginner", "Intermediate", "Crew"],
    monthlyFee: 1800,
  },
  {
    id: "contemporary",
    style: "freestyle",
    name: "Contemporary",
    summary: "Floor work, release technique and musicality for dancers who want to move with feeling.",
    ages: "Ages 10 and up",
    levels: ["Beginner", "Intermediate"],
    monthlyFee: 1800,
  },
  {
    id: "bollywood",
    style: "freestyle",
    name: "Bollywood",
    summary: "Film choreography, expressions and stage presence. The class everyone leaves smiling from.",
    ages: "All ages",
    levels: ["Kids", "Teens", "Adults"],
    monthlyFee: 1500,
  },
  {
    id: "zumba",
    style: "freestyle",
    name: "Zumba & dance fitness",
    summary: "An hour of cardio that feels like a party. No dance experience needed.",
    ages: "Adults",
    levels: ["Open level"],
    monthlyFee: 1200,
  },
];

export type Batch = {
  id?: number;
  programId: string;
  days: string;
  time: string;
  group: string;
  seatsLeft: number;
};

export const batches: Batch[] = [
  { programId: "bharatanatyam", days: "Mon, Wed, Fri", time: "5:00 to 6:00 pm", group: "Kids 5 to 9", seatsLeft: 4 },
  { programId: "bharatanatyam", days: "Mon, Wed, Fri", time: "6:15 to 7:30 pm", group: "Teens and adults", seatsLeft: 6 },
  { programId: "bharatanatyam", days: "Sat, Sun", time: "8:00 to 10:00 am", group: "Weekend, all ages", seatsLeft: 2 },
  { programId: "kathak", days: "Tue, Thu", time: "5:00 to 6:15 pm", group: "Kids 6 to 12", seatsLeft: 5 },
  { programId: "kathak", days: "Tue, Thu, Sat", time: "6:30 to 7:45 pm", group: "Teens and adults", seatsLeft: 3 },
  { programId: "hiphop", days: "Mon, Wed", time: "6:00 to 7:00 pm", group: "Kids 8 to 13", seatsLeft: 5 },
  { programId: "hiphop", days: "Tue, Thu", time: "7:30 to 9:00 pm", group: "Teens and adults", seatsLeft: 7 },
  { programId: "contemporary", days: "Sat", time: "4:00 to 6:00 pm", group: "Ages 10 and up", seatsLeft: 6 },
  { programId: "bollywood", days: "Fri, Sun", time: "5:00 to 6:00 pm", group: "Kids and teens", seatsLeft: 8 },
  { programId: "bollywood", days: "Sat", time: "11:00 am to 12:30 pm", group: "Adults", seatsLeft: 9 },
  { programId: "zumba", days: "Mon to Fri", time: "7:00 to 8:00 am", group: "Adults", seatsLeft: 10 },
];

export const fees = {
  admission: 1000,
  trialNote: "Your first class is free. No payment until you decide to join.",
};

export type Teacher = { name: string; role: string; style: Style; bio: string; photo?: string };

export const teachers: Teacher[] = [
  {
    name: "Guru Name Here",
    role: "Founder and Bharatanatyam guru",
    style: "classical",
    bio: "Trained for over two decades under senior gurus and has presented more than forty arangetrams. Replace with the real bio from the admin panel.",
  },
  {
    name: "Kathak Teacher",
    role: "Kathak faculty, Lucknow gharana",
    style: "classical",
    bio: "Visharad in Kathak with a decade of stage work across festivals. Replace with the real bio.",
  },
  {
    name: "Crew Lead",
    role: "Hip-hop and choreography",
    style: "freestyle",
    bio: "Battle dancer and choreographer for college fests and music videos. Replace with the real bio.",
  },
  {
    name: "Fitness Coach",
    role: "Zumba and Bollywood",
    style: "freestyle",
    bio: "Licensed Zumba instructor who has run morning batches for six years. Replace with the real bio.",
  },
];

export type Testimonial = { quote: string; name: string; detail: string; style: Style };

export const testimonials: Testimonial[] = [
  {
    quote:
      "My daughter was shy on stage. After two years here she performed her first solo at the annual day without looking at the wings once.",
    name: "Parent name",
    detail: "Mother of a Bharatanatyam student",
    style: "classical",
  },
  {
    quote:
      "They prepared me properly for my Praveshika exam. Every Saturday we did a full mock with tabla. I passed with distinction.",
    name: "Student name",
    detail: "Kathak student, age 16",
    style: "classical",
  },
  {
    quote: "Came for one trial class, stayed for three years. The crew is family now.",
    name: "Student name",
    detail: "Hip-hop crew member",
    style: "freestyle",
  },
  {
    quote: "The 7 am Zumba batch is the best part of my day. I have lost 6 kg and never missed a Monday.",
    name: "Member name",
    detail: "Zumba member",
    style: "freestyle",
  },
];

export type Faq = { q: string; a: string; style: Style | "both" };

export const faqs: Faq[] = [
  {
    q: "Is the trial class really free?",
    a: "Yes. Pick a batch, come for one full class, and decide afterwards. There is no payment and no obligation.",
    style: "both",
  },
  {
    q: "What should my child wear for the first classical class?",
    a: "A comfortable salwar kameez or practice saree for older students, and a cotton kurta with leggings for children. No ghungroos needed yet.",
    style: "classical",
  },
  {
    q: "Do you prepare students for exams?",
    a: "Yes. We prepare students for recognised Bharatanatyam and Kathak grade exams, with mock exams before every session.",
    style: "classical",
  },
  {
    q: "When can a student do an arangetram?",
    a: "Usually after six to eight years of regular training. The guru decides with the family once the student is ready.",
    style: "classical",
  },
  {
    q: "I have never danced. Can I join?",
    a: "Yes. Every style has a beginner batch, and most of our adult members started with zero experience.",
    style: "freestyle",
  },
  {
    q: "What do I wear?",
    a: "Loose clothes you can move in and clean indoor sneakers. Bring a water bottle.",
    style: "freestyle",
  },
  {
    q: "How do I pay fees?",
    a: "Online by UPI, card or netbanking, or at the studio. You get a receipt on WhatsApp either way.",
    style: "both",
  },
];

export const classicalPath = [
  { title: "Foundation", detail: "Posture, aramandi, basic adavus and the first hastas. About 1 to 2 years." },
  { title: "Intermediate", detail: "Full adavu sets, alarippu, jatiswaram and simple abhinaya. About 2 to 3 years." },
  { title: "Advanced", detail: "Varnam, padams and tillana, with grade exams along the way. About 2 to 3 years." },
  { title: "Arangetram", detail: "A full solo margam on stage, prepared over a year with the guru." },
];

export const freestyleEvents = [
  { name: "Summer showcase", when: "Every May", detail: "Every batch performs on a real stage with lights and sound." },
  { name: "Monthly cypher", when: "Last Saturday", detail: "Open freestyle circle for students. Bring your friends." },
  { name: "Inter-college battles", when: "Through the year", detail: "Our crew trains for and competes in city battles." },
];

export const stats = {
  classical: [
    { value: "18", label: "years of teaching" },
    { value: "40+", label: "arangetrams presented" },
    { value: "600+", label: "students trained" },
  ],
  freestyle: [
    { value: "12", label: "batches a week" },
    { value: "300+", label: "dancers in the crew" },
    { value: "5", label: "styles under one roof" },
  ],
};

export function programsFor(style: Style) {
  return programs.filter((p) => p.style === style);
}

export function programName(id: string) {
  return programs.find((p) => p.id === id)?.name ?? id;
}

export function whatsappLink(message: string, number: string = academy.whatsappNumber) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function rupees(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
