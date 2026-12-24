# The Toll

A cigarette tracker for someone trying to quit. Every cigarette prints a bill, and a friend gets an email about it.

**[Open the app](https://the-toll.vercel.app)**

![The Toll on a desktop: time since the last cigarette, today's danger level, the log button and the printed receipt](docs/screenshots/desktop.png)

## How it works

<table>
  <tr>
    <th width="33%">1. Log it</th>
    <th width="33%">2. Void it, or it counts</th>
    <th width="33%">3. See the day add up</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/phone.png" width="250" alt="Phone view with the receipt and the button I smoked one"></td>
    <td><img src="docs/screenshots/phone-void.png" width="250" alt="A new receipt printing, with a button to void it and a countdown to the email"></td>
    <td><img src="docs/screenshots/phone-critical.png" width="250" alt="Red danger lamps after 12 cigarettes in one day"></td>
  </tr>
  <tr valign="top">
    <td>One tap on <b>I smoked one</b> starts a new receipt.</td>
    <td>It takes 5 seconds to print. Until then you can void it. After that the email goes out.</td>
    <td>The danger meter counts today's cigarettes and starts again at midnight.</td>
  </tr>
</table>

*Screenshots use sample data.*

### What's on the receipt

- **This cigarette:** price, minutes of life and tar
- **Running total:** money burned, life lost and tar, since the first one you logged
- **Today's pace:** what today costs, and what a week, month and year like it would cost
- **The barcode:** one bar for each of your last 40 cigarettes. A wider bar means you waited longer before that one

### Danger meter

| Cigarettes today | What you see |
| --- | --- |
| 0 to 5 | Yellow lamps, one per cigarette |
| 6 to 10 | A critical level warning |
| 11 or more | Red lamps and the real count |

## Set up the email

<img src="docs/screenshots/phone-settings.png" width="250" align="right" alt="The email settings screen">

The app works without this. To have a friend told about every cigarette:

1. Create an account at [emailjs.com](https://www.emailjs.com) and connect your email.
2. Create a template using the fields below.
3. In the app, open settings at the top right. Add your friend's name and email, and paste in your Service ID, Template ID and public key.
4. Press **Send test email**. This sends a real message that reads like a logged cigarette, so use your own address as the friend's the first time.

| Template field | Value |
| --- | --- |
| To Email | `{{to_email}}` |
| CC Email | `{{cc_email}}` |
| Subject | anything, for example `Cigarette number {{count_today}} today` |
| Body | any of the variables below |

Variables: `{{to_name}}`, `{{message}}`, `{{count_today}}`, `{{ordinal_today}}`, `{{total_count}}`, `{{money_burned}}`, `{{minutes_lost}}`, `{{tar_display}}`, `{{session_date}}`

If you close the app before the 5 seconds are up, the email goes out the next time you open it.

<br clear="right">

## Your data

Your log and settings are saved in your browser. There is no account and no server, so clearing your browser data clears the log, and it doesn't sync between devices.

Once email is set up, each cigarette sends your friend its time, your counts and your totals through EmailJS.

## Run it locally

You need Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/Sarthak-Sahu-1409/The-Toll.git
cd The-Toll
npm install
npm run dev
```

`npm run build` makes a production build and `npm run preview` serves it.

### Make it yours

| To change | Edit |
| --- | --- |
| Price, currency, minutes and tar per cigarette, undo time, danger levels | `src/utils/constants.js` |
| Email messages, which mention the author by name | `src/utils/emailMessages.js` |
| Lines printed on the receipt | `src/components/ui/Receipt.jsx` |
| Colors and fonts | `src/index.css` |

The minutes and tar figures are rough estimates, not medical advice.

## Built with

React, Vite, Tailwind CSS, Zustand and EmailJS.

`src/components/canvas` holds a 3D ashtray from the first version. The app no longer loads it.
