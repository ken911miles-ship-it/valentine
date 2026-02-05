# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (default: http://localhost:3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

This is a Valentine's card generator built with Next.js 16 App Router, React 19, and Tailwind CSS 4.

### Page Structure

- **`/` (app/page.tsx)**: Link generator page where users enter a name and generate a personalized Valentine link using URL-safe base64 encoding
- **`/valentine?to=<encoded>` (app/valentine/page.tsx)**: The Valentine card page that decodes the name from the URL and displays the interactive card

### Key Features

**Name Encoding Flow**: Names are encoded using URL-safe base64 (`btoa` with `+/=` replaced by `-_` and padding removed) on the home page and decoded on the valentine page.

**"No" Button Behavior**: The No button uses `onMouseEnter` (desktop) and `onTouchStart` (mobile) to randomly reposition itself within viewport boundaries, making it impossible to click.

**Audio**: Optional background music plays on first user interaction (click/touch) from `/public/music.mp3`.

### Styling

- Custom CSS classes defined in `app/globals.css` (`.valentine-card`, `.btn-yes`, `.btn-no`, `.floating-heart`, etc.)
- CSS variables for theme colors: `--pink-light`, `--pink-medium`, `--pink-dark`
- Google Fonts: Dancing_Script (decorative headings) and Quicksand (body text) loaded via `next/font/google`
- Animations: `float-up` for hearts, `card-entrance` for cards, `pulse` for buttons

### Customization Points

- **Messages**: Edit text in `app/valentine/page.tsx`
- **Colors**: Modify CSS variables in `app/globals.css`
- **Thank you GIF**: Change the Giphy URL in `app/valentine/page.tsx`
