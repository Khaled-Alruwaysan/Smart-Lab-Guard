# Smart Lab Guard | نظام التحقق الذكي من العينات

A medical laboratory sample verification system using AI and webcam scanning to prevent pre-analytical errors.

## Overview

Smart Lab Guard is an Arabic RTL web application that helps laboratory technicians verify patient samples before analysis. The system uses TensorFlow/TeachableMachine AI model via webcam to verify that the correct tube type is used for each patient's requested test.

## Architecture

- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui
- **AI**: TensorFlow.js + TeachableMachine (client-side, loaded via CDN)
- **Language**: Arabic (RTL layout) with English technical labels
- **No backend persistence needed** — patient data is hardcoded; AI runs entirely in the browser

## Features

- Patient lookup by file number (101–104 are demo patients)
- Webcam integration with animated scan line
- AI model inference to verify sample tube type
- Real-time success/error result display with confidence score
- Reference tube color guide
- Lab statistics dashboard
- Keyboard shortcuts for demo: `1` = success, `2` = error, `3` = reset

## Key Files

- `client/src/pages/home.tsx` — main application page (all logic)
- `client/index.html` — loads TensorFlow.js and TeachableMachine from CDN; sets RTL/Arabic document attributes
- `client/src/App.tsx` — router setup

## AI Model

Uses the TeachableMachine model at:
`https://teachablemachine.withgoogle.com/models/n8x0rUYnE/`

The model classifies sample images. Results with "Correct" in className or probability > 0.8 are accepted.

## Design

- Primary color: Teal (hsl 174 70% 30%) — matches the existing theme
- Font: IBM Plex Sans Arabic + Inter
- RTL layout throughout
- Dark mode compatible via shadcn CSS variables
