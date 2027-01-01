FROM python:3.14-slim AS model
WORKDIR /model
RUN pip install --no-cache-dir onnx==1.24.0 onnxruntime==1.32.0 sympy
COPY services/ats/get_model.py deploy/make_model.py ./
RUN python get_model.py && python make_model.py

FROM python:3.14-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends nginx redis-server ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY deploy/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY services ./services
COPY deploy/storage.py services/profile/app/storage.py
COPY deploy/seed.py services/job/app/seed.py
COPY --from=model /model/models services/ats/models
RUN grep -q "intra_op_num_threads = 2" services/ats/app/services/semantic.py \
    && sed -i "s/intra_op_num_threads = 2/intra_op_num_threads = 1/" services/ats/app/services/semantic.py \
    && python -m compileall -q services
COPY deploy/nginx.conf deploy/start.py ./
ENV PYTHONUNBUFFERED=1 \
    MALLOC_ARENA_MAX=1 \
    MALLOC_TRIM_THRESHOLD_=65536 \
    MALLOC_MMAP_THRESHOLD_=65536 \
    REDIS_URL=redis://127.0.0.1:6379/0 \
    COOKIE_SECURE=true \
    SMTP_HOST=smtp-relay.brevo.com \
    SMTP_PORT=2525
EXPOSE 10000
CMD ["python", "start.py"]