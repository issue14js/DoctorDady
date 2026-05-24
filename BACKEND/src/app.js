import express from 'express'
import reportRoute from './routes/report.route.js'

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

export default app