FROM python:3.13-slim
RUN apt-get update && apt-get install -y --no-install-recommends cups-client && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd --system --uid 10001 printerweb
COPY app.py .
COPY templates ./templates
USER printerweb
EXPOSE 8080
CMD ["gunicorn", "--workers", "2", "--timeout", "90", "--bind", "0.0.0.0:8080", "app:app"]
