# Valentine Card Generator 💝

A cute Valentine's card generator that creates personalized links for your loved one!

## Features

- **Personalized Cards**: Enter a name and generate a unique link
- **Floating Hearts Animation**: Beautiful floating hearts in the background
- **Playful "No" Button**: The "No" button runs away when you try to click it!
- **Thank You Card**: Cute heart explosion GIF when they click "Yes"
- **Mobile Friendly**: Works on both desktop and mobile devices
- **Soft Pink & White Theme**: Elegant romantic design

## How to Use

1. **Run the development server:**
   ```bash
   npm run dev
   ```

2. **Open http://localhost:3000** in your browser

3. **Enter your girlfriend's name** and click "Generate Valentine Link"

4. **Copy the generated link** and send it to her!

5. When she opens the link, she'll see a beautiful Valentine's card with her name!

## Adding Background Music (Optional)

To add romantic background music:

1. Add an MP3 file named `music.mp3` to the `/public` folder
2. The music will play softly when the user first clicks on the page

## Deploying

Deploy to Vercel for free:

```bash
npm install -g vercel
vercel
```

Or deploy to any platform that supports Next.js.

## Customization

- **Colors**: Edit `app/globals.css` to change the color scheme
- **Messages**: Edit `app/valentine/page.tsx` to customize the messages
- **GIF**: Change the heart explosion GIF URL in `app/valentine/page.tsx`

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- TypeScript

---

Made with 💗 for Valentine's Day
