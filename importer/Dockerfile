
FROM python:3.12-slim

WORKDIR /app

COPY importer/requirements.txt ./importer/requirements.txt

RUN pip install --no-cache-dir -r importer/requirements.txt

COPY importer/ ./importer/

WORKDIR /app/importer

CMD ["python", "import_data.py"]
