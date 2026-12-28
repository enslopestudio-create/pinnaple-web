export type PageRoute = '/' | '/what-is-javator' | '/documentation' | '/modder' | '/enterprise';

export const ASSETS = {
  pinnapleLogo: '/assets/aistudio/WhatsApp_Image_2026-12-25_at_12.57.40_8a3ece31.jpeg',
  javatorLogo: '/assets/aistudio/javator_06b34186.png',
  javatorEnterpriseLogo: '/assets/aistudio/WhatsApp_Image_2026-12-26_at_20.30.50_376c318d.jpeg',
  javatorModderLogo: '/assets/aistudio/WhatsApp_Image_2026-12-28_at_11.45.16_2c419a7a.jpeg',
  jtarLogo: '/assets/aistudio/jtar_325f9f4b.png',
} as const;

export const INSTALLER = {
  filename: 'javator-setup.exe',
  downloadUrl: '/storage/javator-setup.exe',
  storagePath: 'public/storage/javator-setup.exe',
  platform: 'Windows (x86_64)',
  channel: 'Stable',
} as const;

export const ENTERPRISE_INSTALLER = {
  filename: 'javator-enterprise-setup.exe',
  downloadUrl: '/storage/javator-enterprise-setup.exe',
  storagePath: 'public/storage/javator-enterprise-setup.exe',
  platform: 'Windows (x86_64)',
  channel: 'Enterprise',
} as const;

export const MODDER_INSTALLER = {
  filename: 'javator-modder-setup.exe',
  downloadUrl: '/storage/javator-modder-setup.exe',
  storagePath: 'public/storage/javator-modder-setup.exe',
  platform: 'Windows (x86_64)',
  channel: 'Modder Edition',
} as const;

export const COPY = {
  brandDomain: 'pinapple.company',
  companyName: 'pinnaple-dev',
  teamName: 'Just a Like',
  whatIsPinnaple:
    'pinnaple-dev is a company recently established by the "Just a Like" team—a gaming team that was popular in its time. They have launched this company to develop their first project, Javator. To learn more about Javator, please visit the "What is Javator" page.',
  whatIsJavator:
    'Javator is a tool for running OpenGL-based games or applications written in the Java programming language. It features specialized compilation optimizations designed to enhance performance for Java-based game development, leveraging OpenGL hardware acceleration. To ensure a smooth experience, please download the Javator patch via the "Downloads and Documentation" section.',
  whatIsEnterprise:
    'What do you get with Javator Enterprise? It includes features for Javator 3D games.',
  whatIsModder:
    'Javator Modder Edition is a dedicated Windows build of Javator distributed directly as javator-modder-setup.exe.',
  installDocumentation:
    'Open the documentation, go to the download section, select "Download Javator for Windows," download the file, open it, and then follow the download wizard.',
} as const;

export interface NavItem {
  label: string;
  href: PageRoute;
  sectionId?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '/' },
  { label: 'What is Javator', href: '/what-is-javator' },
  { label: 'Documentation', href: '/documentation' },
  { label: 'Downloads', href: '/documentation', sectionId: 'downloads' },
  { label: 'Modder Edition', href: '/modder' },
  { label: 'Enterprise Code', href: '/enterprise' },
];

export const INSTALL_STEPS = [
  {
    number: '01',
    title: 'Open the documentation',
    description:
      'Navigate to the Documentation page from the top menu to review requirements and installation notes before starting.',
  },
  {
    number: '02',
    title: 'Go to the download section',
    description:
      'Scroll down or jump straight to the Downloads section inside Documentation where the Windows installer is listed.',
  },
  {
    number: '03',
    title: 'Select "Download Javator for Windows"',
    description:
      'Click the primary download button to retrieve javator-setup.exe directly to your computer.',
  },
  {
    number: '04',
    title: 'Download and open the file',
    description:
      'Wait for the executable to finish downloading in your browser, then double-click the file to launch setup.',
  },
  {
    number: '05',
    title: 'Follow the download wizard',
    description:
      'Proceed through the guided installer prompts on Windows to finish installing Javator and its OpenGL patch.',
  },
] as const;
