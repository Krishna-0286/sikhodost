from app.database import Base, engine, SessionLocal
from app.models import Question

Base.metadata.create_all(bind=engine)

SAMPLE_QUESTIONS = [
    {
        "exam_slug": "ssc-cgl",
        "subject": "Maths",
        "question_text": "A can complete a piece of work in 10 days and B in 15 days. In how many days will they complete it together?",
        "option_a": "5 days",
        "option_b": "6 days",
        "option_c": "8 days",
        "option_d": "12 days",
        "correct_option": "B",
        "explanation": "1 day work together = 1/10 + 1/15 = (3 + 2)/30 = 5/30 = 1/6. So together they finish in 6 days. Shortcut: (A*B)/(A+B) = (10*15)/(10+15) = 6.",
    },
    {
        "exam_slug": "ssc-cgl",
        "subject": "Maths",
        "question_text": "If 20% of a number is 120, what is 120% of that number?",
        "option_a": "600",
        "option_b": "720",
        "option_c": "840",
        "option_d": "480",
        "correct_option": "B",
        "explanation": "120% is 6 times 20%. So 6 * 120 = 720.",
    },
    {
        "exam_slug": "ssc-cgl",
        "subject": "Reasoning",
        "question_text": "Find the next number in the series: 2, 6, 12, 20, 30, ?",
        "option_a": "36",
        "option_b": "40",
        "option_c": "42",
        "option_d": "44",
        "correct_option": "C",
        "explanation": "The differences are +4, +6, +8, +10, so the next difference is +12. 30 + 12 = 42.",
    },
    {
        "exam_slug": "ssc-cgl",
        "subject": "English",
        "question_text": "Choose the synonym of the word 'ABUNDANT':",
        "option_a": "Scarce",
        "option_b": "Plentiful",
        "option_c": "Tiny",
        "option_d": "Rare",
        "correct_option": "B",
        "explanation": "'Abundant' means existing or available in large quantities, which matches 'Plentiful'.",
    },
    {
        "exam_slug": "ssc-cgl",
        "subject": "General Awareness",
        "question_text": "Which Article of the Indian Constitution deals with the Right to Equality before Law?",
        "option_a": "Article 14",
        "option_b": "Article 19",
        "option_c": "Article 21",
        "option_d": "Article 32",
        "correct_option": "A",
        "explanation": "Article 14 guarantees equality before the law and equal protection of the laws within the territory of India.",
    },
]

db = SessionLocal()
if db.query(Question).count() == 0:
    for q in SAMPLE_QUESTIONS:
        db.add(Question(**q))
    db.commit()
    print(f"Seeded {len(SAMPLE_QUESTIONS)} SSC CGL questions!")
else:
    print("Questions already exist in the database.")
db.close()