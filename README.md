# Mansarovar Guest House

Website, booking requests and staff panel for Mansarovar Guest House, Chhedagad-12, Jajarkot.
Node.js, Express and MongoDB. No frontend framework.

## Run it

    npm install
    cp .env.example .env    # then fill in the values
    npm run dev             # http://localhost:3000 and /admin/

Use a separate database for local work. `MONGO_URI` in your `.env` may point at the live one.

## Where things are

| To change | Edit |
|---|---|
| Food menu, prices, notice at the top | Staff panel, Menu and prices tab |
| Phones, address, rooms, facilities | `content.js` |
| Page text | `src/pages.js` |
| Design | `src/style.css` |
| Booking form behaviour | `src/main.js` |
| Chat window, AI helper and its rules | `src/chat.js`, `lib/chat.js` |
| API and security | `server.js`, `models.js`, `lib/` |
| Staff panel | `admin/` |
| Photos | replace the file in `photos/`, then `npm run images` |

`dist/` is generated each time the server starts. Do not edit it.
Once the menu is saved in the staff panel, it replaces the one in `content.js`.
The Nepali heading font holds only the letters of the hotel's name. Other Nepali text uses the phone's own font.

More: [deployment](docs/DEPLOYMENT.md), [backup and problems](docs/OPERATIONS.md).

## Tests

    TEST_MONGO_URI=mongodb://127.0.0.1:27017/hotel-test npm test

The tests refuse any database that is not on your own computer. GitHub runs them on every push.
Use an empty test database each time, because one test logs in as the first admin.
