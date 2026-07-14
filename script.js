// Esperar a que todo el HTML esté cargado antes de ejecutar nada
document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // 1. MENÚ HAMBURGUESA
    // ============================================
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // ============================================
    // 2. HEADER SCROLL
    // ============================================
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.background = 'rgba(26, 47, 42, 0.98)';
                header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.3)';
            } else {
                header.style.background = 'var(--color-primary)';
                header.style.boxShadow = 'none';
            }
        });
    }

    // ============================================
    // 3. SCROLL SUAVE
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ============================================
    // 4. CONTADORES ANIMADOS
    // ============================================
    function animateValue(element, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            element.textContent = value;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    function activateCounters() {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach((stat, index) => {
            const target = parseInt(stat.getAttribute('data-target'));
            if (!isNaN(target) && target > 0 && !stat.classList.contains('animated')) {
                setTimeout(() => {
                    animateValue(stat, 0, target, 2000);
                    stat.classList.add('animated');
                }, index * 300);
            }
        });
    }

    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    activateCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        observer.observe(statsSection);
    }

    // ============================================
    // 5. LIGHTBOX (Zoom)
    // ============================================
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');

    if (lightbox && lightboxImg && lightboxClose) {
        document.querySelectorAll('.proyecto-card, .carrusel-slide').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.proyecto-link')) return;
                const imgSrc = card.getAttribute('data-img');
                if (imgSrc) {
                    lightboxImg.src = imgSrc;
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        lightboxClose.addEventListener('click', () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                lightbox.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // ============================================
    // 6. CARRUSEL (Móvil)
    // ============================================
    const carruselTrack = document.querySelector('.carrusel-track');
    const carruselSlides = document.querySelectorAll('.carrusel-slide');
    const carruselPrev = document.querySelector('.carrusel-prev');
    const carruselNext = document.querySelector('.carrusel-next');
    const carruselDotsContainer = document.querySelector('.carrusel-dots');

    if (carruselTrack && carruselSlides.length > 0) {
        let currentSlide = 0;
        const totalSlides = carruselSlides.length;

        carruselSlides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('carrusel-dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(index));
            if (carruselDotsContainer) {
                carruselDotsContainer.appendChild(dot);
            }
        });

        const dots = document.querySelectorAll('.carrusel-dot');

        function updateCarrusel() {
            carruselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentSlide);
            });
        }

        function goToSlide(index) { currentSlide = index; updateCarrusel(); }
        function nextSlide() { currentSlide = (currentSlide + 1) % totalSlides; updateCarrusel(); }
        function prevSlide() { currentSlide = (currentSlide - 1 + totalSlides) % totalSlides; updateCarrusel(); }

        if (carruselNext) carruselNext.addEventListener('click', nextSlide);
        if (carruselPrev) carruselPrev.addEventListener('click', prevSlide);

        let carruselInterval = setInterval(nextSlide, 5000);
        const carruselContainer = document.querySelector('.proyectos-carrusel');
        if (carruselContainer) {
            carruselContainer.addEventListener('mouseenter', () => clearInterval(carruselInterval));
            carruselContainer.addEventListener('mouseleave', () => { carruselInterval = setInterval(nextSlide, 5000); });
        }

        let touchStartX = 0;
        let touchEndX = 0;
        carruselTrack.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
        carruselTrack.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) { diff > 0 ? nextSlide() : prevSlide(); }
        }, { passive: true });
    }

    // ============================================
    // 7. SLIDER DE TESTIMONIOS (¡CORREGIDO: AHORA ESTÁ DENTRO DEL DOMContentLoaded!)
    // ============================================
    const testimonioItems = document.querySelectorAll('.testimonio-item');
    const testimoniosPrev = document.querySelector('.testimonios-prev');
    const testimoniosNext = document.querySelector('.testimonios-next');

    if (testimonioItems.length > 0 && testimoniosPrev && testimoniosNext) {
        let currentTestimonio = 0;
        const totalTestimonios = testimonioItems.length;

        function showTestimonio(index) {
            testimonioItems.forEach(item => item.classList.remove('active'));
            testimonioItems[index].classList.add('active');
        }

        function nextTestimonio() {
            currentTestimonio = (currentTestimonio + 1) % totalTestimonios;
            showTestimonio(currentTestimonio);
        }

        function prevTestimonio() {
            currentTestimonio = (currentTestimonio - 1 + totalTestimonios) % totalTestimonios;
            showTestimonio(currentTestimonio);
        }

        testimoniosNext.addEventListener('click', nextTestimonio);
        testimoniosPrev.addEventListener('click', prevTestimonio);

        let testimonioInterval = setInterval(nextTestimonio, 6000);
        const sliderContainer = document.querySelector('.testimonios-slider');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', () => clearInterval(testimonioInterval));
            sliderContainer.addEventListener('mouseleave', () => { testimonioInterval = setInterval(nextTestimonio, 6000); });
        }
    }
        // ============================================
    // ANIMACIONES DE ENTRADA AL HACER SCROLL
    // ============================================
    const fadeElements = document.querySelectorAll('.fade-in-up');
    
    if (fadeElements.length > 0) {
        const fadeObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target); // Se anima solo una vez
                }
            });
        }, {
            threshold: 0.15 // Se activa cuando el 15% del elemento es visible
        });

        fadeElements.forEach(el => fadeObserver.observe(el));
    }
        // ============================================
    // 9. BOTÓN VOLVER ARRIBA
    // ============================================
    const btnVolverArriba = document.getElementById('btnVolverArriba');
    
    if (btnVolverArriba) {
        // Mostrar/ocultar según el scroll
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                btnVolverArriba.classList.add('visible');
            } else {
                btnVolverArriba.classList.remove('visible');
            }
        });
        
        // Volver arriba al hacer clic
        btnVolverArriba.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
});