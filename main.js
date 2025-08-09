let editMode = false;
let selectedRow = null;
let editIndex = null;
let total = 0;

// تعریف تابع‌ها به‌صورت جهانی

function newPacking() {
  const tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";
  initEmptyRows();
  total = 0;
  document.getElementById("totalVolume").textContent = "0";

  // پاک کردن مقدار فیلد عنوان لیست
  const listTitleInput = document.getElementById("listTitle");
  listTitleInput.value = "";

  // پاک کردن نمایش عنوان
  const titleDisplay = document.getElementById("titleDisplay");
  if (titleDisplay) titleDisplay.textContent = "";

  // ریست کردن فرم (تمام فیلدها)
  document.getElementById("packingForm").reset();

  // دوباره مطمئن شو که عنوان خالی هست بعد از reset
  listTitleInput.value = "";

  // پنهان کردن پیام حالت ویرایش
  document.getElementById("editMessage").style.display = "none";

  // حذف حالت انتخاب ردیف و حالت ویرایش
  disableEditMode();

  console.log("newPacking function called");
}



function loadPacking() {
  const title = prompt("عنوان پکینگ برای بارگذاری:");
  if (!title) return;
  const saved = localStorage.getItem("paksaz-" + title);
  if (!saved) return alert("پکینگی با این عنوان ذخیره نشده.");
  const data = JSON.parse(saved);
  const tableBody = document.getElementById("tableBody");
  document.getElementById("listTitle").value = data.title;
  tableBody.innerHTML = data.table;
  document.getElementById("totalVolume").textContent = data.total;
  total = +data.total;
}

function savePacking() {
  const title = document.getElementById("listTitle").value;
  if (!title.trim()) {
    alert("عنوان لیست را وارد کنید.");
    return;
  }
  const tableBody = document.getElementById("tableBody");
  const table = tableBody.innerHTML;
  const totalVal = document.getElementById("totalVolume").textContent;
  const data = { title, table, total: totalVal };
  localStorage.setItem("paksaz-" + title, JSON.stringify(data));
  alert("✅ ذخیره شد.");
}

function saveJPEG() {
  addWatermark();
  enlargeFontTemporarily();
  const outputArea = document.getElementById("outputArea");
  html2canvas(outputArea, { 
    scale: 2, 
    useCORS: true, 
    allowTaint: true, 
    backgroundColor: "#ffffff",
    logging: true 
  }).then(canvas => {
    try {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/jpeg", 0.8);
      a.download = "paksaz.jpg";
      a.click();
    } catch (error) {
      console.error("Error saving JPEG:", error);
      alert("خطا در ذخیره‌سازی JPEG: " + error.message);
    }
    removeWatermark();
    restoreFont();
  }).catch(error => {
    console.error("Error rendering canvas for JPEG:", error);
    alert("خطا در رندرینگ برای JPEG: " + error.message);
    removeWatermark();
    restoreFont();
  });
}

function savePDF() {
  addWatermark();
  const output = document.getElementById("outputArea");
  output.classList.add("export-large-font"); // اضافه کردن کلاس بزرگ‌نمایی

  html2canvas(output, { 
    scale: 2, 
    useCORS: true, 
    allowTaint: true, 
    backgroundColor: "#ffffff",
    logging: true 
  }).then(canvas => {
    try {
      const { jsPDF } = window.jspdf;
      const imgData = canvas.toDataURL("image/jpeg", 0.8);
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pageWidth - 10; 
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      let finalHeight = imgHeight;
      let finalWidth = imgWidth;
      if (imgHeight > pageHeight - 20) { 
        finalHeight = pageHeight - 20;
        finalWidth = (imgProps.width * finalHeight) / imgProps.height;
      }

      pdf.addImage(imgData, "JPEG", 5, 10, finalWidth, finalHeight);
      pdf.save("paksaz.pdf");
    } catch (error) {
      console.error("Error saving PDF:", error);
      alert("خطا در ذخیره‌سازی PDF: " + error.message);
    }
    removeWatermark();
    output.classList.remove("export-large-font"); // حذف کلاس پس از ذخیره
  }).catch(error => {
    console.error("Error rendering canvas for PDF:", error);
    alert("خطا در رندرینگ برای PDF: " + error.message);
    removeWatermark();
    output.classList.remove("export-large-font");
  });
}



function enableEditMode() {
  editMode = true;
  document.getElementById("editMessage").style.display = "block";
  document.getElementById("deleteBtn").style.display = "none";
  document.getElementById("moveBtn").style.display = "none";
}

function disableEditMode() {
  editMode = false;
  if (selectedRow) {
    selectedRow.classList.remove("selected-row");
    selectedRow = null;
  }
  editIndex = null;
  document.getElementById("deleteBtn").style.display = "none";
  document.getElementById("moveBtn").style.display = "none";
  document.getElementById("packingForm").reset();
  document.getElementById("editMessage").style.display = "none";
}

function moveRowToPosition() {
  const tableBody = document.getElementById("tableBody");
  if (!editMode || editIndex === null) {
    alert("لطفاً ابتدا حالت ویرایش را فعال کرده و یک ردیف را انتخاب کنید.");
    return;
  }
  const targetPosition = prompt("شماره ردیف مقصد را وارد کنید (1 تا " + tableBody.children.length + "):");
  const targetIndex = parseInt(targetPosition) - 1;
  if (isNaN(targetIndex) || targetIndex < 0 || targetIndex >= tableBody.children.length) {
    alert("شماره ردیف نامعتبر است.");
    return;
  }
  const row = tableBody.children[editIndex];
  tableBody.insertBefore(row, tableBody.children[targetIndex]);
  editIndex = null;
  if (selectedRow) {
    selectedRow.classList.remove("selected-row");
    selectedRow = null;
  }
  document.getElementById("deleteBtn").style.display = "none";
  document.getElementById("moveBtn").style.display = "none";
  document.getElementById("packingForm").reset();
  disableEditMode();
}

function deleteRow() {
  const tableBody = document.getElementById("tableBody");
  if (editIndex !== null) {
    if (selectedRow) {
      selectedRow.classList.remove("selected-row");
      selectedRow = null;
    }
    tableBody.children[editIndex].remove();
    editIndex = null;
    document.getElementById("packingForm").reset();
    document.getElementById("deleteBtn").style.display = "none";
    document.getElementById("moveBtn").style.display = "none";
    disableEditMode();
    while (tableBody.children.length < 10) {
      const emptyTr = document.createElement("tr");
      emptyTr.innerHTML = "<td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td>";
      tableBody.appendChild(emptyTr);
    }
  }
}

function initEmptyRows() {
  const tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td>";
    tableBody.appendChild(tr);
  }
}

function enlargeFontTemporarily() {
  const output = document.getElementById("outputArea");
  if (output) output.classList.add("export-large-font");
}

function restoreFont() {
  const output = document.getElementById("outputArea");
  if (output) output.classList.remove("export-large-font");
}

function appendRow(volume, count, length, width, height, isBundle = false) {
  const tableBody = document.getElementById("tableBody");
  const tr = document.createElement("tr");
  tr.classList.add("filled");
  const rowNumber = isBundle ? '"' : tableBody.querySelectorAll("tr.filled").length + 1;
  tr.innerHTML = `<td>${volume}</td><td>${count}</td><td>${length}</td><td>${width}</td><td>${height}</td><td>${rowNumber}</td>`;
  tr.onclick = () => {
    if (editMode) {
      if (selectedRow) selectedRow.classList.remove("selected-row");
      selectedRow = tr;
      tr.classList.add("selected-row");
      document.getElementById("height").value = height;
      document.getElementById("width").value = width;
      document.getElementById("length").value = length;
      document.getElementById("count").value = count;
      document.getElementById("isBundle").checked = rowNumber === '"';
      editIndex = [...tableBody.children].indexOf(tr);
      document.getElementById("deleteBtn").style.display = "inline-block";
      document.getElementById("moveBtn").style.display = "inline-block";
    }
  };

  const emptyRowIndex = [...tableBody.children].findIndex(tr => {
    const firstCell = tr.cells[0];
    return firstCell && (firstCell.textContent.trim() === "" || firstCell.textContent.trim() === "\u00A0");
  });

  if (emptyRowIndex !== -1) {
    tableBody.replaceChild(tr, tableBody.children[emptyRowIndex]);
  } else {
    tableBody.appendChild(tr);
  }

  // اطمینان از اینکه جدول حداقل ۱۰ ردیف دارد
  while (tableBody.children.length < 10) {
    const emptyTr = document.createElement("tr");
    emptyTr.innerHTML = "<td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td>";
    tableBody.appendChild(emptyTr);
  }
}

function addWatermark() {
  const watermark = document.createElement("div");
  watermark.id = "watermark";
  watermark.textContent = "پــک ســاز";
  watermark.style.position = "absolute";
  watermark.style.top = "65%";
  watermark.style.left = "50%";
  watermark.style.transform = "translate(-50%, -50%) rotate(-30deg)";
  watermark.style.fontSize = "80px";
  watermark.style.fontFamily = "Vazirmatn-ExtraBold";
  watermark.style.color = "rgba(30,78,47,0.05)";
  watermark.style.pointerEvents = "none";
  watermark.style.zIndex = "0";
  document.getElementById("outputArea").appendChild(watermark);
}

function removeWatermark() {
  const wm = document.getElementById("watermark");
  if (wm) wm.remove();
}

document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.getElementById("tableBody");
  if (!tableBody) {
   console.error("tableBody element not found!");
    return;
}
     function closeMenu() {
    const menu = document.getElementById("sideMenu");
    if (menu && menu.classList.contains("show")) {
      menu.classList.remove("show");
    }
  }

  document.querySelectorAll("#sideMenu span").forEach(item => {
    item.addEventListener("click", () => {
      closeMenu();
    });
  });
  

  const menuIcon = document.querySelector(".menu-icon");
  if (menuIcon) {
    menuIcon.addEventListener("click", toggleMenu);
  } else {
    console.error("menu-icon element not found!");
  }

  function toggleMenu() {
    const menu = document.getElementById("sideMenu");
    if (menu) menu.classList.toggle("show");
    else console.error("sideMenu element not found!");
  }

  function closeMenuOnOutsideClick(e) {
    const menu = document.getElementById("sideMenu");
    const icon = document.querySelector(".menu-icon");
    if (menu && icon && !menu.contains(e.target) && !icon.contains(e.target) && menu.classList.contains("show")) {
      menu.classList.remove("show");
    }
  }

  window.addEventListener("click", closeMenuOnOutsideClick);
  window.addEventListener("touchstart", closeMenuOnOutsideClick);

  document.getElementById("setTitleBtn").addEventListener("click", () => {
    const title = document.getElementById("listTitle").value.trim();
    if (!title) {
      alert("لطفاً عنوان لیست را وارد کنید.");
      return;
    }
    let titleDisplay = document.getElementById("titleDisplay");
    if (!titleDisplay) {
      titleDisplay = document.createElement("div");
      titleDisplay.id = "titleDisplay";
      titleDisplay.style.textAlign = "center";
      titleDisplay.style.fontWeight = "bold";
      titleDisplay.style.fontSize = "18px";
      titleDisplay.style.marginBottom = "10px";
      document.getElementById("outputArea").prepend(titleDisplay);
    }
    titleDisplay.textContent = title;
  });

  document.getElementById("packingForm").onsubmit = function(e) {
    e.preventDefault();
    const h = +document.getElementById("height").value;
    const w = +document.getElementById("width").value;
    const l = +document.getElementById("length").value;
    const c = +document.getElementById("count").value;
    const isBundle = document.getElementById("isBundle").checked;

    if (isNaN(h) || isNaN(w) || isNaN(l) || isNaN(c) || h <= 0 || w <= 0 || l <= 0 || c <= 0) {
      alert("مقادیر معتبر وارد کنید.");
      return;
    }

    const v = ((h * w * l * c) / 10000).toFixed(2);
    total += +v;
    document.getElementById("totalVolume").textContent = total.toFixed(2);

    if (editIndex !== null) {
      tableBody.children[editIndex].remove();
      editIndex = null;
    }

    appendRow(v, c, l, w, h, isBundle);
    this.reset();
    document.getElementById("deleteBtn").style.display = "none";
    document.getElementById("moveBtn").style.display = "none";
    disableEditMode();
  };

  initEmptyRows(); // فراخوانی اولیه
});
