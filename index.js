require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")

const app = express()

app.use(cors())
app.use(express.json())

/* ==============================
   MONGODB CONNECTION
================================*/

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("MongoDB Connected")
})
.catch((err)=>{
    console.log(err)
})

/* ==============================
   BOOK SCHEMA
================================*/

const bookSchema = new mongoose.Schema({

    title:{
        type:String,
        required:true
    },

    author:{
        type:String,
        required:true
    },

    isbn:{
        type:String,
        required:true,
        unique:true
    },

    genre:{
        type:String,
        required:true
    },

    publisher:{
        type:String,
        required:true
    },

    publicationYear:{
        type:Number
    },

    totalCopies:{
        type:Number,
        required:true,
        min:1
    },

    availableCopies:{
        type:Number,
        required:true,
        min:0
    },

    shelfLocation:{
        type:String
    },

    bookType:{
        type:String,
        enum:["Reference","Circulating"],
        default:"Circulating"
    },

    status:{
        type:String,
        enum:["Available","Checked Out"],
        default:"Available"
    }

},{timestamps:true})

const Book = mongoose.model("Book",bookSchema)

/* ==============================
   ADD BOOK
================================*/

app.post("/books",async(req,res)=>{

    try{

        const book = new Book(req.body)

        const savedBook = await book.save()

        res.status(201).json(savedBook)

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   GET ALL BOOKS
================================*/

app.get("/books",async(req,res)=>{

    try{

        const books = await Book.find()

        res.status(200).json(books)

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   SEARCH BOOK
   IMPORTANT: MUST COME BEFORE /:id
================================*/

app.get("/books/search",async(req,res)=>{

    try{

        const title = req.query.title

        const books = await Book.find({
            title: { $regex:title , $options:"i" }
        })

        res.status(200).json(books)

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   GET BOOK BY ID
================================*/

app.get("/books/:id",async(req,res)=>{

    try{

        const book = await Book.findById(req.params.id)

        if(!book){
            return res.status(404).json({message:"Book not found"})
        }

        res.status(200).json(book)

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   UPDATE BOOK
================================*/

app.put("/books/:id",async(req,res)=>{

    try{

        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true}
        )

        if(!updatedBook){
            return res.status(404).json({message:"Book not found"})
        }

        res.status(200).json(updatedBook)

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   DELETE BOOK
================================*/

app.delete("/books/:id",async(req,res)=>{

    try{

        const deleted = await Book.findByIdAndDelete(req.params.id)

        if(!deleted){
            return res.status(404).json({message:"Book not found"})
        }

        res.status(200).json({message:"Book deleted successfully"})

    }catch(err){

        res.status(500).json({message:err.message})

    }

})


/* ==============================
   SERVER START
================================*/

const PORT = process.env.PORT || 5000

app.listen(PORT,()=>{

    console.log("Server running on port",PORT)

})