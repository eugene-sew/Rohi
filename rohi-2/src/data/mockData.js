const GENERIC_ICON = 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png';

export const currentUser = {
  name: 'Lynda Nyamira',
  role: 'Admin', 
  photo: 'https://instagram.fmel15-1.fna.fbcdn.net/v/t51.82787-15/539920635_18521388025026670_7020933277138139395_n.jpg?efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby4xMDgwLmMyIn0&_nc_ht=instagram.fmel15-1.fna.fbcdn.net&_nc_cat=110&_nc_oc=Q6cZ2QHz47gxANUbIwSHnQQQvd6DBu9D-Q1kfpb8KqIZG-jTmysjMO1WE5qoxOKHGmhZKLQ&_nc_ohc=zZJ3XgY2CVAQ7kNvwH0xB2r&_nc_gid=rwAPsh6-ALIaomIdh5Xa0g&edm=ALGbJPMBAAAA&ccb=7-5&oh=00_AfuGnCMrUjV7oBK7x4g58DhkOV_a4M5dElWeMUobKkKCHg&oe=69A8DD27&_nc_sid=7d3ac5' 
};

const ADUT_PHOTO = 'https://instagram.fmel15-1.fna.fbcdn.net/v/t51.82787-15/539821700_18369289426148026_5640112019297539268_n.jpg?efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby4xMDAzLmMyIn0&_nc_ht=instagram.fmel15-1.fna.fbcdn.net&_nc_cat=110&_nc_oc=Q6cZ2QF94_4wW5ZNK7Si2SDwoJ-WKD7R-r28jftIdR47gcwqrRS3xVVkqTDIP9RwBCSTirs&_nc_ohc=FxHezGV6TMwQ7kNvwH3bfAR&_nc_gid=8eD_4vzRB5tfWk-AadoSzg&edm=ALGbJPMBAAAA&ccb=7-5&oh=00_Afu2PA_hCiuDNxIXBMYxXh5ynOQbX0dTdm_dn0-D82EFzg&oe=69A8EB4E&_nc_sid=7d3ac5';

// --- NEW: Helper Lists for Dropdowns ---
export const bacentaList = ['St Albans Bacenta', 'Braybrook Bacenta', 'Sunshine Bacenta', 'Deer Park Bacenta'];
export const basontaList = ['Airport Stars', 'Choir', 'Ushers', 'Media Team', 'Intercessors'];

export const groupsData = {
  Bacenta: {
    id: 'Bacenta',
    groupName: 'St Albans Bacenta',
    leader: 'Lynda Nyamira',
    type: 'Bacenta',
    photo: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1000',
    stats: { sunday: { attendance: '80%', missing: 3 }, weekday: { attendance: '93%', missing: 1 } },
    history: [
      { id: 'h1', date: '01 Mar 2026', type: 'Sunday', presentCount: 12, totalCount: 15 },
      { id: 'h2', date: '25 Feb 2026', type: 'Weekday', presentCount: 14, totalCount: 15 },
      { id: 'h3', date: '22 Feb 2026', type: 'Sunday', presentCount: 15, totalCount: 15 },
    ],
    members: [
      { id: '1', name: 'Lynda Nyamira', role: 'Bacenta Leader', phone: '0412 345 678', photo: currentUser.photo, address: '10 St Albans Rd, St Albans VIC', lat: -37.7456, lng: 144.8001, birthday: '14 May 1990', bacenta: 'St Albans Bacenta', basonta: 'Media Team' },
      { id: '2', name: 'Juma Robert', role: 'Usher', phone: '0498 765 432', photo: GENERIC_ICON, address: '22 Victoria Square, Sunshine VIC', lat: -37.7833, lng: 144.8333, birthday: '02 Jan 1998', bacenta: 'St Albans Bacenta', basonta: 'Ushers' },
      { id: '3', name: 'Akoch Robert', role: 'Dancing Star', phone: '0400 111 222', photo: GENERIC_ICON, address: '5 Station St, Deer Park VIC', lat: -37.7605, lng: 144.7732, bacenta: 'St Albans Bacenta', basonta: 'Airport Stars' },
      { id: '4', name: 'Mayiik Robert', role: 'Member', phone: '0400 333 444', photo: GENERIC_ICON, birthday: '10 Oct 1999', bacenta: 'St Albans Bacenta', basonta: 'Not Assigned' },
      { id: '5', name: 'Abeny Dak', role: 'Choir Member', phone: '0412 000 999', photo: GENERIC_ICON, address: '19 Furlong Rd, Cairnlea VIC', lat: -37.7510, lng: 144.7810, bacenta: 'St Albans Bacenta', basonta: 'Choir' },
      { id: '6', name: 'Nyageith Robert', role: 'Airport Star', phone: '0422 555 666', photo: GENERIC_ICON, address: '88 McIntyre Rd, Sunshine North VIC', lat: -37.7650, lng: 144.8100, birthday: '22 Nov 2001', bacenta: 'St Albans Bacenta', basonta: 'Airport Stars' },
      { id: '7', name: 'Deng Jor', role: 'Usher', phone: '0433 777 888', photo: GENERIC_ICON, bacenta: 'St Albans Bacenta', basonta: 'Ushers' },
      { id: '8', name: 'Christine Lofombo', role: 'Airport Star', phone: '0455 901 234', photo: GENERIC_ICON, address: '77 Alfrieda St, St Albans VIC', lat: -37.7450, lng: 144.7950, birthday: '15 Mar 1995', bacenta: 'St Albans Bacenta', basonta: 'Airport Stars' },
      { id: '9', name: 'Alpho Lofombo', role: 'Media Member', phone: '0411 222 333', photo: GENERIC_ICON, address: '12 Keilor Rd, Keilor Downs VIC', lat: -37.7250, lng: 144.8100, birthday: '30 Jul 1997', bacenta: 'St Albans Bacenta', basonta: 'Media Team' },
      { id: '10', name: 'Magali Lofombo', role: 'Member', phone: '0444 555 666', photo: GENERIC_ICON, address: '99 Main Rd East, St Albans VIC', lat: -37.7400, lng: 144.8050, bacenta: 'St Albans Bacenta', basonta: 'Not Assigned' },
      { id: '11', name: 'Remy Lofombo', role: 'Usher', phone: '0477 888 999', photo: GENERIC_ICON, birthday: '18 Dec 1994', bacenta: 'St Albans Bacenta', basonta: 'Ushers' },
      { id: '12', name: 'Simeone Lofombo', role: 'Member', phone: '0400 000 000', photo: GENERIC_ICON, address: '44 Kings Rd, Taylors Lakes VIC', lat: -37.7100, lng: 144.7900, birthday: '05 Feb 2003', bacenta: 'St Albans Bacenta', basonta: 'Not Assigned' },
      { id: '13', name: 'Akok Jor', role: 'Media Member', phone: '0411 111 111', photo: GENERIC_ICON, address: '101 Melton Hwy, Sydenham VIC', lat: -37.6950, lng: 144.7700, bacenta: 'St Albans Bacenta', basonta: 'Media Team' },
      { id: '14', name: 'Anei Jor', role: 'Media Member', phone: '0455 222 333', photo: GENERIC_ICON, birthday: '09 Sep 2000', bacenta: 'St Albans Bacenta', basonta: 'Media Team' },
      { id: '15', name: 'Reuben Wepukhulu', role: 'Usher', phone: '0455 444 555', photo: GENERIC_ICON, address: '202 Ballarat Rd, Braybrook VIC', lat: -37.7800, lng: 144.8500, birthday: '21 Jun 1992', bacenta: 'St Albans Bacenta', basonta: 'Ushers' }
    ]
  },
  Basonta: {
    id: 'Basonta',
    groupName: 'Airport Stars',
    leader: 'Adut Aweir',
    type: 'Basonta',
    photo: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=1000',
    stats: { sunday: { attendance: '60%', missing: 2 }, weekday: { attendance: '100%', missing: 0 } },
    history: [
      { id: 'h101', date: '01 Mar 2026', type: 'Sunday', presentCount: 3, totalCount: 5 },
      { id: 'h102', date: '25 Feb 2026', type: 'Weekday', presentCount: 5, totalCount: 5 },
    ],
    members: [
      { id: '101', name: 'Adut Aweir', role: 'Basonta Leader', phone: '0455 123 456', photo: ADUT_PHOTO, address: '15 Churchill Ave, Braybrook VIC', lat: -37.7810, lng: 144.8400, birthday: '08 Aug 1993', bacenta: 'Braybrook Bacenta', basonta: 'Airport Stars' },
      { id: '102', name: 'Reshan Mengistu', role: 'Bacenta Leader', phone: '0455 789 012', photo: GENERIC_ICON, address: '66 Melrose Dr, Tullamarine VIC', lat: -37.7000, lng: 144.8800, birthday: '14 Apr 1996', bacenta: 'Sunshine Bacenta', basonta: 'Airport Stars' },
      { id: '103', name: 'Margrait Chol', role: 'Airport Star', phone: '0455 345 678', photo: GENERIC_ICON, birthday: '19 Oct 1991', bacenta: 'St Albans Bacenta', basonta: 'Airport Stars' },
      { id: '104', name: 'Christine Lofombo', role: 'Airport Star', phone: '0455 901 234', photo: GENERIC_ICON, address: '77 Alfrieda St, St Albans VIC', lat: -37.7450, lng: 144.7950, birthday: '15 Mar 1995', bacenta: 'St Albans Bacenta', basonta: 'Airport Stars' },
      { id: '105', name: 'Sarah Awal', role: 'Airport Star', phone: '0455 567 890', photo: GENERIC_ICON, address: '22 South Rd, Maidstone VIC', lat: -37.7850, lng: 144.8600, bacenta: 'Braybrook Bacenta', basonta: 'Airport Stars' }
    ]
  },
  AdutBacenta: {
    id: 'AdutBacenta',
    groupName: 'Braybrook Bacenta',
    leader: 'Adut Aweir',
    type: 'Bacenta',
    photo: 'https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=1000',
    stats: { sunday: { attendance: '75%', missing: 1 }, weekday: { attendance: '100%', missing: 0 } },
    history: [
      { id: 'h201', date: '01 Mar 2026', type: 'Sunday', presentCount: 3, totalCount: 4 },
      { id: 'h202', date: '25 Feb 2026', type: 'Weekday', presentCount: 4, totalCount: 4 },
    ],
    members: [
      { id: '201', name: 'Adut Aweir', role: 'Bacenta Leader', phone: '0455 123 456', photo: ADUT_PHOTO, address: '15 Churchill Ave, Braybrook VIC', lat: -37.7810, lng: 144.8400, birthday: '08 Aug 1993', bacenta: 'Braybrook Bacenta', basonta: 'Airport Stars' },
      { id: '202', name: 'Sarah Awal', role: 'Airport Star', phone: '0455 000 111', photo: GENERIC_ICON, address: '22 South Rd, Maidstone VIC', lat: -37.7850, lng: 144.8600, bacenta: 'Braybrook Bacenta', basonta: 'Airport Stars' },
      { id: '203', name: 'Abak Aweir', role: 'Member', phone: '0455 000 222', photo: GENERIC_ICON, address: '15 Churchill Ave, Braybrook VIC', lat: -37.7810, lng: 144.8400, birthday: '11 Jan 1999', bacenta: 'Braybrook Bacenta', basonta: 'Not Assigned' },
      { id: '204', name: 'Akuat Aweir', role: 'Member', phone: '0455 000 333', photo: GENERIC_ICON, birthday: '25 Dec 2002', bacenta: 'Braybrook Bacenta', basonta: 'Not Assigned' }
    ]
  }
};

export const otherMembersData = [
  { id: '901', name: 'John Doe', role: 'Visitor', phone: '0400 000 000', photo: GENERIC_ICON, address: '1 Collins St, Melbourne VIC', lat: -37.8136, lng: 144.9631, birthday: '01 Jan 1980', bacenta: 'Not Assigned', basonta: 'Not Assigned' },
  { id: '902', name: 'Jane Smith', role: 'Alumni', phone: '0400 111 111', photo: GENERIC_ICON, bacenta: 'Not Assigned', basonta: 'Not Assigned' },
];