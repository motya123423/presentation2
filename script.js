const slides = Array.from(document.querySelectorAll(".slide"));
const prevButton = document.getElementById("btn-prev");
const nextButton = document.getElementById("btn-next");
const counter = document.getElementById("slide-counter");
const presentation = document.querySelector(".presentation");

const animationClasses = [
  "animate__animated",
  "animate__slideInRight",
  "animate__fadeInUp",
  "animate__fadeIn",
  "animate__zoomIn",
  "animate__shakeX",
];

const containerAnimations = new Set([
  "animate__zoomIn",
  "animate__shakeX",
  "animate__fadeIn",
]);

let currentIndex = 0;
let touchStartX = null;
let touchStartY = null;

const formatNumber = (number) => String(number).padStart(2, "0");

const clearAnimation = (element) => {
  element.classList.remove(...animationClasses);
  element.style.animationDelay = "";
};

const resetSlideAnimation = (slide) => {
  const content = slide.querySelector(".slide-content");
  if (!content) return;

  clearAnimation(content);
  content.style.removeProperty("--animate-duration");

  Array.from(content.children).forEach((child) => clearAnimation(child));
};

const animateSlide = (slide) => {
  const content = slide.querySelector(".slide-content");
  if (!content) return;

  const animation = slide.dataset.animation || "animate__fadeInUp";
  content.style.setProperty("--animate-duration", "0.8s");

  void content.offsetWidth;

  if (containerAnimations.has(animation)) {
    if (animation === "animate__shakeX") {
      content.style.setProperty("--animate-duration", "0.9s");
    }

    content.classList.add("animate__animated", animation);
    return;
  }

  Array.from(content.children).forEach((child, index) => {
    child.style.animationDelay = `${0.06 + index * 0.12}s`;
    child.classList.add("animate__animated", animation);
  });
};

const showSlide = (index) => {
  if (slides.length === 0) return;

  currentIndex = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    resetSlideAnimation(slide);
    const isActive = slideIndex === currentIndex;
    slide.classList.toggle("active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  animateSlide(slides[currentIndex]);
  counter.textContent = `${formatNumber(currentIndex + 1)} / ${formatNumber(slides.length)}`;
};

nextButton.addEventListener("click", () => showSlide(currentIndex + 1));
prevButton.addEventListener("click", () => showSlide(currentIndex - 1));

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "PageDown") {
    event.preventDefault();
    showSlide(currentIndex + 1);
  }

  if (event.key === "ArrowLeft" || event.key === "PageUp") {
    event.preventDefault();
    showSlide(currentIndex - 1);
  }
});

presentation.addEventListener(
  "touchstart",
  (event) => {
    const touch = event.changedTouches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  },
  { passive: true }
);

presentation.addEventListener(
  "touchend",
  (event) => {
    if (touchStartX === null || touchStartY === null) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;

    touchStartX = null;
    touchStartY = null;

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    showSlide(currentIndex + (deltaX < 0 ? 1 : -1));
  },
  { passive: true }
);

window.presentationControls = {
  next: () => showSlide(currentIndex + 1),
  prev: () => showSlide(currentIndex - 1),
  start: () => showSlide(0),
};

showSlide(0);
