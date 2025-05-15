<<<<<<< HEAD
# CS732 project - Team Ornate Ostriches

Welcome to the CS732 project. We look forward to seeing the amazing things you create this semester! This is your team's repository.

Your team members are:
=======
# CS732 project - Team Ornate Ostriches
![](./Ornate%20Ostriches.webp)

# CarCarGo - Carpooling Platform

CarCarGo is a revolutionary carpooling platform designed to redefine long-distance travel. Unlike traditional ride-hailing services, CarCarGo uniquely connects drivers on their planned intercity journeys and road trips with passengers heading in the same direction. This innovative approach allows drivers to effortlessly earn extra income by simply sharing the ride on trips they are already taking between cities. For passengers, it unlocks access to affordable, convenient, and comfortable travel options for getting from one city to another. By optimizing existing travel plans and maximizing vehicle occupancy, CarCarGo not only offers a smarter way to travel but also contributes significantly to reducing empty vehicles on roads and lowering the carbon footprint,

Key differentiators from traditional ride-hailing services:
- **Pre-planned Journeys**: Perfect for drivers who already have scheduled trips and want to share their ride
- **Additional Income**: Turn your regular commutes into earning opportunities
- **Real-time Matching**: Instant connection between drivers and passengers through our live matching system
- **Cost-effective**: More affordable than traditional ride-hailing services
- **Environmentally Friendly**: Reduce carbon footprint by maximizing vehicle occupancy

Built with a React frontend and Node.js backend, featuring real-time updates using Socket.IO for seamless communication between drivers and passengers.

## Features

- **User Authentication**
  - User registration (both drivers and passengers)
  - Login/Logout functionality
  - Password reset via email

- **Trip Management & Real-time Updates**
  - **Driver Features**
    - Post new trips
    - Accept/reject passenger requests
    - Manage trip status:
      - Cancel trip (before start)
      - Start trip
      - End trip
    - View active trip notifications

  - **Passenger Features**
    - Search and join available trips
      - Select departure and destination cities and departure time
      - Filter trips by time range
      - Sort results by time, location, or available seats
    - Manage trip participation:
      - Cancel join request
      - Leave trip
      - Mark trip as completed
    - View active trip notifications

  - **Real-time Communication**
    - Instant status updates between drivers and passengers
    - Live trip status synchronization
    - Active trip notification cards
    - Real-time passenger request management

- **Map Integration**
  - Google Maps integration for trip routes
  - Location-based trip search
  - Interactive map interface

- **User Profiles**
  - View and edit user information
    - Basic profile information
    - Profile picture upload and management
  - Driver-specific features
    - Vehicle information management
    - Driver license details
  - Trip history
    - View past and upcoming trips
    - Quick navigation to trip details

- **Additional Pages**
  - Home page with featured trips and quick access
  - Contact Us page for user support
  - Terms and Conditions
  - Social Media integration
  - About Us page
  
## Tech Stack

### Frontend
- **Core**
  - React 18
  - Vite (Build Tool)
  - React Router DOM (Routing)
  - React Hook Form (Form Management)

- **UI/UX**
  - React Bootstrap
  - Font Awesome
  - React Icons

- **Maps & Location**
  - Google Maps API
  - React Leaflet

- **Real-time Communication**
  - Socket.IO Client

### Backend
- **Core**
  - Node.js
  - Express.js
  - MongoDB with Mongoose

- **Authentication & Security**
  - JWT Authentication
  - bcryptjs

- **Real-time Features**
  - Socket.IO

- **Utilities**
  - Multer (File Uploads)
  - Nodemailer (Email Service)
  - Luxon (Date/Time Handling)

## Installation

1. Clone the repository:
```bash
git clone [https://github.com/UOA-CS732-S1-2025/group-project-ornate-ostriches.git]
cd group-project-ornate-ostriches
```

2. Install server dependencies:
```bash
cd server
npm install
```

3. Install client dependencies:
```bash
cd client
npm install
```

4. Database Initialization:
   - In the server's `app.js` file, around line 168, there is a line `await defineModel()`
   - This line initializes the database on first startup
   - After the first successful startup, you should comment out this line to prevent re-initialization on subsequent starts

## Running the Application

1. Start the server:
```bash
cd server
npm run dev
```

2. Start the client:
```bash
cd client
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## Troubleshooting

Common issues and solutions:
- If the server fails to start, check if MongoDB is running
- If the client can't connect to the server, verify the port numbers
- If real-time features aren't working, ensure Socket.IO is properly configured

## Contact

For any questions or concerns, please visit the Contact Us page in the application or open an issue in the repository.

Our team members are:
>>>>>>> heads/Head
- Minyi Xiao _(mxia216@aucklanduni.ac.nz)_
- Haiyi Zhou _(hzho076@aucklanduni.ac.nz)_
- Yu Li _(yil466@aucklanduni.ac.nz)_
- Yiqing He _(yhe387@aucklanduni.ac.nz)_
- Qi Liu _(qliu168@aucklanduni.ac.nz)_
<<<<<<< HEAD
- Wenlin Xu _(wxu654@aucklanduni.ac.nz)_

You have complete control over how you run this repo. All your members will have admin access. The only thing setup by default is branch protections on `main`, requiring a PR with at least one code reviewer to modify `main` rather than direct pushes.

Please use good version control practices, such as feature branching, both to make it easier for markers to see your group's history and to lower the chances of you tripping over each other during development

![](./Ornate%20Ostriches.webp)
=======
- Wenlin Xu _(wxu654@aucklanduni.ac.nz)_
>>>>>>> heads/Head
