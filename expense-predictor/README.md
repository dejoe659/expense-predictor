# Personal Expense Prediction System
1. `npm install && npm run dev`
2. Supabase: create a project, run `supabase/schema.sql` in the SQL editor, copy `.env.example` to `.env`, add the project URL and anon key. Then sign in under Settings.
3. ML: `cd backend && pip install fastapi uvicorn scikit-learn pandas && uvicorn main:app --reload`, set `VITE_ML_API_URL=http://localhost:8000`, restart `npm run dev`.
