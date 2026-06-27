# Crypto Prediction Price Project Setup Guide

This project consists of two main components: a **Flask Backend** and a **Next.js Frontend**. Follow the steps below to run the project locally.

## Prerequisites

Make sure you have the following installed:

* **Python** (version 3.10 or later)
* **Node.js** (version 18 or later)
* **npm** (usually included with Node.js)

---

## 1. Running the Backend (Flask)

The backend is responsible for processing cryptocurrency price predictions and serving the API.

1. Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

2. *(Optional but recommended)* Create and activate a virtual environment:

**Windows**

```bash
python -m venv .venv
.venv\Scripts\activate
```

**macOS/Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

3. Install the required dependencies:

```bash
pip install -r requirements.txt
```

4. Start the Flask server:

```bash
python app_flask.py
```

The backend will be available at **http://localhost:5001**. Keep this terminal running while using the frontend.

---

## 2. Running the Frontend (Next.js)

The frontend provides the user interface for viewing cryptocurrency price predictions.

1. Open a **new terminal** (do not use the one running the backend) and navigate to the `frontend` directory:

```bash
cd frontend
```

2. Install the project dependencies (required only the first time):

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and visit:

```
http://localhost:3000
```

---

## Additional Notes

* Ensure the backend is running before accessing the frontend so prediction data can be retrieved successfully.
* When making changes to the backend code, the Flask development server will typically reload automatically (debug mode enabled).
* You can test the backend API directly using the following endpoints:

  * `http://localhost:5001/models`
  * `http://localhost:5001/predict?crypto=btc&model=1`
