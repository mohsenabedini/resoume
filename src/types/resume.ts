export type TemplateId = 'classic' | 'sidebar' | 'editorial';

export type AccentId = 'navy' | 'teal' | 'charcoal' | 'burgundy';

export type PhotoShape = 'portrait' | 'square' | 'circle';

export type DensityMode = 'compact' | 'normal' | 'spacious';

export type SkillCategory = 'technical' | 'software' | 'soft';

export type LanguageLevel =
  | 'مقدماتی'
  | 'متوسط'
  | 'پیشرفته'
  | 'مسلط'
  | 'زبان مادری';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  birthYear: string;
  maritalStatus: string;
  militaryStatus: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  photoDataUrl: string | null;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  field: string;
  institution: string;
  startDate: string;
  endDate: string;
  gpa: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  level: 1 | 2 | 3 | 4 | 5;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: LanguageLevel;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  year: string;
  link: string;
  description: string;
}

export interface ResumeData {
  personal: PersonalInfo;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
  languages: LanguageItem[];
  projects: ProjectItem[];
}

export interface ResumeSettings {
  template: TemplateId;
  accent: AccentId;
  photoShape: PhotoShape;
  density: DensityMode;
  showPhoto: boolean;
}

export interface ValidationErrors {
  fullName?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface AccentPreset {
  id: AccentId;
  label: string;
  primary: string;
  primaryDark: string;
  softBg: string;
  border: string;
}

export interface TemplatePreset {
  id: TemplateId;
  title: string;
  subtitle: string;
}
