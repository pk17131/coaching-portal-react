// Initial mock data. Everything lives in localStorage after first load,
// so edits made in the app persist across refreshes on this browser.

export const seedDB = {
  admins: [
    { id: 'ADM1', username: 'admin', password: 'admin123', name: 'Rekha Sinha' },
  ],

  policies: [
    {
      id: 'POL1',
      text: 'A teacher can only be removed after all pending salary dues for the current month are cleared.',
    },
    {
      id: 'POL2',
      text: 'A student can only be removed once all outstanding fee dues are settled or written off by the admin.',
    },
    {
      id: 'POL3',
      text: 'New students are added to a batch only after the admission fee is recorded as paid.',
    },
  ],

  batches: [
    { id: 'B1', name: 'Class 10 — Science', teacherId: 'T1', tuitionTime: 'Mon, Wed, Fri · 4:00–5:30 PM', fee: 2500 },
    { id: 'B2', name: 'Class 12 — Mathematics', teacherId: 'T2', tuitionTime: 'Tue, Thu, Sat · 5:30–7:00 PM', fee: 3000 },
  ],

  teachers: [
    {
      id: 'T1',
      username: 'teacher1',
      password: 'teach123',
      name: 'Anil Kumar',
      subject: 'Science',
      batchId: 'B1',
      salary: [
        { id: 'SAL1', month: 'July 2026', amount: 18000, status: 'Paid', paidOn: '2026-07-31' },
        { id: 'SAL2', month: 'August 2026', amount: 18000, status: 'Paid', paidOn: '2026-08-31' },
        { id: 'SAL3', month: 'September 2026', amount: 18000, status: 'Pending', paidOn: null },
      ],
    },
    {
      id: 'T2',
      username: 'teacher2',
      password: 'teach123',
      name: 'Sunita Verma',
      subject: 'Mathematics',
      batchId: 'B2',
      salary: [
        { id: 'SAL4', month: 'July 2026', amount: 20000, status: 'Paid', paidOn: '2026-07-31' },
        { id: 'SAL5', month: 'August 2026', amount: 20000, status: 'Paid', paidOn: '2026-08-31' },
        { id: 'SAL6', month: 'September 2026', amount: 20000, status: 'Pending', paidOn: null },
      ],
    },
  ],

  students: [
    {
      id: 'S1',
      username: 'student1',
      password: 'stu123',
      name: 'Rohan Das',
      batchId: 'B1',
      fees: [
        { id: 'F1', month: 'July 2026', amount: 2500, status: 'Paid', paidOn: '2026-07-05' },
        { id: 'F2', month: 'August 2026', amount: 2500, status: 'Paid', paidOn: '2026-08-04' },
        { id: 'F3', month: 'September 2026', amount: 2500, status: 'Due', paidOn: null },
      ],
      upcomingTests: [],
      testScores: [
        { id: 'TS1', name: 'Unit Test 1 — Physics', date: '2026-08-02', score: 42, maxScore: 50 },
        { id: 'TS2', name: 'Unit Test 2 — Biology', date: '2026-08-20', score: 38, maxScore: 50 },
      ],
    },
    {
      id: 'S2',
      username: 'student2',
      password: 'stu123',
      name: 'Priya Sharma',
      batchId: 'B1',
      fees: [
        { id: 'F4', month: 'July 2026', amount: 2500, status: 'Paid', paidOn: '2026-07-03' },
        { id: 'F5', month: 'August 2026', amount: 2500, status: 'Due', paidOn: null },
        { id: 'F6', month: 'September 2026', amount: 2500, status: 'Due', paidOn: null },
      ],
      upcomingTests: [],
      testScores: [
        { id: 'TS3', name: 'Unit Test 1 — Physics', date: '2026-08-02', score: 47, maxScore: 50 },
        { id: 'TS5', name: 'Unit Test 2 — Biology', date: '2026-08-20', score: 29, maxScore: 50 },
      ],
    },
    {
      id: 'S3',
      username: 'student3',
      password: 'stu123',
      name: 'Karan Mehta',
      batchId: 'B2',
      fees: [
        { id: 'F7', month: 'July 2026', amount: 3000, status: 'Paid', paidOn: '2026-07-06' },
        { id: 'F8', month: 'August 2026', amount: 3000, status: 'Paid', paidOn: '2026-08-05' },
        { id: 'F9', month: 'September 2026', amount: 3000, status: 'Paid', paidOn: '2026-09-04' },
      ],
      upcomingTests: [],
      testScores: [
        { id: 'TS4', name: 'Mock Test 1 — Algebra', date: '2026-08-15', score: 71, maxScore: 80 },
        { id: 'TS10', name: 'Mock Test 2 — Trigonometry', date: '2026-09-01', score: 66, maxScore: 80 },
      ],
    },
    {
      id: 'S4',
      username: 'student4',
      password: 'stu123',
      name: 'Aman Verma',
      batchId: 'B1',
      fees: [
        { id: 'F10', month: 'September 2026', amount: 2500, status: 'Paid', paidOn: '2026-09-02' },
      ],
      upcomingTests: [],
      testScores: [
        { id: 'TS6', name: 'Unit Test 1 — Physics', date: '2026-08-02', score: 24, maxScore: 50 },
        { id: 'TS7', name: 'Unit Test 2 — Biology', date: '2026-08-20', score: 31, maxScore: 50 },
      ],
    },
    {
      id: 'S5',
      username: 'student5',
      password: 'stu123',
      name: 'Sneha Kumari',
      batchId: 'B2',
      fees: [
        { id: 'F11', month: 'September 2026', amount: 3000, status: 'Due', paidOn: null },
      ],
      upcomingTests: [],
      testScores: [
        { id: 'TS8', name: 'Mock Test 1 — Algebra', date: '2026-08-15', score: 46, maxScore: 80 },
        { id: 'TS9', name: 'Mock Test 2 — Trigonometry', date: '2026-09-01', score: 58, maxScore: 80 },
      ],
    },
  ],

  // Upcoming tests are set per batch by the teacher, so students added later
  // still see them. (Per-student upcomingTests is kept only for older saved data.)
  upcomingTests: [
    {
      id: 'UT1',
      batchId: 'B1',
      name: 'Unit Test 3 — Chemistry',
      date: '2026-10-08',
      syllabus: 'Chapters 4–6',
      postedBy: 'Anil Kumar',
    },
    {
      id: 'UT2',
      batchId: 'B2',
      name: 'Mock Test 3 — Calculus',
      date: '2026-10-12',
      syllabus: 'Integration, Differential Equations',
      postedBy: 'Sunita Verma',
    },
  ],

  notes: [
    {
      id: 'N1',
      batchId: 'B1',
      title: 'Chemical Reactions — Summary Notes',
      body: 'Covers types of reactions, balancing equations, and reactivity series. Refer to solved examples 1–8 before the unit test.',
      uploadedOn: '2026-09-10',
    },
  ],

  gallery: [
    {
      id: 'G1',
      caption: 'Annual prize distribution, 2026',
      category: 'Event',
      url: 'https://picsum.photos/seed/vidyalaya-prize/1000/640',
      uploadedOn: '2026-08-14',
    },
    {
      id: 'G2',
      caption: 'Priya Sharma — Unit Test 1 topper',
      category: 'Student',
      url: 'https://picsum.photos/seed/vidyalaya-lab/1000/640',
      uploadedOn: '2026-08-02',
    },
    {
      id: 'G3',
      caption: 'Class 12 batch, first day',
      category: 'Event',
      url: 'https://picsum.photos/seed/vidyalaya-batch/1000/640',
      uploadedOn: '2026-07-10',
    },
    {
      id: 'G4',
      caption: 'Annual Science Exhibition',
      category: 'Upcoming event',
      eventDate: '2026-11-14',
      url: 'https://picsum.photos/seed/vidyalaya-science-expo/1000/640',
      uploadedOn: '2026-09-25',
    },
  ],

  testimonials: [
    {
      id: 'TM1',
      name: 'Meena Prasad',
      role: 'Parent, Class 10 batch',
      quote:
        'The monthly test updates and fee reminders on the portal mean I never have to call the office to ask how my son is doing.',
    },
    {
      id: 'TM2',
      name: 'Karan Mehta',
      role: 'Student, Class 12 Mathematics',
      quote:
        'I can see my test scores and the next class timing the same evening. It keeps me on track between classes.',
    },
    {
      id: 'TM3',
      name: 'Anil Kumar',
      role: 'Science Faculty',
      quote:
        'Uploading notes and results used to take a full evening of messages to parents. Now it takes minutes.',
    },
  ],

  notices: [
    {
      id: 'NOT1',
      batchId: null,
      type: 'Notice',
      title: 'Centre closed for Gandhi Jayanti',
      body: 'The centre will remain closed on 2 October. Classes resume as usual from 3 October.',
      eventDate: null,
      attachment: { dataUrl: 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCAyOTEgPj4Kc3RyZWFtCkJUIC9GMSAxOCBUZiA2MCA3NjAgVGQgKE5vdGljZTogQ2VudHJlIGNsb3NlZCBmb3IgR2FuZGhpIEpheWFudGkpIFRqIEVUCkJUIC9GMSAxMiBUZiA2MCA3MjAgVGQgKFRoZSBjZW50cmUgd2lsbCByZW1haW4gY2xvc2VkIG9uIDIgT2N0b2JlciAyMDI2LikgVGogRVQKQlQgL0YxIDEyIFRmIDYwIDY5OCBUZCAoQ2xhc3NlcyByZXN1bWUgYXMgdXN1YWwgZnJvbSAzIE9jdG9iZXIgMjAyNi4pIFRqIEVUCkJUIC9GMSAxMiBUZiA2MCA2NzYgVGQgKC0gVmlkeWFsYXlhIERlc2sgQWRtaW5pc3RyYXRpb24pIFRqIEVUCmVuZHN0cmVhbQplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EgPj4KZW5kb2JqCnhyZWYKMCA2CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI0MSAwMDAwMCBuIAowMDAwMDAwNTgyIDAwMDAwIG4gCnRyYWlsZXIKPDwgL1NpemUgNiAvUm9vdCAxIDAgUiA+PgpzdGFydHhyZWYKNjUyCiUlRU9GCg==', fileName: 'centre-closed-notice.pdf', fileType: 'application/pdf', fileSize: 835 },
      postedBy: 'Admin',
      postedOn: '2026-09-20',
    },
    {
      id: 'NOT2',
      batchId: 'B1',
      type: 'Event',
      title: 'Parent-Teacher Meeting',
      body: 'Bring your last two test copies. Fee status for the term will also be discussed.',
      eventDate: '2026-10-05',
      attachment: { dataUrl: 'data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCAzMTkgPj4Kc3RyZWFtCkJUIC9GMSAxOCBUZiA2MCA3NjAgVGQgKFBhcmVudC1UZWFjaGVyIE1lZXRpbmcgLSBDbGFzcyAxMCBTY2llbmNlKSBUaiBFVApCVCAvRjEgMTIgVGYgNjAgNzIwIFRkIChEYXRlOiA1IE9jdG9iZXIgMjAyNikgVGogRVQKQlQgL0YxIDEyIFRmIDYwIDY5OCBUZCAoUGxlYXNlIGJyaW5nIHlvdXIgbGFzdCB0d28gdGVzdCBjb3BpZXMuKSBUaiBFVApCVCAvRjEgMTIgVGYgNjAgNjc2IFRkIChGZWUgc3RhdHVzIGZvciB0aGUgdGVybSB3aWxsIGFsc28gYmUgZGlzY3Vzc2VkLikgVGogRVQKQlQgL0YxIDEyIFRmIDYwIDY1NCBUZCAoLSBBbmlsIEt1bWFyKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwgL1R5cGUgL0ZvbnQgL1N1YnR5cGUgL1R5cGUxIC9CYXNlRm9udCAvSGVsdmV0aWNhID4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMDkgMDAwMDAgbiAKMDAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAgbiAKMDAwMDAwMDYxMCAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDYgL1Jvb3QgMSAwIFIgPj4Kc3RhcnR4cmVmCjY4MAolJUVPRgo=', fileName: 'parent-teacher-meeting.pdf', fileType: 'application/pdf', fileSize: 863 },
      postedBy: 'Anil Kumar',
      postedOn: '2026-09-18',
    },
  ],

  attendance: [
    {
      id: 'ATT1',
      batchId: 'B1',
      date: '2026-09-22',
      teacherId: 'T1',
      teacherStatus: 'Present',
      students: [
        { studentId: 'S1', status: 'Present' },
        { studentId: 'S2', status: 'Absent' },
      ],
      markedOn: '2026-09-22',
    },
    {
      id: 'ATT2',
      batchId: 'B1',
      date: '2026-09-24',
      teacherId: 'T1',
      teacherStatus: 'Present',
      students: [
        { studentId: 'S1', status: 'Present' },
        { studentId: 'S2', status: 'Present' },
      ],
      markedOn: '2026-09-24',
    },
  ],

  youtubeChannel: {
    name: 'Vidyalaya Desk',
    handle: '@vidyalayadesk',
    channelUrl: 'https://www.youtube.com/@vidyalayadesk',
    subscriberLabel: '12.4K subscribers',
    description:
      'Chapter walkthroughs, previous-year problem solving, and short revision videos from our own faculty — posted every week, free for anyone to watch.',
  },

  youtubeVideos: [
    {
      id: 'YT1',
      title: 'Class 10 Science — Balancing Chemical Equations in 10 Minutes',
      duration: '10:24',
      views: '18K views',
      thumbnailSeed: 'vidyalaya-yt-1',
    },
    {
      id: 'YT2',
      title: 'Class 12 Maths — Integration by Parts, Solved Step by Step',
      duration: '14:52',
      views: '9.7K views',
      thumbnailSeed: 'vidyalaya-yt-2',
    },
    {
      id: 'YT3',
      title: 'Last Year\'s Board Paper — Full Walkthrough (Physics)',
      duration: '22:10',
      views: '31K views',
      thumbnailSeed: 'vidyalaya-yt-3',
    },
    {
      id: 'YT4',
      title: '5-Minute Revision — Reactivity Series',
      duration: '5:03',
      views: '6.2K views',
      thumbnailSeed: 'vidyalaya-yt-4',
    },
  ],

  enquiries: [],
}
