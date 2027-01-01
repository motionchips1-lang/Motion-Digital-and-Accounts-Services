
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
 "Digital Services": [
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
