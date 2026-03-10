/**
 * Seed script to populate the database with sample data for testing.
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Comment = require('./models/Comment');
const Activity = require('./models/Activity');
const Notification = require('./models/Notification');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});
    await Activity.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data.');

    // Create users (password is hashed automatically by pre-save hook)
    const users = await User.create([
      {
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password: 'password123',
        avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=3b82f6&color=fff&size=128',
      },
      {
        name: 'Sarah Miller',
        email: 'sarah@example.com',
        password: 'password123',
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Miller&background=ec4899&color=fff&size=128',
      },
      {
        name: 'Robert Chen',
        email: 'robert@example.com',
        password: 'password123',
        avatar: 'https://ui-avatars.com/api/?name=Robert+Chen&background=10b981&color=fff&size=128',
      },
      {
        name: 'Emily Davis',
        email: 'emily@example.com',
        password: 'password123',
        avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=f59e0b&color=fff&size=128',
      },
    ]);
    console.log(`Created ${users.length} users.`);

    // Create projects
    const projects = await Project.create([
      {
        name: 'SaaS Platform Redesign',
        description: 'Modernizing the user interface and improving UX workflows across all core modules.',
        owner: users[0]._id,
        members: [users[0]._id, users[1]._id, users[2]._id],
      },
      {
        name: 'Marketing Campaign Q2',
        description: 'Planning and executing the upcoming product launch and social media outreach.',
        owner: users[0]._id,
        members: [users[0]._id, users[3]._id],
      },
      {
        name: 'Mobile App Feature Pack',
        description: 'Developing and deploying new interactive features for the iOS and Android mobile applications.',
        owner: users[1]._id,
        members: [users[1]._id, users[2]._id, users[3]._id],
      },
    ]);
    console.log(`Created ${projects.length} projects.`);

    // Create tasks
    const tasks = await Task.create([
      // Project 1: SaaS Redesign
      {
        title: 'Audit current navigation flow',
        description: 'Identify bottlenecks and redundant steps in the primary dashboard navigation.',
        status: 'in-progress',
        priority: 'high',
        dueDate: new Date('2026-03-25'),
        project: projects[0]._id,
        assignee: users[0]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'Design system update: Typography',
        description: 'Refine the typography scale for improved readability on high-resolution displays.',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date('2026-03-30'),
        project: projects[0]._id,
        assignee: users[1]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'Implement Dark Mode support',
        description: 'Standardize CSS variables and theme providers for full dark/light mode toggle functionality.',
        status: 'todo',
        priority: 'high',
        dueDate: new Date('2026-04-05'),
        project: projects[0]._id,
        assignee: users[2]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'User dashboard prototype',
        description: 'Create high-fidelity interactive prototypes for the new user dashboard interface.',
        status: 'completed',
        priority: 'low',
        dueDate: new Date('2026-03-15'),
        project: projects[0]._id,
        assignee: users[0]._id,
        createdBy: users[1]._id,
      },
      // Project 2: Marketing Campaign
      {
        title: 'Prepare social media assets',
        description: 'Design banners and graphics for Twitter, LinkedIn, and Instagram launch posts.',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date('2026-03-20'),
        project: projects[1]._id,
        assignee: users[3]._id,
        createdBy: users[0]._id,
      },
      {
        title: 'Write blog post for launch',
        description: 'Draft a 1500-word blog post announcing the new features and improvements.',
        status: 'in-progress',
        priority: 'high',
        dueDate: new Date('2026-03-22'),
        project: projects[1]._id,
        assignee: users[0]._id,
        createdBy: users[0]._id,
      },
      // Project 3: Mobile App
      {
        title: 'Implement push notifications',
        description: 'Set up Firebase Cloud Messaging for both iOS and Android platforms.',
        status: 'todo',
        priority: 'high',
        dueDate: new Date('2026-04-10'),
        project: projects[2]._id,
        assignee: users[2]._id,
        createdBy: users[1]._id,
      },
      {
        title: 'Design onboarding screens',
        description: 'Create beautiful onboarding flow with animations using Lottie.',
        status: 'in-progress',
        priority: 'medium',
        dueDate: new Date('2026-04-01'),
        project: projects[2]._id,
        assignee: users[3]._id,
        createdBy: users[1]._id,
      },
    ]);
    console.log(`Created ${tasks.length} tasks.`);

    // Create comments
    const comments = await Comment.create([
      {
        text: "I've started documenting the current flows. Let's review them tomorrow.",
        task: tasks[0]._id,
        user: users[1]._id,
      },
      {
        text: 'Looks great! The navigation restructure will really improve the UX.',
        task: tasks[0]._id,
        user: users[2]._id,
      },
      {
        text: 'Should we use Inter or the new Geist font for the typography update?',
        task: tasks[1]._id,
        user: users[0]._id,
      },
      {
        text: 'I think Geist would be perfect for our design system. Modern and clean.',
        task: tasks[1]._id,
        user: users[1]._id,
      },
    ]);
    console.log(`Created ${comments.length} comments.`);

    // Create activities
    await Activity.create([
      {
        user: users[0]._id,
        action: 'created',
        target: 'task',
        task: tasks[0]._id,
        project: projects[0]._id,
      },
      {
        user: users[0]._id,
        action: 'moved to',
        target: 'in-progress',
        task: tasks[0]._id,
        project: projects[0]._id,
      },
      {
        user: users[0]._id,
        action: 'created',
        target: 'task',
        task: tasks[1]._id,
        project: projects[0]._id,
      },
      {
        user: users[1]._id,
        action: 'completed',
        target: 'task',
        task: tasks[3]._id,
        project: projects[0]._id,
      },
    ]);
    console.log('Created activities.');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test accounts:');
    console.log('   Email: alex@example.com | Password: password123');
    console.log('   Email: sarah@example.com | Password: password123');
    console.log('   Email: robert@example.com | Password: password123');
    console.log('   Email: emily@example.com | Password: password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
