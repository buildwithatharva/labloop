export const CATEGORIES = ['LLM API', 'Image generation', 'GPU compute', 'Speech', 'Coding assistant'];
export const ACCESS = ['Metered API gateway', 'Official team seat invite', 'Supervised lab slot', 'Hosted demo workspace'];
const L = (id, title, provider, category, access, price, rating, description, authorisation) =>
  ({ id, title, provider, category, access, price, rating, description, authorisation });
export const SEED = [
  L('s1','Open-weight LLM gateway','Deccan AI Club','LLM API',ACCESS[0],35,4.8,'Prompt and test open-weight models through a rate-limited gateway run by the club. One credit is one hour of access.','Club-hosted models under licences that permit serving members.'),
  L('s2','Evening GPU bench','Makerspace Kothrud','GPU compute',ACCESS[2],120,4.9,'Train small vision or language models on a shared workstation with a lab mentor present.','Makerspace owns the hardware and schedules each user.'),
  L('s3','Poster and mockup studio','PixelForge Labs','Image generation',ACCESS[3],50,4.6,'A hosted image workspace for project posters, UI mockups and report figures.','Provider operates the workspace and issues individual demo logins.'),
  L('s4','Marathi and Hindi speech sandbox','Vaani Research Cell','Speech',ACCESS[0],40,4.7,'Try transcription and text-to-speech for Indian-language projects.','Research cell serves its own deployment to registered students.'),
  L('s5','Code review assistant seat','CampusStack','Coding assistant',ACCESS[1],25,4.5,'A named seat in an education workspace with code explanations and review.','Simulated example of a vendor-approved education plan with individual invites.'),
];
