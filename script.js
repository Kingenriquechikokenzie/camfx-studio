const imageInput = document.getElementById("imageInput");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const emptyState = document.getElementById("emptyState");
const imageStatus = document.getElementById("imageStatus");
const downloadBtn = document.getElementById("downloadBtn");
const resetBtn = document.getElementById("resetBtn");

const brightnessInput = document.getElementById("brightness");
const contrastInput = document.getElementById("contrast");
const saturationInput = document.getElementById("saturation");

const brightnessValue = document.getElementById("brightnessValue");
const contrastValue = document.getElementById("contrastValue");
const saturationValue = document.getElementById("saturationValue");

let originalImage = null;
let activeFilter = "normal";

const filterButtons = document.querySelectorAll(".filter-button");

// 1. Menangani gambar yang dipilih pengguna.
imageInput.addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Silakan pilih file gambar.");
        return;
    }

    const imageURL = URL.createObjectURL(file);
    const image = new Image();

    image.onload = function() {
        originalImage = image;

        canvas.width = image.width;
        canvas.height = image.height;

        emptyState.hidden = true;
        canvas.hidden = false;

        imageStatus.textContent = `${image.width} × ${image.height} pixels`;
        downloadBtn.disabled = false;
        resetBtn.disabled = false;

        applyEdits();
        URL.revokeObjectURL(imageURL);
    };

    image.onerror = function() {
        alert("Gambar tidak dapat dibuka.");
        URL.revokeObjectURL(imageURL);
    };

    image.src = imageURL;
});

// 2. Menggambar ulang gambar dan menerapkan pengaturan.
function applyEdits() {
    if (!originalImage) {
        return;
    }

    const brightness = Number(brightnessInput.value);
    const contrast = Number(contrastInput.value);
    const saturation = Number(saturationInput.value);

    // Canvas context memiliki filter bawaan seperti CSS.
    let filterText = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

    if (activeFilter === "grayscale") {
        filterText += " grayscale(100%)";
    } else if (activeFilter === "sepia") {
        filterText += " sepia(100%)";
    } else if (activeFilter === "vintage") {
        filterText += " sepia(55%) contrast(90%) saturate(75%)";
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = filterText;
    ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";

    brightnessValue.textContent = `${brightness}%`;
    contrastValue.textContent = `${contrast}%`;
    saturationValue.textContent = `${saturation}%`;
}

// 3. Mengganti filter ketika tombol diklik.
filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        activeFilter = button.dataset.filter;

        filterButtons.forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");
        applyEdits();
    });
});

// 4. Memperbarui gambar saat slider digeser.
brightnessInput.addEventListener("input", applyEdits);
contrastInput.addEventListener("input", applyEdits);
saturationInput.addEventListener("input", applyEdits);

// 5. Mengembalikan pengaturan ke kondisi awal.
resetBtn.addEventListener("click", function() {
    brightnessInput.value = 100;
    contrastInput.value = 100;
    saturationInput.value = 100;
    activeFilter = "normal";

    filterButtons.forEach(function(button) {
        button.classList.toggle("active", button.dataset.filter === "normal");
    });

    applyEdits();
});

// 6. Mengunduh hasil canvas sebagai gambar PNG.
downloadBtn.addEventListener("click", function() {
    if (!originalImage) {
        return;
    }

    const link = document.createElement("a");
    link.download = "camfx-edited.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});
