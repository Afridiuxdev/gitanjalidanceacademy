/**
 * Built-in site content. The live values come from the admin CMS (Spring Boot API);
 * these are the fallbacks used when the API is not configured or not reachable.
 *
 * Gitanjali is one teacher, Geeta, with no studio: she visits homes across Chennai to teach
 * children, teaches everyone else live on video call, and choreographs weddings, events,
 * schools and colleges.
 */

export type Style = "classical" | "freestyle";
export type ClassMode = "home" | "online";

export const academy = {
  name: "Gitanjali Dance Academy",
  shortName: "Gitanjali",
  teacher: "Geeta",
  phoneDisplay: "+91 98405 44383",
  phoneHref: "tel:+919840544383",
  whatsappNumber: "919840544383", // digits only, with country code
  email: "hello@gitanjalidance.example",
  city: "Chennai",
  /** Neighbourhoods Geeta visits for home classes. Empty: "across Chennai". */
  homeAreas: [] as string[],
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
  /** Monthly fee for live video-call classes. */
  monthlyFee: number;
  /** Monthly fee when Geeta teaches at home. null: online only. */
  homeFee: number | null;
  imageUrl?: string | null;
};

export const programs: Program[] = [
  {
    id: "bharatanatyam",
    style: "classical",
    name: "Bharatanatyam",
    summary:
      "Adavus, hastas and abhinaya in the Pandanallur tradition, taught one student or one small group at a time, so every mistake is corrected by name.",
    ages: "Ages 5 and up",
    levels: ["Foundation", "Intermediate", "Advanced", "Arangetram preparation"],
    monthlyFee: 2000,
    homeFee: 3000,
  },
  {
    id: "kathak",
    style: "classical",
    name: "Kathak",
    summary:
      "Tatkaar, chakkars and storytelling from the Lucknow gharana, counted out bol by bol until the footwork is clean.",
    ages: "Ages 6 and up",
    levels: ["Prarambhik", "Praveshika", "Madhyama", "Visharad"],
    monthlyFee: 2000,
    homeFee: 3000,
  },
  {
    id: "hiphop",
    style: "freestyle",
    name: "Hip-hop",
    summary: "Grooves, foundations, freestyle and choreography. Build your own style, then battle with it.",
    ages: "Ages 8 and up",
    levels: ["Beginner", "Intermediate", "Advanced"],
    monthlyFee: 1800,
    homeFee: 2800,
  },
  {
    id: "contemporary",
    style: "freestyle",
    name: "Contemporary",
    summary: "Floor work, release technique and musicality for dancers who want to move with feeling.",
    ages: "Ages 10 and up",
    levels: ["Beginner", "Intermediate"],
    monthlyFee: 1800,
    homeFee: 2800,
  },
  {
    id: "bollywood",
    style: "freestyle",
    name: "Bollywood",
    summary: "Film choreography, expressions and stage presence. The class everyone leaves smiling from.",
    ages: "All ages",
    levels: ["Kids", "Teens", "Adults"],
    monthlyFee: 1500,
    homeFee: 2500,
  },
  {
    id: "zumba",
    style: "freestyle",
    name: "Zumba & dance fitness",
    summary:
      "Forty-five minutes of cardio that feels like a party, live on video call from your living room. No dance experience needed.",
    ages: "Adults",
    levels: ["Open level"],
    monthlyFee: 1200,
    homeFee: null,
  },
];

/** Times a family can ask for. Geeta fixes the slot with them on WhatsApp. */
export const preferredTimes = ["Weekday mornings", "Weekday evenings", "Weekend mornings", "Weekend evenings"];

export const fees = {
  admission: 1000,
  trialNote: "Your first class is free. No payment until you decide to join.",
};

/** How the two kinds of class work, shown on both landing pages. */
export const classModes = {
  home: {
    title: "At your home",
    who: "For children",
    points: [
      "Geeta comes to your home at a fixed time each week.",
      "Siblings or friends from the same building can share the class.",
      "All you need is a clear patch of floor.",
    ],
  },
  online: {
    title: "On video call",
    who: "For every age, anywhere",
    points: [
      "A live class on Google Meet or WhatsApp video, never a recording.",
      "Geeta watches and corrects you as you dance.",
      "Prop the phone or laptop where your feet are in view.",
    ],
  },
};

export const choreography = [
  {
    id: "wedding",
    title: "Weddings and sangeet",
    detail:
      "Couple entries, family numbers and a full sangeet set. Geeta teaches the steps at your home or on video call, so relatives in other cities can learn too.",
  },
  {
    id: "event",
    title: "Events and functions",
    detail: "Birthdays, anniversaries, society and corporate events. One song or a full programme, set to your music.",
  },
  {
    id: "school",
    title: "Schools",
    detail: "Annual day, independence day and inter-school competitions. Classical, folk or film, for any class size.",
  },
  {
    id: "college",
    title: "Colleges",
    detail: "Culturals, fest competitions and flash mobs, with formations that read well from the back of an auditorium.",
  },
];

export type Testimonial = { quote: string; name: string; detail: string; style: Style };

function samples(style: Style, entries: [string, string][]): Testimonial[] {
  return entries.map(([detail, quote]) => ({ style, name: "Sample review", detail, quote }));
}

export const testimonials: Testimonial[] = [
  {
    quote:
      "My daughter was shy on stage. After two years with Geeta she performed her first solo at the annual day without looking at the wings once.",
    name: "Parent name",
    detail: "Mother of a Bharatanatyam student",
    style: "classical",
  },
  {
    quote:
      "Geeta prepared me for my Praveshika exam over video calls, with a full mock every Saturday. I passed with distinction.",
    name: "Student name",
    detail: "Kathak student, age 16",
    style: "classical",
  },
  {
    quote: "Geeta comes home twice a week and my son now choreographs his own routines for every family function.",
    name: "Parent name",
    detail: "Parent of a hip-hop student, age 10",
    style: "freestyle",
  },
  {
    quote: "Morning Zumba on video call is the best part of my day. I have lost 6 kg without leaving the house.",
    name: "Member name",
    detail: "Zumba member",
    style: "freestyle",
  },
  ...samples("classical", [
    ["Bharatanatyam beginner", "I used to watch my feet through every adavu. Geeta taught me to count the beats aloud, and now I can look up."],
    ["Parent of a Kathak student", "After class my daughter pulls a chair up for me and teaches me the rhythm she just learned."],
    ["Returning student", "I came back to dance after ten years. We started slowly, and I was surprised by how much I remembered."],
    ["Online Kathak student", "Geeta helped me find a spot to focus on during turns. I can finish a chakkar facing the right way now."],
    ["Parent of a young dancer", "My son’s favourite part is telling a story with his hands. He makes us guess the animals at dinner."],
    ["Bharatanatyam student", "We spent a whole lesson on one expression. I finally understood how a glance could change the meaning of a line."],
  ]),
  ...samples("freestyle", [
    ["Hip-hop beginner", "Geeta slowed the track down so I could catch the footwork. By the end of class I could dance the chorus at full speed."],
    ["Wedding choreography", "Our cousins rehearsed from three different cities. When we met for the sangeet, everyone knew where to stand and when to turn."],
    ["Contemporary student", "I was nervous about floor work. We practised getting down and back up until it felt like one movement."],
    ["Parent of a young dancer", "My daughter picked her favourite song and got to make up the last eight counts herself."],
    ["Bollywood student", "I joined to learn one song for a family party. Now my sister and I practise together every Sunday."],
    ["Online dance student", "I only have a small space beside my desk. Geeta showed me how to change the travelling steps so I could still do the whole routine."],
  ]),
];

export function reviewCards(reviews: Testimonial[], style: Style) {
  const cards = reviews.filter((review) => review.style === style);
  // Fill spare slots with examples, keeping the original two seed quotes last
  // because the CMS may have slightly different versions of them.
  const examples = testimonials.filter((review) => review.style === style);
  for (const example of [...examples.slice(2), ...examples.slice(0, 2)]) {
    if (cards.length >= 8) break;
    if (!cards.some((card) => card.quote === example.quote || card.detail === example.detail)) {
      cards.push(example);
    }
  }
  return cards.slice(0, 8).map((card) =>
    /^(Parent|Student|Member) name$/.test(card.name) ? { ...card, name: "Sample review" } : card
  );
}

export type Faq = { q: string; a: string; style: Style | "both" };

export const faqs: Faq[] = [
  {
    q: "Is the trial class really free?",
    a: "Yes. Geeta takes one full class at your home or on video call, and you decide afterwards. There is no payment and no obligation.",
    style: "both",
  },
  {
    q: "Do you come to our home?",
    a: "For children, yes. Geeta visits homes across Chennai. Siblings or neighbours can share the class. Adults and students outside Chennai learn on video call.",
    style: "both",
  },
  {
    q: "How do online classes work?",
    a: "A live video call on Google Meet or WhatsApp at a fixed time each week. Keep a clear patch of floor and the phone or laptop where Geeta can see your feet.",
    style: "both",
  },
  {
    q: "What should my child wear for the first classical class?",
    a: "A comfortable salwar kameez or practice saree for older students, and a cotton kurta with leggings for children. No ghungroos needed yet.",
    style: "classical",
  },
  {
    q: "Do you prepare students for exams?",
    a: "Yes. Geeta prepares students for recognised Bharatanatyam and Kathak grade exams, with mock exams before every session.",
    style: "classical",
  },
  {
    q: "When can a student do an arangetram?",
    a: "Usually after six to eight years of regular training. Geeta decides with the family once the student is ready.",
    style: "classical",
  },
  {
    q: "I have never danced. Can I join?",
    a: "Yes. Every style starts from the basics, and most adults who join online started with zero experience.",
    style: "freestyle",
  },
  {
    q: "What do I wear?",
    a: "Loose clothes you can move in. Socks or bare feet indoors, and keep a water bottle close.",
    style: "freestyle",
  },
  {
    q: "Do you choreograph weddings and events?",
    a: "Yes. Sangeet and wedding dances, school annual days, college fests and corporate events. Send the date and group size and Geeta will reply with a plan and a price.",
    style: "both",
  },
  {
    q: "How do I pay fees?",
    a: "Online by UPI, card or netbanking, or by UPI to Geeta directly. You get a receipt on WhatsApp either way.",
    style: "both",
  },
];

export const classicalPath = [
  { title: "Foundation", detail: "Posture, aramandi, basic adavus and the first hastas. About 1 to 2 years." },
  { title: "Intermediate", detail: "Full adavu sets, alarippu, jatiswaram and simple abhinaya. About 2 to 3 years." },
  { title: "Advanced", detail: "Varnam, padams and tillana, with grade exams along the way. About 2 to 3 years." },
  { title: "Arangetram", detail: "A full solo margam on stage, prepared over a year with Geeta." },
];

export const stats = {
  classical: [
    { value: "BA & MA", label: "in Bharatanatyam, University of Madras" },
    { value: "Home", label: "classes for children across Chennai" },
    { value: "Live", label: "video-call classes for every age" },
  ],
  freestyle: [
    { value: "6", label: "styles, one teacher" },
    { value: "Home", label: "classes for kids across Chennai" },
    { value: "Live", label: "video-call classes for every age" },
  ],
};

/** "home visits across Chennai" or "home visits in Adyar, Besant Nagar and Thiruvanmiyur". */
export function serviceArea(a: { city: string; homeAreas: string[] }) {
  const areas = a.homeAreas.filter(Boolean);
  if (areas.length === 0) return `across ${a.city}`;
  if (areas.length === 1) return `in ${areas[0]}, ${a.city}`;
  return `in ${areas.slice(0, -1).join(", ")} and ${areas[areas.length - 1]}`;
}

export function whatsappLink(message: string, number: string = academy.whatsappNumber) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function rupees(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}
