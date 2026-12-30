
document.getElementById("year").textContent = new Date().getFullYear();
function requestQuote(method){
 const currency=document.getElementById("currency").value;
 const message="Hello Motion Digital & Accounts Services. I would like to request a personalised quotation. My preferred currency is "+currency+". Please advise me on the next steps.";
 if(method==="whatsapp"){window.open("https://wa.me/263788915666?text="+encodeURIComponent(message),"_blank","noopener");}
 else{window.location.href="mailto:motionchips1@gmail.com?subject="+encodeURIComponent("Personalised Quotation Request")+"&body="+encodeURIComponent(message);}
}
