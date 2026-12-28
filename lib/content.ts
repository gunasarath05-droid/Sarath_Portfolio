/** All portfolio content lives here. Every template reads from this file. */

export const me = {
  name: 'Sarath G',
  nameTamil: 'சரத்',
  role: 'Full stack web developer',
  city: 'Chennai',
  email: 'gunasarath2@gmail.com',
  phone: '+91 90426 64495',
  linkedin: 'https://linkedin.com/in/sarath-g-48030a326',
  github: 'https://github.com/gunasarath05-droid',
  summary:
    'I build websites end to end: responsive frontends in Next.js and React, backends in Django, and role-based portals, from the first requirement to deployment. Right now I am learning React Native, with one mobile app built.',
};

export type SceneId =
  | 'shop' | 'hospital' | 'school' | 'houses' | 'car' | 'ledger' | 'lamp' | 'boat' | 'speaker';

export const work: { industry: string; text: string; stack: string; scene: SceneId }[] = [
  { industry: 'E-commerce', scene: 'shop', stack: 'Next.js, React.js, Django', text: 'Two online stores. One has Razorpay checkout and Shiprocket tracking, the other has three role-based portals.' },
  { industry: 'Healthcare', scene: 'hospital', stack: 'Next.js, React.js, Django', text: 'A multi-language site for a hospital wastewater treatment company, and a clinic site.' },
  { industry: 'Education', scene: 'school', stack: 'React.js, Django', text: 'A school CMS with separate portals for admins, staff and students.' },
  { industry: 'Real estate', scene: 'houses', stack: 'Next.js, Django', text: 'Three websites: one corporate site and two landing pages.' },
  { industry: 'Automotive', scene: 'car', stack: 'React.js, Django', text: 'Two websites, one of them with its own admin panel.' },
  { industry: 'Accounting', scene: 'ledger', stack: 'Next.js, Django', text: 'A tax firm website with a separate admin panel.' },
  { industry: 'Non-profit', scene: 'lamp', stack: 'Next.js, NextAPI', text: 'A donation website with Razorpay payments and 80G invoices.' },
  { industry: 'Marine', scene: 'boat', stack: 'Next.js', text: 'A company website with its complete frontend rebuilt.' },
  { industry: 'Digital marketing', scene: 'speaker', stack: 'Next.js', text: 'Three websites: an agency site and two landing pages.' },
];

export const skills = [
  { group: 'Languages', items: ['JavaScript', 'Python', 'HTML5', 'CSS3'] },
  { group: 'Frontend', items: ['Next.js', 'React.js', 'Tailwind CSS', 'Bootstrap'] },
  { group: 'Backend', items: ['Django', 'Node.js', 'Express.js', 'NextAPI', 'REST APIs'] },
  { group: 'Database', items: ['PostgreSQL', 'MongoDB', 'SQLite'] },
  { group: 'Integrations', items: ['Razorpay', 'Shiprocket', 'Google Sheets'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'npm', 'Figma'] },
  { group: 'Learning now', items: ['React Native'] },
];

export const jobs = [
  {
    title: 'Web Developer / UI Developer', place: 'EC4YOU, Chennai', dates: 'Dec 2025 to now',
    points: [
      'Delivered 16 web projects using Next.js, React.js and Django.',
      'Built role-based portals for 5 user roles across 2 platforms, plus 3 admin panels.',
      'Added Razorpay payments to 2 websites, with Shiprocket shipment tracking on 1.',
      'Built email lead follow-up, Google Sheets integration and 80G donation invoices.',
    ],
  },
  {
    title: 'MERN Stack Developer Intern', place: 'WHY Global Services', dates: 'Mar 2025 to Nov 2025',
    points: [
      'Built full stack web applications with the MERN stack over 9 months.',
      'Designed responsive UI components with React.js, Bootstrap and Figma.',
      'Worked with senior developers from requirements to production deployment.',
    ],
  },
];

export const personal: { title: string; text: string; stack: string; href?: string }[] = [
  { title: 'Bigbasz', text: 'An online store with cart, checkout, user accounts and an admin panel.', stack: 'React.js, Tailwind CSS, Express.js, MongoDB', href: 'https://bigbasz.vercel.app' },
  { title: 'Work management app', text: 'My first mobile app, built while learning.', stack: 'React Native' },
  { title: 'Interface designs', text: 'A music player and a flight booking interface.', stack: 'Figma' },
];

export const education = [
  { title: 'B.E. Electronics and Communication Engineering', text: 'AKT Memorial College of Engineering & Technology, Kallakurichi. CGPA 7.8', dates: '2021 to 2025' },
  { title: 'Postgraduate Certificate in Full Stack Development', text: 'WHY TAP', dates: '2025' },
  { title: 'UI/UX Color Theory', text: 'WHY TAP', dates: '' },
  { title: 'Higher Secondary (HSC)', text: "St. John's Higher Secondary School, Trichy", dates: '2019 to 2021' },
];
