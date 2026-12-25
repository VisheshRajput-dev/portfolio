// The case studies of v3.0. Copy matches src/v3/cases.js and data.js.
import c_devsync_2 from './media/cases/devsync-2.jpg';
import c_devsync_3 from './media/cases/devsync-3.jpg';
import c_devsync_5 from './media/cases/devsync-5.jpg';
import c_domore_1 from './media/cases/domore-1.jpg';
import c_domore_2 from './media/cases/domore-2.jpg';
import c_domore_3 from './media/cases/domore-3.jpg';
import c_domore_4 from './media/cases/domore-4.jpg';
import c_domore_5 from './media/cases/domore-5.jpg';
import c_domore_6 from './media/cases/domore-6.jpg';
import c_pointsfly_1 from './media/cases/pointsfly-1.jpg';
import c_pointsfly_2 from './media/cases/pointsfly-2.jpg';
import c_pointsfly_3 from './media/cases/pointsfly-3.jpg';
import c_pointsfly_4 from './media/cases/pointsfly-4.jpg';
import c_pointsfly_5 from './media/cases/pointsfly-5.jpg';
import c_pointsfly_6 from './media/cases/pointsfly-6.jpg';
import c_pointsfly_7 from './media/cases/pointsfly-7.jpg';
import c_realdesk_3 from './media/cases/realdesk-3.jpg';
import c_realdesk_4 from './media/cases/realdesk-4.jpg';
import c_realdesk_5 from './media/cases/realdesk-5.jpg';
import c_vishticonvertor_2 from './media/cases/vishticonvertor-2.jpg';
import c_vishticonvertor_3 from './media/cases/vishticonvertor-3.jpg';
import c_vishticonvertor_7 from './media/cases/vishticonvertor-7.jpg';
import c_vishtishop_2 from './media/cases/vishtishop-2.jpg';
import c_vishtishop_4 from './media/cases/vishtishop-4.jpg';
import c_vishtishop_checkout from './media/cases/vishtishop-checkout.jpg';
const shots = {
    'devsync-2': c_devsync_2,
    'devsync-3': c_devsync_3,
    'devsync-5': c_devsync_5,
    'domore-1': c_domore_1,
    'domore-2': c_domore_2,
    'domore-3': c_domore_3,
    'domore-4': c_domore_4,
    'domore-5': c_domore_5,
    'domore-6': c_domore_6,
    'pointsfly-1': c_pointsfly_1,
    'pointsfly-2': c_pointsfly_2,
    'pointsfly-3': c_pointsfly_3,
    'pointsfly-4': c_pointsfly_4,
    'pointsfly-5': c_pointsfly_5,
    'pointsfly-6': c_pointsfly_6,
    'pointsfly-7': c_pointsfly_7,
    'realdesk-3': c_realdesk_3,
    'realdesk-4': c_realdesk_4,
    'realdesk-5': c_realdesk_5,
    'vishticonvertor-2': c_vishticonvertor_2,
    'vishticonvertor-3': c_vishticonvertor_3,
    'vishticonvertor-7': c_vishticonvertor_7,
    'vishtishop-2': c_vishtishop_2,
    'vishtishop-4': c_vishtishop_4,
    'vishtishop-checkout': c_vishtishop_checkout
  },
  im = n => shots[n];
const ph = (k, t, x, n) => ({
    h: 1,
    k,
    t,
    x,
    src: im(n)
  }),
  wb = (k, t, x, n, crop) => ({
    h: 0,
    k,
    t,
    x,
    src: n && im(n),
    crop
  });
const PF = 'pointsfly-',
  DM = 'domore-';
export const CASES = [{
  slug: 'pointsfly',
  tag: "India's first AI-native rewards app",
  lede: 'Built from the first commit as founding engineer: the web app at pointsfly.ai, the iOS and Android apps, and AIRA, the rewards agent inside both.',
  role: 'Founding engineer — web, mobile & AIRA',
  plat: 'Android, iOS, Web',
  links: [['pointsfly.ai', 'https://pointsfly.ai/'], ['App Store', 'https://apps.apple.com/in/app/pointsfly/id6791210809'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.pointsfly.pointsfly_app']],
  ch: [ph('AIRA', 'The first AI agent for rewards', 'AIRA, the Autonomous Intelligent Rewards Agent, sits at the centre of the app: ask it anything about your cards, points and trips.', PF + 1), ph('Best card', 'The right card, wherever you are', 'A live map of stores near you with the best card for each one, plus store alerts that nudge you before you pay.', PF + 2), ph('Wallet', 'Every card, one wallet', "All your credit cards in a single stack, with the portfolio's value in rupees and every point earned.", PF + 3), ph('Add cards', 'Your cards, found for you', 'Sync statements from Gmail, Outlook or Yahoo, connect Amex, upload a PDF, or add a card by hand.', PF + 4), ph('Loyalty', 'Airline and hotel points, synced', 'Connect loyalty programs once and balances stay fresh automatically, valued in rupees.', PF + 5), ph('Dream destination', 'Points become a trip', "Pick a route and watch it fill up as you earn, powered by the airline award points prediction model. At 100% you're ready to book.", PF + 6), ph('Trips', 'Every journey, together', 'Flights, trains and hotels pulled into one timeline, with itineraries a tap away.', PF + 7), wb('Web', 'pointsfly.ai', 'The website: search award flights and hotels, meet AIRA, and use the free points calculator and card recommender.')],
  tech: ['Next.js', 'Flutter', 'Node.js', 'Express', 'MongoDB', 'AWS', 'Clerk', 'OpenAI']
}, {
  slug: 'domore',
  tag: 'Focus on what matters.',
  lede: 'A focus app and app blocker for self-aware procrastinators, students and creators. I engineered it end to end: the Android and iOS apps, and the web.',
  role: 'Engineering, end to end',
  plat: 'Android, iOS, Web',
  links: [['domoreapp.in', 'https://domoreapp.in/'], ['App Store', 'https://apps.apple.com/in/app/domore/id6760972050'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.domore.domore']],
  ch: [ph('Focus', 'Pick a time, block the noise', 'Set a focus timer, choose the apps that steal your time, and start.', DM + 1), ph('App blocker', "Blocked until it's done", 'While the session runs, blocked apps stay locked. Need air? Take a break without ending it.', DM + 2), ph('Tasks', 'Plan it, keep the streak', "Daily tasks with reminders, and a to-do streak you won't want to break.", DM + 3), ph('Sleep', 'Smart sleep', 'Bedtime and wake-up schedules, apps that lock at night, and an honest score for your last scroll and first pickup.', DM + 4), ph('Together', 'Climb the leaderboard', 'Streaks and screen time, ranked against everyone on the app.', DM + 5), ph('Screen time', 'Your week, in numbers', 'Weekly usage at a glance, with a detailed breakdown a tap away.', DM + 6), wb('Web', 'Its home on the web', "domoreapp.in: the product site, in the app's own black and red.")]
}, {
  slug: 'realdesk',
  tag: 'A developer internship simulator',
  lede: 'Real tasks, bug reports, deadlines and client messages, so learning feels like the first week on a real team.',
  role: 'Design & build',
  plat: 'Web',
  links: [['realdesk.vercel.app', 'https://realdesk.vercel.app/'], ['GitHub', 'https://github.com/VisheshRajput-dev/real-desk']],
  ch: [wb('Feature', 'Monaco, in the browser', 'A multi-file editor with syntax highlighting, right inside each task.', 'realdesk-5'), wb('Feature', 'AI code review', 'Static checks and contextual AI feedback, combined into one evaluation.', 'realdesk-4'), wb('Feature', 'XP and ranks', 'A progression system that rewards finishing real work, not just starting it.', 'realdesk-3')],
  hard: ['Evaluating code in real time with a hybrid of static checks and AI review.', 'A modular workspace that can stage realistic task scenarios.', "A reward system that adapts to each user's progress."],
  out: 'A working simulator that mixes learning with real workflow pressure: a safer place to build confidence with realistic projects, deadlines and guided feedback.',
  tech: ['React', 'Vite', 'TypeScript', 'Tailwind', 'shadcn/ui', 'Monaco', 'Firebase', 'Gemini API']
}, {
  slug: 'devsync',
  tag: 'Team collaboration and project sync',
  lede: 'Messages, commits and tasks for a whole team, kept in sync live in one dashboard.',
  role: 'Design & build',
  plat: 'Web',
  links: [['devsync-dev.vercel.app', 'https://devsync-dev.vercel.app/'], ['GitHub', 'https://github.com/VisheshRajput-dev/devsync']],
  ch: [wb('Feature', 'Live, over WebSockets', 'Team messages and activity update in real time.', 'devsync-2'), wb('Feature', 'GitHub sync', 'Commits and branches pulled in alongside the work they belong to.', 'devsync-3'), wb('Feature', 'Kanban for teams', 'Task boards built for agile, multi-person projects.', 'devsync-5')],
  hard: ['Keeping data in sync in real time with Socket.io.', 'A project-state architecture that holds up across many teams.', 'Secure, role-based access and sign-in flows.'],
  out: 'A working collaboration platform that gives remote teams one shared view: tasks, discussion and commits, synced in a single space.',
  tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Tailwind', 'Firebase Auth']
}, {
  slug: 'vishti-shop',
  tag: 'A modern e-commerce platform',
  lede: 'Browsing, cart, secure payments and an admin panel: quick for shoppers, dependable for whoever runs it.',
  role: 'Design & build',
  plat: 'Web',
  links: [['vishti-shop.vercel.app', 'https://vishti-shop.vercel.app/'], ['GitHub', 'https://github.com/VisheshRajput-dev/vishti-shop']],
  ch: [wb('Feature', 'A catalog that filters', 'Products organised and filtered by category.', 'vishtishop-4'), wb('Feature', 'Razorpay payments', 'A secure checkout wired into the Razorpay API.', 'vishtishop-checkout', 1), wb('Feature', 'Live admin', 'Orders and inventory managed in real time from a dashboard.', 'vishtishop-2')],
  hard: ['Secure, reliable payment handling with Razorpay.', 'One architecture for admins, customers and guests.', 'Product queries fast enough for instant search.'],
  out: 'A deployed store with a pleasant front and solid admin control: an architecture ready for a real business.',
  tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Razorpay', 'Tailwind', 'Firebase Auth']
}, {
  slug: 'vishticonvertor',
  tag: 'An image converter and editor, in the browser',
  lede: 'Convert, compress and edit images in seven formats without ever uploading them. Everything happens on your own device.',
  role: 'Design & build',
  plat: 'Web',
  links: [['vishti-convertor.vercel.app', 'https://vishti-convertor.vercel.app/'], ['GitHub', 'https://github.com/VisheshRajput-dev/vishti-convertor']],
  ch: [wb('Feature', 'Private by design', 'Every step runs client-side. Nothing leaves the device.', 'vishticonvertor-2'), wb('Feature', '7+ formats, in batches', 'Convert up to ten files at once, across formats.', 'vishticonvertor-3'), wb('Feature', 'Real-time preview', 'See the result and the size saved before you download.', 'vishticonvertor-7')],
  hard: ['Fast image processing in the browser, with no server at all.', 'Handling files up to 50MB, and ten at a time.', 'Keeping Canvas work smooth with several filters stacked.'],
  out: 'A fully client-side editor with professional results and complete privacy: proof of how far modern web APIs can go.',
  tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Canvas API', 'browser-image-compression', 'react-dropzone']
}];
