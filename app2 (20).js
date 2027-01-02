
const SUPABASE_URL="https://quvudoqvodezpwcveoos.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_hVLiFwo0TixpCC7qOYeYyA_ieaud3Ek";
const supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
  window.supabaseClient = supabaseClient;
const MDA_SITE_URL="https://motionchips1-lang.github.io/Motion-Digital-and-Accounts-Services/";

function showPortalForm(formName){
 const map={register:"registerBox",login:"loginBox",reset:"resetBox",newPassword:"newPasswordBox",dashboard:"dashboardBox",adminDashboard:"adminDashboardBox",serviceRequests:"serviceRequestsBox"};
 ["registerBox","loginBox","resetBox","newPasswordBox","dashboardBox","adminDashboardBox","serviceRequestsBox"].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display="none";});
 const selected=document.getElementById(map[formName]||"");
 if(!selected){console.error("Portal section not found:",formName);return;}
 selected.style.display="block";
 if(formName==="serviceRequests"||formName==="dashboard")loadMyServiceRequests();
 if(formName==="dashboard"){loadClientDocuments();loadClientQuotations();loadClientInvoices();}
 if(formName==="adminDashboard"){loadAdminDocuments();loadAdminQuotations();loadAdminInvoices();}
}
window.showPortalForm=showPortalForm;

// Service choices are filtered by the category selected in the client Service Request form.
const mdaServicesByCategory = {
 "Accounting & Finance": [
  "Bookkeeping and financial record keeping",
  "Bank and cash reconciliations",
  "Financial statements and reporting",
  "Accounts payable and receivable support",
  "Budget preparation and cash-flow planning",
  "Financial data entry and analysis",
  "Accounting system support",
  "Other Accounting & Finance service"
 ],
 "Business Support": [
  "Business plan preparation",
  "Business proposals and funding applications",
  "Company profiles and business descriptions",
  "Business feasibility studies",
  "Business model development",
  "Project proposals",
  "Business documentation support",
  "Other Business Support service"
 ],
 "CV & Career Services": [
  "Professional CV and résumé writing",
  "CV editing and improvement",
  "Cover letter preparation",
  "Job application assistance",
  "LinkedIn profile support",
  "Interview preparation",
  "Professional biography writing",
  "Other CV & Career service"
 ],
 "Digital Services": ["AutoCare Management ERP", "Bottle Store Management ERP", "Security Company Management ERP", "Hardware Store Management ERP", "Nursery & Seedling Management ERP", "Club & Society Management ERP", "Restaurant Management ERP", "School Management ERP", "ECD / Nursery Centre Management ERP", "Omnibus & Passenger Transport Management ERP", "Pharmacy Management ERP", "Boutique Management ERP", "Property & Tenant Placement Management ERP", "Car Wash Management ERP", "Automotive Spare Parts ERP", "Auto Garage & Workshop Management ERP", "Grocery Store Management ERP", "Security Operations & Guard Management ERP", "Hospital Management Information System ERP", "Welding & Fabrication ERP", "Church Management ERP", "Jewellery Store Management ERP", "ERP Software Development",
  "Website design and development",
  "Business website updates",
  "Digital business profiles",
  "Online forms and digital documents",
  "Basic digital business solutions",
  "Website content preparation",
  "Digital administration support",
  "Other Digital service"
 ],
 "Research & Academic Support": [
  "Research proposal support and formatting",
  "Thesis and dissertation support",
  "Research project support",
  "Secondary and tertiary assignment support",
  "Questionnaire preparation",
  "Data entry and cleaning",
  "Survey data analysis support",
  "Report editing and formatting",
  "Referencing and bibliography assistance",
  "Presentation preparation",
  "Other Research & Academic service"
 ],
 "Document Services": [
  "Typing and transcription",
  "Document editing and proofreading",
  "Word document formatting",
  "PDF editing and preparation",
  "PDF to Word conversion",
  "PDF merging, splitting and compression",
  "Excel spreadsheet preparation",
  "PowerPoint presentation design",
  "Business letters and reports",
  "Other Document service"
 ],
 "Payroll Services": [
  "Payroll preparation support",
  "Payroll calculations and schedules",
  "Payslip preparation",
  "Payroll records management",
  "Payroll reports",
  "Other Payroll service"
 ],
 "HR & Administration Services": [
  "Employee records administration",
  "HR documentation support",
  "Leave and attendance schedules",
  "Staff records and filing",
  "Administrative reports",
  "General office administration support",
  "Other HR & Administration service"
 ],
 "Business & Financial Consultancy": [
  "Business advisory support",
  "Financial planning assistance",
  "Budgeting and cost analysis",
  "Business performance analysis",
  "Investment proposal preparation",
  "Management reporting support",
  "Business growth planning",
  "Other Business & Financial Consultancy service"
 ]
};

const requestCategorySelect = document.getElementById("requestCategory");
const requestServiceSelect = document.getElementById("requestService");

function updateRequestServiceOptions() {
 const category = requestCategorySelect.value;
 requestServiceSelect.replaceChildren();
 const placeholder = document.createElement("option");
 placeholder.value = "";
 placeholder.textContent = category ? "Select the service you require" : "First select a service category";
 requestServiceSelect.appendChild(placeholder);
 const services = mdaServicesByCategory[category] || [];
 services.forEach(service => {
  const option = document.createElement("option");
  option.value = service;
  option.textContent = service;
  requestServiceSelect.appendChild(option);
 });
 requestServiceSelect.disabled = services.length === 0;
 requestServiceSelect.required = true;
}
requestCategorySelect.addEventListener("change", updateRequestServiceOptions);
document.getElementById("serviceRequestForm").addEventListener("reset", () => {
 setTimeout(updateRequestServiceOptions, 0);
});
updateRequestServiceOptions();

function setMessage(id,text){const el=document.getElementById(id);if(el)el.textContent=text;}

document.getElementById("profileForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("profileMessage");
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession();const user=sessionData?.session?.user;
 if(sessionError||!user){message.textContent="Please log in again to update your profile.";return;}
 const updates={full_name:document.getElementById("profileName").value.trim(),phone:document.getElementById("profilePhone").value.trim(),whatsapp:document.getElementById("profileWhatsapp").value.trim(),country:document.getElementById("profileCountry").value.trim(),address:document.getElementById("profileAddress").value.trim()};
 message.textContent="Saving your profile...";
 const {error}=await supabaseClient.from("profiles").update(updates).eq("id",user.id);
 if(error){message.textContent="Unable to save your profile: "+error.message;console.error(error);return;}
 document.getElementById("clientWelcome").textContent="Welcome, "+updates.full_name;message.textContent="Your profile has been updated successfully!";
});

document.getElementById("registerForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("registerMessage");
 const name=document.getElementById("regName").value.trim(),email=document.getElementById("regEmail").value.trim(),phone=document.getElementById("regPhone").value.trim(),whatsapp=document.getElementById("regWhatsapp").value.trim(),country=document.getElementById("regCountry").value.trim(),address=document.getElementById("regAddress").value.trim(),password=document.getElementById("regPassword").value,confirmPassword=document.getElementById("regConfirmPassword").value;
 if(password!==confirmPassword){message.textContent="Your passwords do not match.";return;}
 message.textContent="Creating your account...";
 const {error}=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:MDA_SITE_URL,data:{full_name:name,phone,whatsapp,country,address}}});
 if(error){message.textContent=error.message;return;}
 message.textContent="Registration submitted! Please check your email and click the verification link to activate your account.";this.reset();
});

document.getElementById("loginForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("loginMessage"),email=document.getElementById("loginEmail").value.trim(),password=document.getElementById("loginPassword").value;
 message.textContent="Signing in...";
 const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
 if(error){message.textContent=error.message;return;}await loadClientDashboard(data.user);
});

document.getElementById("resetForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("resetMessage"),email=document.getElementById("resetEmail").value.trim();
 message.textContent="Sending password reset email...";
 const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:MDA_SITE_URL});
 if(error){message.textContent=error.message;return;}
 message.textContent="If the account exists, a password reset email will be sent. Please check your inbox.";
});

let mdaPasswordRecoveryMode = (() => {
 const hashParams = new URLSearchParams(window.location.hash.replace(/^#/,""));
 const queryParams = new URLSearchParams(window.location.search);
 return hashParams.get("type") === "recovery" || queryParams.get("type") === "recovery";
})();

document.getElementById("newPasswordForm").addEventListener("submit",async function(e){
 e.preventDefault();
 const message=document.getElementById("newPasswordMessage");
 const button=document.getElementById("saveNewPasswordButton");
 const password=document.getElementById("newPassword").value;
 const confirmation=document.getElementById("confirmNewPassword").value;
 if(password.length<8){message.textContent="Your password must contain at least 8 characters.";return;}
 if(password!==confirmation){message.textContent="Your passwords do not match. Please try again.";return;}
 button.disabled=true;button.textContent="Saving password...";message.textContent="Updating your password...";
 const {error}=await supabaseClient.auth.updateUser({password});
 button.disabled=false;button.textContent="Save New Password";
 if(error){message.textContent="Unable to update your password: "+error.message;console.error("Password update failed:",error);return;}
 this.reset();
 mdaPasswordRecoveryMode=false;
 try{await supabaseClient.auth.signOut();}catch(signOutError){console.warn("Password changed, but sign-out could not be completed:",signOutError);}
 if(window.history&&window.history.replaceState){window.history.replaceState({},document.title,window.location.pathname);}
 showPortalForm("login");
 setMessage("loginMessage","Your password has been changed successfully. Please log in using your new password.");
});

document.getElementById("serviceRequestForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("requestMessage");message.textContent="Submitting your request...";
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession(),user=sessionData?.session?.user;
 if(sessionError||!user){message.textContent="Your session has expired. Please log in again.";return;}
 const request={client_id:user.id,service_category:document.getElementById("requestCategory").value,service_name:document.getElementById("requestService").value.trim(),description:document.getElementById("requestDescription").value.trim(),preferred_currency:document.getElementById("requestCurrency").value};
 const promo=document.getElementById("requestPromo")?.value.trim().toUpperCase();if(promo)request.promo_code=promo;
 const {error}=await supabaseClient.from("service_requests").insert([request]);
 if(error){message.textContent="Unable to submit request: "+error.message;console.error(error);return;}
 this.reset();message.textContent="Your service request has been submitted successfully!";await loadMyServiceRequests();
});

async function loadMyServiceRequests(){
 const list=document.getElementById("myRequestsList"),message=document.getElementById("historyMessage");if(!list||!message)return;
 list.textContent="Loading your requests...";message.textContent="";
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession(),user=sessionData?.session?.user;
 if(sessionError||!user){list.textContent="";message.textContent="Please log in again.";return;}
 const {data,error}=await supabaseClient.from("service_requests").select("id, service_category, service_name, preferred_currency, status, created_at").eq("client_id",user.id).order("created_at",{ascending:false});
 if(error){list.textContent="";message.textContent="Unable to load your requests: "+error.message;console.error(error);return;}
 list.textContent="";if(!data||data.length===0){list.textContent="You have not submitted any service requests yet.";return;}
 data.forEach(request=>{
  const card=document.createElement("div");card.style.cssText="border:1px solid #d5deea;border-radius:8px;padding:14px;margin:12px 0;background:#f7f9fc";
  [["Reference: ",request.id],["Service: ",request.service_name],["Category: ",request.service_category],["Currency: ",request.preferred_currency],["Status: ",request.status||"Submitted"],["Submitted: ",request.created_at?new Date(request.created_at).toLocaleString():"Date unavailable"]].forEach(([label,value])=>{const p=document.createElement("p");p.textContent=label+(value??"");card.appendChild(p);});
  list.appendChild(card);
 });
}

async function checkMdaAdmin(){
 const {data,error}=await supabaseClient.rpc("is_mda_admin");
 if(error){console.error("Administrator verification failed:",error);return false;}return data===true;
}

async function loadAdminDashboard(){
 const message=document.getElementById("adminMessage");message.textContent="Verifying administrator access...";
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession(),user=sessionData?.session?.user;
 if(sessionError||!user){message.textContent="Please log in again.";showPortalForm("login");return;}
 if(!(await checkMdaAdmin())){message.textContent="Administrator access denied.";showPortalForm("dashboard");return;}
 message.textContent="Loading administration dashboard...";
 const {data:clients,error:clientsError}=await supabaseClient.from("profiles").select("id, client_number, full_name, email, phone").order("created_at",{ascending:false});
 if(clientsError){message.textContent="Unable to load clients: "+clientsError.message;return;}
 const {data:requests,error:requestsError}=await supabaseClient.from("service_requests").select("*").order("created_at",{ascending:false});
 if(requestsError){message.textContent="Unable to load requests: "+requestsError.message;return;}
 document.getElementById("adminTotalClients").textContent=clients.length;document.getElementById("adminTotalRequests").textContent=requests.length;
 document.getElementById("adminPendingRequests").textContent=requests.filter(r=>["Submitted","Under Review","Awaiting Payment"].includes(r.status)).length;
 document.getElementById("adminWelcome").textContent="Welcome, MDA Administrator.";
 const clientsList=document.getElementById("adminClientsList");clientsList.textContent="";
 clients.forEach(client=>{const card=document.createElement("div");card.className="service-card";[["Name: ",client.full_name],["Client Number: ",client.client_number],["Email: ",client.email],["Phone: ",client.phone||"Not provided"]].forEach(([label,value])=>{const p=document.createElement("p");p.textContent=label+(value??"");card.appendChild(p);});clientsList.appendChild(card);});
 const requestsList=document.getElementById("adminRequestsList");requestsList.textContent="";
 const statuses=["Submitted","Under Review","Quotation Issued","Awaiting Payment","Payment Verified","In Progress","Completed","Delivered","Cancelled"];
 requests.forEach(request=>{
  const client=clients.find(c=>c.id===request.client_id),card=document.createElement("div");card.className="service-card";
  [["Reference: ",request.id],["Client: ",client?.full_name||"Unknown client"],["Service: ",request.service_name],["Category: ",request.service_category],["Description: ",request.description],["Preferred Currency: ",request.preferred_currency]].forEach(([label,value])=>{const p=document.createElement("p");p.textContent=label+(value??"");card.appendChild(p);});
  const label=document.createElement("label");label.textContent="Update Request Status";const select=document.createElement("select");
  statuses.forEach(status=>{const option=document.createElement("option");option.value=status;option.textContent=status;select.appendChild(option);});
  select.value=statuses.includes(request.status)?request.status:"Submitted";
  const save=document.createElement("button");save.className="btn btn-blue";save.type="button";save.textContent="Save Status";
  save.addEventListener("click",async()=>{save.disabled=true;save.textContent="Saving...";const {error}=await supabaseClient.from("service_requests").update({status:select.value}).eq("id",request.id);if(error){message.textContent="Unable to update status: "+error.message;save.disabled=false;save.textContent="Save Status";return;}message.textContent="Request status updated successfully.";save.disabled=false;save.textContent="Save Status";});
  card.append(label,select,save);requestsList.appendChild(card);
 });
 message.textContent="Dashboard loaded successfully.";
 await loadAdminQuotationRequests();await loadAdminQuotations();await loadAdminInvoices();await loadFinancialReports();
}

// ---------------- MDA QUOTATION MANAGEMENT ----------------
function mdaMoney(value,currency){
 const n=Number(value||0);return (currency||"USD")==="ZWG"?"ZWG "+n.toFixed(2):"USD "+n.toFixed(2);
}
  
// ---------------- MDA BRANDED PDF EXPORT ----------------

function mdaPdfText(doc, text, x, y, maxWidth, lineHeight = 5) {
    const lines = doc.splitTextToSize(String(text ?? ""), maxWidth);
    for (const line of lines) {
        if (y > 275) {
            doc.addPage();
            y = 20;
        }
        doc.text(line, x, y);
        y += lineHeight;
    }
    return y;
}

async function mdaPdfLogo() {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                canvas.getContext("2d").drawImage(img, 0, 0);
                resolve(canvas.toDataURL("image/png"));
            } catch (e) {
                resolve(null);
            }
        };
        img.onerror = () => resolve(null);
        img.src = "mda-logo.png";
    });
}


function mdaPdfHeader(doc, documentType, reference) {
    doc.setFillColor(9, 41, 87);
    doc.rect(0, 0, 210, 39, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("MOTION DIGITAL & ACCOUNTS SERVICES", 57, 13);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Your Business. Our Priority.", 57, 20);
    doc.text("WhatsApp: +263 788 915 666 | Tel: +263 789 978 466", 57, 27);
    doc.text("Email: motionchips1@gmail.com | Mutare, Zimbabwe", 57, 33);

    doc.setTextColor(9, 41, 87);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.text(documentType.toUpperCase(), 14, 51);

    doc.setFontSize(10);
    doc.text("Reference: " + (reference || "Not available"), 14, 59);

    doc.setDrawColor(245, 189, 40);
    doc.setLineWidth(1.2);
    doc.line(14, 64, 196, 64);
}

function mdaPdfFooter(doc) {
    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setDrawColor(245, 189, 40);
        doc.line(14, 284, 196, 284);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(90, 100, 115);
        doc.text("Motion Digital & Accounts Services | Confidential Client Document", 14, 290);
        doc.text("Page " + i + " of " + pages, 196, 290, { align: "right" });
    }
}

function mdaPdfSave(doc, filename) {
    mdaPdfFooter(doc);
    doc.save(filename.replace(/[^a-zA-Z0-9._-]/g, "_") + ".pdf");
}

async function downloadMdaQuotationPDF(quotationId) {
    try {
        if (!window.jspdf?.jsPDF) {
            alert("The PDF library has not loaded. Please refresh the page and try again.");
            return;
        }

        const { data: sessionData } = await supabaseClient.auth.getSession();
        const user = sessionData?.session?.user;
        if (!user) {
            alert("Please log in again to download this quotation.");
            return;
        }

        const { data: quote, error } = await supabaseClient
            .from("quotations")
            .select("id,quote_number,client_id,request_id,currency,subtotal,discount,total,deposit_required,balance_due,status,issue_date,expiry_date,notes,created_at")
            .eq("id", quotationId)
            .single();

        if (error || !quote) throw error || new Error("Quotation not found.");

        const isAdmin = await checkMdaAdmin();
        if (!isAdmin && quote.client_id !== user.id) {
            throw new Error("You are not authorised to download this quotation.");
        }

        const [profileResult, requestResult, itemsResult] = await Promise.all([
            supabaseClient.from("profiles")
                .select("full_name,email,phone,whatsapp,address,country,client_number")
                .eq("id", quote.client_id).single(),
            supabaseClient.from("service_requests")
                .select("service_name,service_category,description")
                .eq("id", quote.request_id).single(),
            supabaseClient.from("quotation_items")
                .select("description,quantity,unit_price,line_total")
                .eq("quotation_id", quote.id)
        ]);

        if (profileResult.error) throw profileResult.error;
        if (itemsResult.error) throw itemsResult.error;

        const profile = profileResult.data || {};
        const request = requestResult.data || {};
        const items = itemsResult.data || [];

        const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
        const logo = await mdaPdfLogo();

    mdaPdfHeader(doc, "Quotation", quote.quote_number);

if (logo) {
    doc.addImage(logo, "PNG", 14, 9, 38, 24);
}
        let y = 73;
        doc.setFontSize(10);
        doc.setTextColor(23, 36, 58);
        doc.setFont("helvetica", "bold");
        doc.text("CLIENT DETAILS", 14, y);
        y += 7;
        doc.setFont("helvetica", "normal");

        const clientLines = [
            "Client: " + (profile.full_name || "Client"),
            "Client Number: " + (profile.client_number || "Not available"),
            "Email: " + (profile.email || ""),
            "Phone: " + (profile.phone || ""),
            "Address: " + [profile.address, profile.country].filter(Boolean).join(", ")
        ];

        for (const line of clientLines) {
            y = mdaPdfText(doc, line, 14, y, 180);
        }

        y += 4;
        doc.setFont("helvetica", "bold");
        doc.text("QUOTATION DETAILS", 14, y);
        y += 7;
        doc.setFont("helvetica", "normal");

        y = mdaPdfText(doc, "Service: " + (request.service_name || request.service_category || "Service"), 14, y, 180);
        y = mdaPdfText(doc, "Status: " + (quote.status || "Not specified"), 14, y, 180);
        y = mdaPdfText(doc, "Issue date: " + (quote.issue_date || "Not specified"), 14, y, 180);
        y = mdaPdfText(doc, "Expiry date: " + (quote.expiry_date || "Not specified"), 14, y, 180);
        y += 5;

        doc.setFont("helvetica", "bold");
        doc.setFillColor(9, 41, 87);
        doc.setTextColor(255, 255, 255);
        doc.rect(14, y - 5, 182, 9, "F");
        doc.text("Description", 17, y + 1);
        doc.text("Qty", 125, y + 1, { align: "right" });
        doc.text("Unit Price", 158, y + 1, { align: "right" });
        doc.text("Total", 193, y + 1, { align: "right" });
        y += 11;

        doc.setTextColor(23, 36, 58);
        doc.setFont("helvetica", "normal");

        for (const item of items) {
            if (y > 265) {
                doc.addPage();
                y = 20;
            }
            const descriptionLines = doc.splitTextToSize(item.description || "", 100);
            const rowHeight = Math.max(7, descriptionLines.length * 5);
            doc.text(descriptionLines, 17, y);
            doc.text(String(item.quantity ?? 0), 125, y, { align: "right" });
            doc.text(mdaMoney(item.unit_price, quote.currency), 158, y, { align: "right" });
            doc.text(mdaMoney(item.line_total, quote.currency), 193, y, { align: "right" });
            y += rowHeight + 2;
            doc.setDrawColor(220, 226, 235);
            doc.line(14, y - 2, 196, y - 2);
        }

        y += 5;
        const totals = [
            ["Subtotal", quote.subtotal],
            ["Discount", quote.discount],
            ["Quotation Total", quote.total],
            ["50% Deposit Required", quote.deposit_required],
            ["Balance Due", quote.balance_due]
        ];

        for (const [label, value] of totals) {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.setFont("helvetica", label === "Quotation Total" ? "bold" : "normal");
            doc.text(label, 125, y);
            doc.text(mdaMoney(value, quote.currency), 193, y, { align: "right" });
            y += 7;
        }

        if (quote.notes) {
            y += 5;
            doc.setFont("helvetica", "bold");
            doc.text("NOTES / TERMS", 14, y);
            y += 6;
            doc.setFont("helvetica", "normal");
            y = mdaPdfText(doc, quote.notes, 14, y, 180);
        }

        y += 8;
        doc.setFont("helvetica", "bold");
        doc.text("Payment terms", 14, y);
        y += 6;
        doc.setFont("helvetica", "normal");
        mdaPdfText(doc, "A 50% deposit is required before work commences. The remaining balance is payable before final deliverables are released.", 14, y, 180);

        mdaPdfSave(doc, "MDA_Quotation_" + (quote.quote_number || quote.id));
    } catch (error) {
        console.error("Quotation PDF error:", error);
        alert("Unable to generate quotation PDF: " + (error.message || error));
    }
}

async function downloadMdaInvoicePDF(invoiceId) {
    try {
        if (!window.jspdf?.jsPDF) {
            alert("The PDF library has not loaded. Please refresh the page and try again.");
            return;
        }

        const { data: sessionData } = await supabaseClient.auth.getSession();
        const user = sessionData?.session?.user;
        if (!user) {
            alert("Please log in again to download this invoice.");
            return;
        }

        const { data: invoice, error } = await supabaseClient
            .from("invoices")
            .select("id,invoice_number,client_id,quotation_id,currency,subtotal,discount,total,status,issue_date,due_date,created_at")
            .eq("id", invoiceId)
            .single();

        if (error || !invoice) throw error || new Error("Invoice not found.");

        const isAdmin = await checkMdaAdmin();
        if (!isAdmin && invoice.client_id !== user.id) {
            throw new Error("You are not authorised to download this invoice.");
        }

        const [profileResult, paymentsResult, quoteResult] = await Promise.all([
            supabaseClient.from("profiles")
                .select("full_name,email,phone,address,country,client_number")
                .eq("id", invoice.client_id).single(),
            supabaseClient.from("payments")
                .select("amount,currency,payment_method,payment_reference,status,created_at,verified_at")
                .eq("invoice_id", invoice.id).order("created_at", { ascending: true }),
            supabaseClient.from("quotations")
                .select("id,request_id,deposit_required")
                .eq("id", invoice.quotation_id).maybeSingle()
        ]);

        if (profileResult.error) throw profileResult.error;
        if (paymentsResult.error) throw paymentsResult.error;

        const profile = profileResult.data || {};
        const payments = paymentsResult.data || [];
        const quote = quoteResult.data || {};
        let items = [];
        let request = {};

        if (invoice.quotation_id) {
            const [itemsResult, requestResult] = await Promise.all([
                supabaseClient.from("quotation_items")
                    .select("description,quantity,unit_price,line_total")
                    .eq("quotation_id", invoice.quotation_id),
                quote.request_id
                    ? supabaseClient.from("service_requests")
                        .select("service_name,service_category")
                        .eq("id", quote.request_id).maybeSingle()
                    : Promise.resolve({ data: null, error: null })
            ]);
            if (itemsResult.error) throw itemsResult.error;
            items = itemsResult.data || [];
            request = requestResult.data || {};
        }

        const verified = payments
            .filter(p => p.status === "Verified")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const pending = payments
            .filter(p => p.status === "Pending Verification")
            .reduce((sum, p) => sum + Number(p.amount || 0), 0);
        const outstanding = Math.max(0, Number(invoice.total || 0) - verified);

        const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
        const logo = await mdaPdfLogo();

        mdaPdfHeader(doc, "Invoice", invoice.invoice_number);

if (logo) {
    doc.addImage(logo, "PNG", 14, 9, 38, 24);
}
        let y = 73;
        doc.setFontSize(10);
        doc.setTextColor(23, 36, 58);
        doc.setFont("helvetica", "bold");
        doc.text("CLIENT DETAILS", 14, y);
        y += 7;
        doc.setFont("helvetica", "normal");

        const clientLines = [
            "Client: " + (profile.full_name || "Client"),
            "Client Number: " + (profile.client_number || "Not available"),
            "Email: " + (profile.email || ""),
            "Phone: " + (profile.phone || ""),
            "Address: " + [profile.address, profile.country].filter(Boolean).join(", ")
        ];
        for (const line of clientLines) {
            y = mdaPdfText(doc, line, 14, y, 180);
        }

        y += 4;
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE DETAILS", 14, y);
        y += 7;
        doc.setFont("helvetica", "normal");
        y = mdaPdfText(doc, "Service: " + (request.service_name || request.service_category || "Professional services"), 14, y, 180);
        y = mdaPdfText(doc, "Issue date: " + (invoice.issue_date || "Not specified"), 14, y, 180);
        y = mdaPdfText(doc, "Due date: " + (invoice.due_date || "Not specified"), 14, y, 180);
        y = mdaPdfText(doc, "Invoice status: " + (invoice.status || "Not specified"), 14, y, 180);
        y += 5;

        doc.setFont("helvetica", "bold");
        doc.setFillColor(9, 41, 87);
        doc.setTextColor(255, 255, 255);
        doc.rect(14, y - 5, 182, 9, "F");
        doc.text("Description", 17, y + 1);
        doc.text("Qty", 125, y + 1, { align: "right" });
        doc.text("Unit Price", 158, y + 1, { align: "right" });
        doc.text("Total", 193, y + 1, { align: "right" });
        y += 11;

        doc.setTextColor(23, 36, 58);
        doc.setFont("helvetica", "normal");

        if (items.length) {
            for (const item of items) {
                if (y > 265) {
                    doc.addPage();
                    y = 20;
                }
                const lines = doc.splitTextToSize(item.description || "", 100);
                doc.text(lines, 17, y);
                doc.text(String(item.quantity ?? 0), 125, y, { align: "right" });
                doc.text(mdaMoney(item.unit_price, invoice.currency), 158, y, { align: "right" });
                doc.text(mdaMoney(item.line_total, invoice.currency), 193, y, { align: "right" });
                y += Math.max(7, lines.length * 5) + 2;
                doc.setDrawColor(220, 226, 235);
                doc.line(14, y - 2, 196, y - 2);
            }
        } else {
            y = mdaPdfText(doc, "Professional services as agreed.", 17, y, 175);
        }

        y += 5;
        const totals = [
            ["Subtotal", invoice.subtotal],
            ["Discount", invoice.discount],
            ["Invoice Total", invoice.total],
            ["Deposit Required", quote.deposit_required ?? Number(invoice.total || 0) * 0.5],
            ["Verified Payments", verified],
            ["Pending Verification", pending],
            ["Outstanding Balance", outstanding]
        ];

        for (const [label, value] of totals) {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.setFont("helvetica", label === "Outstanding Balance" ? "bold" : "normal");
            doc.text(label, 125, y);
            doc.text(mdaMoney(value, invoice.currency), 193, y, { align: "right" });
            y += 7;
        }

        y += 6;
        doc.setFont("helvetica", "bold");
        doc.text("PAYMENT HISTORY", 14, y);
        y += 7;
        doc.setFont("helvetica", "normal");

        if (!payments.length) {
            y = mdaPdfText(doc, "No payments have been submitted.", 14, y, 180);
        } else {
            for (const payment of payments) {
                if (y > 270) {
                    doc.addPage();
                    y = 20;
                }
                const details = (payment.created_at ? new Date(payment.created_at).toLocaleDateString() : "Date unavailable")
                    + " | " + mdaMoney(payment.amount, payment.currency || invoice.currency)
                    + " | " + (payment.payment_method || "Method not specified")
                    + " | " + (payment.status || "Unknown status")
                    + (payment.payment_reference ? " | Ref: " + payment.payment_reference : "");
                y = mdaPdfText(doc, details, 14, y, 180);
            }
        }

        y += 8;
        doc.setFont("helvetica", "normal");
        mdaPdfText(doc, "Thank you for choosing Motion Digital & Accounts Services.", 14, y, 180);

        mdaPdfSave(doc, "MDA_Invoice_" + (invoice.invoice_number || invoice.id));
    } catch (error) {
        console.error("Invoice PDF error:", error);
        alert("Unable to generate invoice PDF: " + (error.message || error));
    }
}

function addAdminQuoteItem(description="",quantity="1",unitPrice=""){
 const host=document.getElementById("adminQuoteItems");if(!host)return;
 if(host.children.length>=40){setMessage("adminQuotationMessage","A quotation can contain no more than 40 items.");return;}
 const row=document.createElement("div");row.className="quote-item-row";
 const desc=document.createElement("input");desc.type="text";desc.placeholder="Item / service description";desc.setAttribute("aria-label","Item description");desc.required=true;desc.value=description;
 const qty=document.createElement("input");qty.type="number";qty.min="0.000001";qty.max="100000";qty.step="any";qty.placeholder="Quantity";qty.setAttribute("aria-label","Quantity");qty.required=true;qty.value=quantity;
 const price=document.createElement("input");price.type="number";price.min="0";price.max="100000000";price.step="0.01";price.placeholder="Unit price";price.setAttribute("aria-label","Unit price");price.required=true;price.value=unitPrice;
 const remove=document.createElement("button");remove.type="button";remove.className="btn";remove.textContent="Remove";remove.addEventListener("click",()=>{row.remove();if(!host.children.length)addAdminQuoteItem();updateAdminQuotePreview();});
 [desc,qty,price].forEach(el=>el.addEventListener("input",updateAdminQuotePreview));row.append(desc,qty,price,remove);host.appendChild(row);updateAdminQuotePreview();
}
function getAdminQuoteItems(){
 return [...document.querySelectorAll("#adminQuoteItems .quote-item-row")].map(row=>({description:row.children[0].value.trim(),quantity:Number(row.children[1].value),unit_price:Number(row.children[2].value)}));
}
function updateAdminQuotePreview(){
 const currency=document.getElementById("adminQuoteCurrency")?.value||"USD",items=getAdminQuoteItems();
 const subtotal=items.reduce((sum,item)=>sum+(Number.isFinite(item.quantity)&&Number.isFinite(item.unit_price)?Math.round(item.quantity*item.unit_price*100)/100:0),0);
 const discount=Math.max(0,Number(document.getElementById("adminQuoteDiscount")?.value||0)),total=Math.max(0,subtotal-discount),deposit=Math.round(total*.5*100)/100,balance=total-deposit;
 const values={adminQuoteSubtotal:subtotal,adminQuoteDiscountDisplay:discount,adminQuoteTotal:total,adminQuoteDeposit:deposit,adminQuoteBalance:balance};
 Object.entries(values).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=mdaMoney(value,currency);});
}
async function loadAdminQuotationRequests(){
 const select=document.getElementById("adminQuoteRequest");if(!select)return;
 const {data:requests,error}=await supabaseClient.from("service_requests").select("id,client_id,service_name,service_category,status,preferred_currency,created_at").order("created_at",{ascending:false});
 if(error){setMessage("adminQuotationMessage","Unable to load service requests: "+error.message);return;}
 const {data:clients,error:clientError}=await supabaseClient.from("profiles").select("id,full_name,client_number");
 if(clientError){setMessage("adminQuotationMessage","Unable to load clients: "+clientError.message);return;}
 select.replaceChildren(new Option("Select a service request",""));
 (requests||[]).filter(r=>r.status!=="Cancelled").forEach(r=>{const client=(clients||[]).find(c=>c.id===r.client_id);const label=(client?.full_name||"Client")+" — "+(client?.client_number||"")+" — "+(r.service_name||r.service_category||"Service")+" ("+(r.status||"Submitted")+")";select.add(new Option(label,r.id));});
 select.onchange=()=>{const r=(requests||[]).find(x=>x.id===select.value);if(r&&["USD","ZWG"].includes(r.preferred_currency))document.getElementById("adminQuoteCurrency").value=r.preferred_currency;updateAdminQuotePreview();};
}
document.getElementById("addQuoteItemButton").addEventListener("click",()=>addAdminQuoteItem());
document.getElementById("adminQuoteCurrency").addEventListener("change",updateAdminQuotePreview);
document.getElementById("adminQuoteDiscount").addEventListener("input",updateAdminQuotePreview);
addAdminQuoteItem();
document.getElementById("adminQuotationForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("adminQuotationMessage"),button=document.getElementById("saveAdminQuotationButton");
 if(!(await checkMdaAdmin())){message.textContent="Administrator access required.";return;}
 const requestId=document.getElementById("adminQuoteRequest").value,currency=document.getElementById("adminQuoteCurrency").value,items=getAdminQuoteItems(),discount=Number(document.getElementById("adminQuoteDiscount").value||0);
 if(!requestId){message.textContent="Select a client service request.";return;}
 if(!items.length||items.length>40){message.textContent="Add between 1 and 40 quotation items.";return;}
 for(let i=0;i<items.length;i++){const x=items[i];if(!x.description||!Number.isFinite(x.quantity)||x.quantity<=0||x.quantity>100000||!Number.isFinite(x.unit_price)||x.unit_price<0||x.unit_price>100000000){message.textContent="Check item "+(i+1)+": description, quantity and unit price must be valid.";return;}}
 const subtotal=items.reduce((sum,x)=>sum+Math.round(x.quantity*x.unit_price*100)/100,0);if(!Number.isFinite(discount)||discount<0||discount>subtotal){message.textContent="Discount must be zero or more and cannot exceed the subtotal.";return;}
 const expiry=document.getElementById("adminQuoteExpiry").value||null,notes=document.getElementById("adminQuoteNotes").value.trim()||null;
 button.disabled=true;button.textContent="Saving Draft...";message.textContent="Creating quotation...";
 const {data,error}=await supabaseClient.rpc("mda_admin_create_quotation",{p_request_id:requestId,p_currency:currency,p_items:items,p_discount:discount,p_notes:notes,p_expiry_date:expiry});
 if(error){message.textContent="Unable to create quotation: "+error.message;button.disabled=false;button.textContent="Save Quotation as Draft";return;}
 const quotationId=typeof data==="string"?data:(data?.id||data?.quotation_id||data?.mda_admin_create_quotation||null);
 message.textContent="Quotation saved as Draft."+(quotationId?" Reference: "+quotationId:" Please refresh the quotation list.");
 this.reset();document.getElementById("adminQuoteItems").replaceChildren();addAdminQuoteItem();document.getElementById("adminQuoteDiscount").value="0";updateAdminQuotePreview();button.disabled=false;button.textContent="Save Quotation as Draft";
 await loadAdminQuotations();
});
async function loadAdminQuotations(){
 const list=document.getElementById("adminQuotationsList");if(!list)return;
 if(!(await checkMdaAdmin())){list.textContent="Administrator access required.";return;}
 list.textContent="Loading quotations...";
 const {data:quotes,error}=await supabaseClient.from("quotations").select("id,quote_number,client_id,request_id,currency,subtotal,discount,total,deposit_required,balance_due,status,issue_date,expiry_date,notes,created_at").order("created_at",{ascending:false});
 if(error){list.textContent="Unable to load quotations: "+error.message;return;}
 const {data:clients}=await supabaseClient.from("profiles").select("id,full_name,client_number");
 const {data:requests}=await supabaseClient.from("service_requests").select("id,service_name,service_category");
 list.replaceChildren();if(!quotes?.length){list.textContent="No quotations have been created yet.";return;}
 for(const q of quotes){const card=document.createElement("div");card.className="quote-card";const title=document.createElement("h4");title.textContent=(q.quote_number||"Quotation")+" — "+(q.status||"Unknown status");card.appendChild(title);
 const client=(clients||[]).find(c=>c.id===q.client_id),request=(requests||[]).find(r=>r.id===q.request_id);
 [["Client: ",client?.full_name||"Unknown"],["Service: ",request?.service_name||request?.service_category||"Service request"],["Total: ",mdaMoney(q.total,q.currency)],["Deposit (50%): ",mdaMoney(q.deposit_required,q.currency)],["Balance: ",mdaMoney(q.balance_due,q.currency)],["Expiry: ",q.expiry_date||"Not specified"],["Notes: ",q.notes||"—"]].forEach(([k,v])=>{const p=document.createElement("p");p.textContent=k+v;card.appendChild(p);});
 const actions=document.createElement("div");actions.className="quote-actions";
                        const pdfButton=document.createElement("button");
pdfButton.type="button";
pdfButton.className="btn btn-blue";
pdfButton.textContent="Download Quotation PDF";
pdfButton.addEventListener("click",()=>downloadMdaQuotationPDF(q.id));
actions.appendChild(pdfButton);
 if(q.status==="Draft"){const issue=document.createElement("button");issue.type="button";issue.className="btn btn-blue";issue.textContent="Issue Quotation";issue.addEventListener("click",async()=>{issue.disabled=true;const {error}=await supabaseClient.rpc("mda_admin_issue_quotation",{p_quotation_id:q.id});if(error){setMessage("adminQuotationMessage","Unable to issue quotation: "+error.message);issue.disabled=false;return;}setMessage("adminQuotationMessage","Quotation issued successfully.");await loadAdminQuotations();});actions.appendChild(issue);}
 if(q.status==="Accepted"){const invoiceButton=document.createElement("button");invoiceButton.type="button";invoiceButton.className="btn";invoiceButton.textContent="Create Invoice";invoiceButton.addEventListener("click",async()=>{invoiceButton.disabled=true;invoiceButton.textContent="Creating...";const {data,error}=await supabaseClient.rpc("mda_admin_create_invoice",{p_quotation_id:q.id});if(error){setMessage("adminQuotationMessage","Unable to create invoice: "+error.message);invoiceButton.disabled=false;invoiceButton.textContent="Create Invoice";return;}setMessage("adminQuotationMessage","Invoice created successfully."+(data?" Reference: "+(typeof data==="string"?data:JSON.stringify(data)):""));invoiceButton.textContent="Invoice Created";await loadAdminInvoices();});actions.appendChild(invoiceButton);}
 if(actions.children.length)card.appendChild(actions);list.appendChild(card);
 }
 setMessage("adminQuotationMessage","Quotation list loaded.");
}
// ---------------- MDA INVOICE & PAYMENT MANAGEMENT ----------------
async function loadAdminInvoices(){
 const list=document.getElementById("adminInvoicesList");
 const message=document.getElementById("adminInvoiceMessage");
 if(!list)return;
 if(!(await checkMdaAdmin())){list.textContent="Administrator access required.";if(message)message.textContent="";return;}
 list.textContent="Loading invoices and payment records...";if(message)message.textContent="";
 const [invoiceResult,paymentResult,clientResult,quoteResult]=await Promise.all([
  supabaseClient.from("invoices").select("id,invoice_number,client_id,quotation_id,currency,subtotal,discount,total,status,issue_date,due_date,created_at").order("created_at",{ascending:false}),
  supabaseClient.from("payments").select("id,invoice_id,client_id,amount,currency,payment_method,payment_reference,status,verified_by,verified_at,created_at").order("created_at",{ascending:false}),
  supabaseClient.from("profiles").select("id,full_name,client_number"),
  supabaseClient.from("quotations").select("id,deposit_required,request_id")
 ]);
 if(invoiceResult.error){list.textContent="Unable to load invoices: "+invoiceResult.error.message;return;}
 if(paymentResult.error){list.textContent="Unable to load payment records: "+paymentResult.error.message;return;}
 if(clientResult.error){list.textContent="Unable to load client details: "+clientResult.error.message;return;}
 if(quoteResult.error){list.textContent="Unable to load quotation details: "+quoteResult.error.message;return;}
 const invoices=invoiceResult.data||[],payments=paymentResult.data||[],clients=clientResult.data||[],quotes=quoteResult.data||[];
 list.replaceChildren();
 if(!invoices.length){list.textContent="No invoices have been created yet. Create an invoice from an accepted quotation.";if(message)message.textContent="Invoice list loaded.";return;}
 for(const inv of invoices){
  const card=document.createElement("article");card.className="invoice-card";
  const heading=document.createElement("h4");heading.textContent=(inv.invoice_number||"Invoice")+" — "+(inv.status||"Unknown status");card.appendChild(heading);
   const pdfButton=document.createElement("button");
pdfButton.type="button";
pdfButton.className="btn btn-blue";
pdfButton.textContent="Download Invoice PDF";
pdfButton.addEventListener("click",()=>downloadMdaInvoicePDF(inv.id));
card.appendChild(pdfButton);
  const client=clients.find(c=>c.id===inv.client_id),quote=quotes.find(q=>q.id===inv.quotation_id);
  const invoicePayments=payments.filter(p=>p.invoice_id===inv.id);
  const verified=invoicePayments.filter(p=>p.status==="Verified").reduce((sum,p)=>sum+Number(p.amount||0),0);
  const pending=invoicePayments.filter(p=>p.status==="Pending Verification").reduce((sum,p)=>sum+Number(p.amount||0),0);
  const outstanding=Math.max(0,Number(inv.total||0)-verified);
  const fields=[
   ["Client: ",(client?.full_name||"Unknown client")+(client?.client_number?" ("+client.client_number+")":"")],
   ["Issue date: ",inv.issue_date||"Not available"],
   ["Due date: ",inv.due_date||"Not specified"],
   ["Subtotal: ",mdaMoney(inv.subtotal,inv.currency)],
   ["Discount: ",mdaMoney(inv.discount,inv.currency)],
   ["Invoice total: ",mdaMoney(inv.total,inv.currency)],
   ["Deposit required: ",quote?mdaMoney(quote.deposit_required,inv.currency):"Not available"],
   ["Verified payments: ",mdaMoney(verified,inv.currency)],
   ["Pending verification: ",mdaMoney(pending,inv.currency)],
   ["Outstanding balance: ",mdaMoney(outstanding,inv.currency)]
  ];
  fields.forEach(([label,value])=>{const p=document.createElement("p");p.textContent=label+value;card.appendChild(p);});
  const summary=document.createElement("div");summary.className="invoice-summary";
  const summaryText=document.createElement("strong");summaryText.textContent="Payment status: "+(inv.status||"Unknown")+(pending>0?" • Payments awaiting review":"");summary.appendChild(summaryText);card.appendChild(summary);
  const paymentHeading=document.createElement("h5");paymentHeading.textContent="Payment records ("+invoicePayments.length+")";card.appendChild(paymentHeading);
  if(!invoicePayments.length){const empty=document.createElement("p");empty.textContent="No payment submissions have been recorded for this invoice.";card.appendChild(empty);}
  for(const payment of invoicePayments){
   const entry=document.createElement("div");entry.className="payment-entry";
   const p1=document.createElement("p");p1.textContent="Amount: "+mdaMoney(payment.amount,payment.currency||inv.currency)+" | Status: "+(payment.status||"Unknown");entry.appendChild(p1);
   const p2=document.createElement("p");p2.textContent="Method: "+(payment.payment_method||"Not specified")+" | Reference: "+(payment.payment_reference||"Not supplied");entry.appendChild(p2);
   const p3=document.createElement("p");p3.textContent="Submitted: "+(payment.created_at?new Date(payment.created_at).toLocaleString():"Unknown")+(payment.verified_at?" | Reviewed: "+new Date(payment.verified_at).toLocaleString():"");entry.appendChild(p3);
   mdaAddReceiptButton(entry,payment);
   const actions=document.createElement("div");actions.className="invoice-actions";
   [["Verify Payment","Verified"],["Reject Payment","Rejected"]].forEach(([label,decision])=>{
    const button=document.createElement("button");button.type="button";button.className=decision==="Verified"?"btn btn-blue":"btn";button.textContent=label;
    button.addEventListener("click",async()=>{
     if(!confirm("Are you sure you want to "+decision.toLowerCase()+" this payment?"))return;
     button.disabled=true;button.textContent="Saving...";
     const {error}=await supabaseClient.rpc("mda_admin_review_payment",{p_payment_id:payment.id,p_decision:decision});
     if(error){if(message)message.textContent="Unable to "+decision.toLowerCase()+" payment: "+error.message;button.disabled=false;button.textContent=label;return;}
     if(message)message.textContent="Payment "+decision.toLowerCase()+" successfully. Invoice balances and status have been refreshed.";
     await loadAdminInvoices();
    });actions.appendChild(button);
   });
   entry.appendChild(actions);
   card.appendChild(entry);
  }
  list.appendChild(card);
 }
 if(message)message.textContent="Loaded "+invoices.length+" invoice(s) and "+payments.length+" payment record(s).";
}
window.loadAdminInvoices=loadAdminInvoices;

async function loadClientInvoices(){
 const list=document.getElementById("clientInvoicesList"),message=document.getElementById("clientInvoicesMessage");
 if(!list||!message)return;
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession();
 const user=sessionData?.session?.user;
 if(sessionError||!user){list.textContent="Please log in again.";return;}
 list.textContent="Loading your invoices...";message.textContent="";
 const [invoiceResult,paymentResult,quoteResult]=await Promise.all([
  supabaseClient.from("invoices").select("id,invoice_number,quotation_id,currency,subtotal,discount,total,status,issue_date,due_date,created_at").eq("client_id",user.id).order("created_at",{ascending:false}),
  supabaseClient.from("payments").select("id,invoice_id,amount,currency,payment_method,payment_reference,status,created_at,verified_at").eq("client_id",user.id).order("created_at",{ascending:false}),
  supabaseClient.from("quotations").select("id,deposit_required,request_id").eq("client_id",user.id)
 ]);
 if(invoiceResult.error){list.textContent="Unable to load your invoices: "+invoiceResult.error.message;return;}
 if(paymentResult.error){list.textContent="Unable to load your payment records: "+paymentResult.error.message;return;}
 if(quoteResult.error){list.textContent="Unable to load quotation details: "+quoteResult.error.message;return;}
 const invoices=invoiceResult.data||[],payments=paymentResult.data||[],quotes=quoteResult.data||[];
 list.replaceChildren();
 if(!invoices.length){list.textContent="You do not have any invoices yet. An invoice will appear here after MDA issues one for an accepted quotation.";return;}
 for(const inv of invoices){
  const card=document.createElement("article");card.className="invoice-card";
  const heading=document.createElement("h4");heading.textContent=(inv.invoice_number||"Invoice")+" — "+(inv.status||"Unknown status");card.appendChild(heading);
   const pdfButton=document.createElement("button");
pdfButton.type="button";
pdfButton.className="btn btn-blue";
pdfButton.textContent="Download Invoice PDF";
pdfButton.addEventListener("click",()=>downloadMdaInvoicePDF(inv.id));
card.appendChild(pdfButton);
  const relatedPayments=payments.filter(p=>p.invoice_id===inv.id);
  const verified=relatedPayments.filter(p=>p.status==="Verified").reduce((sum,p)=>sum+Number(p.amount||0),0);
  const pending=relatedPayments.filter(p=>p.status==="Pending Verification").reduce((sum,p)=>sum+Number(p.amount||0),0);
  const total=Number(inv.total||0),balance=Math.max(0,total-verified),available=Math.max(0,total-verified-pending);
  const quote=quotes.find(q=>q.id===inv.quotation_id);
  const rows=[
   ["Issue date: ",inv.issue_date||"Not available"],
   ["Due date: ",inv.due_date||"Not specified"],
   ["Invoice total: ",mdaMoney(total,inv.currency)],
   ["Deposit required: ",quote?mdaMoney(quote.deposit_required,inv.currency):mdaMoney(total*0.5,inv.currency)],
   ["Verified payments: ",mdaMoney(verified,inv.currency)],
   ["Payments awaiting verification: ",mdaMoney(pending,inv.currency)],
   ["Outstanding balance: ",mdaMoney(balance,inv.currency)]
  ];
  rows.forEach(([k,v])=>{const p=document.createElement("p");p.textContent=k+v;card.appendChild(p);});
  const status=document.createElement("div");status.className="invoice-summary";status.textContent="Invoice status: "+(inv.status||"Unknown");card.appendChild(status);
  const historyTitle=document.createElement("h5");historyTitle.textContent="My payment submissions";card.appendChild(historyTitle);
  if(!relatedPayments.length){const empty=document.createElement("p");empty.textContent="No payments have been submitted for this invoice yet.";card.appendChild(empty);}
  relatedPayments.forEach(payment=>{const entry=document.createElement("div");entry.className="payment-entry";const p=document.createElement("p");p.textContent=mdaMoney(payment.amount,payment.currency||inv.currency)+" — "+payment.status+" — "+payment.payment_method+(payment.payment_reference?" — Reference: "+payment.payment_reference:"");entry.appendChild(p);mdaAddReceiptButton(entry,payment);card.appendChild(entry);});
  if(inv.status!=="Paid"&&available>0){
   const form=document.createElement("form");form.className="client-payment-form";
   const amountLabel=document.createElement("label");amountLabel.textContent="Payment amount ("+(inv.currency||"USD")+")";
   const amount=document.createElement("input");amount.type="number";amount.min="0.01";amount.max=available.toFixed(2);amount.step="0.01";amount.required=true;amount.placeholder="Enter amount";amountLabel.appendChild(amount);
   const methodLabel=document.createElement("label");methodLabel.textContent="Payment method";
   const method=document.createElement("select");method.required=true;
   [["","Select payment method"],["EcoCash","EcoCash"],["InnBucks","InnBucks"],["Bank Transfer","Bank Transfer"],["Cash","Cash"],["Other","Other"]].forEach(([value,label])=>method.add(new Option(label,value)));
   methodLabel.appendChild(method);
   const refLabel=document.createElement("label");refLabel.textContent="Payment reference (if available)";
   const reference=document.createElement("input");reference.type="text";reference.maxLength=120;reference.placeholder="Transaction ID / reference";refLabel.appendChild(reference);
   const submit=document.createElement("button");submit.type="submit";submit.className="btn btn-blue";submit.textContent="Submit Payment for Verification";
   const note=document.createElement("p");note.textContent="Available to submit now: "+mdaMoney(available,inv.currency)+". Payments remain pending until MDA verifies them.";
   form.append(amountLabel,methodLabel,refLabel,note,submit);
   form.addEventListener("submit",async e=>{e.preventDefault();const value=Number(amount.value);if(!Number.isFinite(value)||value<=0||value>available){message.textContent="Enter an amount greater than zero and no more than the available balance.";return;}submit.disabled=true;submit.textContent="Submitting...";message.textContent="";
    const {error}=await supabaseClient.rpc("mda_client_submit_payment",{p_invoice_id:inv.id,p_amount:value,p_payment_method:method.value,p_payment_reference:reference.value.trim()||null});
    if(error){message.textContent="Payment submission failed: "+error.message;submit.disabled=false;submit.textContent="Submit Payment for Verification";return;}
    message.textContent="Your payment has been submitted and is awaiting MDA verification.";await loadClientInvoices();
   });
   card.appendChild(form);
  }else if(inv.status!=="Paid"&&pending>0){const note=document.createElement("p");note.textContent="Your submitted payment is awaiting verification. You can submit another payment after the pending amount has been reviewed.";card.appendChild(note);}
  else if(inv.status==="Paid"){const note=document.createElement("p");note.textContent="This invoice is fully paid. Thank you.";card.appendChild(note);}
  list.appendChild(card);
 }
 message.textContent="Loaded "+invoices.length+" invoice(s).";
}
window.loadClientInvoices=loadClientInvoices;

async function loadClientQuotations(){
 const list=document.getElementById("clientQuotationsList"),message=document.getElementById("clientQuotationsMessage");if(!list||!message)return;
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession(),user=sessionData?.session?.user;
 if(sessionError||!user){list.textContent="Please log in again.";return;}
 list.textContent="Loading your quotations...";message.textContent="";
 const {data:quotes,error}=await supabaseClient.from("quotations").select("id,quote_number,request_id,currency,subtotal,discount,total,deposit_required,balance_due,status,issue_date,expiry_date,notes,created_at").eq("client_id",user.id).order("created_at",{ascending:false});
 if(error){list.textContent="Unable to load your quotations: "+error.message;return;}
 list.replaceChildren();if(!quotes?.length){list.textContent="No quotations have been issued to you yet.";return;}
 const {data:requests}=await supabaseClient.from("service_requests").select("id,service_name,service_category").eq("client_id",user.id);
 for(const q of quotes){const card=document.createElement("div");card.className="quote-card";const title=document.createElement("h4");title.textContent=(q.quote_number||"Quotation")+" — "+q.status;card.appendChild(title);
 const request=(requests||[]).find(r=>r.id===q.request_id);
                        const pdfButton=document.createElement("button");
pdfButton.type="button";
pdfButton.className="btn btn-blue";
pdfButton.textContent="Download Quotation PDF";
pdfButton.addEventListener("click",()=>downloadMdaQuotationPDF(q.id));
card.appendChild(pdfButton);
 [["Service: ",request?.service_name||request?.service_category||"Service request"],["Issued: ",q.issue_date||"Not available"],["Expires: ",q.expiry_date||"Not specified"],["Subtotal: ",mdaMoney(q.subtotal,q.currency)],["Discount: ",mdaMoney(q.discount,q.currency)],["Total: ",mdaMoney(q.total,q.currency)],["Deposit required (50%): ",mdaMoney(q.deposit_required,q.currency)],["Balance due: ",mdaMoney(q.balance_due,q.currency)],["Notes: ",q.notes||"—"]].forEach(([k,v])=>{const p=document.createElement("p");p.textContent=k+v;card.appendChild(p);});
 const {data:items,error:itemError}=await supabaseClient.from("quotation_items").select("description,quantity,unit_price,line_total").eq("quotation_id",q.id);
 if(itemError){const p=document.createElement("p");p.textContent="Unable to load quotation items: "+itemError.message;card.appendChild(p);}else{const heading=document.createElement("strong");heading.textContent="Items";card.appendChild(heading);(items||[]).forEach(item=>{const p=document.createElement("p");p.textContent=item.description+" — "+item.quantity+" × "+mdaMoney(item.unit_price,q.currency)+" = "+mdaMoney(item.line_total,q.currency);card.appendChild(p);});}
 if(q.status==="Issued"){const actions=document.createElement("div");actions.className="quote-actions";[["Accept Quotation","Accepted"],["Reject Quotation","Rejected"]].forEach(([label,response])=>{const button=document.createElement("button");button.type="button";button.className="btn";button.textContent=label;button.addEventListener("click",async()=>{if(!confirm("Are you sure you want to "+response.toLowerCase()+" this quotation?"))return;button.disabled=true;const {error}=await supabaseClient.rpc("mda_client_respond_to_quotation",{p_quotation_id:q.id,p_response:response});if(error){message.textContent="Unable to record your response: "+error.message;button.disabled=false;return;}message.textContent="Your response ("+response+") has been recorded.";await loadClientQuotations();await loadMyServiceRequests();});actions.appendChild(button);});card.appendChild(actions);}
 list.appendChild(card);
 }
}
window.loadAdminQuotations=loadAdminQuotations;window.loadClientQuotations=loadClientQuotations;

// ---------------- MDA DOCUMENT MANAGEMENT ----------------
let mdaAdminRequestsCache=[];

async function loadAdminDocuments(){
 const list=document.getElementById("adminDocumentsList");
 const message=document.getElementById("adminDocumentMessage");
 const requestSelect=document.getElementById("adminDocumentRequest");
 if(!list||!requestSelect)return;
 if(!(await checkMdaAdmin())){if(message)message.textContent="Administrator access required.";return;}
 if(message)message.textContent="Loading document management...";
 const {data:requests,error:requestError}=await supabaseClient.from("service_requests").select("id,client_id,service_name,service_category,status").order("created_at",{ascending:false});
 if(requestError){if(message)message.textContent="Unable to load service requests: "+requestError.message;return;}
 const {data:clients,error:clientError}=await supabaseClient.from("profiles").select("id,full_name,client_number");
 if(clientError){if(message)message.textContent="Unable to load clients: "+clientError.message;return;}
 mdaAdminRequestsCache=requests||[];
 requestSelect.replaceChildren(new Option("Select a client service request",""));
 mdaAdminRequestsCache.forEach(r=>{const c=clients.find(x=>x.id===r.client_id);const label=(c?.full_name||"Client")+" — "+(c?.client_number||"")+" — "+(r.service_name||r.service_category||"Service");requestSelect.add(new Option(label,r.id));});
 const {data:docs,error:docsError}=await supabaseClient.from("documents").select("id,client_id,request_id,invoice_id,file_name,storage_path,mime_type,file_size,document_type,uploaded_at").order("uploaded_at",{ascending:false});
 if(docsError){list.textContent="Unable to load documents: "+docsError.message; if(message)message.textContent=docsError.message;return;}
 list.replaceChildren();
 if(!docs?.length){list.textContent="No client documents have been registered yet.";}else{
  for(const d of docs){
   const card=document.createElement("div");card.className="service-card";
   const req=mdaAdminRequestsCache.find(r=>r.id===d.request_id);
   const client=clients.find(c=>c.id===d.client_id);
   [["File: ",d.file_name],["Client: ",client?.full_name||"Unknown"],["Service: ",req?.service_name||"Unknown"],["Type: ",d.document_type],["Uploaded: ",d.uploaded_at?new Date(d.uploaded_at).toLocaleString():"Unknown"]].forEach(([k,v])=>{const p=document.createElement("p");p.textContent=k+(v??"");card.appendChild(p);});
   const download=document.createElement("button");download.className="btn btn-blue";download.type="button";download.textContent="Download / Preview";
   download.addEventListener("click",async()=>{download.disabled=true;const {data,error}=await supabaseClient.storage.from("mda-client-documents").createSignedUrl(d.storage_path,60);download.disabled=false;if(error){if(message)message.textContent="Unable to create download link: "+error.message;return;}window.open(data.signedUrl,"_blank","noopener");});
   card.appendChild(download);list.appendChild(card);
  }
 }
 if(message)message.textContent="Document management loaded.";
}

async function loadInvoicesForAdminRequest(){
 const requestId=document.getElementById("adminDocumentRequest")?.value;
 const invoiceSelect=document.getElementById("adminDocumentInvoice");
 if(!invoiceSelect)return;
 invoiceSelect.replaceChildren(new Option("No invoice selected",""));
 const req=mdaAdminRequestsCache.find(r=>r.id===requestId);if(!req)return;
 const {data:invoices,error}=await supabaseClient.from("invoices").select("id,invoice_number,status,quotation_id").eq("client_id",req.client_id).order("created_at",{ascending:false});
 if(error){setMessage("adminDocumentMessage","Unable to load invoices: "+error.message);return;}
 const quoteIds=(invoices||[]).map(i=>i.quotation_id).filter(Boolean);
 if(!quoteIds.length)return;
 const {data:quotes,error:quoteError}=await supabaseClient.from("quotations").select("id,request_id").in("id",quoteIds);
 if(quoteError){setMessage("adminDocumentMessage","Unable to match invoices: "+quoteError.message);return;}
 (invoices||[]).filter(i=>quotes?.some(q=>q.id===i.quotation_id&&q.request_id===requestId)).forEach(i=>invoiceSelect.add(new Option(i.invoice_number+" — "+i.status,i.id)));
}

document.getElementById("adminDocumentRequest").addEventListener("change",loadInvoicesForAdminRequest);
document.getElementById("adminDocumentType").addEventListener("change",()=>{
 const type=document.getElementById("adminDocumentType").value;
 document.getElementById("adminDocumentInvoice").required=(type==="Completed Deliverable");
});

document.getElementById("adminDocumentForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("adminDocumentMessage"),button=document.getElementById("adminDocumentUploadButton");
 if(!(await checkMdaAdmin())){message.textContent="Administrator access denied.";return;}
 const requestId=document.getElementById("adminDocumentRequest").value;
 const req=mdaAdminRequestsCache.find(r=>r.id===requestId);
 const file=document.getElementById("adminDocumentFile").files[0];
 const type=document.getElementById("adminDocumentType").value;
 const invoiceId=document.getElementById("adminDocumentInvoice").value||null;
 if(!req||!file){message.textContent="Select a service request and a file.";return;}
 if(file.size>20971520){message.textContent="The selected file exceeds the 20 MB limit.";return;}
 if(type==="Completed Deliverable"&&!invoiceId){message.textContent="Select the invoice related to this completed deliverable.";return;}
 button.disabled=true;message.textContent="Uploading document...";
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 const path=req.client_id+"/"+req.id+"/"+Date.now()+"_"+safeName;
 const {error:uploadError}=await supabaseClient.storage.from("mda-client-documents").upload(path,file,{upsert:false,contentType:file.type||undefined});
 if(uploadError){message.textContent="File upload failed: "+uploadError.message;button.disabled=false;return;}
 const record={client_id:req.client_id,request_id:req.id,invoice_id:invoiceId,file_name:file.name,storage_path:path,mime_type:file.type||null,file_size:file.size,document_type:type};
 const {error:recordError}=await supabaseClient.from("documents").insert([record]);
 if(recordError){message.textContent="The file uploaded, but its document record could not be saved: "+recordError.message+". Keep this path for recovery: "+path;button.disabled=false;return;}
 this.reset();document.getElementById("adminDocumentInvoice").required=false;
 message.textContent="Document uploaded and registered successfully.";button.disabled=false;
 await loadAdminDocuments();
});

document.getElementById("clientDocumentUploadForm").addEventListener("submit",async function(e){
 e.preventDefault();const message=document.getElementById("clientDocumentsMessage"),button=document.getElementById("clientDocumentUploadButton");
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession();const user=sessionData?.session?.user;
 if(sessionError||!user){message.textContent="Please log in again.";return;}
 const requestId=document.getElementById("clientDocumentRequest").value,file=document.getElementById("clientDocumentFile").files[0];
 if(!requestId||!file){message.textContent="Select your service request and a file.";return;}
 if(file.size>20971520){message.textContent="The selected file exceeds the 20 MB limit.";return;}
 button.disabled=true;message.textContent="Uploading your document...";
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");const path=user.id+"/"+requestId+"/"+Date.now()+"_"+safeName;
 const {error:uploadError}=await supabaseClient.storage.from("mda-client-documents").upload(path,file,{upsert:false,contentType:file.type||undefined});
 if(uploadError){message.textContent="Upload failed: "+uploadError.message;button.disabled=false;return;}
 const record={client_id:user.id,request_id:requestId,file_name:file.name,storage_path:path,mime_type:file.type||null,file_size:file.size,document_type:"Client Upload"};
 const {error:recordError}=await supabaseClient.from("documents").insert([record]);
 if(recordError){message.textContent="The file uploaded, but its record could not be saved: "+recordError.message+". Keep this path for support: "+path;button.disabled=false;return;}
 this.reset();message.textContent="Your document has been uploaded successfully.";button.disabled=false;await loadClientDocuments();
});

async function loadClientDocuments(){
 const list=document.getElementById("clientDocumentsList"),message=document.getElementById("clientDocumentsMessage");
 if(!list||!message)return;
 const {data:sessionData,error:sessionError}=await supabaseClient.auth.getSession();const user=sessionData?.session?.user;
 if(sessionError||!user){list.textContent="Please log in again.";return;}
 list.textContent="Loading your documents...";message.textContent="";
 const requestSelect=document.getElementById("clientDocumentRequest");
 if(requestSelect){const {data:requests,error:requestError}=await supabaseClient.from("service_requests").select("id,service_name,service_category,status").eq("client_id",user.id).order("created_at",{ascending:false});requestSelect.replaceChildren(new Option("Select a service request",""));if(requestError){message.textContent="Unable to load your service requests: "+requestError.message;}else (requests||[]).forEach(r=>requestSelect.add(new Option((r.service_name||r.service_category)+" — "+r.status,r.id)));}
 const {data:docs,error}=await supabaseClient.from("documents").select("id,file_name,storage_path,document_type,invoice_id,uploaded_at").eq("client_id",user.id).order("uploaded_at",{ascending:false});
 if(error){list.textContent="Unable to load your documents.";message.textContent=error.message;return;}
 list.replaceChildren();
 if(!docs?.length){list.textContent="No documents have been uploaded to your account yet.";return;}
 for(const d of docs){
  const card=document.createElement("div");card.className="service-card";
  const title=document.createElement("p");title.textContent="File: "+d.file_name;card.appendChild(title);
  const kind=document.createElement("p");kind.textContent="Type: "+d.document_type;card.appendChild(kind);
  const date=document.createElement("p");date.textContent="Uploaded: "+(d.uploaded_at?new Date(d.uploaded_at).toLocaleString():"Unknown");card.appendChild(date);
  if(d.document_type==="Work In Progress"){
   const note=document.createElement("p");note.textContent="Work is in progress. This file is not available for client download.";card.appendChild(note);
  }else if(d.document_type==="Completed Deliverable"){
   let paid=false;
   if(d.invoice_id){const {data:invoice}=await supabaseClient.from("invoices").select("status").eq("id",d.invoice_id).maybeSingle();paid=invoice?.status==="Paid";}
   if(!paid){const note=document.createElement("p");note.textContent="Available after the related invoice has been fully paid.";card.appendChild(note);}
   else addClientDownloadButton(card,d,message);
  }else{
   addClientDownloadButton(card,d,message);
  }
  list.appendChild(card);
 }
}

function addClientDownloadButton(card,doc,message){
 const button=document.createElement("button");button.className="btn btn-blue";button.type="button";button.textContent="Download Document";
 button.addEventListener("click",async()=>{button.disabled=true;const {data,error}=await supabaseClient.storage.from("mda-client-documents").createSignedUrl(doc.storage_path,60);button.disabled=false;if(error){message.textContent="Download unavailable: "+error.message;return;}window.open(data.signedUrl,"_blank","noopener");});
 card.appendChild(button);
}
window.loadClientDocuments=loadClientDocuments;window.loadAdminDocuments=loadAdminDocuments;
// ---------------- MDA FINANCIAL REPORTS ----------------
let mdaReportData=null;

(function(){
 if(document.getElementById("mdaReportStyles"))return;
 const s=document.createElement("style");s.id="mdaReportStyles";
 s.textContent=".rpt-card{border:1px solid #d5deea;border-radius:10px;padding:14px;margin:14px 0;background:#f8faff}.rpt-card h4{margin:0 0 10px;color:#092957}.rpt-row{display:grid;grid-template-columns:minmax(90px,1.2fr) 2fr minmax(100px,auto);gap:8px;align-items:center;margin:6px 0;font-size:13px}.rpt-track{background:#e3eaf5;border-radius:5px;height:14px;overflow:hidden}.rpt-fill{background:#0755D8;height:100%;border-radius:5px}.rpt-value{text-align:right;font-weight:bold}.rpt-empty{color:#56647a}.rpt-kpi h2{font-size:20px!important;overflow-wrap:anywhere}.rpt-kpi small{color:#56647a}";
 document.head.appendChild(s);
})();

async function loadFinancialReports(){
 const msg=document.getElementById("reportsMessage");if(!msg)return;
 if(!(await checkMdaAdmin())){msg.textContent="Administrator access required.";return;}
 msg.textContent="Loading financial reports...";
 const [pay,inv,quo,req]=await Promise.all([
  supabaseClient.from("payments").select("id,invoice_id,amount,currency,payment_method,status,created_at,verified_at"),
  supabaseClient.from("invoices").select("id,quotation_id,currency,total,status"),
  supabaseClient.from("quotations").select("id,request_id,currency,total,status,issue_date,created_at"),
  supabaseClient.from("service_requests").select("id,service_category")
 ]);
 const failed=[pay,inv,quo,req].find(r=>r.error);
 if(failed){msg.textContent="Unable to load reports: "+failed.error.message;return;}
 mdaReportData={payments:pay.data||[],invoices:inv.data||[],quotations:quo.data||[],requests:req.data||[]};
 renderFinancialReports();
 msg.textContent="Reports updated "+new Date().toLocaleString()+".";
}

function rptBars(host,title,rows,cur){
 const card=document.createElement("div");card.className="rpt-card";
 const h=document.createElement("h4");h.textContent=title+" ("+cur+")";card.appendChild(h);
 if(!rows.length||rows.every(r=>!r.value)){
  const p=document.createElement("p");p.className="rpt-empty";p.textContent="No data for this period.";card.appendChild(p);host.appendChild(card);return;
 }
 const max=Math.max(...rows.map(r=>r.value));
 rows.forEach(r=>{
  const row=document.createElement("div");row.className="rpt-row";
  const label=document.createElement("span");label.textContent=r.label;
  const track=document.createElement("div");track.className="rpt-track";
  const fill=document.createElement("div");fill.className="rpt-fill";fill.style.width=(max?(r.value/max*100):0)+"%";track.appendChild(fill);
  const value=document.createElement("span");value.className="rpt-value";value.textContent=mdaMoney(r.value,cur)+(r.note?" · "+r.note:"");
  row.append(label,track,value);card.appendChild(row);
 });
 host.appendChild(card);
}

function renderFinancialReports(){
 const d=mdaReportData;if(!d)return;
 const cur=document.getElementById("reportCurrency").value;
 const months=Number(document.getElementById("reportRange").value);
 const now=new Date();
 const start=months>0?new Date(now.getFullYear(),now.getMonth()-(months-1),1):null;
 const inRange=dt=>!start||dt>=start;
 const invById=new Map(d.invoices.map(i=>[i.id,i]));
 const quoById=new Map(d.quotations.map(q=>[q.id,q]));
 const reqById=new Map(d.requests.map(r=>[r.id,r]));
 const cOf=p=>p.currency||invById.get(p.invoice_id)?.currency||"USD";
 const dOf=p=>new Date(p.verified_at||p.created_at);
 const sum=(arr,c)=>arr.filter(p=>cOf(p)===c).reduce((s,p)=>s+Number(p.amount||0),0);

 const verifiedAll=d.payments.filter(p=>p.status==="Verified");
 const verified=verifiedAll.filter(p=>inRange(dOf(p)));
 const pending=d.payments.filter(p=>p.status==="Pending Verification");

 // Outstanding balances (all open invoices, regardless of period)
 const out={USD:0,ZWG:0},outCount={USD:0,ZWG:0};
 d.invoices.forEach(i=>{
  if(["Paid","Cancelled"].includes(i.status))return;
  const paid=verifiedAll.filter(p=>p.invoice_id===i.id).reduce((s,p)=>s+Number(p.amount||0),0);
  const bal=Math.max(0,Number(i.total||0)-paid);
  if(bal>0){const c=i.currency||"USD";out[c]=(out[c]||0)+bal;outCount[c]=(outCount[c]||0)+1;}
 });

 // Quotations (issued = anything that is not a draft)
 const qIn=d.quotations.filter(q=>inRange(new Date(q.issue_date||q.created_at)));
 const issued=qIn.filter(q=>q.status!=="Draft");
 const accepted=issued.filter(q=>q.status==="Accepted");
 const rejected=issued.filter(q=>q.status==="Rejected");
 const rate=issued.length?Math.round(accepted.length/issued.length*100):0;
 const qValue=(arr,c)=>arr.filter(q=>(q.currency||"USD")===c).reduce((s,q)=>s+Number(q.total||0),0);

 // KPI cards
 const kpis=document.getElementById("reportsKpis");kpis.replaceChildren();
 [
  ["Payments received (USD)",mdaMoney(sum(verified,"USD"),"USD"),verified.filter(p=>cOf(p)==="USD").length+" verified payments"],
  ["Payments received (ZWG)",mdaMoney(sum(verified,"ZWG"),"ZWG"),verified.filter(p=>cOf(p)==="ZWG").length+" verified payments"],
  ["Outstanding (USD)",mdaMoney(out.USD,"USD"),outCount.USD+" open invoices"],
  ["Outstanding (ZWG)",mdaMoney(out.ZWG,"ZWG"),outCount.ZWG+" open invoices"],
  ["Awaiting verification",mdaMoney(sum(pending,"USD"),"USD")+" / "+mdaMoney(sum(pending,"ZWG"),"ZWG"),pending.length+" submissions"],
  ["Quotations issued",String(issued.length),mdaMoney(qValue(issued,"USD"),"USD")+" / "+mdaMoney(qValue(issued,"ZWG"),"ZWG")],
  ["Quotations accepted",accepted.length+" ("+rate+"%)",mdaMoney(qValue(accepted,"USD"),"USD")+" / "+mdaMoney(qValue(accepted,"ZWG"),"ZWG")],
  ["Rejected quotations",String(rejected.length),(issued.length-accepted.length-rejected.length)+" still awaiting response"]
 ].forEach(([label,value,sub])=>{
  const card=document.createElement("div");card.className="service-card rpt-kpi";
  const h3=document.createElement("h3");h3.textContent=label;
  const h2=document.createElement("h2");h2.textContent=value;
  const small=document.createElement("small");small.textContent=sub;
  card.append(h3,h2,small);kpis.appendChild(card);
 });

 const charts=document.getElementById("reportsCharts");charts.replaceChildren();

 // Monthly income trend
 const monthKey=dt=>dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");
 const monthly=new Map();
 let from=start;
 if(!from&&verified.length)from=new Date(Math.min(...verified.map(p=>dOf(p).getTime())));
 if(from){for(let m=new Date(from.getFullYear(),from.getMonth(),1);m<=now;m=new Date(m.getFullYear(),m.getMonth()+1,1))monthly.set(monthKey(m),0);}
 verified.filter(p=>cOf(p)===cur).forEach(p=>{const k=monthKey(dOf(p));monthly.set(k,(monthly.get(k)||0)+Number(p.amount||0));});
 const monthRows=[...monthly.entries()].map(([k,v])=>{
  const [y,m]=k.split("-");return{label:new Date(Number(y),Number(m)-1,1).toLocaleString(undefined,{month:"short",year:"numeric"}),value:v};
 });
 rptBars(charts,"Monthly income trend",monthRows,cur);

 // Revenue by service category
 const byCat=new Map();
 verified.filter(p=>cOf(p)===cur).forEach(p=>{
  const q=quoById.get(invById.get(p.invoice_id)?.quotation_id);
  const cat=reqById.get(q?.request_id)?.service_category||"Uncategorised";
  byCat.set(cat,(byCat.get(cat)||0)+Number(p.amount||0));
 });
 rptBars(charts,"Revenue by service category",[...byCat.entries()].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value),cur);

 // Payment methods
 const byMethod=new Map();
 verified.filter(p=>cOf(p)===cur).forEach(p=>{
  const k=p.payment_method||"Not specified";const e=byMethod.get(k)||{value:0,count:0};
  e.value+=Number(p.amount||0);e.count++;byMethod.set(k,e);
 });
 rptBars(charts,"Payment methods used",[...byMethod.entries()].map(([label,e])=>({label,value:e.value,note:e.count+" pmt"+(e.count===1?"":"s")})).sort((a,b)=>b.value-a.value),cur);
}

document.getElementById("refreshReportsButton").addEventListener("click",loadFinancialReports);
document.getElementById("reportCurrency").addEventListener("change",renderFinancialReports);
document.getElementById("reportRange").addEventListener("change",renderFinancialReports);
window.loadFinancialReports=loadFinancialReports;
  // ---------------- MDA FINANCIAL REPORTS: CHARTS (replaces old rendering) ----------------
let mdaCharts=[];
(function(){
 if(document.getElementById("mdaChartStyles"))return;
 const s=document.createElement("style");s.id="mdaChartStyles";
 s.textContent=".rpt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;margin-top:14px}.rpt-grid .rpt-card{margin:0;min-width:0;background:#fff;box-shadow:0 4px 15px rgba(9,41,87,.07)}.rpt-wide{grid-column:1/-1}.rpt-canvas{position:relative;height:300px}.rpt-sub{display:block;color:#56647a;margin:-4px 0 10px;font-size:12px}";
 document.head.appendChild(s);
})();

function renderFinancialReports(){
 const d=mdaReportData;if(!d)return;
 const cur=document.getElementById("reportCurrency").value;
 const months=Number(document.getElementById("reportRange").value);
 const now=new Date();
 const start=months>0?new Date(now.getFullYear(),now.getMonth()-(months-1),1):null;
 const inRange=dt=>!start||dt>=start;
 const invById=new Map(d.invoices.map(i=>[i.id,i]));
 const quoById=new Map(d.quotations.map(q=>[q.id,q]));
 const reqById=new Map(d.requests.map(r=>[r.id,r]));
 const cOf=p=>p.currency||invById.get(p.invoice_id)?.currency||"USD";
 const dOf=p=>new Date(p.verified_at||p.created_at);
 const amt=arr=>arr.reduce((s,p)=>s+Number(p.amount||0),0);
 const sum=(arr,c)=>amt(arr.filter(p=>cOf(p)===c));
 const verifiedAll=d.payments.filter(p=>p.status==="Verified");
 const verified=verifiedAll.filter(p=>inRange(dOf(p)));
 const pending=d.payments.filter(p=>p.status==="Pending Verification");

 const out={USD:0,ZWG:0},outCount={USD:0,ZWG:0};
 d.invoices.forEach(i=>{
  if(["Paid","Cancelled"].includes(i.status))return;
  const bal=Math.max(0,Number(i.total||0)-amt(verifiedAll.filter(p=>p.invoice_id===i.id)));
  if(bal>0){const c=i.currency||"USD";out[c]=(out[c]||0)+bal;outCount[c]=(outCount[c]||0)+1;}
 });

 const qIn=d.quotations.filter(q=>inRange(new Date(q.issue_date||q.created_at)));
 const issued=qIn.filter(q=>q.status!=="Draft");
 const accepted=issued.filter(q=>q.status==="Accepted");
 const rejected=issued.filter(q=>q.status==="Rejected");
 const awaiting=issued.length-accepted.length-rejected.length;
 const rate=issued.length?Math.round(accepted.length/issued.length*100):0;
 const qValue=(arr,c)=>arr.filter(q=>(q.currency||"USD")===c).reduce((s,q)=>s+Number(q.total||0),0);

 // KPI cards
 const kpis=document.getElementById("reportsKpis");kpis.replaceChildren();
 [
  ["Payments received (USD)",mdaMoney(sum(verified,"USD"),"USD"),verified.filter(p=>cOf(p)==="USD").length+" verified payments"],
  ["Payments received (ZWG)",mdaMoney(sum(verified,"ZWG"),"ZWG"),verified.filter(p=>cOf(p)==="ZWG").length+" verified payments"],
  ["Outstanding (USD)",mdaMoney(out.USD,"USD"),outCount.USD+" open invoices"],
  ["Outstanding (ZWG)",mdaMoney(out.ZWG,"ZWG"),outCount.ZWG+" open invoices"],
  ["Awaiting verification",mdaMoney(sum(pending,"USD"),"USD")+" / "+mdaMoney(sum(pending,"ZWG"),"ZWG"),pending.length+" submissions"],
  ["Quotations issued",String(issued.length),mdaMoney(qValue(issued,"USD"),"USD")+" / "+mdaMoney(qValue(issued,"ZWG"),"ZWG")],
  ["Quotations accepted",accepted.length+" ("+rate+"%)",mdaMoney(qValue(accepted,"USD"),"USD")+" / "+mdaMoney(qValue(accepted,"ZWG"),"ZWG")],
  ["Rejected quotations",String(rejected.length),awaiting+" still awaiting response"]
 ].forEach(([label,value,sub])=>{
  const card=document.createElement("div");card.className="service-card rpt-kpi";
  const h3=document.createElement("h3");h3.textContent=label;
  const h2=document.createElement("h2");h2.textContent=value;
  const small=document.createElement("small");small.textContent=sub;
  card.append(h3,h2,small);kpis.appendChild(card);
 });

 // Charts
 mdaCharts.forEach(c=>c.destroy());mdaCharts=[];
 const charts=document.getElementById("reportsCharts");charts.replaceChildren();charts.className="rpt-grid";
 if(!window.Chart){const p=document.createElement("p");p.textContent="The chart library did not load. Please refresh the page.";charts.appendChild(p);return;}
 Chart.defaults.font.family="Arial, Helvetica, sans-serif";Chart.defaults.color="#56647a";
 const money=v=>mdaMoney(v,cur);
 const compact=v=>new Intl.NumberFormat(undefined,{notation:"compact",maximumFractionDigits:1}).format(v);
 const PALETTE=["#092957","#0755D8","#F5BD28","#168b50","#6c8ebf","#c0392b","#8e44ad","#16a085","#e67e22"];
 const grid={color:"#e8eef7"};
 const legend={position:"bottom",labels:{usePointStyle:true,padding:14}};
 const base={responsive:true,maintainAspectRatio:false};

 const draw=(title,sub,wide,hasData,build)=>{
  const card=document.createElement("div");card.className="rpt-card"+(wide?" rpt-wide":"");
  const h=document.createElement("h4");h.textContent=title;card.appendChild(h);
  if(sub){const s=document.createElement("small");s.className="rpt-sub";s.textContent=sub;card.appendChild(s);}
  charts.appendChild(card);
  if(!hasData){const p=document.createElement("p");p.className="rpt-empty";p.textContent="No data for this period.";card.appendChild(p);return;}
  const wrap=document.createElement("div");wrap.className="rpt-canvas";
  const canvas=document.createElement("canvas");wrap.appendChild(canvas);card.appendChild(wrap);
  mdaCharts.push(new Chart(canvas,build(canvas.getContext("2d"))));
 };

 const vCur=verified.filter(p=>cOf(p)===cur);

 // 1. Monthly income + running total
 const key=dt=>dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");
 const monthly=new Map();
 let from=start;
 if(!from&&vCur.length)from=new Date(Math.min(...vCur.map(p=>dOf(p).getTime())));
 if(from){for(let m=new Date(from.getFullYear(),from.getMonth(),1);m<=now;m=new Date(m.getFullYear(),m.getMonth()+1,1))monthly.set(key(m),0);}
 vCur.forEach(p=>{const k=key(dOf(p));monthly.set(k,(monthly.get(k)||0)+Number(p.amount||0));});
 const mRows=[...monthly.entries()].map(([k,v])=>{const [y,m]=k.split("-");return{label:new Date(Number(y),Number(m)-1,1).toLocaleString(undefined,{month:"short",year:"2-digit"}),value:v};});
 draw("Monthly income ("+cur+")","Bars show income received each month. The gold line is the running total.",true,mRows.some(r=>r.value>0),ctx=>{
  const g=ctx.createLinearGradient(0,0,0,300);g.addColorStop(0,"#0755D8");g.addColorStop(1,"rgba(7,85,216,.25)");
  let run=0;const cum=mRows.map(r=>(run+=r.value));
  return{type:"bar",data:{labels:mRows.map(r=>r.label),datasets:[
   {type:"line",label:"Running total",data:cum,yAxisID:"y1",borderColor:"#F5BD28",backgroundColor:"#F5BD28",borderWidth:3,tension:.35,pointRadius:3,order:1},
   {label:"Monthly income",data:mRows.map(r=>r.value),backgroundColor:g,borderRadius:6,maxBarThickness:46,order:2}
  ]},options:{...base,interaction:{mode:"index",intersect:false},plugins:{legend,tooltip:{callbacks:{label:c=>c.dataset.label+": "+money(c.parsed.y)}}},
   scales:{x:{grid:{display:false}},y:{beginAtZero:true,ticks:{callback:compact},grid},y1:{position:"right",beginAtZero:true,ticks:{callback:compact},grid:{drawOnChartArea:false}}}}};
 });

 // 2. Revenue by service category
 const byCat=new Map();
 vCur.forEach(p=>{
  const q=quoById.get(invById.get(p.invoice_id)?.quotation_id);
  const cat=reqById.get(q?.request_id)?.service_category||"Uncategorised";
  byCat.set(cat,(byCat.get(cat)||0)+Number(p.amount||0));
 });
 const cRows=[...byCat.entries()].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value);
 const cTotal=cRows.reduce((s,r)=>s+r.value,0);
 draw("Revenue by service category ("+cur+")","Which services earn the most",false,cTotal>0,()=>({type:"bar",
  data:{labels:cRows.map(r=>r.label),datasets:[{data:cRows.map(r=>r.value),backgroundColor:cRows.map((_,i)=>PALETTE[i%PALETTE.length]),borderRadius:6}]},
  options:{...base,indexAxis:"y",plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>money(c.parsed.x)+" ("+Math.round(c.parsed.x/cTotal*100)+"%)"}}},
   scales:{x:{beginAtZero:true,ticks:{callback:compact},grid},y:{grid:{display:false}}}}}));

 // 3. Payment methods
 const byM=new Map();
 vCur.forEach(p=>{const k=p.payment_method||"Not specified";const e=byM.get(k)||{value:0,count:0};e.value+=Number(p.amount||0);e.count++;byM.set(k,e);});
 const pRows=[...byM.entries()].map(([label,e])=>({label,value:e.value,count:e.count})).sort((a,b)=>b.value-a.value);
 const pTotal=pRows.reduce((s,r)=>s+r.value,0);
 draw("Payment methods ("+cur+")","How clients pay you",false,pTotal>0,()=>({type:"doughnut",
  data:{labels:pRows.map(r=>r.label),datasets:[{data:pRows.map(r=>r.value),backgroundColor:PALETTE,borderColor:"#fff",borderWidth:3}]},
  options:{...base,cutout:"62%",plugins:{legend,tooltip:{callbacks:{label:c=>c.label+": "+money(c.parsed)+" ("+Math.round(c.parsed/pTotal*100)+"%) · "+pRows[c.dataIndex].count+" pmts"}}}}}));

 // 4. Invoiced vs collected
 const curInv=d.invoices.filter(i=>(i.currency||"USD")===cur&&i.status!=="Cancelled");
 const ids=new Set(curInv.map(i=>i.id));
 const invoiced=curInv.reduce((s,i)=>s+Number(i.total||0),0);
 const collected=amt(verifiedAll.filter(p=>ids.has(p.invoice_id)));
 const pendAmt=amt(pending.filter(p=>ids.has(p.invoice_id)));
 const owing=Math.max(0,invoiced-collected-pendAmt);
 draw("Invoiced vs collected ("+cur+")","Collected "+(invoiced?Math.round(collected/invoiced*100):0)+"% of "+money(invoiced)+" invoiced (all time)",false,invoiced>0,()=>({type:"doughnut",
  data:{labels:["Collected","Pending verification","Still owing"],datasets:[{data:[collected,pendAmt,owing],backgroundColor:["#168b50","#F5BD28","#c0392b"],borderColor:"#fff",borderWidth:3}]},
  options:{...base,cutout:"62%",plugins:{legend,tooltip:{callbacks:{label:c=>c.label+": "+money(c.parsed)}}}}}));

 // 5. Quotation outcomes
 draw("Quotation outcomes","Acceptance rate: "+rate+"% of issued quotations",false,issued.length>0,()=>({type:"bar",
  data:{labels:["Issued","Accepted","Rejected","Awaiting"],datasets:[{data:[issued.length,accepted.length,rejected.length,awaiting],backgroundColor:["#0755D8","#168b50","#c0392b","#F5BD28"],borderRadius:6,maxBarThickness:60}]},
  options:{...base,plugins:{legend:{display:false}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,ticks:{precision:0},grid}}}}));
}
// ---------------- MDA FINANCIAL STATEMENTS ----------------
let mdaStData=null;
(function(){
 if(document.getElementById("mdaStStyles"))return;
 const s=document.createElement("style");s.id="mdaStStyles";
 s.textContent=".st-table{width:100%;border-collapse:collapse;font-size:14px}.st-table td{padding:6px 8px}.st-table td:last-child{text-align:right;white-space:nowrap}.st-h td{background:#eef3fa;font-weight:bold;color:#092957}.st-t td{font-weight:bold;border-top:2px solid #092957}.st-in td:first-child{padding-left:22px}.st-note{font-size:12px;color:#56647a;margin:8px 0 0}";
 document.head.appendChild(s);
})();
const stDateEl=document.getElementById("stDate");
if(stDateEl)stDateEl.value=new Date().toISOString().slice(0,10);

async function loadStatements(){
 const msg=document.getElementById("statementsMessage");if(!msg)return;
 if(!(await checkMdaAdmin())){msg.textContent="Administrator access required.";return;}
 msg.textContent="Loading statements...";
 const [e,p,i]=await Promise.all([
  supabaseClient.from("mda_finance_entries").select("id,entry_date,kind,category,description,amount,currency").order("entry_date",{ascending:false}),
  supabaseClient.from("payments").select("invoice_id,amount,currency,status,created_at,verified_at"),
  supabaseClient.from("invoices").select("id,currency,total,status,issue_date,created_at")
 ]);
 const f=[e,p,i].find(r=>r.error);
 if(f){msg.textContent="Unable to load statements: "+f.error.message+" (have you run the SQL setup?)";return;}
 let dep=[],depError="";
 try{dep=await mdaPostedDepreciation();}catch(x){depError=x.message;}
 mdaStData={entries:e.data||[],payments:p.data||[],invoices:i.data||[],dep,depError};
 renderStatements();renderEntries();
 msg.textContent="Statements updated "+new Date().toLocaleString()+".";
}

// Net depreciation from posted journals on the accumulated depreciation account (reversals net off)
async function mdaPostedDepreciation(){
 const all=async q=>{let out=[];for(let i=0;;i+=1000){const {data,error}=await q().order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}};
 const accounts=await all(()=>supabaseClient.from("mda_accounts").select("id").ilike("account_name","%accumulated%depreciation%"));
 if(!accounts.length)return [];
 const [heads,lines]=await Promise.all([
  all(()=>supabaseClient.from("mda_journal_entries").select("id,journal_date,status")),
  all(()=>supabaseClient.from("mda_journal_lines").select("id,journal_id,currency,debit,credit").in("account_id",accounts.map(a=>a.id)))]);
 const dates=new Map(heads.filter(h=>h.status==="Posted"||h.status==="Reversed").map(h=>[h.id,h.journal_date]));
 return lines.filter(l=>dates.has(l.journal_id)).map(l=>({date:dates.get(l.journal_id),currency:l.currency,amount:Number(l.credit||0)-Number(l.debit||0)}));
}

function renderStatements(){
 const d=mdaStData,host=document.getElementById("statementsHost");if(!d||!host)return;
 const cur=document.getElementById("reportCurrency").value;
 const months=Number(document.getElementById("reportRange").value);
 const now=new Date();
 const start=months>0?new Date(now.getFullYear(),now.getMonth()-(months-1),1):null;
 const inP=t=>(!start||t>=start)&&t<=now;
 const dt=s=>{s=String(s);return new Date(s.length===10?s+"T00:00:00":s);};
 const fmt=v=>v<0?"("+mdaMoney(-v,cur)+")":mdaMoney(v,cur);
 const E=d.entries.filter(x=>x.currency===cur).map(x=>({...x,t:dt(x.entry_date),a:Number(x.amount)}));
 const invCur=new Map(d.invoices.map(x=>[x.id,x.currency||"USD"]));
 const invs=d.invoices.filter(x=>(x.currency||"USD")===cur&&x.status!=="Cancelled").map(x=>({...x,t:dt(x.issue_date||x.created_at),a:Number(x.total||0)}));
 const pays=d.payments.filter(x=>x.status==="Verified"&&(x.currency||invCur.get(x.invoice_id)||"USD")===cur).map(x=>({...x,t:dt(x.verified_at||x.created_at),a:Number(x.amount||0)}));
 const sumK=(kind,fn)=>E.filter(x=>x.kind===kind&&(!fn||fn(x.t))).reduce((s,x)=>s+x.a,0);
 const sumA=arr=>arr.reduce((s,x)=>s+x.a,0);

 const sign={"Expense":-1,"Asset Purchase":-1,"Owner Capital":1,"Loan Received":1,"Loan Repayment":-1,"Owner Drawings":-1};
 const bucket={"Expense":"exp","Asset Purchase":"inv","Owner Capital":"fin","Loan Received":"fin","Loan Repayment":"fin","Owner Drawings":"fin"};
 const ev=pays.map(x=>({t:x.t,a:x.a,b:"client"}));
 E.forEach(x=>ev.push({t:x.t,a:sign[x.kind]*x.a,b:bucket[x.kind]}));
 const tot=fn=>ev.filter(fn).reduce((s,x)=>s+x.a,0);

 const label=months>0?"Last "+months+" months: "+start.toLocaleDateString()+" to "+now.toLocaleDateString():"All time to "+now.toLocaleDateString();

 // Income statement
 const revenue=sumA(invs.filter(x=>inP(x.t)));
 const byCat=new Map();
 E.filter(x=>x.kind==="Expense"&&inP(x.t)).forEach(x=>{const c=x.category||"Other";byCat.set(c,(byCat.get(c)||0)+x.a);});
 const D=(d.dep||[]).filter(x=>x.currency===cur).map(x=>({t:dt(x.date),a:x.amount}));
 const depPeriod=sumA(D.filter(x=>inP(x.t))),depAll=sumA(D.filter(x=>x.t<=now));
 if(depPeriod)byCat.set("Depreciation",(byCat.get("Depreciation")||0)+depPeriod);
 const totExp=[...byCat.values()].reduce((s,v)=>s+v,0);
 const net=revenue-totExp;
 const isRows=[["Revenue",null,"st-h"],["Services invoiced",revenue,"st-in"],["Operating expenses",null,"st-h"]];
 [...byCat.entries()].sort((a,b)=>b[1]-a[1]).forEach(([c,v])=>isRows.push([c,v,"st-in"]));
 if(!byCat.size)isRows.push(["No expenses recorded",0,"st-in"]);
 isRows.push(["Total operating expenses",totExp,"st-t"],["Net profit / (loss)",net,"st-t"],["Profit margin",revenue?(Math.round(net/revenue*1000)/10)+"%":"n/a","st-in"]);

 // Cash flow statement
 const inPer=x=>inP(x.t);
 const opening=start?tot(x=>x.t<start):0;
 const fromClients=tot(x=>x.b==="client"&&inPer(x)),expPaid=tot(x=>x.b==="exp"&&inPer(x)),invest=tot(x=>x.b==="inv"&&inPer(x));
 const cap=sumK("Owner Capital",inP),loanIn=sumK("Loan Received",inP),loanOut=-sumK("Loan Repayment",inP),draw=-sumK("Owner Drawings",inP);
 const netOp=fromClients+expPaid,netFin=cap+loanIn+loanOut+draw,netChange=netOp+invest+netFin;
 const cfRows=[
  ["Operating activities",null,"st-h"],["Cash received from clients",fromClients,"st-in"],["Operating expenses paid",expPaid,"st-in"],["Net cash from operating activities",netOp,"st-t"],
  ["Investing activities",null,"st-h"],["Assets purchased",invest,"st-in"],["Net cash from investing activities",invest,"st-t"],
  ["Financing activities",null,"st-h"],["Owner capital introduced",cap,"st-in"],["Loans received",loanIn,"st-in"],["Loan repayments",loanOut,"st-in"],["Owner drawings",draw,"st-in"],["Net cash from financing activities",netFin,"st-t"],
  ["Net increase / (decrease) in cash",netChange,"st-t"],["Opening cash",opening,"st-in"],["Closing cash",opening+netChange,"st-t"]
 ];

 // Balance sheet (as at today)
 const cash=tot(x=>x.t<=now);
 const invAll=invs.filter(x=>x.t<=now),ids=new Set(invAll.map(x=>x.id));
 const invoicedAll=sumA(invAll);
 const receivables=invoicedAll-sumA(pays.filter(x=>ids.has(x.invoice_id)&&x.t<=now));
 const le=t=>t<=now;
 const fixed=sumK("Asset Purchase",le),loans=sumK("Loan Received",le)-sumK("Loan Repayment",le);
 const capital=sumK("Owner Capital",le),drawings=sumK("Owner Drawings",le);
 const retained=invoicedAll-sumK("Expense",le)-depAll;
 const assets=cash+receivables+fixed-depAll,equity=capital-drawings+retained,diff=Math.round((assets-(loans+equity))*100)/100;
 const bsRows=[
  ["Assets",null,"st-h"],["Cash",cash,"st-in"],["Accounts receivable (unpaid invoices)",receivables,"st-in"],["Equipment and assets (at cost)",fixed,"st-in"],["Less: accumulated depreciation",-depAll,"st-in"],["Total assets",assets,"st-t"],
  ["Liabilities",null,"st-h"],["Loans outstanding",loans,"st-in"],["Total liabilities",loans,"st-t"],
  ["Owner's equity",null,"st-h"],["Owner capital",capital,"st-in"],["Less: owner drawings",-drawings,"st-in"],["Retained earnings (profit to date)",retained,"st-in"],["Total equity",equity,"st-t"],
  ["Total liabilities and equity",loans+equity,"st-t"],
  ["Check",diff===0?"Balanced ✓":"Difference "+fmt(diff)+". Check cancelled invoices or payments.","st-in"]
 ];

 host.replaceChildren();
 const stmt=(title,sub,rows)=>{
  const card=document.createElement("div");card.className="rpt-card";
  const h=document.createElement("h4");h.textContent=title+" ("+cur+")";card.appendChild(h);
  const s=document.createElement("small");s.className="rpt-sub";s.textContent=sub;card.appendChild(s);
  const table=document.createElement("table");table.className="st-table";
  rows.forEach(([l,v,c])=>{const tr=document.createElement("tr");tr.className=c;const a=document.createElement("td");a.textContent=l;const b=document.createElement("td");b.textContent=v===null?"":(typeof v==="number"?fmt(v):v);tr.append(a,b);table.appendChild(tr);});
  card.appendChild(table);host.appendChild(card);
 };
 stmt("Income Statement",label,isRows);
   mdaStmtExport={cur,label,asAt:now.toLocaleDateString(),isRows,cfRows,bsRows};
 stmt("Cash Flow Statement",label,cfRows);
 stmt("Balance Sheet","As at "+now.toLocaleDateString(),bsRows);
 const note=document.createElement("p");note.className="st-note";note.textContent=(d.depError?"Depreciation could not be loaded ("+d.depError+"). ":"Depreciation comes from posted journals. ")+"Simplified statements: no tax or unpaid expenses. Figures depend on the entries recorded.";mdaStmtExport.note=note.textContent;host.appendChild(note);
}

function renderEntries(){
 const host=document.getElementById("entriesList");if(!host||!mdaStData)return;
 host.replaceChildren();
 const rows=mdaStData.entries.slice(0,30);
 if(!rows.length){host.textContent="No entries yet.";return;}
 rows.forEach(x=>{
  const card=document.createElement("div");card.className="payment-entry";
  const p=document.createElement("p");p.textContent=x.entry_date+" · "+x.kind+(x.category?" · "+x.category:"")+" · "+mdaMoney(x.amount,x.currency)+(x.description?" · "+x.description:"");
  card.append(p);host.appendChild(card);
 });
}

document.getElementById("statementEntryForm").addEventListener("submit",async function(e){
 e.preventDefault();const msg=document.getElementById("statementsMessage");
 if(!(await checkMdaAdmin())){msg.textContent="Administrator access required.";return;}
 const amount=Number(document.getElementById("stAmount").value);
 if(!Number.isFinite(amount)||amount<=0){msg.textContent="Enter an amount greater than zero.";return;}
 const row={entry_date:document.getElementById("stDate").value,kind:document.getElementById("stKind").value,category:document.getElementById("stCategory").value.trim()||null,description:document.getElementById("stDesc").value.trim()||null,amount,currency:document.getElementById("stCurrency").value};
 msg.textContent="Saving...";
 const {error}=await supabaseClient.from("mda_finance_entries").insert([row]);
 if(error){msg.textContent="Unable to save entry: "+error.message;return;}
 this.reset();document.getElementById("stDate").value=new Date().toISOString().slice(0,10);
 await loadStatements();msg.textContent="Entry saved. Statements updated.";
});

document.getElementById("refreshReportsButton").addEventListener("click",loadStatements);
document.getElementById("reportCurrency").addEventListener("change",renderStatements);
document.getElementById("reportRange").addEventListener("change",renderStatements);

// Load statements automatically whenever the reports load (admin login)
const mdaLoadReportsOriginal=loadFinancialReports;
loadFinancialReports=async function(){await mdaLoadReportsOriginal();await loadStatements();};
window.loadFinancialReports=loadFinancialReports;
// ---------------- MDA STATEMENTS PDF ----------------
let mdaStmtExport=null;

async function downloadStatementsPDF(){
 const x=mdaStmtExport;
 if(!x){alert("Please load the statements first, then try again.");return;}
 if(!window.jspdf?.jsPDF){alert("The PDF library has not loaded. Please refresh the page and try again.");return;}
 try{
  const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
  const logo=await mdaPdfLogo();
  const stamp=new Date().toISOString().slice(0,10);
  mdaPdfHeader(doc,"Financial Statements","MDA-FS-"+x.cur+"-"+stamp);
  if(logo)doc.addImage(logo,"PNG",14,9,38,24);
  const fmt=v=>v<0?"("+mdaMoney(-v,x.cur)+")":mdaMoney(v,x.cur);
  let y=73;

  const section=(title,sub,rows,newPage)=>{
   if(newPage){doc.addPage();y=20;}
   doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(9,41,87);
   doc.text(title+" ("+x.cur+")",14,y);y+=6;
   doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(90,100,115);
   doc.text(sub,14,y);y+=8;
   doc.setFontSize(10);
   for(const [label,v,cls] of rows){
    if(y>268){doc.addPage();y=20;}
    if(cls==="st-h"){doc.setFillColor(238,243,250);doc.rect(14,y-4.8,182,7,"F");doc.setFont("helvetica","bold");doc.setTextColor(9,41,87);}
    else if(cls==="st-t"){doc.setDrawColor(9,41,87);doc.setLineWidth(.4);doc.line(14,y-4.8,196,y-4.8);doc.setFont("helvetica","bold");doc.setTextColor(23,36,58);}
    else{doc.setFont("helvetica","normal");doc.setTextColor(23,36,58);}
    const text=v===null?"":(typeof v==="number"?fmt(v):String(v));
    if(typeof v==="string"&&text.length>28){
     doc.text(label,20,y);y+=6;y=mdaPdfText(doc,text,20,y,170);y+=1;continue;
    }
    doc.text(label,cls==="st-in"?20:16,y);
    if(text)doc.text(text,194,y,{align:"right"});
    y+=7;
   }
  };

  section("Income Statement",x.label,x.isRows,false);
  section("Cash Flow Statement",x.label,x.cfRows,true);
  section("Balance Sheet","As at "+x.asAt,x.bsRows,true);

  y+=6;
  if(y>262){doc.addPage();y=20;}
  doc.setFont("helvetica","italic");doc.setFontSize(8);doc.setTextColor(90,100,115);
  mdaPdfText(doc,"Unaudited management statements. "+x.note,14,y,180,4);

  mdaPdfSave(doc,"MDA_Financial_Statements_"+x.cur+"_"+stamp);
 }catch(err){
  console.error("Statements PDF error:",err);
  alert("Unable to generate the statements PDF: "+(err.message||err));
 }
}
document.getElementById("downloadStatementsPdfButton").addEventListener("click",downloadStatementsPDF);
  
// ---------------- MDA PAYMENT RECEIPTS ----------------
function mdaAddReceiptButton(entry,payment){
 if(!payment||payment.status!=="Verified")return;
 const b=document.createElement("button");
 b.type="button";b.className="btn btn-blue";b.textContent="Download Receipt";
 b.addEventListener("click",()=>downloadMdaReceiptPDF(payment.id,b));
 entry.appendChild(b);
}
async function downloadMdaReceiptPDF(paymentId,button){
 const label=button?button.textContent:"";
 try{
  if(!window.jspdf?.jsPDF){alert("The PDF library has not loaded. Please refresh the page and try again.");return;}
  if(button){button.disabled=true;button.textContent="Preparing...";}
  const {data:sessionData}=await supabaseClient.auth.getSession();
  const user=sessionData?.session?.user;
  if(!user){alert("Please log in again to download this receipt.");return;}

  const {data:pay,error}=await supabaseClient.from("payments")
   .select("id,invoice_id,client_id,amount,currency,payment_method,payment_reference,status,created_at,verified_at")
   .eq("id",paymentId).single();
  if(error||!pay)throw error||new Error("Payment not found.");
  if(pay.status!=="Verified")throw new Error("A receipt is only available for verified payments.");
  const isAdmin=await checkMdaAdmin();
  if(!isAdmin&&pay.client_id!==user.id)throw new Error("You are not authorised to download this receipt.");

  const [invRes,profRes,allRes]=await Promise.all([
   supabaseClient.from("invoices").select("id,invoice_number,quotation_id,currency,total").eq("id",pay.invoice_id).maybeSingle(),
   supabaseClient.from("profiles").select("full_name,email,phone,address,country,client_number").eq("id",pay.client_id).single(),
   supabaseClient.from("payments").select("id,amount,created_at,verified_at").eq("invoice_id",pay.invoice_id).eq("status","Verified")
  ]);
  if(invRes.error)throw invRes.error;
  if(profRes.error)throw profRes.error;
  if(allRes.error)throw allRes.error;
  const inv=invRes.data||{},profile=profRes.data||{};
  const cur=pay.currency||inv.currency||"USD";

  let request={};
  if(inv.quotation_id){
   const {data:q}=await supabaseClient.from("quotations").select("request_id").eq("id",inv.quotation_id).maybeSingle();
   if(q?.request_id){const {data:r}=await supabaseClient.from("service_requests").select("service_name,service_category").eq("id",q.request_id).maybeSingle();request=r||{};}
  }

  const when=p=>new Date(p.verified_at||p.created_at).getTime();
  const ordered=(allRes.data||[]).slice().sort((a,b)=>when(a)-when(b)||String(a.id).localeCompare(String(b.id)));
  let paidToDate=0;
  for(const p of ordered){paidToDate+=Number(p.amount||0);if(p.id===pay.id)break;}
  const invoiceTotal=Number(inv.total||0);
  const balance=Math.max(0,invoiceTotal-paidToDate);
  const paidInFull=invoiceTotal>0&&balance<0.005;
  const receiptNo="RCT-"+String(pay.id).replace(/-/g,"").slice(0,8).toUpperCase();
  const dateText=new Date(pay.verified_at||pay.created_at).toLocaleDateString();

  const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
  const logo=await mdaPdfLogo();
  mdaPdfHeader(doc,"Payment Receipt",receiptNo);
  if(logo)doc.addImage(logo,"PNG",14,9,38,24);

  let y=73;
  doc.setFontSize(10);doc.setTextColor(23,36,58);doc.setFont("helvetica","bold");
  doc.text("RECEIVED FROM",14,y);y+=7;
  doc.setFont("helvetica","normal");
  [
   "Client: "+(profile.full_name||"Client"),
   "Client Number: "+(profile.client_number||"Not available"),
   "Email: "+(profile.email||""),
   "Phone: "+(profile.phone||""),
   "Address: "+[profile.address,profile.country].filter(Boolean).join(", ")
  ].forEach(line=>{y=mdaPdfText(doc,line,14,y,180);});

  y+=6;
  doc.setFillColor(243,246,251);doc.rect(14,y-5,182,24,"F");
  doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(86,100,122);
  doc.text("Amount received",20,y+2);
  doc.setFont("helvetica","bold");doc.setFontSize(20);doc.setTextColor(9,41,87);
  doc.text(mdaMoney(pay.amount,cur),20,y+13);
  doc.setDrawColor(paidInFull?22:245,paidInFull?139:189,paidInFull?80:40);doc.setLineWidth(.8);
  doc.setTextColor(paidInFull?22:176,paidInFull?139:128,paidInFull?80:0);
  doc.setFontSize(11);
  doc.roundedRect(148,y+1,44,12,2,2,"S");
  doc.text(paidInFull?"PAID IN FULL":"PART PAYMENT",170,y+8.5,{align:"center"});
  y+=30;

  doc.setFontSize(10);doc.setTextColor(23,36,58);doc.setFont("helvetica","bold");
  doc.text("PAYMENT DETAILS",14,y);y+=7;
  doc.setFont("helvetica","normal");
  [
   "Receipt number: "+receiptNo,
   "Date verified: "+dateText,
   "Payment method: "+(pay.payment_method||"Not specified"),
   "Payment reference: "+(pay.payment_reference||"Not supplied"),
   "Invoice: "+(inv.invoice_number||"Not available"),
   "Service: "+(request.service_name||request.service_category||"Professional services")
  ].forEach(line=>{y=mdaPdfText(doc,line,14,y,180);});

  y+=6;
  doc.setFont("helvetica","bold");doc.text("INVOICE SUMMARY",14,y);y+=7;
  doc.setFont("helvetica","normal");
  [["Invoice total",invoiceTotal],["Total paid to date (verified)",paidToDate],["Balance remaining",balance]].forEach(([l,v],i)=>{
   doc.setFont("helvetica",i===2?"bold":"normal");
   doc.text(l,14,y);doc.text(mdaMoney(v,cur),194,y,{align:"right"});y+=7;
  });

  y+=8;
  doc.setFont("helvetica","normal");doc.setFontSize(10);
  y=mdaPdfText(doc,paidInFull
   ?"This invoice is now fully paid. Completed deliverables are released to your portal. Thank you for choosing Motion Digital & Accounts Services."
   :"This receipt confirms the payment above was received and verified by MDA. The remaining balance is payable before final deliverables are released.",14,y,180,5);

  mdaPdfSave(doc,"MDA_Receipt_"+receiptNo);
 }catch(err){
  console.error("Receipt PDF error:",err);
  alert("Unable to generate receipt: "+(err.message||err));
 }finally{
  if(button){button.disabled=false;button.textContent=label;}
 }
}
window.downloadMdaReceiptPDF=downloadMdaReceiptPDF;
  
// MDA AUTOMATIC IDLE SESSION TIMEOUT
const MDA_IDLE_TIMEOUT = 15 * 60 * 1000;
let mdaIdleTimer = null;
let mdaIdleListenersInstalled = false;

function resetMdaIdleTimer() {
    if (mdaIdleTimer) clearTimeout(mdaIdleTimer);

    mdaIdleTimer = setTimeout(() => {
        logoutClient("expired");
    }, MDA_IDLE_TIMEOUT);
}

function startMdaIdleTimer() {
    if (!mdaIdleListenersInstalled) {
        [
            "mousemove",
            "mousedown",
            "keydown",
            "touchstart",
            "scroll",
            "click"
        ].forEach(eventName => {
            document.addEventListener(eventName, resetMdaIdleTimer, {
                passive: true
            });
        });

        mdaIdleListenersInstalled = true;
    }

    resetMdaIdleTimer();
}

function stopMdaIdleTimer() {
    if (mdaIdleTimer) {
        clearTimeout(mdaIdleTimer);
        mdaIdleTimer = null;
    }

    if (mdaIdleListenersInstalled) {
        [
            "mousemove",
            "mousedown",
            "keydown",
            "touchstart",
            "scroll",
            "click"
        ].forEach(eventName => {
            document.removeEventListener(eventName, resetMdaIdleTimer);
        });

        mdaIdleListenersInstalled = false;
    }
}

async function loadClientDashboard(user){
 const message=document.getElementById("loginMessage");message.textContent="Loading your client account...";
 const {data:profile,error}=await supabaseClient.from("profiles").select("client_number, full_name, email, phone, whatsapp, country, address").eq("id",user.id).single();
 if(error){message.textContent="Your account was authenticated, but your client profile could not be loaded. Please contact MDA.";console.error("Client profile load failed:",error);return;}
 document.getElementById("clientWelcome").textContent="Welcome, "+(profile.full_name||"MDA Client");
 document.getElementById("clientNumber").textContent=profile.client_number||"Pending";document.getElementById("clientEmail").textContent=profile.email||user.email||"";
 document.getElementById("profileName").value=profile.full_name||"";document.getElementById("profileEmail").value=profile.email||user.email||"";
 document.getElementById("profilePhone").value=profile.phone||"";document.getElementById("profileWhatsapp").value=profile.whatsapp||"";
 document.getElementById("profileCountry").value=profile.country||"";document.getElementById("profileAddress").value=profile.address||"";

 startMdaIdleTimer();

 message.textContent="";
 if(await checkMdaAdmin()){showPortalForm("adminDashboard");await loadAdminDashboard();}else{showPortalForm("dashboard");}
}

async function logoutClient(reason = "manual") {
    stopMdaIdleTimer();

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    [
        "dashboardBox",
        "adminDashboardBox",
        "serviceRequestsBox",
        "registerBox",
        "resetBox",
        "newPasswordBox"
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
    });

    document.getElementById("loginForm").reset();
    document.getElementById("loginPassword").value = "";

    showPortalForm("login");

    if (reason === "expired") {
        setMessage("loginMessage", "Your session expired after 15 minutes of inactivity. Please log in again.");
    } else {
        setMessage("loginMessage", "You have logged out successfully.");
    }
}

window.logoutClient = logoutClient;
window.loadMyServiceRequests = loadMyServiceRequests;
window.loadAdminDashboard = loadAdminDashboard;

async function checkExistingClientSession(){
 if(mdaPasswordRecoveryMode){showPortalForm("newPassword");return;}
 const {data,error}=await supabaseClient.auth.getSession();if(error){console.error("Could not check existing session:",error);return;}
 if(data.session?.user)await loadClientDashboard(data.session.user);
}

// Supabase emits PASSWORD_RECOVERY when the user follows a password-reset link.
// Show the new-password form instead of routing the recovery session to the dashboard.
supabaseClient.auth.onAuthStateChange((event,session)=>{
 if(event==="PASSWORD_RECOVERY"){
  mdaPasswordRecoveryMode=true;
  setTimeout(()=>showPortalForm("newPassword"),0);
 }
});
if(mdaPasswordRecoveryMode){showPortalForm("newPassword");}
  // ---------------- MDA TABBED DASHBOARDS ----------------
(function(){
 const st=document.createElement("style");
 st.textContent=".mda-tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 10px;margin:14px 0 6px;border-bottom:2px solid #e0e7f1;-webkit-overflow-scrolling:touch}.mda-tab{flex:0 0 auto;background:#eef3fa;color:#092957;border:0;border-radius:20px;padding:10px 16px;font-weight:bold;font-size:14px;cursor:pointer;white-space:nowrap}.mda-tab.on{background:#092957;color:#fff;box-shadow:0 2px 8px rgba(9,41,87,.3)}.mda-panel{display:none;padding-top:8px}.mda-panel.on{display:block}.mda-filters{background:#f3f6fb;border:1px solid #dbe4f0;border-radius:10px;padding:12px 14px;margin:10px 0}";
 document.head.appendChild(st);
})();

function mdaMakeTabs(boxId,groups,filterTabs){
 const box=document.getElementById(boxId);
 if(!box||box.dataset.tabbed)return;
 box.dataset.tabbed="1";
 const keep=el=>el.id==="adminMessage"||(el.getAttribute("onclick")||"").includes("logoutClient");
 const kids=[...box.children];
 const anchor=kids.find(keep)||null;
 const bar=document.createElement("div");bar.className="mda-tabs";bar.setAttribute("role","tablist");
 const wrap=document.createElement("div");
 const panels={},buttons={};
 groups.forEach(g=>{
  const p=document.createElement("div");p.className="mda-panel";panels[g.key]=p;wrap.appendChild(p);
  const b=document.createElement("button");b.type="button";b.className="mda-tab";b.textContent=g.label;b.setAttribute("role","tab");buttons[g.key]=b;bar.appendChild(b);
 });
 let current=null;
 kids.forEach(el=>{
  if(keep(el)){current=null;return;}
  if(el.tagName==="H3"){const t=el.textContent.trim();const g=groups.find(x=>x.prefixes.some(pr=>t.startsWith(pr)));if(g)current=g.key;}
  if(!current)return;
  if(el.tagName==="HR"){el.remove();return;}
  panels[current].appendChild(el);
 });
 const filters=document.createElement("div");filters.className="mda-filters";
 if(filterTabs.length){["label[for=reportCurrency]","#reportCurrency","label[for=reportRange]","#reportRange","#refreshReportsButton"].forEach(s=>{const e=box.querySelector(s);if(e)filters.appendChild(e);});}
 box.insertBefore(bar,anchor);box.insertBefore(wrap,anchor);
 function select(key){
  Object.keys(panels).forEach(k=>{panels[k].classList.toggle("on",k===key);buttons[k].classList.toggle("on",k===key);buttons[k].setAttribute("aria-selected",k===key);});
  if(filters.childNodes.length&&filterTabs.includes(key)){const h=panels[key].querySelector("h3");if(h)h.after(filters);}
  if(typeof mdaCharts!=="undefined")mdaCharts.forEach(c=>{try{c.resize();}catch(_){}});
  try{sessionStorage.setItem("mdaTab:"+boxId,key);}catch(_){}
 }
 bar.addEventListener("click",e=>{const b=e.target.closest(".mda-tab");if(!b)return;const k=Object.keys(buttons).find(x=>buttons[x]===b);if(k)select(k);});
 let first=groups[0].key;
 try{const s=sessionStorage.getItem("mdaTab:"+boxId);if(s&&panels[s])first=s;}catch(_){}
 select(first);
}

mdaMakeTabs("adminDashboardBox",[
 {key:"clients",label:"Clients & Requests",prefixes:["Registered Clients","Service Request Management"]},
 {key:"quotes",label:"Quotations",prefixes:["Quotation Management"]},
 {key:"invoices",label:"Invoices & Payments",prefixes:["Invoice Management"]},
 {key:"docs",label:"Documents",prefixes:["Client Document Management"]},
 {key:"reports",label:"Reports",prefixes:["Financial Reports"]},
 {key:"statements",label:"Statements",prefixes:["Financial Statements"]}
],["reports","statements"]);

mdaMakeTabs("dashboardBox",[
 {key:"profile",label:"My Profile",prefixes:["My Profile"]},
 {key:"requests",label:"Requests",prefixes:["My Service Requests"]},
 {key:"quotes",label:"Quotations",prefixes:["My Quotations"]},
 {key:"invoices",label:"Invoices & Payments",prefixes:["My Invoices"]},
 {key:"docs",label:"Documents",prefixes:["My Documents"]}
],[]);
  // ---------------- MDA POCKET HOME (tiles) ----------------
(function(){
 const st=document.createElement("style");
 st.textContent="[data-pockets] .mda-tabs{display:none}.pk-home .mda-panel{display:none!important}.pk-home .pk-back{display:none}.pk-opened .pk-homeview{display:none}.pk-opened>.service-grid{display:none}.pk-sum:empty{display:none}.pk-sum{background:#092957;color:#fff;border-radius:22px;padding:22px 26px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:18px;margin:14px 0}.pk-sum div+div{border-left:1px solid #2a4a8a;padding-left:18px}.pk-sum small{display:block;font-size:12px;color:#b9cdf0}.pk-sum b{display:block;font-size:20px;margin-top:4px;overflow-wrap:anywhere}.pk-sum em{font-style:normal;font-size:12px;color:#F5BD28}.pk-sec{margin:18px 0 10px;font-size:13px;letter-spacing:.08em;color:#56647a}.pk-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}.pk-tile{background:#fff;border:1px solid #e0e7f1;border-radius:20px;padding:22px;box-shadow:0 6px 20px rgba(9,41,87,.06);display:flex;flex-direction:column;gap:6px;min-width:0}.pk-ico{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:8px}.pk-ico svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.pk-tile h3{margin:0;font-size:17px;color:#092957}.pk-tile p{margin:0;font-size:13px;color:#56647a;flex:1}.pk-go{margin-top:12px;align-self:flex-start;background:#eef3fa;color:#092957;border:0;font-weight:bold;font-size:13px;border-radius:10px;padding:12px 16px;cursor:pointer}.pk-go:hover{background:#092957;color:#fff}.pk-back{background:#eef3fa;color:#092957;border:0;border-radius:10px;padding:12px 16px;font-weight:bold;cursor:pointer;margin:10px 0}";
 document.head.appendChild(st);
})();

function mdaMakePockets(boxId,tiles,withSummary){
 const box=document.getElementById(boxId);
 if(!box||box.dataset.pockets||!box.querySelector(".mda-tabs"))return;
 box.dataset.pockets="1";
 const bar=box.querySelector(".mda-tabs"),wrap=bar.nextElementSibling;
 const home=document.createElement("div");home.className="pk-homeview";
 if(withSummary){const s=document.createElement("section");s.className="pk-sum";s.id="pocketSummary";home.appendChild(s);}
 const lab=document.createElement("h4");lab.className="pk-sec";lab.textContent="YOUR POCKETS";home.appendChild(lab);
 const grid=document.createElement("section");grid.className="pk-tiles";
 function show(isHome){box.classList.toggle("pk-home",isHome);box.classList.toggle("pk-opened",!isHome);}
 function openPocket(i){const b=bar.children[i];if(b)b.click();show(false);box.scrollIntoView({behavior:"smooth",block:"start"});}
 tiles.forEach((t,i)=>{
  const tile=document.createElement("div");tile.className="pk-tile";
  const ic=document.createElement("div");ic.className="pk-ico";ic.style.background=t.bg;ic.style.color=t.fg;
  ic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+t.icon+'</svg>';
  const h=document.createElement("h3");h.textContent=t.title;
  const p=document.createElement("p");p.textContent=t.desc;
  const b=document.createElement("button");b.type="button";b.className="pk-go";b.textContent="Open pocket";
  b.addEventListener("click",()=>openPocket(i));
  tile.append(ic,h,p,b);grid.appendChild(tile);
 });
 home.appendChild(grid);
 const back=document.createElement("button");back.type="button";back.className="pk-back";back.textContent="← All pockets";
 back.addEventListener("click",()=>{show(true);box.scrollIntoView({behavior:"smooth",block:"start"});});
 box.insertBefore(home,bar);box.insertBefore(back,wrap);
 show(true);
}

const MDA_IC={
 person:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/>',
 list:'<path d="M4 6h16M4 12h16M4 18h10"/>',
 quote:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',
 card:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
 folder:'<path d="M3 7h6l2 2h10v10H3z"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 stmt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>'
};

mdaMakePockets("adminDashboardBox",[
 {title:"Clients & Requests",desc:"View clients and update request status",icon:MDA_IC.person,bg:"#e5eeff",fg:"#0755D8"},
 {title:"Quotations",desc:"Create, issue and track quotations",icon:MDA_IC.quote,bg:"#fff3cf",fg:"#8a6500"},
 {title:"Invoices & Payments",desc:"Verify payments and issue receipts",icon:MDA_IC.card,bg:"#dcf5e8",fg:"#0f6b3c"},
 {title:"Documents",desc:"Upload and manage client files",icon:MDA_IC.folder,bg:"#efe6fb",fg:"#6b3fa0"},
 {title:"Reports",desc:"Income, services, methods and charts",icon:MDA_IC.chart,bg:"#e5eeff",fg:"#092957"},
 {title:"Statements",desc:"Income statement, cash flow, balance sheet",icon:MDA_IC.stmt,bg:"#fde8e5",fg:"#a3321f"}
],true);

mdaMakePockets("dashboardBox",[
 {title:"My Profile",desc:"Update your personal details",icon:MDA_IC.person,bg:"#e5eeff",fg:"#0755D8"},
 {title:"My Requests",desc:"Submit and track service requests",icon:MDA_IC.list,bg:"#fff3cf",fg:"#8a6500"},
 {title:"Quotations",desc:"Accept or reject your quotations",icon:MDA_IC.quote,bg:"#efe6fb",fg:"#6b3fa0"},
 {title:"Invoices & Payments",desc:"Pay invoices and download receipts",icon:MDA_IC.card,bg:"#dcf5e8",fg:"#0f6b3c"},
 {title:"My Documents",desc:"Upload and download your files",icon:MDA_IC.folder,bg:"#fde8e5",fg:"#a3321f"}
],false);

function mdaPocketRefresh(){
 const data=mdaReportData,el=document.getElementById("pocketSummary");
 if(!data||!el)return;
 const ok=data.payments.filter(p=>p.status==="Verified");
 const curOf=p=>p.currency||(data.invoices.find(i=>i.id===p.invoice_id)||{}).currency||"USD";
 const sum=(arr,c)=>arr.filter(p=>curOf(p)===c).reduce((s,p)=>s+Number(p.amount||0),0);
 const out={USD:0,ZWG:0};
 data.invoices.forEach(i=>{
  if(["Paid","Cancelled"].includes(i.status))return;
  const paid=ok.filter(p=>p.invoice_id===i.id).reduce((s,p)=>s+Number(p.amount||0),0);
  const bal=Math.max(0,Number(i.total||0)-paid),c=i.currency||"USD";
  if(bal>0)out[c]=(out[c]||0)+bal;
 });
 const pend=data.payments.filter(p=>p.status==="Pending Verification").length;
 el.replaceChildren();
 [["Received (USD)",mdaMoney(sum(ok,"USD"),"USD"),"all time, verified"],
  ["Received (ZWG)",mdaMoney(sum(ok,"ZWG"),"ZWG"),"all time, verified"],
  ["Outstanding",mdaMoney(out.USD,"USD")+" / "+mdaMoney(out.ZWG,"ZWG"),"open invoices"],
  ["Needs review",pend+" payment"+(pend===1?"":"s"),"awaiting verification"]
 ].forEach(([l,v,s])=>{
  const box=document.createElement("div");
  const a=document.createElement("small");a.textContent=l;
  const b=document.createElement("b");b.textContent=v;
  const c=document.createElement("em");c.textContent=s;
  box.append(a,b,c);el.appendChild(box);
 });
}

const mdaPocketsPrevReports=loadFinancialReports;
loadFinancialReports=async function(){await mdaPocketsPrevReports();mdaPocketRefresh();};
window.loadFinancialReports=loadFinancialReports;

function mdaPocketsHome(){
 ["adminDashboardBox","dashboardBox"].forEach(id=>{const b=document.getElementById(id);if(b&&b.dataset.pockets){b.classList.add("pk-home");b.classList.remove("pk-opened");}});
}
const mdaPocketsPrevShow=showPortalForm;
showPortalForm=function(name){mdaPocketsPrevShow.apply(this,arguments);if(name==="adminDashboard"||name==="dashboard")mdaPocketsHome();};
window.showPortalForm=showPortalForm;
checkExistingClientSession();

;

(function(){
"use strict";
const $=id=>document.getElementById(id);
let accounts=[], journalLines=[], journalBankAccounts=[];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
const today=new Date().toISOString().slice(0,10);
if($("mdaJDate"))$("mdaJDate").value=today;
if($("mdaReportTo"))$("mdaReportTo").value=today;
if($("mdaReportFrom"))$("mdaReportFrom").value=new Date(new Date().getFullYear(),0,1).toISOString().slice(0,10);

function message(t){if($("mdaJournalMessage"))$("mdaJournalMessage").textContent=t;}
function addLine(){
 journalLines.push({account_id:"",bank_account_id:"",description:"",debit:"",credit:""});
 renderLines();
}
function renderLines(){
 const body=$("mdaJournalLines")?.querySelector("tbody");if(!body)return;
 body.innerHTML=journalLines.map((l,i)=>`<tr>
 <td><select data-i="${i}" data-k="account_id"><option value="">Select account</option>${accounts.filter(a=>a.is_active).map(a=>`<option value="${a.id}" ${l.account_id===a.id?"selected":""}>${esc(a.account_code)} - ${esc(a.account_name)}</option>`).join("")}</select></td>
 <td><select data-i="${i}" data-k="bank_account_id"><option value="">${journalBankAccounts.some(b=>b.account_id===l.account_id)?"Select physical bank account *":"Not a bank line"}</option>${journalBankAccounts.filter(b=>b.account_id===l.account_id).map(b=>`<option value="${b.id}" ${l.bank_account_id===b.id?"selected":""}>${esc(b.account_name)} (${esc(b.currency)})</option>`).join("")}</select></td>
 <td><input data-i="${i}" data-k="description" value="${esc(l.description)}" placeholder="Line detail"></td>
 <td><input data-i="${i}" data-k="debit" type="number" min="0" step="0.01" value="${esc(l.debit)}"></td>
 <td><input data-i="${i}" data-k="credit" type="number" min="0" step="0.01" value="${esc(l.credit)}"></td>
 <td><button type="button" data-remove="${i}" aria-label="Remove line">×</button></td></tr>`).join("");
 body.querySelectorAll("[data-i]").forEach(el=>el.addEventListener("change",()=>{const i=Number(el.dataset.i);journalLines[i][el.dataset.k]=el.value;if(el.dataset.k==="account_id"){journalLines[i].bank_account_id="";renderLines();}else totals();}));
 body.querySelectorAll("[data-remove]").forEach(el=>el.addEventListener("click",()=>{journalLines.splice(Number(el.dataset.remove),1);renderLines();}));
 totals();
}
function totals(){
 const d=journalLines.reduce((a,l)=>a+Number(l.debit||0),0),c=journalLines.reduce((a,l)=>a+Number(l.credit||0),0);
 $("mdaJournalTotals").textContent=`Debit: ${money(d)} | Credit: ${money(c)} | Difference: ${money(d-c)}`;
}
async function loadAccounts(){
 const {data,error}=await supabaseClient.from("mda_accounts").select("id,account_code,account_name,account_type,normal_balance,is_active").order("account_code");
 if(error)throw error;accounts=data||[];
 const {data:bankData,error:bankError}=await supabaseClient.from("mda_bank_accounts").select("id,account_name,currency,account_id,is_active").eq("is_active",true).order("account_name");
 if(bankError)throw bankError;journalBankAccounts=bankData||[];
 $("mdaAccountsView").innerHTML=`<div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Code</td><td>Account</td><td>Type</td><td>Status</td></tr></thead><tbody>${accounts.map(a=>`<tr><td>${esc(a.account_code)}</td><td>${esc(a.account_name)}</td><td>${esc(a.account_type)}</td><td>${a.is_active?"Active":"Inactive"}</td></tr>`).join("")}</tbody></table></div>`;
 $("mdaLedgerAccount").innerHTML=accounts.map(a=>`<option value="${a.id}">${esc(a.account_code)} - ${esc(a.account_name)}</option>`).join("");
 addLine();addLine();
}
async function saveJournal(post){
 const desc=$("mdaJDesc").value.trim(),date=$("mdaJDate").value,currency=$("mdaJCurrency").value;
 if(!date||!desc){message("Enter the journal date and description.");return;}
 const clean=journalLines.map(l=>({...l,debit:Number(l.debit||0),credit:Number(l.credit||0)}));
 if(clean.length<2||clean.some(l=>!l.account_id||((l.debit>0)===(l.credit>0)))){message("Each of at least two lines must have an account and either a debit or a credit.");return;}
 for(const l of clean){const mapped=journalBankAccounts.filter(b=>b.account_id===l.account_id);if(mapped.length&&!l.bank_account_id){message("Select the physical bank account for every bank GL journal line.");return;}if(l.bank_account_id&&!mapped.some(b=>b.id===l.bank_account_id&&b.currency===currency)){message("The selected physical bank account does not match this GL account and journal currency.");return;}}
 const debit=clean.reduce((a,l)=>a+l.debit,0),credit=clean.reduce((a,l)=>a+l.credit,0);
 if(debit<=0||Math.abs(debit-credit)>0.009){message("Journal is not balanced. Total debits must equal total credits.");return;}
 message("Saving journal...");
 const {data:head,error:he}=await supabaseClient.from("mda_journal_entries").insert({journal_date:date,description:desc,status:"Draft"}).select("id").single();
 if(he){message("Could not save journal: "+he.message);return;}
 const rows=clean.map((l,i)=>({journal_id:head.id,line_number:i+1,account_id:l.account_id,bank_account_id:l.bank_account_id||null,description:l.description||desc,debit:l.debit,credit:l.credit,currency}));
 const {error:le}=await supabaseClient.from("mda_journal_lines").insert(rows);
 if(le){message("Draft header saved, but its lines failed: "+le.message+" Journal ID: "+head.id);return;}
 if(post){
  const {error:pe}=await supabaseClient.rpc("mda_post_journal",{p_journal_id:head.id});
  if(pe){message("Draft saved but posting failed: "+pe.message+" Journal ID: "+head.id);await loadRegister();return;}
  message("Journal successfully posted.");
 }else message("Journal saved as Draft.");
 journalLines=[{account_id:"",bank_account_id:"",description:"",debit:"",credit:""},{account_id:"",bank_account_id:"",description:"",debit:"",credit:""}];
 $("mdaJDesc").value="";renderLines();await loadRegister();await renderReports();
}
async function cancelDraftJournal(journalId){
 if(!(await checkMdaAdmin())){message("Administrator access required to cancel a draft journal.");return;}
 const reason=window.prompt("Enter the reason for cancelling this draft journal. This reason will be retained in the accounting record:");
 if(reason===null)return;
 if(!reason.trim()){message("Cancellation was not submitted. A reason is required.");return;}
 if(!window.confirm("Cancel this draft journal? This action will be recorded and the journal cannot be edited or posted afterwards."))return;
 message("Cancelling draft journal...");
 const {error}=await supabaseClient.rpc("mda_cancel_draft_journal",{
  p_journal_id:journalId,
  p_reason:reason.trim()
 });
 if(error){message("Unable to cancel draft journal: "+error.message);return;}
 message("Draft journal cancelled successfully. The cancellation reason and audit details have been recorded.");
 await loadRegister();
}
async function loadRegister(){
 const {data,error}=await supabaseClient.from("mda_journal_entries").select("id,journal_number,journal_date,description,status,posted_at,cancelled_at,cancelled_by,cancellation_reason,reverses_journal_id").order("journal_date",{ascending:false}).limit(100);
 if(error){$("mdaJournalRegister").textContent="Unable to load journal register: "+error.message;return;}
 const {data:reversals,error:rve}=await supabaseClient.from("mda_journal_entries").select("reverses_journal_id").not("reverses_journal_id","is",null).neq("status","Cancelled");
 if(rve){$("mdaJournalRegister").textContent="Unable to load journal register: "+rve.message;return;}
 const reversed=new Set((reversals||[]).map(r=>r.reverses_journal_id));
 const rows=(data||[]).map(j=>{
  const action=j.status==="Posted"&&!j.reverses_journal_id?(reversed.has(j.id)?"Reversed":`<button class="btn" type="button" data-reverse-journal="${esc(j.id)}">Reverse</button>`):j.status==="Draft"?`<button class="btn" type="button" data-cancel-journal="${esc(j.id)}">Cancel Draft</button>`:"—";
  const cancellation=j.status==="Cancelled"?`<div><strong>Cancelled:</strong> ${esc(j.cancelled_at?new Date(j.cancelled_at).toLocaleString():"Date unavailable")}</div><div><strong>Cancelled by (user ID):</strong> ${esc(j.cancelled_by||"Not recorded")}</div><div><strong>Reason:</strong> ${esc(j.cancellation_reason||"Not recorded")}</div>`:"—";
  return `<tr><td>${esc(j.journal_number)}</td><td>${esc(j.journal_date)}</td><td>${esc(j.description)}</td><td>${esc(j.status)}</td><td>${cancellation}</td><td>${action}</td></tr>`;
 }).join("");
 $("mdaJournalRegister").innerHTML=`<div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>No.</td><td>Date</td><td>Description</td><td>Status</td><td>Cancellation details</td><td>Action</td></tr></thead><tbody>${rows||'<tr><td colspan="6">No journal entries found.</td></tr>'}</tbody></table></div><p class="st-note">Only Draft journals can be cancelled. Posted, reversed and cancelled journals cannot be cancelled again. A cancellation reason is mandatory.</p>`;
 $("mdaJournalRegister").querySelectorAll("[data-reverse-journal]").forEach(button=>button.addEventListener("click",()=>reverseJournal(button.dataset.reverseJournal)));
 $("mdaJournalRegister").querySelectorAll("[data-cancel-journal]").forEach(button=>button.addEventListener("click",()=>cancelDraftJournal(button.dataset.cancelJournal)));
}
async function mdaAll(query){
 let out=[];
 for(let i=0;;i+=1000){const {data,error}=await query().order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}
}
async function reverseJournal(journalId){
 const date=window.prompt("Reversal date (YYYY-MM-DD):",new Date().toLocaleDateString("en-CA"));
 if(date===null)return;
 const reason=window.prompt("Reason for the reversal:");
 if(reason===null)return;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())||!reason.trim()){message("A date (YYYY-MM-DD) and a reason are required.");return;}
 if(!window.confirm("Post an equal and opposite journal? This cannot be undone."))return;
 message("Reversing journal...");
 const {error}=await supabaseClient.rpc("mda_reverse_journal",{p_journal_id:journalId,p_date:date.trim(),p_reason:reason.trim()});
 if(error){message("Unable to reverse journal: "+error.message);return;}
 message("Journal reversed.");
 await loadRegister();await renderReports();await loadWorkingCapital();
}
async function fetchPosted(){
 const to=$("mdaReportTo").value||today,from=$("mdaReportFrom").value||"1900-01-01",cur=$("mdaReportCurrency").value;
 const heads=await mdaAll(()=>supabaseClient.from("mda_journal_entries").select("id,journal_number,journal_date,description,status").eq("status","Posted").lte("journal_date",to));
 heads.sort((a,b)=>a.journal_date.localeCompare(b.journal_date));
 if(!heads.length)return {heads:[],lines:[],cur,from,to};
 const lines=await mdaAll(()=>supabaseClient.from("mda_journal_lines").select("id,journal_id,account_id,debit,credit,currency,line_number,description").eq("currency",cur));
 const hmap=new Map(heads.map(h=>[h.id,h]));
 return {heads:heads.filter(h=>h.journal_date>=from),allHeads:heads,lines:(lines||[]).map(l=>({...l,head:hmap.get(l.journal_id)})).filter(l=>l.head),cur,from,to};
}
async function renderReports(){
 const host=$("mdaAccountingReports");if(!host)return;
 host.textContent="Loading posted-journal reports...";
 try{
 const d=await fetchPosted(),period=d.lines.filter(l=>l.head.journal_date>=d.from),upto=d.lines;
 const accMap=new Map(accounts.map(a=>[a.id,a]));
 const balance=(arr,id)=>arr.filter(l=>l.account_id===id).reduce((v,l)=>v+Number(l.debit)-Number(l.credit),0);
 const rows=accounts.map(a=>({a,net:balance(upto,a.id)}));
 const tb=rows.map(r=>`<tr><td>${esc(r.a.account_code)} - ${esc(r.a.account_name)}</td><td>${money(Math.max(r.net,0))}</td><td>${money(Math.max(-r.net,0))}</td></tr>`).join("");
 const sumType=(type,arr)=>accounts.filter(a=>a.account_type===type).reduce((s,a)=>s+arr.filter(l=>l.account_id===a.id).reduce((v,l)=>v+(a.normal_balance==="Credit"?Number(l.credit)-Number(l.debit):Number(l.debit)-Number(l.credit)),0),0);
 const revenue=accounts.filter(a=>a.account_type==="Income"&&a.account_code!=="4100").reduce((s,a)=>s+period.filter(l=>l.account_id===a.id).reduce((v,l)=>v+l.credit-l.debit,0),0),direct=sumType("Cost of Sales",period),expenses=sumType("Expense",period);
 const other=accounts.filter(a=>a.account_code==="4100").reduce((s,a)=>s+period.filter(l=>l.account_id===a.id).reduce((v,l)=>v+l.credit-l.debit,0),0);
 const finance=accounts.filter(a=>a.account_code==="7000").reduce((s,a)=>s+period.filter(l=>l.account_id===a.id).reduce((v,l)=>v+l.debit-l.credit,0),0);
 const tax=accounts.filter(a=>a.account_code==="7100").reduce((s,a)=>s+period.filter(l=>l.account_id===a.id).reduce((v,l)=>v+l.debit-l.credit,0),0);
 const operating=expenses-finance-tax, gross=revenue-direct, net=gross-operating-finance-tax+other;
 const line=(label,val,bold=false)=>`<tr class="${bold?"st-t":""}"><td>${label}</td><td>${money(val)}</td></tr>`;
 const isHtml=`<table class="st-table"><tr class="st-h"><td>Income Statement (${d.cur})</td><td>${esc(d.from)} to ${esc(d.to)}</td></tr>${line("Service and other revenue",revenue)}${line("Direct service costs",-direct)}${line("Gross profit",gross,true)}${line("Operating expenses",-Math.max(0,operating))}${line("Operating profit",gross-operating,true)}${line("Finance costs",-finance)}${line("Other income",other)}${line("Profit before tax",gross-operating-finance+other,true)}${line("Income tax",-tax)}${line("Net profit / (loss)",net,true)}</table>`;
 const asset=rows.filter(r=>r.a.account_type==="Asset").reduce((s,r)=>s+r.net,0);
 const liab=rows.filter(r=>r.a.account_type==="Liability").reduce((s,r)=>s-r.net,0);
 const equity=rows.filter(r=>r.a.account_type==="Equity").reduce((s,r)=>s-r.net,0);
 const cumulativeNet=sumType("Income",upto)-sumType("Cost of Sales",upto)-sumType("Expense",upto);
 const bsEquity=equity+cumulativeNet;
 const bs=`<table class="st-table"><tr class="st-h"><td>Balance Sheet (${d.cur})</td><td>As at ${esc(d.to)}</td></tr>${line("Total assets",asset,true)}${line("Total liabilities",liab)}${line("Equity accounts",equity)}${line("Accumulated earnings (calculated)",cumulativeNet)}${line("Total equity",bsEquity,true)}${line("Liabilities + equity",liab+bsEquity,true)}${line("Check (assets less liabilities/equity)",asset-liab-bsEquity,true)}</table>`;
 const ledgerId=$("mdaLedgerAccount").value;
 const ledgerLines=period.filter(l=>l.account_id===ledgerId).sort((a,b)=>a.head.journal_date.localeCompare(b.head.journal_date)||a.line_number-b.line_number);
 let run=0;const ledger=ledgerLines.map(l=>{run+=Number(l.debit)-Number(l.credit);return `<tr><td>${esc(l.head.journal_date)}</td><td>${l.head.journal_number}</td><td>${esc(l.head.description)}</td><td>${money(l.debit)}</td><td>${money(l.credit)}</td><td>${money(run)}</td></tr>`}).join("");
 const linked=new Set(journalBankAccounts.map(b=>b.account_id));
 const cashRows=accounts.filter(a=>linked.has(a.id)||(a.account_type==="Asset"&&/cash|bank|ecocash|innbucks/i.test(a.account_name))).map(a=>{
  const mine=upto.filter(l=>l.account_id===a.id),inP=mine.filter(l=>l.head.journal_date>=d.from);
  const open=balance(mine.filter(l=>l.head.journal_date<d.from),a.id),moneyIn=inP.reduce((v,l)=>v+Number(l.debit),0),moneyOut=inP.reduce((v,l)=>v+Number(l.credit),0);
  return `<tr><td>${esc(a.account_code)} - ${esc(a.account_name)}</td><td>${money(open)}</td><td>${money(moneyIn)}</td><td>${money(moneyOut)}</td><td>${money(open+moneyIn-moneyOut)}</td></tr>`;
 }).join("");
 const cashHtml=`<h4>Cash and bank movement (${d.cur})</h4><div style="overflow-x:auto"><table class="st-table"><tr class="st-h"><td>Account</td><td>Opening</td><td>Money in</td><td>Money out</td><td>Closing</td></tr>${cashRows||'<tr><td colspan="5">No cash or bank accounts found.</td></tr>'}</table></div>`;
 host.innerHTML=`<h4>Trial Balance (${d.cur})</h4><div style="overflow-x:auto"><table class="st-table"><tr class="st-h"><td>Account</td><td>Debit</td><td>Credit</td></tr>${tb}<tr class="st-t"><td>Totals</td><td>${money(rows.reduce((s,r)=>s+Math.max(r.net,0),0))}</td><td>${money(rows.reduce((s,r)=>s+Math.max(-r.net,0),0))}</td></tr></table></div><h4>Detailed Income Statement</h4>${isHtml}<h4>Balance Sheet</h4>${bs}<h4>General Ledger</h4><div style="overflow-x:auto"><table class="st-table"><tr class="st-h"><td>Date</td><td>Journal</td><td>Description</td><td>Debit</td><td>Credit</td><td>Running balance</td></tr>${ledger||'<tr><td colspan="6">No posted entries for this account and period.</td></tr>'}</table></div><p class="st-note">Reports include posted journal lines only, in the selected currency. Opening balances and legacy transactions must be reconciled and entered before these reports can represent complete financial statements.</p>`;
 host.insertAdjacentHTML("beforeend",cashHtml);
 const pdf=document.createElement("button");pdf.type="button";pdf.className="btn btn-blue";pdf.textContent="Download PDF";
 pdf.onclick=()=>downloadReportsPDF(host,d);host.prepend(pdf);
 const xl=document.createElement("button");xl.type="button";xl.className="btn";xl.textContent="Download Excel";
 xl.onclick=async()=>{
  const sheets=[];
  host.querySelectorAll("h4,tr").forEach(n=>{
   if(n.tagName==="H4")sheets.push([n.textContent.replace(/\(.*?\)/g,"").replace(/[\[\]:*?\/\\]/g," ").trim(),[[n.textContent,d.cur,d.from==="1900-01-01"?"start":d.from,d.to]]]);
   else if(sheets.length)sheets[sheets.length-1][1].push([...n.cells].map(c=>{const t=c.textContent.trim(),num=t.replace(/,/g,"");return /^-?\d+\.\d{2}$/.test(num)?Number(num):t;}));
  });
  try{await window.mdaExcel("MDA_reports_"+d.cur+"_"+d.to,sheets);}catch(err){message(err.message);}
 };
 pdf.after(xl);
 }catch(e){host.textContent="Accounting reports could not be loaded: "+(e.message||e);}
}
async function downloadReportsPDF(host,d){
 if(!window.jspdf?.jsPDF){message("The PDF library has not loaded. Refresh the page and try again.");return;}
 const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
 mdaPdfHeader(doc,"Financial Statements",d.cur+" | "+(d.from==="1900-01-01"?"start":d.from)+" to "+d.to);
 const logo=await mdaPdfLogo();if(logo)doc.addImage(logo,"PNG",14,9,38,24);
 let y=74;
 const room=h=>{if(y+h>278){doc.addPage();y=16;}};
 host.querySelectorAll("h4,h5,tr").forEach(el=>{
  if(el.tagName!=="TR"){room(16);y+=4;doc.setFont("helvetica","bold");doc.setFontSize(11);doc.text(el.textContent,14,y);y+=6;return;}
  const cells=[...el.cells].map(c=>c.textContent.trim()),n=cells.length;
  const firstW=n===2?130:n>=6?22:70,w=n>1?(182-firstW)/(n-1):182;
  doc.setFont("helvetica",/st-(h|t)/.test(el.className)?"bold":"normal");doc.setFontSize(8);
  const wrapped=cells.map((t,i)=>doc.splitTextToSize(t,(i?w:firstW)-2));
  const h=Math.max(1,...wrapped.map(x=>x.length))*3.6+1.4;
  room(h);
  wrapped.forEach((t,i)=>doc.text(t,14+(i?firstW+(i-1)*w:0),y));
  y+=h;
 });
 mdaPdfSave(doc,"MDA_statements_"+d.cur+"_"+d.to);
}
async function loadWorkingCapital(){
 const host=$("mdaWorkingCapital");if(!host)return;
 host.textContent="Loading receivables and payables...";
 try{
  const [invoices,payments]=await Promise.all([
   mdaAll(()=>supabaseClient.from("invoices").select("id,invoice_number,client_id,currency,total,status,issue_date,due_date,created_at")),
   mdaAll(()=>supabaseClient.from("payments").select("id,invoice_id,amount,currency,status").eq("status","Verified"))
  ]);
  invoices.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
  const paidByInvoice=new Map();
  (payments||[]).forEach(p=>{if(!p.invoice_id)return;const k=p.invoice_id+"|"+p.currency;paidByInvoice.set(k,(paidByInvoice.get(k)||0)+Number(p.amount||0));});
  const open=(invoices||[]).map(inv=>{const paid=paidByInvoice.get(inv.id+"|"+inv.currency)||0;const total=Number(inv.total||0);return {...inv,paid,balance:Math.max(0,total-paid)};}).filter(x=>x.balance>0.009);
  const today=new Date().toISOString().slice(0,10);
  const fmt=n=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
  const ar=(cur)=>open.filter(x=>x.currency===cur);
  const arTable=(cur)=>{const rows=ar(cur);const total=rows.reduce((a,x)=>a+x.balance,0);return `<h5>Outstanding customer invoices — ${cur}</h5><div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Invoice</td><td>Issue date</td><td>Due date</td><td>Total</td><td>Verified paid</td><td>Outstanding</td><td>Status</td></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.invoice_number||x.id.slice(0,8))}</td><td>${esc(x.issue_date||"—")}</td><td>${esc(x.due_date||"—")}</td><td>${fmt(x.total)}</td><td>${fmt(x.paid)}</td><td>${fmt(x.balance)}</td><td>${x.due_date&&x.due_date<today?"Overdue":esc(x.status||"Outstanding")}</td></tr>`).join("")||`<tr><td colspan="7">No outstanding ${cur} invoices.</td></tr>`}</tbody><tfoot><tr class="st-t"><td colspan="5">Total outstanding</td><td>${fmt(total)}</td><td></td></tr></tfoot></table></div>`;};
  const {data:apAccount,error:ae}=await supabaseClient.from("mda_accounts").select("id,account_code,account_name").eq("account_code","2000").maybeSingle();if(ae)throw ae;
  let apByCurrency={USD:0,ZWG:0};
  if(apAccount){
   const posted=new Set((await mdaAll(()=>supabaseClient.from("mda_journal_entries").select("id").eq("status","Posted"))).map(h=>h.id));
   const lines=await mdaAll(()=>supabaseClient.from("mda_journal_lines").select("id,journal_id,currency,debit,credit").eq("account_id",apAccount.id));
   lines.filter(l=>posted.has(l.journal_id)).forEach(l=>{apByCurrency[l.currency]=(apByCurrency[l.currency]||0)+Number(l.credit||0)-Number(l.debit||0);});
  }
  host.innerHTML=arTable("USD")+arTable("ZWG")+`<h5>Accounts Payable control balance</h5><div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Currency</td><td>Posted credit balance</td></tr></thead><tbody><tr><td>USD</td><td>${fmt(apByCurrency.USD)}</td></tr><tr><td>ZWG</td><td>${fmt(apByCurrency.ZWG)}</td></tr></tbody></table></div><p class="st-note">Customer balances use invoice totals less verified payments. Supplier-level payable ageing is not yet available because supplier records and bill details have not been configured. The payable control balance is sourced only from posted journals.</p>`;
 }catch(e){host.textContent="Receivables and payables could not be loaded: "+(e.message||e);}
}
async function init(){
 try{
 if(!(await checkMdaAdmin())){message("Sign in as an administrator to use accounting.");return;}
 await loadAccounts();await loadRegister();await renderReports();await loadWorkingCapital();
 }catch(e){message("Accounting setup could not be loaded: "+(e.message||e));}
}
$("mdaAddLine")?.addEventListener("click",addLine);
$("mdaSaveDraft")?.addEventListener("click",()=>saveJournal(false));
$("mdaPostJournal")?.addEventListener("click",()=>saveJournal(true));
$("mdaRefreshAccounting")?.addEventListener("click",renderReports);
$("mdaRefreshWorkingCapital")?.addEventListener("click",loadWorkingCapital);
$("mdaReportFrom")?.addEventListener("change",renderReports);
$("mdaReportTo")?.addEventListener("change",renderReports);
$("mdaReportCurrency")?.addEventListener("change",renderReports);
$("mdaLedgerAccount")?.addEventListener("change",renderReports);
window.mdaLoadAccounting=init;
document.addEventListener("DOMContentLoaded",init);
setTimeout(()=>{if(window.supabaseClient)init();},1200);
})();

;

(function(){
"use strict";
const $=id=>document.getElementById(id);
if(!$("mdaSupplierForm"))return;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
let suppliers=[],bills=[],payments=[];
const today=new Date().toISOString().slice(0,10);
["mdaBillDate","mdaSupplierPaymentDate"].forEach(id=>{if($(id))$(id).value=today;});
const msg=(id,t)=>{if($(id))$(id).textContent=t;};
async function loadSupplierData(){
 const host=$("mdaSupplierReports");host.textContent="Loading supplier records...";
 try{
  const [sr,br,pr]=await Promise.all([
   supabaseClient.from("mda_suppliers").select("id,supplier_name,contact_person,email,phone,address,tax_number,is_active,created_at").eq("is_active",true).order("supplier_name"),
   supabaseClient.from("mda_supplier_bills").select("id,supplier_id,bill_number,bill_date,due_date,currency,total,description,created_at").order("due_date"),
   supabaseClient.from("mda_supplier_payments").select("id,bill_id,payment_date,amount,currency,reference,created_at").order("payment_date")
  ]);
  if(sr.error)throw sr.error;if(br.error)throw br.error;if(pr.error)throw pr.error;
  suppliers=sr.data||[];bills=br.data||[];payments=pr.data||[];
  $("mdaBillSupplier").innerHTML='<option value="">Select supplier</option>'+suppliers.map(x=>`<option value="${x.id}">${esc(x.supplier_name)}</option>`).join("");
  const paid=new Map();payments.forEach(p=>paid.set(p.bill_id,(paid.get(p.bill_id)||0)+Number(p.amount||0)));
  const open=bills.map(b=>({...b,paid:paid.get(b.id)||0,balance:Math.max(0,Number(b.total)- (paid.get(b.id)||0))})).filter(b=>b.balance>0.009);
  $("mdaPaymentBill").innerHTML='<option value="">Select bill</option>'+open.map(b=>{const sup=suppliers.find(x=>x.id===b.supplier_id);return `<option value="${b.id}" data-balance="${b.balance}" data-currency="${b.currency}">${esc(sup?.supplier_name||"Supplier")} — ${esc(b.bill_number)} — ${b.currency} ${fmt(b.balance)}</option>`}).join("");
  const daysLate=b=>Math.max(0,Math.floor((new Date(today+"T00:00:00")-new Date(b.due_date+"T00:00:00"))/86400000));
  const buckets={"Not due":{USD:0,ZWG:0},"1–30 days":{USD:0,ZWG:0},"31–60 days":{USD:0,ZWG:0},"61–90 days":{USD:0,ZWG:0},"Over 90 days":{USD:0,ZWG:0}};
  open.forEach(b=>{const d=daysLate(b);const k=d===0?"Not due":d<=30?"1–30 days":d<=60?"31–60 days":d<=90?"61–90 days":"Over 90 days";buckets[k][b.currency]=(buckets[k][b.currency]||0)+b.balance;});
  const ageing=cur=>`<h5>Supplier ageing — ${cur}</h5><div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Ageing period</td><td>Outstanding</td></tr></thead><tbody>${Object.entries(buckets).map(([k,v])=>`<tr><td>${k}</td><td>${fmt(v[cur])}</td></tr>`).join("")}<tr class="st-t"><td>Total outstanding</td><td>${fmt(open.filter(b=>b.currency===cur).reduce((a,b)=>a+b.balance,0))}</td></tr></tbody></table></div>`;
  const details=open.map(b=>{const sup=suppliers.find(x=>x.id===b.supplier_id);const d=daysLate(b);return {...b,supplier:sup?.supplier_name||"Supplier",days:d};});
  const detailHtml=cur=>`<h5>Outstanding supplier bills — ${cur}</h5><div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Supplier</td><td>Bill no.</td><td>Bill date</td><td>Due date</td><td>Total</td><td>Paid</td><td>Balance</td><td>Age</td></tr></thead><tbody>${details.filter(b=>b.currency===cur).map(b=>`<tr><td>${esc(b.supplier)}</td><td>${esc(b.bill_number)}</td><td>${esc(b.bill_date)}</td><td>${esc(b.due_date)}</td><td>${fmt(b.total)}</td><td>${fmt(b.paid)}</td><td>${fmt(b.balance)}</td><td>${b.days===0?"Not due":b.days+" days overdue"}</td></tr>`).join("")||`<tr><td colspan="8">No outstanding ${cur} supplier bills.</td></tr>`}</tbody></table></div>`;
  const supplierHtml=`<h5>Registered suppliers (${suppliers.length})</h5><div style="overflow-x:auto"><table class="st-table"><thead><tr class="st-h"><td>Supplier</td><td>Contact</td><td>Email</td><td>Phone</td><td>Tax / registration no.</td></tr></thead><tbody>${suppliers.map(x=>`<tr><td>${esc(x.supplier_name)}</td><td>${esc(x.contact_person||"—")}</td><td>${esc(x.email||"—")}</td><td>${esc(x.phone||"—")}</td><td>${esc(x.tax_number||"—")}</td></tr>`).join("")||'<tr><td colspan="5">No suppliers registered yet.</td></tr>'}</tbody></table></div>`;
  host.innerHTML=supplierHtml+ageing("USD")+ageing("ZWG")+detailHtml("USD")+detailHtml("ZWG")+'<p class="st-note">Ageing is based on due date and outstanding bill balance. Payments are recorded in this supplier register; they are not automatically posted to the General Ledger. Reconcile and journal supplier transactions separately until the controlled integration is enabled.</p>';
 }catch(e){host.textContent="Supplier records could not be loaded: "+(e.message||e);}
}
$("mdaSupplierForm").addEventListener("submit",async e=>{
 e.preventDefault();msg("mdaSupplierMessage","Saving supplier...");
 const row={supplier_name:$("mdaSupplierName").value.trim(),contact_person:$("mdaSupplierContact").value.trim()||null,email:$("mdaSupplierEmail").value.trim()||null,phone:$("mdaSupplierPhone").value.trim()||null,address:$("mdaSupplierAddress").value.trim()||null,tax_number:$("mdaSupplierTax").value.trim()||null};
 if(!row.supplier_name){msg("mdaSupplierMessage","Enter a supplier name.");return;}
 const {error}=await supabaseClient.from("mda_suppliers").insert(row);
 if(error){msg("mdaSupplierMessage","Could not save supplier: "+error.message);return;}
 e.target.reset();msg("mdaSupplierMessage","Supplier saved successfully.");await loadSupplierData();
});
$("mdaSupplierBillForm").addEventListener("submit",async e=>{
 e.preventDefault();msg("mdaBillMessage","Saving supplier bill...");
 const total=Number($("mdaBillAmount").value),currency=$("mdaBillCurrency").value,date=$("mdaBillDate").value,due=$("mdaBillDue").value;
 if(!$("mdaBillSupplier").value||!$("mdaBillNumber").value.trim()||!date||!due||due<date||!Number.isFinite(total)||total<=0){msg("mdaBillMessage","Check the supplier, bill number, dates and positive amount. Due date cannot be earlier than bill date.");return;}
 const row={supplier_id:$("mdaBillSupplier").value,bill_number:$("mdaBillNumber").value.trim(),bill_date:date,due_date:due,currency,total,description:$("mdaBillDescription").value.trim()||null};
 const {error}=await supabaseClient.from("mda_supplier_bills").insert(row);
 if(error){msg("mdaBillMessage","Could not save bill: "+error.message);return;}
 e.target.reset();$("mdaBillDate").value=today;$("mdaBillCurrency").value="USD";msg("mdaBillMessage","Supplier bill saved successfully.");await loadSupplierData();
});
$("mdaSupplierPaymentForm").addEventListener("submit",async e=>{
 e.preventDefault();msg("mdaSupplierPaymentMessage","Saving supplier payment...");
 const billId=$("mdaPaymentBill").value,sel=$("mdaPaymentBill").selectedOptions[0],amount=Number($("mdaSupplierPaymentAmount").value),date=$("mdaSupplierPaymentDate").value;
 if(!billId||!sel||!date||!Number.isFinite(amount)||amount<=0){msg("mdaSupplierPaymentMessage","Select a bill, date and positive payment amount.");return;}
 const remaining=Number(sel.dataset.balance||0),currency=sel.dataset.currency;
 if(amount>remaining+0.009){msg("mdaSupplierPaymentMessage","Payment exceeds the outstanding bill balance of "+currency+" "+fmt(remaining)+".");return;}
 const row={bill_id:billId,payment_date:date,amount,currency,reference:$("mdaSupplierPaymentReference").value.trim()||null};
 const {error}=await supabaseClient.from("mda_supplier_payments").insert(row);
 if(error){msg("mdaSupplierPaymentMessage","Could not save payment: "+error.message);return;}
 e.target.reset();$("mdaSupplierPaymentDate").value=today;msg("mdaSupplierPaymentMessage","Supplier payment recorded successfully.");await loadSupplierData();
});
$("mdaRefreshSuppliers").addEventListener("click",loadSupplierData);
document.addEventListener("DOMContentLoaded",()=>{if(window.supabaseClient)loadSupplierData();});
setTimeout(()=>{if(window.supabaseClient)loadSupplierData();},1600);
})();

;

/* MDA consolidated stages 2–7. Admin-only operational registers; no automatic journal posting. */
(function(){
 const $=id=>document.getElementById(id), escM=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const msg=(id,t)=>{if($(id))$(id).textContent=t;};
 const money=n=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
 const today=new Date().toISOString().slice(0,10);
 let mdaBankAccounts=[],mdaAccountsCache=[];
 async function adminGate(){if(!window.supabaseClient)throw new Error('Supabase connection is not ready.');const {data:{user},error}=await supabaseClient.auth.getUser();if(error||!user)throw new Error('Please sign in again as an administrator.');const {data:ok,error:e}=await supabaseClient.rpc('is_mda_admin');if(e||!ok)throw new Error('Administrator access is required for this module.');return user;}
 async function loadModuleAccounts(){const {data,error}=await supabaseClient.from('mda_accounts').select('id,account_code,account_name,account_type,is_active').eq('is_active',true).order('account_code');if(error)throw error;mdaAccountsCache=data||[];if($('mdaBudgetAccount'))$('mdaBudgetAccount').innerHTML='<option value="">Select expense account</option>'+mdaAccountsCache.filter(a=>['Expense','Cost of Sales'].includes(a.account_type)).map(a=>`<option value="${a.id}">${escM(a.account_code)} — ${escM(a.account_name)}</option>`).join('');if($('mdaBankGlAccount'))$('mdaBankGlAccount').innerHTML='<option value="">Select linked GL account</option>'+mdaAccountsCache.map(a=>`<option value="${a.id}">${escM(a.account_code)} — ${escM(a.account_name)}</option>`).join('');}
 async function loadBankAccounts(){await adminGate();const {data,error}=await supabaseClient.from('mda_bank_accounts').select('*').eq('is_active',true).order('account_name');if(error)throw error;mdaBankAccounts=data||[];$('mdaBankAccountSelect').innerHTML='<option value="">Select account</option>'+mdaBankAccounts.map(a=>`<option value="${a.id}">${escM(a.account_name)} (${a.currency})</option>`).join('');}
 $('mdaSaveBankAccount')?.addEventListener('click',async()=>{try{await adminGate();const name=$('mdaBankName').value.trim(),currency=$('mdaBankCurrency').value,account_id=$('mdaBankGlAccount').value;if(!name||!account_id)throw Error('Enter the bank account name and select its linked GL account.');const {error}=await supabaseClient.from('mda_bank_accounts').insert({account_name:name,currency,account_id});if(error)throw error;$('mdaBankName').value='';$('mdaBankGlAccount').value='';await loadBankAccounts();msg('mdaBankResults','Bank account saved with its GL mapping.');}catch(e){msg('mdaBankResults',e.message);}});
 $('mdaImportBankCsv')?.addEventListener('click',async()=>{
  let imported=0,duplicates=0,invalid=0;
  try{
   await adminGate();
   const accountId=$('mdaBankAccountSelect').value,file=$('mdaBankCsv').files[0];
   if(!accountId||!file)throw Error('Select a bank account and CSV file.');
   const text=await file.text(),rows=text.split(/\r?\n/).filter(x=>x.trim());
   if(rows.length<2)throw Error('CSV has no transaction rows.');
   const parse=line=>{const out=[];let cur='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(q&&line[i+1]==='"'){cur+='"';i++;}else q=!q;}else if(c===','&&!q){out.push(cur.trim());cur='';}else cur+=c;}out.push(cur.trim());return out;};
   const head=parse(rows.shift()).map(x=>x.toLowerCase());
   const idx=(...names)=>head.findIndex(h=>names.includes(h));
   const di=idx('date','transaction date','value date'),de=idx('description','details','narration','reference'),am=idx('amount','transaction amount'),cr=idx('credit'),dr=idx('debit'),ri=idx('reference','transaction id');
   if(di<0||de<0||(am<0&&(cr<0&&dr<0)))throw Error('CSV must contain date, description and amount (or debit and credit) columns.');
   const bank=mdaBankAccounts.find(a=>a.id===accountId);
   if(!bank)throw Error('Selected bank account could not be found. Please reload bank accounts.');
   for(const line of rows){
    const c=parse(line);if(!c.some(v=>v!==''))continue;
    const date=(c[di]||'').trim(),description=(c[de]||'Bank transaction').trim();
    let debit=0,credit=0;
    if(am>=0){const amount=Number(String(c[am]||'').replace(/[^0-9.-]/g,''));if(!Number.isFinite(amount)||amount===0||!/^\d{4}-\d{2}-\d{2}$/.test(date)){invalid++;continue;}debit=amount>0?amount:0;credit=amount<0?Math.abs(amount):0;}
    else{const d=dr>=0?Number(String(c[dr]||'0').replace(/[^0-9.-]/g,'')):0,crv=cr>=0?Number(String(c[cr]||'0').replace(/[^0-9.-]/g,'')):0;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(d)||!Number.isFinite(crv)||d<0||crv<0||((d>0)===(crv>0))){invalid++;continue;}debit=d;credit=crv;}
    const row={bank_account_id:accountId,transaction_date:date,description,reference:ri>=0?((c[ri]||'').trim()||null):null,debit,credit,currency:bank.currency};
    const {error}=await supabaseClient.from('mda_bank_statement_lines').insert(row);
    if(error){if(error.code==='23505'&&row.reference){duplicates++;continue;}throw Error(`Import stopped after ${imported} new rows. ${error.message||'Database insert failed.'}`);}
    imported++;
   }
   msg('mdaBankResults',`Import complete: ${imported} new transaction(s) imported; ${duplicates} duplicate reference(s) skipped; ${invalid} invalid row(s) rejected. Imported lines remain unmatched and have not been posted to the ledger. Rows without references cannot be checked by reference-based duplicate protection.`);
  }catch(e){msg('mdaBankResults',`Import failed after ${imported} new row(s): ${e.message||e}. ${duplicates} duplicate(s) skipped; ${invalid} invalid row(s) rejected.`);}
 });
 $('mdaLoadBankLines')?.addEventListener('click',async()=>{try{await adminGate();const id=$('mdaBankAccountSelect').value;if(!id)throw Error('Select a bank account.');const {data,error}=await supabaseClient.from('mda_bank_statement_lines').select('*').eq('bank_account_id',id).eq('match_status','Unmatched').order('transaction_date');if(error)throw error;$('mdaBankResults').innerHTML=`<h5>Unmatched statement lines (${data.length})</h5><div style="overflow-x:auto"><table class="st-table"><tr class="st-h"><td>Date</td><td>Description</td><td>Reference</td><td>Debit</td><td>Credit</td></tr>${data.map(x=>`<tr><td>${escM(x.transaction_date)}</td><td>${escM(x.description)}</td><td>${escM(x.reference||'')}</td><td>${money(x.debit)}</td><td>${money(x.credit)}</td></tr>`).join('')}</table></div>`;}catch(e){msg('mdaBankResults',e.message);}});
 $('mdaSaveBudget')?.addEventListener('click',async()=>{try{await adminGate();const row={budget_month:$('mdaBudgetPeriod').value+'-01',account_id:$('mdaBudgetAccount').value,currency:$('mdaBudgetCurrency').value,budget_amount:Number($('mdaBudgetAmount').value)};if(!row.budget_month||!row.account_id||!Number.isFinite(row.budget_amount)||row.budget_amount<=0)throw Error('Complete the budget month, account and positive amount.');const {error}=await supabaseClient.from('mda_budgets').upsert(row,{onConflict:'budget_month,account_id,currency'});if(error)throw error;msg('mdaBudgetResults','Budget saved.');}catch(e){msg('mdaBudgetResults',e.message);}});
 $('mdaLoadBudgets')?.addEventListener('click',async()=>{try{await adminGate();const month=$('mdaBudgetPeriod').value;if(!month)throw Error('Select a budget month.');const {data,error}=await supabaseClient.from('mda_budgets').select('*,mda_accounts(account_code,account_name)').eq('budget_month',month+'-01');if(error)throw error;$('mdaBudgetResults').innerHTML='<h5>Budget register</h5><table class="st-table"><tr class="st-h"><td>Account</td><td>Currency</td><td>Budget</td></tr>'+(data||[]).map(x=>`<tr><td>${escM(x.mda_accounts?.account_code)} — ${escM(x.mda_accounts?.account_name)}</td><td>${x.currency}</td><td>${money(x.budget_amount)}</td></tr>`).join('')+'</table><p>Actual-versus-budget calculation will be enabled after account-level period movement validation.</p>';}catch(e){msg('mdaBudgetResults',e.message);}});
 $('mdaSaveAsset')?.addEventListener('click',async()=>{try{await adminGate();const row={asset_name:$('mdaAssetName').value.trim(),purchase_date:$('mdaAssetDate').value,cost:Number($('mdaAssetCost').value),currency:$('mdaAssetCurrency').value,useful_life_years:Number($('mdaAssetLife').value)};if(!row.asset_name||!row.purchase_date||!Number.isFinite(row.cost)||row.cost<=0||!Number.isInteger(row.useful_life_years)||row.useful_life_years<1)throw Error('Complete all asset fields with valid values.');const {error}=await supabaseClient.from('mda_fixed_assets').insert(row);if(error)throw error;msg('mdaAssetResults','Asset registered. No journal or depreciation has been posted automatically.');}catch(e){msg('mdaAssetResults',e.message);}});
 $('mdaLoadAssets')?.addEventListener('click',async()=>{try{await adminGate();const {data,error}=await supabaseClient.from('mda_fixed_assets').select('*').order('purchase_date',{ascending:false});if(error)throw error;$('mdaAssetResults').innerHTML='<table class="st-table"><tr class="st-h"><td>Asset</td><td>Date</td><td>Cost</td><td>Currency</td><td>Life</td></tr>'+(data||[]).map(x=>`<tr><td>${escM(x.asset_name)}</td><td>${x.purchase_date}</td><td>${money(x.cost)}</td><td>${x.currency}</td><td>${x.useful_life_years} years</td></tr>`).join('')+'</table>';}catch(e){msg('mdaAssetResults',e.message);}});
 $('mdaLockPeriod')?.addEventListener('click',async()=>{try{await adminGate();const month=$('mdaPeriodMonth').value;if(!/^\d{4}-\d{2}$/.test(month))throw Error('Select a valid month.');if(!confirm('Lock '+month+'? This records a period lock request; it does not yet block journal posting until the posting function is updated to enforce period locks.'))return;const {error}=await supabaseClient.from('mda_accounting_period_locks').upsert({period_month:month+'-01',is_locked:true,reason:'Administrator period lock'},{onConflict:'period_month'});if(error)throw error;msg('mdaAuditResults','Period lock recorded. Posting-function enforcement is a separate database migration.');}catch(e){msg('mdaAuditResults',e.message);}});
 $('mdaLoadAudit')?.addEventListener('click',async()=>{try{await adminGate();const {data,error}=await supabaseClient.from('mda_audit_events').select('created_at,table_name,operation,record_id,actor_id').order('created_at',{ascending:false}).limit(100);if(error)throw error;$('mdaAuditResults').innerHTML='<h5>Latest audit events</h5><table class="st-table"><tr class="st-h"><td>Date</td><td>Table</td><td>Action</td><td>Record</td></tr>'+(data||[]).map(x=>`<tr><td>${escM(x.created_at)}</td><td>${escM(x.table_name)}</td><td>${escM(x.operation)}</td><td>${escM(x.record_id)}</td></tr>`).join('')+'</table>';}catch(e){msg('mdaAuditResults',e.message);}});
 $('mdaLoadCustomerAgeing')?.addEventListener('click',async()=>{try{await adminGate();const {data:inv,error}=await supabaseClient.from('invoices').select('*');if(error)throw error;const {data:pay,error:pe}=await supabaseClient.from('payments').select('*').eq('status','Verified');if(pe)throw pe;const now=new Date(today),b=[0,0,0,0,0],tot={USD:0,ZWG:0};(inv||[]).forEach(i=>{const currency=i.currency||'USD',total=Number(i.total||i.amount||0),paid=(pay||[]).filter(p=>p.invoice_id===i.id).reduce((a,p)=>a+Number(p.amount||0),0),bal=Math.max(0,total-paid);if(!tot.hasOwnProperty(currency)||bal<=0)return;const due=new Date(i.due_date||i.invoice_date||i.created_at||today),days=Math.max(0,Math.floor((now-due)/86400000));const k=days===0?0:days<=30?1:days<=60?2:days<=90?3:4;b[k]+=bal;tot[currency]+=bal;});$('mdaCustomerAgeingResults').innerHTML='<h5>Customer ageing (provisional from invoice and verified-payment records)</h5><table class="st-table"><tr class="st-h"><td>Bucket</td><td>Balance</td></tr>'+['Current','1–30 days','31–60 days','61–90 days','Over 90 days'].map((x,i)=>`<tr><td>${x}</td><td>${money(b[i])}</td></tr>`).join('')+'</table><p>USD total: ${money(tot.USD)} | ZWG total: ${money(tot.ZWG)}</p><p>Validate invoice date, due-date and payment field mappings before relying on this report.</p>';}catch(e){msg('mdaCustomerAgeingResults',e.message);}});
 $('mdaBuildReminderQueue')?.addEventListener('click',async()=>{try{await adminGate();const {data,error}=await supabaseClient.from('invoices').select('*');if(error)throw error;const {data:pay,error:pe}=await supabaseClient.from('payments').select('*').eq('status','Verified');if(pe)throw pe;const items=(data||[]).filter(i=>i.due_date&&i.due_date<today).map(i=>{const paid=(pay||[]).filter(p=>p.invoice_id===i.id).reduce((a,p)=>a+Number(p.amount||0),0);return {...i,balance:Math.max(0,Number(i.total||i.amount||0)-paid)};}).filter(i=>i.balance>0);$('mdaReminderResults').innerHTML=`<h5>${items.length} overdue invoice(s) identified</h5><table class="st-table"><tr class="st-h"><td>Invoice</td><td>Due</td><td>Balance</td><td>Currency</td></tr>${items.map(i=>`<tr><td>${escM(i.invoice_number||i.id)}</td><td>${escM(i.due_date)}</td><td>${money(i.balance)}</td><td>${escM(i.currency||'USD')}</td></tr>`).join('')}</table><p>Reminder queue is a review list only. No emails or messages have been sent.</p>`;}catch(e){msg('mdaReminderResults',e.message);}});
 document.addEventListener('DOMContentLoaded',()=>{if(typeof supabaseClient!=='undefined'){loadBankAccounts().catch(()=>{});loadModuleAccounts().catch(()=>{});}});
 setTimeout(()=>{if(typeof supabaseClient!=='undefined'){loadBankAccounts().catch(()=>{});loadModuleAccounts().catch(()=>{});}},2200);
})();

;

/* MDA Bank Reconciliation Phase 2 UI. All writes use guarded admin RPCs,
   except assigning statement lines to a Draft reconciliation (existing trigger validates it). */
(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 const client=()=>{if(!window.supabaseClient)throw Error("Supabase connection is not ready.");return window.supabaseClient;};
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const money=n=>Number(n||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
 let activeRecon=null;
 const out=t=>{if($("mdaReconResults"))$("mdaReconResults").textContent=t;};
 async function gate(){const c=client();const {data:{user},error}=await c.auth.getUser();if(error||!user)throw Error("Please sign in again as an administrator.");const {data:ok,error:e}=await c.rpc("is_mda_admin");if(e||!ok)throw Error("Administrator access is required for this module.");}
 async function selectedBank(){const id=$("mdaBankAccountSelect")?.value;if(!id)throw Error("Select a bank account first.");const {data,error}=await client().from("mda_bank_accounts").select("id,account_name,currency,is_active").eq("id",id).single();if(error)throw error;return data;}
 async function loadReconOptions(){await gate();const bank=await selectedBank();const {data,error}=await client().from("mda_bank_reconciliations").select("id,reconciliation_number,period_start,period_end,status,currency,opening_balance,closing_balance").eq("bank_account_id",bank.id).order("period_start",{ascending:false});if(error)throw error;$("mdaReconSelect").innerHTML='<option value="">Select reconciliation</option>'+(data||[]).map(r=>`<option value="${r.id}">MDA-BR-${r.reconciliation_number} | ${r.period_start} to ${r.period_end} | ${esc(r.status)}</option>`).join("");}
 async function loadRecon(){await gate();const id=$("mdaReconSelect").value;if(!id)throw Error("Select a reconciliation.");const {data:r,error:re}=await client().from("mda_bank_reconciliations").select("*").eq("id",id).single();if(re)throw re;activeRecon=r;
  const {data:lines,error:le}=await client().from("mda_bank_statement_lines").select("id,transaction_date,description,reference,debit,credit,currency,match_status,matched_journal_line_id").eq("reconciliation_id",id).order("transaction_date");if(le)throw le;
  const {data:jl,error:je}=await client().from("mda_journal_lines").select("id,journal_id,line_number,description,debit,credit,currency,bank_account_id").eq("bank_account_id",r.bank_account_id).eq("currency",r.currency);if(je)throw je;
  const journalIds=[...new Set((jl||[]).map(x=>x.journal_id))];let heads=[];if(journalIds.length){const {data:hd,error:he}=await client().from("mda_journal_entries").select("id,journal_date,status,description").in("id",journalIds).eq("status","Posted").gte("journal_date",r.period_start).lte("journal_date",r.period_end);if(he)throw he;heads=hd||[];}
  const headMap=new Map(heads.map(h=>[h.id,h]));const candidates=(jl||[]).filter(x=>headMap.has(x.journal_id));
  const net=(lines||[]).reduce((a,x)=>a+Number(x.credit||0)-Number(x.debit||0),0);const expected=Number(r.opening_balance)+net;const statementDiff=expected-Number(r.closing_balance);
  const glNet=candidates.reduce((a,x)=>a+Number(x.debit||0)-Number(x.credit||0),0);
  const unmatched=(lines||[]).filter(x=>x.match_status!=="Matched"||!x.matched_journal_line_id).length;
  const fmtCandidate=x=>{const h=headMap.get(x.journal_id);return `${h.journal_date} | J${h.id.slice(0,8)} L${x.line_number} | Dr ${money(x.debit)} Cr ${money(x.credit)} | ${esc(x.description||h.description||"")}`;};
  let html=`<h5>Reconciliation MDA-BR-${esc(r.reconciliation_number)} — ${esc(r.status)}</h5><p>${esc(r.period_start)} to ${esc(r.period_end)} | ${esc(r.currency)}</p><table class="st-table"><tr><td>Opening balance</td><td>${money(r.opening_balance)}</td></tr><tr><td>Statement credits</td><td>${money((lines||[]).reduce((a,x)=>a+Number(x.credit||0),0))}</td></tr><tr><td>Statement debits</td><td>${money((lines||[]).reduce((a,x)=>a+Number(x.debit||0),0))}</td></tr><tr><td>Calculated statement closing</td><td>${money(expected)}</td></tr><tr><td>Entered closing balance</td><td>${money(r.closing_balance)}</td></tr><tr><td>Statement roll-forward difference</td><td>${money(statementDiff)}</td></tr><tr><td>Posted GL net movement</td><td>${money(glNet)}</td></tr><tr><td>Unmatched statement lines</td><td>${unmatched}</td></tr></table>`;
  if(r.rejection_reason)html+=`<p><strong>Rejection reason:</strong> ${esc(r.rejection_reason)}</p>`;
  html+='<h5>Statement transactions and matching</h5><div style="overflow-x:auto"><table class="st-table"><tr class="st-h"><td>Date / details</td><td>Debit</td><td>Credit</td><td>Status</td><td>Posted journal line</td><td>Action</td></tr>';
  for(const x of (lines||[])){const options=candidates.filter(j=>x.debit>0?Number(j.credit)===Number(x.debit)&&Number(j.debit)===0:Number(j.debit)===Number(x.credit)&&Number(j.credit)===0);const select=`<select data-recon-candidate="${x.id}"><option value="">Select exact amount/direction match</option>${options.map(j=>`<option value="${j.id}">${fmtCandidate(j)}</option>`).join("")}</select>`;html+=`<tr><td>${esc(x.transaction_date)}<br>${esc(x.description)}<br><small>${esc(x.reference||"")}</small></td><td>${money(x.debit)}</td><td>${money(x.credit)}</td><td>${esc(x.match_status)}</td><td>${esc(x.matched_journal_line_id||"")}</td><td>${x.match_status==="Matched"?`Matched <button type="button" data-recon-unmatch="${x.id}">Unmatch</button>`:select+`<button type="button" data-recon-match="${x.id}">Match</button>`}</td></tr>`;}
  html+='</table></div><p>Submission requires every statement line in this account and period to be assigned and matched, and every posted bank journal line in the period to be matched. Outstanding reconciling items are not supported in this phase.</p>';
  $("mdaReconResults").innerHTML=html;
  $("mdaReconResults").querySelectorAll("[data-recon-match]").forEach(btn=>btn.addEventListener("click",async()=>{try{await gate();const sid=btn.dataset.reconMatch;const jid=$("mdaReconResults").querySelector(`[data-recon-candidate="${sid}"]`)?.value;if(!jid)throw Error("Select a posted journal line with the exact amount and opposite direction.");const {error}=await client().rpc("mda_match_bank_statement_line",{p_statement_line_id:sid,p_journal_line_id:jid});if(error)throw error;await loadRecon();}catch(e){out("Match failed: "+e.message);}}));
  $("mdaReconResults").querySelectorAll("[data-recon-unmatch]").forEach(btn=>btn.addEventListener("click",async()=>{try{await gate();const reason=prompt("Enter the reason for unmatching this transaction (at least 5 characters):");if(reason===null)return;const {error}=await client().rpc("mda_unmatch_bank_statement_line",{p_statement_line_id:btn.dataset.reconUnmatch,p_reason:reason});if(error)throw error;await loadRecon();}catch(e){out("Unmatch failed: "+e.message);}}));
 }
 $("mdaCreateRecon")?.addEventListener("click",async()=>{try{await gate();const bank=await selectedBank();const start=$("mdaReconStart").value,end=$("mdaReconEnd").value,opening=$("mdaReconOpening").value,closing=$("mdaReconClosing").value;if(!start||!end||opening===""||closing==="")throw Error("Enter the period and independently verified opening and closing balances.");const {data,error}=await client().rpc("mda_create_bank_reconciliation",{p_bank_account_id:bank.id,p_period_start:start,p_period_end:end,p_opening_balance:Number(opening),p_closing_balance:Number(closing),p_notes:$("mdaReconNotes").value.trim()||null});if(error)throw error;out("Draft reconciliation created. Reference: "+data);await loadReconOptions();$("mdaReconSelect").value=data;await loadRecon();}catch(e){out("Creation failed: "+e.message);}});
 $("mdaLoadRecon")?.addEventListener("click",()=>loadRecon().catch(e=>out("Unable to load reconciliation: "+e.message)));
 $("mdaAssignReconLines")?.addEventListener("click",async()=>{try{await gate();const r=activeRecon||null;if(!r)throw Error("Load a Draft reconciliation first.");if(r.status!=="Draft")throw Error("Statement lines can only be assigned while the reconciliation is Draft.");const {data,error}=await client().from("mda_bank_statement_lines").update({reconciliation_id:r.id}).eq("bank_account_id",r.bank_account_id).gte("transaction_date",r.period_start).lte("transaction_date",r.period_end).is("reconciliation_id",null).select("id");if(error)throw error;out(`${(data||[]).length} unassigned statement line(s) assigned. Existing assignments were not changed.`);await loadRecon();}catch(e){out("Assignment failed: "+e.message);}});
 $("mdaSubmitRecon")?.addEventListener("click",async()=>{try{await gate();if(!activeRecon)throw Error("Load a reconciliation first.");if(!confirm("Submit this reconciliation for review? Submission requires all period statement lines and posted bank journal lines to be matched."))return;const {error}=await client().rpc("mda_submit_bank_reconciliation",{p_reconciliation_id:activeRecon.id});if(error)throw error;await loadReconOptions();$("mdaReconSelect").value=activeRecon.id;await loadRecon();}catch(e){out("Submission failed: "+e.message);}});
 $("mdaApproveRecon")?.addEventListener("click",async()=>{try{await gate();if(!activeRecon)throw Error("Load a reconciliation first.");if(!confirm("Approve this reconciliation? A different administrator from the preparer must approve."))return;const {error}=await client().rpc("mda_approve_bank_reconciliation",{p_reconciliation_id:activeRecon.id});if(error)throw error;await loadReconOptions();$("mdaReconSelect").value=activeRecon.id;await loadRecon();}catch(e){out("Approval failed: "+e.message);}});
 $("mdaRejectRecon")?.addEventListener("click",async()=>{try{await gate();if(!activeRecon)throw Error("Load a reconciliation first.");const reason=prompt("Enter the rejection reason (at least 5 characters):");if(reason===null)return;const {error}=await client().rpc("mda_reject_bank_reconciliation",{p_reconciliation_id:activeRecon.id,p_reason:reason});if(error)throw error;await loadReconOptions();$("mdaReconSelect").value=activeRecon.id;await loadRecon();}catch(e){out("Rejection failed: "+e.message);}});
 $("mdaReopenRecon")?.addEventListener("click",async()=>{try{await gate();if(!activeRecon)throw Error("Load a reconciliation first.");const reason=prompt("Enter the reason for reopening this rejected reconciliation (at least 5 characters):");if(reason===null)return;const {error}=await client().rpc("mda_reopen_rejected_bank_reconciliation",{p_reconciliation_id:activeRecon.id,p_reason:reason});if(error)throw error;await loadReconOptions();$("mdaReconSelect").value=activeRecon.id;await loadRecon();}catch(e){out("Reopening failed: "+e.message);}});
 $("mdaBankAccountSelect")?.addEventListener("change",()=>{activeRecon=null;if($("mdaReconSelect"))$("mdaReconSelect").innerHTML='<option value="">Select reconciliation</option>';out("");});
 $("mdaLoadBankLines")?.addEventListener("click",()=>loadReconOptions().catch(()=>{}));
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const host=document.createElement("div");host.id="mdaFin";
host.innerHTML='<h3>Finance dashboard</h3><select id="finCur" aria-label="Currency"><option>USD</option><option>ZWG</option></select><button type="button" class="btn btn-blue" id="finGo">Refresh</button><button type="button" class="btn" id="finCsv">Download monthly report</button><div id="finOut" aria-live="polite"></div>';
document.getElementById("adminWelcome").after(host);
const $=id=>document.getElementById(id),N=v=>Number(v)||0;
const E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let csv="",run=0;
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw Error(table+": "+error.message);out=out.concat(data);if(data.length<1000)return out;}}
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
function bars(title,rows,color,cur){const max=Math.max(...rows.map(r=>Math.abs(r[1])),0);return '<div class="b"><h4>'+title+'</h4>'+(max?rows.map(r=>'<div class="r"><span>'+E(r[0])+'</span><span><i style="width:'+Math.abs(r[1])/max*100+'%;background:'+(r[2]||color)+'"></i></span><span>'+cur+' '+r[1].toFixed(2)+'</span></div>').join(""):'<p>No data recorded yet.</p>')+'</div>';}
function aging(items){const b=[["Not due",0],["1–30 days",0],["31–60 days",0],["61–90 days",0],["Over 90",0]];items.forEach(x=>{const d=x.due?Math.floor((Date.now()-new Date(x.due+"T23:59:59"))/864e5)+1:0;b[d<=0?0:d<=30?1:d<=60?2:d<=90?3:4][1]+=x.open;});return b;}
async function load(){
 const me=++run,out=$("finOut"),cur=$("finCur").value;out.textContent="Loading…";csv="";
 try{
 const [acc,js,lines,banks,inv,pay,bills,spay,bud,assets]=await Promise.all([
  all("mda_accounts","id,account_name,account_type"),all("mda_journal_entries","id,journal_date,status"),
  all("mda_journal_lines","id,journal_id,account_id,debit,credit,currency"),all("mda_bank_accounts","id,account_id,currency"),
  all("invoices","id,currency,total,status,due_date"),all("payments","id,invoice_id,amount,status"),
  all("mda_supplier_bills","id,currency,total,due_date"),all("mda_supplier_payments","id,bill_id,amount"),
  all("mda_budgets","id,budget_month,account_id,currency,budget_amount"),all("mda_fixed_assets","id,asset_name,purchase_date,cost,currency,useful_life_years")]);
 if(me!==run)return;
 const date={};js.filter(j=>j.status==="Posted").forEach(j=>date[j.id]=j.journal_date);
 const L=lines.filter(l=>l.currency===cur&&date[l.journal_id]);
 const type={};acc.forEach(a=>type[a.id]=a.account_type||"");
 const isInc=l=>/income|revenue/i.test(type[l.account_id]),isExp=l=>/expense|cost/i.test(type[l.account_id]);
 const now=new Date(),key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
 const months=[...Array(12)].map((_,i)=>key(new Date(now.getFullYear(),now.getMonth()-11+i,1)));
 const M=months.map(m=>{const x=L.filter(l=>date[l.journal_id].startsWith(m));const i=sum(x.filter(isInc),l=>N(l.credit)-N(l.debit)),e=sum(x.filter(isExp),l=>N(l.debit)-N(l.credit));return [m,i,e,i-e];});
 const inc=sum(M,m=>m[1]),exp=sum(M,m=>m[2]),net=inc-exp;
 const bankIds=new Set(banks.filter(b=>b.currency===cur).map(b=>b.account_id));
 const cash=sum(L.filter(l=>bankIds.has(l.account_id)),l=>N(l.debit)-N(l.credit));
 const issued=inv.filter(i=>i.currency===cur&&!/draft|cancel|void/i.test(i.status||""));
 const R=issued.map(i=>{const paid=sum(pay.filter(p=>p.invoice_id===i.id&&p.status==="Verified"),p=>N(p.amount));return {due:i.due_date,paid,open:Math.max(0,N(i.total)-paid)};});
 const P=bills.filter(b=>b.currency===cur).map(b=>({due:b.due_date,open:Math.max(0,N(b.total)-sum(spay.filter(p=>p.bill_id===b.id),p=>N(p.amount)))}));
 const ar=sum(R,x=>x.open),ap=sum(P,x=>x.open),ra=aging(R),pa=aging(P);
 const byAcc=acc.map(a=>[a.account_name,sum(L.filter(l=>l.account_id===a.id&&isExp(l)&&months.some(m=>date[l.journal_id].startsWith(m))),l=>N(l.debit)-N(l.credit))]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6);
 const month=key(now),alerts=[];
 const budget=bud.filter(b=>b.currency===cur&&String(b.budget_month).startsWith(month)).map(b=>{const name=(acc.find(a=>a.id===b.account_id)||{}).account_name||"Account";const used=sum(L.filter(l=>l.account_id===b.account_id&&date[l.journal_id].startsWith(month)),l=>N(l.debit)-N(l.credit));if(used>N(b.budget_amount))alerts.push(name+" is over budget this month.");return [name,N(b.budget_amount),used];});
 const late=ra.slice(1).reduce((s,x)=>s+x[1],0),lateP=pa.slice(1).reduce((s,x)=>s+x[1],0);
 if(late>0)alerts.push("Overdue client invoices: "+cur+" "+late.toFixed(2));
 if(lateP>0)alerts.push("Overdue supplier bills: "+cur+" "+lateP.toFixed(2));
 if(cash<0)alerts.push("Ledger bank balance is below zero.");
 const dep=assets.filter(a=>a.currency===cur).map(a=>{const d=new Date(a.purchase_date+"T00:00:00"),life=N(a.useful_life_years)*12;const used=Math.min(life,Math.max(0,(now.getFullYear()-d.getFullYear())*12+now.getMonth()-d.getMonth()));return [a.asset_name,life?N(a.cost)*(1-used/life):N(a.cost)];});
 const kpi=[["Bank balance (ledger)",cash],["Income, 12 months",inc],["Expenses, 12 months",exp],["Net profit, 12 months",net],["Owed by clients",ar],["Owed to suppliers",ap]];
 out.innerHTML='<div class="k">'+kpi.map(k=>'<div class="b">'+k[0]+'<b>'+cur+' '+k[1].toFixed(2)+'</b></div>').join("")+'<div class="b">Profit margin<b>'+(inc>0?(net/inc*100).toFixed(1)+"%":"—")+'</b></div></div><div class="c">'
 +bars("Income by month",M.map(m=>[m[0],m[1]]),"#168b50",cur)+bars("Expenses by month",M.map(m=>[m[0],m[2]]),"#c0392b",cur)
 +bars("Net profit by month",M.map(m=>[m[0],m[3],m[3]<0?"#c0392b":"#0755D8"]),"#0755D8",cur)+bars("Top expenses",byAcc,"#F5BD28",cur)
 +bars("Receivable ageing",ra,"#168b50",cur)+bars("Payable ageing (supplier register)",pa,"#c0392b",cur)
 +bars("Invoices and collections",[["Collected",sum(R,x=>x.paid)],["Open",ar-late,"#F5BD28"],["Overdue",late,"#c0392b"]],"#168b50",cur)
 +bars("Budget vs actual, this month",budget.flatMap(b=>[[b[0]+" budget",b[1],"#9aa9bf"],[b[0]+" actual",b[2]]]),"#0755D8",cur)
 +bars("Asset book values (estimate, not posted)",dep,"#092957",cur)
 +'<div class="b"><h4>Alerts</h4>'+(alerts.map(a=>"<p>"+E(a)+"</p>").join("")||"<p>No alerts from recorded data.</p>")+'</div></div>';
 csv="Currency,"+cur+"\nMonth,Income,Expenses,Net profit\n"+M.map(m=>[m[0],...m.slice(1).map(v=>v.toFixed(2))].join(",")).join("\n")+"\n\nAs of "+now.toISOString().slice(0,10)+"\n"+kpi.map(k=>'"'+k[0]+'",'+k[1].toFixed(2)).join("\n");
 }catch(e){if(me===run)out.textContent="The dashboard could not load. "+e.message;}
}
$("finGo").onclick=load;$("finCur").onchange=load;
$("finCsv").onclick=()=>{if(!csv)return;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="MDA_monthly_report_"+$("finCur").value+".csv";a.click();};
let open=false;new MutationObserver(()=>{const v=box.style.display==="block";if(v&&!open)load();if(!v){run++;$("finOut").textContent="";csv="";}open=v;}).observe(box,{attributes:true,attributeFilter:["style"]});
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const host=document.createElement("div");host.id="mdaMod";box.appendChild(host);
// Field: "key|Label|type". Type: text, number, date, @table (lookup), or a/b/c (choices). * = required
const C="currency|Currency|USD/ZWG";
const R={
stock_transfers:["Stock transfers",["item_id|Item*|@stock_items","from_branch|From (blank = main store)|@branches","to_branch|To (blank = main store)|@branches","quantity|Quantity*|number"]],
approval_limits:["Approval limits",["approver_email|Approver email*","currency|Currency|USD/ZWG","max_amount|Highest order they may approve*|number"]],
attendance:["Attendance",["employee_id|Employee*|@employees","work_date|Date*|date","time_in|Time in*|time","time_out|Time out|time","note|Note"]],
audit_plans:["Audit plans",["title|Audit*","scope|Scope","auditor|Auditor","planned_date|Planned date|date","working_notes|Working notes"],"Planned/In progress/Completed"],
campaigns:["Campaigns",["name|Campaign*","channel|Channel","start_date|Start|date","end_date|End|date","cost|Cost|number","currency|Currency|USD/ZWG"],"Planned/Active/Completed/Cancelled"],
appointments:["Appointments",["client_name|Client*","preferred_date|Date*|date","preferred_time|Time","topic|Topic*"],"Requested/Confirmed/Declined/Completed"],
stock_items:["Stock items",["name|Item name*","unit|Unit","reorder_level|Reorder level*|number"]],
stock_moves:["Stock movements",["item_id|Item*|@stock_items","move_type|Movement*|In/Out","quantity|Quantity*|number","move_date|Date*|date","note|Note"]],
purchase_orders:["Purchase orders",["supplier_id|Supplier*|@suppliers","item_id|Item*|@stock_items","quantity|Quantity*|number","unit_cost|Unit cost*|number",C],"Requested/Approved/Received/Cancelled"],
leads:["Leads",["name|Name*","contact|Phone or email","service|Service","value|Value|number",C,"follow_up|Follow up on|date"],"New enquiry/Contacted/Quotation/Negotiation/Won/Lost"],
projects:["Projects",["name|Project*","client_name|Client","due_date|Deadline|date","budget|Budget|number",C],"Planned/Active/Completed/Cancelled"],
tasks:["Tasks",["project_id|Project*|@projects","title|Task*","employee_id|Assigned to|@employees","due_date|Due|date"],"Pending/In progress/Completed"],
tickets:["Support tickets",["client_name|Client*","subject|Subject*","details|Details","priority|Priority|Normal/High/Urgent"],"Open/Pending/Resolved"],
contracts:["Contracts",["client_name|Client*","title|Agreement*","start_date|Start*|date","end_date|End|date","amount|Amount|number",C,"billing|Billing|Once/Monthly/Quarterly/Yearly"],"Active/Expired/Cancelled"],
risks:["Risk register",["title|Risk*","likelihood|Likelihood 1-5*|number","impact|Impact 1-5*|number","treatment|Treatment plan","owner|Owner"],"Open/Closed"],
compliance:["Compliance",["title|Requirement*","authority|Authority","due_date|Deadline|date","evidence|Evidence"],"Pending/Done"],
findings:["Audit findings",["title|Audit area*","finding|Finding","action|Corrective action","due_date|Due|date"],"Open/Closed"],
branches:["Branches",["name|Branch*","location|Location"],"Active/Closed"]};
const $=s=>host.querySelector(s);
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const q=t=>supabaseClient.from("mda_"+t);
const label=r=>r.name||r.full_name||r.supplier_name||r.title;
let run=0,current;
async function show(key,note){
 const me=++run,[title,defs,statuses]=R[key],fields=defs.map(d=>{const [k,l,t="text"]=d.split("|");return {k,l:l.replace("*",""),t,req:l.endsWith("*")};});
 host.textContent="";el("h3",title,host);const msg=el("p",note||"Loading...",host);
 const look={};
 try{
  for(const f of fields.filter(x=>x.t[0]==="@")){const {data,error}=await q(f.t.slice(1)).select("*");if(error)throw error;look[f.k]=new Map(data.map(r=>[r.id,label(r)]));}
  const {data,error}=await q(key).select("*").order("created_at",{ascending:false}).limit(200);if(error)throw error;
  const stock={};
  if(key==="stock_items"){for(let i=0;;i+=1000){const m=await q("stock_moves").select("id,item_id,move_type,quantity").order("id").range(i,i+999);if(m.error)throw m.error;m.data.forEach(x=>stock[x.item_id]=(stock[x.item_id]||0)+(x.move_type==="In"?1:-1)*x.quantity);if(m.data.length<1000)break;}}
  if(me!==run)return;
  msg.textContent=note||"";
  const form=el("form","",host);
  fields.forEach(f=>{
   const l=el("label",f.l,form),choices=f.t[0]==="@"?[...look[f.k]]:f.t.includes("/")?f.t.split("/").map(x=>[x,x]):null;
   const i=el(choices?"select":"input","",l);i.name=f.k;i.required=f.req;
   if(choices){if(f.t[0]==="@")i.add(new Option("Select",""));choices.forEach(([v,n])=>i.add(new Option(n,v)));}
   else{i.type=f.t;if(f.t==="number")i.step="any";if(f.k==="move_date")i.value=new Date().toLocaleDateString("en-CA");}
  });
  const add=el("button","Add",form);add.type="submit";add.className="btn btn-blue";
  let editing=null;const canEdit=!["stock_moves","stock_transfers","purchase_orders","approval_limits"].includes(key);
  form.onsubmit=async ev=>{
   ev.preventDefault();add.disabled=true;
   const values=[...new FormData(form)].map(([k,v])=>[k,v.trim()||null]);
   const {error}=editing?await q(key).update(Object.fromEntries(values)).eq("id",editing):await q(key).insert(Object.fromEntries(values.filter(([,v])=>v!==null)));
   if(error){msg.textContent=error.message;add.disabled=false;msg.scrollIntoView();return;}
   show(key,"Saved.").then(()=>host.prepend(current));
  };
  if(!data.length)el("p","No records yet.",host);
  const today=new Date().toLocaleDateString("en-CA");
  data.forEach(r=>{
   const c=el("div","",host);c.className="item";
   fields.forEach(f=>{if(r[f.k]!=null)el("div",f.l+": "+(look[f.k]?.get(r[f.k])??r[f.k]),c);});
   if(key==="risks")el("strong","Severity: "+r.likelihood*r.impact+" of 25",c);
   if(key==="stock_items"){const on=stock[r.id]||0;el("strong","On hand: "+on+(on<=r.reorder_level?" (low stock)":""),c);}
   const due=r.due_date||r.follow_up||r.end_date;
   if(due&&due<today&&!["Completed","Cancelled","Won","Lost","Done","Closed","Expired"].includes(r.status))el("strong","Date passed",c);
   if(canEdit){
    const eb=el("button","Edit",c);eb.type="button";eb.className="btn";
    eb.onclick=()=>{editing=r.id;fields.forEach(f=>{form.elements[f.k].value=r[f.k]==null?"":f.t==="time"?r[f.k].slice(0,5):r[f.k];});add.textContent="Save changes";form.scrollIntoView();};
   }
   if(key==="tickets"){
    if(r.reply)el("div","Reply: "+r.reply,c);
    const rb=el("button","Reply",c);rb.type="button";rb.className="btn";
    rb.onclick=async()=>{const text=prompt("Reply to the client:",r.reply||"");if(text===null)return;const {error}=await q(key).update({reply:text.trim()||null}).eq("id",r.id);show(key,error?error.message:"Reply saved.").then(()=>host.prepend(current));};
   }
   if(statuses){
    const s=el("select","",c);s.setAttribute("aria-label","Status");statuses.split("/").forEach(v=>s.add(new Option(v)));s.value=r.status;
    s.onchange=async()=>{if(!confirm("Change status to "+s.value+"?")){s.value=r.status;return;}const {error}=await q(key).update({status:s.value}).eq("id",r.id);show(key,error?error.message:"Saved.").then(()=>host.prepend(current));};
   }
  });
 }catch(e){if(me===run)msg.textContent="Unable to load: "+e.message;}
}
window.mdaModules={"Procurement & inventory":["stock_items","stock_moves","purchase_orders","stock_transfers","approval_limits"],"CRM & projects":["leads","projects","tasks"],"Support & contracts":["tickets","appointments","contracts"],"Risk & audit":["risks","compliance","findings"],"Branches":["branches"],"Attendance, audit plans & marketing":["attendance","audit_plans","campaigns"]};
window.mdaLoadMod=group=>{
 const keys=window.mdaModules[group],nav=document.createElement("div");
 const open=k=>show(k).then(()=>host.prepend(nav));
 keys.forEach(k=>{const btn=el("button",R[k][0],nav);btn.type="button";btn.className="btn";btn.onclick=()=>open(k);});
 current=nav;open(keys[0]);
};
})();

;

(function(){
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
function make(parentId,id){const p=document.getElementById(parentId);if(!p)return null;const h=document.createElement("div");h.id=id;p.appendChild(h);return h;}
const auto=make("adminDashboardBox","mdaAuto"),help=make("dashboardBox","mdaHelp");

window.mdaLoadAuto=async note=>{
 auto.textContent="";el("h3","Draft journals",auto);const msg=el("p",note||"Loading...",auto);
 const [i,p,l,a]=await Promise.all([
  supabaseClient.from("invoices").select("id,invoice_number,currency,total,status").neq("status","Cancelled").order("created_at",{ascending:false}).limit(100),
  supabaseClient.from("payments").select("id,invoice_id,amount,currency,payment_method").eq("status","Verified").order("created_at",{ascending:false}).limit(100),
  supabaseClient.from("mda_journal_links").select("kind,source_id,mda_journal_entries(status)"),
  supabaseClient.from("mda_accounts").select("id,account_code,account_name").eq("account_type","Asset").eq("is_active",true).order("account_code")]);
 const bad=i.error||p.error||l.error||a.error;if(bad){msg.textContent="Unable to load: "+bad.message;return;}
 msg.textContent=note||"Drafts are not in your accounts until you check and post them in the Journal Register.";
 const links=new Map(l.data.map(x=>[x.kind+x.source_id,x.mda_journal_entries?.status])),numbers=new Map(i.data.map(x=>[x.id,x.invoice_number]));
 const card=(kind,r,text,button)=>{
  const c=el("div","",auto);c.className="item";el("p",text,c);
  const st=links.get(kind+r.id);if(st)el("p","Last journal: "+st,c);
  let cash;
  if(kind==="payment"){cash=el("select","",c);cash.setAttribute("aria-label","Received into");cash.add(new Option("Money received into...",""));a.data.forEach(x=>cash.add(new Option(x.account_code+" "+x.account_name,x.id)));}
  const b=el("button",button,c);b.type="button";b.className="btn";
  b.onclick=async()=>{
   if(kind==="invoice"&&!confirm("Is all the work on this invoice completed?"))return;
   b.disabled=true;
   const {error}=await supabaseClient.rpc("mda_draft_journal",{p_kind:kind,p_source:r.id,p_cash:cash?.value||null});
   window.mdaLoadAuto(error?error.message:"Draft journal created.");window.scrollTo(0,0);
  };
 };
 el("h4","1. Verified payments",auto);
 p.data.forEach(r=>card("payment",r,(numbers.get(r.invoice_id)||"Invoice")+": "+r.currency+" "+r.amount+" by "+r.payment_method,"Draft payment journal"));
 el("h4","2. Completed work",auto);
 i.data.forEach(r=>card("invoice",r,r.invoice_number+": "+r.currency+" "+r.total+" ("+r.status+")","Work completed: draft revenue journal"));
};

window.mdaLoadHelp=async note=>{
 help.textContent="";el("h3","Appointments and support",help);const msg=el("p",note||"",help);
 const form=(title,table,fields)=>{
  el("h4",title,help);const f=el("form","",help);
  fields.forEach(([name,text,type])=>{const i=el("input","",el("label",text,f));i.name=name;i.type=type;i.required=name!=="preferred_time";});
  const b=el("button","Send",f);b.type="submit";b.className="btn btn-blue";
  f.onsubmit=async ev=>{
   ev.preventDefault();b.disabled=true;
   const {data:{user}}=await supabaseClient.auth.getUser();
   const row={...Object.fromEntries(new FormData(f)),client_id:user.id};
   if(table==="mda_tickets")row.client_name="Portal client";
   const {error}=await supabaseClient.from(table).insert(row);
   window.mdaLoadHelp(error?error.message:"Sent to MDA.");window.scrollTo(0,0);
  };
 };
 form("Book an appointment","mda_appointments",[["preferred_date","Preferred date","date"],["preferred_time","Preferred time","time"],["topic","What is it about?","text"]]);
 form("Open a support ticket","mda_tickets",[["subject","Subject","text"],["details","Details","text"]]);
 const {data:{user}}=await supabaseClient.auth.getUser();
 const [a,t]=await Promise.all(["mda_appointments","mda_tickets"].map(n=>supabaseClient.from(n).select("*").eq("client_id",user.id).order("created_at",{ascending:false})));
 if(a.error||t.error){msg.textContent="Unable to load: "+(a.error||t.error).message;return;}
 el("h4","My requests",help);
 [...a.data,...t.data].forEach(r=>{const c=el("div","",help);c.className="item";el("strong",(r.topic||r.subject)+" ("+r.status+")",c);if(r.preferred_date)el("p",r.preferred_date+" "+(r.preferred_time||""),c);if(r.reply)el("p","MDA reply: "+r.reply,c);});
};
})();

;

(function(){
const box=document.getElementById("dashboardBox");if(!box)return;
const host=document.createElement("div");host.id="mdaWork";box.appendChild(host);
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const card=(text)=>{const c=el("div",text,host);c.className="item";return c;};
window.mdaMyEmployee=async()=>(await supabaseClient.rpc("mda_my_employee")).data;
window.mdaLoadWork=async note=>{
 host.textContent="";el("h3","My work",host);const msg=el("p",note||"Loading...",host);
 const id=await window.mdaMyEmployee();
 if(!id){msg.textContent="Your login is not linked to an active employee record.";return;}
 const [e,p,l,t]=await Promise.all([
  supabaseClient.from("mda_employees").select("*").eq("id",id).single(),
  supabaseClient.from("mda_payslips").select("*").eq("employee_id",id).eq("status","Approved").order("period_month",{ascending:false}),
  supabaseClient.from("mda_leave_requests").select("*").eq("employee_id",id).order("start_date",{ascending:false}),
  supabaseClient.from("mda_tasks").select("*").eq("employee_id",id).order("due_date")]);
 const bad=e.error||p.error||l.error||t.error;if(bad){msg.textContent="Unable to load: "+bad.message;return;}
 msg.textContent=note||"";const me=e.data;
 card([me.employee_number+" "+me.full_name,me.job_title,me.department].filter(Boolean).join(", "));
 el("h4","My attendance",host);
 const days=await supabaseClient.from("mda_attendance").select("work_date,time_in,time_out").eq("employee_id",id).order("work_date",{ascending:false}).limit(14);
 if(days.error)el("p","Attendance unavailable: "+days.error.message,host);
 else{
  const clock=el("button","Clock in / out",host);clock.type="button";clock.className="btn btn-blue";
  clock.onclick=async()=>{if(!confirm("Record your time now?"))return;clock.disabled=true;const {data,error}=await supabaseClient.rpc("mda_clock");window.mdaLoadWork(error?error.message:data);window.scrollTo(0,0);};
  days.data.forEach(x=>card(x.work_date+": in "+x.time_in.slice(0,5)+(x.time_out?", out "+x.time_out.slice(0,5):", not clocked out")));
 }
 el("h4","My payslips",host);if(!p.data.length)el("p","No approved payslips yet.",host);
 p.data.forEach(s=>{const c=card(s.period_month.slice(0,7)+": net "+s.currency+" "+Number(s.net).toFixed(2));const b=el("button","Download",c);b.type="button";b.className="btn";b.onclick=()=>window.mdaPayslipPdf(s,me);});
 el("h4","My tasks",host);if(!t.data.length)el("p","No tasks assigned.",host);
 t.data.forEach(x=>{const c=card(x.title+(x.due_date?", due "+x.due_date:"")),s=el("select","",c);s.setAttribute("aria-label","Status");["Pending","In progress","Completed"].forEach(v=>s.add(new Option(v)));s.value=x.status;
  s.onchange=async()=>{const {error}=await supabaseClient.rpc("mda_set_my_task",{p_task:x.id,p_status:s.value});window.mdaLoadWork(error?error.message:"Task updated.");};});
 el("h4","Apply for leave",host);const f=el("form","",host);
 const type=el("select","",el("label","Leave type",f));type.name="leave_type";["Annual","Sick","Maternity","Compassionate","Unpaid","Other"].forEach(v=>type.add(new Option(v)));
 [["start_date","First day","date"],["end_date","Last day","date"],["reason","Reason","text"]].forEach(([n,text,kind])=>{const i=el("input","",el("label",text,f));i.name=n;i.type=kind;i.required=n!=="reason";});
 const send=el("button","Send request",f);send.className="btn btn-blue";
 f.onsubmit=async ev=>{ev.preventDefault();send.disabled=true;
  const {error}=await supabaseClient.from("mda_leave_requests").insert({...Object.fromEntries(new FormData(f)),employee_id:id});
  window.mdaLoadWork(error?error.message:"Leave request sent.");window.scrollTo(0,0);};
 l.data.forEach(x=>card(x.leave_type+", "+x.start_date+" to "+x.end_date+": "+x.status));
};
})();

;

// Excel export. sheets = [[name, rows]]; the library loads on first use
window.mdaExcel=async function(file,sheets){
 if(!window.XLSX)await new Promise((ok,no)=>{const t=document.createElement("script");t.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";t.onload=ok;t.onerror=()=>{t.remove();no(new Error("The Excel library could not load. Check your connection."));};document.head.appendChild(t);});
 const book=XLSX.utils.book_new();
 sheets.forEach(([name,rows])=>XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(rows),name.slice(0,31)));
 XLSX.writeFile(book,file+".xlsx");
};

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const docs=el("div","",box);docs.id="mdaDocs";const biz=el("div","",box);biz.id="mdaBiz";
window.mdaLoadDocs=async note=>{
 docs.textContent="";el("h3","Internal documents",docs);const msg=el("p",note||"",docs);
 const f=el("form","",docs);
 const title=el("input","",el("label","Title (reuse it to add a new version)",f));title.required=true;
 const cat=el("select","",el("label","Category",f));["Contract","Business letter","Policy","Report","Other"].forEach(v=>cat.add(new Option(v)));
 const file=el("input","",el("label","File",f));file.type="file";file.required=true;
 const b=el("button","Upload",f);b.className="btn btn-blue";
 f.onsubmit=async ev=>{
  ev.preventDefault();b.disabled=true;msg.textContent="Uploading...";
  const x=file.files[0],path=crypto.randomUUID()+"/"+x.name.replace(/[^A-Za-z0-9._-]/g,"_");
  let {error}=await supabaseClient.storage.from("mda-internal").upload(path,x);
  if(!error)({error}=await supabaseClient.from("mda_doc_versions").insert({title:title.value.trim(),category:cat.value,file_path:path}));
  window.mdaLoadDocs(error?error.message:"Uploaded as a draft.");
 };
 const {data,error}=await supabaseClient.from("mda_doc_versions").select("*").order("title").order("version",{ascending:false}).limit(300);
 if(error){msg.textContent="Unable to load: "+error.message;return;}
 if(!data.length)el("p","No documents yet.",docs);
 data.forEach(d=>{
  const c=el("div","",docs);c.className="item";el("strong",d.title+" (version "+d.version+")",c);el("p",d.category+", "+d.status,c);
  const get=el("button","Download",c);get.type="button";get.className="btn";
  get.onclick=async()=>{const r=await supabaseClient.storage.from("mda-internal").createSignedUrl(d.file_path,60,{download:true});if(r.error)msg.textContent=r.error.message;else location.href=r.data.signedUrl;};
  if(d.status==="Draft"||d.status==="Awaiting review"){
   const s=el("select","",c);s.setAttribute("aria-label","Status");["Draft","Awaiting review","Approved","Rejected"].forEach(v=>s.add(new Option(v)));s.value=d.status;
   s.onchange=async()=>{if(!confirm("Change status to "+s.value+"?")){s.value=d.status;return;}const r=await supabaseClient.from("mda_doc_versions").update({status:s.value}).eq("id",d.id);window.mdaLoadDocs(r.error?r.error.message:"Saved.");};
  }
 });
};
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
window.mdaLoadBiz=async()=>{
 biz.textContent="";el("h3","Business insights",biz);const msg=el("p","Loading...",biz);
 try{
  const [h,l,a,leads,tickets]=await Promise.all([all("mda_journal_entries","id,journal_date,status"),all("mda_journal_lines","id,journal_id,account_id,debit,credit,currency"),all("mda_accounts","id,account_type"),all("mda_leads","id,status"),all("mda_tickets","id,status")]);
  const month=new Map(h.filter(x=>x.status==="Posted").map(x=>[x.id,x.journal_date.slice(0,7)])),type=new Map(a.map(x=>[x.id,x.account_type])),now=new Date().toLocaleDateString("en-CA").slice(0,7),sums={};
  l.forEach(x=>{const m=month.get(x.journal_id),t=type.get(x.account_id);if(!m||!["Income","Expense","Cost of Sales"].includes(t))return;const r=((sums[x.currency]??={})[m]??=[0,0]);if(t==="Income")r[0]+=x.credit-x.debit;else r[1]+=x.debit-x.credit;});
  msg.textContent="Actual figures come from posted journals.";
  for(const cur of ["USD","ZWG"]){
   el("h4",cur+" actual results",biz);const months=Object.keys(sums[cur]||{}).sort();
   if(!months.length){el("p","No posted income or expenses yet.",biz);continue;}
   months.slice(-12).forEach(m=>{const [i,e]=sums[cur][m];el("p",m+": income "+i.toFixed(2)+", expenses "+e.toFixed(2)+", net "+(i-e).toFixed(2),biz);});
   const past=months.filter(m=>m<now).slice(-3);
   if(past.length<3){el("p","Estimate: needs three earlier months of postings.",biz);continue;}
   const avg=k=>(past.reduce((v,m)=>v+sums[cur][m][k],0)/3).toFixed(2);
   el("p","ESTIMATE for a coming month (average of "+past.join(", ")+"): income "+avg(0)+", expenses "+avg(1),biz);
  }
  el("h4","Sales and support",biz);
  const won=leads.filter(x=>x.status==="Won").length,closed=won+leads.filter(x=>x.status==="Lost").length;
  el("p","Leads: "+leads.length+", win rate: "+(closed?Math.round(won/closed*100)+"%":"no closed leads yet"),biz);
  el("p","Support tickets resolved: "+tickets.filter(x=>x.status==="Resolved").length+" of "+tickets.length,biz);
 }catch(e){msg.textContent="Unable to load: "+e.message;}
};
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const rec=el("div","",box);rec.id="mdaRec";const br=el("div","",box);br.id="mdaBranch";
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
const nextDate=r=>{const [y,m,d]=r.start_date.split("-").map(Number),n=m-1+r.months*r.issued,last=new Date(Date.UTC(y,n+1,0)).getUTCDate();return new Date(Date.UTC(y,n,Math.min(d,last))).toISOString().slice(0,10);};
window.mdaLoadRec=async note=>{
 rec.textContent="";el("h3","Recurring invoices",rec);const msg=el("p",note||"",rec);
 try{
  const [clients,list]=await Promise.all([all("profiles","id,client_number,full_name"),all("mda_recurring","*")]);
  const names=new Map(clients.map(c=>[c.id,c.client_number+" "+c.full_name])),f=el("form","",rec);
  const field=(label,tag,name)=>{const i=el(tag,"",el("label",label,f));i.name=name;i.required=true;return i;};
  const client=field("Client","select","client_id");client.add(new Option("Select client",""));names.forEach((n,id)=>client.add(new Option(n,id)));
  field("Service description","input","description");
  const amount=field("Amount","input","amount");amount.type="number";amount.step="0.01";amount.min="0.01";
  const cur=field("Currency","select","currency");["USD","ZWG"].forEach(v=>cur.add(new Option(v)));
  const freq=field("Repeats","select","months");[["Monthly",1],["Quarterly",3],["Yearly",12]].forEach(([n,v])=>freq.add(new Option(n,v)));
  field("First invoice date","input","start_date").type="date";
  const days=field("Days to pay","input","due_days");days.type="number";days.min="0";days.value="7";
  const add=el("button","Save schedule",f);add.className="btn btn-blue";
  f.onsubmit=async ev=>{ev.preventDefault();add.disabled=true;const {error}=await supabaseClient.from("mda_recurring").insert(Object.fromEntries(new FormData(f)));window.mdaLoadRec(error?error.message:"Schedule saved.");};
  if(!list.length)el("p","No schedules yet.",rec);
  const today=new Date().toLocaleDateString("en-CA");
  list.forEach(r=>{
   const c=el("div","",rec);c.className="item";const next=nextDate(r);
   el("strong",names.get(r.client_id)||"Client",c);el("p",r.description+": "+r.currency+" "+r.amount+", next "+next+(r.active?"":" (paused)"),c);
   const button=(text,fn)=>{const b=el("button",text,c);b.type="button";b.className="btn";b.onclick=async()=>{b.disabled=true;await fn();b.disabled=false;};};
   if(r.active&&next<=today)button("Issue invoice now",async()=>{if(!confirm("Create this invoice? The client will see it and may be emailed."))return;const {data,error}=await supabaseClient.rpc("mda_issue_recurring",{p_id:r.id});window.mdaLoadRec(error?error.message:"Invoice "+data+" created.");});
   button(r.active?"Pause":"Resume",async()=>{const {error}=await supabaseClient.from("mda_recurring").update({active:!r.active}).eq("id",r.id);window.mdaLoadRec(error?error.message:"Saved.");});
  });
 }catch(e){msg.textContent="Unable to load: "+e.message;}
};
window.mdaLoadBranch=async note=>{
 br.textContent="";el("h3","Branch reporting",br);const msg=el("p",note||"",br);
 try{
  const [b,h,l,a]=await Promise.all([all("mda_branches","id,name"),all("mda_journal_entries","id,journal_date,description,status,branch_id"),all("mda_journal_lines","id,journal_id,account_id,debit,credit,currency"),all("mda_accounts","id,account_type")]);
  const names=new Map(b.map(x=>[x.id,x.name])),heads=new Map(h.map(x=>[x.id,x])),type=new Map(a.map(x=>[x.id,x.account_type])),sums={};
  l.forEach(x=>{const j=heads.get(x.journal_id),t=type.get(x.account_id);if(j?.status!=="Posted"||!["Income","Expense","Cost of Sales"].includes(t))return;
   const key=x.currency+"|"+(names.get(j.branch_id)||"Unassigned");
   [key,x.currency+"|ALL BRANCHES"].forEach(k=>{const s=(sums[k]??=[0,0]);if(t==="Income")s[0]+=x.credit-x.debit;else s[1]+=x.debit-x.credit;});});
  el("h4","Income and expenses, all dates",br);
  if(!Object.keys(sums).length)el("p","No posted income or expenses yet.",br);
  Object.keys(sums).sort().forEach(k=>{const [cur,n]=k.split("|"),[i,e]=sums[k];el("p",cur+" "+n+": income "+i.toFixed(2)+", expenses "+e.toFixed(2)+", net "+(i-e).toFixed(2),br);});
  el("h4","Assign branches to draft journals",br);
  const drafts=h.filter(x=>x.status==="Draft");
  if(!drafts.length)el("p","No draft journals. Assign the branch before posting.",br);
  drafts.forEach(j=>{
   const c=el("div",j.journal_date+" "+j.description,br);c.className="item";const s=el("select","",c);s.setAttribute("aria-label","Branch");
   s.add(new Option("Unassigned",""));b.forEach(x=>s.add(new Option(x.name,x.id)));s.value=j.branch_id||"";
   s.onchange=async()=>{const {error}=await supabaseClient.from("mda_journal_entries").update({branch_id:s.value||null}).eq("id",j.id);msg.textContent=error?error.message:"Branch saved.";};
  });
 }catch(e){msg.textContent="Unable to load: "+e.message;}
};
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const host=el("div","",box);host.id="mdaOps";
async function all(table,cols="*"){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
// Response and resolution targets in hours (all hours, including nights and weekends)
const TARGET={Urgent:[2,8],High:[8,24],Normal:[24,72]};
window.mdaLoadOps=async note=>{
 host.textContent="";el("h3","Operations board",host);const msg=el("p",note||"",host);
 const section=async(title,fn)=>{el("h4",title,host);const d=el("div","",host);try{await fn(d);}catch(e){el("p","Unable to load: "+e.message,d);}};
 await section("Task board",async d=>{
  const [tasks,projects]=await Promise.all([all("mda_tasks"),all("mda_projects","id,name")]),names=new Map(projects.map(p=>[p.id,p.name]));
  d.className="board";const states=["Pending","In progress","Completed"];
  states.forEach(state=>{
   const mine=tasks.filter(t=>t.status===state),col=el("div","",d);col.className="col";el("strong",state+" ("+mine.length+")",col);
   mine.forEach(t=>{const c=el("div","",col);c.className="item";el("p",t.title,c);el("small",(names.get(t.project_id)||"")+(t.due_date?", due "+t.due_date:""),c);
    const s=el("select","",c);s.setAttribute("aria-label","Move task");states.forEach(v=>s.add(new Option(v)));s.value=state;
    s.onchange=async()=>{const {error}=await supabaseClient.from("mda_tasks").update({status:s.value}).eq("id",t.id);window.mdaLoadOps(error?error.message:"Task moved.");};});
  });
 });
 await section("Project timeline",async d=>{
  const list=(await all("mda_projects")).filter(x=>x.due_date&&x.status!=="Cancelled").sort((a,b)=>a.due_date.localeCompare(b.due_date));
  if(!list.length){el("p","Add a deadline to a project to see it here.",d);return;}
  const start=x=>Math.min(Date.parse(x.created_at.slice(0,10)),Date.parse(x.due_date));
  const first=Math.min(...list.map(start)),span=Math.max(864e5,Math.max(...list.map(x=>Date.parse(x.due_date)))-first);
  list.forEach(x=>{
   el("p",x.name+" ("+x.status+"), due "+x.due_date,d);
   const track=el("div","",d),bar=el("div","",track),left=(start(x)-first)/span*100;
   track.style.cssText="background:#dbe4f0;height:10px;border-radius:5px;position:relative";
   bar.style.cssText="position:absolute;top:0;height:10px;border-radius:5px;background:#0a58ca;left:"+Math.min(left,98)+"%;width:"+Math.max(2,(Date.parse(x.due_date)-start(x))/span*100)+"%;max-width:"+(100-Math.min(left,98))+"%";
  });
  el("small","Bars run from the date each project was added to its deadline.",d);
 });
 await section("Stock valuation (average purchase cost)",async d=>{
  const [items,moves,orders]=await Promise.all([all("mda_stock_items"),all("mda_stock_moves"),all("mda_purchase_orders")]),totals={};
  items.forEach(i=>{
   const on=moves.filter(m=>m.item_id===i.id).reduce((v,m)=>v+(m.move_type==="In"?1:-1)*m.quantity,0);
   const got=orders.filter(o=>o.item_id===i.id&&o.status==="Received"),curs=[...new Set(got.map(o=>o.currency))];
   let text=i.name+": "+on+" on hand, ";
   if(curs.length!==1)text+=curs.length?"bought in both currencies, not valued":"no received orders, not valued";
   else{const value=on*got.reduce((v,o)=>v+o.quantity*o.unit_cost,0)/got.reduce((v,o)=>v+o.quantity,0);totals[curs[0]]=(totals[curs[0]]||0)+value;text+=curs[0]+" "+value.toFixed(2);}
   el("p",text,d);
  });
  if(!items.length)el("p","No stock items yet.",d);
  Object.entries(totals).forEach(([c,v])=>el("strong","Total "+c+" "+v.toFixed(2)+" ",d));
 });
 await section("Support response times",async d=>{
  const tickets=await all("mda_tickets"),hours=(a,b)=>(new Date(b||Date.now())-new Date(a))/36e5;
  el("p","Targets (reply, resolve) in hours: "+Object.entries(TARGET).map(([k,v])=>k+" "+v.join(", ")).join("; "),d);
  const open=tickets.filter(t=>t.status!=="Resolved");if(!open.length)el("p","No open tickets.",d);
  open.forEach(t=>{const [reply,fix]=TARGET[t.priority]||TARGET.Normal,age=hours(t.created_at);
   const late=[hours(t.created_at,t.first_reply_at)>reply&&"reply target missed",age>fix&&"resolve target missed"].filter(Boolean);
   el("p",t.subject+" ("+t.client_name+"): "+Math.floor(age)+" hours old, "+(late.join(" and ")||"within target"),d).className="item";});
  const done=tickets.filter(t=>t.resolved_at);
  if(done.length)el("p","Resolved within target: "+done.filter(t=>hours(t.created_at,t.resolved_at)<=(TARGET[t.priority]||TARGET.Normal)[1]).length+" of "+done.length,d);
 });
};
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const host=el("div","",box);host.id="mdaOwed";
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
const BANDS=["Not yet due","1-30 days","31-60 days","61-90 days","Over 90 days"];
const band=days=>days<=0?0:days<=30?1:days<=60?2:days<=90?3:4;
async function statement(client,cur,invoices,payments){
 if(!window.jspdf?.jsPDF)throw new Error("The PDF library has not loaded. Refresh and try again.");
 const today=new Date().toLocaleDateString("en-CA"),doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
 mdaPdfHeader(doc,"Statement of Account",cur+" as at "+today);const logo=await mdaPdfLogo();if(logo)doc.addImage(logo,"PNG",14,9,38,24);
 doc.setFontSize(10);doc.text(client.client_number+" "+client.full_name,14,74);
 const rows=[];
 invoices.forEach(i=>{rows.push([i.issue_date,i.invoice_number,Number(i.total),0]);
  payments.filter(p=>p.invoice_id===i.id).forEach(p=>rows.push([String(p.verified_at||p.created_at).slice(0,10),"Payment "+(p.payment_reference||p.payment_method),0,Number(p.amount)]));});
 rows.sort((a,b)=>a[0].localeCompare(b[0]));
 let y=86,bal=0;
 const line=cells=>{if(y>275){doc.addPage();y=18;}[14,40,128,161,196].forEach((x,i)=>doc.text(String(cells[i]),x,y,i>1?{align:"right"}:{}));y+=7;};
 line(["Date","Details","Charges","Paid","Balance"]);
 rows.forEach(([d,t,c,p])=>{bal+=c-p;line([d,t.slice(0,34),c?c.toFixed(2):"",p?p.toFixed(2):"",bal.toFixed(2)]);});
 y+=4;line(["","Amount due ("+cur+")","","",bal.toFixed(2)]);
 mdaPdfSave(doc,"Statement_"+client.client_number+"_"+cur);
}
window.mdaLoadOwed=async()=>{
 host.textContent="";el("h3","Who owes MDA",host);const msg=el("p","Loading...",host);
 try{
  const [inv,pay,clients]=await Promise.all([all("invoices","id,invoice_number,client_id,currency,total,status,issue_date,due_date"),all("payments","id,invoice_id,amount,status,verified_at,created_at,payment_method,payment_reference"),all("profiles","id,client_number,full_name,email")]);
  const live=inv.filter(i=>i.status!=="Cancelled"),paid=pay.filter(p=>p.status==="Verified"),names=new Map(clients.map(c=>[c.id,c])),groups=new Map(),now=Date.now();
  live.forEach(i=>{
   const owed=Number(i.total)-paid.filter(p=>p.invoice_id===i.id).reduce((v,p)=>v+Number(p.amount),0);
   const key=i.client_id+"|"+i.currency,g=groups.get(key)||{id:i.client_id,cur:i.currency,bands:[0,0,0,0,0],total:0,invoices:[]};
   g.invoices.push(i);groups.set(key,g);
   if(owed>0.004){g.bands[band(Math.floor((now-Date.parse(i.due_date||i.issue_date))/864e5))]+=owed;g.total+=owed;}
  });
  const owing=[...groups.values()].filter(g=>g.total>0).sort((a,b)=>b.total-a.total);
  msg.textContent="From invoices and verified payments. Age is counted from the due date.";
  if(!owing.length){el("p","Nothing is outstanding.",host);return;}
  const xl=el("button","Download Excel",host);xl.type="button";xl.className="btn";
  xl.onclick=()=>window.mdaExcel("MDA_aged_receivables",[["Aged receivables",[["Client number","Client","Currency",...BANDS,"Total"],...owing.map(g=>[names.get(g.id)?.client_number,names.get(g.id)?.full_name,g.cur,...g.bands.map(v=>+v.toFixed(2)),+g.total.toFixed(2)])]]]).catch(e=>{msg.textContent=e.message;});
  owing.forEach(g=>{
   const who=names.get(g.id)||{client_number:"Unknown",full_name:""},c=el("div","",host);c.className="item";
   el("strong",who.client_number+" "+who.full_name+": "+g.cur+" "+g.total.toFixed(2),c);
   el("p",g.bands.map((v,i)=>v?BANDS[i]+" "+v.toFixed(2):"").filter(Boolean).join(", "),c);
   const overdue=g.total-g.bands[0];
   if(overdue>0.004&&who.email){
    const m=el("button","Prepare reminder email",c);m.type="button";m.className="btn";
    m.onclick=()=>{const body="Dear "+(who.full_name||"Client")+",\n\nOur records show "+g.cur+" "+overdue.toFixed(2)+" overdue on your account. If you have already paid, please send us the payment reference.\n\nKind regards,\nMotion Digital & Accounts Services";
     location.href="mailto:"+encodeURIComponent(who.email)+"?subject="+encodeURIComponent("Payment reminder: "+who.client_number)+"&body="+encodeURIComponent(body);};
   }
   const b=el("button","Download statement",c);b.type="button";b.className="btn";
   b.onclick=()=>statement(who,g.cur,g.invoices,paid).catch(e=>{msg.textContent=e.message;});
  });
 }catch(e){msg.textContent="Unable to load: "+e.message;}
};
})();

;

(function(){
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
function make(parentId,id){const p=document.getElementById(parentId);if(!p)return null;const h=el("div","",p);h.id=id;h.className="mda-sign";return h;}
const admin=make("adminDashboardBox","mdaSignA"),client=make("dashboardBox","mdaSignC");
window.mdaLoadSign=async(note)=>{
 const isAdmin=document.body.classList.contains("mda-admin"),host=isAdmin?admin:client;
 host.textContent="";el("h3",isAdmin?"Client signatures":"Documents to sign",host);const msg=el("p",note||"",host);
 let query=supabaseClient.from("mda_sign_requests").select("*").order("created_at",{ascending:false});
 const names=new Map();
 if(isAdmin){
  const {data,error}=await supabaseClient.from("profiles").select("id,client_number,full_name").order("client_number");
  if(error){msg.textContent=error.message;return;}
  const f=el("form","",host),who=el("select","",el("label","Client",f));who.name="client_id";who.required=true;who.add(new Option("Select client",""));
  data.forEach(c=>{names.set(c.id,c.client_number+" "+c.full_name);who.add(new Option(names.get(c.id),c.id));});
  const title=el("input","",el("label","Title",f));title.name="title";title.required=true;
  const body=el("textarea","",el("label","Full text of the agreement",f));body.name="body";body.rows=8;body.required=true;
  const send=el("button","Send for signature",f);send.className="btn btn-blue";
  f.onsubmit=async ev=>{ev.preventDefault();send.disabled=true;const {error}=await supabaseClient.from("mda_sign_requests").insert(Object.fromEntries(new FormData(f)));window.mdaLoadSign(error?error.message:"Sent.");};
 }else{
  const {data:{user}}=await supabaseClient.auth.getUser();query=query.eq("client_id",user.id);
 }
 const {data,error}=await query;if(error){msg.textContent="Unable to load: "+error.message;return;}
 if(!data.length)el("p","Nothing here yet.",host);
 data.forEach(r=>{
  const c=el("div","",host);c.className="item";el("strong",r.title+" ("+r.status+")",c);
  if(isAdmin)el("p",names.get(r.client_id)||"Client",c);
  el("p",r.body,c).className="body";
  if(r.signed_at)el("p","Signed by "+r.signed_name+" on "+new Date(r.signed_at).toLocaleString(),c);
  if(r.status!=="Waiting")return;
  const b=el("button",isAdmin?"Withdraw":"Sign",c);b.type="button";b.className="btn";
  b.onclick=async()=>{
   let res;
   if(isAdmin){if(!confirm("Withdraw this document?"))return;res=await supabaseClient.from("mda_sign_requests").update({status:"Withdrawn"}).eq("id",r.id);}
   else{const name=prompt("By typing your full name you agree to this document:");if(!name)return;res=await supabaseClient.rpc("mda_sign",{p_id:r.id,p_name:name});}
   window.mdaLoadSign(res.error?res.error.message:"Saved.");
  };
 });
};
})();

;

// Data export: a JSON copy of the records this administrator can read
window.mdaExport=async function(){
 const tables=("profiles client_profiles service_requests quotations quotation_items mda_quotations invoices invoice_items payments documents mda_accounts mda_journal_entries mda_journal_lines mda_journal_links mda_accounting_period_locks mda_bank_accounts mda_bank_reconciliations mda_bank_statement_lines mda_finance_entries mda_budgets mda_fixed_assets mda_suppliers mda_supplier_bills mda_supplier_payments mda_reminder_queue mda_client_feedback mda_audit_events mda_employees mda_leave_requests mda_attendance mda_payroll_rates mda_payslips mda_stock_items mda_stock_moves mda_stock_transfers mda_purchase_orders mda_approval_limits mda_leads mda_campaigns mda_projects mda_tasks mda_tickets mda_appointments mda_contracts mda_recurring mda_risks mda_compliance mda_findings mda_audit_plans mda_branches mda_doc_versions mda_sign_requests").split(" ");
 if(!confirm("This file will hold client, payroll and bank data. Keep it somewhere private. Download now?"))return;
 const out={exported_at:new Date().toISOString(),tables:{},failed:{}};
 for(const t of tables){
  let rows=[];
  for(let i=0;;i+=1000){
   const {data,error}=await supabaseClient.from(t).select("*").order(t==="mda_journal_links"?"source_id":"id").range(i,i+999);
   if(error){out.failed[t]=error.message;rows=null;break;}
   rows=rows.concat(data);if(data.length<1000)break;
  }
  if(rows)out.tables[t]=rows;
 }
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:"application/json"}));
 a.download="MDA_data_"+out.exported_at.slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 const bad=Object.keys(out.failed);
 alert(bad.length?"Export is INCOMPLETE. These tables failed: "+bad.join(", "):"Export downloaded. It does not include uploaded files or logins.");
};

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const alerts=el("div","",box);alerts.id="mdaAlert";const tool=el("div","",box);tool.id="mdaTool";
async function all(table,cols="*"){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
window.mdaLoadAlert=async()=>{
 alerts.textContent="";el("h3","Alerts",alerts);
 const today=new Date().toLocaleDateString("en-CA"),soon=new Date(Date.now()+30*864e5).toLocaleDateString("en-CA");
 const check=async(title,fn)=>{const c=el("div","",alerts);c.className="item";const h=el("strong",title,c);
  try{const rows=await fn();h.textContent=title+": "+rows.length;rows.slice(0,8).forEach(t=>el("div",t,c));if(rows.length>8)el("div","and "+(rows.length-8)+" more",c);}
  catch(e){el("div","Unable to check: "+e.message,c);}};
 await check("Overdue invoices",async()=>(await all("invoices")).filter(i=>["Unpaid","Partially Paid"].includes(i.status)&&i.due_date&&i.due_date<today).map(i=>i.invoice_number+" due "+i.due_date));
 await check("Payments to verify",async()=>(await all("payments")).filter(p=>p.status==="Pending Verification").map(p=>p.currency+" "+p.amount+" by "+p.payment_method));
 await check("Leave waiting for a decision",async()=>(await all("mda_leave_requests")).filter(x=>x.status==="Pending").map(x=>x.leave_type+" from "+x.start_date));
 await check("Unresolved tickets",async()=>(await all("mda_tickets")).filter(x=>x.status!=="Resolved").map(x=>x.subject+" ("+x.client_name+")"));
 await check("Appointment requests",async()=>(await all("mda_appointments")).filter(x=>x.status==="Requested").map(x=>x.preferred_date+" "+x.topic));
 await check("Contracts ending within 30 days",async()=>(await all("mda_contracts")).filter(x=>x.status==="Active"&&x.end_date&&x.end_date<=soon).map(x=>x.title+" ends "+x.end_date));
 await check("Low stock",async()=>{const [items,moves]=await Promise.all([all("mda_stock_items"),all("mda_stock_moves")]);return items.map(i=>[i,moves.filter(m=>m.item_id===i.id).reduce((v,m)=>v+(m.move_type==="In"?1:-1)*m.quantity,0)]).filter(([i,n])=>n<=i.reorder_level).map(([i,n])=>i.name+": "+n+" left");});
};
window.mdaLoadTool=()=>{
 tool.textContent="";el("h3","Cash flow and depreciation",tool);
 const month=new Date().toLocaleDateString("en-CA").slice(0,7);
 const input=(label,type,value)=>{const i=el("input","",el("label",label,tool));i.type=type;i.value=value;return i;};
 const from=input("From month","month",month.slice(0,4)+"-01"),to=input("To month","month",month),cur=el("select","",el("label","Currency",tool));
 ["USD","ZWG"].forEach(v=>cur.add(new Option(v)));
 const show=el("button","Show cash flow",tool);show.type="button";show.className="btn btn-blue";const out=el("div","",tool);
 show.onclick=async()=>{
  out.textContent="Loading...";
  try{
   const [h,l,a,b]=await Promise.all([all("mda_journal_entries","id,journal_date,status"),all("mda_journal_lines","id,journal_id,account_id,debit,credit,currency"),all("mda_accounts"),all("mda_bank_accounts","id,account_id")]);
   const acc=new Map(a.map(x=>[x.id,x])),linked=new Set(b.map(x=>x.account_id));
   const isCash=id=>linked.has(id)||(acc.get(id).account_type==="Asset"&&/cash|bank|ecocash|innbucks/i.test(acc.get(id).account_name));
   const kind=x=>x.account_type==="Equity"||/loan|borrow/i.test(x.account_name)?"Financing":x.account_type==="Asset"&&/equipment|fixed asset|vehicle|furniture|computer|building|land|accumulated/i.test(x.account_name)?"Investing":"Operating";
   const posted=new Map(h.filter(x=>x.status==="Posted").map(x=>[x.id,x.journal_date])),byJournal=new Map();
   l.filter(x=>x.currency===cur.value&&posted.has(x.journal_id)).forEach(x=>{if(!byJournal.has(x.journal_id))byJournal.set(x.journal_id,[]);byJournal.get(x.journal_id).push(x);});
   let opening=0;const sums={Operating:{},Investing:{},Financing:{}};
   byJournal.forEach((lines,id)=>{
    const cashLines=lines.filter(x=>isCash(x.account_id));if(!cashLines.length)return;
    const m=posted.get(id).slice(0,7);
    if(m<from.value){opening+=cashLines.reduce((v,x)=>v+x.debit-x.credit,0);return;}
    if(m>to.value)return;
    lines.filter(x=>!isCash(x.account_id)).forEach(x=>{const ac=acc.get(x.account_id),group=sums[kind(ac)];group[ac.account_name]=(group[ac.account_name]||0)+x.credit-x.debit;});
   });
   const rows=[["Cash flow ("+cur.value+")",from.value+" to "+to.value],["Opening cash",opening]];let net=0;
   Object.entries(sums).forEach(([name,group])=>{let total=0;rows.push([name+" activities",""]);Object.entries(group).forEach(([n,v])=>{rows.push(["  "+n,v]);total+=v;});rows.push(["Net "+name.toLowerCase(),total]);net+=total;});
   rows.push(["Net change in cash",net],["Closing cash",opening+net]);
   out.textContent="";rows.forEach(([n,v])=>el("p",n+(typeof v==="number"?": "+v.toFixed(2):v?": "+v:""),out));
   const xl=el("button","Download Excel",out);xl.type="button";xl.className="btn";xl.onclick=()=>window.mdaExcel("MDA_cash_flow_"+cur.value,[["Cash flow",rows]]).catch(e=>alert(e.message));
  }catch(e){out.textContent="Unable to load: "+e.message;}
 };
 el("h4","Monthly depreciation",tool);const dm=input("Month","month",month),go=el("button","Create draft journals",tool);go.type="button";go.className="btn";const msg=el("p","",tool);
 go.onclick=async()=>{go.disabled=true;const {data,error}=await supabaseClient.rpc("mda_draft_depreciation",{p_month:dm.value+"-01"});go.disabled=false;msg.textContent=error?error.message:data+" draft journal(s) created. Check and post them in the Journal Register.";};
};
})();

;

(function(){
const $=id=>document.getElementById(id),body=document.body;
const admin=$("adminDashboardBox"),client=$("dashboardBox"),request=$("serviceRequestsBox");
document.body.insertAdjacentHTML("beforeend",'<div id="mdaTop"><button type="button" id="mdaBurger" aria-label="Open menu">☰</button><span id="mdaTitle">MDA Dashboard</span></div><div id="mdaShade"></div><nav id="mdaSide" aria-label="Dashboard menu"></nav>');
const menu=v=>body.classList.toggle("mda-menu",v),side=$("mdaSide");
$("mdaBurger").onclick=()=>menu(true);$("mdaShade").onclick=()=>menu(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false);});
function add(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=()=>{menu(false);fn();};side.appendChild(b);}
function go(label,tile){
 const isAdmin=body.classList.contains("mda-admin"),box=isAdmin?admin:client;
 if(box.style.display!=="block")showPortalForm("dashboard");
 box.classList.remove("mda-finview","mda-hrview","mda-payview","mda-modview","mda-autoview","mda-helpview","mda-workview","mda-docview","mda-bizview","mda-recview","mda-branchview","mda-opsview","mda-owedview","mda-signview","mda-alertview","mda-toolview");
 if(tile==="alert"||tile==="tool"){box.classList.remove("pk-opened");box.classList.add("mda-"+tile+"view");(tile==="alert"?window.mdaLoadAlert:window.mdaLoadTool)?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="sign"){box.classList.remove("pk-opened");box.classList.add("mda-signview");window.mdaLoadSign?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="owed"){box.classList.remove("pk-opened");box.classList.add("mda-owedview");window.mdaLoadOwed?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="ops"){box.classList.remove("pk-opened");box.classList.add("mda-opsview");window.mdaLoadOps?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="rec"||tile==="branch"){box.classList.remove("pk-opened");box.classList.add("mda-"+tile+"view");(tile==="rec"?window.mdaLoadRec:window.mdaLoadBranch)?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="doc"||tile==="biz"){box.classList.remove("pk-opened");box.classList.add("mda-"+tile+"view");(tile==="doc"?window.mdaLoadDocs:window.mdaLoadBiz)?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="work"){box.classList.remove("pk-opened");box.classList.add("mda-workview");window.mdaLoadWork?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="auto"||tile==="help"){box.classList.remove("pk-opened");box.classList.add("mda-"+tile+"view");(tile==="auto"?window.mdaLoadAuto:window.mdaLoadHelp)?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(String(tile).startsWith("mod:")){box.classList.remove("pk-opened");box.classList.add("mda-modview");window.mdaLoadMod?.(tile.slice(4));$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="pay"){box.classList.remove("pk-opened");box.classList.add("mda-payview");window.mdaLoadPay?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="hr"){box.classList.remove("pk-opened");box.classList.add("mda-hrview");window.mdaLoadHr?.();$("mdaTitle").textContent=label;window.scrollTo(0,0);return;}
 if(tile==="fin")box.classList.add("mda-finview");
 else if(tile===null){box.classList.add("pk-home");box.classList.remove("pk-opened");}
 else box.querySelectorAll(".pk-go")[tile]?.click();
 $("mdaTitle").textContent=label;window.scrollTo(0,0);
}
function build(isAdmin){
 side.textContent="";
 const names=isAdmin?["Clients & Requests","Quotations","Invoices & Payments","Documents","Reports","Statements"]:["My Profile","Requests","Quotations","Invoices & Payments","Documents"];
 add("Home",()=>go("Home",null));
 if(isAdmin){add("Alerts",()=>go("Alerts","alert"));add("Cash flow & depreciation",()=>go("Cash flow & depreciation","tool"));}
 if(isAdmin)add("Finance dashboard",()=>go("Finance dashboard","fin"));
 names.forEach((n,i)=>add(n,()=>go(n,i)));
 if(isAdmin)add("Human resources",()=>go("Human resources","hr"));
 if(isAdmin)add("Payroll",()=>go("Payroll","pay"));
 if(isAdmin)Object.keys(window.mdaModules||{}).forEach(g=>add(g,()=>go(g,"mod:"+g)));
 if(isAdmin)add("Aged receivables",()=>go("Aged receivables","owed"));
 if(isAdmin)add("Operations board",()=>go("Operations board","ops"));
 if(isAdmin){add("Recurring invoices",()=>go("Recurring invoices","rec"));add("Branch reporting",()=>go("Branch reporting","branch"));}
 if(isAdmin){add("Internal documents",()=>go("Internal documents","doc"));add("Business insights",()=>go("Business insights","biz"));}
 if(isAdmin)add("Draft journals",()=>go("Draft journals","auto"));
 else add("Appointments & support",()=>go("Appointments & support","help"));
 add(isAdmin?"Client signatures":"Documents to sign",()=>go(isAdmin?"Client signatures":"Documents to sign","sign"));
 if(isAdmin)add("Export data",()=>window.mdaExport());
 add("Log Out",()=>logoutClient());
 if(!isAdmin)window.mdaMyEmployee?.().then(id=>{if(!id||body.classList.contains("mda-admin")||[...side.children].some(b=>b.textContent==="My work"))return;add("My work",()=>go("My work","work"));side.insertBefore(side.lastChild,side.lastChild.previousSibling);});
}
let role="";
function sync(){
 const next=admin.style.display==="block"?"admin":(client.style.display==="block"||request.style.display==="block")?"client":"";
 if(next===role)return;
 role=next;menu(false);
 body.classList.toggle("mda-app",!!role);body.classList.toggle("mda-admin",role==="admin");
 if(role){build(role==="admin");go("Home",null);}
}
const watch=new MutationObserver(sync);
[admin,client,request].forEach(el=>watch.observe(el,{attributes:true,attributeFilter:["style"]}));
sync();
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const host=document.createElement("div");host.id="mdaHr";
const opt=a=>a.map(x=>"<option>"+x+"</option>").join("");
const field=(label,html)=>"<label>"+label+html+"</label>";
host.innerHTML='<h3>Human resources</h3><p id="hrMsg" role="status"></p><p id="hrCounts"></p>'
+'<h4>Register an employee</h4><form id="hrEmp">'
+field("Full name",'<input name="full_name" required>')+field("Email",'<input name="email" type="email">')
+field("Phone",'<input name="phone">')+field("Department",'<input name="department">')+field("Job title",'<input name="job_title">')
+field("Contract type",'<select name="contract_type">'+opt(["Permanent","Fixed term","Casual","Intern"])+'</select>')
+field("Start date",'<input name="start_date" type="date" required>')+field("Contract end (if any)",'<input name="contract_end" type="date">')
+'<button class="btn btn-blue">Register employee</button></form><h4>Employees</h4><div id="hrList"></div>'
+'<h4>Record leave</h4><form id="hrLeave">'+field("Employee",'<select name="employee_id" required></select>')
+field("Leave type",'<select name="leave_type">'+opt(["Annual","Sick","Maternity","Compassionate","Unpaid","Other"])+'</select>')
+field("First day",'<input name="start_date" type="date" required>')+field("Last day",'<input name="end_date" type="date" required>')
+field("Reason",'<input name="reason">')+'<button class="btn btn-blue">Save leave request</button></form><h4>Leave requests</h4><div id="hrLeaveList"></div>';
box.appendChild(host);
const $=id=>document.getElementById(id),say=t=>{$("hrMsg").textContent=t;};
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
async function decide(table,id,status){
 if(!confirm("Set status to "+status+"?"))return;
 const {error}=await supabaseClient.from(table).update({status}).eq("id",id);
 if(error){say(error.message);return;}
 say("Saved.");load();
}
// Annual leave: 2.5 days per completed month after the first year, capped at 90
function addMonths(iso,n){const [y,m,d]=iso.split("-").map(Number),last=new Date(Date.UTC(y,m+n,0)).getUTCDate();return new Date(Date.UTC(y,m-1+n,Math.min(d,last))).toISOString().slice(0,10);}
function balanceFor(emp,leave,today){
 const asOf=emp.opening_leave_date||"",anniversary=addMonths(emp.start_date,12),from=asOf>anniversary?asOf:anniversary,events=[];
 for(let i=1;addMonths(from,i)<=today;i++)events.push([addMonths(from,i),2.5]);
 leave.filter(x=>x.employee_id===emp.id&&x.end_date>asOf).forEach(x=>{
  const first=x.start_date>asOf?Date.parse(x.start_date):Date.parse(asOf)+864e5;
  events.push([x.start_date,-(Math.round((Date.parse(x.end_date)-first)/864e5)+1)]);
 });
 return events.sort((a,b)=>a[0].localeCompare(b[0])).reduce((bal,[,n])=>n>0?Math.min(90,bal+n):bal+n,Number(emp.opening_leave_days||0));
}
async function approvedAnnual(){
 let out=[];
 for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from("mda_leave_requests").select("id,employee_id,start_date,end_date").eq("status","Approved").eq("leave_type","Annual").order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}
}
async function setOpening(emp){
 const days=prompt("Annual leave days already owed to "+emp.full_name+":",emp.opening_leave_days);
 if(days===null)return;
 const date=prompt("Balance correct as at (YYYY-MM-DD):",emp.opening_leave_date||new Date().toLocaleDateString("en-CA"));
 if(date===null)return;
 const n=Number(days);
 if(days.trim()===""||!(n>=0&&n<=90)||!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())){say("Enter 0 to 90 days and a date as YYYY-MM-DD.");return;}
 const {error}=await supabaseClient.from("mda_employees").update({opening_leave_days:n,opening_leave_date:date.trim()}).eq("id",emp.id);
 if(error){say(error.message);return;}
 say("Opening balance saved.");load();
}
async function load(){
 let annual;try{annual=await approvedAnnual();}catch(err){say("Unable to load leave: "+err.message);return;}
 const [e,l]=await Promise.all([
  supabaseClient.from("mda_employees").select("*").order("employee_number"),
  supabaseClient.from("mda_leave_requests").select("*").order("start_date",{ascending:false}).limit(100)]);
 if(e.error||l.error){say("Unable to load: "+(e.error||l.error).message);return;}
 const today=new Date().toLocaleDateString("en-CA"),names=new Map(e.data.map(x=>[x.id,x.full_name]));
 const away=new Set(l.data.filter(x=>x.status==="Approved"&&x.start_date<=today&&x.end_date>=today).map(x=>x.employee_id));
 $("hrCounts").textContent="Total: "+e.data.length+" | Active: "+e.data.filter(x=>x.status==="Active").length+" | On leave today: "+away.size;
 const list=$("hrList"),sel=$("hrLeave").elements.employee_id;list.textContent="";sel.replaceChildren(new Option("Select employee",""));
 if(!e.data.length)list.textContent="No employees yet. Register the first one above.";
 e.data.forEach(x=>{
  const c=el("div","",list);c.className="item";
  el("strong",x.employee_number+" "+x.full_name,c);
  el("p",[x.job_title,x.department,x.contract_type,"from "+x.start_date,x.contract_end&&"ends "+x.contract_end].filter(Boolean).join(", "),c);
  const s=el("select","",c);s.setAttribute("aria-label","Status");["Active","Suspended","Left"].forEach(v=>s.add(new Option(v)));s.value=x.status;
  s.onchange=()=>decide("mda_employees",x.id,s.value).then(load);
  el("p","Annual leave balance after approved leave: "+balanceFor(x,annual,today).toFixed(1)+" days",c);
  const link=el("button",x.user_id?"Change portal login":"Link portal login",c);link.type="button";link.className="btn";
  link.onclick=async()=>{const email=prompt("Email this employee registered with:",x.email||"");if(!email)return;const {error}=await supabaseClient.rpc("mda_link_employee",{p_employee:x.id,p_email:email});if(error){say(error.message);window.scrollTo(0,0);return;}say("Portal login linked.");load();};
  const ed=el("button","Edit details",c);ed.type="button";ed.className="btn";
  ed.onclick=()=>{const f=$("hrEmp");[...f.elements].forEach(i=>{if(i.name)i.value=x[i.name]??"";});f.dataset.id=x.id;f.querySelector("button").textContent="Save changes";f.scrollIntoView();};
  const ob=el("button","Set opening balance",c);ob.type="button";ob.className="btn";ob.onclick=()=>setOpening(x);
  if(x.status==="Active")sel.add(new Option(x.full_name,x.id));
 });
 const ll=$("hrLeaveList");ll.textContent="";
 if(!l.data.length)ll.textContent="No leave recorded yet.";
 l.data.forEach(x=>{
  const c=el("div","",ll);c.className="item";
  const days=Math.round((Date.parse(x.end_date)-Date.parse(x.start_date))/864e5)+1;
  el("p",(names.get(x.employee_id)||"Unknown")+": "+x.leave_type+", "+x.start_date+" to "+x.end_date+" ("+days+" calendar days), "+x.status,c);
  if(x.status==="Pending")["Approved","Rejected"].forEach(v=>{const b=el("button",v==="Approved"?"Approve":"Reject",c);b.type="button";b.className="btn";b.onclick=()=>decide("mda_leave_requests",x.id,v);});
 });
}
function wire(formId,table,done){
 $(formId).onsubmit=async ev=>{
  ev.preventDefault();const f=ev.target,b=f.querySelector("button");b.disabled=true;
  const row=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()||null]));
  const id=f.dataset.id,{error}=id?await supabaseClient.from(table).update(row).eq("id",id):await supabaseClient.from(table).insert(row);
  b.disabled=false;if(error){say(error.message);return;}
  delete f.dataset.id;if(id)b.textContent="Register employee";f.reset();say(id?"Changes saved.":done);load();window.scrollTo(0,0);
 };
}
wire("hrEmp","mda_employees","Employee registered.");
wire("hrLeave","mda_leave_requests","Leave request saved.");
window.mdaLoadHr=load;
})();

;

(function(){
const box=document.getElementById("adminDashboardBox");if(!box)return;
const host=document.createElement("div");host.id="mdaPay";
const cur='<select name="currency"><option>USD</option><option value="ZWG">ZWG (ZiG)</option></select>';
const f=(label,html)=>"<label>"+label+html+"</label>",num=n=>'<input name="'+n+'" type="number" step="0.01" min="0" required>';
host.innerHTML='<h3>Payroll</h3><p id="payMsg" role="status"></p><h4>Prepare a payslip</h4><form id="payForm">'
+f("Employee",'<select name="employee" required></select>')+f("Month",'<input name="month" type="month" required>')+f("Currency",cur)
+f("Gross salary",num("gross"))+f("Other deductions",'<input name="other" type="number" step="0.01" min="0" value="0">')
+'<button class="btn btn-blue">Calculate and save draft</button></form><h4>Payslips</h4><button type="button" class="btn" id="payExcel">Download salary register (Excel)</button><div id="payList"></div>'
+'<h4>Tax and NSSA rates</h4><div id="payRates"></div><form id="rateForm">'+f("Currency",cur)+f("Effective from",'<input name="from" type="date" required>')
+f("Monthly bands as limit:rate, last limit blank",'<input name="bands" placeholder="150:0, 300:20, :40" required>')
+f("AIDS levy %",num("aids"))+f("NSSA %",num("nssa"))+f("NSSA ceiling in this currency",num("ceiling"))+'<button class="btn btn-blue">Save rates</button></form>';
box.appendChild(host);
const $=id=>document.getElementById(id),say=t=>{$("payMsg").textContent=t;};
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const m=v=>Number(v).toFixed(2);
const lines=s=>[["Gross salary",s.gross],["NSSA",s.nssa],["PAYE",s.paye],["AIDS levy",s.aids],["Other deductions",s.other_deductions],["Net pay",s.net]];
async function pdf(s,emp){
 if(!window.jspdf?.jsPDF){say("The PDF library has not loaded. Refresh and try again.");return;}
 const doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"}),ref=emp.employee_number+" "+s.period_month.slice(0,7)+" "+s.currency;
 mdaPdfHeader(doc,"Payslip",ref);const logo=await mdaPdfLogo();if(logo)doc.addImage(logo,"PNG",14,9,38,24);
 doc.setFontSize(11);doc.text(emp.full_name,14,76);let y=88;
 lines(s).forEach(([k,v])=>{doc.text(k,14,y);doc.text(s.currency+" "+m(v),196,y,{align:"right"});y+=8;});
 mdaPdfSave(doc,"Payslip_"+ref);
}
async function load(){
 const [e,p,r]=await Promise.all([
  supabaseClient.from("mda_employees").select("id,employee_number,full_name,status").order("employee_number"),
  supabaseClient.from("mda_payslips").select("*").order("period_month",{ascending:false}).limit(100),
  supabaseClient.from("mda_payroll_rates").select("*").order("effective_from",{ascending:false})]);
 const bad=e.error||p.error||r.error;if(bad){say("Unable to load: "+bad.message);return;}
 const sel=$("payForm").elements.employee,emps=new Map(e.data.map(x=>[x.id,x]));
 sel.replaceChildren(new Option("Select employee",""));
 e.data.filter(x=>x.status==="Active").forEach(x=>sel.add(new Option(x.full_name,x.id)));

 const list=$("payList");list.textContent=p.data.length?"":"No payslips yet.";
 p.data.forEach(s=>{
  const emp=emps.get(s.employee_id),c=el("div","",list);c.className="item";
  el("strong",emp.full_name+", "+s.period_month.slice(0,7)+", "+s.currency+" ("+s.status+")",c);
  el("p",lines(s).map(([k,v])=>k+" "+m(v)).join(" | "),c);
  const b=el("button",s.status==="Draft"?"Approve":"Download payslip",c);b.type="button";b.className="btn";
  b.onclick=async()=>{
   if(s.status!=="Draft")return pdf(s,emp);
   if(!confirm("Approve this payslip? It cannot be changed afterwards."))return;
   const {error}=await supabaseClient.rpc("mda_approve_payslip",{p_id:s.id});
   if(error){say(error.message);return;}say("Payslip approved.");load();
  };
 });
 $("payRates").textContent="";
 r.data.forEach(x=>el("p",x.currency+" from "+x.effective_from+": "+x.bands.map(b=>(b[0]??"")+":"+b[1]).join(", ")+". AIDS "+x.aids_rate+"%, NSSA "+x.nssa_rate+"% to "+x.nssa_ceiling,$("payRates")));
}
$("payForm").onsubmit=async ev=>{
 ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target));
 const {error}=await supabaseClient.rpc("mda_prepare_payslip",{p_employee:v.employee,p_month:v.month+"-01",p_currency:v.currency,p_gross:Number(v.gross),p_other:Number(v.other||0)});
 if(error){say(error.message);return;}say("Draft payslip saved. Check it before approving.");load();
};
$("payExcel").onclick=async()=>{
 try{
  let all=[];
  for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from("mda_payslips").select("*,mda_employees(employee_number,full_name)").order("period_month").order("id").range(i,i+999);if(error)throw error;all=all.concat(data);if(data.length<1000)break;}
  if(!all.length){say("There are no payslips to export.");return;}
  const rows=[["Month","Employee number","Name","Currency","Status","Gross","NSSA","PAYE","AIDS levy","Other deductions","Net pay","Employer NSSA"]];
  all.forEach(x=>rows.push([x.period_month.slice(0,7),x.mda_employees.employee_number,x.mda_employees.full_name,x.currency,x.status,...[x.gross,x.nssa,x.paye,x.aids,x.other_deductions,x.net,x.employer_nssa].map(Number)]));
  await window.mdaExcel("MDA_salary_register",[["Salary register",rows]]);
 }catch(err){say(err.message);}
};
$("rateForm").onsubmit=async ev=>{
 ev.preventDefault();const v=Object.fromEntries(new FormData(ev.target));
 const bands=v.bands.split(",").map(x=>{const [u="",t=""]=x.split(":").map(y=>y.trim());return t===""?[NaN,NaN]:[u===""?null:Number(u),Number(t)];});
 const ok=bands.every(([u,t],i)=>t>=0&&t<=100&&(i===bands.length-1?u===null:u>(i?bands[i-1][0]:0)));
 if(!ok){say("Bands need rising limits, each with a rate, and a blank last limit.");return;}
 const {error}=await supabaseClient.from("mda_payroll_rates").upsert({currency:v.currency,effective_from:v.from,bands,aids_rate:Number(v.aids),nssa_rate:Number(v.nssa),nssa_ceiling:Number(v.ceiling)},{onConflict:"currency,effective_from"});
 if(error){say(error.message);return;}say("Rates saved.");load();
};
window.mdaLoadPay=load;window.mdaPayslipPdf=pdf;
})();

;

// Master Plan scorecard (sections 7 and 12), shown under Business insights
(function(){
const load=window.mdaLoadBiz,host=document.getElementById("mdaBiz");if(!load||!host)return;
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
let run=0;
window.mdaLoadBiz=async()=>{
 const me=++run;
 await load();
 if(me!==run)return;
 const box=document.createElement("div");host.prepend(box);
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;box.appendChild(n);return n;};
 el("h3","Master Plan scorecard");
 try{
  const [profiles,requests,payments,leads,recurring]=await Promise.all([all("profiles","id,created_at"),all("service_requests","id,client_id,created_at,status"),all("payments","id,amount,currency,status,verified_at"),all("mda_leads","id,status,created_at"),all("mda_recurring","id,client_id,active,amount,currency,months")]);
  const now=Date.now(),age=d=>(now-Date.parse(d))/864e5,month=d=>new Date(d).toLocaleDateString("en-CA").slice(0,7),thisMonth=month(now);
  const clientsIn=(from,to)=>new Set(requests.filter(r=>r.status!=="Cancelled"&&age(r.created_at)>=from&&age(r.created_at)<to).map(r=>r.client_id));
  const active=clientsIn(0,90),before=clientsIn(90,180),kept=[...before].filter(id=>active.has(id)).length;
  el("h4","This month");
  for(const cur of ["USD","ZWG"]){
   const sum=payments.filter(p=>p.status==="Verified"&&p.currency===cur&&p.verified_at&&month(p.verified_at)===thisMonth).reduce((v,p)=>v+Number(p.amount),0);
   el("p",cur+" verified payments: "+sum.toFixed(2));
  }
  el("p","New registered accounts: "+profiles.filter(p=>month(p.created_at)===thisMonth).length);
  el("h4","Clients");
  el("p","Active (made a request in the last 90 days): "+active.size);
  el("p","Retention: "+(before.size?Math.round(kept/before.size*100)+"% ("+kept+" of "+before.size+" came back)":"not enough history yet"));
  el("h4","Recurring income and speed");
  for(const cur of ["USD","ZWG"])el("p",cur+" expected monthly recurring revenue: "+recurring.filter(r=>r.active&&r.currency===cur).reduce((v,r)=>v+Number(r.amount)/(Number(r.months)||1),0).toFixed(2));
  try{
   const jobs=(await all("service_requests","id,created_at,completed_at")).filter(r=>r.completed_at&&age(r.completed_at)<90);
   el("p","Average turnaround (last 90 days): "+(jobs.length?(jobs.reduce((v,r)=>v+(Date.parse(r.completed_at)-Date.parse(r.created_at))/864e5,0)/jobs.length).toFixed(1)+" days, from "+jobs.length+" job(s)":"no completed jobs recorded yet"));
  }catch(x){el("p","Turnaround unavailable: "+x.message);}
  el("h4","90-day targets");
  const recent=leads.filter(l=>age(l.created_at)<90);
  const bar=(name,got,target)=>{el("p",name+": "+got+" of "+target);const p=el("progress","");p.max=target;p.value=Math.min(got,target);p.style.width="100%";p.setAttribute("aria-label",name);};
  bar("Prospects (leads added)",recent.length,300);
  bar("Approaches (moved past New enquiry, not Lost)",recent.filter(l=>["Contacted","Quotation","Negotiation","Won"].includes(l.status)).length,150);
  bar("Discussions (Quotation, Negotiation or Won)",recent.filter(l=>["Quotation","Negotiation","Won"].includes(l.status)).length,45);
  bar("Recurring clients (active schedules, all dates)",new Set(recurring.filter(r=>r.active).map(r=>r.client_id)).size,10);
 }catch(e){el("p","Unable to load the scorecard: "+e.message);}
};
})();

;

// Client reviews: clients under Appointments & support, admin under Business insights
(function(){
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const stars=n=>"★".repeat(n)+"☆".repeat(Math.max(0,5-n));
async function clientView(box,note){
 el("h3","Rate our service",box);const msg=el("p",note||"",box);
 const {data:{user}}=await supabaseClient.auth.getUser();
 const [req,mine]=await Promise.all([
  supabaseClient.from("service_requests").select("id,service_name").eq("client_id",user.id).in("status",["Completed","Delivered"]),
  supabaseClient.from("mda_client_feedback").select("service_request_id,rating,comments").eq("client_id",user.id)]);
 if(req.error||mine.error){msg.textContent="Unable to load: "+(req.error||mine.error).message;return;}
 const done=new Map(mine.data.map(r=>[r.service_request_id,r])),open=req.data.filter(r=>!done.has(r.id));
 req.data.filter(r=>done.has(r.id)).forEach(r=>{const f=done.get(r.id);el("p",r.service_name+": "+stars(f.rating)+" "+(f.comments||""),box);});
 if(!open.length){el("p",req.data.length?"Thank you, all completed services are reviewed.":"You can leave a review once a service is completed.",box);return;}
 const form=el("form","",box);
 const pick=el("select","",el("label","Service",form));open.forEach(r=>pick.add(new Option(r.service_name,r.id)));
 const rate=el("select","",el("label","Rating",form));rate.required=true;rate.add(new Option("Choose a rating",""));[5,4,3,2,1].forEach(n=>rate.add(new Option(stars(n),n)));
 const text=el("textarea","",el("label","Comments (optional)",form));text.maxLength=1000;
 const send=el("button","Send review",form);send.type="submit";send.className="btn btn-blue";
 form.onsubmit=async ev=>{
  ev.preventDefault();send.disabled=true;
  const {error}=await supabaseClient.rpc("mda_submit_feedback",{p_request:pick.value,p_rating:Number(rate.value),p_comments:text.value});
  if(error){msg.textContent=error.message;send.disabled=false;return;}
  window.mdaLoadHelp();
 };
}
async function adminView(box){
 el("h3","Client reviews",box);
 const [fb,clients]=await Promise.all([
  supabaseClient.from("mda_client_feedback").select("client_id,rating,comments,created_at").order("created_at",{ascending:false}),
  supabaseClient.from("profiles").select("id,full_name")]);
 if(fb.error||clients.error){el("p","Unable to load: "+(fb.error||clients.error).message,box);return;}
 const rated=fb.data.filter(r=>r.rating),names=new Map(clients.data.map(c=>[c.id,c.full_name]));
 el("p",rated.length?"Average rating: "+(rated.reduce((v,r)=>v+r.rating,0)/rated.length).toFixed(1)+" of 5 ("+rated.length+" reviews)":"No reviews yet.",box);
 fb.data.slice(0,20).forEach(r=>el("p",(names.get(r.client_id)||"Client")+" "+stars(r.rating||0)+" "+(r.comments||""),box));
}
function hook(name,id,view,first){
 const load=window[name],host=document.getElementById(id);if(!load||!host)return;
 let run=0;
 window[name]=async note=>{
  const me=++run;await load(note);if(me!==run)return;
  const box=document.createElement("div");if(first)host.prepend(box);else host.appendChild(box);
  try{await view(box,"");}catch(e){el("p","Unable to load reviews: "+e.message,box);}
 };
}
hook("mdaLoadHelp","mdaHelp",clientView,true);
hook("mdaLoadBiz","mdaBiz",adminView,false);
})();

;

// Lead follow-ups due today or earlier, shown at the top of Alerts
(function(){
const load=window.mdaLoadAlert,host=document.getElementById("mdaAlert");if(!load||!host)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
function link(contact,message){
 const c=String(contact||"").trim();
 if(/^\S+@\S+\.\S+$/.test(c))return ["Email","mailto:"+encodeURIComponent(c)+"?subject="+encodeURIComponent("Following up from MDA")+"&body="+encodeURIComponent(message)];
 let n=c.replace(/[\s()-]/g,"");
 if(!/^\+?\d{9,15}$/.test(n))return null;
 n=n.startsWith("+")?n.slice(1):n.startsWith("00")?n.slice(2):n.startsWith("0")?"263"+n.slice(1):n.length===9?"263"+n:n;
 return ["WhatsApp","https://wa.me/"+n+"?text="+encodeURIComponent(message)];
}
let run=0;
window.mdaLoadAlert=async(...args)=>{
 const me=++run;await load(...args);if(me!==run)return;
 const box=document.createElement("div");host.prepend(box);
 el("h3","Follow-ups due",box);
 const today=new Date().toLocaleDateString("en-CA");
 const {data,error}=await supabaseClient.from("mda_leads").select("name,contact,service,follow_up,status").lte("follow_up",today).order("follow_up");
 if(error){el("p","Unable to load: "+error.message,box);return;}
 const due=data.filter(l=>l.status!=="Won"&&l.status!=="Lost");
 if(!due.length){el("p","No follow-ups due.",box);return;}
 due.forEach(l=>{
  const c=el("div","",box);c.className="item";
  el("strong",l.name+" ("+l.status+")",c);
  el("p",(l.service?l.service+", ":"")+"due "+l.follow_up,c);
  const go=link(l.contact,"Hello "+l.name+", this is Motion Digital & Accounts Services. I am following up on "+(l.service?"your interest in "+l.service:"our recent discussion")+". How can we help?");
  if(!go){el("small","No usable phone or email: "+(l.contact||"none"),c);return;}
  const a=el("a",go[0]+" follow-up",c);a.href=go[1];a.target="_blank";a.rel="noopener";a.className="btn";
 });
};
})();

;

// Client Service Agreement: clients accept it before using the portal
(function(){
const VERSION="2026-12"; // change this when the wording changes, so clients accept again
const TEXT=`This agreement is between Motion Digital & Accounts Services, Mutare, Zimbabwe ("MDA") and the client who accepts it ("the Client"). It starts on the date of acceptance.

1. Services
MDA will provide the services described in the quotation accepted by the Client. The quotation states the scope, price, currency and expected delivery date, and forms part of this agreement. Work outside that scope needs a new or revised quotation accepted in writing, including through the client portal, email or WhatsApp.

2. Fees and payment
1) Prices are quoted in USD or ZWG. Payment is made in the quoted currency unless both parties agree otherwise in writing.
2) A deposit of 50% is payable before work starts. The balance is payable on completion, before final deliverables are released.
3) A payment counts once MDA has verified that it was received.
4) Government, registration and other third-party fees are payable by the Client in addition to MDA's fees, unless the quotation says they are included.
5) For recurring services, fees are invoiced as agreed in the quotation and are payable by the invoice due date. MDA may pause work while an invoice is overdue.

3. Delivery and revisions
Delivery dates depend on the Client supplying complete information and payment on time. MDA will tell the Client about any expected delay. The Client may request up to two rounds of reasonable revisions within 14 days of delivery at no extra charge. Errors made by MDA will be corrected free of charge.

4. Client responsibilities
The Client will provide accurate, complete and lawful information and documents, respond to questions promptly, and check deliverables before using or submitting them. The Client remains responsible for its business decisions and for meeting its own tax, statutory and filing deadlines, except where MDA has agreed in writing to make a particular submission.
Accounting work is prepared from the records the Client supplies. It is not an audit unless separately agreed with a suitably registered auditor.
Academic and research support is limited to guidance, editing, formatting and research assistance. MDA will not write work that a student will submit as their own.

5. Confidentiality and data protection
MDA will keep the Client's information confidential and use it only to provide the services. It will not be shared except with the Client's permission, with service providers needed to deliver the work (such as system hosting), or where the law requires it. MDA will handle personal information in line with the Cyber and Data Protection Act [Chapter 12:07]. These duties continue after this agreement ends.

6. Ownership and records
The Client keeps ownership of the materials it supplies. Final deliverables become the Client's property once paid for in full. MDA keeps its own templates, tools and methods. Records are kept for at least six years unless the law requires a different period, then securely deleted.

7. Liability
MDA will carry out the services with reasonable skill and care. MDA is not responsible for loss caused by incorrect or late information from the Client, or by events outside its reasonable control. To the extent the law allows, MDA's total liability for a service is limited to the fees paid for that service. Nothing here removes a right or liability that cannot legally be excluded.

8. Ending the agreement
Either party may end this agreement with 14 days' written notice, or immediately if the other seriously breaches it. The Client pays for work done and costs incurred up to the end date. Any deposit above that amount will be refunded.

9. Disputes and law
The parties will first try to settle any dispute by discussion within 14 days. If that fails, either may take it further under the laws of Zimbabwe.

Contacts: motionchips1@gmail.com | WhatsApp +263 788 915 666`;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
let overlay=null,busy=false;
const close=()=>{overlay?.remove();overlay=null;document.body.style.overflow="";};
function open(userId){
 close();
 overlay=el("div","",document.body);
 overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
 overlay.style.cssText="position:fixed;inset:0;z-index:100000;background:#092957;overflow:auto;padding:14px";
 const card=el("div","",overlay);card.style.cssText="max-width:760px;margin:auto;background:#fff;color:#17243a;padding:20px;border-radius:12px;text-align:left";
 el("h2","Client Service Agreement",card);
 el("p",TEXT,card).style.whiteSpace="pre-wrap";
 if(!userId){const b=el("button","Close",card);b.type="button";b.className="btn";b.onclick=close;document.body.style.overflow="hidden";return;}
 const form=el("form","",card);
 const tickLabel=el("label","",form),tick=el("input","",tickLabel);tick.type="checkbox";tick.required=true;tickLabel.append(" I have read and I agree to this agreement");
 const name=el("input","",el("label","Type your full name",form));name.required=true;name.minLength=3;name.style.cssText="display:block;width:100%;padding:12px;margin:8px 0";
 const msg=el("p","",form);
 const ok=el("button","I agree",form);ok.type="submit";ok.className="btn";
 const out=el("button","Log out",form);out.type="button";out.className="btn";out.onclick=()=>{close();logoutClient();};
 form.onsubmit=async ev=>{
  ev.preventDefault();ok.disabled=true;
  const {error}=await supabaseClient.from("mda_agreement_acceptances").insert({user_id:userId,version:VERSION,full_name:name.value.trim()});
  if(error&&error.code!=="23505"){msg.textContent=error.message;ok.disabled=false;return;}
  close();
 };
 document.body.style.overflow="hidden";
}
const boxes=["dashboardBox","serviceRequestsBox"].map(id=>document.getElementById(id)).filter(Boolean);
async function check(){
 if(!boxes.some(b=>b.style.display==="block")){if(overlay)close();return;}
 if(busy||overlay)return;busy=true;
 try{
  const {data:{session}}=await supabaseClient.auth.getSession();if(!session)return;
  const admin=await supabaseClient.rpc("is_mda_admin");if(admin.error||admin.data)return;
  const {data,error}=await supabaseClient.from("mda_agreement_acceptances").select("version").eq("user_id",session.user.id).eq("version",VERSION);
  if(error){console.warn("Agreement check failed:",error.message);return;}
  if(!data.length&&boxes.some(b=>b.style.display==="block"))open(session.user.id);
 }finally{busy=false;}
}
boxes.forEach(b=>new MutationObserver(check).observe(b,{attributes:true,attributeFilter:["style"]}));
check();
const footer=document.querySelector("footer");
if(footer){const b=el("button","Read our Client Service Agreement",footer);b.type="button";b.className="btn";b.onclick=()=>open(null);}

// Admin: list of acceptances under Client signatures
const load=window.mdaLoadSign,host=document.getElementById("mdaSignA");
if(load&&host){
 let run=0;
 window.mdaLoadSign=async note=>{
  const me=++run;await load(note);if(me!==run)return;
  const admin=await supabaseClient.rpc("is_mda_admin");if(!admin.data||me!==run)return;
  const box=el("div","",host);el("h4","Service agreement acceptances",box);
  const {data,error}=await supabaseClient.from("mda_agreement_acceptances").select("full_name,version,accepted_at").order("accepted_at",{ascending:false});
  if(error){el("p","Unable to load: "+error.message,box);return;}
  if(!data.length)el("p","None yet.",box);
  data.forEach(r=>el("p",r.full_name+", version "+r.version+", "+new Date(r.accepted_at).toLocaleString(),box));
 };
}
})();

;

// Privacy policy: button in the footer and on the registration form
(function(){
const TEXT=`Motion Digital & Accounts Services (MDA), Mutare, Zimbabwe
Effective date: 30 December 2026

This policy explains what personal information MDA collects, why, and what you can ask us to do with it. It applies to our website, client portal and services.

1. Information we collect
• Account details: name, email, phone, WhatsApp number, country and address. Your password is handled by our login provider and is not visible to us.
• Service information: requests, quotations, messages, appointments, support tickets and reviews.
• Documents: files you upload and work we prepare for you, which may include financial, identity, employment or academic information.
• Payments: amounts, currency, payment method and reference.
• Agreement records: the name you type when accepting or signing, and the date and time.
• Enquiries: details you send by email, WhatsApp or in person, including prospective clients we follow up.
Please send only what is needed for your service. If you give us information about other people, such as employees, make sure you are allowed to share it.

2. Why we use it
We use your information to set up your account, provide the services you request, issue quotations and invoices, verify payments, send service notifications, follow up enquiries, keep accounting records, protect our systems and meet legal duties. We rely on your consent, our agreement with you, our legal obligations or our legitimate business interests, as applicable. We may contact you about our services; you can ask us to stop at any time.

3. Who receives it
We do not sell your information. It is shared only with:
• providers that run our systems, including Supabase (login, database and file storage), GitHub (website hosting) and our email notification services;
• WhatsApp and email providers, when you or we use them;
• authorities, courts or professional advisers where the law requires or allows it;
• others you ask us to share it with.
Some providers may store or process information outside Zimbabwe.

4. Security
Access to the portal requires a login, records are restricted by user role, and inactive sessions are signed out. No system is completely secure. Keep your password private and tell us quickly if you suspect misuse. We will report data breaches as the law requires.

5. How long we keep it
Service and accounting records are kept for at least six years unless the law requires a different period. Other information is kept only as long as needed, then deleted or made anonymous.

6. Your rights
Subject to the Cyber and Data Protection Act [Chapter 12:07], you may ask to see your information, correct it, delete it, object to its use or withdraw consent. Some records must be kept even if you ask us to delete them. We may need to confirm your identity first.
If you are not satisfied with our response, you may complain to the Data Protection Authority, which is the Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ).

7. Children
Our portal is meant for adults. A person under 18 should use our services only through a parent or guardian.

8. Changes and contact
We may update this policy and will show the new effective date on our website.
Privacy contact: motionchips1@gmail.com
WhatsApp: +263 788 915 666`;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
function open(){
 const overlay=el("div","",document.body);
 overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");
 overlay.style.cssText="position:fixed;inset:0;z-index:100001;background:#092957;overflow:auto;padding:14px";
 const card=el("div","",overlay);card.style.cssText="max-width:760px;margin:auto;background:#fff;color:#17243a;padding:20px;border-radius:12px;text-align:left";
 el("h2","Privacy Policy",card);
 el("p",TEXT,card).style.whiteSpace="pre-wrap";
 const before=document.body.style.overflow;document.body.style.overflow="hidden";
 const b=el("button","Close",card);b.type="button";b.className="btn";b.onclick=()=>{overlay.remove();document.body.style.overflow=before;};
}
[document.querySelector("footer"),document.getElementById("registerBox")].forEach(place=>{
 if(!place)return;const b=el("button","Read our Privacy Policy",place);b.type="button";b.className="btn";b.onclick=open;
});
})();

;

// WhatsApp payment reminders and review requests, shown in Alerts
(function(){
const load=window.mdaLoadAlert,host=document.getElementById("mdaAlert");if(!load||!host)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const SITE="https://motionchips1-lang.github.io/Motion-Digital-and-Accounts-Services/";
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
function card(box,title,detail,client,message,label){
 const c=el("div","",box);c.className="item";el("strong",title,c);el("p",detail,c);
 let n=String(client?.whatsapp||client?.phone||"").replace(/[\s()-]/g,"");
 if(!/^\+?\d{9,15}$/.test(n)){el("small","No usable phone number on this client's profile.",c);return;}
 n=n.startsWith("+")?n.slice(1):n.startsWith("00")?n.slice(2):n.startsWith("0")?"263"+n.slice(1):n.length===9?"263"+n:n;
 const a=el("a",label,c);a.href="https://wa.me/"+n+"?text="+encodeURIComponent(message);a.target="_blank";a.rel="noopener";a.className="btn";
}
let run=0;
window.mdaLoadAlert=async(...args)=>{
 const me=++run;await load(...args);if(me!==run)return;
 const box=document.createElement("div");host.prepend(box);
 try{
  const [invoices,payments,profiles,requests,reviews]=await Promise.all([all("invoices","id,invoice_number,client_id,currency,total,status,due_date"),all("payments","id,invoice_id,amount,currency,status"),all("profiles","id,full_name,phone,whatsapp"),all("service_requests","id,client_id,service_name,status"),all("mda_client_feedback","id,service_request_id")]);
  if(me!==run){box.remove();return;}
  const who=new Map(profiles.map(p=>[p.id,p])),today=new Date().toLocaleDateString("en-CA");
  el("h3","Unpaid invoices (overdue)",box);
  let count=0;
  invoices.forEach(i=>{
   if(["Cancelled","Draft","Paid"].includes(i.status)||!i.due_date||i.due_date.slice(0,10)>=today)return;
   const paid=payments.filter(p=>p.invoice_id===i.id&&p.currency===i.currency&&p.status==="Verified").reduce((v,p)=>v+Number(p.amount),0);
   const due=Number(i.total||0)-paid;if(due<0.01)return;count++;
   const client=who.get(i.client_id),money=i.currency+" "+due.toFixed(2);
   card(box,(client?.full_name||"Client")+": "+i.invoice_number,money+" outstanding, due "+i.due_date.slice(0,10),client,"Hello "+(client?.full_name||"")+", a friendly reminder from Motion Digital & Accounts Services: invoice "+i.invoice_number+" has a balance of "+money+", due on "+i.due_date.slice(0,10)+". If you have already paid, please send us the reference. Thank you.","WhatsApp reminder");
  });
  if(!count)el("p","No overdue invoices.",box);
  el("h3","Ask for a review",box);
  const reviewed=new Set(reviews.map(r=>r.service_request_id)),ready=requests.filter(r=>["Completed","Delivered"].includes(r.status)&&!reviewed.has(r.id));
  if(!ready.length)el("p","No completed jobs waiting for a review.",box);
  ready.forEach(r=>{const client=who.get(r.client_id);card(box,client?.full_name||"Client",r.service_name,client,"Hello "+(client?.full_name||"")+", thank you for choosing Motion Digital & Accounts Services. Please rate our work on "+r.service_name+": log in at "+SITE+" and open Appointments & support.","WhatsApp review request");});
 }catch(e){el("p","Unable to load reminders: "+e.message,box);}
};
})();

;

// Logo on the header, agreement and privacy policy, and the installable app
(function(){
const logo=(height)=>{const i=new Image();i.src="mda-logo.png";i.alt="Motion Digital & Accounts Services";i.style.cssText="display:block;height:"+height+"px;max-width:100%;object-fit:contain;background:#fff;border-radius:8px";return i;};
const spot=document.querySelector("header .logo");
if(spot){const i=logo(64);i.onload=()=>spot.replaceChildren(i);}
new MutationObserver(changes=>changes.forEach(c=>c.addedNodes.forEach(n=>{
 if(n.nodeType===1&&n.getAttribute("role")==="dialog"){const i=logo(100);i.style.margin="0 auto 12px";n.firstElementChild?.prepend(i);}
}))).observe(document.body,{childList:true});
const head=(tag,attrs)=>{const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));document.head.appendChild(n);};
head("link",{rel:"manifest",href:"mda.webmanifest"});
head("link",{rel:"apple-touch-icon",href:"mda-icon-192.png"});
head("meta",{name:"theme-color",content:"#092957"});
const footer=document.querySelector("footer");
if(!footer||window.matchMedia("(display-mode: standalone)").matches)return;
let prompt_=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();prompt_=e;});
const b=document.createElement("button");b.type="button";b.className="btn";b.textContent="Install MDA app";footer.appendChild(b);
const help=document.createElement("p");footer.appendChild(help);
b.onclick=async()=>{
 if(prompt_){prompt_.prompt();await prompt_.userChoice;prompt_=null;return;}
 help.textContent="Open your browser menu and choose Add to Home screen (on iPhone, tap Share first).";
};
})();

;

// Promo codes: client enters on the request form; admin manages under Business insights
(function(){
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}

const form=document.getElementById("serviceRequestForm"),send=form?.querySelector('[type="submit"],button:not([type])');
if(form){
 const wrap=document.createElement("div");el("label","Promo code (optional)",wrap).htmlFor="requestPromo";
 const i=el("input","",wrap);i.id="requestPromo";i.maxLength=30;i.autocapitalize="characters";
 if(send)send.before(wrap);else form.appendChild(wrap);
}

// Quotation form: fill the discount from the request's code
const quote=document.getElementById("adminQuotationForm"),pick=document.getElementById("adminQuoteRequest"),box=document.getElementById("adminQuoteDiscount");
if(quote&&pick&&box){
 const info=el("p","",quote);box.after(info);
 let promo=null,filled=false,turn=0;
 function fill(){
  if(!promo)return;
  const cur=document.getElementById("adminQuoteCurrency").value;
  if(promo.kind==="Fixed"&&promo.currency!==cur){box.value="0";info.textContent="Code "+promo.code+" is for "+promo.currency+" only. No discount applied.";}
  else{
   const subtotal=getAdminQuoteItems().reduce((v,x)=>v+(Math.round(x.quantity*x.unit_price*100)/100||0),0);
   const off=promo.kind==="Percent"?subtotal*promo.value/100:Math.min(promo.value,subtotal);
   box.value=(Math.round(off*100)/100).toFixed(2);
   info.textContent="Code "+promo.code+" applied. Reduce the discount if any line is a government or third-party fee.";
  }
  filled=true;updateAdminQuotePreview();
 }
 pick.addEventListener("change",async()=>{
  const me=++turn;promo=null;info.textContent="";
  if(filled){box.value="0";filled=false;updateAdminQuotePreview();}
  if(!pick.value)return;
  const req=await supabaseClient.from("service_requests").select("promo_code").eq("id",pick.value).maybeSingle();
  if(me!==turn||req.error||!req.data?.promo_code)return;
  const found=await supabaseClient.from("mda_promo_codes").select("code,kind,value,currency").eq("code",req.data.promo_code).maybeSingle();
  if(me!==turn)return;
  if(found.error||!found.data){info.textContent="Could not load code "+req.data.promo_code+".";return;}
  promo={...found.data,value:Number(found.data.value)};fill();
 });
 // Recalculate only when items or currency change, so a discount you edit by hand is not overwritten by other fields
 const items=document.getElementById("adminQuoteItems");
 ["input","change"].forEach(type=>quote.addEventListener(type,e=>{if(items.contains(e.target)||e.target.id==="adminQuoteCurrency")fill();}));
 new MutationObserver(fill).observe(items,{childList:true});
 quote.addEventListener("reset",()=>{turn++;promo=null;filled=false;info.textContent="";});
}

// Admin: create, switch off and report
const load=window.mdaLoadBiz,host=document.getElementById("mdaBiz");if(!load||!host)return;
async function view(area,note){
 area.textContent="";el("h3","Promo codes",area);const msg=el("p",note||"",area);
 const [codes,requests,quotes]=await Promise.all([all("mda_promo_codes","*"),all("service_requests","id,promo_code,status"),all("quotations","id,request_id,currency,discount,status")]);
 const f=el("form","",area);
 const field=(label,tag,name)=>{const i=el(tag,"",el("label",label,f));i.name=name;return i;};
 const code=field("Code (letters and numbers)","input","code");code.required=true;code.pattern="[A-Za-z0-9]{3,30}";
 const kind=field("Type","select","kind");["Percent","Fixed"].forEach(v=>kind.add(new Option(v)));
 const value=field("Percentage or amount","input","value");value.type="number";value.min="0.01";value.step="0.01";value.required=true;
 const cur=field("Currency (fixed amount only)","select","currency");["USD","ZWG"].forEach(v=>cur.add(new Option(v)));
 field("Last valid day","input","expires_on").type="date";
 const max=field("Total uses allowed","input","max_uses");max.type="number";max.min="1";max.step="1";
 const service=field("Service","select","service_category");service.add(new Option("All services",""));
 [...document.getElementById("requestCategory").options].filter(o=>o.value).forEach(o=>service.add(new Option(o.text,o.value)));
 const save=el("button","Create code",f);save.className="btn btn-blue";
 f.onsubmit=async e=>{
  e.preventDefault();save.disabled=true;
  const row=Object.fromEntries(new FormData(f));row.code=row.code.toUpperCase();
  row.expires_on=row.expires_on||null;row.max_uses=row.max_uses||null;row.service_category=row.service_category||null;
  if(row.kind==="Percent")row.currency=null;
  const {error}=await supabaseClient.from("mda_promo_codes").insert(row);
  view(area,error?error.message:"Code created.");
 };
 if(!codes.length)el("p","No codes yet.",area);
 codes.forEach(c=>{
  const used=requests.filter(r=>r.promo_code===c.code&&r.status!=="Cancelled"),ids=new Set(used.map(r=>r.id));
  const given=["USD","ZWG"].map(x=>[x,quotes.filter(q=>ids.has(q.request_id)&&q.currency===x&&q.status!=="Cancelled").reduce((v,q)=>v+Number(q.discount||0),0)]).filter(x=>x[1]>0).map(x=>x[0]+" "+x[1].toFixed(2)).join(", ");
  const item=el("div","",area);item.className="item";
  el("strong",c.code+": "+(c.kind==="Percent"?Number(c.value)+"%":c.currency+" "+Number(c.value).toFixed(2))+(c.active?"":" (off)"),item);
  el("p",(c.service_category||"All services")+". Used "+used.length+(c.max_uses?" of "+c.max_uses:"")+(c.expires_on?". Valid to "+c.expires_on:"")+". Discount quoted: "+(given||"none yet"),item);
  const b=el("button",c.active?"Switch off":"Switch on",item);b.type="button";b.className="btn";
  b.onclick=async()=>{b.disabled=true;const {error}=await supabaseClient.from("mda_promo_codes").update({active:!c.active}).eq("id",c.id);view(area,error?error.message:"Saved.");};
 });
}
let run=0;
window.mdaLoadBiz=async(...args)=>{
 const me=++run;await load(...args);if(me!==run)return;
 const area=el("div","",host);
 try{await view(area);}catch(e){el("p","Unable to load promo codes: "+e.message,area);}
};
})();

;

// Documents ready for download (completed deliverable and invoice paid): WhatsApp the client
(function(){
const load=window.mdaLoadAlert,host=document.getElementById("mdaAlert");if(!load||!host)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const SITE="https://motionchips1-lang.github.io/Motion-Digital-and-Accounts-Services/",KEY="mdaDocSent";
const sent=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[];}catch(e){return [];}};
async function all(table,cols,type){let out=[];for(let i=0;;i+=1000){let q=supabaseClient.from(table).select(cols);if(type)q=q.eq("document_type",type);const {data,error}=await q.order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
let run=0;
window.mdaLoadAlert=async(...args)=>{
 const me=++run;await load(...args);if(me!==run)return;
 const box=document.createElement("div");host.prepend(box);
 try{
  const [docs,invoices,profiles]=await Promise.all([all("documents","*","Completed Deliverable"),all("invoices","id,invoice_number,status"),all("profiles","id,full_name,phone,whatsapp")]);
  if(me!==run){box.remove();return;}
  el("h3","Documents ready",box);
  const done=new Set(sent()),paid=new Map(invoices.filter(i=>String(i.status).toLowerCase()==="paid").map(i=>[i.id,i])),who=new Map(profiles.map(p=>[p.id,p]));
  const ready=docs.filter(d=>paid.has(d.invoice_id)&&!done.has(d.id));
  if(!ready.length){el("p","No documents waiting for a WhatsApp message.",box);return;}
  ready.forEach(d=>{
   const client=who.get(d.client_id),c=el("div","",box);c.className="item";
   el("strong",(client?.full_name||"Client")+": "+(d.file_name||"Completed document"),c);
   el("p","Invoice "+paid.get(d.invoice_id).invoice_number+" is paid.",c);
   let n=String(client?.whatsapp||client?.phone||"").replace(/[\s()-]/g,"");
   if(/^\+?\d{9,15}$/.test(n)){
    n=n.startsWith("+")?n.slice(1):n.startsWith("00")?n.slice(2):n.startsWith("0")?"263"+n.slice(1):n.length===9?"263"+n:n;
    const a=el("a","WhatsApp: document ready",c);a.className="btn";a.target="_blank";a.rel="noopener";
    a.href="https://wa.me/"+n+"?text="+encodeURIComponent("Hello "+(client?.full_name||"")+", your document from Motion Digital & Accounts Services is ready. Log in to download it: "+SITE);
   }else el("small","No usable phone number on this client's profile.",c);
   const b=el("button","Mark as done",c);b.type="button";b.className="btn";
   b.onclick=()=>{try{localStorage.setItem(KEY,JSON.stringify([...sent(),d.id]));}catch(e){}c.remove();};
  });
 }catch(e){el("p","Unable to load ready documents: "+e.message,box);}
};
})();

;

// Dashboard home: greeting for everyone, charts for the admin
(function(){
const admin=document.getElementById("adminDashboardBox"),client=document.getElementById("dashboardBox");
if(!admin||!client)return;
const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.appendChild(n);return n;};
const style=el("style","",document.head);
style.textContent='.mda-hello,#mdaCharts{display:none;grid-column:1/-1;text-align:left}'+
 '.mda-hello.mda-hello{background:#092957;color:#fff;border-radius:12px;padding:14px 16px;margin:0 0 14px;font-size:22px;width:100%;box-sizing:border-box}'+
 '.pk-home:not(.pk-opened):not([class*="view"])>.mda-hello,.pk-home:not(.pk-opened):not([class*="view"])>#mdaCharts{display:block}'+
 '.mda-chartgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:14px}'+
 '.mda-chart{min-width:0;background:#fff;color:#17243a;border:1px solid #dde3ee;border-radius:12px;padding:12px}';
const hello=box=>{const h=document.createElement("h2");h.className="mda-hello";box.prepend(h);return h;};
const greetings=new Map([[admin,hello(admin)],[client,hello(client)]]);
const charts=document.createElement("div");charts.id="mdaCharts";greetings.get(admin).after(charts);
const picker=el("select","",el("label","Currency for money charts ",charts));["USD","ZWG"].forEach(v=>picker.add(new Option(v)));
const note=el("p","",charts),grid=el("div","",charts);grid.className="mda-chartgrid";
const names=["Money received","Income and expenses (posted journals)","Invoices","Service requests","New accounts"];
const cards=names.map(n=>{const c=el("div","",grid);c.className="mda-chart";el("h4",n,c);const empty=el("p","",c),wrap=el("div","",c);wrap.style.cssText="position:relative;height:240px";return {empty,wrap,canvas:el("canvas","",wrap),chart:null};});

async function all(table,cols){let out=[];for(let i=0;;i+=1000){const {data,error}=await supabaseClient.from(table).select(cols).order("id").range(i,i+999);if(error)throw error;out=out.concat(data);if(data.length<1000)return out;}}
const monthKey=d=>new Date(d).toLocaleDateString("en-CA").slice(0,7);
function draw(card,type,labels,sets){
 card.chart?.destroy();card.chart=null;
 const has=sets.some(s=>s.data.some(v=>v));
 card.empty.textContent=has?"":"No data yet.";card.wrap.style.display=has?"block":"none";
 if(!has)return;
 card.chart=new Chart(card.canvas,{type,data:{labels,datasets:sets},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:sets.length>1||type==="doughnut"}},scales:type==="doughnut"?{}:{y:{beginAtZero:true}}}});
 card.canvas.setAttribute("role","img");
 card.canvas.setAttribute("aria-label",sets.map(s=>(s.label||"")+" "+labels.map((l,i)=>l+": "+s.data[i]).join(", ")).join("; "));
}
let data=null,loadedAt=0,loading=false;
function render(){
 if(!data)return;
 const {payments,invoices,requests,profiles,heads,lines,accounts}=data,cur=picker.value,now=new Date();
 const months=[...Array(6)].map((_,i)=>monthKey(new Date(now.getFullYear(),now.getMonth()-5+i,1)));
 const labels=months.map(m=>new Date(m+"-15").toLocaleDateString("en-GB",{month:"short",year:"2-digit"}));
 const byMonth=(rows,date,value)=>months.map(m=>Math.round(rows.filter(r=>date(r)&&monthKey(date(r))===m).reduce((v,r)=>v+value(r),0)*100)/100);
 const verified=payments.filter(p=>p.status==="Verified"&&p.currency===cur);
 draw(cards[0],"bar",labels,[{label:cur,data:byMonth(verified,p=>p.verified_at,p=>Number(p.amount)),backgroundColor:"#0755D8"}]);
 const dates=new Map(heads.filter(h=>h.status==="Posted"||h.status==="Reversed").map(h=>[h.id,h.journal_date])),types=new Map(accounts.map(a=>[a.id,a.account_type]));
 const posted=lines.filter(l=>l.currency===cur&&dates.has(l.journal_id)),when=l=>dates.get(l.journal_id);
 draw(cards[1],"bar",labels,[
  {label:"Income",data:byMonth(posted.filter(l=>/income|revenue/i.test(types.get(l.account_id))),when,l=>Number(l.credit||0)-Number(l.debit||0)),backgroundColor:"#1f9d55"},
  {label:"Expenses",data:byMonth(posted.filter(l=>/expense/i.test(types.get(l.account_id))),when,l=>Number(l.debit||0)-Number(l.credit||0)),backgroundColor:"#d64545"}]);
 const today=now.toLocaleDateString("en-CA"),state={Paid:0,"Partly paid":0,Unpaid:0,Overdue:0};
 invoices.filter(i=>i.currency===cur&&!["Cancelled","Draft"].includes(i.status)).forEach(i=>{
  const paid=verified.filter(p=>p.invoice_id===i.id).reduce((v,p)=>v+Number(p.amount),0);
  if(i.status==="Paid"||Number(i.total)-paid<0.01)state.Paid++;
  else if(i.due_date&&i.due_date.slice(0,10)<today)state.Overdue++;
  else if(paid>0)state["Partly paid"]++;else state.Unpaid++;
 });
 draw(cards[2],"doughnut",Object.keys(state),[{data:Object.values(state),backgroundColor:["#1f9d55","#F5BD28","#8a97ad","#d64545"]}]);
 const status={};requests.forEach(r=>{status[r.status||"Unknown"]=(status[r.status||"Unknown"]||0)+1;});
 draw(cards[3],"bar",Object.keys(status),[{label:"Requests",data:Object.values(status),backgroundColor:"#092957"}]);
 draw(cards[4],"line",labels,[{label:"Accounts",data:byMonth(profiles,p=>p.created_at,()=>1),borderColor:"#F5BD28",backgroundColor:"#F5BD28"}]);
}
picker.onchange=render;
async function loadCharts(){
 if(loading||Date.now()-loadedAt<60000)return;
 if(typeof Chart==="undefined"){note.textContent="The chart tool did not load. Check your connection and refresh.";return;}
 loading=true;note.textContent="Loading reports...";
 try{
  const [payments,invoices,requests,profiles,heads,lines,accounts]=await Promise.all([all("payments","id,invoice_id,amount,currency,status,verified_at"),all("invoices","id,currency,total,status,due_date"),all("service_requests","id,status"),all("profiles","id,created_at"),all("mda_journal_entries","id,journal_date,status"),all("mda_journal_lines","id,journal_id,account_id,currency,debit,credit"),all("mda_accounts","id,account_type")]);
  data={payments,invoices,requests,profiles,heads,lines,accounts};loadedAt=Date.now();note.textContent="";render();
 }catch(e){note.textContent="Unable to load reports: "+e.message;}
 finally{loading=false;}
}

const atHome=box=>box.style.display==="block"&&box.classList.contains("pk-home")&&!box.classList.contains("pk-opened")&&![...box.classList].some(c=>c.endsWith("view"));
let names_={id:"",first:""};
async function update(){
 for(const [box,h] of greetings){
  if(box.style.display!=="block"){if(box===admin){data=null;loadedAt=0;}continue;}
  if(!atHome(box))continue;
  const {data:{session}}=await supabaseClient.auth.getSession();if(!session)continue;
  if(names_.id!==session.user.id){
   const p=await supabaseClient.from("profiles").select("full_name").eq("id",session.user.id).maybeSingle();
   const full=p.data?.full_name||session.user.user_metadata?.full_name||"";
   names_={id:session.user.id,first:full.trim().split(/\s+/)[0]};
  }
  const hour=new Date().getHours();
  h.textContent="Good "+(hour<12?"morning":hour<17?"afternoon":"evening")+(names_.first?", "+names_.first:"");
  if(box===admin)loadCharts();
 }
}
[admin,client].forEach(b=>new MutationObserver(update).observe(b,{attributes:true,attributeFilter:["style","class"]}));
update();
})();


/* ===== MDA document design: header, footer and logo (replaces the versions above) ===== */
const MDA_ART = "data:image/png;base64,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";
async function mdaPdfLogo() { return "data:image/png;base64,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"; }

function mdaPdfHeader(doc, documentType, reference) {
    const navy = [4, 36, 107], gold = [251, 192, 45];
    doc.addImage(MDA_ART, "PNG", 148, 0, 62, 34);
    doc.setDrawColor(...navy); doc.setLineWidth(0.5); doc.line(56, 7, 56, 30);
    doc.setTextColor(...navy); doc.setFont("helvetica", "bold"); doc.setFontSize(17);
    doc.text(["Motion Digital &", "Accounts Services"], 61, 14);
    doc.setFont("helvetica", "bolditalic"); doc.setFontSize(10);
    doc.text("Your Business. Our Priority.", 61, 29);

    doc.setFillColor(...navy); doc.rect(0, 34, 210, 9, "F");
    doc.setTextColor(255, 255, 255); doc.setFont("helvetica", "normal"); doc.setFontSize(7.5);
    doc.text("Mutare, Manicaland, Zimbabwe   |   +263 788 915 666 / +263 789 978 466   |   motionchips1@gmail.com   |   www.motionchips1-lang.github.io", 105, 39.5, { align: "center" });

    const ref = "Our Ref: " + (reference || "Not available");
    doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.setFillColor(...navy); doc.roundedRect(14, 50, doc.getTextWidth(ref) + 8, 9, 2, 2, "F");
    doc.text(ref, 18, 56);

    const title = documentType === "Payment Receipt" ? "Receipt" : documentType;
    doc.setTextColor(...navy); doc.setFont("times", "bolditalic"); doc.setFontSize(title.length > 12 ? 22 : 34);
    doc.text(title, 196, 59, { align: "right" });
    doc.setDrawColor(...gold); doc.setLineWidth(1.4); doc.line(130, 64, 196, 64);
    doc.setLineWidth(0.2); doc.setFont("helvetica", "normal"); doc.setFontSize(10);
}

function mdaPdfFooter(doc) {
    const pages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setFillColor(251, 192, 45); doc.rect(0, 280, 210, 2, "F");
        doc.setFillColor(4, 36, 107); doc.rect(0, 282, 210, 15, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bolditalic"); doc.setFontSize(12);
        doc.text("Your Business. Our Priority.", 14, 291);
        doc.setFont("helvetica", "normal"); doc.setFontSize(8);
        doc.text("Innovative Solutions  |  Trusted Partner  |  Professional Service", 180, 291, { align: "right" });
        doc.text(i + " / " + pages, 196, 291, { align: "right" });
    }
}


/* ===== MDA quotation layout (replaces downloadMdaQuotationPDF above) =====
   Extra sections come from the quotation Notes, under headings:
   [Scope] [Payment] [Timeline] [Technology] [Exclusions] [Support] [Ownership]  */
const MDA_BOTTLE_TOP = "data:image/jpeg;base64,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", MDA_BOTTLE_SIDE = "data:image/jpeg;base64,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", MDA_QUOTE_WORD = "data:image/jpeg;base64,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";

async function downloadMdaQuotationPDF(quotationId) {
  try {
    if (!window.jspdf?.jsPDF) throw new Error("The PDF library has not loaded. Refresh and try again.");
    const { data: s } = await supabaseClient.auth.getSession();
    const user = s?.session?.user;
    if (!user) throw new Error("Please log in again.");
    const { data: q, error } = await supabaseClient.from("quotations")
      .select("id,quote_number,client_id,request_id,currency,subtotal,discount,total,deposit_required,issue_date,expiry_date,notes")
      .eq("id", quotationId).single();
    if (error || !q) throw error || new Error("Quotation not found.");
    if (!(await checkMdaAdmin()) && q.client_id !== user.id) throw new Error("You are not authorised to download this quotation.");
    const [p, r, it] = await Promise.all([
      supabaseClient.from("profiles").select("full_name,address,country").eq("id", q.client_id).single(),
      supabaseClient.from("service_requests").select("service_name,service_category").eq("id", q.request_id).maybeSingle(),
      supabaseClient.from("quotation_items").select("description,quantity,line_total").eq("quotation_id", q.id)
    ]);
    if (p.error) throw p.error;
    if (it.error) throw it.error;

    const sec = { other: [] };
    let key = "other";
    for (const line of String(q.notes || "").split("\n").map(x => x.trim()).filter(Boolean)) {
      const h = line.match(/^\[(\w+)\]$/);
      if (h) { key = h[1].toLowerCase(); sec[key] = sec[key] || []; } else sec[key].push(line);
    }

    const navy = [4, 36, 107], gold = [251, 192, 45];
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const service = r.data?.service_name || r.data?.service_category || "Services";
    const bottle = /bottle|liquor/i.test(service);
    const money = v => mdaMoney(v, q.currency);
    const text = (t, x, y, size = 8.5, style = "normal", color = navy, opt) => {
      doc.setFont("helvetica", style); doc.setFontSize(size); doc.setTextColor(...color); doc.text(t, x, y, opt);
    };
    const wrap = (t, w, size = 8) => { doc.setFont("helvetica", "normal"); doc.setFontSize(size); return doc.splitTextToSize(String(t), w); };
    const bar = (title, x, y, w) => {
      doc.setFillColor(...navy); doc.roundedRect(x, y, w, 7.5, 1.5, 1.5, "F");
      text(title, x + 4, y + 5, 9.5, "bold", [255, 255, 255]);
    };
    const bullets = (list, x, y, w) => {
      for (const item of list) {
        const l = wrap(item, w - 6);
        doc.setFillColor(...gold); doc.circle(x + 1.5, y - 1, 1.3, "F");
        text(l, x + 5, y, 8); y += l.length * 3.5 + 0.8;
      }
      return y;
    };
    const room = (y, h) => { if (y + h <= 277) return y; doc.addPage(); return 12; };

    mdaPdfHeader(doc, "Quotation", q.quote_number);
    
    if (bottle) doc.addImage(MDA_BOTTLE_TOP, "JPEG", 136, 0, 74, 34);
    doc.setFillColor(255, 255, 255); doc.rect(125, 46, 85, 21, "F");
    const date = new Date(q.issue_date || Date.now()).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
    doc.setFillColor(...gold); doc.roundedRect(154, 45, 50, 7, 2, 2, "F");
    text("Date: " + date, 179, 49.8, 9, "bold", navy, { align: "center" });
    doc.addImage(MDA_QUOTE_WORD, "JPEG", 128, 53, 76, 27);

    text("To:", 8, 68, 11, "bold");
    text(p.data?.full_name || "Client", 24, 68, 11, "bold");
    const address = wrap([p.data?.address, p.data?.country].filter(Boolean).join(", "), 95, 10);
    text(address, 24, 73, 10);
    let y = 76 + address.length * 4;
    const subject = wrap("Quotation – " + service, 95, 10);
    text("Subject:", 8, y, 10, "bold"); text(subject, 30, y, 10, "bold"); y += subject.length * 4.5 + 2;
    text("Dear Sir/Madam,", 8, y);
    const intro = wrap("Thank you for your interest in our services. We are pleased to submit this quotation for " + service + ".", 120, 8.5);
    text(intro, 8, y + 4); y += 7 + intro.length * 3.8;

    let n = 1;
    if (sec.scope?.length) {
      const w = bottle ? 142 : 194, half = Math.ceil(sec.scope.length / 2);
      bar(n++ + ". Project Scope and System Modules", 8, y, w);
      const a = bullets(sec.scope.slice(0, half), 9, y + 12, w / 2 - 2);
      const b = bullets(sec.scope.slice(half), 9 + w / 2, y + 12, w / 2 - 2);
      if (bottle) doc.addImage(MDA_BOTTLE_SIDE, "JPEG", 153, y - 6, 57, 44);
      y = Math.max(a, b, bottle ? y + 39 : 0) + 1;
    }

    const W = 130, start = y;
    const head = () => {
      doc.setFillColor(...navy); doc.rect(8, y, W, 6, "F");
      text("No.", 10, y + 4.2, 8.5, "bold", [255, 255, 255]);
      text("Description", 22, y + 4.2, 8.5, "bold", [255, 255, 255]);
      text("Amount", 136, y + 4.2, 8.5, "bold", [255, 255, 255], { align: "right" });
      y += 6;
    };
    bar(n++ + ". Detailed Quotation", 8, y, W); y += 7; head();
    (it.data || []).forEach((item, i) => {
      const qty = Number(item.quantity) > 1 ? " (x" + item.quantity + ")" : "";
      const l = wrap((item.description || "") + qty, 88), h = l.length * 3.5 + 1.8;
      if (y + h > 277) { doc.addPage(); y = 12; head(); }
      doc.setDrawColor(...navy); doc.setLineWidth(0.15);
      doc.rect(8, y, W, h); doc.line(19, y, 19, y + h); doc.line(111, y, 111, y + h);
      text(String(i + 1), 13.5, y + 3.7, 8, "normal", navy, { align: "center" });
      text(l, 22, y + 3.7, 8);
      text(money(item.line_total), 136, y + 3.7, 8, "normal", navy, { align: "right" });
      y += h;
    });
    const totals = Number(q.discount) > 0 ? [["Subtotal", q.subtotal], ["Discount", q.discount]] : [];
    totals.push(["TOTAL PROJECT COST", q.total]);
    y = room(y, totals.length * 7);
    for (const [label, v] of totals) {
      doc.setFillColor(...navy); doc.rect(8, y, W, 7, "F");
      text(label, 108, y + 4.8, 9.5, "bold", gold, { align: "right" });
      text(money(v), 136, y + 4.8, 9.5, "bold", gold, { align: "right" });
      y += 7;
    }
    let bottom = y;

    // right column, beside the table on page 1
    const deposit = Number(q.deposit_required || 0);
    const pay = sec.payment || ["Deposit before work starts | " + money(deposit), "Balance before final handover | " + money(Number(q.total || 0) - deposit)];
    const end = doc.internal.getNumberOfPages();
    doc.setPage(1);
    let ry = start;
    const side = (title, list) => {
      if (!list?.length) return;
      bar(n++ + ". " + title, 141, ry, 61);
      ry = bullets(list.map(x => x.replace("|", "–")), 143, ry + 12, 58) + 1;
    };
    if (start < 200) { side("Payment Schedule", pay); side("Development Timeline", sec.timeline); }
    doc.setPage(end);
    if (end === 1) bottom = Math.max(bottom, ry);
    y = bottom + 3;

    const boxes = [["Technology", sec.technology], ["Exclusions", sec.exclusions], ["Maintenance & Support", sec.support]].filter(b => b[1]?.length);
    if (boxes.length) {
      const tall = Math.max(...boxes.map(b => b[1].reduce((t, x) => t + wrap(x, 54).length * 3.5 + 0.8, 14)));
      y = room(y, tall);
      boxes.forEach(([title, list], i) => {
        const x = 8 + i * 65.5;
        bar(n++ + ". " + title, x, y, 63);
        doc.setDrawColor(...navy); doc.roundedRect(x, y, 63, tall, 1.5, 1.5);
        bullets(list, x + 2, y + 12, 60);
      });
      y += tall + 4;
    }
    for (const t of [...(sec.ownership || []), ...sec.other]) {
      const l = wrap(t, 194); y = room(y, l.length * 3.5); text(l, 8, y + 2, 8); y += l.length * 3.5 + 1;
    }
    y = room(y, 17);
    doc.setFillColor(...navy); doc.roundedRect(70, y, 70, 17, 2, 2, "F");
    text(["Prepared by:", "Motion Digital & Accounts Services (MDA)", "Email: motionchips1@gmail.com", "WhatsApp: +263 788 915 666"], 74, y + 4, 7.5, "bold", [255, 255, 255]);
    doc.setFont("times", "italic"); doc.setFontSize(18); doc.setTextColor(...navy);
    doc.text("Motion Chiponda", 175, y + 8, { align: "center" });
    doc.line(150, y + 10, 200, y + 10);
    text("Managing Director – MDA", 175, y + 14, 8, "bold", navy, { align: "center" });
    mdaPdfSave(doc, "MDA_Quotation_" + (q.quote_number || q.id));
  } catch (e) {
    console.error("Quotation PDF error:", e);
    alert("Unable to generate quotation PDF: " + (e.message || e));
  }
}

/* ===== Official MDA logo, drawn by the header at its true proportions ===== */
const MDA_LOGO = "data:image/jpeg;base64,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";
async function mdaPdfLogo() { return null; }
const mdaHeaderWithoutLogo = mdaPdfHeader;
mdaPdfHeader = function (doc, documentType, reference) {
    mdaHeaderWithoutLogo(doc, documentType, reference);
    doc.addImage(MDA_LOGO, "JPEG", 7.0, 5.5, 47.0, 23.9);
};

/* ===== Service item checklist on the admin quotation form ===== */
const MDA_SERVICE_ITEMS = [
    [/account|financ/i, ["Bookkeeping and transaction recording", "Bank reconciliations", "Preparation of financial statements", "Accounts payable management", "Accounts receivable management", "Cash flow reporting", "Financial performance analysis"]],
    [/digital|web/i, ["Website design and development", "Domain configuration", "Website hosting setup", "Responsive mobile design", "Contact form integration", "Website testing and deployment", "Basic client training"]],
    [/\bcv\b|career/i, ["Professional CV preparation", "Cover letter preparation", "LinkedIn profile optimisation", "Career profile review", "CV formatting and editing"]]
];

(function () {
    const select = document.getElementById("adminQuoteRequest");
    const host = document.getElementById("adminQuoteItems");
    if (!select || !host) return;
    const panel = document.createElement("div");
    panel.style.margin = "10px 0";
    host.before(panel);
    const blank = row => [row.children[0], row.children[2]].every(el => !el.value.trim());
    const clearBlank = () => [...host.children].filter(blank).forEach(row => row.remove());
    const keepOne = () => { if (!host.children.length) addAdminQuoteItem(); };

    select.addEventListener("change", async () => {
        const id = select.value;
        panel.replaceChildren();
        host.querySelectorAll("[data-checklist]").forEach(row => row.remove());
        keepOne();
        updateAdminQuotePreview();
        if (!id) return;
        const { data, error } = await supabaseClient.from("service_requests")
            .select("service_category,service_name").eq("id", id).single();
        if (select.value !== id) return;
        if (error) { panel.textContent = "Unable to load service items: " + error.message; return; }
        const match = text => text && MDA_SERVICE_ITEMS.find(([pattern]) => pattern.test(text));
        const pf = MDA_ERPS[data.service_name];
        const found = pf ? [null, pf.items] : MDA_ERP.test(data.service_name || "") ? MDA_SERVICE_ITEMS[0] : match(data.service_category) || match(data.service_name);
        panel.replaceChildren();
        if (!found) { panel.textContent = "No preset items for this service. Add items manually."; return; }
        const title = document.createElement("strong");
        title.textContent = (data.service_category || data.service_name) + ": tick the items that apply, then enter prices below.";
        panel.append(title);
        for (const entry of found[1]) {
            const [description, preset = ""] = [].concat(entry);
            const label = document.createElement("label");
            label.style.cssText = "display:flex;gap:10px;align-items:center;padding:6px 0";
            const box = document.createElement("input");
            box.type = "checkbox";
            box.style.cssText = "width:20px;height:20px;flex:none;margin:0";
            let row = null;
            box.addEventListener("change", () => {
                if (box.checked) {
                    clearBlank();
                    const before = host.children.length;
                    addAdminQuoteItem(description, "1", preset);
                    if (host.children.length === before) { box.checked = false; return; }
                    row = host.lastElementChild;
                    row.dataset.checklist = "1";
                    row.querySelector("button").addEventListener("click", () => { box.checked = false; });
                } else {
                    row?.remove();
                    keepOne();
                }
                updateAdminQuotePreview();
            });
            label.append(box, document.createTextNode(description));
            panel.append(label);
            if (pf) box.click();
        }
    });
    select.form?.addEventListener("reset", () => panel.replaceChildren());
})();

/* ===== ERP quotation (software only), used when the service name or category says ERP ===== */
const MDA_ERPS = {"AutoCare Management ERP": {"profile": "Medium-sized automotive service business | Car wash, spare-parts sales and motor repairs | One branch", "time": "To be confirmed in the final project plan", "split": [50, 50], "modules": ["Dashboard and business overview", "Customer and vehicle records", "Job cards, service bookings and repair workflow", "Technician assignment and job status tracking", "Car wash sales and service history", "Spare-parts catalogue and inventory control", "Purchases, suppliers and goods received", "Point of Sale, invoices and receipts", "Expenses, cash management and payments", "Service, sales, stock and management reports", "User roles, permissions and audit trail", "Backup, security and system administration"], "items": [["Custom AutoCare ERP design and development package", 2500.0]], "notes": ["ZIMRA fiscalisation integration is subject to client eligibility, approved device requirements and technical scope."]}, "Bottle Store Management ERP": {"profile": "Medium-sized bottle store | Retail and wholesale | One initial location", "time": "45 working days", "split": [50, 30, 20], "modules": ["Management dashboard and daily trading summary", "Retail and wholesale Point of Sale", "Product, brand, category, pack-size and barcode management", "Inventory control, stock counts and adjustments", "Purchases, goods receiving and suppliers", "Customer records and wholesale pricing", "Credit sales and customer balances, where authorised", "Cash-up, payment methods and daily reconciliation", "Expenses and operating costs", "Sales, stock valuation, margin and profit reports", "User roles, cashier permissions and audit trail", "Backup, security and future branch readiness"], "items": [["Business analysis and requirements gathering", 120.0], ["System architecture and database design", 180.0], ["Dashboard and management interface", 150.0], ["Retail and wholesale POS development", 280.0], ["Inventory and bottle/crate management", 220.0], ["Supplier and purchasing management", 140.0], ["Accounting and financial management", 220.0], ["Cashier shifts and reconciliation", 120.0], ["Reports and analytics", 120.0], ["User roles and security controls", 80.0], ["Future-branch readiness", 70.0], ["Testing, deployment and training", 100.0]], "notes": ["Fiscalisation is not included in this quotation."]}, "Security Company Management ERP": {"profile": "Medium-sized security services provider | Staff deployment and contract administration", "time": "45 working days", "split": [50, 30, 20], "modules": ["Dashboard for contracts, guards and deployments", "Client, site and service-contract management", "Guard and employee records", "Recruitment, onboarding and documents", "Duty rosters, shift scheduling and deployment", "Attendance, timesheets and leave", "Supervisor inspections and incident reporting", "Payroll inputs, allowances and deductions", "Client invoicing and payment tracking", "Expenses and operational costs", "Staffing, attendance, contract and revenue reports", "Role-based access, audit trail and backups"], "items": [["Custom Security Company ERP development package", 2200.0]], "notes": ["Optional maintenance is US$60 per month under a separate service agreement."]}, "Hardware Store Management ERP": {"profile": "Medium store | 5–15 employees | Retail and wholesale | One store", "time": "8 weeks", "split": [50, 30, 20], "modules": ["Dashboard and management overview", "Product catalogue, categories, units and barcodes", "Inventory and stock control", "Retail and wholesale Point of Sale", "Price lists, discounts and customer pricing", "Purchases, suppliers and goods receiving", "Stock transfers, adjustments and stocktaking", "Customer accounts and credit control", "Cash, bank and payment management", "Expenses and operating costs", "Sales, purchases, inventory and margin reports", "User roles, permissions and audit trail", "Backup, security and future branch readiness"], "items": [["Requirements, analysis and system architecture", 150.0], ["Dashboard and user / access management", 150.0], ["Product and inventory setup", 180.0], ["Purchasing and supplier management", 250.0], ["Retail and wholesale POS / sales", 300.0], ["Customer and credit management", 180.0], ["Stock control and inventory workflows", 200.0], ["Cash and payment management", 150.0], ["Reporting and analytics", 250.0], ["Security and audit controls", 150.0], ["Database / integration work", 140.0], ["Testing and deployment preparation", 100.0], ["Training, handover and related development work", 250.0]], "notes": ["Fiscal devices and live fiscalisation integration are excluded pending separate assessment.", "Data migration and internet service are excluded unless separately agreed."]}, "Nursery & Seedling Management ERP": {"profile": "Medium nursery / seedling operation | Production, stock, orders and sales", "time": "10 weeks", "split": [50, 30, 20], "modules": ["Dashboard and user management", "Crop, variety and growing-cycle records", "Seed and supplier management", "Production planning and batches", "Germination and growth-stage tracking", "Operations, losses and wastage", "Inventory and batch traceability", "Sales, customer orders and dispatch", "Purchasing and production inputs", "Costing and accounting records", "Management, production and financial reports", "Security, testing, training and deployment", "Future branch readiness"], "items": [["Requirements and system planning", 150.0], ["Dashboard and user management", 150.0], ["Crop and variety management", 180.0], ["Seed and supplier management", 150.0], ["Production and batch management", 300.0], ["Germination and growth tracking", 250.0], ["Operations and losses management", 250.0], ["Inventory and traceability", 250.0], ["Sales and customer management", 250.0], ["Purchasing and inputs", 150.0], ["Costing and accounting", 300.0], ["Reports and analytics", 200.0], ["Security, testing, training and deployment", 120.0], ["Future branch readiness", 100.0]], "notes": []}, "Club & Society Management ERP": {"profile": "Medium social / recreational club | 100–500 members | One organisation", "time": "8 weeks", "split": [50, 30, 20], "modules": ["Dashboard and user management", "Member registration and administration", "Subscriptions, renewals and arrears", "Payments, receipts and member balances", "Meetings, committees and resolutions", "Events, registrations and event finances", "Double-entry accounting and finance", "Member portal", "Notifications and documents", "Reports and analytics", "Security, testing, training and deployment", "Future branch readiness"], "items": [["Requirements and system architecture", 120.0], ["Dashboard and user management", 160.0], ["Member registration and management", 260.0], ["Subscriptions and renewals", 200.0], ["Payments, receipts and balances", 160.0], ["Meetings, committees and resolutions", 150.0], ["Events, registration and event finance", 180.0], ["Double-entry accounting and financial management", 350.0], ["Member portal", 250.0], ["Notifications and document management", 120.0], ["Reports and analytics", 140.0], ["Security, testing, training and deployment", 160.0], ["Future branch readiness", 150.0]], "notes": []}, "Restaurant Management ERP": {"profile": "Medium-sized restaurant, one location", "time": "6–8 weeks", "split": [50, 30, 20], "modules": ["Management dashboard", "Point of Sale", "Tables and reservations", "Dine-in, takeaway and delivery orders", "Kitchen orders", "Menu and recipes", "Ingredients and stock", "Purchasing and suppliers", "Customer records", "Cashier and payments", "Staff accounts and permissions", "Sales and financial reports"], "items": [["Custom Restaurant Management ERP development package", 1800]], "notes": ["Excludes POS hardware, kitchen printers, tablets, fiscalisation, hosting renewals and delivery integrations."]}, "School Management ERP": {"profile": "Private primary or secondary school, about 300–1,000 students", "time": "11 weeks", "split": [50, 30, 20], "modules": ["Admissions and registration", "Student records", "Classes, grades and streams", "Fees billing and payments", "Receipts and balances", "Examinations and academic records", "Marks and report cards", "Timetables", "Attendance", "Teacher and staff records", "Parents and guardians", "Parent communication", "Accounting summaries", "Management reports", "User roles"], "items": [["Custom School Management ERP development package", 3500]], "notes": ["Online learning and e-learning are excluded."]}, "ECD / Nursery Centre Management ERP": {"profile": "ECD or nursery centre, about 150–300 children", "time": "10 weeks", "split": [50, 30, 20], "modules": ["Registration and enrolment", "Child profiles", "Parents and guardians", "Authorised collection records", "Attendance", "Fees and payments", "Staff and caregivers", "Activities and progress", "Meals and routines", "Health and medication records", "Incident reporting", "Parent communication", "Management and financial reports"], "items": [["Custom ECD / Nursery Centre Management ERP development package", 2400]], "notes": []}, "Omnibus & Passenger Transport Management ERP": {"profile": "Passenger transport operators, 2–10 vehicles", "time": "6–7 weeks", "split": [50, 30, 20], "modules": ["Fleet register", "Drivers and conductors", "Routes and stops", "Schedules", "Passenger bookings", "Trip manifests", "Fares and payments", "Fuel and trip expenses", "Vehicle maintenance", "Service reminders", "Duty allocation", "Revenue and operational reports"], "items": [["Custom Omnibus & Passenger Transport Management ERP development package", 1650]], "notes": ["Optional maintenance is US$60 per month.", "GPS tracking devices and hardware are excluded."]}, "Pharmacy Management ERP": {"profile": "Pharmacy", "time": "6–8 weeks", "split": [50, 30, 20], "modules": ["Medicine catalogue", "Product classification", "Batch and expiry tracking", "Inventory", "Point of Sale", "Prescription capture", "Dispensing records", "Purchasing and suppliers", "Returns and adjustments", "Customer records", "Medical-aid records (subject to integration scope)", "Payment reconciliation", "Stock valuation and reports"], "items": [["Custom Pharmacy Management ERP development package", 2000]], "notes": []}, "Boutique Management ERP": {"profile": "Boutique", "time": "5–6 weeks", "split": [50, 30, 20], "modules": ["Dashboard", "POS and cashiers", "Product catalogue", "Size, colour and SKU variants", "Barcode-ready inventory", "Purchasing and suppliers", "Customer profiles", "Loyalty", "Online orders", "Order fulfilment", "Returns and adjustments", "Sales and financial reports"], "items": [["Custom Boutique Management ERP development package", 1400]], "notes": []}, "Property & Tenant Placement Management ERP": {"profile": "Property and tenant placement business", "time": "6 weeks", "split": [50, 30, 20], "modules": ["Properties and units", "Landlords", "Availability", "Listings", "Tenants and prospects", "Viewing appointments", "Applications", "Leases", "Deposits and rentals", "Placement commissions", "Property and financial reports"], "items": [["Custom Property & Tenant Placement Management ERP development package", 1500]], "notes": ["Optional maintenance is US$50 per month."]}, "Car Wash Management ERP": {"profile": "Car wash business", "time": "4 weeks", "split": [50, 30, 20], "modules": ["Service catalogue", "Customers", "Vehicles", "Wash tickets", "Queue management", "Service status", "Cashier and payments", "Staff allocation", "Consumables and stock", "Daily sales reports", "Expenses and performance"], "items": [["Custom Car Wash Management ERP development package", 950]], "notes": []}, "Automotive Spare Parts ERP": {"profile": "Spare parts business", "time": "6 weeks", "split": [50, 30, 20], "modules": ["Parts catalogue", "Categories and part numbers", "Vehicle compatibility", "Barcode-ready inventory", "Stocktakes", "Reorder levels", "Purchasing and suppliers", "POS and invoicing", "Customer accounts", "Returns", "Gross margin reports", "Stock valuation", "User permissions"], "items": [["Custom Automotive Spare Parts ERP development package", 1650]], "notes": []}, "Auto Garage & Workshop Management ERP": {"profile": "Garage and workshop", "time": "6 weeks", "split": [50, 30, 20], "modules": ["Customers", "Vehicles", "Job cards", "Repair estimates", "Work in progress", "Mechanic allocation", "Labour charges", "Spare parts usage", "Workshop inventory", "Purchasing and suppliers", "Invoices and receipts", "Service history", "Productivity reports"], "items": [["Custom Auto Garage & Workshop Management ERP development package", 1500]], "notes": []}, "Grocery Store Management ERP": {"profile": "Grocery store", "time": "6 weeks", "split": [50, 30, 20], "modules": ["POS and cashiers", "Product catalogue", "Categories", "Barcode support", "Inventory", "Stocktakes and reorder alerts", "Purchasing and supplier balances", "Customer accounts", "Returns and discounts", "Promotions", "Cash and payments", "Expenses", "Sales and stock reports"], "items": [["Custom Grocery Store Management ERP development package", 1800]], "notes": ["Optional maintenance is US$50 per month."]}, "Security Operations & Guard Management ERP": {"profile": "Security operations", "time": "8 weeks", "split": [50, 30, 20], "modules": ["Clients and sites", "Guard profiles", "Deployment", "Rosters and shifts", "Attendance", "Patrols and checkpoints", "Incidents", "Supervisor inspections", "Payroll inputs", "Billing support", "Equipment allocation", "Operational dashboards", "Reports and audit history"], "items": [["Custom Security Operations & Guard Management ERP development package", 2400]], "notes": ["Optional maintenance is US$75 per month."]}, "Hospital Management Information System ERP": {"profile": "Hospital", "time": "14–16 weeks", "split": [50, 30, 20], "modules": ["Patient registration", "Patient records", "Appointments", "Queues", "Outpatients", "Inpatients", "Wards and beds", "Clinical notes", "Treatment records", "Laboratory (subject to scope)", "Diagnostics (subject to scope)", "Pharmacy (subject to scope)", "Billing", "Payments", "Staff and users", "Management and financial reports"], "items": [["Custom Hospital Management Information System ERP development package", 8500]], "notes": ["This is an indicative proposal: clinical, regulatory, integration, security and data migration requirements need assessment before final pricing."]}, "Welding & Fabrication ERP": {"profile": "Welding and fabrication workshop", "time": "6 weeks", "split": [50, 30, 20], "modules": ["Customers", "Projects and jobs", "Estimates", "Materials inventory", "Consumables", "Job tracking", "Labour allocation", "Time tracking", "Purchasing and suppliers", "Job costing", "Profitability", "Invoices and payments", "Expenses and cash"], "items": [["Custom Welding & Fabrication ERP development package", 1500]], "notes": ["Price and scope are preliminary until requirements are confirmed."]}, "Church Management ERP": {"profile": "Church", "time": "To be confirmed", "split": [50, 30, 20], "modules": ["Membership registration", "Member and household records", "Visitors and follow-up", "Departments and ministries", "Groups", "Attendance", "Services and programmes", "Events", "Tithes and offerings", "Donations and pledges", "Contribution statements", "Pastoral follow-up", "Communication", "Expenses", "Financial summaries", "Permissions and reports"], "items": [["Custom Church Management ERP development package", ""]], "notes": ["Proposed scope, subject to requirements assessment."]}, "Jewellery Store Management ERP": {"profile": "Jewellery store", "time": "To be confirmed", "split": [50, 30, 20], "modules": ["Product catalogue", "Unique item identification", "Metal and stone attributes", "Weight and details", "Inventory and custody", "Stock movements", "POS and sales", "Quotations and invoices", "Suppliers", "Customers", "Repairs and resizing", "Custom orders", "Payments and reconciliation", "Stock valuation", "Profitability", "Permissions and audit trail"], "items": [["Custom Jewellery Store Management ERP development package", ""]], "notes": ["Proposed scope; hardware, specialist equipment and security need assessment."]}};
const MDA_ERP = /\berp\b|enterprise resource/i;
MDA_SERVICE_ITEMS.unshift([MDA_ERP, ["Requirements analysis and system planning", "ERP dashboard and user interface development", "POS and sales management module", "Inventory and product management module", "Purchases and supplier management", "Customer and credit management", "Expense and cash management", "Financial reporting and analytics", "User management and security", "Database development and integration", "Testing and quality assurance", "Installation and system configuration", "Staff training and handover"]]);

const mdaStandardQuotationPDF = downloadMdaQuotationPDF;
downloadMdaQuotationPDF = async function (quotationId) {
  try {
    const { data: q, error } = await supabaseClient.from("quotations")
      .select("id,quote_number,client_id,request_id,currency,subtotal,discount,total,deposit_required,issue_date,expiry_date,notes")
      .eq("id", quotationId).single();
    if (error || !q) return mdaStandardQuotationPDF(quotationId);
    const { data: r } = await supabaseClient.from("service_requests")
      .select("service_name,service_category").eq("id", q.request_id).maybeSingle();
    const service = [r?.service_name, r?.service_category].filter(Boolean).join(" ");
    if (!MDA_ERP.test(service)) return mdaStandardQuotationPDF(quotationId);

    if (!window.jspdf?.jsPDF) throw new Error("The PDF library has not loaded. Refresh and try again.");
    const { data: s } = await supabaseClient.auth.getSession();
    const user = s?.session?.user;
    if (!user) throw new Error("Please log in again.");
    if (!(await checkMdaAdmin()) && q.client_id !== user.id) throw new Error("You are not authorised to download this quotation.");
    const [p, it] = await Promise.all([
      supabaseClient.from("profiles").select("full_name").eq("id", q.client_id).single(),
      supabaseClient.from("quotation_items").select("description,quantity,line_total").eq("quotation_id", q.id)
    ]);
    if (p.error) throw p.error;
    if (it.error) throw it.error;

    const pf = MDA_ERPS[r.service_name];
    const bottle = /bottle|liquor/i.test(service);
    let number = 0;
    const client = p.data?.full_name || "Client";
    const money = v => mdaMoney(v, q.currency);
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const navy = [4, 36, 107];
    mdaPdfHeader(doc, "Quotation", q.quote_number);
    let y = 74;
    const room = h => { if (y + h > 275) { doc.addPage(); y = 16; } };
    const para = (text, bold, size = 9.5, x = 14) => {
      doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(...navy);
      for (const line of doc.splitTextToSize(String(text), 196 - x)) { room(5); doc.text(line, x, y); y += 4.8; }
    };
    const heading = name => {
      const title = ++number + ". " + name.replace(/^\d+\. /, "");
      y += 3; room(22);
      doc.setFillColor(...navy); doc.roundedRect(14, y - 4, 182, 8, 1.5, 1.5, "F");
      doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(255, 255, 255);
      doc.text(title, 18, y + 1.3); y += 10;
    };
    const list = items => items.forEach((t, i) => para((i + 1) + ". " + t, false, 9.5, 17));
    const table = (widths, rows) => rows.forEach((row, i) => {
      doc.setFont("helvetica", i ? "normal" : "bold"); doc.setFontSize(8.5);
      const cells = row.map((c, j) => doc.splitTextToSize(String(c), widths[j] - 4));
      const h = Math.max(...cells.map(c => c.length)) * 3.8 + 2.6;
      room(h);
      let x = 14;
      cells.forEach((c, j) => {
        doc.setDrawColor(...navy); doc.setLineWidth(0.15);
        doc.setFillColor(...(i ? [255, 255, 255] : [220, 229, 248]));
        doc.rect(x, y - 3, widths[j], h, "FD");
        doc.setTextColor(...navy); doc.text(c, x + 2, y + 1); x += widths[j];
      });
      y += h;
    });

    para("ERP SOFTWARE DEVELOPMENT & IMPLEMENTATION QUOTATION", true, 12);
    const date = v => v ? new Date(v).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }) : "";
    para("Date: " + date(q.issue_date || new Date()) + "     Currency: " + (q.currency || "USD"));
    if (q.expiry_date) para("Valid until: " + date(q.expiry_date));
    para("Prepared For: " + client, true);
    if (pf) para(r.service_name + " | " + pf.profile);
    else if (bottle) para("Business Type: Bottle Store / Liquor Retail");

    heading("1. PROJECT DESCRIPTION");
    para("MDA proposes to design, develop and implement a customised " + (bottle ? "Bottle Store " : "") + "Enterprise Resource Planning (ERP) System to automate the client's daily business operations.");
    para(pf ? "The proposed system will provide centralised management of the modules listed below, with reporting and user access control." : "The proposed system will provide centralised management of inventory, purchases, sales, suppliers, customers, expenses, employees and financial reporting.");
    para("The system will initially support one business location, with provision for future branch expansion.");

    if (pf) {
      heading("PROPOSED MODULES");
      table([15, 167], [["No.", "Module"], ...pf.modules.map((m, i) => [i + 1, m])]);
    } else {
    heading("2. SOFTWARE MODULES AND FUNCTIONALITIES");
    table([12, 45, 125], [["No.", "Module", "Description"], ...[
      ["Dashboard", "Business overview, sales summaries, stock alerts and performance indicators."],
      ["Point of Sale (POS)", "Fast sales processing, receipts, discounts and multiple payment methods."],
      ["Inventory Management", "Product registration, stock quantities, cost prices, selling prices and stock adjustments."],
      ["Product Management", "Product categories, brands, " + (bottle ? "bottle " : "") + "sizes, barcodes and product pricing."],
      ["Purchases", "Purchase orders, goods received and supplier invoices."],
      ["Supplier Management", "Supplier records, balances and purchase history."],
      ["Customer Management", "Customer profiles, purchase history and credit tracking where authorised."],
      ["Expense Management", "Recording and categorisation of operational expenses."],
      ["Cash Management", "Cash received, cash movements and daily cash reconciliation."],
      ["Payments", "Cash, EcoCash, InnBucks, bank transfers and other configured payment methods."],
      ["Reports", "Sales, profit margins, inventory valuation, purchases and expense reports."],
      ["User Management", "Administrator, manager, cashier and other user access levels."],
      ["Audit Trail", "Tracking of transactions, stock adjustments and user activities."],
      ["Branch Management", "System architecture supporting future additional branches."],
      ["Backup & Security", "Database backup, authentication and role-based access controls."]
    ].map((m, i) => [i + 1, ...m])]);

    heading("3. PROPOSED SYSTEM SCREENS");
    list(["Login and user authentication.", "Management dashboard.", "Point of Sale screen.", "Product and inventory register.", "Stock receiving screen.", "Purchase management screen.", "Supplier register.", "Customer register.", "Expense recording screen.", "Cash and payment management.", "Sales history and transaction details.", "Profit and financial reports.", "User and permission management.", "System settings and branch configuration."]);

    }
    heading("4. SOFTWARE DEVELOPMENT QUOTATION");
    table([12, 130, 40], [["No.", "Description", "Amount"], ...(it.data || []).map((x, i) =>
      [i + 1, x.description + (Number(x.quantity) > 1 ? " (x" + x.quantity + ")" : ""), money(x.line_total)])]);
    y += 2; para("Software Development Subtotal: " + money(q.subtotal), true);

    heading("5. PROJECT COST SUMMARY");
    table([132, 50], [["Description", "Amount"], ["ERP Software Development", money(q.subtotal)],
      ...(Number(q.discount) > 0 ? [["Discount", money(q.discount)]] : []),
      ["Installation and Deployment", "Included above"], ["Staff Training", "Included above"],
      ["TOTAL PROJECT COST", money(q.total)]]);

    heading("6. PAYMENT TERMS");
    const deposit = Number(q.deposit_required || 0);
    if (pf) table([102, 30, 50], [["Milestone", "Share", "Amount"], ...pf.split.map((pc, i) => [i === 0 ? "Deposit before commencement" : i === pf.split.length - 1 ? "Final balance before handover" : "Development progress", pc + "%", money(Number(q.total || 0) * pc / 100)])]);
    else {
    para("50% Deposit: " + money(deposit) + ", payable upon quotation acceptance and before commencement of development.");
    para("Final Balance: " + money(Number(q.total || 0) - deposit) + ", payable upon completion, testing and before final system handover.");
    }
    para("Payments can be made through Bank Transfer, EcoCash, InnBucks, Cash or other mutually agreed payment methods.");

    heading("7. PROJECT IMPLEMENTATION TIMELINE");
    if (pf) para("Estimated development period: " + pf.time + ".");
    else {
    para("Estimated implementation period: 6–10 weeks.");
    table([15, 117, 50], [["Phase", "Activity", "Duration"], [1, "Requirements gathering and planning", "1 week"], [2, "Database and system architecture", "1 week"], [3, "Core ERP module development", "2–4 weeks"], [4, "Integration and testing", "1–2 weeks"], [5, "Installation and configuration", "1 week"], [6, "Staff training and handover", "1 week"]]);
    }
    para("The final schedule will be agreed upon following requirements confirmation.");

    heading("8. IMPORTANT PROJECT CONDITIONS");
    list(pf ? [...pf.notes, "Hardware, hosting, domain registration and third-party services are not included.", "Additional branches and features outside the agreed scope require a separate quotation.", "The client owns the agreed custom-developed deliverables upon full payment."] : ["The ERP software will be developed for the client's business operations.", "The client will own the agreed custom-developed software deliverables upon full payment.", "The initial deployment will cover one business location.", "Additional branches can be incorporated through a future expansion agreement.", "Fiscalisation integration is excluded from this quotation.", "Third-party subscriptions, hosting, domain registration and external services will be charged separately where applicable.", "Any additional functionality outside the approved scope will require a separate quotation.", "MDA will provide agreed installation, configuration, training and technical handover.", "System backups and security arrangements will be configured as agreed during implementation."]);
    if (q.notes) { heading("NOTES"); para(q.notes); }

    y += 3; room(75);
    heading("9. CLIENT ACCEPTANCE");
    para("I/We hereby confirm acceptance of the proposed ERP system development scope, quotation and payment terms.");
    for (const field of ["Client / Business Name", "Representative", "Position", "Signature", "Date"]) {
      y += 3; para(field + ": ______________________________");
    }
    y += 4; para("Prepared by: Motion Digital & Accounts Services (MDA)", true);
    para("motionchips1@gmail.com  |  WhatsApp: +263 788 915 666  |  Mutare, Zimbabwe");
    para("Thank you for choosing MDA. We look forward to transforming your business operations through technology.");
    mdaPdfSave(doc, "MDA_ERP_Quotation_" + (q.quote_number || q.id));
  } catch (e) {
    console.error("ERP quotation PDF error:", e);
    alert("Unable to generate quotation PDF: " + (e.message || e));
  }
};
