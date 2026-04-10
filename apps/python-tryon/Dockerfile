FROM python:3.11-slim AS runner
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV TRYON_SERVICE_PORT=8000

COPY apps/python-tryon/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY apps/python-tryon/app ./app
COPY apps/python-tryon/scripts ./scripts
COPY apps/python-tryon/README.md ./README.md
COPY apps/python-tryon/CATVTON_SETUP.md ./CATVTON_SETUP.md

EXPOSE 8000

CMD ["python3", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
