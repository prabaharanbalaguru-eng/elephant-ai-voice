from fastapi.testclient import TestClient
from elephant_voice.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_languages_include_tamil_and_english():
    items = client.get("/v1/languages").json()["items"]
    codes = {item["code"] for item in items}
    assert {"en", "ta", "hi"}.issubset(codes)


def test_rejects_invalid_task():
    response = client.post(
        "/v1/transcriptions",
        data={"task": "summarize"},
        files={"file": ("voice.wav", b"fake-audio", "audio/wav")},
    )
    assert response.status_code == 422
