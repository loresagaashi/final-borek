## Final Borek Django CRUD Project

Everything you need to push is inside this `final-borek` folder:

- Backend (Django): `project/`
  - `project/manage.py`
  - `project/project/settings.py`, `urls.py`, `middleware.py`, etc.
  - `project/app/` with the `Item` model and JSON CRUD views under `/items/`
- Frontend (HTML/CSS/JS): `frontend/`
  - `frontend/index.html`
  - `frontend/styles.css`
  - `frontend/app.js` (talks to `http://127.0.0.1:8000/items/`)
- Dependencies: `requirements.txt`

### Run backend

```bash
cd final-borek/project
python -m venv venv
venv\Scripts\activate           # on Windows
pip install -r ../requirements.txt
python manage.py migrate
python manage.py runserver
```

### Run frontend

- Option 1: open `final-borek/frontend/index.html` directly in a browser.
- Option 2: from `final-borek/frontend`, run:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500/` in your browser while the Django server is running.


