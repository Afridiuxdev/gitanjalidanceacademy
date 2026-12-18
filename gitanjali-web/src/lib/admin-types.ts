export type LeadStatus = "NEW" | "CONTACTED" | "TRIAL_BOOKED" | "TRIAL_DONE" | "ENROLLED" | "LOST";
export type StyleUpper = "CLASSICAL" | "FREESTYLE";
export type ModeUpper = "HOME" | "ONLINE";
export type LeadIntent = "TRIAL" | "ADMISSION" | "CHOREOGRAPHY" | "WHATSAPP";

export const MODE_LABEL: Record<ModeUpper, string> = { HOME: "At home", ONLINE: "Online" };

export type Lead = {
  id: number;
  name: string;
  phone: string;
  ageGroup: string;
  programId: string | null;
  programName: string | null;
  batchPref: string | null;
  intent: LeadIntent;
  /** General WhatsApp and choreography enquiries may have no style. */
  style: StyleUpper | null;
  mode: ModeUpper | null;
  /** Choreography only. */
  eventType: string | null;
  eventDate: string | null;
  groupSize: string | null;
  eventPlace: string | null;
  status: LeadStatus;
  source: string;
  page: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  followUpOn: string | null;
  notes: string | null;
  submitCount: number;
  /** Paid online with the admission form (admission fee + first month). */
  paidAmount: number | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Paged<T> = { items: T[]; total: number; page: number; size: number };

export type ProgramAdmin = {
  id: string;
  name: string;
  style: StyleUpper;
  summary: string;
  ages: string;
  levels: string[];
  imageUrl: string | null;
  /** Online monthly fee. */
  monthlyFee: number;
  /** Monthly fee at home; null when the class is online only. */
  homeFee: number | null;
  sortOrder: number;
  active: boolean;
};

export type BatchAdmin = {
  id: number;
  programId: string;
  programName: string;
  days: string;
  timeLabel: string;
  groupLabel: string;
  label: string;
  capacity: number;
  enrolled: number;
  seatsLeft: number;
  active: boolean;
};

export type StudentStatus = "ACTIVE" | "PAUSED" | "LEFT";

export type Student = {
  id: number;
  name: string;
  phone: string;
  guardianName: string | null;
  ageGroup: string | null;
  dateOfBirth: string | null;
  programId: string;
  programName: string;
  mode: ModeUpper;
  batchId: number | null;
  batchLabel: string | null;
  joinedOn: string;
  status: StudentStatus;
  monthlyFee: number | null;
  effectiveFee: number | null;
  notes: string | null;
  leadId: number | null;
  attendance30d?: { marked: number; present: number };
  recentAttendance?: { date: string; present: boolean }[];
  feesOutstanding?: number;
  fees?: {
    id: number;
    description: string;
    amount: number;
    status: FeeStatus;
    dueOn: string;
    overdue: boolean;
    paidAt: string | null;
    paidVia: PaidVia | null;
  }[];
};

export type FeeStatus = "DUE" | "PAID" | "WAIVED" | "CANCELLED";
export type PaidVia = "RAZORPAY" | "CASH" | "UPI" | "BANK" | "OTHER";

export type Fee = {
  id: number;
  studentId: number;
  studentName: string;
  phone: string | null;
  programName: string | null;
  kind: "ADMISSION" | "MONTHLY" | "OTHER";
  period: string | null;
  description: string;
  amount: number;
  status: FeeStatus;
  dueOn: string;
  overdue: boolean;
  paidAt: string | null;
  paidVia: PaidVia | null;
  paymentRef: string | null;
  linkUrl: string | null;
  notes: string | null;
};

export type FeeList = {
  items: Fee[];
  summary: { due: number; overdue: number; paid: number; waived: number; count: Record<FeeStatus, number> };
  paymentsEnabled: boolean;
};

export const FEE_STATUSES: { value: FeeStatus; label: string; tone: string }[] = [
  { value: "DUE", label: "Due", tone: "bg-amber-100 text-amber-900" },
  { value: "PAID", label: "Paid", tone: "bg-emerald-100 text-emerald-900" },
  { value: "WAIVED", label: "Waived", tone: "bg-sky-100 text-sky-900" },
  { value: "CANCELLED", label: "Cancelled", tone: "bg-zinc-200 text-zinc-700" },
];

export const PAID_VIA: { value: PaidVia; label: string }[] = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "BANK", label: "Bank transfer" },
  { value: "OTHER", label: "Other" },
  { value: "RAZORPAY", label: "Online (Razorpay)" },
];

export const LEAD_STATUSES: { value: LeadStatus; label: string; tone: string }[] = [
  { value: "NEW", label: "New", tone: "bg-amber-100 text-amber-900" },
  { value: "CONTACTED", label: "Contacted", tone: "bg-sky-100 text-sky-900" },
  { value: "TRIAL_BOOKED", label: "Trial booked", tone: "bg-violet-100 text-violet-900" },
  { value: "TRIAL_DONE", label: "Trial done", tone: "bg-indigo-100 text-indigo-900" },
  { value: "ENROLLED", label: "Enrolled", tone: "bg-emerald-100 text-emerald-900" },
  { value: "LOST", label: "Lost", tone: "bg-zinc-200 text-zinc-700" },
];

export const STUDENT_STATUSES: { value: StudentStatus; label: string; tone: string }[] = [
  { value: "ACTIVE", label: "Active", tone: "bg-emerald-100 text-emerald-900" },
  { value: "PAUSED", label: "Paused", tone: "bg-amber-100 text-amber-900" },
  { value: "LEFT", label: "Left", tone: "bg-zinc-200 text-zinc-700" },
];
