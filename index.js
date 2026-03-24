const express=require('express')
const app=express()
//const fs = require('fs');


const HOST='127.0.0.1'
const PORT=3000

var url=require('url')
// middlewares
app.use(express.static('public/'))

app.use(express.json())

app.use(express.urlencoded({extended:true}))

// db connection config
const connection=require('./config/db')


// model config
const profileSchema=require('./model/profileSchema')


// multer config
const multer=require('multer')


// Returns a StorageEngine implementation configured to store files on the local file system.
const storage=multer.diskStorage({
     destination:'public/users',
     filename:(req,file,cb)=>{
        cb(null,Date.now()+"_"+file.originalname)
     }
})

const upload=multer({storage:storage})

app.get('/',(req,res)=>{
    res.render("signup.ejs")
})

// form handling

app.post('/saveform',upload.single('userProfile'),async(req,res)=>{
    try{

        // normal data
        // res.send(req.body)

        // file data
        // res.send(req.file)

        const{userName,userEmail,userPassword}=req.body
       // const userProfile=req.file?.filename;
       // const userProfile=req.file.filename?? "";

        const userProfile=req.file ? req.file.filename: "";


       const result=new profileSchema({userName,userEmail,userPassword,userProfile})
        await result.save()

     // return res.send("<h1>Profile Created Successfully......</h1>")
    
    // return res.redirect('/profiles')

    return res.send(`<script>
        alert("Profile Created Successfully..");
        window.location.href='/profiles'
        </script>`)

    }catch(err)
    {
        console.log("Internal Server Error"+err)
      return res.send("<h1>Internal Server Error...Failed to create</h1>")
        
    }
})

// Read Operation
app.get('/profiles',async(req,res)=>{
    try{

       const result=await profileSchema.find() 
     //  res.send(result)
         const obj={data:result}
    
       res.render('profiles.ejs',obj)
    }catch(err)
    {

    }
})

// delete

app.get('/delete/:id',async(req,res)=>{
    try{

        const id=req.params.id
        await profileSchema.findByIdAndDelete(id)
   
        res.redirect('/profiles')

        // for old image cleanup
        // const existingUser = await profileSchema.findById(id);

        // if(req.file && existingUser.userProfile){
        //     const fs = require('fs');
        //     fs.unlinkSync(`uploads/${existingUser.userProfile}`);
        // }
    }catch(err)
    {

    }
})

// edit

app.get('/edit/:id',async(req,res)=>{
    try{
        // const id=url.parse(req.url,true).query.id
         const id=req.params.id;
       // res.send("Edit Page"+id)

        const result=await profileSchema.findById(id)
        // res.send(result)

        const obj={data:result}

        res.render('edit.ejs',obj)
    }catch(err)
    {

    }
})

// edit

app.post('/updateform/:id',upload.single('userProfile'),async(req,res)=>{
    try{
        // id
         let id=req.params.id
       //  res.send(id)

       // req.body
      // res.send(req.body)

      // file
     //  res.send(req.file)

     const {userName,userEmail,userPassword}=req.body
   //  const userProfile=req.file.filename 
    
   if(!userName || !userEmail || !userPassword)
   {
     return res.send("All Fields Are required")
   }
   const updatedData={
    userName:userName,
    userEmail:userEmail,
    userPassword:userPassword
   }

   // file validation
   if(req.file)
   {
    if(req.file.filename)
    {
        updatedData.userProfile=req.file.filename
    }
   }
     await profileSchema.findByIdAndUpdate(id,updatedData)
    
     res.redirect('/profiles')
    }catch(err)
    {
     console.log("Internal Server Error..")
     res.send("Internal Server Error")
     console.log(err)
    }
})

app.listen(PORT,HOST,()=>{
    console.log(`Server is running up on http://${HOST}:${PORT}`)
})
