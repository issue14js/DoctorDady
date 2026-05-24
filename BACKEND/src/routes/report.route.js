import express from "express"
import { Router } from "express"
import {submitReport} from '../controllers/reports.controller.js'

const router = Router()

router.post("/submit", submitReport)


router.get("/", (req,res)=>{
    res.render("reports")
})

router.get("/animia-report", (req,res)=>{
    res.render("animia-report")
})

export default router