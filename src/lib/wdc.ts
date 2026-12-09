/* Web Data Commons, December 2024 extraction: schema.org markup pulled out of
   Common Crawl and split into one folder per class. The folders are plain
   Apache listings with part_N.gz chunks, so the file names can be built here
   and the download goes straight at the data centre. */

export const WDC_BASE = 'https://data.dws.informatik.uni-mannheim.de/structureddata/2024-12/quads/classspecific/';
export const WDC_PAGE = 'https://webdatacommons.org/structureddata/2024-12/stats/schema_org_subsets.html';

export interface WdcClass {
  id: string;
  label: string;
  quads: number;
  urls: number;
  hosts: number;
  size: string;
  files: number;
  note: string;
}

export const WDC_CLASSES: WdcClass[] = [
  {
    id: 'LocalBusiness',
    label: 'Local business',
    quads: 2245941658,
    urls: 27184047,
    hosts: 1456650,
    size: '23.2 GB',
    files: 176,
    note: 'The lead list: name, address, phone, opening hours and ratings from 1.46 million sites.',
  },
  {
    id: 'Restaurant',
    label: 'Restaurant',
    quads: 158662564,
    urls: 1186870,
    hosts: 84256,
    size: '1.6 GB',
    files: 11,
    note: 'Menus, prices, cuisine and reviews on 84 thousand restaurant sites.',
  },
  {
    id: 'Hotel',
    label: 'Hotel',
    quads: 244111716,
    urls: 1961598,
    hosts: 24641,
    size: '3.2 GB',
    files: 17,
    note: 'Room offers, star ratings and addresses on 24 thousand hotel sites.',
  },
  {
    id: 'Hospital',
    label: 'Hospital',
    quads: 17743553,
    urls: 178158,
    hosts: 2489,
    size: '185 MB',
    files: 2,
    note: 'Medical procedures and addresses on 2.5 thousand hospital sites.',
  },
  {
    id: 'School',
    label: 'School',
    quads: 10071921,
    urls: 187087,
    hosts: 2099,
    size: '114 MB',
    files: 1,
    note: 'Schools and colleges with their address and contact details.',
  },
  {
    id: 'EducationalOrganization',
    label: 'Education org',
    quads: 67326432,
    urls: 830228,
    hosts: 11630,
    size: '811 MB',
    files: 6,
    note: 'Courses and training providers, wider than School alone.',
  },
  {
    id: 'JobPosting',
    label: 'Job posting',
    quads: 175205867,
    urls: 3606092,
    hosts: 63320,
    size: '4.9 GB',
    files: 14,
    note: 'Open roles with employer, place and salary where the site published it.',
  },
  {
    id: 'Place',
    label: 'Place',
    quads: 3314637936,
    urls: 26959041,
    hosts: 536276,
    size: '38.3 GB',
    files: 246,
    note: 'Coordinates and addresses for anything a site marks as a place.',
  },
  {
    id: 'City',
    label: 'City',
    quads: 235102338,
    urls: 1155997,
    hosts: 16149,
    size: '2.3 GB',
    files: 17,
    note: 'City pages with postal addresses and opening hours, useful for territory maps.',
  },
  {
    id: 'Product',
    label: 'Product',
    quads: 21539828659,
    urls: 279715051,
    hosts: 3309209,
    size: '243 GB',
    files: 1658,
    note: 'Catalogue pages with price, brand and offers: 3.3 million shops.',
  },
  {
    id: 'Organization',
    label: 'Organization',
    quads: 40063217202,
    urls: 612866985,
    hosts: 4318211,
    size: '488 GB',
    files: 3072,
    note: 'Every company and brand a site describes, with logo, address and sameAs links.',
  },
  {
    id: 'Event',
    label: 'Event',
    quads: 1959166969,
    urls: 14077443,
    hosts: 399466,
    size: '20.8 GB',
    files: 133,
    note: 'Conferences, classes and shows with venue, dates and ticket offers.',
  },
];

export const wdcPart = (id: string, part: number): string => WDC_BASE + id + '/part_' + part + '.gz';
export const wdcFolder = (id: string): string => WDC_BASE + id + '/';
export const wdcLookup = (id: string): string => WDC_BASE + id + '/' + id + '_lookup.csv';
export const wdcSample = (id: string): string => WDC_BASE + id + '/' + id + '_sample.txt';
