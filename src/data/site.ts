import projectData from './projects.json'

export const projects = projectData
export type Project = (typeof projects)[number]
export const projectBySlug = new Map(projects.map(project => [project.slug, project]))

export const media = {
  avatar: '/media/avatar.webp',
  portrait: '/media/portrait.webp',
  wordmark: '/media/hero-wordmark.svg',
  silhouette: '/media/about-silhouette.webp',
  desk: '/media/about-desk.webp',
}

export const profile = {
  email: 'hello@mikomiller.com',
  phone: '+1 (555) 010-2026',
  telephone: '+15550102026',
  tagline: 'Full stack designer. I design and build, from brand to code. Crafting products that look sharp and work sharper.',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Dribbble', href: 'https://dribbble.com/' },
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'X', href: 'https://x.com/' },
  ],
}

export const services = [
  { title: 'Brand Identity', image: 'arcade-club' },
  { title: 'Product Design', image: 'vectra-analytics' },
  { title: 'Web Design', image: 'north-star' },
  { title: 'Design Systems', image: 'signal-festival' },
  { title: 'Motion & 3D', image: 'sable-skincare' },
  { title: 'Development', image: 'kiln-ceramics' },
]

export const clients = ['Spotify', 'Framer', 'Linear', 'Nike', 'Airbnb', 'Porsche']

export const values = [
  ['Driven by craft', 'Every detail matters. High standards, continuous learning and deep respect for the work push each project beyond the expected.'],
  ['Honest by default', "No inflated promises. Clear communication, a transparent process and results I'm proud to put my name on."],
  ['Designs that last', 'Systems, products and brands built to endure, balancing creativity, technology and purpose for long-term impact.'],
  ['Purposeful decisions', 'Every choice has a reason. I put real value for people ahead of trends, noise and decoration.'],
  ['Creativity with impact', "I don't chase trends. An idea only matters when it serves a purpose and holds up over time."],
  ['Built, not just designed', 'From first sketch to shipped code, I take ideas all the way, so what you approve is what goes live.'],
]

export const hobbies = [
  ['film', '35mm film, mostly Portra 400', 'A film camera on a sunlit table'],
  ['trail', 'Trail runs before the inbox opens', 'A lone runner on a mountain ridge'],
  ['vinyl', 'Vinyl Sundays', 'A red vinyl record'],
  ['skate', 'Night skating in the Mission', 'A skateboarder under street lights'],
  ['coffee', 'First espresso, always at seven', 'An espresso cup'],
  ['sketch', 'A sketchbook for every project', 'Pens and an open sketchbook'],
  ['walk', 'Late walks, no headphones', 'A city street lit in red'],
]

export const clientNotes = [
  { name: 'Elena Marsh', role: 'Founder', company: 'Atelier Forma', quote: 'Miko turned a vague brief into a brand system we use every single day. Fast, precise and genuinely fun to work with.' },
  { name: 'Daniel Okafor', role: 'Head of Product', company: 'Prism Labs', quote: 'The product finally feels like one thing. Every flow, every state, every pixel was thought through.' },
  { name: 'Priya Raman', role: 'VP Growth', company: 'Lumen Banking', quote: 'Miko designs for outcomes, not just looks. Our onboarding went from a chore to something people actually enjoy.' },
  { name: 'Jonas Weber', role: 'CTO', company: 'Orbit Music', quote: 'A rare mix of taste and engineering. The prototypes were so close to production we shipped them almost as-is.' },
  { name: 'Hannah Cole', role: 'Creative Director', company: 'Northfield', quote: 'Bold, confident and always on time. Our event identity got more attention than the speakers, in the best way.' },
  { name: 'Sofia Lind', role: 'Co-founder', company: 'Kiln Ceramics', quote: 'Calm process, sharp decisions, beautiful output. I’d hire Miko again tomorrow, no question.' },
]
