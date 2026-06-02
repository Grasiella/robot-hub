# ===== SSH =====

ssh1:
	ssh jetson-01@192.168.178.101

ssh2:
	ssh jetson-02@192.168.178.102

ssh3:
	ssh jetson-03@192.168.178.103

ssh4:
	ssh jetson-04@192.168.178.104

ssh5:
	ssh jetson-05@192.168.178.105

# ===== BACKEND =====

format-back:
	cd backend && black app && isort app

lint-back:
	cd backend && flake8 app --exclude __init__.py --ignore=B008,W503

check-back:
	cd backend && black --check app && isort --check-only app && flake8 app --exclude __init__.py --ignore=B008,W503

# ===== FRONTEND =====

lint-front:
	cd frontend && npm run lint

format-front:
	cd frontend && npm run format

# ===== ALL =====

format:
	make format-back
	make format-front

lint:
	make lint-back
	make lint-front

check:
	make check-back
	make lint-front
