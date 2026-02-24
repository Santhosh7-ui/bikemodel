document.addEventListener('DOMContentLoaded', () => {
    // FAQ Accordion Interactivity
    const accordions = document.querySelectorAll('.faq-accordion');
    accordions.forEach(acc => {
        acc.addEventListener('click', function () {
            this.classList.toggle('active');
            const arrow = this.querySelector('.arrow');
            if (arrow) {
                arrow.style.transform = this.classList.contains('active') ? 'rotate(90deg)' : 'rotate(0deg)';
            }
        });
    });

    // --- Dynamic 3D Carousel & Image Upload Logic ---

    // Initial default image (matching the original design)
    const initialImages = [
        "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?q=80&w=1400&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1576435728678-68ce016b3e1e?q=80&w=800&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?q=80&w=800&auto=format&fit=crop"
    ];

    let carouselImages = [...initialImages];
    let currentIndex = 0;

    // Read from session storage (populated by upload.html)
    if (sessionStorage.getItem('sc_images')) {
        try {
            const uploadedImages = JSON.parse(sessionStorage.getItem('sc_images'));
            if (uploadedImages && uploadedImages.length > 0) {
                carouselImages = uploadedImages;
            }
        } catch (e) {
            console.error("Failed to parse session storage images");
        }
    }

    const container = document.getElementById('carousel-container');
    const heroSection = document.getElementById('hero-section');
    const fileInput = document.getElementById('image-upload');
    const nextBtn = document.getElementById('next-bike-btn');
    const prevBtn = document.getElementById('prev-bike-btn');
    const spinner = document.getElementById('thief-spinner');
    const nextIcon = document.getElementById('next-icon');

    // Initialize ColorThief
    const colorThief = new ColorThief();

    // Render the initial carousel state
    renderCarousel();

    // Update dynamic text if elements exist
    const bgText = document.getElementById('dynamic-bg-text');
    const fgText = document.getElementById('dynamic-fg-text');
    if (bgText) bgText.innerText = (sessionStorage.getItem('sc_primary') || 'DRONE').toUpperCase();
    if (fgText) fgText.innerText = (sessionStorage.getItem('sc_secondary') || 'MINI').toUpperCase();

    // Event Listeners for Navigation
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (carouselImages.length > 1) {
                currentIndex = (currentIndex + 1) % carouselImages.length;
                updateCarouselView();
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (carouselImages.length > 1) {
                currentIndex = (currentIndex - 1 + carouselImages.length) % carouselImages.length;
                updateCarouselView();
            }
        });
    }

    // Handle Image Upload
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            // Show loading state on button while processing
            if (spinner) spinner.classList.remove('hidden');
            if (nextIcon) nextIcon.classList.add('hidden');

            const reader = new FileReader();
            reader.onload = (event) => {
                const imgDataUrl = event.target.result;
                // Add the new image directly after the current index so it shows up next
                carouselImages.splice(currentIndex + 1, 0, imgDataUrl);

                // Immediately switch to the new image
                currentIndex = currentIndex + 1;

                renderCarousel(); // Re-render DOM nodes

                // Reset file input so the same file can be selected again if needed
                fileInput.value = '';

                // Hide spinner
                setTimeout(() => {
                    if (spinner) spinner.classList.add('hidden');
                    if (nextIcon) nextIcon.classList.remove('hidden');
                }, 500);
            };
            reader.readAsDataURL(file);
        });
    }

    // Function to completely rebuild the carousel DOM based on state
    function renderCarousel() {
        container.innerHTML = ''; // Clear container

        carouselImages.forEach((src, index) => {
            const imgEl = document.createElement('img');
            imgEl.src = src;
            imgEl.alt = "Bicycle Image";
            // Important for ColorThief to work with external URLs if they support CORS
            imgEl.crossOrigin = "Anonymous";

            // Base classes for absolute positioning and transitions
            // Switched from object-cover and rounded box styles to clean object-contain
            imgEl.className = "absolute top-1/2 left-1/2 -mt-24 sm:-mt-0 w-full max-w-2xl object-contain drop-shadow-2xl transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] transform-gpu";

            // We need to wait for the image to load to extract its color
            imgEl.onload = () => {
                // If this is the newly active image, extract and apply its color
                if (index === currentIndex) {
                    applyDominantColor(imgEl);
                }
            };

            container.appendChild(imgEl);
        });

        // Apply classes to currently rendered elements
        updateCarouselView();
    }

    // Function to calculate and apply 3D positions based on current index
    function updateCarouselView() {
        const items = container.querySelectorAll('img');
        if (items.length === 0) return;

        items.forEach((item, index) => {
            // Remove all specific position classes first
            item.classList.remove('carousel-active', 'carousel-next', 'carousel-hidden-left', 'carousel-hidden-right');

            if (index === currentIndex) {
                // Front active image
                item.classList.add('carousel-active');

                // Ensure color updates if navigating to an already loaded image
                if (item.complete) {
                    applyDominantColor(item);
                }

            } else if (index === (currentIndex + 1) % carouselImages.length) {
                // Next image peeking from behind (queue)
                item.classList.add('carousel-next');
            } else if (index === (currentIndex - 1 + carouselImages.length) % carouselImages.length) {
                // Previous image moving off stage
                item.classList.add('carousel-hidden-left');
            } else {
                // Any other images remain hidden
                item.classList.add('carousel-hidden-right');
            }
        });
    }

    // Function to extract color using Color Thief and update `#hero-section`
    function applyDominantColor(imgEl) {
        try {
            // Extract the RGB array (e.g., [135, 206, 235])
            const color = colorThief.getColor(imgEl);
            if (color) {
                const rgbString = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;

                // Dynamically modify the body to match the image exactly!
                document.body.style.backgroundColor = rgbString;

                // Add an inline style to ensure tailwind's !important classes don't override 
                document.body.style.setProperty('background-color', rgbString, 'important');
            }
        } catch (error) {
            console.error("ColorThief couldn't process image (likely CORS):", error);
            // Fallback gracefully without breaking UI
        }
    }
});
