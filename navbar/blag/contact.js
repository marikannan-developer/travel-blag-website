var text1=document.getElementById("input1")
var text2=document.getElementById("input2")
var text3=document.getElementById("input3")
var subbtn=document.getElementById("btn")
var contact1=document.getElementById("contact")


var arr=[

]


subbtn.addEventListener("click",function(e){
    e.preventDefault()

    var inputvalue1=text1.value
    var inputvalue2=text2.value
    var inputvalue3=text3.value
    // console.log("email: ",inputvalue1)
    // console.log("pass: ",inputvalue2)
    // console.log("textarea: ",inputvalue3)
    // arr.push("Name: ",inputvalue1
    //      +"Email: ",inputvalue2
    //      +"Textarea: ",inputvalue3)
    arr.push("Name:",inputvalue1 , "Email: ",inputvalue2 , "Textarea: ",inputvalue3)
    console.log(arr)  
    localStorage.setItem("USER IFO: ",JSON.stringify(arr))
    alert("Your submission successfull..")



})


//  loginbtn.addEventListener("click",function(){
//     var inputvalue1=text1.value
//     var inputvalue2=text2.value
//     console.log("Email:",inputvalue1)
//     console.log("Password:",inputvalue2)
//     arr.push("Email:",inputvalue1+"Password:",inputvalue2)
//     console.log(arr)
//     localStorage.setItem("mydata",JSON.stringify(arr))


    
// })