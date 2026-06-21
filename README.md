# DermaAI – Intelligent Skin Analysis Platform

## Quick Start

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend Setup (separate terminal)
```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

### AI Model
Place your model file at:
```
backend/models/skin_disease_model.h5
```

### Project Structure
```
dermaai/
├── backend/
│   ├── accounts/         # Auth, email verification, profiles
│   ├── prediction/       # AI model, skin analysis, PDF reports
│   ├── dermaai/          # Django settings & URLs
│   ├── models/           # Put skin_disease_model.h5 here
│   └── manage.py
└── frontend/
    └── src/
        ├── views/        # Pages (Home, Login, Dashboard, etc.)
        ├── components/   # Navbar, Footer, Toast, etc.
        ├── context/      # Auth & Theme providers
        └── api/          # Axios API client
```
