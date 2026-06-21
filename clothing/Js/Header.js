// افکت منحصر به فرد: تاریکی مطلق تا طلوع طلایی - نسخه ساده و کاربردی
(function () {
  "use strict";

  const config = {
    revealRadius: 150,
    interactionDelay: 2000,
    completeRevealDelay: 5000,
    mobileBreakpoint: 992,
  };

  // عناصر مورد نیاز
  const heroSection = document.querySelector(".lux-hero");
  const heroOverlay = document.querySelector(".hero-overlay");
  const body = document.body;

  if (!heroSection || !heroOverlay) {
    console.error("Main elements not found");
    return;
  }

  // ایجاد عناصر افکت
  const lightReveal = document.createElement("div");
  lightReveal.className = "light-reveal";
  heroSection.appendChild(lightReveal);

  const godRay = document.createElement("div");
  godRay.className = "god-ray";
  heroSection.appendChild(godRay);

  // متغیرهای وضعیت
  let isDesktop = window.innerWidth > config.mobileBreakpoint;
  let mouseX = 0,
    mouseY = 0;
  let isInteracting = false;
  let isSunriseComplete = false;

  // تابع چک کردن دسکتاپ
  function isDesktopDevice() {
    return (
      window.innerWidth > config.mobileBreakpoint &&
      window.matchMedia("(hover: hover)").matches
    );
  }

  // تبدیل مختصات موس به درصد
  function updateMousePosition(e) {
    const rect = heroSection.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * 100;
    mouseY = ((e.clientY - rect.top) / rect.height) * 100;

    // بروزرسانی CSS متغیرها برای افکت نور
    heroSection.style.setProperty("--mouse-x", mouseX + "%");
    heroSection.style.setProperty("--mouse-y", mouseY + "%");
  }

  // نمایش تصاویر گوشه‌ای با افکت‌های خاص
  function showCornerImages() {
    console.log("Showing corner images...");
    const cornerImages = document.querySelectorAll(".corner-image");

    cornerImages.forEach((image, index) => {
      setTimeout(() => {
        console.log("Showing image", index + 1);
        image.classList.add("show");

        // افکت پالس برای هر تصویر
        setTimeout(() => {
          createImagePulse(image);
        }, 500);
      }, index * 400); // تاخیر متوالی برای هر تصویر
    });
  }

  // ایجاد افکت پالس برای تصاویر
  function createImagePulse(imageElement) {
    const pulse = document.createElement("div");
    const rect = imageElement.getBoundingClientRect();

    pulse.style.cssText = `
            position: absolute;
            top: ${rect.top + rect.height / 2}px;
            left: ${rect.left + rect.width / 2}px;
            width: 20px;
            height: 20px;
            background: radial-gradient(circle, rgba(212, 175, 55, 0.8) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: imagePulse 1.5s ease-out;
            pointer-events: none;
            z-index: 15;
        `;

    document.body.appendChild(pulse);

    setTimeout(() => pulse.remove(), 1500);
  }

  // ایجاد افکت پالس نهایی
  function createPulseEffect() {
    const pulse = document.createElement("div");
    pulse.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 100px;
            height: 100px;
            background: radial-gradient(circle, rgba(212, 175, 55, 0.8) 0%, transparent 70%);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            animation: finalPulse 2s ease-out;
            pointer-events: none;
            z-index: 100;
        `;
    heroSection.appendChild(pulse);

    setTimeout(() => pulse.remove(), 2000);
  }

  // افکت کامل طلوع خورشید
  function completeReveal() {
    if (isInteracting) return;
    isInteracting = true;
    isSunriseComplete = true;

    console.log("Starting complete reveal...");

    // نمایش کامل متن با افکت طلوع
    heroOverlay.querySelector("h1").classList.add("sunrise");
    heroOverlay.querySelector("p").classList.add("sunrise");
    godRay.classList.add("active");

    // نمایش تصاویر گوشه‌ای با تاخیر
    setTimeout(() => {
      showCornerImages();
    }, 1500);

    // حذف ماسک تاریکی به تدریج
    setTimeout(() => {
      lightReveal.style.opacity = "0";
      lightReveal.style.transition = "opacity 3s ease";

      // نمایش کامل صفحه
      setTimeout(() => {
        lightReveal.style.display = "none";
        heroSection.style.background =
          "linear-gradient(135deg, #000 0%, #1a1a1a 50%, #2a1a0a 100%)";

        // افکت نهایی: پالس طلایی
        createPulseEffect();
      }, 3000);
    }, 2000);
  }

  // پیام تشویق برای کشف بیشتر
  function showExplorationMessage() {
    const message = document.createElement("div");
    message.className = "exploration-message";
    message.innerHTML = `
            <div style="
                position: absolute;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                color: rgba(212, 175, 55, 0.8);
                font-size: 14px;
                text-align: center;
                opacity: 0;
                transition: opacity 1s ease;
                pointer-events: none;
                z-index: 50;
            ">
                برای کشف راز RoseLux، به اطراف حرکت کنید...<br>
                <small style="font-size: 11px; opacity: 0.7;">حرکت موس خود را ادامه دهید</small>
            </div>
        `;
    heroSection.appendChild(message);

    setTimeout(() => {
      message.querySelector("div").style.opacity = "1";
    }, 1000);

    // حذف پیام بعد از شروع تعامل
    setTimeout(() => {
      message.style.opacity = "0";
      setTimeout(() => message.remove(), 1000);
    }, 5000);
  }

  // CSS انیمیشن‌ها
  const style = document.createElement("style");
  style.textContent = `
        @keyframes finalPulse {
            0% {
                transform: translate(-50%, -50%) scale(0);
                opacity: 1;
            }
            100% {
                transform: translate(-50%, -50%) scale(10);
                opacity: 0;
            }
        }
        
        @keyframes imagePulse {
            0% {
                transform: translate(-50%, -50%) scale(0);
                opacity: 1;
            }
            50% {
                transform: translate(-50%, -50%) scale(3);
                opacity: 0.6;
            }
            100% {
                transform: translate(-50%, -50%) scale(6);
                opacity: 0;
            }
        }
    `;
  document.head.appendChild(style);

  // Initialize
  if (isDesktopDevice()) {
    console.log("Desktop device detected, starting interactive mode...");
    // شروع افکت نور محدود
    lightReveal.classList.add("active");

    // نمایش پیام تشویق
    setTimeout(showExplorationMessage, 2000);

    // شروع ردیابی موس
    heroSection.addEventListener("mousemove", updateMousePosition);

    // طلوع خودکار بعد از زمان مشخص
    setTimeout(() => {
      if (!isInteracting) {
        console.log("Auto-triggering sunrise...");
        completeReveal();
      }
    }, config.completeRevealDelay);
  } else {
    console.log("Mobile device detected, showing simple sunrise...");
    // در موبایل، فقط افکت ساده نمایش بده
    setTimeout(() => {
      heroOverlay.querySelector("h1").classList.add("sunrise");
      heroOverlay.querySelector("p").classList.add("sunrise");
      lightReveal.style.display = "none";
      godRay.classList.add("active");

      // نمایش تصاویر در موبایل
      setTimeout(() => {
        showCornerImages();
      }, 1000);
    }, 1000);
  }

  // مدیریت تغییر سایز صفحه
  window.addEventListener("resize", function () {
    isDesktop = isDesktopDevice();
    if (!isDesktop) {
      lightReveal.style.display = "none";
      godRay.style.display = "none";
    }
  });
})();
