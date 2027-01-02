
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
