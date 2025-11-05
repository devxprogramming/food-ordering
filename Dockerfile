# 1. Stage 1: Builder stage for dependencies
FROM python:3.13-slim AS builder

# Install system dependencies (if needed for build tools; adjust as necessary)
# RUN apt-get update && apt-get install -y --no-install-recommends \
#     gcc \
#     && rm -rf /var/lib/apt/lists/*

# Adding UV for faster package management (optional; using it here for demonstration)
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv
COPY --from=ghcr.io/astral-sh/uv:latest /uvx /bin/uvx

# Creating and setting the working path
RUN mkdir /app
WORKDIR /app

# Set environment variables for optimization
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy the requirements file to improve caching
COPY requirements.txt .

# Use UV to install dependencies into a virtual environment for better isolation
RUN uv venv /app/venv && \
    . /app/venv/bin/activate && \
    uv pip install --no-cache -r requirements.txt

# 2. Stage 2: Runtime stage
FROM python:3.13-slim

# Adding a non-root user
RUN useradd -m -r appuser && mkdir /app && chown -R appuser:appuser /app

# Copy the virtual environment from the builder stage
COPY --from=builder --chown=appuser:appuser /app/venv /app/venv

# Make sure PATH includes the venv binaries
ENV PATH="/app/venv/bin:$PATH"

WORKDIR /app

# Copy application code
COPY --chown=appuser:appuser . .

# Set environment variables for optimization
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Switch to non-root user
USER appuser

# Expose the port
EXPOSE 8000

# Ensure startup script is executable
RUN chmod +x startup.sh

# Run the startup script
CMD ["/app/startup.sh"]