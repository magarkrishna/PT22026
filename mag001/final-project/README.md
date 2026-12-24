# Final project: SpeakerScore (group project)

The full group repository, with its complete Git history, is linked here as a submodule
in the folder `speakerscore`.

- Repository: https://github.com/magarkrishna/PT2-Final-Project
- Commit history: https://github.com/magarkrishna/PT2-Final-Project/commits/main
- Pull requests: https://github.com/magarkrishna/PT2-Final-Project/pulls?q=is%3Apr
- Branches (one per student): https://github.com/magarkrishna/PT2-Final-Project/branches

## Run

Get the code with the submodule included:

    git clone --recurse-submodules https://github.com/xahiru/PT22026.git

Or, in an existing clone:

    git submodule update --init

Then from `mag001/final-project/speakerscore`:

    docker compose up --build

Frontend: http://localhost:3000 (open in Chrome or Edge; use `localhost` so the camera works)
Backend health: http://localhost:8000/api/health
ML health: http://localhost:5000/health

## What the project does

SpeakerScore records or accepts an uploaded short talk, analyses the audio, and returns a
speaking report card: pace, clarity and vocal energy scores, words per minute, filler words,
pauses, transcript, explanations and tips, plus playback of the saved recording. The app runs
as four Docker containers: frontend (nginx + HTML/CSS/JS), backend (Django + DRF + PostgreSQL),
and an ML service (FastAPI + ffmpeg + librosa + faster-whisper + a trained vocal-confidence
model). See the project README inside the submodule for full setup, model and troubleshooting
details.

## Team

- Magar Krishna (20243120001) - DevOps & Integration Developer
- Hosen Sakhawat (20243120015) - Backend Developer
- Islam MD Jiarul (20243120027) - Frontend Developer
- Ngoyi Ilunga Herve Emmanuel (20243120090) - Machine Learning Developer
