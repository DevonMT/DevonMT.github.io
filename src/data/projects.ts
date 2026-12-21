// The project cards on the home page. `why` is the problem, `what` is what Devon built.
// Work projects stay general: no internal numbers beyond his own output.
export interface Project { title: string; href?: string; why: string; what: string; tools: string }

export const atWork: Project[] = [
  {
    title: 'Reports People Can Change', href: '/work/off-power-bi',
    why: 'A finished report is one person’s guess at what everybody needs.',
    what: 'I wrote the plan and built a prototype for web app reports that people can rearrange, save, and add notes to. There’s a demo you can try.',
    tools: 'Web apps, Power BI',
  },
  {
    title: 'A Morning Report That Checks Itself', href: '/work/morning-report',
    why: 'Everybody reads the morning sales report before anybody can catch a mistake in it.',
    what: 'I rebuilt it with 143 automated checks, then automated the four emails a colleague used to put together by hand every weekday.',
    tools: 'Power BI, Snowflake, Power Automate, Python',
  },
  {
    title: 'Who Uses the Reports We Pay For', href: '/work/report-usage',
    why: 'Power BI charges for each person, and I wanted to know how many of them open it.',
    what: 'A daily pipeline compares the license list with what people open. The dashboard shows seats that could be given back.',
    tools: 'Python, Microsoft Graph, Snowflake, Power BI',
  },
  {
    title: 'Season Performance',
    why: 'A daily report can’t answer questions about whole seasons.',
    what: 'I built a second report for those. People pick any mix of seasons to compare, open one event for its detail, and new seasons show up on their own.',
    tools: 'Power BI, DAX, Snowflake',
  },
  {
    title: 'Email Lists for Marketing',
    why: 'Marketing needs to reach people who came to some shows and skip people who came to others.',
    what: 'I redesigned the report they use to build those lists. It respects email opt-outs and has 59 checks behind it.',
    tools: 'Power BI, DAX, Snowflake',
  },
  {
    title: 'What Changes Spending at a Concert',
    why: 'Gate times, weather, and the kind of show could each change what people buy.',
    what: 'I tested all three against food and drink sales at our amphitheater, to see which ones made a difference.',
    tools: 'SQL, Python',
  },
  {
    title: 'Safer Warehouse Changes',
    why: 'One change to a warehouse can break every report that reads from it.',
    what: 'I set up how I make changes: the rollback goes in the same file, checks run in the pull request, and someone reviews it before it’s deployed.',
    tools: 'Snowflake, GitHub, Python',
  },
  {
    title: 'Ask Before Building',
    why: 'It’s easy to build a report nobody asked for.',
    what: 'I wrote an interview guide and a tracker for talking with department leaders about how they use data and where they get stuck.',
    tools: 'Interviews, planning',
  },
];

export const atHome: Project[] = [
  {
    title: 'A Data Warehouse at Home', href: '/work/home-warehouse',
    why: 'A bank feed can send the same purchase twice.',
    what: 'A small warehouse behind a finance app loads the data every morning, tests whether it makes sense, and sends an email naming any test that fails.',
    tools: 'Postgres, dbt, Dagster, Docker, Python',
  },
  {
    title: 'A Budget That Follows Payday',
    why: 'Most budgets run by the month, and a lot of paychecks don’t.',
    what: 'This finance app shows what’s left until the next payday, after the bills that haven’t come out yet.',
    tools: 'Python, FastAPI, Postgres, Plaid',
  },
  {
    title: 'Mise, for Groceries', href: '/work/apps#mise',
    why: 'Recipes come as photos, links, and pasted text. A store has aisles.',
    what: 'It turns any of those into one list, combines the duplicates, and sorts it by section of the store.',
    tools: 'React, TypeScript, AI',
  },
  {
    title: 'Keep, for Game Night', href: '/work/apps#keep',
    why: 'A tabletop game stalls while people look things up and try to agree on a date.',
    what: 'Character sheets are on everyone’s phone, the map is on the TV, and people can answer an email to say if they’re coming.',
    tools: 'TypeScript, Postgres',
  },
  {
    title: 'Rumpus, for a Room of People', href: '/work/apps#rumpus',
    why: 'Nobody wants to install something to play one party game.',
    what: 'One person hosts, and everybody else joins on their phone with a four-letter code. There are no accounts.',
    tools: 'TypeScript, React, WebSockets',
  },
  {
    title: 'Puzzles That Are Easy to Read', href: '/work/apps#puzzles',
    why: 'Someone in my family wanted puzzles with big, clear pieces.',
    what: 'Sudoku, Solitaire, Mahjong, and two daily puzzles. They have no ads and need no sign-in.',
    tools: 'React, TypeScript',
  },
];
