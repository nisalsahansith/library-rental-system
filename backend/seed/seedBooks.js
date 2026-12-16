
const mongoose = require("mongoose");
require("dotenv").config();

const Book = require("../models/Book");

const books = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    description: "A novel about wealth, love and the American Dream.",
    category: "Fiction",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 12,
    rentalFee: 150
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    description: "A story exploring justice and racial inequality.",
    category: "Fiction",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 10,
    rentalFee: 120
  },
  {
    title: "1984",
    author: "George Orwell",
    description: "A dystopian novel about surveillance and totalitarianism.",
    category: "Fiction",
    formats: ["Paperback", "E-Book"],
    availableCopies: 8,
    rentalFee: 130
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    description: "A classic romantic novel about love and society.",
    category: "Fiction",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 9,
    rentalFee: 110
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    description: "A young shepherd follows his dreams and discovers his destiny.",
    category: "Fiction",
    formats: ["Paperback", "E-Book"],
    availableCopies: 15,
    rentalFee: 140
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    description: "A practical guide to building good habits.",
    category: "Non-Fiction",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 14,
    rentalFee: 180
  },
  {
    title: "Rich Dad Poor Dad",
    author: "Robert Kiyosaki",
    description: "A book about financial education and money management.",
    category: "Non-Fiction",
    formats: ["Paperback", "E-Book"],
    availableCopies: 11,
    rentalFee: 150
  },
  {
    title: "The Power of Habit",
    author: "Charles Duhigg",
    description: "Explores the science behind habits and behavior.",
    category: "Non-Fiction",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 7,
    rentalFee: 160
  },
  {
    title: "Think and Grow Rich",
    author: "Napoleon Hill",
    description: "A classic book about personal achievement and success.",
    category: "Non-Fiction",
    formats: ["Paperback"],
    availableCopies: 8,
    rentalFee: 130
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    description: "Explains how to focus deeply in a distracted world.",
    category: "Non-Fiction",
    formats: ["Hardcover", "E-Book"],
    availableCopies: 10,
    rentalFee: 170
  },
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    description: "A comprehensive textbook covering computer algorithms.",
    category: "Academic",
    formats: ["Hardcover"],
    availableCopies: 6,
    rentalFee: 250
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    description: "A guide to writing readable and maintainable software.",
    category: "Academic",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 9,
    rentalFee: 220
  },
  {
    title: "Computer Networking",
    author: "Andrew S. Tanenbaum",
    description: "A textbook about computer networks and communication.",
    category: "Academic",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 5,
    rentalFee: 230
  },
  {
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    description: "A textbook covering database architecture and SQL.",
    category: "Academic",
    formats: ["Hardcover"],
    availableCopies: 7,
    rentalFee: 240
  },
  {
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    description: "An introduction to important JavaScript language features.",
    category: "Academic",
    formats: ["Paperback", "E-Book"],
    availableCopies: 12,
    rentalFee: 160
  },
  {
    title: "One Piece Volume 1",
    author: "Eiichiro Oda",
    description: "The beginning of Luffy's pirate adventure.",
    category: "Comics",
    formats: ["Paperback"],
    availableCopies: 10,
    rentalFee: 100
  },
  {
    title: "Naruto Volume 1",
    author: "Masashi Kishimoto",
    description: "A young ninja dreams of becoming the strongest leader.",
    category: "Comics",
    formats: ["Paperback"],
    availableCopies: 9,
    rentalFee: 100
  },
  {
    title: "Batman: Year One",
    author: "Frank Miller",
    description: "A graphic novel exploring Batman's early career.",
    category: "Comics",
    formats: ["Hardcover", "Paperback"],
    availableCopies: 6,
    rentalFee: 140
  },
  {
    title: "Spider-Man: Blue",
    author: "Jeph Loeb",
    description: "A superhero graphic novel about Spider-Man and love.",
    category: "Comics",
    formats: ["Paperback"],
    availableCopies: 8,
    rentalFee: 130
  },
  {
    title: "The Complete Calvin and Hobbes",
    author: "Bill Watterson",
    description: "A collection of humorous comic strip adventures.",
    category: "Comics",
    formats: ["Hardcover"],
    availableCopies: 4,
    rentalFee: 200
  }
];

const seedBooks = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingCount = await Book.countDocuments();

    if (existingCount > 0) {
      console.log(
        `Seeding skipped. ${existingCount} books already exist.`
      );
      return;
    }

    await Book.insertMany(books);

    console.log(`${books.length} books inserted successfully!`);

  } catch (error) {
    console.error("Seeding error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedBooks();
