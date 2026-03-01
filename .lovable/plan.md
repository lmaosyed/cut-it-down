
# CutItDown — Dark & Techy URL Shortener UI

## Design Direction
Dark theme with neon/cyan accent colors, subtle glowing effects, monospace touches, and smooth animations. Think developer-tool aesthetic — sleek, fast, modern.

## Pages & Layout

### 1. Landing / Home Page
- Bold hero section with "CutItDown" branding and tagline (e.g., "Long URLs? Cut it down.")
- Large, centered URL input field with a glowing "Shorten" button
- After shortening: animated result card showing the short URL with one-click copy button
- Subtle background grid/dot pattern for a techy feel

### 2. Dashboard (authenticated users)
- Overview stats at the top: total links, total clicks, top-performing link
- Table/list of shortened URLs with columns: original URL, short URL, clicks, date created
- Each row has copy, edit, and delete actions
- Search/filter functionality

### 3. Analytics Page (per-link)
- Click count over time chart (using recharts)
- Referrer breakdown, device/browser stats if available
- Geographic data display (if available)

### 4. Auth Pages
- Login and Sign Up pages with dark-themed forms
- Clean, centered card layout with email/password fields

### 5. Navigation
- Top navbar with CutItDown logo/brand, nav links (Home, Dashboard), and login/profile button
- Mobile-responsive hamburger menu

## Color Palette
- Background: deep dark navy/charcoal
- Primary accent: cyan/electric blue glow
- Text: white and cool grays
- Success states: green neon
- Cards: slightly lighter dark with subtle borders

## Key UX Details
- Copy-to-clipboard with toast confirmation
- Loading states with skeleton/pulse animations
- Responsive design for mobile and desktop
- Smooth hover effects and micro-interactions on buttons and cards
