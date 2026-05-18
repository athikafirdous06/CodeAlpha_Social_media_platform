# TwittOx – Twitter/Instagram-style Social Media App (MERN)

A college-level, fully runnable **MERN Stack** social media app (Twitter/Instagram-like) with:
- ✅ Signup / Login / Forgot Password (email token reset)
- ✅ Home Feed (posts)
- ✅ Create Post (text + photo/video upload)
- ✅ Like, Comment, Share (copy link)
- ✅ Follow / Followers / Following
- ✅ Notifications (likes, comments, follows)
- ✅ Messaging (DM conversations)
- ✅ User Profile (posts, followers, following)
- ✅ Search users

## Tech
- Frontend: React + Vite
- Backend: Node.js + Express
- DB: MongoDB (Mongoose)
- Auth: JWT + HttpOnly Cookie
- Uploads: Local `server/uploads` (photo/video)

---

## 1) Setup (Local)

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Environment variables
Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/twittox
JWT_SECRET=change_this_secret
CLIENT_URL=http://localhost:5173

# Forgot password email (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="TwittOx <your_email@gmail.com>"
```

> If you don't configure email, the reset link will be printed in the server console.

### Install & Run (2 terminals)

**Terminal 1**
```bash
cd server
npm install
npm run dev
```

**Terminal 2**
```bash
cd client
npm install
npm run dev
```

Open: `http://localhost:5173`

---

## 2) Notes
- Uploaded files are stored in `server/uploads/` and served at `/uploads/...`.
- Share button copies a direct post link like `/post/:id`.

---

## 3) Default Features Quick Test
1. Signup → login
2. Create post with image/video
3. Search users and follow
4. Like/comment a post → see notifications
5. Open Messages → start chat

---

## Folder Structure
```
twittox/
  server/
  client/
```
## output screen
<img width="1905" height="1010" alt="Screenshot 2026-05-18 184520" src="https://github.com/user-attachments/assets/e87ee5ab-68c7-4004-94f2-a03a505e1c38" />
<img width="1907" height="1008" alt="Screenshot 2026-05-18 184536" src="https://github.com/user-attachments/assets/2dfaa16c-908d-47d8-bf64-dba0bff4378f" />
<img width="1895" height="1011" alt="Screenshot 2026-05-18 184728" src="https://github.com/user-attachments/assets/b111c242-ac5b-4e9f-ae47-7371ce911f1b" />
<img width="1876" height="947" alt="Screenshot 2026-05-18 192250" src="https://github.com/user-attachments/assets/117e4e88-b259-44c9-93ae-d6b19d1b7252" />
