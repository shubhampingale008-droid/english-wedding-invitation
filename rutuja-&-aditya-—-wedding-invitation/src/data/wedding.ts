export const WEDDING = {
  brideFirst: 'Rutuja',
  brideFull: 'Rutuja Pingale',
  groomFirst: 'Aditya',
  groomFull: 'Aditya Dantale',
  dateLabel: '12th Feb 2027, Friday',
  shortDate: '12 Feb 2027',
  muhurat: 'Muhurat · 11:35 am',
  venueName: 'Madhura Lawns',
  venueLine1: 'Madhura Lawns',
  venueAddressLines: [
    'Near Basket Bridge (Sant Tukaram Maharaj Bridge)',
    'Opposite HDFC Finance, Aundh-Ravet BRTS Road',
    'Ravet, Pimpri-Chinchwad, Pune',
    'Maharashtra 411033',
  ] as const,
  venueShort: 'Madhura Lawns, Ravet',
  mapsUrl: 'https://maps.app.goo.gl/BUa3aa4LqDwtmqQ5A?g_st=aw',
  googleCalendarUrl:
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding+of+Rutuja+Pingale+%26+Aditya+Dantale&dates=20270212T060500Z/20270212T090000Z&ctz=Asia/Kolkata&details=Shubh+Vivah+celebrations+of+Rutuja+Pingale+and+Aditya+Dantale.+Muhurat+at+11:35+am.&location=Madhura+Lawns,+Near+Basket+Bridge+(Sant+Tukaram+Maharaj+Bridge),+Opposite+HDFC+Finance,+Aundh-Ravet+BRTS+Road,+Ravet,+Pimpri-Chinchwad,+Pune,+Maharashtra+411033',
  whatsappPhone: '919067261927',
  whatsappDisplay: '+91 90672 61927',
  driveFolderUrl:
    'https://drive.google.com/drive/folders/1KVEQArzr9pSHRk_zu4E8P4BaqAD8VdSy?usp=sharing',
  driveFolderId: '1KVEQArzr9pSHRk_zu4E8P4BaqAD8VdSy',
  creditName: 'Shubham Pingale',
  audioUrl: '/assets/audio/wedding-music.mp3',
} as const;

export const SHLOKA_HEADING = 'ॐ श्री गणेशाय नमः';
export const SHLOKA_LINE_1 = 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।';
export const SHLOKA_LINE_2 = 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥';

export interface RsvpContact {
  name: string;
  relation: string;
  phoneDisplay: string;
  phoneHref: string;
}

export const RSVP_CONTACTS: RsvpContact[] = [
  {
    name: 'Shirishkumar Pingale',
    relation: "Bride's father",
    phoneDisplay: '+91 7276097696',
    phoneHref: 'tel:+917276097696',
  },
  {
    name: 'Megha Pingale',
    relation: "Bride's Mother",
    phoneDisplay: '+91 9421017904',
    phoneHref: 'tel:+919421017904',
  },
  {
    name: 'Shubham Pingale',
    relation: "Bride's Brother",
    phoneDisplay: '+91 9067261927',
    phoneHref: 'tel:+919067261927',
  },
];

export interface GalleryPhoto {
  id: number;
  src: string;
  alt: string;
  orientation: 'portrait' | 'landscape' | 'collage';
  gridClass: string;
  aspectClass: string;
  fitClass: string;
  mobileSizeClass: string;
  objectPosition?: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 1,
    src: '/assets/photos/gallery_1.jpg',
    alt: 'Rutuja and Aditya smiling at each other',
    orientation: 'portrait',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[3/4]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[74vw] max-w-[300px] aspect-[3/4]',
    objectPosition: 'object-top',
  },
  {
    id: 7,
    src: '/assets/photos/gallery_7.jpg',
    alt: 'Rutuja in a blue saree and Aditya in a silver kurta smiling together',
    orientation: 'portrait',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[3/4]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[74vw] max-w-[300px] aspect-[3/4]',
    objectPosition: 'object-bottom',
  },
  {
    id: 8,
    src: '/assets/photos/gallery_8.jpg',
    alt: 'Rutuja and Aditya standing before a carved wooden screen with marigold garlands',
    orientation: 'portrait',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[3/4]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[74vw] max-w-[300px] aspect-[3/4]',
    objectPosition: 'object-center',
  },
  {
    id: 3,
    src: '/assets/photos/gallery_3.jpg',
    alt: 'Aditya proposing to Rutuja on one knee',
    orientation: 'portrait',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[3/4]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[74vw] max-w-[300px] aspect-[3/4]',
    objectPosition: 'object-center',
  },
  {
    id: 4,
    src: '/assets/photos/gallery_4.jpg',
    alt: 'Rutuja and Aditya twirling together in dance',
    orientation: 'portrait',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[3/4]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[74vw] max-w-[300px] aspect-[3/4]',
    objectPosition: 'object-center',
  },
  {
    id: 5,
    src: '/assets/photos/gallery_5.jpg',
    alt: 'Rutuja and Aditya walking together with applauding family',
    orientation: 'landscape',
    gridClass: 'md:col-span-2',
    aspectClass: 'aspect-[3/2]',
    fitClass: 'object-cover',
    mobileSizeClass: 'w-[82vw] max-w-[360px] aspect-[3/2]',
    objectPosition: 'object-center',
  },
  {
    id: 6,
    src: '/assets/photos/gallery_6.jpg',
    alt: 'Three-panel engagement portrait collage of Rutuja and Aditya',
    orientation: 'collage',
    gridClass: 'md:col-span-1',
    aspectClass: 'aspect-[9/16] md:aspect-[3/4]',
    fitClass: 'object-cover md:object-contain bg-[#f6eedb]',
    mobileSizeClass: 'w-[62vw] max-w-[260px] aspect-[9/16]',
    objectPosition: 'object-center',
  },
];

export const ART = {
  ganeshPortrait: '/assets/invite/ganesh_card_bg.jpg',
  ganeshWide: '/assets/invite/ganesh_card_wide.jpg',
  scrollRoller: '/assets/invite/scroll_roller.png',
  bellsTr: '/assets/invite/bells_tr.png',
  lotusesBottom: '/assets/invite/lotuses_bottom.png',
  floralTlRose: '/assets/invite/floral_tl_rose.png',
  floralTrRose: '/assets/invite/floral_tr_rose.png',
  floralBlRose: '/assets/invite/floral_bl_rose.png',
  floralBrRose: '/assets/invite/floral_br_rose.png',
  floralTlYellow: '/assets/invite/floral_tl_yellow.png',
  vivahBg: '/assets/invite/vivah_bg.png',
  venueTr: '/assets/invite/venue_tr.png',
  venueBottom: '/assets/invite/venue_bottom.png',
  venueBottomLeft: '/assets/invite/venue_bottom_left.png',
  venueBottomRight: '/assets/invite/venue_bottom_right.png',
} as const;
