import { Injectable } from '@angular/core';

export type Lang = 'ar' | 'en';

const DICT: Record<Lang, Record<string, string>> = {
  ar: {
    brand: 'Arena5', brandTag: 'EGYPT 5V5',
    navPitches: 'الملاعب', navMatches: 'ماتشات مفتوحة', navTournaments: 'البطولات', navLocations: 'المحافظات', navHow: 'كيف تعمل المنصة',
    navBookings: 'حجوزاتي',navProfile: 'حسابي', navTeam: 'فريقي', navLogin: 'تسجيل الدخول', navBook: 'احجز ملعبك', navLogout: 'خروج', navPanel: 'لوحة التحكم', langLabel: 'EN', langAria: 'تبديل اللغة',
    heroBadge: 'منصة الخماسي الأولى في الصعيد', heroHeadline: 'احجز ملعبك. كوّن فريقك. احكم الملعب.',
    heroDesc: 'اكتشف أفضل ملاعب كرة القدم في أسيوط والمنيا وسوهاج وقنا والأقصر، احجز ساعة كاملة لفريقك أو انضم لماتش فردي وادفع حصتك أونلاين بـ InstaPay وفودافون كاش.',
    heroPrimaryCta: 'استكشف الملاعب', heroSecondaryCta: 'انضم لماتش',
    searchLabelPitch: 'المحافظة', searchLabelCity: 'المدينة', searchLabelDate: 'تاريخ اللعب', searchBtn: 'بحث سريع', govAll: 'كل المحافظات', cityAll: 'كل المدن',
    statPitches: 'ملعب معتمد', statPlayers: 'لاعب على المنصة', statMatches: 'ماتش مفتوح', statGovs: 'محافظة مفعّلة',
    pitchesTitle: 'ملاعب مميزة جاهزة للحجز', pitchesSubtitle: 'اختر الموعد المناسب واحجز فوراً بدون مكالمات أو انتظار', viewAll: 'عرض الكل', pitchesAvail: 'ملعب متاح',
    matchesTitle: 'ماتشات تبحث عن لاعبين', matchesSubtitle: 'ناقصك فريق؟ احجز مكانك الفردي وادفع حصتك فقط وانزل الملعب', createMatchBtn: 'أنشئ ماتش مفتوح', noMatches: 'لا توجد مباريات مفتوحة الآن',
    locationsTitle: 'المحافظات الأكثر نشاطاً', locationsSubtitle: 'اضغط على أي محافظة لتصفية الملاعب المتاحة فوراً', pitchWord: 'ملعب',
    tournamentsTitle: 'البطولات القادمة', tournamentsSubtitle: 'سجّل فريقك في أقوى دورات الخماسي بجوائز نقدية وكؤوس معتمدة',
    regOpen: 'التسجيل مفتوح', spotsLeft: 'باقي', teamsWord: 'فرق', teamWord: 'فريق', prizeLabel: 'مجموع الجوائز', entryLabel: 'رسوم الاشتراك', registerTeamBtn: 'سجّل فريقك الآن', noTournaments: 'لا توجد بطولات حاليًا',
    howTitle: 'في 3 خطوات تكون في الملعب', howSubtitle: 'تجربة حجز مصممة للاعبين والكباتن في الصعيد بدون تعقيد',
    step1Title: 'اختار منطقتك والملعب',
    step1Desc: 'حدد المحافظة والمركز أو منطقتك، واستعرض الملاعب القريبة منك. قارن الأسعار والتقييمات وشوف صور الملعب ومواعيد الحجز المتاحة.',
    step2Title: 'اختار طريقة اللعب',
    step2Desc: 'احجز الملعب بالكامل والعب مع أصحابك، أو انضم لماتش مفتوح مع لاعبين تانيين وادفع حصتك بس.',
    step3Title: 'أكد حجزك وادفع',
    step3Desc: 'اختار اليوم والساعة المناسبة، راجع تفاصيل حجزك، وادفع بسهولة من خلال InstaPay أو فودافون كاش أو فوري، حسب طريقة الدفع المتاحة.',
    step4Title: 'انزل الملعب وابدأ المنافسة',
    step4Desc: 'استلم تأكيد حجزك وتفاصيل الملعب، شارك الحجز مع أصحابك، كوّن فريقك وشارك في المباريات والبطولات وتابع إحصائيات فريقك.',
    testimonialsTitle: 'كلام الكباتن وأصحاب الملاعب',
    test1Text: '"بقالي شهرين مش بنقص لاعب واحد في ماتش الخميس. بنفتح الماتش على جولنا والـ 3 أماكن بيتحجزوا في نص ساعة."', test1Name: 'كريم الشناوي', test1Role: 'كابتن فريق • أسيوط',
    test2Text: '"الدفع بـ InstaPay والحجز الأونلاين قلل الإلغاءات عندنا بنسبة 80%، وبقيت أتابع إيرادات الملاعب من الموبايل."', test2Name: 'م. طارق المنياوي', test2Role: 'صاحب ملاعب • المنيا',
    test3Text: '"لما سافرت قنا للشغل لقيت ماتش جنبي بـ 55 جنيه ونزلت لعبت في نفس الليلة."', test3Name: 'يوسف عبد الرحمن', test3Role: 'لاعب فردي • قنا',
    footerDesc: 'منصة كرة القدم الخماسية المتكاملة في الصعيد. احجز، العب، ونافس.', footerExplore: 'استكشف', footerRoles: 'البوابات', footerPayments: 'طرق الدفع المعتمدة',
    rolePlayer: 'لوحة اللاعب', roleOwner: 'لوحة صاحب الملعب', roleCaptain: 'إدارة الفرق', about: 'من نحن', contact: 'تواصل معنا',
    mobHome: 'الرئيسية', mobDiscover: 'الملاعب', mobMatches: 'الماتشات', mobTeams: 'الفرق', mobProfile: 'حسابي', mobNavAria: 'التنقل السريع للموبايل', mainNavAria: 'التنقل الرئيسي',
  },
  en: {
    brand: 'Goalna', brandTag: 'EGYPT 5V5',
    navPitches: 'Pitches', navMatches: 'Open Matches', navTournaments: 'Tournaments', navLocations: 'Locations', navHow: 'How It Works',
    navBookings: 'My Bookings',navProfile: 'My Profile', navTeam: 'My Team', navLogin: 'Sign In', navBook: 'Book Pitch', navLogout: 'Logout', navPanel: 'Dashboard', langLabel: 'ع', langAria: 'Switch language',
    heroBadge: "Upper Egypt's #1 5-a-Side Platform", heroHeadline: 'FIND YOUR PITCH. BUILD YOUR TEAM. OWN THE GAME.',
    heroDesc: 'Discover top football pitches across Assiut, Minya, Sohag, Qena and Luxor. Reserve a full pitch or join an open match and pay your share via InstaPay & Vodafone Cash.',
    heroPrimaryCta: 'Find a Pitch', heroSecondaryCta: 'Join a Match',
    searchLabelPitch: 'Governorate', searchLabelCity: 'City', searchLabelDate: 'Match Date', searchBtn: 'Search', govAll: 'All Governorates', cityAll: 'All Cities',
    statPitches: 'Verified Pitches', statPlayers: 'Players on Platform', statMatches: 'Open Matches', statGovs: 'Active Governorates',
    pitchesTitle: 'Featured Pitches Ready to Book', pitchesSubtitle: 'Pick an available slot and lock in your pitch instantly', viewAll: 'View all', pitchesAvail: 'pitches available',
    matchesTitle: 'Matches Looking for Players', matchesSubtitle: 'No full squad? Claim an individual spot, pay only your share, and play', createMatchBtn: 'Create Open Match', noMatches: 'No open matches right now',
    locationsTitle: 'Popular Locations', locationsSubtitle: 'Tap any governorate to filter available pitches immediately', pitchWord: 'Pitches',
    tournamentsTitle: 'Upcoming Tournaments', tournamentsSubtitle: 'Register your squad in competitive 5v5 cups with EGP prize pools',
    regOpen: 'Open Registration', spotsLeft: 'Spots left:', teamsWord: 'teams', teamWord: 'teams', prizeLabel: 'Prize Pool', entryLabel: 'Entry Fee', registerTeamBtn: 'Register Team', noTournaments: 'No tournaments right now',
    howTitle: 'From Search to Kickoff in 3 Steps', howSubtitle: 'Built for players, captains, and pitch owners across Upper Egypt',
    step1Title: 'Discover & Pick a Slot', step1Desc: 'Browse nearby pitches with real-time availability, EGP pricing, and ratings.',
    step2Title: 'Book & Pay Locally', step2Desc: 'Reserve the full pitch or pay your individual share via InstaPay, Vodafone Cash, or Fawry.',
    step3Title: 'Play & Compete', step3Desc: 'Get your booking confirmation, invite teammates, and climb tournament leaderboards.',
    testimonialsTitle: 'Trusted by Captains & Pitch Owners',
    test1Text: '"Haven’t missed a Thursday kickoff in two months. We post our open match on Goalna and fill 3 spots in 30 minutes."', test1Name: 'Karim El-Shenawy', test1Role: 'Team Captain • Assiut',
    test2Text: '"InstaPay pre-payments cut our no-shows by 80%, and I track all my pitches from my phone."', test2Name: 'Eng. Tarek El-Miniawy', test2Role: 'Pitch Owner • Minya',
    test3Text: '"Visiting Qena for work, I found a 55 EGP match nearby and played the very same night."', test3Name: 'Youssef Abdelrahman', test3Role: 'Player • Qena',
    footerDesc: 'The complete five-a-side football platform for Upper Egypt. Book, play, and compete.', footerExplore: 'Explore', footerRoles: 'Portals', footerPayments: 'Supported Payments',
    rolePlayer: 'Player Dashboard', roleOwner: 'Pitch Owner Portal', roleCaptain: 'Team Management', about: 'About', contact: 'Contact',
    mobHome: 'Home', mobDiscover: 'Discover', mobMatches: 'Matches', mobTeams: 'Teams', mobProfile: 'Profile', mobNavAria: 'Mobile quick navigation', mainNavAria: 'Main navigation',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  lang: Lang = 'ar';

  constructor() {
    try { this.lang = (localStorage.getItem('lang') as Lang) === 'en' ? 'en' : 'ar'; } catch { /* ignore */ }
    this.apply();
  }

  t(key: string): string { return DICT[this.lang][key] ?? DICT.ar[key] ?? key; }
  toggle(): void {
    this.lang = this.lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('lang', this.lang); } catch { /* ignore */ }
    this.apply();
  }
  private apply(): void {
    const el = document.documentElement;
    el.lang = this.lang;
    el.dir = this.lang === 'ar' ? 'rtl' : 'ltr';
  }
}
