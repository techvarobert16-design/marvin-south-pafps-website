const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const leadEndpoint =
  "https://script.google.com/macros/s/AKfycbyhZCx4Wweq0Nx6Ak51lsTdqsqd8LLlAGsNX2Yy_q_BKWMV72kIJ2SWyHnY05vVFJnp/exec";
const maxArtworkBytes = 8 * 1024 * 1024;

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(String(reader.result)));
    reader.addEventListener("error", () => reject(new Error("Artwork file could not be read.")));
    reader.readAsDataURL(file);
  });

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const filterButtons = document.querySelectorAll("[data-filter]");
const productCards = document.querySelectorAll("[data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((chip) => {
      const active = chip === button;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-selected", String(active));
    });

    productCards.forEach((card) => {
      card.classList.toggle("is-hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

const processText = [
  "Send your product type, target quantity, size, material, and branding goals so we can recommend the right packaging path.",
  "Receive clear pricing, MOQ options, print requirements, and production timelines.",
  "Send your logo or artwork so the layout, colors, and packaging details can be refined before production.",
  "Once approved, your order moves into custom printing, packing, and quality checking.",
  "Finished packaging is packed securely and delivered to your location."
];

const processSteps = document.querySelectorAll("[data-step]");
const processDetail = document.querySelector("[data-process-detail]");

processSteps.forEach((step) => {
  step.addEventListener("click", () => {
    processSteps.forEach((item) => item.classList.remove("is-active"));
    step.classList.add("is-active");
    processDetail.textContent = processText[Number(step.dataset.step)];
  });
});

let testimonialIndex = 0;
const testimonialCards = document.querySelectorAll("[data-testimonial-card]");
const testimonialDots = document.querySelectorAll("[data-testimonial-dot]");
const proofSection = document.querySelector("#proof");
let isProofSectionVisible = false;

const pauseAllTestimonialVideos = () => {
  testimonialCards.forEach((card) => {
    const video = card.querySelector("video");

    if (video) {
      video.muted = true;
      video.pause();
    }
  });
};

const shouldPlayProofVideo = () => isProofSectionVisible && document.visibilityState === "visible";

const renderTestimonial = () => {
  const cardCount = testimonialCards.length;

  testimonialCards.forEach((card, index) => {
    const prevIndex = (testimonialIndex - 1 + cardCount) % cardCount;
    const nextIndex = (testimonialIndex + 1) % cardCount;
    const farPrevIndex = (testimonialIndex - 2 + cardCount) % cardCount;
    const farNextIndex = (testimonialIndex + 2) % cardCount;
    const edgePrevIndex = (testimonialIndex - 3 + cardCount) % cardCount;
    const edgeNextIndex = (testimonialIndex + 3) % cardCount;
    const video = card.querySelector("video");
    const isActive = index === testimonialIndex;

    card.classList.toggle("is-active", isActive);
    card.classList.toggle("is-prev", index === prevIndex);
    card.classList.toggle("is-next", index === nextIndex);
    card.classList.toggle("is-far-prev", index === farPrevIndex);
    card.classList.toggle("is-far-next", index === farNextIndex);
    card.classList.toggle("is-edge-prev", index === edgePrevIndex);
    card.classList.toggle("is-edge-next", index === edgeNextIndex);

    if (video) {
      if (isActive && shouldPlayProofVideo()) {
        video.muted = false;
        video.volume = 1;
        video.play().catch(() => {});
      } else {
        video.muted = true;
        video.pause();
        video.currentTime = 0;
      }
    }
  });

  testimonialDots.forEach((dot, index) => {
    dot.classList.toggle("is-active", index === testimonialIndex);
  });
};

document.querySelector("[data-testimonial-prev]").addEventListener("click", () => {
  testimonialIndex = (testimonialIndex - 1 + testimonialCards.length) % testimonialCards.length;
  renderTestimonial();
});

document.querySelector("[data-testimonial-next]").addEventListener("click", () => {
  testimonialIndex = (testimonialIndex + 1) % testimonialCards.length;
  renderTestimonial();
});

testimonialDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    testimonialIndex = Number(dot.dataset.testimonialDot);
    renderTestimonial();
  });
});

const syncProofPlayback = () => {
  if (!proofSection) return;

  const rect = proofSection.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const sectionIsCurrent =
    rect.top < viewportHeight * 0.58 && rect.bottom > viewportHeight * 0.42;

  if (sectionIsCurrent === isProofSectionVisible) {
    if (!sectionIsCurrent) pauseAllTestimonialVideos();
    return;
  }

  isProofSectionVisible = sectionIsCurrent;

  if (isProofSectionVisible) {
    renderTestimonial();
  } else {
    pauseAllTestimonialVideos();
  }
};

renderTestimonial();
syncProofPlayback();

window.addEventListener("scroll", syncProofPlayback, { passive: true });
window.addEventListener("resize", syncProofPlayback);

document.addEventListener("visibilitychange", () => {
  if (shouldPlayProofVideo()) {
    renderTestimonial();
  } else {
    pauseAllTestimonialVideos();
  }
});

const quoteForm = document.querySelector("[data-quote-form]");

if (quoteForm) {
  const quoteSteps = quoteForm.querySelectorAll("[data-quote-step]");
  const quoteStepLabels = quoteForm.querySelectorAll("[data-step-label]");
  const stepJumpButtons = quoteForm.querySelectorAll("[data-step-jump]");
  const currentStepText = quoteForm.querySelector("[data-current-step]");
  const progressBar = quoteForm.querySelector("[data-progress-bar]");
  const prevStepButton = quoteForm.querySelector("[data-prev-step]");
  const nextStepButton = quoteForm.querySelector("[data-next-step]");
  const submitQuoteButton = quoteForm.querySelector("[data-submit-quote]");
  const formMessage = quoteForm.querySelector("[data-form-message]");
  const productInput = quoteForm.querySelector("[data-product-input]");
  const productSelect = quoteForm.querySelector("[data-product-select]");
  const sizeInput = quoteForm.querySelector("[data-size-input]");
  const productOptionsTarget = quoteForm.querySelector("[data-product-options]");
  const fileInput = quoteForm.querySelector("[data-file-input]");
  const uploadZone = quoteForm.querySelector("[data-upload-zone]");
  const uploadProgress = quoteForm.querySelector("[data-upload-progress]");
  const filePreview = quoteForm.querySelector("[data-file-preview]");
  const summaryBusiness = quoteForm.querySelector("[data-summary-business]");
  const summaryProduct = quoteForm.querySelector("[data-summary-product]");
  const summaryProductLine = quoteForm.querySelector("[data-summary-product-line]");
  const summaryQuantity = quoteForm.querySelector("[data-summary-quantity]");
  const summaryFinish = quoteForm.querySelector("[data-summary-finish]");
  const estimate = quoteForm.querySelector("[data-estimate]");
  const quantityInput = quoteForm.querySelector("[data-quantity]");
  const budgetInput = quoteForm.querySelector("[data-budget]");
  let quoteStepIndex = 0;
  let maxQuoteStepIndex = 0;

  const productConfig = {
    "Coffee Cups": {
      sizes: ["Hot 4 oz (120 ml)", "Hot 6 oz (180 ml)", "Hot 8 oz (240 ml)", "Hot 12 oz (360 ml)", "Hot 16 oz (480 ml)", "Hot 20 oz (600 ml)", "Cold 12 oz (360 ml)", "Cold 16 oz (480 ml)", "Cold 22 oz (700 ml)", "Cold 24 oz (720 ml)"],
      options: ["Single wall", "Double wall", "Matte finish", "Gloss finish", "Custom logo print", "Full wrap print"]
    },
    "Milk Tea Cups": {
      sizes: ["12 oz (360 ml)", "16 oz (480 ml)", "22 oz (700 ml)", "24 oz (720 ml)"],
      options: ["PET cup", "PP cup", "Dome lid", "Flat lid", "Sealing film", "Printed cup"]
    },
    "Cup Lids": {
      sizes: ["Flat lid 80 mm", "Flat lid 90 mm", "Flat lid 95 mm", "Dome lid 90 mm", "Dome lid 95 mm", "Sip lid 80 mm", "Sip lid 90 mm"],
      options: ["Black lid", "White lid", "Clear lid", "Eco-friendly lid"]
    },
    "Paper Bags": {
      sizes: ["Small — 18 × 8 × 22 cm", "Medium — 25 × 11 × 32 cm", "Large — 32 × 12 × 41 cm"],
      options: ["Kraft brown", "White kraft", "Matte laminated", "Rope handle", "Twisted handle", "Flat handle"]
    },
    "Greaseproof Paper": {
      sizes: ["20 × 30 cm", "25 × 35 cm", "30 × 40 cm", "40 × 60 cm"],
      options: ["28 gsm", "35 gsm", "40 gsm", "Soy ink", "Wax coated", "PE coated"]
    },
    "Food Packaging": {
      sizes: ["Burger box — 12 × 12 × 10 cm", "Meal box — 750 ml", "Meal box — 1000 ml", "Meal box — 1200 ml"],
      options: ["Kraft", "White paper", "Microwave-safe", "Eco-friendly", "Window type"]
    },
    "Ramen Bowls": {
      sizes: ["500 ml", "750 ml", "1000 ml"],
      options: ["PP plastic lid", "Kraft lid"]
    },
    "Paper Bowls": {
      sizes: ["8 oz", "12 oz", "16 oz", "26 oz", "32 oz"],
      options: ["Kraft bowl", "White paper bowl", "Printed bowl", "Lid compatible"]
    },
    "Stickers & Labels": {
      sizes: ["2 × 2 inch", "3 × 3 inch", "4 × 6 inch"],
      options: ["Matte", "Glossy", "Waterproof", "Transparent"]
    },
    Straws: {
      sizes: ["Coffee straw — 6 mm diameter", "Milk tea straw — 12 mm diameter / 21 cm length"],
      options: ["Paper straw", "Biodegradable straw", "Black", "White", "Clear"]
    }
  };

  const updateQuoteSummary = () => {
    const data = new FormData(quoteForm);
    const product = productInput.value || "Packaging system";
    const size = sizeInput.value;
    const quantity = Number(quantityInput.value || 0);

    summaryBusiness.textContent = data.get("business") || "Not set";
    summaryProduct.textContent = product;
    summaryProductLine.textContent = size || productInput.value || "Select product";
    summaryQuantity.textContent = quantity ? quantity.toLocaleString() : "Pending";
    summaryFinish.textContent = productInput.value && sizeInput.value ? "Ready for artwork" : "Standard quote";

    if (!quantity || !productInput.value) {
      estimate.textContent = "Configure order";
      return;
    }

    const base = productInput.value.includes("Sticker") ? 3 : productInput.value.includes("Bag") ? 18 : 11;
    const low = Math.max(3500, Math.round(quantity * base * 0.85));
    const high = Math.max(6500, Math.round(quantity * base * 1.28));
    estimate.textContent = `₱${low.toLocaleString()} - ₱${high.toLocaleString()}`;

    if (budgetInput.value) {
      estimate.textContent += ` / ${budgetInput.value}`;
    }
  };

  const renderProductSelection = (product) => {
    const config = productConfig[product];

    if (!config) {
      sizeInput.value = "";
      sizeInput.disabled = true;
      sizeInput.innerHTML = '<option value="">Choose product first</option>';
      productOptionsTarget.innerHTML = "<p>Select a product category to view the correct size and specification choices.</p>";
      return;
    }

    sizeInput.value = "";
    sizeInput.disabled = false;
    sizeInput.innerHTML = [
      '<option value="">Select size or specification</option>',
      ...config.sizes.map((size) => `<option value="${size}">${size}</option>`)
    ].join("");
    productOptionsTarget.innerHTML = `
      <p>Available options for ${product}: ${config.options.join(", ")}.</p>
    `;
  };

  const setQuoteStep = (nextIndex) => {
    quoteStepIndex = Math.max(0, Math.min(nextIndex, quoteSteps.length - 1));
    maxQuoteStepIndex = Math.max(maxQuoteStepIndex, quoteStepIndex);

    quoteSteps.forEach((step, index) => {
      step.classList.toggle("is-active", index === quoteStepIndex);
    });

    quoteStepLabels.forEach((label, index) => {
      label.classList.toggle("is-active", index === quoteStepIndex);
      label.classList.toggle("is-complete", index < quoteStepIndex);
      label.classList.toggle("is-clickable", index <= maxQuoteStepIndex);
    });

    currentStepText.textContent = String(quoteStepIndex + 1);
    progressBar.style.width = `${((quoteStepIndex + 1) / quoteSteps.length) * 100}%`;
    prevStepButton.disabled = quoteStepIndex === 0;
    nextStepButton.classList.toggle("is-hidden", quoteStepIndex === quoteSteps.length - 1);
    submitQuoteButton.classList.toggle("is-hidden", quoteStepIndex !== quoteSteps.length - 1);
    formMessage.textContent = "";
  };

  const validateQuoteStep = () => {
    const step = quoteSteps[quoteStepIndex];
    let valid = true;

    step.querySelectorAll(".is-invalid").forEach((element) => element.classList.remove("is-invalid"));

    step.querySelectorAll("input[required], select[required], textarea[required]").forEach((field) => {
      if (!field.checkValidity()) {
        field.closest(".float-field, .select-stack")?.classList.add("is-invalid");
        valid = false;
      }
    });

    if (quoteStepIndex === 1 && !sizeInput.value) {
      sizeInput.closest(".select-stack")?.classList.add("is-invalid");
      valid = false;
    }

    if (!valid) {
      formMessage.textContent = "Please complete the highlighted fields before continuing.";
    }

    return valid;
  };

  productSelect.addEventListener("change", () => {
    productSelect.closest(".select-stack")?.classList.remove("is-invalid");
    sizeInput.closest(".select-stack")?.classList.remove("is-invalid");
    renderProductSelection(productSelect.value);
    updateQuoteSummary();
  });

  sizeInput.addEventListener("change", () => {
    sizeInput.closest(".select-stack")?.classList.remove("is-invalid");
    updateQuoteSummary();
  });

  quoteForm.addEventListener("input", updateQuoteSummary);
  quoteForm.addEventListener("change", updateQuoteSummary);

  nextStepButton.addEventListener("click", () => {
    if (validateQuoteStep()) setQuoteStep(quoteStepIndex + 1);
  });

  prevStepButton.addEventListener("click", () => setQuoteStep(quoteStepIndex - 1));

  stepJumpButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetStep = Number(button.dataset.stepJump);

      if (targetStep <= maxQuoteStepIndex) {
        setQuoteStep(targetStep);
        return;
      }

      if (targetStep === quoteStepIndex + 1 && validateQuoteStep()) {
        setQuoteStep(targetStep);
      }
    });
  });

  const handleFiles = (files) => {
    const [file] = files;
    if (!file) return;

    uploadProgress.style.width = "100%";
    filePreview.innerHTML = `
      <div class="file-pill">
        <span>${file.name}</span>
        <button type="button" data-remove-file>Remove</button>
      </div>
    `;

    filePreview.querySelector("[data-remove-file]").addEventListener("click", () => {
      fileInput.value = "";
      uploadProgress.style.width = "0";
      filePreview.innerHTML = "";
    });
  };

  fileInput.addEventListener("change", () => handleFiles(fileInput.files));

  ["dragenter", "dragover"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.remove("is-dragover");
    });
  });

  uploadZone.addEventListener("drop", (event) => handleFiles(event.dataTransfer.files));

  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!validateQuoteStep()) return;

    const data = new FormData(quoteForm);
    const name = data.get("name") || "there";
    const payload = new URLSearchParams();

    data.forEach((value, key) => {
      if (typeof value === "string") payload.set(key, value);
    });

    submitQuoteButton.disabled = true;
    submitQuoteButton.textContent = "Sending Request...";
    formMessage.textContent = "Sending your quote request...";

    try {
      const artwork = fileInput.files[0];

      if (artwork) {
        if (artwork.size > maxArtworkBytes) {
          throw new Error("Artwork file is larger than 8 MB.");
        }

        const artworkDataUrl = await readFileAsDataUrl(artwork);
        payload.set("artworkName", artwork.name);
        payload.set("artworkMimeType", artwork.type || "application/octet-stream");
        payload.set("artworkData", artworkDataUrl.split(",")[1] || "");
      }

      await fetch(leadEndpoint, {
        method: "POST",
        mode: "no-cors",
        body: payload
      });

      formMessage.textContent =
        `Thanks, ${name}. Your quote request has been sent to South Pafps.`;
    } catch (error) {
      formMessage.textContent = error.message ||
        "We could not send your quote request. Please try again or call us for assistance.";
    } finally {
      submitQuoteButton.disabled = false;
      submitQuoteButton.textContent = "Request Custom Quote";
    }
  });

  renderProductSelection(productSelect.value);
  setQuoteStep(0);
  updateQuoteSummary();
}

const parallaxStage = document.querySelector("[data-parallax]");

if (parallaxStage && window.matchMedia("(pointer: fine)").matches) {
  const product = parallaxStage.querySelector(".hero-main-image");
  const type = parallaxStage.querySelector(".showcase-type");

  parallaxStage.addEventListener("pointermove", (event) => {
    const rect = parallaxStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    product.style.transform = `translate(${x * 10}px, ${y * 8}px) scale(1.025)`;
    type.style.transform = `translate(${x * -8}px, ${y * -6}px)`;
  });

  parallaxStage.addEventListener("pointerleave", () => {
    product.style.transform = "";
    type.style.transform = "";
  });
}
