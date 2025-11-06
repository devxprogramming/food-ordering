#!/bin/bash
python manage.py collectstatic --no-input
python manage.py makemgrations && python manage.py migrate --no-input
python -m gunicorn --bind 0.0.0.0:8000 --workers 3 core.wsgi