// All project information used by the gallery and portfolio assistant.
const projects = [
  {
    id: 'asclepion',
    name: 'Asclepions',
    type: 'WordPress',
    sector: 'Healthcare',
    stack: 'WordPress',
    url: 'https://asclepions.com/',
    alt: 'Sunlit studio with herbs and traditional Unani ingredients',
    title: 'Asclepion',
    caption: 'Unani medicine studio',
    about:
      'A WordPress site for a Unani medicine practice in Hyderabad. The home page introduces the clinic, explains its therapies and helps patients find their way to a consultation.',
  },
  {
    id: 'lonavala',
    name: 'Kunash Resort',
    type: 'Custom code',
    sector: 'Hospitality',
    stack: 'Figma · Photoshop · Illustrator · HTML · CSS · Bootstrap · JavaScript',
    url: 'https://kunashmedia.github.io/altaf/',
    alt: 'The pool and palms at a holiday resort',
    title: 'Kunash Resort',
    caption: 'Lonavala',
    screenshot: 'resort',
    about:
      'I designed the resort site in Figma, Photoshop and Illustrator, then built a responsive front end in June 2024. Wide photographs introduce the property and help guests explore the rooms.',
  },
  {
    id: 'milan',
    name: 'Milan Ads',
    type: 'Custom code',
    sector: 'Advertising',
    stack: 'HTML · CSS · Bootstrap · JavaScript',
    url: 'https://milanads.com/',
    alt: 'Outdoor billboards and digital advertising displays',
    logo: true,
    about:
      'A custom site for Milan Marketing & Advertising. I organised the agency’s services, from print and signage to event branding and digital campaigns, into a portfolio clients can browse on mobile.',
  },
  {
    id: 'udaan',
    name: 'Udaan Engineering',
    type: 'Site builder',
    sector: 'Engineering',
    stack: 'Hostinger AI Website Builder',
    url: 'https://udaaneng.com/',
    alt: 'A welder fabricating a steel frame',
    title: 'UDAAN',
    caption: 'Engineering & fabrication',
    about:
      'A service website for a Hyderabad fabrication company. I used Hostinger Website Builder to present steelwork, railings and structures, with a project gallery and a direct route to a quote.',
  },
  {
    id: 'numaish',
    name: 'Numaish 2027',
    type: 'Custom code',
    sector: 'Exhibition advertising',
    stack: 'HTML · CSS · JavaScript',
    url: 'https://numaish2027.admorepromo.com/',
    alt: 'Aerial view of the illuminated exhibition grounds at night',
    title: 'NUMAISH 2027',
    caption: 'Hyderabad',
    about:
      'I built the campaign website for Admore Promotions, Official Authorised Advertisers for the 86th edition of NUMAISH. Brands can explore placements across the exhibition, browse the photo gallery and send an enquiry.',
  },
  {
    id: 'status',
    name: 'Status Electricals',
    type: 'WordPress',
    sector: 'Electrical services',
    stack: 'WordPress',
    url: 'https://statuselectricals.com/',
    alt: 'Multimeter, wires and electrical tools on a workbench',
    logo: true,
    about:
      'I built a WordPress website for Status Electricals, bringing electrical and home maintenance services together so visitors can find the right service and contact the team.',
  },
  {
    id: 'admore',
    name: 'Admore Promotions',
    type: 'Websites',
    sector: 'Advertising',
    stack: 'Website design · Front-end development',
    url: 'https://admorepromo.com/index',
    alt: 'The agency team collaborating in a studio',
    logo: true,
    screenshot: 'proj_5',
    about:
      'I designed and developed an agency website for Admore Promotions (OPC) Pvt. Ltd. It brings the company’s advertising portfolio, brand services and digital marketing work together.',
  },
  {
    id: 'excel',
    name: 'Excel Gastro & Gynae Clinic',
    type: 'Custom code',
    sector: 'Healthcare',
    stack: 'HTML · CSS · Bootstrap · JavaScript',
    url: 'https://excelgastroandgynaeclinic.com/',
    alt: 'Excel Clinic website banner introducing Dr. Yogesh Bade',
    screenshot: 'proj_1',
    about:
      'I built a responsive clinic website for a gastroenterologist at Aditya Birla Hospital. The layout connects doctor profiles, patient information and clinic contacts.',
  },
  {
    id: 'joint',
    name: 'Dr. Shekhar’s Bone & Joint Clinic',
    type: 'WordPress',
    sector: 'Healthcare',
    stack: 'WordPress',
    url: 'https://drshekharsjointreplacement.com/',
    alt: 'An orthopaedic specialist examining a model of a knee',
    title: 'Bone & Joint Clinic',
    caption: 'Dr. Chandrashekhar',
    screenshot: 'proj',
    about:
      'A WordPress website for Dr. Chandrashekhar, an orthopaedic specialist. I designed a responsive layout for the doctor’s profile, treatment information and clinic details.',
  },
  {
    id: 'kunash',
    name: 'Kunash Media Solutions',
    type: 'Custom code',
    sector: 'Digital marketing & IT',
    stack: 'HTML · CSS · Bootstrap · JavaScript',
    url: 'https://kunashmedia.com/',
    alt: 'Colourful abstract artwork from the Kunash Media website',
    title: 'Kunash Media',
    caption: 'Digital marketing & IT',
    screenshot: 'proj_3',
    about:
      'I designed and developed an agency site for digital marketing and IT services. I used Bootstrap and JavaScript to bring together service descriptions and a browsable portfolio.',
  },
  {
    id: 'alaska',
    name: 'Alaska Computer Centre',
    type: 'Websites',
    sector: 'Education',
    stack: 'Website design · Front-end development',
    url: 'https://alaskacomputercentre.co.in/',
    alt: 'Alaska Computer Centre emblem with an illustrative computer screen',
    logo: true,
    title: 'Alaska Computer Centre',
    screenshot: 'proj_4',
    about:
      'A responsive institute website. I designed the layout so prospective students could explore courses and find the centre’s services and contact information.',
  },
  {
    id: 'admin',
    name: 'Admin web app',
    type: 'Web app',
    sector: 'Web application',
    stack: 'Hosted web application',
    url: 'https://powderblue-echidna-429338.hostingersite.com/',
    alt: 'Illustrative analytics workspace, not an app screenshot',
    title: 'Admin portal',
    caption: 'Illustrative cover',
    about:
      'A hosted web application with an administrator sign-in. The cover is illustrative. The original demo was unavailable at the last check.',
  },
];
const skills = [
  [
    ['HTML5', 95, 'html5'],
    ['CSS3', 90, 'css3'],
    ['Bootstrap', 85, 'bootstrap'],
    ['JavaScript', 60, 'javascript'],
    ['WordPress', 90, 'wordpress-round'],
    ['Wix', 70, 'wix'],
  ],
  [
    ['Figma', 85, 'figma'],
    ['Photoshop', 90, 'photoshop'],
    ['Illustrator', 60, 'illustrator'],
    ['Canva', 70, 'canva'],
    ['Meta Ads', 55, 'meta'],
  ],
];

// Card summary, detail for the project viewer and optional long-form story.
const projectNotes = {
  numaish: [
    'Compare exhibition placements and enquire about ad space.',
    'The advertising catalogue covers physical locations as well as digital formats, from gate arches and mini trains to online QR tickets. The gallery shows where the ads sit in the visitor’s journey.',
    '#numaish-story',
  ],
  asclepion: [
    'Explore a Unani studio and learn what a consultation involves.',
    'The homepage separates the introduction to Unani medicine from the therapy directory. Visitors can choose whether to read more about the approach or go straight to a service.',
    '#clinic-story',
  ],
  lonavala: [
    'Tour the resort, compare suites and find the booking form.',
    'A broad view of the grounds introduces the resort. Individual room images then give visitors a closer look at the spaces they can book.',
    '#resort-story',
  ],
  milan: [
    'Find print, outdoor and digital services in one agency portfolio.',
    'A client looking for signage has a different starting point from one planning an event. Grouping the services by format gives both a way into the same portfolio.',
  ],
  udaan: [
    'Browse steelwork and request a quote for a fabrication project.',
    'Project photos sit alongside structural, architectural and industrial services. A customer can see an example of the work before discussing a site visit.',
    '#udaan-story',
  ],
  status: [
    'Find a local service, from electrical work to home maintenance.',
    'The navigation distinguishes electrical, plumbing, AC, painting and carpentry work. That lets a visitor start with the job they need done.',
  ],
  admore: [
    'Explore the agency’s branding, advertising and campaign work.',
    'The branded header keeps the contact information in view. The visual service panels show the difference between a digital campaign and physical advertising.',
  ],
  excel: [
    'Connect each of two specialities with its doctor and services.',
    'The clinic brings gastroenterology and gynaecology together on one site. Doctor profiles help patients identify the relevant part of the service list.',
  ],
  joint: [
    'Find a specialist, review clinic facilities and plan a visit.',
    'Clinic facilities and panel hospitals have separate sections. Visitors can check the location of a facility alongside the doctor’s profile.',
  ],
  kunash: [
    'Browse web development, graphic design and marketing services.',
    'The site describes the agency by service and by industry. A prospective client can start with the kind of work they need or the sector they operate in.',
  ],
  alaska: [
    'Explore course categories and compare study options.',
    'A prominent course list puts certificate and diploma options within reach from the homepage, alongside information about the institute.',
  ],
  admin: [
    'An administrator sign-in for a hosted web application.',
    'The project link is included for reference. The artwork represents the type of project and does not show a private dashboard.',
  ],
};
