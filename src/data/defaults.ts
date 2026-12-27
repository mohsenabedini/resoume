import {
  AccentPreset,
  LanguageLevel,
  ResumeData,
  ResumeSettings,
  SkillCategory,
  TemplatePreset,
} from '../types/resume';

export const SAMPLE_PORTRAIT_PATH =
  '/src/assets/images/sample_portrait_photo_1798348273963.jpg';

export const ACCENT_PRESETS: AccentPreset[] = [
  {
    id: 'navy',
    label: 'سرمه‌ای اجرایی',
    primary: '#1E3A5F',
    primaryDark: '#162B47',
    softBg: '#F1F5F9',
    border: '#CBD5E1',
  },
  {
    id: 'teal',
    label: 'سبز یشمی تیره',
    primary: '#1F4E46',
    primaryDark: '#163A34',
    softBg: '#F0F5F4',
    border: '#C6D9D5',
  },
  {
    id: 'charcoal',
    label: 'ذغالی کلاسیک',
    primary: '#1F2937',
    primaryDark: '#111827',
    softBg: '#F3F4F6',
    border: '#D1D5DB',
  },
  {
    id: 'burgundy',
    label: 'عنابی تیره',
    primary: '#6B2737',
    primaryDark: '#4F1B28',
    softBg: '#F8F2F4',
    border: '#DEC9CE',
  },
];

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: 'classic',
    title: 'کلاسیک اجرایی',
    subtitle: 'تک‌ستونه رسمی، ایده‌آل برای شرکت‌ها، بانک‌ها و جایگاه‌های مدیریتی',
  },
  {
    id: 'sidebar',
    title: 'مدرن دو ستونه',
    subtitle: 'ستون کناری رنگی برای عکس و مهارت‌ها با تمرکز بالا روی سوابق شغلی',
  },
  {
    id: 'editorial',
    title: 'مینیمال سردبیری',
    subtitle: 'چیدمان مجله‌ای با خط زمان مشخص در حاشیه و فضای تنفس سخاوتمندانه',
  },
];

export const DEGREE_OPTIONS = [
  'دیپلم',
  'کاردانی',
  'کارشناسی',
  'کارشناسی ارشد',
  'دکترا',
  'دوره تخصصی',
];

export const MARITAL_OPTIONS = ['', 'مجرد', 'متأهل'];

export const MILITARY_OPTIONS = [
  '',
  'پایان خدمت',
  'معافیت دائم',
  'معافیت تحصیلی',
  'مشمول',
  'غیرمشمول',
];

export const SKILL_CATEGORY_LABELS: Record<SkillCategory, string> = {
  technical: 'مهارت‌های تخصصی',
  software: 'ابزارها و نرم‌افزارها',
  soft: 'مهارت‌های نرم',
};

export const SKILL_LEVEL_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'آشنا',
  2: 'مقدماتی',
  3: 'متوسط',
  4: 'پیشرفته',
  5: 'حرفه‌ای',
};

export const LANGUAGE_LEVEL_OPTIONS: LanguageLevel[] = [
  'مقدماتی',
  'متوسط',
  'پیشرفته',
  'مسلط',
  'زبان مادری',
];

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: 'classic',
  accent: 'navy',
  photoShape: 'portrait',
  density: 'normal',
  showPhoto: true,
};

export const SAMPLE_RESUME: ResumeData = {
  personal: {
    fullName: 'امیرحسین رضایی',
    jobTitle: 'معمار نرم‌افزار و مدیر فنی محصولات وب',
    email: 'amir.rezaei@example.ir',
    phone: '0912-345-6789',
    city: 'تهران',
    birthYear: '1373',
    maritalStatus: 'متأهل',
    militaryStatus: 'پایان خدمت',
    website: 'amirrezaei.ir',
    linkedin: 'linkedin.com/in/amirrezaei',
    github: 'github.com/amirrezaei',
    summary:
      'مهندس نرم‌افزار و راهبر فنی با بیش از ۸ سال سابقه طراحی و توسعه سامانه‌های مقیاس‌پذیر وب و پلتفرم‌های ابری. متمرکز بر کیفیت معماری، بهینه‌سازی عملکرد در ترافیک بالا و هدایت تیم‌های مهندسی چابک برای تحویل قابل اتکا محصولات دیجیتال.',
    photoDataUrl: SAMPLE_PORTRAIT_PATH,
  },
  experiences: [
    {
      id: 'exp-1',
      role: 'معمار نرم‌افزار و راهبر تیم فنی',
      company: 'شرکت فناوری‌های ابری سپهر',
      location: 'تهران',
      startDate: '1401',
      endDate: '',
      isCurrent: true,
      description:
        'هدایت تیم ۱۰ نفره توسعه بک‌اند و فرانت‌اند برای بازطراحی هسته پردازش سفارش‌ها.\nکاهش زمان پاسخگویی APIها به میزان ۴۸ درصد با پیاده‌سازی کش توزیع‌شده و بهینه‌سازی کوئری‌ها.\nطراحی فرایند استقرار پیوسته (CI/CD) و استانداردهای بررسی کد در کل سازمان.',
    },
    {
      id: 'exp-2',
      role: 'توسعه‌دهنده ارشد فول‌استک',
      company: 'استودیو محصول‌پردازی داده‌نگار',
      location: 'تهران',
      startDate: '1398',
      endDate: '1401',
      isCurrent: false,
      description:
        'توسعه داشبوردهای تحلیلی بلادرنگ با React، TypeScript و Node.js برای بیش از ۱۲۰ هزار کاربر فعال.\nهمکاری نزدیک با تیم‌های محصول و طراحی جهت پیاده‌سازی دیزاین‌سیستم یکپارچه و قابل دسترس.\nمشارکت در مهاجرت پایگاه‌داده اصلی به PostgreSQL بدون توقف سرویس.',
    },
    {
      id: 'exp-3',
      role: 'برنامه‌نویس فرانت‌اند',
      company: 'آژانس دیجیتال آوا',
      location: 'اصفهان',
      startDate: '1396',
      endDate: '1398',
      isCurrent: false,
      description:
        'پیاده‌سازی بیش از ۱۵ وب‌اپلیکیشن واکنش‌گرا و فروشگاه اینترنتی با سرعت بارگذاری بالا.\nبهینه‌سازی سئو فنی و دسترس‌پذیری رابط کاربری مطابق استانداردهای وب.',
    },
  ],
  educations: [
    {
      id: 'edu-1',
      degree: 'کارشناسی ارشد',
      field: 'مهندسی نرم‌افزار',
      institution: 'دانشگاه صنعتی شریف',
      startDate: '1396',
      endDate: '1398',
      gpa: '18.25',
    },
    {
      id: 'edu-2',
      degree: 'کارشناسی',
      field: 'مهندسی کامپیوتر',
      institution: 'دانشگاه صنعتی اصفهان',
      startDate: '1392',
      endDate: '1396',
      gpa: '17.60',
    },
  ],
  skills: [
    { id: 'sk-1', name: 'TypeScript / JavaScript', category: 'technical', level: 5 },
    { id: 'sk-2', name: 'React & Next.js', category: 'technical', level: 5 },
    { id: 'sk-3', name: 'Node.js & PostgreSQL', category: 'technical', level: 4 },
    { id: 'sk-4', name: 'معماری میکروسرویس و REST', category: 'technical', level: 4 },
    { id: 'sk-5', name: 'Docker & CI/CD', category: 'software', level: 4 },
    { id: 'sk-6', name: 'Git & Linux', category: 'software', level: 5 },
    { id: 'sk-7', name: 'Figma (تحویل طراحی)', category: 'software', level: 3 },
    { id: 'sk-8', name: 'رهبری تیم و مربی‌گری', category: 'soft', level: 5 },
    { id: 'sk-9', name: 'مدیریت پروژه چابک (Scrum)', category: 'soft', level: 4 },
  ],
  languages: [
    { id: 'lng-1', name: 'فارسی', level: 'زبان مادری' },
    { id: 'lng-2', name: 'انگلیسی', level: 'پیشرفته' },
  ],
  projects: [
    {
      id: 'prj-1',
      title: 'سامانه پایش مالی و گزارش‌گیری سازمانی',
      role: 'معمار و توسعه‌دهنده اصلی',
      year: '1402',
      link: 'github.com/amirrezaei/fin-ops',
      description:
        'طراحی سامانه یکپارچه تجمیع تراکنش‌ها و تولید خودکار گزارش‌های اکسل و PDF برای واحدهای مالی.',
    },
    {
      id: 'prj-2',
      title: 'دیزاین‌سیستم متن‌باز راست‌به‌چپ',
      role: 'خالق و نگه‌دارنده',
      year: '1401',
      link: 'github.com/amirrezaei/rtl-kit',
      description:
        'مجموعه کامپوننت‌های دسترس‌پذیر با تمرکز بر تایپوگرافی دقیق فارسی و استانداردهای RTL.',
    },
  ],
};

export const EMPTY_RESUME: ResumeData = {
  personal: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    city: '',
    birthYear: '',
    maritalStatus: '',
    militaryStatus: '',
    website: '',
    linkedin: '',
    github: '',
    summary: '',
    photoDataUrl: null,
  },
  experiences: [],
  educations: [],
  skills: [],
  languages: [],
  projects: [],
};
