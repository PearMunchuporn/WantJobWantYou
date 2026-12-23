from fastapi import HTTPException
from app.schemas import AnswerIn

def check_answers(questions: list[dict], answers: list[AnswerIn]) -> list[dict]:
    given = {item.question_id: item.answer for item in answers}
    if len(given) != len(answers):
        raise HTTPException(422, "Each question can be answered only once")
    if given.keys() - {question["id"] for question in questions}:
        raise HTTPException(422, "An answer does not belong to this job")
    checked = []
    for question in questions:
        text = question["text"]
        answer = given.get(question["id"])
        if answer is None:
            raise HTTPException(422, f"Please answer: {text}")
        if any(choice not in question["options"] for choice in answer):
            raise HTTPException(422, f"Choose from {question['options']} for: {text}")
        if len(set(answer)) != len(answer):
            raise HTTPException(422, f"Choose each option only once for: {text}")
        if question["type"] != "multiple" and len(answer) != 1:
            raise HTTPException(422, f"Choose only one option for: {text}")
        checked.append({"question_id": question["id"], "question_text": text, "answer": answer})
    return checked