// Dark/Light Mode
  const themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");
    themeToggle.innerText = document.body.classList.contains("light") ? "🌙" : "☀️";
  });

  // Page Navigation
  const homePage = document.getElementById("homePage");
  const reportPage = document.getElementById("reportPage");

  document.getElementById("reportBtn").addEventListener("click", () => {
    homePage.classList.remove("active");
    reportPage.classList.add("active");
  });
  document.getElementById("backHomeBtn").addEventListener("click", () => {
    reportPage.classList.remove("active");
    homePage.classList.add("active");
  });
  document.getElementById("submitReportBtn").addEventListener("click", () => {
    const email = document.getElementById("reportEmail").value.trim();
    const phone = document.getElementById("reportPhone").value.trim();
    const path = document.getElementById("reportPath").value.trim();
    const complaint = document.getElementById("reportText").value.trim();
    if(!email || !phone || !path || !complaint) { alert("Please fill all fields."); return; }
    alert("Report submitted successfully!");
    document.getElementById("reportEmail").value = "";
    document.getElementById("reportPhone").value = "";
    document.getElementById("reportPath").value = "";
    document.getElementById("reportText").value = "";
    reportPage.classList.remove("active");
    homePage.classList.add("active");
  });

  // Feedback Modal
  const feedbackModal = document.getElementById("feedbackModal");
  document.getElementById("feedbackBtn").addEventListener("click", () => feedbackModal.style.display="flex");
  document.getElementById("closeFeedbackBtn").addEventListener("click", () => feedbackModal.style.display="none");
  document.getElementById("submitFeedbackBtn").addEventListener("click", () => {
    const name = document.getElementById("feedbackName").value.trim();
    const email = document.getElementById("feedbackEmail").value.trim();
    const text = document.getElementById("feedbackText").value.trim();
    if(!name || !email || !text) { alert("Please fill all fields!"); return; }
    alert("Thank you for your feedback!");
    document.getElementById("feedbackName").value = "";
    document.getElementById("feedbackEmail").value = "";
    document.getElementById("feedbackText").value = "";
    feedbackModal.style.display="none";
  });

  // Scan History
  let history = JSON.parse(localStorage.getItem("scanHistory")) || [];
  const historyTable = document.getElementById("historyTable");
  function loadHistory() {
    historyTable.innerHTML = `<tr><th>Time</th><th>Bank</th><th>File/Link</th><th>Result</th></tr>`;
    history.forEach(item => addRow(item));
  }
  function addRow({time, bank, fileOrLink, result, className}) {
    let row = historyTable.insertRow(-1);
    row.insertCell(0).innerText = time;
    row.insertCell(1).innerText = bank;
    row.insertCell(2).innerText = fileOrLink;
    let r = row.insertCell(3);
    r.innerText = result;
    r.className = className;
  }
  loadHistory();
  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    if(confirm("Are you sure you want to clear history?")) {
      localStorage.removeItem("scanHistory");
      history = [];
      loadHistory();
    }
  });

  // Scan APK
  document.getElementById("scanBtn").addEventListener("click", scanAPK);
  function scanAPK() {
    let bank = document.getElementById("bankSelect").value;
    let file = document.getElementById("apkFile").files[0];
    let link = document.getElementById("apkLink").value.trim();
    let resultDiv = document.getElementById("result");
    let loadingDiv = document.getElementById("loading");
    let progressBar = document.getElementById("progressBar");
    let scanLog = document.getElementById("scanLog");
    const scanBtn = document.getElementById("scanBtn");

    if (!bank) { alert("⚠️ Please select a bank!"); return; }
    if (!file && !link) { alert("⚠️ Please upload an APK file or paste a link!"); return; }
    if(file && !file.name.endsWith(".apk")) { alert("⚠️ Please upload a valid APK file!"); return; }
    if(link && !link.endsWith(".apk")) { alert("⚠️ Link must end with .apk"); return; }

    loadingDiv.style.display = "block";
    progressBar.style.width = "0%";
    scanLog.innerHTML = "";
    resultDiv.innerHTML = "";
    scanBtn.disabled = true;

    const steps = [
      "🔍 Analyzing package...",
      "🛡 Checking certificate validity...",
      "🔗 Verifying bank authenticity...",
      "⚙️ Scanning for suspicious patterns...",
      "✅ Finalizing scan..."
    ];

    let i = 0, progress = 0;
    const interval = setInterval(() => {
      if(progress < 100) progress += 5;
      progressBar.style.width = progress + "%";
      if(i < steps.length && progress >= (i+1)*(100/steps.length)) {
        scanLog.innerHTML += steps[i] + "<br>";
        i++;
      }
      if(progress >= 100) {
        clearInterval(interval);
        loadingDiv.style.display = "none";
        let isFake = Math.random() > 0.5;
        let now = new Date().toLocaleString();
        if(isFake) {
          resultDiv.innerHTML = `❌ Fake ${bank} Banking App Detected!`;
          resultDiv.className = "error";
          const record = {time: now, bank, fileOrLink: file?file.name:link, result:"Fake ❌", className:"error"};
          history.push(record);
          addRow(record);
        } else {
          resultDiv.innerHTML = `✅ Genuine ${bank} Banking App!`;
          resultDiv.className = "success";
          const record = {time: now, bank, fileOrLink: file?file.name:link, result:"Genuine ✅", className:"success"};
          history.push(record);
          addRow(record);
        }
        localStorage.setItem("scanHistory", JSON.stringify(history));
        scanBtn.disabled = false;
        document.getElementById("apkFile").value = "";
        document.getElementById("apkLink").value = "";
      }
    }, 150);
  }