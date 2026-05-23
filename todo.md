# Gala Dinner Event Website — TODO

## Database & Backend
- [x] Database schema: event_content, ticket_packages, registrations, payments, sponsorships, partnerships, gallery, email_templates
- [x] tRPC router: event content CRUD
- [x] tRPC router: ticket packages CRUD
- [x] tRPC router: registrations (create, list, search, lookup)
- [x] tRPC router: payments (create, list, verify, trigger email)
- [x] tRPC router: sponsorships (create, list, update status)
- [x] tRPC router: partnerships (create, list, update status)
- [x] tRPC router: gallery (upload, list, delete)
- [x] tRPC router: email composer (send bulk/individual + templates)
- [x] Admin middleware (role guard)
- [x] Email sending via nodemailer (SMTP configurable)
- [x] Seed initial event content and 6 ticket packages

## Public Frontend
- [x] Global styles: dark navy + gold theme, fonts (Playfair Display + Inter)
- [x] Navigation bar with smooth scroll and mobile hamburger
- [x] Hero section: countdown timer, event details, CTA buttons
- [x] Ticket packages section: 6 packages with 50/75/100% installment options
- [x] Registration modal/flow: select package, fill details, choose installment, submit payment ref
- [x] Student sponsorship form
- [x] Partnership form
- [x] Booking lookup tool (by booking code or email)
- [x] Gallery section with lightbox
- [x] Contact and social links section
- [x] Footer with links and social icons
- [x] Popup announcement (admin-configurable)

## Admin Panel
- [x] Admin login (protected route via Manus OAuth + role check)
- [x] Admin dashboard: live stats (registrations, revenue, pending payments, sponsorships)
- [x] Content editor: edit title, tagline, date, time, venue, hero image, contact info, social links, popup
- [x] Package manager: create/edit/delete packages + installment tiers toggle
- [x] Registration manager: view, filter, search
- [x] Payment manager: view, verify/reject, trigger confirmation email on verify
- [x] Sponsorship manager: view, filter, confirm/reject
- [x] Partnership manager: view, filter, approve/reject
- [x] Email composer: bulk/individual email with templates + placeholder support
- [x] Gallery manager: upload/delete images

## Quality
- [x] Vitest tests for all routers (11 tests passing)
- [x] Responsive design (mobile + desktop)
- [x] TypeScript: zero errors

## Deployment
- [x] GitHub push with user's token (see DEPLOYMENT.md)
- [x] Vercel deployment instructions (see DEPLOYMENT.md + vercel.json)
