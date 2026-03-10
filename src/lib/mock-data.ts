import { Project, Task, User, Priority, Status } from '@/types/project';

export const currentUser: User = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex.j@example.com',
  avatar: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7413b448-0599-4194-9933-2a63859e7dc2.jpg',
};

export const users: User[] = [
  currentUser,
  {
    id: 'u2',
    name: 'Sarah Miller',
    email: 'sarah.m@example.com',
    avatar: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_95ee359e-1ba1-4f17-a1b0-47cfaa7de2b0.jpg',
  },
  {
    id: 'u3',
    name: 'Robert Chen',
    email: 'robert.c@example.com',
    avatar: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_b5a3d61f-f7cc-4fc2-b435-b6541ebb3b57.jpg',
  },
  {
    id: 'u4',
    name: 'Emily Davis',
    email: 'emily.d@example.com',
    avatar: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_8a084858-ad14-40e8-8fd9-02a99906ef90.jpg',
  },
];

export const mockProjects: Project[] = [
  {
    id: 'p1',
    name: 'SaaS Platform Redesign',
    description: 'Modernizing the user interface and improving UX workflows across all core modules.',
    members: [users[0], users[1], users[2]],
    createdAt: '2026-01-15T09:00:00Z',
  },
  {
    id: 'p2',
    name: 'Marketing Campaign Q2',
    description: 'Planning and executing the upcoming product launch and social media outreach.',
    members: [users[0], users[3]],
    createdAt: '2026-02-10T14:30:00Z',
  },
  {
    id: 'p3',
    name: 'Mobile App Feature Pack',
    description: 'Developing and deploying new interactive features for the iOS and Android mobile applications.',
    members: [users[1], users[2], users[3]],
    createdAt: '2026-03-01T11:45:00Z',
  },
];

export const mockTasks: Task[] = [
  // Project 1: SaaS Redesign
  {
    id: 't1',
    projectId: 'p1',
    title: 'Audit current navigation flow',
    description: 'Identify bottlenecks and redundant steps in the primary dashboard navigation.',
    status: 'in-progress',
    priority: 'high',
    dueDate: '2026-03-25',
    assigneeId: 'u1',
    comments: [
      {
        id: 'c1',
        userId: 'u2',
        userName: 'Sarah Miller',
        userAvatar: 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_95ee359e-1ba1-4f17-a1b0-47cfaa7de2b0.jpg',
        text: "I've started documenting the current flows. Let's review them tomorrow.",
        createdAt: '2026-03-10T10:00:00Z',
      },
    ],
    activities: [
      {
        id: 'a1',
        userId: 'u1',
        userName: 'Alex Johnson',
        action: 'moved to',
        target: 'In Progress',
        createdAt: '2026-03-10T09:30:00Z',
      },
    ],
  },
  {
    id: 't2',
    projectId: 'p1',
    title: 'Design system update: Typography',
    description: 'Refine the typography scale for improved readability on high-resolution displays.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-03-30',
    assigneeId: 'u2',
    comments: [],
    activities: [],
  },
  {
    id: 't3',
    projectId: 'p1',
    title: 'Implement Dark Mode support',
    description: 'Standardize CSS variables and theme providers for full dark/light mode toggle functionality.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-04-05',
    assigneeId: 'u3',
    comments: [],
    activities: [],
  },
  {
    id: 't4',
    projectId: 'p1',
    title: 'User dashboard prototype',
    description: 'Create high-fidelity interactive prototypes for the new user dashboard interface.',
    status: 'completed',
    priority: 'low',
    dueDate: '2026-03-15',
    assigneeId: 'u1',
    comments: [],
    activities: [],
  },
  
  // Project 2: Marketing Campaign
  {
    id: 't5',
    projectId: 'p2',
    title: 'Prepare social media assets',
    description: 'Design banners and graphics for Twitter, LinkedIn, and Instagram launch posts.',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-03-20',
    assigneeId: 'u4',
    comments: [],
    activities: [],
  },
];
