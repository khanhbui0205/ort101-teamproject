# Problem Statement – CampusPulse Team

> One page maximum. Due end of Session 1 (M0). Commit as `docs/problem-statement.md`.
> **Note:** Sample member names and Student IDs (`SE18000x`) are placeholders — update with your actual team details before submission.

## Team
| Name | Student ID | Starting role |
|------|-----------|---------------|
| Nguyen Minh Anh (Sample) | SE180001 | Product/Spec owner |
| Bui Tuan Khanh (Sample) | SE180002 | Tech lead |
| Tran Gia Bao (Sample) | SE180003 | QA/Test lead |
| Le Thao Vy (Sample) | SE180004 | Security & DevOps lead |
| Pham Duc Thinh (Sample) | SE180005 | Reviewer (5th member) |

## 1. Who is the user?
University students and student club organizers (e.g., tech, music, sports, and volunteer clubs) on a single campus who regularly host or attend weekly workshops, club meetings, and campus competitions.

## 2. What is their pain?
Today, club event announcements are fragmented across Facebook groups, Zalo chats, Discord servers, and physical posters. Students miss relevant events or show up to full rooms because capacity and schedule updates are buried in chat threads. Meanwhile, club organizers track registrations manually via Google Forms and messy spreadsheets, making it tedious to update event times, prevent overbooking, or see accurate headcount.

## 3. Proposed solution
**Campus Event Hub** is a full-stack web application where student club organizers can publish, update, and manage campus events with clear capacity limits, while students can browse, search, filter by category/date, and RSVP in one central place with real-time remaining seat counts.

## 4. Why now / why us?
New semesters bring dozens of club recruitment fairs and workshops every week, yet no lightweight, student-run campus hub exists without noisy social feeds. As current university students and club members, we experience this coordination friction every week and can deliver a focused, deployable MVP within 9 weeks (and potentially extend it into EXE101).

## 5. First guess at the main user flow
1. Student or organizer opens Campus Event Hub and browses upcoming campus events (or searches/filters by category).
2. User signs up / signs in with their email and password.
3. An organizer creates a new event with title, category, location, date/time, description, and seat capacity (and can edit or delete only their own events).
4. Students open an event, view remaining seats, and click **RSVP** (or cancel RSVP), automatically updating the attendee count without exceeding capacity.

## 6. Risks and open questions
- **Low organizer adoption:** Clubs may keep posting only on Facebook unless publishing an event takes < 30 seconds.
- **Overbooking race conditions / duplicate RSVPs:** Need server-side unique `(eventId, userId)` and capacity checks inside the database layer.
- **Open question:** Should guests without an account be allowed to browse all public events, while requiring login only to create events or RSVP? (Initial answer: Yes, read-only browsing for Guests.)

