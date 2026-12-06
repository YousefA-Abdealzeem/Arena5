import { Db, Booking, PaymentMethodId } from '../models/models';

export function ymd(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

const PAY_IDS: PaymentMethodId[] = ['vodafone', 'instapay', 'fawry'];

function bk(i: number, fieldId: string, off: number, h: number, hrs: number, name: string,
            source: 'online' | 'phone', status: Booking['status'], price: number): Booking {
  const total = price * hrs;
  const b: Booking = {
    id: 'b' + i, fieldId, userId: source === 'online' ? 'u1' : 'ext', userName: name,
    phone: '0100000' + (1000 + i), date: ymd(off), startHour: h, hours: hrs,
    total, extras: [],
    source, status, createdAt: ymd(off - 2),
  };
  // الحجوزات الأونلاين مدفوعة مسبقًا: بتتراجع من صاحب الملعب قبل التأكيد
  if (source === 'online') {
    b.payment = {
      method: PAY_IDS[i % 3],
      amount: total,
      senderPhone: b.phone,
      reference: String(700000 + i * 137),
      receiptName: null,
      status: status === 'pending' ? 'under_review' : status === 'cancelled' ? 'refunded' : 'verified',
      paidAt: new Date(ymd(off - 2) + 'T12:00:00').toISOString(),
    };
  }
  return b;
}

export function buildSeed(): Db {
  return {
    users: [
      { id: 'u1', name: 'أحمد اللاعب', phone: '01000000001', email: 'user@goalna.com', role: 'user', governorate: 'أسيوط', city: 'أسيوط', position: 'مهاجم', level: 'متوسط', points: 40, noShowCount: 0, status: 'active' },
      { id: 'u2', name: 'مصطفى علي', phone: '01000000011', role: 'user', governorate: 'المنيا', city: 'ملوي', position: 'مدافع', level: 'قوي', points: 10, noShowCount: 2, status: 'active' },
      { id: 'u3', name: 'عمر حسن', phone: '01000000012', role: 'user', governorate: 'سوهاج', city: 'سوهاج', position: 'حارس', level: 'مبتدئ', points: 0, noShowCount: 4, status: 'blocked' },
      { id: 'o1', name: 'الكابتن محمود', phone: '01000000002', email: 'owner@arena5.com', role: 'owner', governorate: 'أسيوط', city: 'أسيوط', points: 0, noShowCount: 0, status: 'active' },
      { id: 'o2', name: 'حسام الجارحي', phone: '01000000003', role: 'owner', governorate: 'المنيا', city: 'المنيا', points: 0, noShowCount: 0, status: 'active' },
      { id: 'a1', name: 'مدير المنصة', phone: '01000000000', email: 'admin@arena5.com', role: 'admin', points: 0, noShowCount: 0, status: 'active' },
    ],
    governorates: [
      { id: 'g1', name: 'أسيوط', cities: ['أسيوط', 'ديروط', 'القوصية', 'منفلوط', 'أبوتيج'], active: true },
      { id: 'g2', name: 'المنيا', cities: ['المنيا', 'ملوي', 'مغاغة', 'سمالوط', 'أبوقرقاص'], active: true },
      { id: 'g3', name: 'سوهاج', cities: ['سوهاج', 'جرجا', 'طهطا', 'أخميم'], active: true },
      { id: 'g4', name: 'قنا', cities: ['قنا', 'دشنا', 'نجع حمادي', 'قوص'], active: true },
      { id: 'g5', name: 'الأقصر', cities: ['الأقصر', 'إسنا', 'أرمنت'], active: true },
      { id: 'g6', name: 'أسوان', cities: ['أسوان', 'إدفو', 'كوم أمبو'], active: false },
      { id: 'g7', name: 'بني سويف', cities: ['بني سويف', 'الواسطى', 'ناصر'], active: false },
    ],
    fields: [
      { id: 'f1', ownerId: 'o1', name: 'ملعب النجوم', governorate: 'أسيوط', city: 'أسيوط', address: 'شارع الجمهورية - بجوار مسجد النور', phone: '01000000002', size: '5x5', surface: 'نجيلة صناعية', features: ['إضاءة', 'كافيتيريا', 'حمامات', 'موقف سيارات'], priceDay: 150, priceNight: 250, nightFrom: 18, openHour: 10, closeHour: 24, cancelHours: 12, status: 'approved', verified: true, featured: true, rating: 4.6, reviewsCount: 38, color: '#0b7a3e', closedSlots: [] },
      { id: 'f2', ownerId: 'o1', name: 'ملعب الأبطال', governorate: 'أسيوط', city: 'ديروط', address: 'طريق الكورنيش', phone: '01000000002', size: '7x7', surface: 'نجيلة صناعية', features: ['إضاءة', 'حمامات'], priceDay: 220, priceNight: 350, nightFrom: 18, openHour: 12, closeHour: 24, cancelHours: 24, status: 'approved', verified: false, featured: false, rating: 4.2, reviewsCount: 12, color: '#1d6fa5', closedSlots: [] },
      { id: 'f3', ownerId: 'o2', name: 'ستاد الصعيد', governorate: 'المنيا', city: 'المنيا', address: 'شارع الإذاعة', phone: '01000000003', size: '7x7', surface: 'نجيلة صناعية', features: ['إضاءة', 'كافيتيريا', 'مدرجات'], priceDay: 200, priceNight: 320, nightFrom: 17, openHour: 9, closeHour: 24, cancelHours: 12, status: 'approved', verified: true, featured: true, rating: 4.8, reviewsCount: 61, color: '#b5651d', closedSlots: [] },
      { id: 'f4', ownerId: 'o2', name: 'ملعب الفراعنة', governorate: 'سوهاج', city: 'سوهاج', address: 'أمام الجامعة', phone: '01000000003', size: '5x5', surface: 'نجيلة صناعية', features: ['إضاءة', 'مياه'], priceDay: 120, priceNight: 200, nightFrom: 18, openHour: 14, closeHour: 24, cancelHours: 12, status: 'pending', verified: false, featured: false, rating: 0, reviewsCount: 0, color: '#7b2d8e', closedSlots: [] },
      { id: 'f5', ownerId: 'o2', name: 'ملعب النيل', governorate: 'قنا', city: 'قنا', address: 'كورنيش النيل', phone: '01000000003', size: '6x6', surface: 'نجيلة صناعية', features: ['إضاءة', 'كافيتيريا'], priceDay: 160, priceNight: 260, nightFrom: 18, openHour: 12, closeHour: 24, cancelHours: 12, status: 'approved', verified: false, featured: false, rating: 4.0, reviewsCount: 7, color: '#c0392b', closedSlots: [] },
    ],
    bookings: [
      bk(1, 'f1', 0, 18, 1, 'أحمد اللاعب', 'online', 'confirmed', 250),
      bk(2, 'f1', 0, 20, 2, 'فريق الأمل', 'phone', 'confirmed', 250),
      bk(3, 'f1', 0, 22, 1, 'كريم سعد', 'online', 'pending', 250),
      bk(4, 'f1', 1, 19, 1, 'أحمد اللاعب', 'online', 'confirmed', 250),
      bk(5, 'f1', -1, 19, 1, 'محمد رضا', 'online', 'completed', 250),
      bk(6, 'f1', -2, 21, 1, 'إسلام فتحي', 'phone', 'completed', 250),
      bk(7, 'f1', -3, 20, 1, 'يوسف عادل', 'online', 'noshow', 250),
      bk(8, 'f2', 0, 19, 1, 'فريق النصر', 'online', 'confirmed', 350),
      bk(9, 'f2', 2, 21, 2, 'حسن سامي', 'phone', 'confirmed', 350),
      bk(10, 'f3', 0, 20, 1, 'مصطفى علي', 'online', 'confirmed', 320),
      bk(11, 'f3', -1, 21, 1, 'عمر حسن', 'online', 'completed', 320),
      bk(12, 'f5', 1, 20, 1, 'أحمد اللاعب', 'online', 'pending', 260),
    ],
    matches: [
      { id: 'm1', fieldId: 'f1', creatorId: 'u1', creatorName: 'أحمد اللاعب', date: ymd(1), startHour: 21, hours: 1, needed: 10, level: 'متوسط', pricePerPlayer: 25, players: [{ userId: 'u1', name: 'أحمد اللاعب' }, { userId: 'u2', name: 'مصطفى علي' }, { userId: 'x1', name: 'كريم' }, { userId: 'x2', name: 'سيف' }], status: 'open', note: 'نحتاج لاعبين، يفضل الالتزام بالميعاد' },
      { id: 'm2', fieldId: 'f3', creatorId: 'u2', creatorName: 'مصطفى علي', date: ymd(2), startHour: 20, hours: 2, needed: 14, level: 'قوي', pricePerPlayer: 46, players: [{ userId: 'u2', name: 'مصطفى علي' }], status: 'open' },
    ],
    tournaments: [
      { id: 't1', fieldId: 'f1', organizerId: 'o1', name: 'بطولة النجوم الرمضانية', startDate: ymd(10), fee: 500, prize: '5000 جنيه + كأس', maxTeams: 8,
        teams: [{ id: 'tm1', name: 'فريق الأمل', captain: 'كريم' }, { id: 'tm2', name: 'النصر', captain: 'حسن' }, { id: 'tm3', name: 'الصقور', captain: 'سامح' }],
        status: 'registration', fixtures: [] },
      { id: 't2', fieldId: 'f3', organizerId: 'o2', name: 'كأس الصعيد', startDate: ymd(-5), fee: 800, prize: '10000 جنيه', maxTeams: 4,
        teams: [{ id: 'tm4', name: 'الأهلاوية', captain: 'مروان' }, { id: 'tm5', name: 'الزملكاوية', captain: 'بلال' }, { id: 'tm6', name: 'المنيا يونايتد', captain: 'هاني' }, { id: 'tm7', name: 'سمالوط FC', captain: 'رامي' }],
        status: 'ongoing', fixtures: [
          { id: 'x1', round: 'نصف النهائي', teamA: 'الأهلاوية', teamB: 'الزملكاوية', scoreA: 3, scoreB: 1 },
          { id: 'x2', round: 'نصف النهائي', teamA: 'المنيا يونايتد', teamB: 'سمالوط FC', scoreA: 2, scoreB: 2 },
          { id: 'x3', round: 'النهائي', teamA: 'الأهلاوية', teamB: 'المنيا يونايتد', scoreA: null, scoreB: null },
        ] },
    ],
    teams: [
      { id: 'team1', name: 'صقور أسيوط', ownerId: 'u1', members: [{ name: 'أحمد اللاعب', position: 'مهاجم' }, { name: 'مصطفى علي', position: 'مدافع' }, { name: 'كريم', position: 'وسط' }] },
    ],
    offers: [
      { id: 'of1', fieldId: 'f1', title: 'عرض الصباح', discountPercent: 20, fromHour: 10, toHour: 16, days: 'كل الأيام', active: true },
    ],
    reviews: [
      { id: 'r1', fieldId: 'f1', userId: 'u1', userName: 'أحمد اللاعب', rating: 5, comment: 'ملعب ممتاز والإضاءة قوية', date: ymd(-4), status: 'approved' },
      { id: 'r2', fieldId: 'f1', userId: 'u2', userName: 'مصطفى علي', rating: 4, comment: 'نضيف بس الكافيتيريا زحمة', date: ymd(-2), status: 'approved' },
      { id: 'r3', fieldId: 'f1', userId: 'u3', userName: 'عمر حسن', rating: 2, comment: 'اتأخروا في فتح الملعب', date: ymd(-1), status: 'pending' },
      { id: 'r4', fieldId: 'f3', userId: 'u1', userName: 'أحمد اللاعب', rating: 5, comment: 'أحسن ملعب في المنيا', date: ymd(-3), status: 'approved' },
    ],
    complaints: [
      { id: 'c1', fromName: 'عمر حسن', fieldId: 'f1', subject: 'تأخير فتح الملعب', body: 'وصلنا في الميعاد والملعب كان مقفول لمدة 20 دقيقة.', date: ymd(-1), status: 'open' },
      { id: 'c2', fromName: 'كريم سعد', fieldId: 'f2', subject: 'رد المبلغ', body: 'لم يتم رد المبلغ رغم إني ألغيت قبل 24 ساعة.', date: ymd(-6), status: 'resolved', reply: 'تم رد المبلغ للاعب.' },
    ],
    staff: [
      { id: 's1', ownerId: 'o1', name: 'سيد المشرف', phone: '01000000021', role: 'مشرف', active: true },
      { id: 's2', ownerId: 'o1', name: 'منى المحاسبة', phone: '01000000022', role: 'محاسب', active: true },
    ],
    payouts: [
      { id: 'p1', ownerId: 'o1', amount: 3200, date: ymd(-14), method: 'فودافون كاش', status: 'paid' },
      { id: 'p2', ownerId: 'o1', amount: 2850, date: ymd(-7), method: 'إنستاباي', status: 'paid' },
      { id: 'p3', ownerId: 'o2', amount: 4100, date: ymd(-7), method: 'إنستاباي', status: 'pending' },
    ],
    promotions: [
      { id: 'pr1', title: 'أكاديمية النجوم للناشئين', type: 'ad', advertiser: 'أكاديمية النجوم', price: 1500, from: ymd(-10), to: ymd(20), active: true },
      { id: 'pr2', title: 'ملعب النجوم - ظهور مميز', type: 'featured', advertiser: 'الكابتن محمود', price: 500, from: ymd(-5), to: ymd(25), active: true },
    ],
    settings: { commissionPerBooking: 15, freeMonths: 3, defaultCancelHours: 12, maxNoShow: 3 },
    verification: {
      o1: [
        { type: 'بطاقة الرقم القومي', fileName: 'id-front.jpg', status: 'approved' },
        { type: 'إثبات ملكية / عقد إيجار الملعب', fileName: null, status: 'missing' },
        { type: 'صورة للملعب من الخارج', fileName: 'field.jpg', status: 'pending' },
      ],
      o2: [
        { type: 'بطاقة الرقم القومي', fileName: 'id.jpg', status: 'pending' },
        { type: 'إثبات ملكية / عقد إيجار الملعب', fileName: null, status: 'missing' },
        { type: 'صورة للملعب من الخارج', fileName: null, status: 'missing' },
      ],
    },
  };
}