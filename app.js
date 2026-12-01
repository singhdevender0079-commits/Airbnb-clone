require('dotenv').config()
let mongoose = require("mongoose");
let express = require("express");
let app = express();
let path = require("path");
let methodOverride = require("method-override");
const Listings = require("./models/listing.js");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter =require("./routes/review.js");
const userRouter=require("./routes/user.js");
const session=require("express-session");
const MongoStore = require("connect-mongo").default;
const flash=require("connect-flash");
const User=require("./models/User.js");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const secret=process.env.SECRET;
const db_url=process.env.MONGODB_ATLAS;

let port = 8080;
main()
    .then(() => {
        console.log("connected");
    })
    .catch((err) => {
        console.log(err);
    });
async function main() {
    await mongoose.connect(db_url);
}
//! Middlewares
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);

const store= MongoStore.create({
      mongoUrl: db_url,
crypto:{
     secret: "mysecretcode",
   
},
  touchAfter:24*3600
  });

store.on("error",()=>{
    console.log("error in mongo store" ,err);
});

const sessionOptions={
    store,
    secret: "mysecretcode",
    resave: false,
    saveUninitialized: true,
   cookie: {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true
    },
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
// use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));
// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
app.use((req, res, next) => {
    res.locals.succes = req.flash("succes");
    res.locals.error = req.flash("error");
    res.locals.curruser=req.user;
    next();
});



// app.get("/demouser",async (req,res)=>{
// let fakeuser=new User({
//     email:"abc@gmail.com",
//     username:"gabber"
// })
// let registerdUser=await User.register(fakeuser,"abc");
// res.send(registerdUser);
// });
//! Routs
app.get("/",(req,res)=>{
    res.render("/listings");
})


app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/",userRouter);
app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "This page does'nt exist"));
});
app.use((err, req, res, next) => {
    let { statusCode = 400, message = "Something went wrong!" } = err;
    res.status(statusCode).render("listings/error.ejs", { message });
});
app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}/listings/`);
});


// app.get("/testListing", async (req,res)=>{
//     let sampleListing=new Listings({
//         title:"My new villa",
//         description:"By the beach",
//         price:50000,
//         location:"Calangute , Goa",
//         country:"India"
//     })
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send(" test succesfull");
// });
// app.post("/listings", schemaValidate, wrapAsync(async (req, res) => {
//     // let {title,description,image,price,place,country}=req.body;
//     // if(! req.body.listing){
//     // throw new ExpressError(400,"Enter valid data");
//     // }
//     let newListing = new Listings(req.body.listing);
//     //  title:title,
//     //         description:description,
//     //         image:image,
//     //         price:price,
//     //          place:place,
//     //         country:country
//     // });
//     // if(!newListing.title){
//     //     throw new ExpressError(404,"title is required");
//     // }
//     // if(!newListing.description){
//     //     throw new ExpressError(404,"description is required");
//     // }
//     // if(!newListing.image){
//     //     throw new ExpressError(404,"image is required");
//     // }
//     // if(!newListing.location){
//     //     throw new ExpressError(404,"place is required");
//     // }
//     // if(!newListing.price){
//     //     throw new ExpressError(404,"price is required");
//     // }
//     // if(!newListing.country){
//     //     throw new ExpressError(404,"country is required");
//     // }
//     await newListing.save();
//     console.log("sample was saved");
//     res.redirect("/listings");
// }));