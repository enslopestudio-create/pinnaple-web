export type PageRoute = '/' | '/what-is-javator' | '/documentation';

export const ASSETS = {
  pinnapleLogo: '/assets/aistudio/WhatsApp_Image_2026-12-25_at_12.57.40_8a3ece31.jpeg',
  javatorLogo: '/assets/aistudio/javator_06b34186.png',
  jtarLogo: '/assets/aistudio/jtar_325f9f4b.png',
} as const;

export const INSTALLER = {
  filename: 'JavaTor_installer_windows_stable_x86_64.exe',
  downloadUrl: '/storage/JavaTor_installer_windows_stable_x86_64.exe',
  storagePath: 'public/storage/JavaTor_installer_windows_stable_x86_64.exe',
  platform: 'Windows (x86_64)',
  channel: 'Stable',
} as const;

export const COPY = {
  brandDomain: 'pinapple.company',
  companyName: 'pinnaple-dev',
  teamName: 'Just a Like',
  whatIsPinnaple:
    'pinnaple-dev is a company recently established by the "Just a Like" team—a gaming team that was popular in its time. They have launched this company to develop their first project, Javator. To learn more about Javator, please visit the "What is Javator" page.',
  whatIsJavator:
    'Javator is a tool for running OpenGL-based games or applications written in the Java programming language. It features specialized compilation optimizations designed to enhance performance for Java-based game development, leveraging OpenGL hardware acceleration. To ensure a smooth experience, please download the Javator patch via the "Downloads and Documentation" section.',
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
      'Click the primary download button to retrieve JavaTor_installer_windows_stable_x86_64.exe directly to your computer.',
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
