import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';

// ATTENTION : supprime tous les produits existants avant d'insérer ceux-ci
const books = [
  {
    "name": "1984",
    "author": "George Orwell",
    "category": "Classiques",
    "price": 1700,
    "description": "Dans un monde sous surveillance totale, Winston ose penser par lui-même.",
    "stock": 20
  },
  {
    "name": "Orgueil et Préjugés",
    "author": "Jane Austen",
    "category": "Classiques",
    "price": 1600,
    "description": "Elizabeth Bennet et M. Darcy : quand l'orgueil et les préjugés compliquent l'amour.",
    "stock": 20
  },
  {
    "name": "Crime et Châtiment",
    "author": "Fiodor Dostoïevski",
    "category": "Classiques",
    "price": 2000,
    "description": "Un étudiant pauvre commet un meurtre et ne peut plus échapper à sa conscience.",
    "stock": 20
  },
  {
    "name": "Le Comte de Monte-Cristo",
    "author": "Alexandre Dumas",
    "category": "Classiques",
    "price": 2600,
    "description": "Trahi et emprisonné, Edmond Dantès prépare sa vengeance pendant des années.",
    "stock": 20
  },
  {
    "name": "Les Misérables",
    "author": "Victor Hugo",
    "category": "Classiques",
    "price": 2800,
    "description": "Jean Valjean, ancien forçat, cherche la rédemption dans la France du XIXe siècle.",
    "stock": 20
  },
  {
    "name": "L'Étranger",
    "author": "Albert Camus",
    "category": "Classiques",
    "price": 1300,
    "description": "Meursault, indifférent au monde, est jugé pour un meurtre commis sur une plage d'Alger.",
    "stock": 20
  },
  {
    "name": "Cent ans de solitude",
    "author": "Gabriel García Márquez",
    "category": "Romans",
    "price": 2300,
    "description": "Sept générations de la famille Buendía dans le village imaginaire de Macondo.",
    "stock": 20
  },
  {
    "name": "L'Alchimiste",
    "author": "Paulo Coelho",
    "category": "Romans",
    "price": 1500,
    "description": "Un jeune berger part à la recherche de son trésor et de sa légende personnelle.",
    "stock": 20
  },
  {
    "name": "Nedjma",
    "author": "Kateb Yacine",
    "category": "Romans",
    "price": 1800,
    "description": "Quatre amis poursuivent une femme énigmatique, symbole de l'Algérie.",
    "stock": 20
  },
  {
    "name": "Le Seigneur des Anneaux",
    "author": "J.R.R. Tolkien",
    "category": "Fantasy",
    "price": 3500,
    "description": "Frodon doit détruire l'Anneau unique pour sauver la Terre du Milieu.",
    "stock": 20
  },
  {
    "name": "Harry Potter à l'école des sorciers",
    "author": "J.K. Rowling",
    "category": "Fantasy",
    "price": 2200,
    "description": "Un orphelin découvre à onze ans qu'il est sorcier et entre à Poudlard.",
    "stock": 20
  },
  {
    "name": "Le Hobbit",
    "author": "J.R.R. Tolkien",
    "category": "Fantasy",
    "price": 2000,
    "description": "Bilbo quitte sa maison pour une aventure avec des nains et un dragon.",
    "stock": 20
  },
  {
    "name": "Dune",
    "author": "Frank Herbert",
    "category": "Science-fiction",
    "price": 2800,
    "description": "Arrakis, l'épice et la lutte pour le pouvoir : la grande saga de science-fiction.",
    "stock": 20
  },
  {
    "name": "Fondation",
    "author": "Isaac Asimov",
    "category": "Science-fiction",
    "price": 2200,
    "description": "Un mathématicien tente de sauver le savoir de l'effondrement d'un empire galactique.",
    "stock": 20
  },
  {
    "name": "Le Meilleur des mondes",
    "author": "Aldous Huxley",
    "category": "Science-fiction",
    "price": 1700,
    "description": "Une société parfaite en apparence, où le bonheur est fabriqué et le choix supprimé.",
    "stock": 20
  },
  {
    "name": "Le Petit Prince",
    "author": "Antoine de Saint-Exupéry",
    "category": "Jeunesse",
    "price": 1200,
    "description": "Un conte poétique sur l'amitié, l'amour et le regard des enfants.",
    "stock": 20
  },
  {
    "name": "Alice au pays des merveilles",
    "author": "Lewis Carroll",
    "category": "Jeunesse",
    "price": 1400,
    "description": "Alice suit un lapin blanc et tombe dans un monde absurde et merveilleux.",
    "stock": 20
  },
  {
    "name": "Sapiens",
    "author": "Yuval Noah Harari",
    "category": "Essais",
    "price": 2900,
    "description": "Une brève histoire de l'humanité, des chasseurs-cueilleurs à aujourd'hui.",
    "stock": 20
  }
];

await connectDB();
await Product.deleteMany({});
await Product.insertMany(books);
console.log(`${books.length} livres insérés`);
// Compte administrateur (nécessaire pour ajouter, modifier et supprimer des livres)
const adminEmail = process.env.ADMIN_EMAIL || 'admin@lynnies.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
if (!(await User.findOne({ email: adminEmail }))) {
  await User.create({ name: 'Admin', email: adminEmail, password: adminPassword, isAdmin: true });
  console.log(`Compte admin créé : ${adminEmail} / ${adminPassword}`);
}

await mongoose.disconnect();
