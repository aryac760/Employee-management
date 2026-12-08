const express= require("express");
const employees = require("./data/employees");
require("dotenv").config();

const app= express();

app.set("view engine","ejs");

app.use(express.urlencoded({extended:true}));

const methodOverride = require("method-override");

app.use(methodOverride("_method"));


app.get("/",(req,res)=>{
    res.render("home");
});

app.get("/employees",(req,res)=>{
    res.render("employees",{employees});
});

app.get("/employees/add", (req, res) => {
    res.render("addEmployee");
});

app.post("/employee/add",(req,res)=>{
    const newEmployee ={
        id: employees.length + 1,
        name: req.body.name,
        email:req.body.email,
        department:req.body.department

    };

    employees.push(newEmployee);

    res.redirect("/employees");
});
app.put("/employees/edit/:id",(req,res)=>{

    const id=Number(req.params.id);

    const employee=employees.find(emp => emp.id === id);

    if(employee) {
        employee.name=req.body.name,
        employee.email=req.body.email,
        employee.department=req.body.department;

        res.redirect("/employees");
    }else{
        res.status(404).send("Employee not found");
    }
});


app.listen(process.env.PORT || 3000,()=>{
    console.log(`server running on port ${process.env.PORT || 3000}`);
});

