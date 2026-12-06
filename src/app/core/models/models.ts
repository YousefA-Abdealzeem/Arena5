export type UserRole = 'user' | 'owner' | 'admin';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  governorate?: string;
  city?: string;
  position?: string;
  level?: string;
  points: number;
  noShowCount: number;
  status: 'active' | 'blocked';
}

export interface Governorate { id: string; name: string; cities: string[]; active: boolean; }

export type FieldStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Field {
  id: string;
  ownerId: string;
  name: string;
  governorate: string;
  city: string;
  address: string;
  phone: string;
  size: '5x5' | '6x6' | '7x7' | '11x11';
  surface: string;
  features: string[];
  priceDay: number;
  priceNight: number;
  nightFrom: number;      // الساعة اللي يبدأ منها السعر المسائي
  openHour: number;
  closeHour: number;      // 24 = منتصف الليل
  cancelHours: number;
  status: FieldStatus;
  verified: boolean;
  featured: boolean;
  rating: number;
  reviewsCount: number;
  color: string;          // لون بديل للصورة
  closedSlots: string[];  // "YYYY-MM-DD|hour" ساعات مقفولة للصيانة
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'noshow';

export type PaymentMethodId = 'vodafone' | 'instapay' | 'fawry';
/** under_review = بانتظار مراجعة التحويل ، verified = اتأكد ، rejected = مرفوض ، refunded = اتردّ */
export type PaymentStatus = 'under_review' | 'verified' | 'rejected' | 'refunded';

export interface Payment {
  method: PaymentMethodId;
  amount: number;
  senderPhone: string;          // الرقم اللي حوّل منه اللاعب
  reference: string;            // رقم العملية / المرجع
  receiptName: string | null;   // اسم صورة الإيصال (الرفع الفعلي بعد ربط الباك إند)
  status: PaymentStatus;
  paidAt: string;               // ISO
}

export interface Booking {
  id: string;
  fieldId: string;
  userId: string;
  userName: string;
  phone: string;
  date: string;
  startHour: number;
  hours: number;
  total: number;
  extras: string[];
  source: 'online' | 'phone';
  status: BookingStatus;
  createdAt: string;
  payment?: Payment;            // بيانات الدفع المسبق (الحجوزات التليفونية مفيهاش)
}

export interface MatchPlayer { userId: string; name: string; }

export interface Match {
  id: string;
  fieldId: string;
  creatorId: string;
  creatorName: string;
  date: string;
  startHour: number;
  hours: number;
  needed: number;
  level: string;
  pricePerPlayer: number;
  players: MatchPlayer[];
  status: 'open' | 'full' | 'cancelled';
  note?: string;
}

export interface Fixture {
  id: string; round: string; teamA: string; teamB: string;
  scoreA: number | null; scoreB: number | null;
}

export interface Tournament {
  id: string;
  fieldId: string;
  organizerId: string;
  name: string;
  startDate: string;
  fee: number;
  prize: string;
  maxTeams: number;
  teams: { id: string; name: string; captain: string }[];
  status: 'registration' | 'ongoing' | 'finished';
  fixtures: Fixture[];
}

export interface Team {
  id: string; name: string; ownerId: string;
  members: { name: string; position: string }[];
}

export interface Offer {
  id: string; fieldId: string; title: string; discountPercent: number;
  fromHour: number; toHour: number; days: string; active: boolean;
}

export interface Review {
  id: string; fieldId: string; userId: string; userName: string;
  rating: number; comment: string; date: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Complaint {
  id: string; fromName: string; fieldId: string; subject: string;
  body: string; date: string; status: 'open' | 'resolved'; reply?: string;
}

export interface Staff {
  id: string; ownerId: string; name: string; phone: string;
  role: 'مشرف' | 'محاسب'; active: boolean;
}

export interface Payout {
  id: string; ownerId: string; amount: number; date: string;
  method: string; status: 'pending' | 'paid';
}

export interface Promotion {
  id: string; title: string; type: 'ad' | 'featured';
  advertiser: string; price: number; from: string; to: string; active: boolean;
}

export interface Settings {
  commissionPerBooking: number;
  freeMonths: number;
  defaultCancelHours: number;
  maxNoShow: number;
}

export interface VerificationDoc {
  type: string; fileName: string | null; status: 'missing' | 'pending' | 'approved';
}

export interface Db {
  users: User[];
  governorates: Governorate[];
  fields: Field[];
  bookings: Booking[];
  matches: Match[];
  tournaments: Tournament[];
  teams: Team[];
  offers: Offer[];
  reviews: Review[];
  complaints: Complaint[];
  staff: Staff[];
  payouts: Payout[];
  promotions: Promotion[];
  settings: Settings;
  verification: Record<string, VerificationDoc[]>;
}