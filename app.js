const express= require("express");
const session = require("express-session");
const auth = require("./middleware/auth");
const fs = require("fs");

require("dotenv").config();

const app= express();
const logger = require("./middleware/logger");
const path = require("path");

const employeesFile = path.join(__dirname, "data", "employees.json");

const getEmployees = () => {
    return JSON.parse(fs.readFileSync(employeesFile, "utf8"));
};

const saveEmployees = (employees) => {
    fs.writeFileSync(employeesFile, JSON.stringify(employees, null, 2));
};


app.set("view engine","ejs");
app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({extended:true}));

app.use(session({
    secret: process.env.SESSION_SECRET|| "mysecretkey",
    resave: false,
    saveUninitialized: false
}));

const methodOverride = require("method-override");

app.use(methodOverride("_method"));

app.use(logger);

app.get("/login", (req, res) => {
    res.render("login");
});

app.post("/login", (req, res) => {

    const username = req.body.username;
    const password = req.body.password;

    if (username === "Arya" && password === "12345") {

        req.session.user = username;

       res.redirect("/dashboard");

    } else {
        res.send("Invalid username or password");
    }

});

app.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send("Unable to logout");
        }

        res.redirect("/login");
    });
});
app.get("/dashboard", auth, (req, res) => {
    res.render("dashboard");
});


app.get("/",auth,(req,res)=>{
    res.render("home");
});

app.get("/employees", auth, (req, res) => {
    const employees = getEmployees();
    res.render("employees", { employees });
});

app.get("/employees/add", (req, res) => {
    res.render("addEmployee");
});

app.post("/employees/add",(req,res)=>{
    const employees = getEmployees();

    const newEmployee ={
        id: employees.length + 1,
        name: req.body.name,
        email:req.body.email,
        department:req.body.department

    };

    employees.push(newEmployee);
    saveEmployees(employees);

    res.redirect("/employees");
});

app.get("/employees/edit/:id", (req, res) => {
      
    const employees = getEmployees();

    const id = Number(req.params.id);

    const employee = employees.find(emp => emp.id === id);

    if (employee) {
        res.render("editEmployee", { employee });
    } else {
        res.status(404).send("Employee not found");
    }

});
app.get("/employees/patch/:id", (req, res) => {
    const employees = getEmployees();
    const id = Number(req.params.id);
    console.log("id:",id)


    const employee = employees.find(emp => emp.id === id);

    if (employee) {
        res.render("patchEmployee", { employee });
    } else {
        res.status(404).send("Employee not found");
    }
});
app.put("/employees/edit/:id",(req,res)=>{

    const employees = getEmployees();


    const id=Number(req.params.id);
    
    const employee=employees.find(emp => emp.id === id);

    if(employee) {
        employee.name=req.body.name,
        employee.email=req.body.email,
        employee.department=req.body.department;

        saveEmployees(employees);
        res.redirect("/employees");
    }else{
        res.status(404).send("Employee not found");
    }
});
app.patch("/employees/edit/:id", (req, res) => {

    const employees = getEmployees();
    const id = Number(req.params.id);

    const employee = employees.find(emp => emp.id === id);

    if (employee) {

        if (req.body.name) {
            employee.name = req.body.name;
        }

        if (req.body.email) {
            employee.email = req.body.email;
        }

        if (req.body.department) {
            employee.department = req.body.department;
        }

        saveEmployees(employees);
        res.redirect("/employees");

    } else {
        res.status(404).send("Employee not found");
    }
});

app.delete("/employees/delete/:id", (req, res) => {

    const employees = getEmployees();
    const id = Number(req.params.id);

    const index = employees.findIndex(emp => emp.id === id);

    if (index !== -1) {
        employees.splice(index, 1);

        saveEmployees(employees);

        res.redirect("/employees");
    } else {
        res.status(404).send("Employee not found");
    }

});

app.use((req, res) => {
    res.status(404).send("Page Not Found");
});



app.listen(process.env.PORT || 3000,()=>{
    console.log(`server running on port ${process.env.PORT || 3000}`);
});

