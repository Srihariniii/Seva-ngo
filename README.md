RIDO – Rural Integrated Development Organisation

A responsive, full-stack website developed for Rural Integrated Development Organisation (RIDO) to showcase its social initiatives, community programmes, events and opportunities for public participation.

**Live Website:**k https://rido-ngo.vercel.app/

---

About the Project

RIDO is a non-profit organisation focused on rural development and community welfare.

This project aims to establish an accessible digital presence for the organisation, allowing visitors to explore its mission, learn about its initiatives, discover volunteering opportunities and submit donation requests.

Features

- Responsive Design: User-friendly interface for desktop and mobile devices.
- Organisation Information: Dedicated pages for the organisation's mission, vision and activities.
- Programmes & Causes: Explore community development initiatives.
- Events: View community events and volunteering activities.
- Volunteer Section: Provides information about participation opportunities.
- Donation Requests: Backend-supported donation request submission with pending status.
- Contact Information: Displays official contact details and location.
- Multilingual Support: English and Tamil interface.
- SEO Integration: Metadata, structured data, sitemap and robots.txt.
- Search Engine Integration: Google Search Console setup and indexing monitoring.

Technology Stack

Layer| Technologies
Frontend| React.js, Vite
Backend| Node.js, Express.js
Database| MongoDB Atlas
Styling| CSS
Deployment| Vercel, Render
SEO| JSON-LD, XML Sitemap, Google Search Console

Architecture

          Visitors
              |
              v
       React.js Frontend
          (Vercel)
              |
          REST APIs
              |
              v
       Express.js Backend
          (Render)
              |
              v
        MongoDB Atlas

Project Structure

Seva-ngo/
│
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   └── src/
│       ├── components/
│       ├── context/
│       └── pages/
│
├── server/
│   ├── middleware/
│   ├── routes/
│   ├── models/
│   └── server.js
│
└── README.md

Local Setup

Prerequisites

- Node.js
- npm
- MongoDB Atlas account or MongoDB instance
- Git

1. Clone the repository

git clone https://github.com/Srihariniii/Seva-ngo.git
cd Seva-ngo

2. Install frontend dependencies

cd client
npm install

3. Install backend dependencies

cd ../server
npm install

4. Configure environment variables

Create the required ".env" files using the environment variable names defined in the project.

Configure your MongoDB connection string, JWT secret, frontend origin and API settings.

Never commit ".env" files, passwords, API keys or database credentials.

5. Run the backend

From the "server" directory:

npm run dev

6. Run the frontend

From the "client" directory:

npm run dev

Open the local development URL shown in your terminal.

Deployment

Component| Platform
Frontend| Vercel
Backend| Render
Database| MongoDB Atlas

SEO & Discoverability

- Configured page titles and meta descriptions.
- Added JSON-LD structured data.
- Created XML sitemap and robots.txt.
- Integrated Google Search Console.
- Homepage successfully indexed by Google.

Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack application development.
- REST API integration.
- Database connectivity and backend debugging.
- Production deployment and environment configuration.
- CORS configuration and troubleshooting.
- SEO implementation and search engine indexing.

Author

Sri Harini T

Computer Science and Engineering

GitHub: "Srihariniii" (https://github.com/Srihariniii)

LinkedIn: "Sri Harini" (https://www.linkedin.com/in/sri-harini-thirumoorthi-204566317/)

---

Developed as a real-world website project for Rural Integrated Development Organisation (RIDO).
