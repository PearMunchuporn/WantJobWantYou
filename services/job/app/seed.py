from app.db import SessionLocal
from app.models import Company, Job

COMPANIES = [
    ("AAA", "Bangkok", "Builds websites and web apps for retail brands."),
    ("BBB", "Chiang Mai", "Provides cloud hosting and support for small businesses."),
    ("CCC", "Bangkok", "Makes payment and digital wallet products."),
    ("DDD", "Bangkok", "Runs an online marketplace for local sellers."),
    ("EEE", "Phuket", "Creates booking systems for hotels and tours."),
    ("FFF", "Khon Kaen", "Helps farmers plan with weather and crop data."),
    ("GGG", "Nonthaburi", "Develops appointment and record systems for clinics."),
    ("HHH", "Samut Prakan", "Tracks deliveries and manages driver routes."),
    ("III", "Bangkok", "Makes mobile and web games."),
    ("JJJ", "Chonburi", "Builds internal systems for factories."),
]

POSITIONS = [
    ("React Developer", "Build and improve user interfaces for our web products.",
     ["React", "JavaScript", "TypeScript", "HTML", "CSS", "Git"], ["Next.js", "Redux", "Tailwind CSS", "Jest"]),
    (".NET Developer", "Develop and maintain business systems and web APIs.",
     ["C#", ".NET", "ASP.NET Core", "SQL Server", "REST API", "Git"], ["Azure", "Docker", "Entity Framework"]),
    ("Python Developer", "Build backend services and automate data work.",
     ["Python", "FastAPI", "SQL", "REST API", "Git"], ["Docker", "Redis", "MongoDB", "AWS"]),
    ("Java Developer", "Design backend services that handle many users.",
     ["Java", "Spring Boot", "MySQL", "REST API", "Git"], ["Kafka", "Docker", "Kubernetes"]),
    ("Node.js Developer", "Create APIs and real-time features for our platform.",
     ["Node.js", "Express", "JavaScript", "MongoDB", "REST API", "Git"], ["TypeScript", "Redis", "Docker"]),
    ("Full Stack Developer", "Work on both the website and the APIs behind it.",
     ["React", "Node.js", "TypeScript", "MySQL", "REST API", "Git"], ["Next.js", "Docker", "AWS"]),
    ("Vue Developer", "Build dashboards and customer pages with Vue.",
     ["Vue", "JavaScript", "HTML", "CSS", "Git"], ["TypeScript", "Nuxt", "Tailwind CSS"]),
    ("Mobile Developer", "Develop our mobile app for iOS and Android.",
     ["Flutter", "Dart", "REST API", "Git"], ["Firebase", "Kotlin", "Swift"]),
    ("DevOps Engineer", "Automate releases and keep our systems running.",
     ["Linux", "Docker", "Kubernetes", "CI/CD", "Git"], ["AWS", "Terraform", "Python"]),
    ("QA Automation Engineer", "Write automated tests and improve product quality.",
     ["Selenium", "Python", "SQL", "Git"], ["Playwright", "Postman", "CI/CD"]),
]

LEVELS = [
    ("Junior", 25000, 40000, "0-2 years of experience"),
    ("Mid", 45000, 70000, "3+ years of experience"),
    ("Senior", 80000, 120000, "5+ years of experience"),
]
WORK_TYPES = ["Onsite", "Hybrid", "Remote"]
JOB_TYPES = ["Full-time"] * 6 + ["Contract"]
JOBS_PER_POSITION = 4

def seed() -> None:
    with SessionLocal() as db:
        if db.query(Job).first():
            return
        companies = [Company(name=n, location=l, about=a) for n, l, a in COMPANIES]
        db.add_all(companies)
        number = 0
        for turn in range(JOBS_PER_POSITION):
            for index, (position, description, required, nice) in enumerate(POSITIONS):
                level, low, high, years = LEVELS[(turn + index) % len(LEVELS)]
                company = companies[(index + turn * 3) % len(companies)]
                db.add(Job(
                    company=company,
                    title=position if level == "Mid" else f"{level} {position}",
                    position=position,
                    level=level,
                    work_type=WORK_TYPES[number % len(WORK_TYPES)],
                    job_type=JOB_TYPES[number % len(JOB_TYPES)],
                    salary_min=low,
                    salary_max=high,
                    description=f"{company.name} is looking for a {position}. {description}",
                    requirements="\n".join([years, *required]),
                    nice_to_have="\n".join(nice),
                ))
                number += 1
        db.commit()