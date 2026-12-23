import random
from datetime import datetime, timedelta, timezone
from app.db import SessionLocal
from app.models import Company, Job, JobQuestion

COMPANIES = [
    ("AAA", "Bangkok", "We build websites and web apps for retail brands in Thailand."),
    ("BBB", "Chiang Mai", "We provide cloud hosting and support for small businesses."),
    ("CCC", "Bangkok", "We make payment and digital wallet products."),
    ("DDD", "Bangkok", "We run an online marketplace for local sellers."),
    ("EEE", "Phuket", "We create booking systems for hotels and tours."),
    ("FFF", "Khon Kaen", "We help businesses plan with data and AI tools."),
    ("GGG", "Nonthaburi", "We develop appointment and record systems for clinics."),
    ("HHH", "Samut Prakan", "We track deliveries and manage driver routes."),
    ("III", "Bangkok", "We build and support software for banks and insurance companies."),
    ("JJJ", "Chonburi", "We build internal systems for factories."),
]

BENEFITS = [
    "Group health insurance",
    "Provident fund",
    "Bonus",
    "Free snacks",
    "Outing",
    "Birthday leave",
    "Birthday gift",
    "Uniform",
    "Health check",
]

def random_benefits() -> dict[str, list[str]]:
    names = [company[0] for company in COMPANIES]
    no_benefits, macbook = random.sample(names, 2)
    result = {}
    for name in names:
        if name == no_benefits:
            result[name] = []
            continue
        chosen = random.sample(BENEFITS, random.randint(2, 7))
        result[name] = [benefit for benefit in BENEFITS if benefit in chosen]
    result[macbook].append("MacBook")
    return result

ONSITE = ("Can you work onsite at this location?", "yes_no", ["Yes", "No"], ["Yes"])
START = ("When can you start?", "single", ["Immediately", "1 Week", "2 Weeks", "Within 30 days", "Within 60 days", "More than 60 days"], None)
ENGLISH = ("How well do you communicate in English?", "single", ["Basic", "Conversational", "Professional", "Fluent"], ["Professional", "Fluent"])

JOBS = [
    {
        "company": "FFF",
        "title": "Python Developer",
        "position": "Backend",
        "level": "Mid",
        "work_type": "Hybrid",
        "location": "Khon Kaen Innovation Centre, Khon Kaen",
        "salary": (45000, 70000),
        "summary": "You will build and improve the Python applications behind our products, working with teams from across the company.",
        "responsibilities": [
            "Work with other teams to understand business needs and turn them into technical solutions",
            "Design, develop and maintain Python applications, modules and features",
            "Improve existing Python applications by fixing slow parts and preparing them to scale",
            "Manage databases, including schema design, query optimization and data migration",
            "Connect external APIs and third-party services to our systems",
        ],
        "requirements": [
            "At least 3 years of experience as a Python developer, with efficient coding practices",
            "Solid computer science fundamentals: data structures, algorithms, computer networks and operating systems",
            "Experience with frameworks such as Odoo or Django",
            "Proficient in relational databases, including PostgreSQL",
            "Familiar with front-end technologies: HTML5, CSS and JavaScript",
            "Able to integrate APIs and build RESTful services",
            "Experience working with cloud platforms, such as Huawei Cloud",
            "Familiar with Linux systems and proficient in using Linux tools",
            "Excellent communication and collaboration skills",
        ],
        "nice": [],
        "questions": [
            ("How many years have you worked with Python?", "single", ["Less than 1", "1-2", "3-5", "More than 5"], ["3-5", "More than 5"]),
            START,
        ],
    },
    {
        "company": "FFF",
        "title": "AI Engineer",
        "position": "AI/Data",
        "level": "Mid",
        "work_type": "Hybrid",
        "location": "MRT Phra Ram 9, Bangkok",
        "salary": (60000, 95000),
        "summary": "You will design AI features for real business problems and take them from a first idea to production.",
        "responsibilities": [
            "Build and improve AI features used by our customers",
            "Prepare data, choose suitable models and measure how well they work",
            "Deploy AI services and monitor their quality in production",
            "Explain results and trade-offs to technical and business teams",
        ],
        "requirements": [
            "Bachelor's degree or higher in Computer Science, Artificial Intelligence, Data Science or a related field, or equivalent practical experience",
            "Hands-on experience developing AI-powered solutions as an AI or software engineer",
            "Strong programming skills in Python",
            "Solid understanding of API development, system integration and version control",
            "Hands-on experience in one or more AI domains: generative AI, agentic AI, machine learning, natural language processing, computer vision or intelligent document processing",
            "Experience with one or more AI frameworks or model services, such as PyTorch, TensorFlow, Hugging Face, scikit-learn, LangChain, LangGraph or LlamaIndex",
            "Understanding of AI evaluation, model performance metrics and ways to make AI more reliable",
            "Familiar with cloud platforms, containerisation and CI/CD",
            "Familiar with MLOps or LLMOps and production deployment",
            "Strong analytical and problem-solving skills, balancing quality, business needs and delivery time",
            "Strong ownership and communication skills in a fast-paced environment",
        ],
        "nice": [],
        "questions": [
            ("Which AI areas have you worked in?", "multiple", ["Generative AI", "Machine learning", "NLP", "Computer vision", "None of these"], None),
            START,
        ],
    },
    {
        "company": "AAA",
        "title": "Full Stack Developer",
        "position": "Full Stack",
        "level": "Senior",
        "work_type": "Hybrid",
        "location": "BTS Asok, Bangkok",
        "salary": (80000, 120000),
        "summary": "You will lead features from the database to the user interface and help junior developers grow.",
        "responsibilities": [
            "Design and build complete features for our web products",
            "Take ownership of projects from planning to release",
            "Review code and mentor junior developers",
            "Keep our applications fast, secure and easy to maintain",
        ],
        "requirements": [
            "Bachelor's degree in Computer Engineering, Computer Science, IT or a related field",
            "At least 4 years of hands-on experience in full stack development",
            "Proficient in one or more frameworks in our stack, such as NestJS or Vue.js",
            "Able to mentor juniors and take ownership of projects",
        ],
        "nice": [
            "Familiar with infrastructure and DevOps tools, such as Docker, Kubernetes, CI/CD or Terraform",
        ],
        "questions": [
            ("Have you mentored junior developers before?", "yes_no", ["Yes", "No"], None),
            START,
        ],
    },
    {
        "company": "DDD",
        "title": "Data Engineer",
        "position": "AI/Data",
        "level": "Senior",
        "work_type": "Remote",
        "location": "Remote in Thailand",
        "salary": (90000, 140000),
        "summary": "You will own the data platform that our analysts and product teams depend on every day.",
        "responsibilities": [
            "Design and maintain pipelines that collect and transform large amounts of data",
            "Model data so that analysts can use it easily",
            "Improve the speed, cost and reliability of our data platform",
            "Monitor data quality and fix problems at the source",
        ],
        "requirements": [
            "5 years of experience in data engineering",
            "Strong hands-on coding with Scala and Python (PySpark)",
            "Strong expertise in Google Cloud Platform (GCP) and proficiency in AWS",
            "Experience with data lakes on AWS S3 and knowledge of BigQuery",
            "Proficient in ETL/ELT design and data modeling",
            "Experience with distributed processing, such as Spark, Pandas or Beam",
            "Experience with CI/CD and a Git-based workflow",
            "Strong ownership mindset",
        ],
        "nice": [],
        "questions": [
            ("Which cloud platforms have you used at work?", "multiple", ["AWS", "Google Cloud", "Azure", "None of these"], None),
            START,
        ],
    },
    {
        "company": "CCC",
        "title": "Senior Backend Developer",
        "position": "Backend",
        "level": "Senior",
        "work_type": "Hybrid",
        "location": "MRT Silom, Bangkok",
        "salary": (90000, 130000),
        "summary": "You will build the backend of our payment products together with an international team.",
        "responsibilities": [
            "Design and develop backend services for payment products",
            "Keep transactions correct, secure and fast",
            "Investigate production issues and prevent them from happening again",
            "Work with teammates in other countries on technical design",
        ],
        "requirements": [
            "Bachelor's degree in Computer Science, Computer Engineering, IT, Software Engineering or a related field",
            "5+ years of experience in C# and .NET Core development, in FinTech, payment systems or similar",
            "Strong knowledge of ASP.NET Core and backend development",
            "Experience with SQL and REST API development",
            "Experience with Docker and familiarity with Kubernetes",
            "Good English communication skills, both written and spoken",
            "Comfortable working with international teams",
        ],
        "nice": [
            "Understanding of microservices or distributed systems",
            "Experience with Kafka or event-driven architecture",
            "Familiar with AWS or Azure",
        ],
        "questions": [
            ENGLISH,
            ("Have you worked on payment or financial systems?", "yes_no", ["Yes", "No"], None),
            START,
        ],
    },
    {
        "company": "III",
        "title": "Quality Assurance Engineer",
        "position": "QA",
        "level": "Senior",
        "work_type": "Onsite",
        "location": "BTS Sala Daeng, Bangkok",
        "salary": (65000, 95000),
        "summary": "You will plan and automate testing for the financial systems our customers rely on.",
        "responsibilities": [
            "Create test cases, test data and test reports",
            "Write and maintain automated tests for web applications and APIs",
            "Report bugs clearly and check them again after they are fixed",
            "Work with developers to find problems before each release",
        ],
        "requirements": [
            "Bachelor's degree in Computer Science, Computer Engineering, IT or a related field",
            "At least 5 years of experience in quality assurance",
            "2-3 years of experience with one or more automated testing tools, such as Playwright, Selenium, SoapUI, ReadyAPI, Postman or REST Assured",
            "Good knowledge of testing methodologies, able to create test cases, test data and test reports",
            "Experience in both backend and frontend testing",
            "Good command of English, both written and spoken",
        ],
        "nice": [
            "Experience testing financial or banking systems, such as digital banking, payment gateways or brokerage systems",
            "Experience working in an Agile team",
            "Experience using Jira, Confluence or SharePoint",
            "Coding or scripting in Java",
        ],
        "questions": [ONSITE, ENGLISH],
    },
    {
        "company": "BBB",
        "title": "DevOps Engineer",
        "position": "DevOps",
        "level": "Junior",
        "work_type": "Onsite",
        "location": "Nimman Road, Chiang Mai",
        "salary": (28000, 42000),
        "summary": "You will help run our servers and make software releases faster and safer.",
        "responsibilities": [
            "Set up and maintain Linux and Windows servers",
            "Help developers build, test and release their applications",
            "Monitor systems and respond to problems",
            "Write clear documentation for common tasks",
        ],
        "requirements": [
            "Bachelor's degree in Computer Science, IT, Engineering or a related field",
            "1-2 years of experience in system engineering or IT infrastructure",
            "Proficient in managing Linux systems, with some experience in Windows environments",
            "Hands-on experience with virtualization technologies such as VMware, Docker or Kubernetes",
            "Experience with CI/CD tools such as Jenkins or GitLab CI/CD",
            "Strong understanding of networking, including TCP/IP, DNS and firewalls",
            "Excellent problem-solving and organizational skills",
            "Strong communication skills and able to work well in a team",
        ],
        "nice": [
            "Familiar with a cloud platform such as AWS, Azure or Google Cloud",
        ],
        "questions": [
            ONSITE,
            ("Can you be on call some weekends?", "yes_no", ["Yes", "No"], None),
        ],
    },
    {
        "company": "DDD",
        "title": "Frontend Developer",
        "position": "Frontend",
        "level": "Mid",
        "work_type": "Remote",
        "location": "Remote in Thailand",
        "salary": (55000, 85000),
        "summary": "You will build the pages our buyers and sellers use every day, and care about every detail of how they feel to use.",
        "responsibilities": [
            "Build fast and responsive pages for buyers and sellers",
            "Turn designs into reusable components",
            "Work with designers to make complex steps feel simple",
            "Write tests, fix bugs and improve page speed",
        ],
        "requirements": [
            "3+ years of professional frontend development, with a strong portfolio of complex web applications",
            "Expert-level proficiency in React, Next.js and TypeScript",
            "Strong understanding of modern CSS frameworks such as Tailwind CSS, and component-driven design",
            "Self-starter who works well independently, is open to feedback and pays attention to detail",
            "Cares about the user experience and can bridge the gap between design and development",
            "Comfortable using AI coding assistants such as Claude, ChatGPT or Cursor while maintaining code quality",
        ],
        "nice": [
            "Experience building interfaces for marketplaces, e-commerce platforms, booking engines or financial workflows",
            "Familiar with backend tools such as Node.js, Fastify or Express",
            "Experience with Figma and turning design tokens into code",
            "Experience with CI/CD pipelines and hosting tools, such as GitHub Actions, Vercel or Firebase Hosting",
            "Startup experience and comfortable with quick changes",
        ],
        "questions": [
            ("Do you have a portfolio you can share with us?", "yes_no", ["Yes", "No"], ["Yes"]),
            START,
        ],
    },
        {
        "company": "GGG",
        "title": "Junior Software Developer",
        "position": "Full Stack",
        "level": "Junior",
        "work_type": "Onsite",
        "location": "MRT Nonthaburi Civic Center, Nonthaburi",
        "salary": (25000, 38000),
        "summary": "You will build new features for our clinic systems with support from senior developers.",
        "responsibilities": [
            "Develop front-end and back-end features for our clinic systems",
            "Fix bugs and improve existing screens",
            "Test your work before it is released",
            "Learn from code reviews with senior developers",
        ],
        "requirements": [
            "Bachelor's degree in Computer Science, Computer Engineering or a related field",
            "1-2 years of software development experience",
            "Hands-on experience with Angular, Laravel and PostgreSQL",
            "Practical understanding of full stack development, both front-end and back-end",
            "Strong programming fundamentals, logical thinking and problem-solving skills",
            "Able to use AI assistants responsibly and check AI-generated code before using it",
            "Good command of English",
        ],
        "nice": [],
        "questions": [ONSITE, START],
    },
    {
        "company": "III",
        "title": "Java Spring Boot Developer",
        "position": "Backend",
        "level": "Senior",
        "work_type": "Onsite",
        "location": "MRT Sukhumvit, Bangkok",
        "salary": None,
        "summary": "You will develop and improve the core Java systems used by our insurance customers.",
        "responsibilities": [
            "Develop and maintain web applications with Java and Spring Boot",
            "Write and improve stored procedures and complex SQL",
            "Find the cause of production problems and fix them",
            "Discuss requirements with customers and business analysts",
        ],
        "requirements": [
            "Bachelor's degree or higher in Computer Science, Computer Engineering or a related field",
            "At least 5 years of experience in Java",
            "Able to build web applications with Spring Boot, both frontend and backend",
            "Proven experience in developing and maintaining Oracle stored procedures",
            "Strong skills in complex SQL and database performance tuning",
            "Familiar with Agile or Waterfall development",
            "Good troubleshooting skills",
        ],
        "nice": [],
        "questions": [
            ONSITE,
            ("What is your expected salary per month (THB)?", "single", ["Below 80,000", "80,000-100,000", "100,001-120,000", "Above 120,000"], None),
        ],
    },
    {
        "company": "HHH",
        "title": "Java Developer",
        "position": "Backend",
        "level": "Junior",
        "work_type": "Hybrid",
        "location": "BTS Samrong, Samut Prakan",
        "salary": (28000, 45000),
        "summary": "You will help build the services that track our deliveries, and grow your Java skills on the job.",
        "responsibilities": [
            "Develop and maintain Java services",
            "Write queries to read and update delivery data",
            "Fix bugs and write tests",
            "Take part in code reviews",
        ],
        "requirements": [
            "1-3 years of experience in Java development",
            "Good understanding of Java fundamentals and object-oriented programming (OOP)",
            "Basic knowledge of SQL and relational databases",
            "Familiar with Git for version control",
            "Basic understanding of data structures and algorithms",
            "Good problem-solving skills and attention to detail",
            "Good English communication skills, both written and spoken",
        ],
        "nice": [],
        "questions": [START],
    },
    {
        "company": "EEE",
        "title": "Full Stack Developer",
        "position": "Full Stack",
        "level": "Mid",
        "work_type": "Remote",
        "location": "Remote in Thailand",
        "salary": (55000, 85000),
        "summary": "You will build our booking platform with Go on the backend and a modern web frontend.",
        "responsibilities": [
            "Build backend services in Go and connect them to our web app",
            "Improve the quality and test coverage of existing code",
            "Write documentation and take part in code reviews",
            "Help run our services in production",
        ],
        "requirements": [
            "2+ years of production software development, with strong hands-on experience in Go (Golang)",
            "Experience with frontend frameworks such as React, Next.js or Ionic",
            "Solid understanding of databases such as MariaDB, MongoDB or Elasticsearch",
            "Able to write clean, maintainable code and improve existing code",
            "Proficient in Linux environments",
            "Cares about good practices, including testing, documentation and code reviews",
        ],
        "nice": [
            "Experience with modern tools such as Docker, Kubernetes, Infrastructure as Code, GitOps, RabbitMQ, Redis, gRPC, CI/CD or AWS",
            "Experience building internal platforms or developer tools",
            "Has used or built MCP servers, AI agents or LLM tools",
            "Familiar with Agile or Scrum",
            "Able to explain technical topics to non-technical people",
        ],
        "questions": [
            ("Have you used Go in a production system?", "yes_no", ["Yes", "No"], ["Yes"]),
            START,
        ],
    },
    {
        "company": "JJJ",
        "title": "Developer",
        "position": "Full Stack",
        "level": "Mid",
        "work_type": "Onsite",
        "location": "Amata City, Chonburi",
        "salary": (40000, 65000),
        "summary": "You will develop the internal systems our factory customers use and connect them to other software.",
        "responsibilities": [
            "Develop web applications for factory teams",
            "Connect our systems to other software",
            "Collect requirements from users and suggest improvements",
            "Support users after each release",
        ],
        "requirements": [
            "Bachelor's degree or higher in Computer Science, Computer Engineering or a related field",
            "At least 2 years of experience in system integration and application development",
            "Proficient in a frontend framework such as Angular, React or Vue",
            "Proficient in backend development with Spring Boot, Hibernate and SQL",
            "Able to learn new programming languages",
            "Good English skills in reading, speaking and writing",
        ],
        "nice": [
            "Experience building cross-platform mobile apps with Ionic, React Native or Flutter",
        ],
        "questions": [ONSITE],
    },
    {
        "company": "JJJ",
        "title": ".NET Developer",
        "position": "Backend",
        "level": "Junior",
        "work_type": "Onsite",
        "location": "Laem Chabang, Chonburi",
        "salary": (25000, 40000),
        "summary": "You will develop and support .NET systems that keep our customers' factories running.",
        "responsibilities": [
            "Develop and maintain business systems with .NET and C#",
            "Analyze problems reported by users and fix them",
            "Test your work and deliver it on time",
            "Write documentation for the systems you build",
        ],
        "requirements": [
            "Bachelor's degree in Computer Science, Computer Engineering or a related field",
            "At least 1 year of experience in .NET and C# development",
            "Enjoys working in a team",
            "Responsible, learns quickly and able to meet deadlines",
            "Good at analyzing problems and troubleshooting",
        ],
        "nice": [
            "Experience with JavaScript frameworks such as Angular or React",
        ],
        "questions": [ONSITE, START],
    },
    {
        "company": "AAA",
        "title": "Full Stack Developer",
        "position": "Full Stack",
        "level": "Mid",
        "work_type": "Hybrid",
        "location": "BTS Phrom Phong, Bangkok",
        "salary": (45000, 75000),
        "summary": "You will build and integrate cloud-based web applications for our retail customers.",
        "responsibilities": [
            "Develop web applications from design to release",
            "Connect our software to customer systems",
            "Write unit tests and review code",
            "Fix problems and improve existing features",
        ],
        "requirements": [
            "At least 2 years of experience in software engineering, software integration or a similar role",
            "Experience in at least one programming language, such as Python, Java or Ruby",
            "Experience with JavaScript, CSS and jQuery",
            "Experience with one of the front-end frameworks, such as React, Angular or Vue.js",
            "Understands what is needed to build cloud-based applications",
            "Strong analytical and problem-solving skills, with attention to detail",
            "Self-motivated, with excellent English communication and time-management skills",
        ],
        "nice": [
            "Experience with SQL or NoSQL databases",
            "Experience with a message broker such as RabbitMQ",
            "Strong knowledge of the software development life cycle, including code review, unit testing and Agile practices",
            "Experience running applications in Kubernetes",
            "Experience with automated testing tools such as Selenium, Robot Framework or Cucumber",
        ],
        "questions": [ENGLISH, START],
    },
    {
        "company": "HHH",
        "title": "Full Stack Developer",
        "position": "Full Stack",
        "level": "Mid",
        "work_type": "Hybrid",
        "job_type": "Contract",
        "location": "BTS Bearing, Samut Prakan",
        "salary": None,
        "summary": "You will develop new features and support the applications our delivery teams use every day.",
        "responsibilities": [
            "Develop and deploy features for our delivery applications",
            "Investigate and solve production incidents",
            "Connect our applications to partner systems",
            "Write documentation for users and developers",
        ],
        "requirements": [
            "3-5 years of experience in software development or application support",
            "Knowledge of frontend technologies such as React, Angular or Vue.js",
            "Experience with backend technologies such as Java, Node.js, .NET or Python",
            "Good knowledge of SQL",
            "Experience with databases such as MySQL, PostgreSQL, Oracle or MongoDB",
            "Experience with REST APIs, Git, Linux and application deployment",
            "Strong troubleshooting, debugging and problem-solving skills",
            "Good communication, teamwork and documentation skills",
        ],
        "nice": [
            "Experience in enterprise application support, production incident management and root cause analysis",
            "Knowledge of microservices, system integration, ITIL or SLA-based operations",
            "Experience with Docker, Kubernetes, CI/CD or cloud technologies",
        ],
        "questions": [START],
    },
]

def bullets(lines: list[str]) -> str:
    return "\n".join(f"- {line}" for line in lines)

def seed() -> None:
    with SessionLocal() as db:
        if db.query(Job).first():
            return
        companies = {n: Company(name=n, location=l, about=a) for n, l, a in COMPANIES}
        db.add_all(companies.values())
        db.flush()
        company_benefits = random_benefits()
        now = datetime.now(timezone.utc).replace(tzinfo=None, microsecond=0)
        for index, info in enumerate(JOBS):
            salary = info["salary"] or (None, None)
            job = Job(
                company=companies[info["company"]],
                title=info["title"],
                position=info["position"],
                level=info["level"],
                work_type=info["work_type"],
                job_type=info.get("job_type", "Full-time"),
                location=info["location"],
                salary_min=salary[0],
                salary_max=salary[1],
                description=info["summary"],
                responsibilities=bullets(info["responsibilities"]),
                requirements=bullets(info["requirements"]),
                nice_to_have=bullets(info["nice"]),
                benefits=bullets(company_benefits[info["company"]]),
                created_at=now - timedelta(days=index, hours=index),
            )
            for order, (text, kind, options, answer) in enumerate(info["questions"], start=1):
                job.questions.append(JobQuestion(
                    text=text, type=kind, options=options, sort_order=order, required_answer=answer,
                ))
            db.add(job)
            db.flush()
        db.commit()