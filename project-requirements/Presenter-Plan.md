# Presentation and presenter plan

The presentation has 18 slides in speaking order. Each slide footer shows which presenter owns it.

This project is a React-track graduation project, so the presentation is deliberately frontend-first: four of the six sections cover the user interface, and the backend is presented once, briefly, by the team leader.

## Speaker 1 — Team Leader — Slides 1–6
Project introduction and the problem it solves; how the frontend and the API communicate; overall architecture; a short, general backend overview (API organization, authentication, and the transactional checkout that protects price and stock). This is the largest section.

## Speaker 2 — Storefront — Slides 7–8
Home page built from real catalog data, product catalog, search and category filters, product details, and the product card.

## Speaker 3 — Cart, Checkout and Orders — Slides 9–10
Cart persistence and stock-aware quantities, sign-in, checkout with price/stock re-verification, cash on delivery, guest ordering, and the order receipt.

## Speaker 4 — Admin Workspace — Slides 11–12
Dashboard metrics, product management including archive and restore, and order management with permitted status transitions.

## Speaker 5 — Design and Experience — Slides 13–14
Shared colour tokens, dark and light themes, Arabic/English with right-to-left support, responsive layout, image performance, and accessibility checks.

## Speaker 6 — Quality, Run and Demo — Slides 15–18
Automated tests, continuous integration, configuration and local run steps, the live demo path, and the closing slide.

Every slide has speaker notes in Arabic containing what to say for that slide. Expected discussion questions and answers are kept separately in `../discussion-prep/`, one file per speaker.
