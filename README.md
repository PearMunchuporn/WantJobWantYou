# Want Job Want You

This project is job portal and can check ATS score for applicant's resume before applying a job

## Tech Stack


| Part | Technology | Used for |
| --- | --- | --- |
| Website | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Frontend side and send API to backend side |
| Backend | Python, FastAPI, Uvicorn | 6 microservices: Auth, Profile, Job, Application, ATS, Notification **(receive API from frontend)** |
| Main database | MySQL with SQLAlchemy | Users, profiles, jobs, applications (each service has its own database) |
| ATS database | MongoDB with PyMongo | ATS results |
| File storage | MinIO | Resume PDFs and other uploads **(e.g. degree certificate, englist test score, employment certificate of user)** |
| Events | Redis | Tells Notification to send an email |
| Login | JWT, bcrypt, Google login | Access and refresh tokens, password hashing |
| ATS: read PDF | pdfplumber | Gets the text from the resume |
| ATS: skills (70%) | spaCy | Finds skills by finding the words (skills) and compares them with the job |
| ATS: meaning (30%) | MiniLM on ONNX Runtime | Trained Model can compares the meaning of the resume and the job |
| Email testing | Mailpit | Test email by localhost:8025 **(e.g. send OTP, job applied confirmation)**|


## Architecture

This project is developed by Microservices Architecture with 6 services

- Auth (Authentication)
- Job (Job Annoucement)
- Profile (User's Profile)
- ATS (Check ATS Score)
- Notification (Sending Email)
- Application (Jop Application)

**If ATS not worked, User or Candidate still can apply jobs.**

## Database

- Auth (Authentication)

