import type {
  Banner,
  BlogPost,
  Course,
  Exam,
  GalleryAlbum,
  GalleryMedia,
  HomepageSection,
  NavItem,
  PageText,
  PageTextKey,
  SeoBillingVault,
  SiteSettings,
  StudentResult,
  Testimonial,
} from '../types';

export const ADMIN_EMAIL = 'gurukulclassestech@gmail.com';

export const SITE_IMAGES = {
  logo: '/assets/gurukul/logo.png',
  favicon: '/assets/gurukul/favicon.png',
  hero: '/assets/gurukul/hero_banner_0.png',
  mentoring: '/assets/gurukul/study_group.png',
  classroom: '/assets/gurukul/course_two-year-iit-jee-integrated-course.png',
  campusResidential: '/assets/gurukul/campus_0.png',
  campusDaycare: '/assets/gurukul/campus_1.png',
  galleryCampus: '/assets/gurukul/gallery_0.png',
  resultPoster: '/assets/gurukul/result_0.png',
  exam: '/assets/gurukul/study_group.png',
  directorDesk: '/assets/gurukul/director_desk.webp',
} as const;

export const CLASS_LEVELS = [
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  'Starts from Class VIII',
  'Starts from Class IX',
  'Starts from Class X',
  'Class XI & XII',
  'Class 10 (SSC)',
  'Class 11 (Science)',
  'Class 12 (Science)',
  'Dropper / Repeater',
];

export const PREFERRED_BATCHES = [
  'Morning batch',
  'Afternoon batch',
  'Evening batch',
  'Weekend batch',
  'Any available batch',
];

export const DEFAULT_COURSE_CATEGORIES = [
  'IIT-JEE & NEET Two-Year Integrated Programme',
  'IIT-JEE & NEET Foundation Programme',
];

export const DEFAULT_RESULT_CATEGORIES = [
  'JEE Advanced',
  'JEE Main',
  'IIT-JEE',
  'NEET',
  'MHT-CET',
  'Foundation',
  'Olympiad & NTSE',
  'Board Exams (SSC / HSC)',
];

export const RESULT_SECTION_SUBTITLES: Record<string, string> = {
  'JEE Advanced': 'IIT entrance — All India Ranks & qualified performers',
  'JEE Main': 'NIT, IIIT & national engineering entrance percentiles & ranks',
  'IIT-JEE': 'IIT-JEE (Main & Advanced) qualifiers & top rankers',
  NEET: 'Medical entrance (NEET-UG) top scores & selections',
  'MHT-CET': 'Maharashtra engineering & pharmacy entrance top percentiles',
  Foundation: 'Early competitive preparation (Classes VIII–X) top achievers',
  'Olympiad & NTSE': 'National & state science and mathematics scholarship qualifiers',
  'Board Exams (SSC / HSC)': 'Class 10 & Class 12 board merit holders',
};

export function getResultSectionSubtitle(section: string): string {
  return RESULT_SECTION_SUBTITLES[section] || 'Verified student ranks, scores and selections';
}

export function resolveResultSection(res: Pick<StudentResult, 'category' | 'achievement_title'>): string {
  const explicit = (res.category || '').trim();
  if (explicit) return explicit;
  const title = (res.achievement_title || '').toLowerCase();
  if (title.includes('jee adv') || title.includes('advanced')) return 'JEE Advanced';
  if (title.includes('jee main') || title.includes('mains')) return 'JEE Main';
  if (title.includes('neet')) return 'NEET';
  if (title.includes('iit') || title.includes('jee')) return 'IIT-JEE';
  if (title.includes('cet')) return 'MHT-CET';
  if (title.includes('olympiad') || title.includes('ntse')) return 'Olympiad & NTSE';
  if (title.includes('foundation')) return 'Foundation';
  if (title.includes('board') || title.includes('ssc') || title.includes('hsc')) {
    return 'Board Exams (SSC / HSC)';
  }
  return 'Other Achievements';
}

export function sortResultSectionNames(sections: string[], customOrder?: string[]): string[] {
  const orderList =
    Array.isArray(customOrder) && customOrder.length > 0
      ? customOrder
      : DEFAULT_RESULT_CATEGORIES;
  return [...sections].sort((a, b) => {
    const ia = orderList.indexOf(a);
    const ib = orderList.indexOf(b);
    if (ia !== -1 || ib !== -1) {
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    }
    const da = DEFAULT_RESULT_CATEGORIES.indexOf(a);
    const db = DEFAULT_RESULT_CATEGORIES.indexOf(b);
    if (da !== -1 || db !== -1) {
      return (da === -1 ? 999 : da) - (db === -1 ? 999 : db);
    }
    return a.localeCompare(b);
  });
}

export const DEFAULT_COURSE_CATEGORY_DESCRIPTIONS = [
  {
    category: 'IIT-JEE & NEET Two-Year Integrated Programme',
    description:
      'Two-year integrated regular course for Class XI and XII. IIT-JEE preparation for JEE Main, JEE Advanced and MHT-CET. NEET preparation for NEET-UG and MHT-CET.',
  },
  {
    category: 'IIT-JEE & NEET Foundation Programme',
    description:
      'Integrated IIT-JEE and NEET foundation programme for Classes VIII, IX and X. Early preparation for competitive examinations through strong conceptual learning and school-level academic excellence.',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  institute_name: "Giri Sir's Gurukul Classes",
  tagline:
    'Disciplined teaching, personal attention and steady daily practice — for school, board and competitive examinations.',
  about_heading: 'Excellence in Education. Excellence in Results. Excellence in Life.',
  about_intro:
    "Giri Sir's Gurukul Classes, Chhatrapati Sambhajinagar, has been a trusted name in IIT-JEE and NEET preparation since 2009, consistently delivering outstanding results in India's most challenging competitive examinations.",
  about_mission: "We don't just prepare students for examinations; we prepare them for life.",
  about_story: `Founded under the academic leadership of IITian Professor Pradip Giri, **Gurukul Classes** is built on a simple yet powerful philosophy: **“Study with Enjoyment.”**

Since 2009, we have been committed to nurturing academic excellence and helping students achieve their dreams through quality education, innovative teaching methodologies and personalized guidance.

Our achievements reflect our dedication and academic excellence. Our students have secured prestigious **JEE Advanced All India Ranks**, including AIR 8 in the General Category and AIR 3 and AIR 4 in other categories, along with numerous two-digit and three-digit ranks. In NEET, our students have achieved outstanding scores of 677 and 675, with several others scoring above 600 marks. Our students have successfully earned admissions to IITs, NITs, IIITs, AIIMS and other leading engineering and medical institutions across India.

**What makes Gurukul different is our approach to learning.** We believe education should inspire curiosity, build confidence and make learning enjoyable rather than stressful. Our unique teaching methodology focuses on conceptual clarity, innovative teaching techniques, systematic revision, daily practice, interactive learning, question-framing activities, regular assessments and individual mentoring.

We provide a comprehensive academic environment dedicated to **JEE, NEET and other competitive entrance examinations**. Our structured academic programs, experienced faculty, personalized attention and continuous performance monitoring ensure that every student receives the guidance and support needed to achieve their goals.

With dedicated residential campus facilities, separate accommodation for boys and girls, day-care and day-boarding facilities, and continuous academic supervision, we create a supportive and disciplined environment that encourages students to focus on their ambitions and reach their full potential.

**Our Mission**

Our mission is to identify every student's potential, nurture confidence, develop independent thinking and transform aspirations into achievements.

At Gurukul Classes, we don't just prepare students for examinations; we prepare them for success in life.

**Since 2009, one commitment has remained unchanged: Every student deserves the opportunity to achieve excellence.**`,
  about_highlights: [
    { value: '2009', label: 'Established' },
    { value: 'AIR 8', label: 'JEE Advanced (General)' },
    { value: '677+', label: 'NEET score' },
    { value: 'IIT · NIT · AIIMS', label: "Our students' destinations" },
  ],
  courses_eyebrow: 'Courses offered',
  courses_title: 'IIT-JEE & NEET programmes at Gurukul',
  courses_description:
    'Two-year integrated courses for Class XI and XII, plus foundation programmes starting from Class VIII. Every programme combines school academics with disciplined competitive examination preparation.',
  courses_badge: 'Learn · Understand · Practise · Excel',
  courses_category_descriptions: DEFAULT_COURSE_CATEGORY_DESCRIPTIONS,
  courses_approach_eyebrow: 'Our approach',
  courses_approach_title: 'Learn · Understand · Practise · Excel',
  courses_approach_description:
    "An integrated learning system designed to prepare students for academic excellence and success in national-level competitive examinations.",
  courses_approach_steps: [
    {
      title: 'Learn',
      description: 'Understand fundamental concepts through structured classroom teaching.',
    },
    {
      title: 'Understand',
      description: 'Develop conceptual clarity with doubt-solving and application-based learning.',
    },
    {
      title: 'Practise',
      description: 'Improve through regular problem-solving, assignments and tests.',
    },
    {
      title: 'Excel',
      description: 'Achieve academic and competitive examination goals with mock tests and revision.',
    },
  ],
  logo_url: SITE_IMAGES.logo,
  logo_width: '90',
  logo_height: '55',
  favicon_url: SITE_IMAGES.favicon,
  phone: '+91 9860968994',
  email: 'gurukulclassestech@gmail.com',
  whatsapp: '+91 8459847998',
  whatsapp_float_enabled: true,
  whatsapp_prefill_message:
    "Hello Giri Sir's Gurukul Classes, I would like to know about admissions.",
  address: "Giri Sir's Gurukul Classes, Chhatrapati Sambhajinagar, Maharashtra, India",
  map_embed_url: '',
  map_link: '',
  office_hours: 'Monday to Sunday, 8:00 AM – 8:00 PM',
  announcement_enabled: true,
  announcement_text: 'Admissions open for the new academic batch — limited seats per batch.',
  announcement_bg_color: '#FFBE1B',
  announcement_text_color: '#122B5C',
  header_bg_color: '#122B5C',
  header_text_color: '#FFFFFF',
  footer_about:
    'A neighbourhood gurukul for serious students — small batches, daily practice, weekly tests and honest feedback to parents.',
  footer_copyright: "© Giri Sir's Gurukul Classes. All rights reserved.",
  facebook_url: '',
  instagram_url: '',
  youtube_url: '',
  twitter_url: '',
  seo_title: "Giri Sir's Gurukul Classes | Coaching in Chhatrapati Sambhajinagar",
  seo_description:
    "Structured coaching for school, board and competitive examinations at Giri Sir's Gurukul Classes, Chhatrapati Sambhajinagar, Maharashtra.",
  seo_keywords:
    'coaching classes, Chhatrapati Sambhajinagar, SSC, HSC, science coaching, IIT-JEE, NEET',
  og_image_url: '',
  google_site_verification: '',
  popup_enabled: true,
  popup_title: 'Admission enquiry',
  popup_body:
    'Share a few details and our admissions team will call you with the current batch timings and fee structure.',
  popup_cta_label: 'Apply for admission',
  popup_cta_link: '/admission',
  popup_submit_label: 'Request a callback',
  popup_image_url: '',
  popup_delay_seconds: 5,
  popup_frequency: 'session',
  popup_show_parent_name: true,
  popup_show_email: true,
  popup_show_class: true,
  popup_show_course: true,
  popup_show_batch: true,
  popup_show_message: false,
  payments_enabled: false,
  payment_fee_label: 'Admission registration fee',
  upi_id: '',
  payment_qr_url: '',
  bank_details: '',
  payment_instructions: '',
  header_cta_enabled: true,
  header_cta_label: 'Apply Now',
  header_cta_link: '/admission',
  float_apply_enabled: true,
  float_apply_label: 'Apply Now',
  float_apply_link: '/admission',
  customized_modules: [],
  result_section_order: DEFAULT_RESULT_CATEGORIES,
  privacy_content:
    'We collect only the information you submit through our enquiry and admission forms — name, contact details, class and course interest — so that our team can respond to you. Enquiry records are visible only to authorised institute staff. We do not sell or share your details with third parties. Photographs of students are published only with written permission. You may ask us to correct or remove your information at any time by contacting the institute.',
  terms_content:
    "Course fees, batch timings and examination schedules are published by the institute and may change between academic terms. Admission is confirmed only after the institute verifies the application and records the applicable fee. Students are expected to attend regularly and follow institute discipline. Result and achievement information is published only after verification and consent. This website is a communication channel; it does not replace the institute's official notices.",
};

export const NAV_BATCH_SYNC_KEY = 'nav_test_portal_2026_11_v1_synced';

export const TEST_PORTAL_NAV_ITEM: NavItem = {
  id: 'h-test-portal',
  label: 'Test Portal',
  path: 'https://salar-test-portal-lake.vercel.app/',
  location: 'header',
  display_order: 4,
  open_in_new_tab: true,
};

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: 'h-home', label: 'Home', path: '/', location: 'header', display_order: 0, open_in_new_tab: false },
  { id: 'h-about', label: 'About', path: '/about', location: 'header', display_order: 1, open_in_new_tab: false },
  { id: 'h-courses', label: 'Courses', path: '/courses', location: 'header', display_order: 2, open_in_new_tab: false },
  { id: 'h-exams', label: 'Exams', path: '/exams', location: 'header', display_order: 3, open_in_new_tab: false },
  TEST_PORTAL_NAV_ITEM,
  { id: 'h-lectures', label: 'Lectures', path: '/lectures', location: 'header', display_order: 5, open_in_new_tab: false },
  { id: 'h-results', label: 'Results', path: '/results', location: 'header', display_order: 6, open_in_new_tab: false },
  { id: 'h-faculty', label: 'Faculty', path: '/faculty', location: 'header', display_order: 7, open_in_new_tab: false },
  {
    id: 'h-testimonials',
    label: 'Testimonials',
    path: '/testimonials',
    location: 'header',
    display_order: 8,
    open_in_new_tab: false,
  },
  { id: 'h-gallery', label: 'Gallery', path: '/gallery', location: 'header', display_order: 9, open_in_new_tab: false },
  { id: 'h-blogs', label: 'Blogs', path: '/blogs', location: 'header', display_order: 10, open_in_new_tab: false },
  { id: 'h-contact', label: 'Contact', path: '/contact', location: 'header', display_order: 11, open_in_new_tab: false },
  { id: 'f-courses', label: 'Courses', path: '/courses', location: 'footer', display_order: 0, open_in_new_tab: false },
  { id: 'f-exams', label: 'Exams', path: '/exams', location: 'footer', display_order: 1, open_in_new_tab: false },
  { id: 'f-lectures', label: 'Lectures', path: '/lectures', location: 'footer', display_order: 2, open_in_new_tab: false },
  { id: 'f-results', label: 'Results', path: '/results', location: 'footer', display_order: 3, open_in_new_tab: false },
  { id: 'f-faculty', label: 'Faculty', path: '/faculty', location: 'footer', display_order: 4, open_in_new_tab: false },
  { id: 'f-gallery', label: 'Gallery', path: '/gallery', location: 'footer', display_order: 5, open_in_new_tab: false },
  { id: 'f-contact', label: 'Contact', path: '/contact', location: 'footer', display_order: 6, open_in_new_tab: false },
];

export function hasTestPortalNavItem(items: NavItem[]): boolean {
  return items.some((n) => {
    const p = (n.path || '').trim().toLowerCase();
    const l = (n.label || '').trim().toLowerCase();
    return (
      n.id === TEST_PORTAL_NAV_ITEM.id ||
      p.includes('salar-test-portal-lake.vercel.app') ||
      l === 'test portal' ||
      l === 'e-test portal' ||
      l === 'e-testportal'
    );
  });
}

export function mergePendingNavItems(
  dbItems: NavItem[] | null,
  customizedModules: string[] = []
): NavItem[] {
  const isCustomized = customizedModules.includes('nav_items');
  const hasData = dbItems !== null && (dbItems.length > 0 || isCustomized);
  const base = hasData ? [...dbItems] : [...DEFAULT_NAV_ITEMS];

  if (customizedModules.includes(NAV_BATCH_SYNC_KEY) || hasTestPortalNavItem(base)) {
    return base.sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0));
  }

  const examsItem = base.find(
    (n) => n.location === 'header' && ((n.path || '').trim() === '/exams' || n.id === 'h-exams')
  );
  const insertOrder = examsItem ? Number(examsItem.display_order || 0) + 0.5 : TEST_PORTAL_NAV_ITEM.display_order;

  return [...base, { ...TEST_PORTAL_NAV_ITEM, display_order: insertOrder }].sort(
    (a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)
  );
}

export const DEFAULT_BANNER: Banner = {
  id: 'default-banner',
  title: 'Admissions open for the new academic batch',
  subtitle: '',
  description:
    'Limited seats per batch. Meet the subject teachers, review the study plan and confirm your seat at the institute.',
  image_url: SITE_IMAGES.hero,
  mobile_image_url: '',
  primary_label: 'Apply for admission',
  primary_url: '/admission',
  secondary_label: 'Talk to us',
  secondary_url: '/contact',
  deadline: '',
  display_order: 0,
  is_active: true,
};

export const HOMEPAGE_DIRECTOR_DESK_SYNC_KEY = 'homepage_director_desk_2026_12_v1_synced';

export const DIRECTOR_DESK_SECTION: HomepageSection = {
  id: 'sec-director-desk',
  key: 'director_desk',
  eyebrow: 'From the Director’s Desk',
  title: 'Education – A Journey Towards Excellence',
  subtitle: 'Prof. Pradip Giri · Founder & Director, Giri Sir’s Gurukul Classes',
  body: `Education is not merely about acquiring knowledge or achieving academic success; it is about building a strong foundation for life. I strongly believe that education rests on several important pillars, such as knowledge, honesty, dedication, discipline, integrity, good values and self-confidence.

At Giri Sir’s Gurukul Classes, our vision is not just to strengthen the academic foundation of every child but also to nurture these essential pillars of character and personality. We believe that every child possesses unique potential and hidden talents. Our responsibility as educators is to identify that potential, provide the right guidance and create an environment where every student can grow intellectually, emotionally and morally.

We aspire to develop not just successful students but responsible citizens, confident individuals and good human beings who can make meaningful contributions to society.

For us, education is not simply about preparing children for examinations; it is about preparing them for life.

Because true success is not just about reaching the top; it is about becoming worthy of being there.

That is why our motto is – "QUEST FOR EXCELLENCE!"`,
  image_url: SITE_IMAGES.directorDesk,
  button_label: 'About the institute',
  button_link: '/about',
  display_order: 4,
  is_visible: true,
  items: [],
};

export const DEFAULT_CAMPUS_SECTION: HomepageSection = {
  id: 'sec-campus',
  key: 'campus',
  eyebrow: 'Campus & student facilities',
  title: 'More than coaching: an integrated residential and academic ecosystem',
  subtitle:
    "A comprehensive learning environment with facilities designed to support students' academic growth, discipline and overall development.",
  body: 'We aim to provide more than coaching: a complete academic ecosystem where students receive quality education, personal mentoring, disciplined study habits and the right guidance to achieve their career goals.',
  image_url: '',
  button_label: '',
  button_link: '',
  display_order: 6,
  is_visible: true,
  items: [
    {
      title: 'Residential Campus',
      description: 'A safe, disciplined and fully supervised residential ecosystem for outstation students.',
      icon: 'bed',
      image_url: SITE_IMAGES.campusResidential,
      points: [
        'Separate residential facilities for boys and girls',
        'Safe, disciplined and student-friendly environment',
        'Supervised study hours and academic monitoring',
        'Regular mentoring and personal guidance',
      ],
    },
    {
      title: 'Day-Care / Day-Boarding Facility',
      description: 'An extended campus day for day scholars, built around study, support and care.',
      icon: 'sun',
      image_url: SITE_IMAGES.campusDaycare,
      points: [
        'Extended campus stay for day scholars',
        'Supervised study sessions and doubt-clearing support',
        'Meals and refreshments',
        'Academic monitoring and individual attention',
      ],
    },
  ],
};

export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: 'sec-hero',
    key: 'hero',
    eyebrow: '',
    title: 'Where serious preparation meets personal attention',
    subtitle: 'Small batches, subject-specialist teachers and a disciplined daily rhythm',
    body: '',
    image_url: SITE_IMAGES.hero,
    button_label: 'Explore courses',
    button_link: '/courses',
    display_order: 1,
    is_visible: true,
    items: [
      { title: 'Small batches', description: 'Limited seats so every student is tracked.' },
      { title: 'Daily practice', description: 'Guided problem solving every working day.' },
      { title: 'Parent updates', description: 'Regular, honest progress feedback.' },
    ],
  },
  {
    id: 'sec-announcement',
    key: 'announcement',
    eyebrow: '',
    title: 'Important admission announcement',
    subtitle: '',
    body: 'Admissions are open for the new academic batch. Batch strength is limited and seats are confirmed on a first-come basis. Visit the institute or submit an enquiry to receive the current course structure, batch timings and fee details from our admissions team.',
    image_url: '',
    button_label: '',
    button_link: '',
    display_order: 2,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-intro',
    key: 'intro',
    eyebrow: '',
    title: 'A gurukul approach to modern academics',
    subtitle: 'Built on three things: teaching quality, practice and honest feedback.',
    body: "Giri Sir's Gurukul Classes is a neighbourhood coaching institute in Chhatrapati Sambhajinagar. We teach in small groups, track every student's daily work, and keep parents informed about real progress rather than vague assurances.\n\nOur classrooms mix direct teaching with guided practice. Students attempt problems in class, get their doubts cleared immediately, and carry a clear revision plan home. Weekly tests show exactly what needs work — before the IIT-JEE & NEET Examination.",
    image_url: SITE_IMAGES.mentoring,
    button_label: 'About the institute',
    button_link: '/about',
    display_order: 3,
    is_visible: true,
    items: [],
  },
  DIRECTOR_DESK_SECTION,
  {
    id: 'sec-courses',
    key: 'courses',
    eyebrow: '',
    title: 'Courses offered',
    subtitle: 'Coaching with subject-specific practice, tests and revision.',
    body: '',
    image_url: '',
    button_label: 'All courses',
    button_link: '/courses',
    display_order: 5,
    is_visible: true,
    items: [],
  },
  DEFAULT_CAMPUS_SECTION,
  {
    id: 'sec-features',
    key: 'features',
    eyebrow: '',
    title: 'Why families choose our institute',
    subtitle: "The routine behind every student's progress.",
    body: '',
    image_url: '',
    button_label: '',
    button_link: '',
    display_order: 6,
    is_visible: true,
    items: [
      {
        title: 'Small batch strength',
        description: 'Enough seats to teach properly, few enough that no student is invisible.',
      },
      {
        title: 'Subject specialists',
        description: 'Each subject taught by a teacher who works on it daily.',
      },
      {
        title: 'Weekly assessment',
        description: 'Tests every week, corrections discussed the next class.',
      },
      {
        title: 'Doubt clearing hours',
        description: 'Dedicated time after class for individual doubts.',
      },
      {
        title: 'Parent communication',
        description: 'Regular updates on attendance, tests and behaviour.',
      },
      {
        title: 'Exam readiness',
        description: 'Paper pattern drills, time management and revision plans.',
      },
      {
        title: 'DPP – Daily Practice Test',
        description: 'A short daily practice paper in every subject, checked and discussed in class.',
      },
      {
        title: 'Teacher-supervised six-hour study',
        description: 'Six hours of daily study completed under the presence and observation of teachers.',
      },
    ],
  },
  {
    id: 'sec-achievements',
    key: 'achievements',
    eyebrow: '',
    title: 'Results and academic achievements',
    subtitle: 'Our Performers',
    body: 'Verified student results, ranks and academic achievements are published on this page. The institute adds each record after verification — nothing is shown before it is checked.',
    image_url: '',
    button_label: 'View all results',
    button_link: '/results',
    display_order: 7,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-faculty',
    key: 'faculty',
    eyebrow: '',
    title: 'Faculty and mentors',
    subtitle: 'Teachers who stay with a student through the whole academic year.',
    body: '',
    image_url: '',
    button_label: 'Meet the faculty',
    button_link: '/faculty',
    display_order: 8,
    is_visible: false,
    items: [],
  },
  {
    id: 'sec-exams',
    key: 'exams',
    eyebrow: '',
    title: 'Upcoming examinations',
    subtitle: 'Test and examination announcements with dates, timing and instructions.',
    body: '',
    image_url: '',
    button_label: 'All exam announcements',
    button_link: '/exams',
    display_order: 9,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-lectures',
    key: 'lectures',
    eyebrow: '',
    title: 'Featured video lectures',
    subtitle: 'Recorded explanations for revision at home.',
    body: '',
    image_url: '',
    button_label: 'Browse lectures',
    button_link: '/lectures',
    display_order: 10,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-testimonials',
    key: 'testimonials',
    eyebrow: '',
    title: 'What students say',
    subtitle: "Feedback published with the student's permission.",
    body: '',
    image_url: '',
    button_label: 'Read more',
    button_link: '/testimonials',
    display_order: 11,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-news',
    key: 'news',
    eyebrow: '',
    title: 'Latest news and announcements',
    subtitle: 'Notices, schedules and study guidance from the institute.',
    body: '',
    image_url: '',
    button_label: 'All articles',
    button_link: '/blogs',
    display_order: 12,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-gallery',
    key: 'gallery',
    eyebrow: '',
    title: 'Inside the institute',
    subtitle: 'Classrooms, study spaces and institute events.',
    body: '',
    image_url: '',
    button_label: 'Open gallery',
    button_link: '/gallery',
    display_order: 13,
    is_visible: false,
    items: [],
  },
  {
    id: 'sec-faq',
    key: 'faq',
    eyebrow: '',
    title: 'Frequently asked questions',
    subtitle: 'Answers to what parents ask us most often before admission.',
    body: '',
    image_url: '',
    button_label: '',
    button_link: '',
    display_order: 14,
    is_visible: true,
    items: [
      {
        title: 'How do I take admission?',
        description:
          'Submit the enquiry form on this website or visit the institute. Our team will explain the course structure, batch timings and fee before you confirm admission.',
      },
      {
        title: 'What is the batch strength?',
        description:
          "Batches are intentionally small so that each student's daily work can be checked. Exact strength is confirmed by the admissions team for the current term.",
      },
      {
        title: 'Are demo or trial classes available?',
        description:
          'Prospective students can request an interaction with the subject teacher before confirming admission. Ask the admissions team when you enquire.',
      },
      {
        title: 'How are parents updated?',
        description:
          'Parents receive regular updates on attendance, weekly test performance and areas that need attention.',
      },
      {
        title: 'Is study material provided?',
        description:
          'Printed practice sets and revision sheets are provided as part of the course. Details are shared at the time of admission.',
      },
    ],
  },
  {
    id: 'sec-enquiry',
    key: 'enquiry',
    eyebrow: '',
    title: 'Admission enquiry',
    subtitle: 'Send us your details and the admissions team will call you back.',
    body: 'No online payment is collected on this website. Fees and seat confirmation are handled directly by the institute.',
    image_url: '',
    button_label: '',
    button_link: '',
    display_order: 15,
    is_visible: true,
    items: [],
  },
  {
    id: 'sec-contact',
    key: 'contact',
    eyebrow: '',
    title: 'Visit the institute',
    subtitle: 'Talk to the admissions team in person or over the phone.',
    body: '',
    image_url: '',
    button_label: '',
    button_link: '',
    display_order: 16,
    is_visible: true,
    items: [],
  },
];

export function hasDirectorDeskSection(sections: HomepageSection[]): boolean {
  return sections.some(
    (s) => s.key === 'director_desk' || s.id === DIRECTOR_DESK_SECTION.id
  );
}

export function mergePendingHomepageSections(
  dbRows: HomepageSection[] | null,
  customizedModules: string[] = [],
  includeHidden = false
): HomepageSection[] {
  const isCustomized = customizedModules.includes('homepage_sections');
  const hasData = dbRows !== null && (dbRows.length > 0 || isCustomized);
  const base = hasData ? [...dbRows] : [...DEFAULT_HOMEPAGE_SECTIONS];

  const isSynced = customizedModules.includes(HOMEPAGE_DIRECTOR_DESK_SYNC_KEY);
  const needsDirectorDesk = !isSynced && !hasDirectorDeskSection(base);

  let merged = base;
  if (needsDirectorDesk) {
    const intro = base.find((s) => s.key === 'intro');
    const insertOrder = intro
      ? Number(intro.display_order || 0) + 0.5
      : DIRECTOR_DESK_SECTION.display_order;
    merged = [...base, { ...DIRECTOR_DESK_SECTION, display_order: insertOrder }];
  }

  return merged
    .filter((s) => includeHidden || s.is_visible !== false)
    .sort((a, b) => Number(a.display_order || 0) - Number(b.display_order || 0));
}

export const DEFAULT_COURSES: Course[] = [
  {
    id: 'two-year-iit-jee-integrated-course',
    slug: 'two-year-iit-jee-integrated-course',
    name: 'Two-Year IIT-JEE Integrated Regular Course',
    category: 'IIT-JEE & NEET Two-Year Integrated Programme',
    class_level: 'Class XI & XII',
    duration: '2 Years',
    target_exams: 'JEE Main, JEE Advanced, MHT-CET',
    batch_info: 'Morning / Evening Batch',
    subjects: 'Physics, Chemistry, Mathematics',
    fee: '',
    description:
      'Integrated two-year classroom programme for IIT-JEE aspirants preparing for JEE Main, JEE Advanced and MHT-CET. Focus on conceptual learning, problem-solving and regular practice.',
    highlights:
      'Integrated classroom learning\nConceptual understanding\nRegular practice sessions\nCompetitive examination preparation\nAcademic progress tracking',
    eligibility:
      'Students entering Class XI or Class XII\nPreparing for JEE Main, JEE Advanced and MHT-CET',
    methodology:
      'Concept-first classroom teaching followed by guided problem solving\nWeekly tests with detailed discussion of solutions\nPeriodic progress reports shared with parents',
    exam_preparation:
      'JEE Main, JEE Advanced and MHT-CET pattern practice\nPrevious-year papers and full-length mock tests\nRank analysis and performance review after every test',
    admission_status: 'open',
    image_url: '/assets/gurukul/course_two-year-iit-jee-integrated-course.png',
    display_order: 1,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'two-year-neet-integrated-course',
    slug: 'two-year-neet-integrated-course',
    name: 'Two-Year NEET Integrated Regular Course',
    category: 'IIT-JEE & NEET Two-Year Integrated Programme',
    class_level: 'Class XI & XII',
    duration: '2 Years',
    target_exams: 'NEET-UG, MHT-CET',
    batch_info: 'Morning / Evening Batch',
    subjects: 'Physics, Chemistry, Biology',
    fee: '',
    description:
      'Integrated two-year classroom programme for NEET aspirants preparing for NEET-UG and MHT-CET. Focus on conceptual clarity, regular practice and examination preparation.',
    highlights:
      'Integrated classroom learning\nNCERT-aligned conceptual teaching\nRegular practice sessions\nCompetitive examination preparation\nAcademic progress tracking',
    eligibility: 'Students entering Class XI or Class XII\nPreparing for NEET-UG and MHT-CET',
    methodology:
      'Concept-first classroom teaching with diagram-based Biology learning\nWeekly tests with detailed discussion of solutions\nPeriodic progress reports shared with parents',
    exam_preparation:
      'NEET-UG and MHT-CET pattern practice\nNCERT-focused revision and previous-year papers\nFull-length mock tests with performance analysis',
    admission_status: 'open',
    image_url: '/assets/gurukul/course_two-year-neet-integrated-course.png',
    display_order: 2,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'five-year-foundation-programme',
    slug: 'five-year-foundation-programme',
    name: 'Five-Year Foundation Programme',
    category: 'IIT-JEE & NEET Foundation Programme',
    class_level: 'Starts from Class VIII',
    duration: '5 Years',
    target_exams: 'IIT-JEE & NEET (early preparation)',
    batch_info: 'Regular Foundation Batch',
    subjects: 'Physics, Chemistry, Mathematics, Biology',
    fee: '',
    description:
      'Five-year integrated foundation programme starting from Class VIII. Develop strong conceptual foundations in Physics, Chemistry, Mathematics and Biology, alongside school academics and early competitive examination preparation.',
    highlights:
      'Strong conceptual foundation\nSchool academic support\nLogical and analytical thinking\nEarly competitive examination preparation\nPreparation for future IIT-JEE and NEET examinations',
    eligibility:
      'Students entering Class VIII\nFive-year integrated programme with school academic support',
    methodology:
      'Concept building with school syllabus support\nRegular assessments and doubt-solving sessions\nAnalytical and reasoning practice to build exam temperament',
    exam_preparation:
      'Early exposure to IIT-JEE and NEET level problem solving\nFoundation-level tests and Olympiad-style practice\nStructured revision of the school syllabus',
    admission_status: 'open',
    image_url: '/assets/gurukul/course_five-year-foundation-programme.png',
    display_order: 3,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'four-year-foundation-programme',
    slug: 'four-year-foundation-programme',
    name: 'Four-Year Foundation Programme',
    category: 'IIT-JEE & NEET Foundation Programme',
    class_level: 'Starts from Class IX',
    duration: '4 Years',
    target_exams: 'IIT-JEE & NEET (early preparation)',
    batch_info: '',
    subjects: 'Physics, Chemistry, Mathematics, Biology',
    fee: '',
    description:
      'Four-year integrated foundation programme starting from Class IX. Develop strong conceptual foundations in Physics, Chemistry, Mathematics and Biology, alongside school academics and early competitive examination preparation.',
    highlights:
      'Strong conceptual foundation\nSchool academic support\nLogical and analytical thinking\nEarly competitive examination preparation\nPreparation for future IIT-JEE and NEET examinations',
    eligibility:
      'Students entering Class IX\nFour-year integrated programme with school academic support',
    methodology:
      'Concept building with school syllabus support\nRegular assessments and doubt-solving sessions\nAnalytical and reasoning practice to build exam temperament',
    exam_preparation:
      'Early exposure to IIT-JEE and NEET level problem solving\nFoundation-level tests and Olympiad-style practice\nStructured revision of the school syllabus',
    admission_status: 'open',
    image_url: '/assets/gurukul/course_four-year-foundation-programme.png',
    display_order: 4,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'three-year-foundation-programme',
    slug: 'three-year-foundation-programme',
    name: 'Three-Year Foundation Programme',
    category: 'IIT-JEE & NEET Foundation Programme',
    class_level: 'Starts from Class X',
    duration: '3 Years',
    target_exams: 'IIT-JEE & NEET (early preparation)',
    batch_info: '',
    subjects: 'Physics, Chemistry, Mathematics, Biology',
    fee: '',
    description:
      'Three-year integrated foundation programme starting from Class X. Completes the school syllabus with strong concepts in Physics, Chemistry, Mathematics and Biology while beginning structured competitive examination preparation.',
    highlights:
      'Strong conceptual foundation\nSchool academic support\nLogical and analytical thinking\nEarly competitive examination preparation\nPreparation for future IIT-JEE and NEET examinations',
    eligibility:
      'Students entering Class X\nThree-year integrated programme with school academic support',
    methodology:
      'Concept building with school syllabus support\nRegular assessments and doubt-solving sessions\nAnalytical and reasoning practice to build exam temperament',
    exam_preparation:
      'Early exposure to IIT-JEE and NEET level problem solving\nFoundation-level tests and Olympiad-style practice\nStructured revision of the school syllabus',
    admission_status: 'open',
    image_url: '/assets/gurukul/course_three-year-foundation-programme.png',
    display_order: 5,
    is_featured: false,
    is_published: true,
  },
];

export const DEFAULT_EXAMS: Exam[] = [
  {
    id: 'gpat-8th-2025-2026',
    title: 'GPAT Exam 8th 2025-2026',
    course_category: 'GPAT',
    class_level: 'Class 8',
    exam_date: '2026-11-21',
    exam_time: '21:25',
    start_time: '21:25',
    duration_minutes: 60,
    syllabus: '',
    instructions: '',
    status: 'open',
    registration_link:
      'https://online-test.classplusapp.com/?testId=6b01bdf9eba0e1c2e3793adf&defaultLanguage=en',
    registration_url:
      'https://online-test.classplusapp.com/?testId=6b01bdf9eba0e1c2e3793adf&defaultLanguage=en',
    display_order: 1,
    is_published: true,
  },
  {
    id: 'gpat-7th-2025-2026',
    title: 'GPAT Exam 7th 2025-2026',
    course_category: 'G-PAT',
    class_level: 'Class 7',
    exam_date: '2026-11-21',
    exam_time: '21:28',
    start_time: '21:28',
    duration_minutes: 60,
    syllabus: '',
    instructions: '',
    status: 'open',
    registration_link:
      'https://online-test.classplusapp.com/?testId=6b01bf4a50ddfbf5dc182be6&defaultLanguage=en',
    registration_url:
      'https://online-test.classplusapp.com/?testId=6b01bf4a50ddfbf5dc182be6&defaultLanguage=en',
    display_order: 2,
    is_published: true,
  },
  {
    id: 'gpat-9th-2025-2026',
    title: 'GPAT Exam 9th 2025-2026',
    course_category: 'G-PAT',
    class_level: 'Class 9',
    exam_date: '2026-11-21',
    exam_time: '21:29',
    start_time: '21:29',
    duration_minutes: 60,
    syllabus: '',
    instructions: '',
    status: 'open',
    registration_link:
      'https://online-test.classplusapp.com/?testId=6afc35fd61b7e6204fe16677&defaultLanguage=en',
    registration_url:
      'https://online-test.classplusapp.com/?testId=6afc35fd61b7e6204fe16677&defaultLanguage=en',
    display_order: 3,
    is_published: true,
  },
  {
    id: 'gpat-10th-2025-2026',
    title: 'GPAT Exam 10th 2025-2026',
    course_category: 'G-PAT',
    class_level: 'Class 10',
    exam_date: '2026-11-21',
    exam_time: '21:30',
    start_time: '21:30',
    duration_minutes: 60,
    syllabus: '',
    instructions: '',
    status: 'open',
    registration_link:
      'https://online-test.classplusapp.com/?testId=6b01bf60f9a7e673f6c405fc&defaultLanguage=en',
    registration_url:
      'https://online-test.classplusapp.com/?testId=6b01bf60f9a7e673f6c405fc&defaultLanguage=en',
    display_order: 4,
    is_published: true,
  },
];

export const PRIOR_RESULTS_BATCH_SYNC_KEYS = [
  'results_batch_2026_11_v4_synced',
  'results_batch_2026_11_v5_synced',
  'results_batch_2026_11_v6_synced',
];
export const RESULTS_BATCH_SYNC_KEY = 'results_batch_2026_11_v7_synced';

export const RESULT_POSTER_UPDATES: Array<{
  matchIds: string[];
  matchNames: string[];
  student_name: string;
  photo_url: string;
}> = [
  {
    matchIds: ['UlgaesEIzfL8cSfRdvcp'],
    matchNames: ['akash borulkar'],
    student_name: 'Akash Borulkar',
    photo_url: '/assets/gurukul/results/image_0ce81881.webp',
  },
  {
    matchIds: ['IVMhR8qcO3i0aMZIlFjk'],
    matchNames: ['shreejeet golhait', 'shrijeet golhait'],
    student_name: 'Shrijeet Golhait',
    photo_url: '/assets/gurukul/results/image_eb35deb2.webp',
  },
];

export function getPendingResultPatch(
  rec: Pick<StudentResult, 'id' | 'student_name' | 'score' | 'category' | 'achievement_title' | 'photo_url'>
): Partial<Pick<StudentResult, 'student_name' | 'photo_url' | 'score'>> | null {
  const normName = (rec.student_name || '').trim().toLowerCase();
  const posterMatch = RESULT_POSTER_UPDATES.find(
    (u) => u.matchIds.includes(rec.id) || u.matchNames.includes(normName)
  );

  const patch: Partial<Pick<StudentResult, 'student_name' | 'photo_url' | 'score'>> = {};
  if (posterMatch) {
    if (rec.student_name !== posterMatch.student_name) {
      patch.student_name = posterMatch.student_name;
    }
    if (rec.photo_url !== posterMatch.photo_url) {
      patch.photo_url = posterMatch.photo_url;
    }
  }

  const section = resolveResultSection({
    category: rec.category,
    achievement_title: rec.achievement_title,
  });
  const effectiveName = (patch.student_name || rec.student_name || '').trim().toLowerCase();
  if (section === 'IIT-JEE' && !effectiveName.includes('omkar')) {
    const rawScore = (rec.score || '').trim();
    if (rawScore && !/\breserved\b/i.test(rawScore)) {
      patch.score = `${rawScore} (Reserved)`.slice(0, 60);
    }
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

export const LATEST_UPLOADED_RESULTS: StudentResult[] = [
  {
    id: 'res-sarthak-athawale',
    student_name: 'Sarthak Athawale',
    achievement_title: 'JEE Advanced',
    score: 'AIR 24 (PRE)',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_5_1254x1254_d2f78876.webp',
    document_url: '',
    display_order: 7,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'res-varad-bochare',
    student_name: 'Varad V. Bochare',
    achievement_title: 'JEE Advanced',
    score: 'AIR 738',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_e58b14c0.webp',
    document_url: '',
    display_order: 8,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-soumyadeep-giri',
    student_name: 'Soumyadeep Giri',
    achievement_title: 'JEE Advanced',
    score: 'AIR 1803',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_1_1254x1254_beb95bdc.webp',
    document_url: '',
    display_order: 9,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-gururav-gaikwad',
    student_name: 'Gururav Gaikwad',
    achievement_title: 'JEE Advanced',
    score: 'AIR 2502',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_2_1254x1254_bd849c56.webp',
    document_url: '',
    display_order: 10,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-shubham-nemane',
    student_name: 'Shubham D. Nemane',
    achievement_title: 'JEE Advanced',
    score: 'AIR 4302',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_bbd5b0e7.webp',
    document_url: '',
    display_order: 11,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-pranav-gaikwad',
    student_name: 'Pranav K. Gaikwad',
    achievement_title: 'JEE Advanced',
    score: 'AIR 4884',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_c24c3524.webp',
    document_url: '',
    display_order: 12,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-mahee-salunke',
    student_name: 'Mahee Salunke',
    achievement_title: 'JEE Advanced',
    score: 'AIR 6035',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_3_1254x1254_641dd8d5.webp',
    document_url: '',
    display_order: 13,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-amey-nimbalkar',
    student_name: 'Amey M. Nimbalkar',
    achievement_title: 'JEE Advanced',
    score: 'AIR 6219',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_e434d8dc.webp',
    document_url: '',
    display_order: 14,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-jayesh-nemade',
    student_name: 'Jayesh P. Nemade',
    achievement_title: 'JEE Advanced',
    score: 'AIR 8539',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_7_1254x1254_fef39c36.webp',
    document_url: '',
    display_order: 15,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-athrva-sonawane',
    student_name: 'Athrva Sonawane',
    achievement_title: 'JEE Advanced',
    score: 'AIR 9642',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_4_1254x1254_31899bee.webp',
    document_url: '',
    display_order: 16,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-aniket-ghuge',
    student_name: 'Aniket Ghuge',
    achievement_title: 'JEE Advanced',
    score: 'AIR 10322',
    category: 'JEE Advanced',
    academic_year: '',
    photo_url: '/assets/gurukul/results/Gurukul_Result_6_1254x1254_0f9e2e0f.webp',
    document_url: '',
    display_order: 17,
    is_featured: false,
    is_published: true,
  },
];

export const NEET_UPLOADED_RESULTS: StudentResult[] = [
  {
    id: 'res-utkarsh-zawar',
    student_name: 'Utkarsh Zawar',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_a445aa08.webp',
    document_url: '',
    display_order: 18,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'res-yash-rathi',
    student_name: 'Yash Rathi',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_f87a5bd1.webp',
    document_url: '',
    display_order: 19,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-prasad-wahatule',
    student_name: 'Prasad Wahatule',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_1c150f0f.webp',
    document_url: '',
    display_order: 20,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-suyash-kulkarni',
    student_name: 'Suyash Kulkarni',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_690738ba.webp',
    document_url: '',
    display_order: 21,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-saket-deokar',
    student_name: 'Saket Deokar',
    achievement_title: 'NEET-UG · Selected at AIIMS Bhopal (MBBS)',
    score: 'AIIMS Bhopal (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_69e5e73d.webp',
    document_url: '',
    display_order: 22,
    is_featured: true,
    is_published: true,
  },
  {
    id: 'res-rahul-tupe',
    student_name: 'Rahul Tupe',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_286fec00.webp',
    document_url: '',
    display_order: 23,
    is_featured: false,
    is_published: true,
  },
  {
    id: 'res-ruchita-kulkarni',
    student_name: 'Ruchita Kulkarni',
    achievement_title: 'NEET-UG · Selected at AIIMS (MBBS)',
    score: 'AIIMS (MBBS)',
    category: 'NEET',
    academic_year: '',
    photo_url: '/assets/gurukul/results/image_d64f0e3d.webp',
    document_url: '',
    display_order: 24,
    is_featured: false,
    is_published: true,
  },
];

export const DEFAULT_RESULTS: StudentResult[] = [
  {
    id: 'res-atharv-nandapurkar',
    student_name: 'Atharv Nandapurkar',
    achievement_title: 'IIT-JEE',
    score: 'AIR 3 (Reserved)',
    category: 'IIT-JEE',
    class_level: 'Class 12',
    academic_year: '2025-26',
    photo_url: SITE_IMAGES.resultPoster,
    document_url: '',
    display_order: 1,
    is_featured: true,
    is_published: true,
  },
  ...LATEST_UPLOADED_RESULTS,
  ...NEET_UPLOADED_RESULTS,
];

export function mergePendingResults(
  dbItems: StudentResult[],
  customizedModules: string[] = []
): StudentResult[] {
  const isCustomized = customizedModules.includes('results');
  const isBatchSynced = customizedModules.includes(RESULTS_BATCH_SYNC_KEY);

  if (isBatchSynced) {
    return dbItems;
  }

  const isPriorBatchSynced = PRIOR_RESULTS_BATCH_SYNC_KEYS.some((k) =>
    customizedModules.includes(k)
  );
  const baseRaw = isCustomized || dbItems.length > 0 ? dbItems : DEFAULT_RESULTS;
  const base = baseRaw.map((item) => {
    const patch = getPendingResultPatch(item);
    return patch ? { ...item, ...patch } : item;
  });

  const existingIds = new Set(base.map((r) => r.id));
  const existingNames = new Set(base.map((r) => (r.student_name || '').trim().toLowerCase()));

  const pendingJee = isPriorBatchSynced
    ? []
    : LATEST_UPLOADED_RESULTS.filter(
        (item) =>
          !existingIds.has(item.id) &&
          !existingNames.has((item.student_name || '').trim().toLowerCase())
      );

  const pendingNeet = NEET_UPLOADED_RESULTS.filter(
    (item) =>
      !existingIds.has(item.id) &&
      !existingNames.has((item.student_name || '').trim().toLowerCase())
  );

  return [...base, ...pendingJee, ...pendingNeet].sort(
    (a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)
  );
}

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-advait-padhye',
    display_name: 'Advait Padhye',
    role_or_class: 'Student · 11th & 12th Batch',
    quote:
      'I completed my 11th and 12th in Gurukul Classes. Earlier I felt less concentration in my studies, and after meeting Giri Sir, he helped improve my concentration, suggested the best approach to study, and gave me clear direction throughout.',
    rating: 5,
    photo_url: '',
    display_order: 1,
    is_published: true,
  },
];

export const DEFAULT_GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: 'alb-campus-classrooms',
    title: 'Campus and classrooms',
    description: 'Photographs from the institute.',
    cover_image_url: SITE_IMAGES.galleryCampus,
    display_order: 0,
    is_published: true,
  },
];

export const REPRESENTATIVE_GALLERY: GalleryMedia[] = [
  {
    id: 'gal-campus-main',
    album_id: 'alb-campus-classrooms',
    title: 'CAMPUS',
    file_url: SITE_IMAGES.galleryCampus,
    caption: 'CAMPUS',
    media_type: 'image',
    display_order: 1,
    is_published: true,
  },
  {
    id: 'gal-study-group',
    album_id: 'alb-campus-classrooms',
    title: 'Study group & mentoring',
    file_url: SITE_IMAGES.mentoring,
    caption: 'Guided practice and individual mentoring.',
    media_type: 'image',
    display_order: 2,
    is_published: true,
  },
  {
    id: 'gal-residential',
    album_id: 'alb-campus-classrooms',
    title: 'Residential Campus',
    file_url: SITE_IMAGES.campusResidential,
    caption: 'Safe, disciplined residential campus for outstation students.',
    media_type: 'image',
    display_order: 3,
    is_published: true,
  },
  {
    id: 'gal-daycare',
    album_id: 'alb-campus-classrooms',
    title: 'Day-Care / Day-Boarding Facility',
    file_url: SITE_IMAGES.campusDaycare,
    caption: 'Supervised study sessions and doubt-clearing support.',
    media_type: 'image',
    display_order: 4,
    is_published: true,
  },
];

export const DEFAULT_BLOGS: BlogPost[] = [
  {
    id: 'how-to-build-a-revision-routine',
    title: 'How to build a revision routine that actually sticks',
    slug: 'how-to-build-a-revision-routine',
    category: 'Study guidance',
    excerpt:
      'Revision works when it is scheduled, not when it is left to the last week. Here is the weekly routine we recommend to our students.',
    content: `Most students do not fail because they did not study. They struggle because the revision never happens in a planned way.

## Revise in short, fixed blocks

Pick two subjects for a 45-minute block each evening. Write down what you covered. A written log makes progress visible and stops you from re-reading the same chapter.

## Test yourself instead of only reading

Close the book and write what you remember. Then check. That single change is more useful than an extra hour of highlighting.

## Keep one full-length paper a week

Attempt a paper in one sitting, with a clock. Correct it the next day and list the three mistakes you will avoid next time.

## Ask before the doubt becomes a gap

Bring doubts to class the same week. A doubt that sits for a fortnight turns into a lost chapter.`,
    featured_image_url: SITE_IMAGES.mentoring,
    author: 'Institute desk',
    published_date: '2026-10-20',
    seo_title: '',
    seo_description: '',
    is_published: true,
  },
  {
    id: 'what-parents-should-ask-before-choosing-coaching',
    title: 'What parents should ask before choosing a coaching class',
    slug: 'what-parents-should-ask-before-choosing-coaching',
    category: 'Admissions',
    excerpt:
      'Batch size, teacher continuity and how progress is reported matter more than the size of the advertisement.',
    content: `Before you pay a fee, ask these questions at the institute.

## Who teaches the subject?

Ask to meet the actual subject teacher, not only the counsellor. Continuity through the year matters.

## How large is the batch?

A batch that is too large cannot be tracked. Ask the exact strength for your child's class.

## How will I know about progress?

Ask how often tests happen and how the results reach you. A written weekly or monthly update is more useful than a phone call only when marks fall.

## What happens if my child falls behind?

There should be a clear answer: doubt hours, extra practice sets, or a conversation with the parent — not just a warning.`,
    featured_image_url: SITE_IMAGES.campusResidential,
    author: 'Institute desk',
    published_date: '2026-10-05',
    seo_title: '',
    seo_description: '',
    is_published: true,
  },
];

export const DEFAULT_PAGE_TEXTS: Record<PageTextKey, PageText> = {
  results: {
    id: 'results',
    eyebrow: 'Achievements',
    title: 'Results and academic achievements',
    description:
      "Every record on this page is entered and verified by the institute, and published only with the student's consent.",
    empty_title: 'No results published yet',
    empty_description:
      "The institute publishes a result only after verification and written consent from the student's family.",
    extra_label_1: 'Result section',
    extra_label_2: 'All Sections',
    extra_label_3: 'Academic year',
  },
  exams: {
    id: 'exams',
    eyebrow: 'Assessments',
    title: 'Examination announcements',
    description:
      'Test and examination schedules published by the institute. Instructions and registration details are shared with each announcement.',
    empty_title: 'No exam matches these filters',
    empty_description: 'Try clearing a filter or searching for a different exam.',
  },
  lectures: {
    id: 'lectures',
    eyebrow: 'Video library',
    title: 'Recorded lectures',
    description:
      'Revision explanations recorded by our subject faculty so students can review key concepts at home.',
    empty_title: 'No published lectures yet',
    empty_description:
      'Recorded lectures will appear here once the faculty publishes them. Until then, please attend the scheduled classes at the institute.',
    extra_label_1: 'Watch lecture',
  },
  faculty: {
    id: 'faculty',
    eyebrow: 'Our teachers',
    title: 'Faculty and mentors',
    description:
      'Subject teachers who work with the same students through the year — tracking daily practice, tests and doubts.',
    empty_title: 'Faculty profiles are being added',
    empty_description: 'Teaching profiles appear here once the institute publishes them.',
  },
  testimonials: {
    id: 'testimonials',
    eyebrow: 'Student voices',
    title: 'Testimonials',
    description:
      'Feedback is published here only after a student or parent approves it. Nothing is written on their behalf.',
    empty_title: 'No testimonials published yet',
    empty_description:
      'Approved student feedback will appear here. The institute publishes a testimonial only with permission.',
  },
  gallery: {
    id: 'gallery',
    eyebrow: 'Gallery',
    title: 'Inside the institute',
    description:
      'Classrooms, study spaces and moments from the academic year. Photographs of students are published only with permission.',
    empty_title: 'No photographs in this album yet',
    empty_description: 'Photographs uploaded from the admin console will appear here.',
    extra_label_1: 'All albums',
  },
  blogs: {
    id: 'blogs',
    eyebrow: 'Newsroom',
    title: 'News and articles',
    description: 'Institute notices, exam guidance and study advice for students and parents.',
    empty_title: 'No article matches this search',
    empty_description: 'Try a different search term or category.',
  },
  contact: {
    id: 'contact',
    eyebrow: 'Contact',
    title: 'Talk to the institute',
    description:
      'Call us during office hours, send an email, or submit an enquiry and our team will get back to you.',
    secondary_title: 'Send an enquiry',
    secondary_description: 'Our admissions team usually responds within one working day.',
    cta_label: 'Send enquiry',
    extra_label_1: 'Chat on WhatsApp',
    extra_label_2: 'Open in Google Maps',
  },
  admission: {
    id: 'admission',
    eyebrow: 'Admissions',
    title: 'Apply for admission',
    description:
      'Submit the application below. Our team will call you to explain batch timings, subjects and the fee structure before you confirm a seat.',
    secondary_title: 'Admission application',
    secondary_description: 'Fields marked with * are required.',
    cta_label: 'Submit admission application',
    extra_label_1: 'How admission works',
    extra_label_2: 'Institute address',
  },
  about: {
    id: 'about',
    eyebrow: 'About us',
    title: 'Our story & philosophy',
    description: 'Academic discipline',
    secondary_eyebrow: 'How we teach',
    secondary_title: 'Meet our teachers and review the batch plan',
    cta_label: 'Apply for admission',
    extra_label_1: 'Study with Enjoyment · Success with Excellence',
    extra_label_2: 'Visit the institute',
    extra_label_3: 'View courses',
  },
  footer: {
    id: 'footer',
    eyebrow: 'Footer',
    title: 'Quick links',
    description: 'Courses',
    secondary_title: 'Contact',
    secondary_description: 'Privacy Policy',
    extra_label_1: 'Terms & Conditions',
    extra_label_2: 'Admin Console',
  },
  course_detail: {
    id: 'course_detail',
    eyebrow: 'Admission / Enquiry',
    title: 'About this programme',
    description:
      'Share your details and our admissions team will confirm batch timings and seat availability.',
    secondary_eyebrow: 'Ready to apply?',
    secondary_title: 'Complete full admission form',
    cta_label: 'Submit enquiry',
    extra_label_1: 'All courses',
  },
  blog_detail: {
    id: 'blog_detail',
    eyebrow: 'Article',
    title: 'Thinking about admission?',
    description: 'Speak to the admissions team about batches, subjects and fees.',
    cta_label: 'Apply for admission',
    extra_label_1: 'All articles',
    extra_label_2: 'Contact us',
  },
};

export const DEFAULT_SEO_LOCK_CONFIG = {
  seo_bill_lock_enabled: false,
  seo_bill_title: 'SEO & Google Search Console Bill Pending',
  seo_bill_message:
    'Website front-end display is currently paused due to pending SEO & Google Search Console service billing. Please settle the due amount below to restore live access.',
  seo_bill_base_amount: 1500,
  seo_bill_gst_percent: 18,
  seo_bill_upi_id: '',
  seo_bill_qr_url: '',
  seo_bill_paid_count: 1,
  seo_bill_remaining_count: 4,
};

export const DEFAULT_VAULT_PIN = '2026';

export async function hashVaultPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`gurukul_seo_vault:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16).padStart(12, '0')}`;
}

export const DEFAULT_SEO_BILLING_VAULT: Omit<SeoBillingVault, 'pin_hash' | 'id' | 'updated_at'> = {
  package_title: 'SEO & Google Search Console Billing Plan (1 Paid · 4 Remaining)',
  search_console_property: 'https://search.google.com/search-console',
  upi_id: '',
  upi_name: "Giri Sir's Gurukul Classes — SEO & Search Console",
  payment_qr_url: '',
  notes: 'Milestone schedule: ₹1,500 + 18% GST per installment (1 paid, 4 remaining SEO & Search Console deliverables).',
  milestones: [
    {
      id: 'seo-step-1',
      step_number: 1,
      title: 'On-Page SEO & Meta Tags Setup',
      description: 'Title tags, meta descriptions, keywords, Open Graph & institute schema configured.',
      amount: 1500,
      status: 'paid',
      paid_date: 'Advance Paid',
      reference_id: 'STEP-1-SETTLED',
      payment_method: 'UPI',
    },
    {
      id: 'seo-step-2',
      step_number: 2,
      title: 'Google Search Console Verification & Sitemap',
      description: 'Verify domain/meta tag in Search Console and submit /sitemap.xml & /robots.txt.',
      amount: 1500,
      status: 'due',
      paid_date: '',
      reference_id: '',
      payment_method: '',
    },
    {
      id: 'seo-step-3',
      step_number: 3,
      title: 'Search Indexing & Rich Course/Result Schema',
      description: 'Submit key pages for Google indexing and configure rich search snippets.',
      amount: 1500,
      status: 'pending',
      paid_date: '',
      reference_id: '',
      payment_method: '',
    },
    {
      id: 'seo-step-4',
      step_number: 4,
      title: 'Local Sambhajinagar SEO & Speed Optimization',
      description: 'Image optimization, mobile page speed tuning, and regional NEET/JEE search terms.',
      amount: 1500,
      status: 'pending',
      paid_date: '',
      reference_id: '',
      payment_method: '',
    },
    {
      id: 'seo-step-5',
      step_number: 5,
      title: 'Final Search Console Coverage Audit & Handover',
      description: 'Full Search Console crawl health verification, sitemap coverage check & reporting.',
      amount: 1500,
      status: 'pending',
      paid_date: '',
      reference_id: '',
      payment_method: '',
    },
  ],
};


