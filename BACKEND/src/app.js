import express from 'express'
import reportRoute from './routes/report.route.js'
import webpush from "web-push";
import config from "./config/config.js";

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.set('view engine', 'ejs')
app.set('views', 'src/views')

// ROUTE FIXED
app.use('/api/reports', reportRoute)

app.get("/", (req,res)=>{
    res.render("index")
})

app.get('/previous-page',(req,res)=>{
    res.render("previous")
})



// VAPID keys generate karo: npx web-push generate-vapid-keys
webpush.setVapidDetails(
  "mailto:anshurock989@gmail.com",
  config.VAPID_PUBLIC_KEY,
  config.VAPID_PRIVATE_KEY
);

// Subscriptions store (production mein MongoDB mein save karo)
const subscriptions = [];

// Subscribe route
app.post("/push/subscribe", express.json(), (req, res) => {
  subscriptions.push(req.body);
  res.json({ ok: true });
});

// Notification bhejo (apne report ready route se call karo)
app.post("/push/send", express.json(), async (req, res) => {
  const payload = JSON.stringify({
    title: "Doctor Dady Pathology",
    body: req.body.message || "Aapki report taiyaar hai!",
    icon: "/icons/icon-192.png",
    url: req.body.url || "/",
  });

  await Promise.all(
    subscriptions.map((sub) =>
      webpush.sendNotification(sub, payload).catch(console.error)
    )
  );

  res.json({ sent: subscriptions.length });
});

// Offline fallback page
app.get("/offline", (req, res) => res.render("offline"));


export default app