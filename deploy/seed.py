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
            "Talk with colleagues across the company about what they need and plan how software can solve it",
            "Plan, write and look after the Python code behind our products",
            "Find what slows our current Python apps down and get them ready for more users",
            "Take care of our databases: plan the tables, speed up queries and move data safely",
            "Link our systems with outside services through their APIs",
        ],
        "requirements": [
            "You have written Python professionally for 3 years or more and keep your code clean and efficient",
            "You know the basics well: algorithms, data structures, operating systems and computer networks",
            "You have built something real with Django or Odoo",
            "You can design and query relational databases, PostgreSQL in particular",
            "You can work on simple pages with HTML5, CSS and JavaScript",
            "You can build RESTful services and connect to other APIs",
            "You have run software on a cloud platform, for example Huawei Cloud",
            "You are at home on a Linux command line",
            "You explain your ideas clearly and enjoy working with others",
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
            "A degree in Computer Science, Data Science, Artificial Intelligence or similar, or the same knowledge gained at work",
            "You have already built AI features as a software or AI engineer",
            "You write strong Python",
            "You understand version control, API development and system integration",
            "You have practical experience in at least one of these: machine learning, natural language processing, computer vision, generative AI, agentic AI or intelligent document processing",
            "You have used at least one of PyTorch, TensorFlow, Hugging Face, scikit-learn, LangChain, LangGraph or LlamaIndex",
            "You know AI evaluation: how to test a model, read its metrics and make it more reliable",
            "You have worked with containerisation, CI/CD and cloud platforms",
            "You know how models reach production, with MLOps or LLMOps",
            "You can weigh quality against time and business needs",
            "You take responsibility for your work and keep people informed",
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
            "A degree in IT, Computer Science, Computer Engineering or similar",
            "4 years or more building both the front and the back of web applications",
            "You work confidently with NestJS or Vue.js",
            "You can lead a project and help less experienced developers",
        ],
        "nice": [
            "You have used DevOps tools such as Terraform, Docker, Kubernetes or CI/CD",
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
            "You have worked as a data engineer for about 5 years",
            "You code every day in Python (PySpark) and Scala",
            "You know Google Cloud Platform (GCP) very well and can also work in AWS",
            "You have used BigQuery and built a data lake on AWS S3",
            "You are good at data modeling and can design ETL/ELT jobs",
            "You have processed large data sets with Spark, Pandas or Beam",
            "You use Git and CI/CD in your daily work",
            "You treat the platform as your own and look after it",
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
            "A degree in Software Engineering, IT, Computer Science or similar",
            "You have built C# and .NET Core systems for 5 years or more, ideally in FinTech or payment systems",
            "You know ASP.NET Core and backend design in depth",
            "You have developed REST API services and written SQL",
            "You use Docker and know the basics of Kubernetes",
            "You can write and speak English at work",
            "You enjoy working with colleagues in other countries",
        ],
        "nice": [
            "You understand distributed systems or microservices",
            "You have worked with event-driven architecture or Kafka",
            "You have worked with Azure or AWS",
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
            "A degree in IT, Computer Science, Computer Engineering or similar",
            "You have tested software for 5 years or more",
            "For 2 years or more you have automated tests with tools such as Selenium, Playwright, Postman, SoapUI, ReadyAPI or REST Assured",
            "You know different ways of testing and can write test cases and test reports",
            "You have tested both the screens and the services behind them",
            "You can write and speak English well",
        ],
        "nice": [
            "You have tested systems for banking, payments or trading",
            "You have been part of an Agile team",
            "You have used Confluence, Jira or SharePoint",
            "You can write small scripts or programs in Java",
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
            "A degree in IT, Engineering, Computer Science or similar",
            "You have looked after servers or IT systems for 1-2 years",
            "You can manage Linux servers and have some practice with Windows",
            "You have used VMware, Docker or Kubernetes",
            "You have set up CI/CD with GitLab CI/CD or Jenkins",
            "You understand how networks work, including DNS, TCP/IP and firewalls",
            "You stay organized when several things need fixing",
            "You work well with other people and explain things clearly",
        ],
        "nice": [
            "You have tried a cloud platform such as Google Cloud, AWS or Azure",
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
            "You have built web frontends for 3 years or more and can show us complex projects",
            "You are an expert in TypeScript, React and Next.js",
            "You build reusable components and style them with Tailwind CSS or a similar CSS framework",
            "You can work on your own, accept feedback and notice small details",
            "You care how a page feels to use and can talk with designers",
            "You use AI coding assistants such as Cursor, Claude or ChatGPT and still check the quality of the code",
        ],
        "nice": [
            "You have built screens for online shops, marketplaces, booking or finance",
            "You know some backend tools such as Express, Fastify or Node.js",
            "You can work from Figma and turn design tokens into code",
            "You have used CI/CD and hosting tools, such as Vercel, GitHub Actions or Firebase Hosting",
            "You have worked in a startup and adapt quickly",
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
            "A degree in Computer Engineering, Computer Science or similar",
            "You have developed software for 1-2 years",
            "You have built something with Laravel, Angular and PostgreSQL",
            "You understand how the front-end and the back-end work together",
            "You think logically and know the basics of programming well",
            "You use AI assistants with care and check the code they write",
            "You can communicate in English",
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
            "A degree in Computer Engineering, Computer Science or similar",
            "You have worked with Java for 5 years or more",
            "You can build a full web application with Spring Boot",
            "You have written and looked after Oracle stored procedures",
            "You can write complex SQL and know database performance tuning",
            "You have worked in an Agile or Waterfall team",
            "You are good at finding the cause of a problem",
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
            "You have developed in Java for 1-3 years",
            "You understand object-oriented programming (OOP) and the basics of Java",
            "You can write simple SQL for a relational database",
            "You use Git to manage your code",
            "You know the common data structures and algorithms",
            "You are careful and like solving problems",
            "You can write and speak English at work",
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
            "You have shipped production software for 2 years or more, mostly in Go (Golang)",
            "You have used a frontend framework such as Next.js, React or Ionic",
            "You understand databases such as MongoDB, MariaDB or Elasticsearch",
            "You write code that is easy to read and leave old code better than you found it",
            "You are comfortable working in Linux",
            "You believe in tests, documentation and code reviews",
        ],
        "nice": [
            "You have used some of these: Docker, Kubernetes, Infrastructure as Code, GitOps, RabbitMQ, Redis, gRPC, CI/CD or AWS",
            "You have made tools for other developers",
            "You have built or used AI agents, LLM tools or MCP servers",
            "You have worked with Scrum or Agile",
            "You can explain technical ideas in everyday words",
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
            "A degree in Computer Engineering, Computer Science or similar",
            "You have worked on system integration and built applications for 2 years or more",
            "You are good with Vue, Angular or React",
            "You are good with SQL, Hibernate and Spring Boot on the backend",
            "You pick up new programming languages easily",
            "You can read, write and speak English",
        ],
        "nice": [
            "You have made mobile apps with Flutter, React Native or Ionic",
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
            "A degree in Computer Engineering, Computer Science or similar",
            "You have worked with C# and .NET for a year or more",
            "You like being part of a team",
            "You learn fast, keep your promises and finish on time",
            "You can find out why something does not work",
        ],
        "nice": [
            "You have used JavaScript frameworks such as React or Angular",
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
            "You have worked in software engineering or integration for 2 years or more",
            "You are good at one language or more, such as Java, Python or Ruby",
            "You have used jQuery, JavaScript and CSS",
            "You have used a front-end framework, such as Vue.js, React or Angular",
            "You know what a cloud-based application needs",
            "You solve problems step by step and check the details",
            "You manage your own time and communicate well in English",
        ],
        "nice": [
            "You have used NoSQL or SQL databases",
            "You have used a message broker such as RabbitMQ",
            "You know the software development life cycle, including Agile, code review and unit testing",
            "You have run applications on Kubernetes",
            "You have used automated testing tools such as Robot Framework, Selenium or Cucumber",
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
            "You have developed or supported applications for 3-5 years",
            "You know a frontend technology such as Angular, React or Vue.js",
            "You have used a backend technology such as Node.js, Java, Python or .NET",
            "You are good with SQL",
            "You have used a database such as PostgreSQL, MySQL, MongoDB or Oracle",
            "You have worked with Git, Linux and REST APIs and have released applications",
            "You are good at debugging and finding the cause of problems",
            "You write clear documentation and work well in a team",
        ],
        "nice": [
            "You have supported large company systems, with incident management and root cause analysis",
            "You know microservices, ITIL, system integration or SLA-based work",
            "You have used Kubernetes, Docker, CI/CD or cloud technologies",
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