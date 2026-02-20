# Habit Tracker with Streak System

A lightweight, client-side web application designed to help users cultivate consistency through visual progress tracking and a robust streak validation logic. This project focuses on a "Don't Break the Chain" philosophy, utilizing browser persistence for a seamless user experience.

## 1. Project Overview
The **Habit Tracker with Streak System** is a productivity tool that allows users to define daily goals and monitor their adherence over time. Unlike simple checklists, this application calculates consecutive days of completion (streaks) and provides visual feedback to motivate long-term habit formation. The application is entirely serverless, running directly in the browser.

## 2. Features
* **Dynamic Habit Creation:** Add and name custom habits.
* **Streak Calculation:** Automated logic to track current and longest streaks.
* **Visual Progress Indicators:** Checkboxes for daily completion with real-time UI updates.
* **Data Persistence:** Automatic saving of habits and history using the Web Storage API.
* **Responsive Design:** Fully functional across desktop, tablet, and mobile devices.
* **Reset Analytics:** Ability to clear specific habits or reset the entire dashboard.

## 3. Tech Stack
* **Frontend:** HTML5, CSS3 (Flexbox/Grid)
* **Logic:** JavaScript (ES6+)
* **Storage:** `localStorage` (Client-side persistence)

## 4. Folder Structure
```text
habit-tracker/
├── index.html          # Application structure and UI entry point
├── assets/
│   ├── css/
│   │   └── style.css   # Custom styling and animations
│   └── js/
│       ├── app.js      # Core logic and DOM manipulation
│       └── storage.js  # LocalStorage wrapper functions
└── README.md           # Project documentation