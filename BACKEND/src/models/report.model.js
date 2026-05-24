import mongoose from "mongoose"

const reportSchema = new mongoose.Schema({
    patientName: {type: String, required: true},
    age: {type: Number, required: true},
    hemoglobin: {type: Number, required: true},
    rbcCount: {type: Number, required: true},
    hct: {type: Number, required: true},
    mcv: {type: Number, required: true},
    mch: {type: Number, required: true},
    mchc: {type: Number, required: true},
    wbcCount: {type: Number, required: true},
    platelets: {type: Number, required: true},
}, {timestamps: true})  

const reportModel = mongoose.model("Report", reportSchema)


export default reportModel