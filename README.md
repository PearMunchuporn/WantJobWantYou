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

- auth_db (Authentication) 6 Databases
- job_db 6 Databases
- application_db 2 Databases
- profile_db 9 Databases

<hr>

### 🛢️ auth_db (Auth service, MySQL)

#### <ins>email_otps</ins>

Stores logs of sending OTP

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `id` | INT | PK | Row id |
| `user_id` | INT | FK ➡️ `users.id` | User identification |
| `purpose` | VARCHAR(20) | - |   Purpose for sending OTP `register` , `reset_password`, `change_email` |
| `code_hash` | VARCHAR(64) | - | The 6-digit code, saved as a hash |
| `expires_at` | DATETIME | - | When the OTP expire |
| `attempts` | INT | - | Number of tries |
| `used_at` | DATETIME | - | When the code was used that can be empty |
| `created_at` | DATETIME | - | When the code was made |

#### <ins>users</ins>

Stores user information of authentication

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `id` | INT | PK | User id |
| `email` | VARCHAR(255) | Unique | Login email |
| `password_hash` | VARCHAR(255) | | Password in encrypt format that can be empty if the account was made with Google |
| `role` | VARCHAR(20) | | `candidate` |
| `email_verified` | BOOLEAN | - | Is the email confirmed by OTP |
| `created_at` | DATETIME | - | When the account was created |

#### <ins>refresh_tokens</ins>

Each login creates one row in `refresh_tokens`. Only the token's hash is stored, and logout revokes it.


| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `id` | INT | PK | Row id |
| `user_id` | INT | FK ➡️ `users.id` | The user who logged in |
| `token_hash` | VARCHAR(64) | Unique | Hash of the token, the token itself is never saved |
| `expires_at` | DATETIME | - | When the login expire **(30 Days if ✓ Remember Me) and 24 Hours If unchecked**  |
| `revoked_at` | DATETIME | -| When the login was cancelled or logout, can be empty |
| `user_agent` | VARCHAR(255) | -| Browser and device |
| `created_at` | DATETIME |- | When the user logged in |


#### <ins>sso_accounts</ins>

Stores user who log in with Google Email

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `id` | INT | PK | Row id |
| `user_id` | INT | FK ➡️ `users.id` | User Identification |
| `provider` | VARCHAR(20) | - | `google` |
| `provider_id` | VARCHAR(255) |- | Google's id for the user, unique together with `provider` |
| `email` | VARCHAR(255) | -| Google email |
| `created_at` | DATETIME | -| When the account was linked |

#### <ins>terms_agreements</ins>

Stores version of terms and agreements and logs accepted by users

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `id` | INT | PK | Row id |
| `user_id` | INT | FK ➡️ `users.id` | The user who accepted terms |
| `version` | VARCHAR(20) | - | Terms version |
| `agreed_at` | DATETIME |-  | When the user agreed |

#### <ins>pending_emails</ins>

Stores a new email temporarily while wating verification. If a new email successfully verified, The row will be deleted.

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `user_id` | INT | PK, FK ➡️ `users.id` | The user who is changing their email |
| `email` | VARCHAR(255) | - | New email waiting for a code |


#### <ins>pending_work_emails</ins>

Stores a working email temporarily while wating verification. If  a working email successfully verified, The row will be deleted.

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| `user_id` | INT | PK, FK ➡️ `users.id` | Who is verifying a work email |
| `email` | VARCHAR(255) | - | Work email waiting for a code |

<hr>

### 🛢️ job_db (Job service, MySQL)

#### <ins>companies</ins>

Table of company

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Company id |
| name | VARCHAR(150) | Unique | Company name |
| location | VARCHAR(100) | - | Location of company |
| about | TEXT | - | About the company |
| logo_url | VARCHAR(255) | - | Link to the logo that can be empty |

#### <ins>jobs</ins>

Job annoucement table

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Job id |
| company_id | INT | FK ➡️ companies.id | Which company posted the job |
| title | VARCHAR(150) | - | Job title (e.g. Full Stack Developer)|
| position | VARCHAR(50) | - | Position group for the filter, such as Backend |
| level | VARCHAR(20) | - | Level of position (e.g. Junior, Senior, Lead, ..., ) |
| work_type | VARCHAR(20) | - | Work type (Onsite, Hybrid or Remote) |
| job_type | VARCHAR(20) | - | Job type (Full-time, Part-time, Contract or Internship) |
| location | VARCHAR(150) | - | Location as text (e.g. MRT Silom Bangkok, Amata City Chonburi, ..., ) |
| province | VARCHAR(50) | - | Province for the filter that can be empty |
| train_station | VARCHAR(80) | - | Nearest BTS, MRT or SRT station that can be empty |
| salary_min | INT | - | Lowest salary, empty = not disclosed |
| salary_max | INT | - | Highest salary, empty = not disclosed |
| description | TEXT | - | Job Description |
| responsibilities | TEXT | - | What the person will do for company |
| requirements | TEXT | - | What the person must have, used by ATS |
| nice_to_have | TEXT | - | What is good to have (skills is benefits for consideration by the company), used by ATS |
| benefits | TEXT | - | Benefits of company that can be empty |
| status | VARCHAR(20) | - | open = shown in the job list |
| ats_threshold | INT | - | Not implemented now |
| auto_reject | BOOLEAN | - | Not implemented now |
| response_deadline_days | INT | - | Not implemented now |
| clear_out_date | DATE | - | Not implemented now |
| created_at | DATETIME | - | When the job was posted |

#### <ins>job_questions</ins>

Pre-screen questions by company 

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Question id |
| job_id | INT | FK ➡️ jobs.id | Which job the question belongs to |
| text | VARCHAR(300) | - | The question |
| type | VARCHAR(20) | - | type of answer (single choice, multiple answers or yes/no) |
| options | JSON | - | List of choices |
| sort_order | INT | - | Order of the question |
| required_answer | JSON | - | Not used by the code yet |

#### <ins>saved_jobs</ins>

Saved job by the user

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| user_id | INT | PK | Who saved the job, id from auth_db |
| job_id | INT | PK, FK ➡️ jobs.id | Which job was saved |
| saved_at | DATETIME | - | When the job was saved |

#### <ins>viewed_jobs</ins>

Logs of viewing job by the user

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| user_id | INT | PK | Who opened the job, id from auth_db |
| job_id | INT | PK, FK ➡️ jobs.id | Which job was opened |
| viewed_at | DATETIME | - | When the job was last opened |

#### <ins>job_preferences</ins>

Job filter by the user (refresh page will not be disappeared), User can see filtered jobs until their change

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| user_id | INT | PK | The user who action to filter their prefer jobs |
| filters | JSON | - | Last used filters, such as province and job type |
| updated_at | DATETIME | - | When the filters were last changed |

<hr>


### 🛢️ application_db (Application service, MySQL)

#### <ins>applications</ins>

Logs applicant who applied for jobs

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Application id |
| user_id | INT | - | Who applied, id from auth_db. Unique together with job_id |
| job_id | INT | - | Which job, id from job_db |
| resume_id | INT | - | Which resume, id from profile_db |
| resume_name | VARCHAR(255) | - | Resume file name |
| job_title | VARCHAR(150) | - | Job title |
| company_name | VARCHAR(150) | - | Company name, copied when applying |
| status | VARCHAR(20) | - | Such as submitted, viewed or withdrawn|
| applied_at | DATETIME | - | When the applicant applied |
| viewed_at | DATETIME | - | When the company viewed it that can be empty |
| reject_reasons | JSON | - | Not implemented yet |

#### <ins>application_answers</ins>

Logs of applicant answered company's questions

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Answer id |
| application_id | INT | FK ➡️ applications.id | Which application. Unique together with question_id |
| question_id | INT | - | Which question, id from job_db |
| question_text | VARCHAR(300) | - | The question, copied when applying |
| answer | JSON | - | List of the chosen answers |

<hr>


### 🛢️ profile_db (Profile service, MySQL)

Every `user_id` here is an id from auth_db, not a foreign key.

#### <ins>profiles</ins>

Stores user's data

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| user_id | INT | PK | Whose profile |
| full_name | VARCHAR(302) | - | First, middle and last name together |
| phone | VARCHAR(30) | - | Phone number |
| first_name | VARCHAR(100) | - | First name |
| middle_name | VARCHAR(100) | - | Middle name that can be empty |
| last_name | VARCHAR(100) | - | Last name |
| country | VARCHAR(2) | - | 2-letter country code |
| phone_country | VARCHAR(2) | - | Country of the phone code |

#### <ins>resumes</ins>

Store logs of resume 

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Resume id |
| user_id | INT | - | Whose resume |
| filename | VARCHAR(255) | - | Name of the uploaded file |
| object_key | VARCHAR(255) | - | Where the PDF is in MinIO |
| uploaded_at | DATETIME | - | When it was uploaded |
| hidden | BOOLEAN | - | Deleted by the user, but kept because an application uses it |

#### <ins>addresses </ins>

Stores address data

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| user_id | INT | PK | User Identification |
| country | VARCHAR(2) | - | 2-letter country code |
| line | VARCHAR(200) | - | House number, street and other details |
| province | VARCHAR(100) | - | Thai province |
| district | VARCHAR(100) | - | Thai district |
| subdistrict | VARCHAR(100) | - | Thai subdistrict |
| city | VARCHAR(100) | - | City, for an address abroad |
| state | VARCHAR(100) | - | State, for an address abroad |
| postcode | VARCHAR(12) | - | Postcode |

#### <ins>work_experiences</ins>

Stores user's work experience

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Row id |
| user_id | INT | - | Whose work experience |
| company | VARCHAR(100) | - | Company name |
| title | VARCHAR(100) | - | Job title |
| work_email | VARCHAR(254) | - | Work email that can be empty |
| work_email_verified | BOOLEAN | - | Was the work email verified with OTP code? |
| responsibilities | VARCHAR(1000) | - | What the user did |
| start_date | DATE | - | Start date for each company|
| end_date | DATE | - | End date, empty = still works there |
| file_name | VARCHAR(255) | - | Attached file name that can be empty |
| file_key | VARCHAR(255) | - | Where the file is in MinIO that can be empty |

#### <ins>educations</ins>

Stores education data

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Row id |
| user_id | INT | - | Whose education |
| school | VARCHAR(150) | - | School or university |
| degree | VARCHAR(40) | - | Degree level (e.g. Bachelor, Master) |
| field | VARCHAR(100) | - | Field of study (e.g. Computer Engineering, Computer Science, ..., ) |
| graduation_year | INT | - | Year of graduation |
| activities | VARCHAR(500) | - | Activities during study |
| file_name | VARCHAR(255) | - | Attached file name that can be empty |
| file_key | VARCHAR(255) | - | Where the file is in MinIO that can be empty |

#### <ins>certificates</ins>

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Row id |
| user_id | INT | - | Whose certificate |
| topic | VARCHAR(20) | - | professional, training or skill |
| name | VARCHAR(150) | - | Certificate name |
| organization | VARCHAR(150) | - | The organization who gave certificate  |
| file_name | VARCHAR(255) | - | Attached file name, can be empty |
| file_key | VARCHAR(255) | - | Where the file is in MinIO, can be empty |
| issue_date | DATE | - | Month and year of issue that can be empty|

#### <ins>languages</ins>

Stores languages proficiency level data

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Row id |
| user_id | INT | - | User identification |
| language | VARCHAR(3) | - | Short language code (e.g. EN, JP) |
| level | VARCHAR(20) | - | Lvel of proficiency (Basic, Conversational, Fluent or Native) |

#### <ins>english_tests</ins>

Stores language examination data

| Column | Type | Key | Description |
| --- | --- | --- | --- |
| id | INT | PK | Row id |
| user_id | INT | - | User identification |
| test | VARCHAR(10) | - | Type of examinations (IELTS, TOEIC or TOEFL) |
| score | DECIMAL(4,1) | - | Test score |
| test_date | DATE | - | When the test was taken |
| file_name | VARCHAR(255) | - | Attached file name that can be empty |
| file_key | VARCHAR(255) | - | Where the file is in MinIO that can be empty |

<hr>


### 🍃 ats (ATS service, MongoDB)

#### <ins> ats_results </ins>

One document per user for each job. A new check replaces the old one.

| Field | Type | Key | Description |
| --- | --- | --- | --- |
| _id | ObjectId | PK | Made by MongoDB |
| user_id | String | - | Who checked, id from auth_db |
| job_id | String | - | Which job, id from job_db |
| resume_id | Int | - | Which resume, id from profile_db |
| score | Int | - | Total score, 0 to 100 |
| skill_score | Int | - | Skills score, 70% of the total  (match by kwyword on resume)|
| semantic_score | Int | - | Meaning score, 30% of the total (finds meaning of content on resume by model) |
| required | Object | - | Required skills: matched and missing |
| nice_to_have | Object | - | Nice to have skills: matched and missing |
| maybe | Array | - | Missing skills the resume may mention in other words |
| checked_at | Date | - | When the score was made |

<hr>

### 🦩 MinIO (Profile service, files)

MinIO stores the real files. MySQL only stores where each file is.
Stores file as bucket resumes and documents with `user_id` inside

| Bucket | File | Name in the bucket | Where the name is saved |
| --- | --- | --- | --- |
| resumes | Resume PDF | `<user_id>/<random id>.pdf` | resumes.object_key |
| documents | Attached PDF, JPG or PNG | `<user_id>/<random id>.<type>`  `<user_id>/profile-picture` | file_key in work_experiences, educations, certificates,  english_tests, and profile_picture |


