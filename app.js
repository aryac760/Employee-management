const express= require("express");
const employees = require("./data/employees");
require("dotenv").config();

const app= express();

app.set("view engine","ejs");

app.use(express.urlencoded({extended:true}));

app.get("/",(req,res)=>{
    res.render("home");
});

app.get("/employees",(req,res)=>{
    res.render("employees",{employees});
});

app.listen(process.env.PORT || 3000,()=>{
    console.log(`server running on port ${process.env.PORT || 3000}`);
});

