# Create README documentation content in Markdown format
readme_content = """
# Habit Tracker with Streak System

## 1. Project Overview

The Habit Tracker with Streak System is a web-based application developed using HTML, CSS, and Vanilla JavaScript. 
The application enables users to create daily habits, mark them as completed, and monitor consistency through a 
dynamic streak tracking mechanism. The primary objective of this project is to demonstrate structured frontend 
development practices, modular JavaScript logic, and client-side data persistence using localStorage.

This application emphasizes usability, maintainability, and real-time state management while ensuring a responsive 
user interface across different devices.

---

## 2. Features

- Add new habits
- Delete habits
- Mark habits as completed
- Daily streak calculation
- Streak increases only once per day
- Streak resets if a day is missed
- Prevent empty habit input
- Persistent data storage using localStorage
- Responsive design (mobile and desktop)

---

## 3. Tech Stack

- HTML5 – Application structure and semantic layout
- CSS3 – Styling and responsive UI design
- JavaScript (ES6+) – Core logic, state management, and streak system
- localStorage API – Client-side data persistence

---

## 4. Folder Structure

habit-tracker/
│
├── index.html        # Main application file
├── style.css         # Styling and responsive layout
├── script.js         # Application logic and streak system
└── README.txt        # Project documentation

---

## 5. How to Run Locally

Step 1: Download or clone the project folder.
Step 2: Open the project directory.
Step 3: Double-click on index.html OR open it using a browser.
Step 4: (Optional) Use VS Code with Live Server extension for development.

No additional dependencies or installations are required.

---

## 6. How the Streak System Works

Rules:

1. A streak increases only once per calendar day when the habit is marked as completed.
2. If a habit is completed again on the same day, the streak does not increase.
3. If a user skips a day, the streak resets to 0.
4. The system checks the last completion date and compares it with the current date.

Example:

- Day 1: Habit completed → Streak = 1
- Day 2: Habit completed → Streak = 2
- Day 3: Habit NOT completed → Streak resets to 0
- Day 4: Habit completed → Streak = 1

---

## 7. localStorage Usage

The following data is stored in localStorage:

- Habit ID
- Habit name
- Current streak count
- Last completed date
- Completion status (true/false)

Data is stored in JSON format and updated after every state change to ensure persistence.

---

## 8. Testing Checklist

1. Add a new habit with valid input.
2. Attempt to add an empty habit (should show validation error).
3. Mark a habit as completed and verify streak increases.
4. Mark the same habit again on the same day (streak should not increase).
5. Refresh the page and verify data persistence.
6. Skip a day and confirm streak resets correctly.
7. Delete a habit and verify removal from UI and localStorage.
8. Test responsive layout on mobile screen size.

---

## 9. Known Limitations

- Data is stored only in the browser (no cloud sync).
- No user authentication or multi-device support.
- Streak calculation depends on system date accuracy.
- No reminder or notification system.
- Limited scalability for very large habit lists.

---

## 10. Future Improvements

- Backend integration for cloud synchronization.
- User authentication system.
- Push notifications and reminders.
- Habit categories and priority levels.
- Graph-based streak visualization and analytics dashboard.
- Progressive Web App (PWA) support.

---

End of Documentation
"""

import pypandoc

output_file = "/mnt/data/README.txt"
pypandoc.convert_text(readme_content, 'plain', format='md', outputfile=output_file, extra_args=['--standalone'])

output_file
