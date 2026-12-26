/**
 * Lazy Image Loading Utility
 * Provides performance optimized image loading with error handling
 */

export const getLazyImageProps = (src: string, alt: string = "") => {
    return {
        src,
        alt,
        loading: "lazy" as const,
        decoding: "async" as const,
    };
};

/**
 * IntersectionObserver for image lazy loading (for older browsers)
 */
export const setupImageLazyLoading = (selector: string = "img[data-src]") => {
    if (!("IntersectionObserver" in window)) {
        // Fallback for older browsers
        document.querySelectorAll(selector).forEach((img: Element) => {
            const image = img as HTMLImageElement;
            if (image.dataset.src) {
                image.src = image.dataset.src;
            }
        });
        return;
    }

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const image = entry.target as HTMLImageElement;
                if (image.dataset.src) {
                    image.src = image.dataset.src;
                    image.removeAttribute("data-src");
                    observer.unobserve(image);
                }
            }
        });
    }, {
        rootMargin: "50px",
    });

    document.querySelectorAll(selector).forEach((img) => {
        imageObserver.observe(img);
    });
};
