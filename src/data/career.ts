// The one place for facts about Devon's work. The home page and the resume both
// read it. After a change, run `npm run build` and `npm run assets`.

export const EMAIL = 'devon.troedel@gmail.com';
export const LINKEDIN = 'https://linkedin.com/in/dtroedel';
export const GITHUB = 'https://github.com/DevonMT';
export const RESUME_PDF = '/devon-troedel-resume.pdf';

export interface Job {
  title: string;
  org: string;
  dates: string;
  line: string;
  bullets: string[];
}

export const jobs: Job[] = [
  {
    title: 'Data Engineer',
    org: 'Walton Arts Center',
    dates: 'Feb 2026 to present',
    line: 'I build and maintain the Snowflake warehouse and the Power BI reports for a performing arts center and its outdoor amphitheater, the Walmart AMP.',
    bullets: [
      'Build and maintain the Snowflake warehouse that brings together ticketing, food and beverage, education, and event-booking data. Merged 56 pull requests to it from late August to early December 2026, and 30 to the dashboards repository.',
      'Rebuilt the sales report staff read each morning as an eight-page Power BI report with 143 automated checks against separately calculated numbers.',
      'Automated four morning sales emails that were built by hand every weekday for about 60 staff. The send holds when the overnight numbers don’t update.',
      'Wrote the team’s dashboard testing standard. Four live dashboards have test suites, and commits to an untested one are blocked.',
      'Proposed moving reporting from Power BI to web apps, with a business plan and a working prototype.',
      'Made the case for a shared AI plan for the team, set it up, and run the account.',
    ],
  },
  {
    title: 'Referral Coordinator',
    org: 'Ozarks Community Hospital',
    dates: 'Oct 2025 to Feb 2026',
    line: 'I coordinated patient referrals.',
    bullets: ['Coordinated patient referrals.'],
  },
  {
    title: 'Software Engineer, Reports',
    org: 'ADP',
    dates: 'Jan 2022 to Mar 2025',
    line: 'I started as the only reporting engineer on specialized support contracts. The team grew to four or five, and I trained every new report specialist on it.',
    bullets: [
      'Started as the only reporting engineer on specialized support contracts, on a team that grew to four or five.',
      'Built custom reports for about two dozen clients in SQL, Crystal Reports, and Microsoft Report Builder, from requirements through testing and presentation.',
      'Set the team’s coding standards and trained every new report specialist.',
    ],
  },
  {
    title: 'Consultant',
    org: 'WorkForce Software, now part of ADP',
    dates: 'May 2019 to Jan 2022',
    line: 'I set up forecasting and scheduling software for clients and tuned it to match how each one runs.',
    bullets: [
      'Set up forecasting and scheduling software for clients, and tuned its models to match how each one runs.',
      'Gathered requirements with stakeholders and trained their teams.',
    ],
  },
  {
    title: 'Import Reconciliation Coordinator, Then Resolution Specialist II',
    org: 'Walmart',
    dates: 'Jun 2016 to May 2019',
    line: 'I taught myself VBA and cut about four hours a day from a reconciliation job. Later I built an internal support website for the Walmart Academies team.',
    bullets: [
      'Taught myself VBA and cut about four hours a day from a produce import reconciliation job.',
      'Built an internal support website for the Walmart Academies team, replacing a set of Excel and Outlook macros.',
    ],
  },
];

export const education = { degree: 'B.S. in Mathematics', school: 'Arkansas Tech University', dates: '2009 to 2014' };

export const project = {
  title: 'Home Data Warehouse',
  line: 'Postgres, dbt, and Dagster behind a personal finance app. It loads bank data every morning, and tests hold back the numbers when something looks wrong.',
};

export const skills: [string, string][] = [
  ['Warehouse and data', 'Snowflake, SQL, ELT, data modeling, dbt, Dagster, Postgres'],
  ['Reporting', 'Power BI, DAX, paginated reports, Crystal Reports, Microsoft Report Builder'],
  ['Code and automation', 'Python, TypeScript, JavaScript, Excel VBA, Power Automate, Git'],
  ['AI', 'AI coding tools for building and testing, running a team AI plan, connecting AI to Snowflake'],
];
