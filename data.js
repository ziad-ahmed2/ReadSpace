
const STORAGE_KEY = "libraryData";

function createInitialData() {
  return {
    books: [
      {
        id: 1,
        title: "The Midnight Library",
        author: "Matt Haig",
        category: "Fiction",
        year: "2020",
        pages: "304",
        cover: "The Midnight Library.jpg",
        description: "Between life and death there is a library.",
        totalCopies: 3,
        active: true
      },
      {
        id: 2,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Self Development",
        year: "2018",
        pages: "320",
        cover: "atomatic habits.jpeg",
        description: "A practical guide to building good habits.",
        totalCopies: 3,
        active: true
      },
      {
        id: 3,
        title: "Sapiens",
        author: "Yuval Noah Harari",
        category: "History",
        year: "2011",
        pages: "443",
        cover: "Sapiens.jpg",
        description: "An account of how humans came to dominate the world.",
        totalCopies: 2,
        active: true
      },
      {
        id: 4,
        title: "Project Hail Mary",
        author: "Andy Weir",
        category: "Science Fiction",
        year: "2021",
        pages: "496",
        cover: "Project Hail Mary.jpg",
        description: "An astronaut wakes up with a desperate mission.",
        totalCopies: 2,
        active: true
      },
      {
        id: 5,
        title: "Educated",
        author: "Tara Westover",
        category: "Biography",
        year: "2018",
        pages: "352",
        cover: "Educated.jpg",
        description: "A memoir about education and resilience.",
        totalCopies: 2,
        active: true
      },
      {
        id: 6,
        title: "The Silent Patient",
        author: "Alex Michaelides",
        category: "Mystery",
        year: "2019",
        pages: "336",
        cover: "The Silent Patient.jpg",
        description: "A psychotherapist investigates a mysterious silence.",
        totalCopies: 2,
        active: true
      },
      {
        id: 7,
        title: "A Brief History of Time",
        author: "Stephen Hawking",
        category: "Science",
        year: "1988",
        pages: "256",
        cover: "A Brief History of Time.jpg",
        description: "An introduction to the universe, space and time.",
        totalCopies: 2,
        active: true
      },
      {
        id: 8,
        title: "Pride and Prejudice",
        author: "Jane Austen",
        category: "Classic",
        year: "1813",
        pages: "432",
        cover: "Pride and Prejudice.jfif",
        description: "A story of Elizabeth Bennet and Mr. Darcy.",
        totalCopies: 2,
        active: true
      }
    ],

    members: [
      {
        id: 1001,
        name: "Ahmed Hassan",
        email: "ahmed@example.com",
        active: true
      },
      {
        id: 1002,
        name: "Sara Mohamed",
        email: "sara@example.com",
        active: true
      }
    ],

    requests: [],
    loans: [],
    notifications: []
  };
}


function getLibraryData() {
    let data = localStorage.getItem(STORAGE_KEY);

    if (!data) {
        data = createInitialData();
        saveLibraryData(data);
    } else {
        data = JSON.parse(data);
    }

    let updated = false;

    data.members.forEach(member => {
        if (!member.role) {
            member.role = "member";
            updated = true;
        }
    });

    const adminExists = data.members.some(
        member => member.email.toLowerCase() === "admin@readspace.com"
    );

    if (!adminExists) {
        data.members.push({
            id: getNextId(data.members),
            name: "ReadSpace Admin",
            email: "admin@readspace.com",
            password: "Admin123",
            active: true,
            role: "admin"
        });

        updated = true;
    }

    if (updated) {
        saveLibraryData(data);
    }

    return data;
}


function saveLibraryData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getNextId(list) {
  if (list.length === 0) return 1;

  return Math.max(...list.map(item => item.id)) + 1;
}
