require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Question = require('../models/Question');
const Package = require('../models/Package');
const Settings = require('../models/Settings');
const { ROLE_PERMISSIONS } = require('../utils/permissions');
const logger = require('../utils/logger');

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error('MONGODB_URI is required in .env');
  process.exit(1);
}

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Roles
  const roleNames = ['SuperAdmin', 'Editor', 'Viewer'];
  const roles = {};
  for (const name of roleNames) {
    const role = await Role.findOneAndUpdate(
      { name },
      { name, permissions: ROLE_PERMISSIONS[name], description: `${name} role` },
      { upsert: true, new: true }
    );
    roles[name] = role;
    console.log(`Role upserted: ${name}`);
  }

  // SuperAdmin
  const superAdminEmail = process.env.SUPERADMIN_EMAIL || 'admin@example.com';
  const superAdminPassword = process.env.SUPERADMIN_PASSWORD || 'ChangeMe123!';

  const existingAdmin = await Admin.findOne({ email: superAdminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: 'Super Admin',
      email: superAdminEmail,
      password: superAdminPassword,
      role: roles['SuperAdmin']._id,
      isActive: true,
    });
    console.log(`SuperAdmin created: ${superAdminEmail}`);
  } else {
    console.log(`SuperAdmin already exists: ${superAdminEmail}`);
  }

  // Sample categories
  const categoryData = [
    { name: 'Science', displayOrder: 1, isActive: true, isFreeForDemo: true, isFeatured: true },
    { name: 'History', displayOrder: 2, isActive: true, isFreeForDemo: true, isFeatured: true },
    { name: 'Geography', displayOrder: 3, isActive: true, isFreeForDemo: false, isFeatured: false },
    { name: 'Sports', displayOrder: 4, isActive: true, isFreeForDemo: false, isFeatured: true },
    { name: 'Movies', displayOrder: 5, isActive: true, isFreeForDemo: true, isFeatured: false },
    { name: 'Music', displayOrder: 6, isActive: true, isFreeForDemo: false, isFeatured: true },
    { name: 'Technology', displayOrder: 7, isActive: true, isFreeForDemo: false, isFeatured: false },
    { name: 'Nature', displayOrder: 8, isActive: true, isFreeForDemo: false, isFeatured: false },
  ];

  const categories = {};
  for (const data of categoryData) {
    const cat = await Category.findOneAndUpdate(
      { name: data.name },
      data,
      { upsert: true, new: true }
    );
    categories[data.name] = cat;
    console.log(`Category upserted: ${data.name}`);
  }

  // Sample questions (4 per category × 6 categories = 24 questions)
  const sampleQuestions = [
    // Science
    { category: 'Science', text: 'What is the chemical symbol for water?', points: 200, answer: { text: 'H2O', explanation: 'Water is composed of two hydrogen atoms and one oxygen atom.' } },
    { category: 'Science', text: 'How many bones are in the adult human body?', points: 400, answer: { text: '206', explanation: 'An adult human has 206 bones.' } },
    { category: 'Science', text: 'What planet is known as the Red Planet?', points: 600, answer: { text: 'Mars', explanation: 'Mars appears red due to iron oxide on its surface.' } },
    { category: 'Science', text: 'What is the speed of light in a vacuum?', points: 800, answer: { text: '299,792,458 m/s', explanation: 'The speed of light in a vacuum is approximately 300,000 km/s.' } },
    // History
    { category: 'History', text: 'In what year did World War II end?', points: 200, answer: { text: '1945', explanation: 'World War II ended in 1945 with the surrender of Germany and Japan.' } },
    { category: 'History', text: 'Who was the first President of the United States?', points: 400, answer: { text: 'George Washington', explanation: 'George Washington served as the first president from 1789 to 1797.' } },
    { category: 'History', text: 'In which city was the Titanic built?', points: 600, answer: { text: 'Belfast', explanation: 'The Titanic was built at the Harland and Wolff shipyard in Belfast, Ireland.' } },
    { category: 'History', text: 'What ancient wonder was located in Alexandria?', points: 800, answer: { text: 'The Lighthouse of Alexandria', explanation: 'One of the Seven Wonders of the Ancient World.' } },
    // Geography
    { category: 'Geography', text: 'What is the capital of France?', points: 200, answer: { text: 'Paris', explanation: 'Paris has been the capital of France for centuries.' } },
    { category: 'Geography', text: 'Which is the longest river in the world?', points: 400, answer: { text: 'The Nile', explanation: 'The Nile is approximately 6,650 km long.' } },
    { category: 'Geography', text: 'What is the smallest country in the world?', points: 600, answer: { text: 'Vatican City', explanation: 'Vatican City covers about 44 hectares.' } },
    { category: 'Geography', text: 'Which country has the most natural lakes?', points: 800, answer: { text: 'Canada', explanation: 'Canada has over 60% of the world\'s natural lakes.' } },
    // Sports
    { category: 'Sports', text: 'How many players are on a basketball team on the court?', points: 200, answer: { text: '5', explanation: 'Each team has 5 players on the court at a time.' } },
    { category: 'Sports', text: 'How long is an Olympic swimming pool?', points: 400, answer: { text: '50 meters', explanation: 'Olympic pools are standardized at 50 meters.' } },
    { category: 'Sports', text: 'In which year were the first modern Olympic Games held?', points: 600, answer: { text: '1896', explanation: 'The first modern Olympics were held in Athens, Greece in 1896.' } },
    { category: 'Sports', text: 'How many Grand Slam tournaments are there in tennis?', points: 800, answer: { text: '4', explanation: 'Australian Open, French Open, Wimbledon, US Open.' } },
    // Movies
    { category: 'Movies', text: 'What film won the first Academy Award for Best Picture?', points: 200, answer: { text: 'Wings (1927)', explanation: 'Wings won the first Best Picture Oscar at the inaugural Academy Awards ceremony.' } },
    { category: 'Movies', text: 'Who directed the movie Jaws?', points: 400, answer: { text: 'Steven Spielberg', explanation: 'Jaws (1975) was directed by Steven Spielberg.' } },
    { category: 'Movies', text: 'What movie features the quote "Here\'s looking at you, kid"?', points: 600, answer: { text: 'Casablanca', explanation: 'This famous quote is from Casablanca (1942).' } },
    { category: 'Movies', text: 'Which film has the highest worldwide box office gross of all time?', points: 800, answer: { text: 'Avatar (2009)', explanation: 'Avatar holds the record with over $2.9 billion.' } },
    // Music
    { category: 'Music', text: 'How many strings does a standard guitar have?', points: 200, answer: { text: '6', explanation: 'A standard guitar has 6 strings.' } },
    { category: 'Music', text: 'What does "forte" mean in music?', points: 400, answer: { text: 'Loud', explanation: 'Forte is an Italian musical term meaning loud or strong.' } },
    { category: 'Music', text: 'Who composed the Four Seasons?', points: 600, answer: { text: 'Antonio Vivaldi', explanation: 'The Four Seasons is a set of four violin concertos by Vivaldi.' } },
    { category: 'Music', text: 'What is the time signature of a waltz?', points: 800, answer: { text: '3/4', explanation: 'A waltz is in triple meter, with 3 beats per measure.' } },
  ];

  for (const q of sampleQuestions) {
    const catDoc = categories[q.category];
    if (!catDoc) continue;

    await Question.findOneAndUpdate(
      { category: catDoc._id, points: q.points },
      {
        category: catDoc._id,
        text: q.text,
        points: q.points,
        type: 'normal',
        timerSeconds: 30,
        answer: q.answer,
        isActive: true,
        isArchived: false,
      },
      { upsert: true, new: true }
    );
  }
  console.log(`${sampleQuestions.length} questions seeded`);

  // Packages
  const packageData = [
    { name: '1 Game', gamesCount: 1, price: 5, isActive: true },
    { name: '2 Games', gamesCount: 2, price: 9, isActive: true },
    { name: '5 Games', gamesCount: 5, price: 20, isActive: true },
    { name: '10 Games', gamesCount: 10, price: 35, isActive: true },
  ];

  for (const data of packageData) {
    await Package.findOneAndUpdate(
      { gamesCount: data.gamesCount },
      data,
      { upsert: true, new: true }
    );
    console.log(`Package upserted: ${data.name}`);
  }

  // Settings singleton
  const existing = await Settings.findOne();
  if (!existing) {
    await Settings.create({
      siteName: 'Quiz Platform',
      siteDescription: 'The ultimate multiplayer quiz game experience',
      hero: {
        title: 'Challenge Your Knowledge',
        subtitle: 'Play exciting quiz games with friends and family',
        ctaText: 'Start Playing',
      },
      faqs: [
        { question: 'How do I start a game?', answer: 'Purchase a game package, then create a new game from your dashboard.', order: 1 },
        { question: 'Can I play for free?', answer: 'Yes! Enable demo mode to try out free categories.', order: 2 },
      ],
      demoMode: {
        isEnabled: true,
        freeGamesPerDay: 1,
      },
    });
    console.log('Settings initialized');
  }

  console.log('\n✅ Seed complete');
  console.log(`SuperAdmin email: ${superAdminEmail}`);
  console.log(`SuperAdmin password: ${superAdminPassword}`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
