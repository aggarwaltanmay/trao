# Trao - AI Travel Planner

Trao is a multi-user full-stack web application that allows users to generate complete, day-by-day travel itineraries using an AI agent (powered by the Gemini API). Users can specify their destination, budget, duration, and interests, and the AI generates a customized travel plan along with budget estimates and hotel suggestions.

## Features
- **Secure Authentication**: JWT-based login and registration with strict data isolation.
- **AI-Powered Itineraries**: Uses the Gemini API to generate structured JSON data containing a day-by-day plan, hotel suggestions, and budget estimates.
- **Editable Itinerary**: Users can tweak the plan—add/remove activities, update costs, or even **ask the AI to regenerate a specific day** with new instructions (e.g., "Make this day more kid-friendly").
- **Custom Creative Feature**: **Export to PDF** — Users can click the "Export PDF" button on their itinerary view to instantly generate a clean, shareable PDF of their trip plan, perfect for offline access while traveling.
- **Premium UI/UX**: Built with Next.js App Router and Tailwind CSS, featuring rich aesthetics, glassmorphism, gradients, and micro-animations to ensure a delightful user experience.

## Tech Stack
- **Frontend**: Next.js (App Router), Tailwind CSS, Lucide React, Axios, jsPDF + html2canvas (for PDF generation).
- **Backend**: Node.js, Express, Mongoose (MongoDB).
- **AI Integration**: `@google/genai` (Gemini 2.5 Flash model) used for structured JSON generation.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Local instance or MongoDB Atlas URI)
- Gemini API Key

### Local Development

1. **Clone the repository** (if not already done).
2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/ai-travel-planner
   JWT_SECRET=your_jwt_secret_here
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   Start the backend development server:
   ```bash
   npm run dev
   ```

3. **Setup Frontend**:
   ```bash
   cd frontend
   npm install
   ```
   Create a `.env.local` file in the `frontend` directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
   Start the frontend development server:
   ```bash
   npm run dev
   ```

4. **Open Application**: Navigate to `http://localhost:3000` in your browser.

## High-Level Architecture
- **Client (Next.js)**: Handles routing, state management (React Context for Auth), and UI rendering. Communicates with the backend via Axios.
- **Server (Express)**: Exposes RESTful API endpoints. Middleware protects routes by validating JWTs.
- **Database (MongoDB)**: Stores `Users` and their respective `Trips`. Each Trip contains an embedded array of days and activities. Data isolation is enforced at the controller level (`trip.userId === req.user.id`).
- **AI Service**: A dedicated service in the backend constructs prompts based on user input, calls the Gemini API, and enforces a strict `responseSchema` (JSON schema) to guarantee structured outputs that the frontend can reliably parse and render.

## Key Design Decisions & Trade-offs
- **Backend AI Processing vs Frontend Processing**: The Gemini API calls are made from the backend. *Reasoning*: Secure the API key, enforce rate limiting if necessary, and parse/validate the response before storing it in the database.
- **JSON Schema Enforcement**: Rather than relying on standard text parsing, the AI service utilizes Gemini's structured output capabilities. This ensures the frontend doesn't crash from malformed JSON and provides a predictable user experience.
- **Custom Feature Selection (PDF Export)**: While sharing a public link was considered, it conflicts slightly with the "strict data isolation" rule if not implemented carefully with token-based access. PDF Export offers immediate offline utility to the traveler without complicating the authentication model.
- **JWT Auth vs NextAuth**: A custom JWT implementation on the Express backend was chosen to fulfill the requirement of having a distinct backend enforcing authorization. NextAuth is great but usually couples tightly with Next.js serverless functions.

## Known Limitations
- The PDF export uses `html2canvas` which takes a visual snapshot of the DOM. For extremely long itineraries, pagination logic might need refinement.
- Real-time collaborative editing is not supported.


