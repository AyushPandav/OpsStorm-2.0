import unstopLogo from '../assets/sponsers/Unstop-Logo-Blue-Large.jpg';
import pastGroupImg from '../assets/past_event/IMG-20260123-WA0193.jpg';
import pastDevTalkImg from '../assets/past_event/IMG-20260123-WA0104.jpg';
import pastLabImg from '../assets/past_event/IMG_20260123_103606.jpg';
import pastAwardsImg from '../assets/past_event/IMG-20260123-WA0294.jpg';

export type PipelineState = 'passed' | 'running' | 'pending';

export interface TimelineStage {
  id: string;
  jobName: string;
  dateLabel: string;
  title: string;
  note: string;
  startIso: string;
  endIso: string;
}

export interface RoundItem {
  number: string;
  code: string;
  title: string;
  summary: string;
  meta: string;
}

export interface RuleItem {
  label: string;
  detail: string;
}

export interface PrizeRow {
  position: string;
  reward: string;
  notes: string;
}

export interface JudgingCriterion {
  criterion: string;
  focus: string;
}

export interface EditionPhoto {
  id: string;
  src: string | null;
  alt: string;
  caption: string;
  layout: 'wide' | 'tall' | 'standard';
  focus?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SponsorItem {
  id: string;
  name: string;
  role: string;
  logo: string | null;
  url?: string;
}

export const EVENT_DATA = {
  meta: {
    eventName: 'OpsStorm 2.0',
    shortCode: 'OPSSTORM // 2.0',
    clubName: 'TBA',
    venue: 'APSIT, Thane',
    dateRange: '13–14 Feb 2027 (IST)',
    durationLabel: '24-Hour Hackathon',
    terminalCommand: '$ deploy --event hackathon',
    hackathonStartIso: '2027-02-13T09:00:00+05:30',
    hackathonEndIso: '2027-02-14T09:00:00+05:30',
    // Paste the live Unstop registration URL here when ready.
    unstopUrl: '',
  },

  about: {
    lead: 'Twenty-four hours at APSIT to take an idea from a problem statement to a working build.',
    paragraphs: [
      'OpsStorm 2.0 is a 24-hour student hackathon hosted at A. P. Shah Institute of Technology (APSIT). Teams go through an online PPT screening first, then spend a full day and night on campus building, debugging, and shipping under mentor check-ins.',
      'Organised by TBA. No filler tracks or overnight hype—just a quiet room, power strips, and a deadline.',
    ],
    sponsorsTitle: 'Our Sponsors & Partners',
    sponsors: [
      {
        id: 'unstop',
        name: 'Unstop',
        role: 'Platform Partner',
        logo: unstopLogo,
        url: '',
      },
      {
        id: 'sponsor-slot-2',
        name: 'Sponsor Slot 02',
        role: 'TBA',
        logo: null,
        url: '',
      },
      {
        id: 'sponsor-slot-3',
        name: 'Sponsor Slot 03',
        role: 'TBA',
        logo: null,
        url: '',
      },
      {
        id: 'sponsor-slot-4',
        name: 'Sponsor Slot 04',
        role: 'TBA',
        logo: null,
        url: '',
      },
    ] satisfies SponsorItem[],
  },

  rounds: [
    {
      number: '01',
      code: 'STAGE_01 // SCREENING',
      title: 'Online PPT Round',
      summary:
        'Submit your team’s problem statement, approach, and architecture deck online before submissions lock.',
      meta: '27 Jan – 7 Feb 2027',
    },
    {
      number: '02',
      code: 'STAGE_02 // BUILD',
      title: '24-Hour Live Build at APSIT',
      summary:
        'Shortlisted teams check in on campus for a 24-hour build sprint with mentor checkpoints along the way.',
      meta: '13–14 Feb 2027 · On-site',
    },
    {
      number: '03',
      code: 'STAGE_03 // DEMO',
      title: 'Final Judging — Top 15',
      summary:
        'The top 15 teams from the build phase demo their working product live to the judging panel.',
      meta: '14 Feb 2027 · Top 15',
    },
  ] satisfies RoundItem[],

  timeline: [
    {
      id: 'reg-open',
      jobName: 'init-registration',
      dateLabel: '23 Jan 2027',
      title: 'Registration opens (tentative)',
      note: 'Team sign-ups go live on Unstop.',
      startIso: '2027-01-23T00:00:00+05:30',
      endIso: '2027-01-26T23:59:59+05:30',
    },
    {
      id: 'ppt-start',
      jobName: 'round-1-ppt',
      dateLabel: '27 Jan 2027',
      title: 'Online PPT round starts',
      note: 'Submission portal opens for Round 1 decks.',
      startIso: '2027-01-27T00:00:00+05:30',
      endIso: '2027-02-06T23:59:59+05:30',
    },
    {
      id: 'ppt-close',
      jobName: 'lock-submissions',
      dateLabel: '7 Feb 2027',
      title: 'PPT submissions close',
      note: 'Hard cutoff for Round 1 deck uploads.',
      startIso: '2027-02-07T00:00:00+05:30',
      endIso: '2027-02-09T23:59:59+05:30',
    },
    {
      id: 'ppt-results',
      jobName: 'shortlist-publish',
      dateLabel: '10 Feb 2027',
      title: 'PPT results',
      note: 'Shortlisted teams notified for the on-campus round.',
      startIso: '2027-02-10T00:00:00+05:30',
      endIso: '2027-02-12T23:59:59+05:30',
    },
    {
      id: 'hackathon',
      jobName: 'deploy-24h-build',
      dateLabel: '13–14 Feb 2027',
      title: '24-hour hackathon at APSIT',
      note: 'On-campus build, mentoring, and Top 15 final judging.',
      startIso: '2027-02-13T09:00:00+05:30',
      endIso: '2027-02-14T18:00:00+05:30',
    },
  ] satisfies TimelineStage[],

  rules: [
    {
      label: 'Team size',
      detail: 'TBA (3–4 or 3–5 members — to be confirmed before registration opens).',
    },
    {
      label: 'Eligibility',
      detail: 'TBA (open to student teams; exact degree/year criteria to be confirmed).',
    },
    {
      label: 'College ID',
      detail: 'Every participant must carry a valid physical college ID card for on-campus check-in.',
    },
    {
      label: 'Originality',
      detail: 'All code, designs, and models must be built during the 24-hour window. Pre-built projects will be disqualified.',
    },
    {
      label: 'Allowed tools',
      detail: 'TBA (open-source libraries, APIs, and AI coding tools policy to be confirmed).',
    },
  ] satisfies RuleItem[],

  prizes: {
    headline: 'Prizes worth up to ₹40,000',
    note: 'Exact category split will be published once finalised.',
    rows: [
      { position: '1st Place', reward: 'TBA', notes: 'Winner' },
      { position: '2nd Place', reward: 'TBA', notes: 'Runner-up' },
      { position: '3rd Place', reward: 'TBA', notes: 'Second runner-up' },
      { position: 'Total Prize Pool', reward: 'Up to ₹40,000', notes: 'Combined cash / prizes' },
    ] satisfies PrizeRow[],
  },

  judging: [
    {
      criterion: 'Innovation',
      focus: 'Originality of the approach and how clearly it improves on existing workarounds.',
    },
    {
      criterion: 'Technical Implementation',
      focus: 'Code quality, system architecture, and how much of the product actually works live.',
    },
    {
      criterion: 'Problem Understanding',
      focus: 'Clarity on who has the problem, constraints, and edge cases.',
    },
    {
      criterion: 'Feasibility',
      focus: 'Whether the solution can realistically run, scale, or be adopted beyond the demo.',
    },
    {
      criterion: 'Presentation',
      focus: 'Clear live walkthrough, honest trade-offs, and concise answers during Q&A.',
    },
  ] satisfies JudgingCriterion[],

  mentorsAndJudges: {
    status: 'To be announced',
    note: 'Mentor and judge profiles will be added here ahead of Round 2.',
  },

  lastEdition: {
    note: 'Moments from OpsStorm 1.0 at APSIT. Click any photo to enlarge.',
    photos: [
      {
        id: 'ed-1',
        src: pastGroupImg,
        alt: 'OpsStorm 1.0 organisers, participants, and faculty at APSIT',
        caption: '01 // OpsStorm 1.0 crew & participants at APSIT',
        layout: 'wide',
        focus: 'center 52%',
      },
      {
        id: 'ed-2',
        src: pastDevTalkImg,
        alt: 'DevTalk and problem statement reveal session with Shantanu Kaushik',
        caption: '02 // DevTalk & problem statement reveal',
        layout: 'tall',
        focus: 'center 32%',
      },
      {
        id: 'ed-3',
        src: pastAwardsImg,
        alt: 'Winning team receiving certificates and awards on stage',
        caption: '03 // Finalist & winner felicitation',
        layout: 'standard',
        focus: 'center 25%',
      },
      {
        id: 'ed-4',
        src: pastLabImg,
        alt: 'Teams building in the APSIT computer labs',
        caption: '04 // Teams hacking across the APSIT lab floor',
        layout: 'wide',
        focus: 'center 48%',
      },
    ] satisfies EditionPhoto[],
  },

  faq: [
    {
      question: 'Will food be provided?',
      answer: 'TBA — meal and refreshment details for the 24 hours will be shared with shortlisted teams.',
    },
    {
      question: 'Is accommodation available?',
      answer: 'TBA — overnight resting / stay arrangements at APSIT will be confirmed closer to the event.',
    },
    {
      question: 'Do we need to bring our own laptops?',
      answer: 'TBA — participants normally bring their own laptops and chargers; exact lab/hardware rules will be confirmed.',
    },
    {
      question: 'Will Wi-Fi be available on campus?',
      answer: 'TBA — network access details and backup connectivity notes will be shared before check-in.',
    },
    {
      question: 'Who gets certificates?',
      answer: 'TBA — participation and finalist certificate details will be confirmed.',
    },
  ] satisfies FaqItem[],

  contact: {
    email: 'ayushpandav2006@gmail.com',
    instagramLabel: '@devopsclub_apsit',
    instagramUrl: 'https://www.instagram.com/devopsclub_apsit',
    organisers: ['Ayush Pandav', 'Maaz Mukadam', 'Piyush Patil'],
  },
};
