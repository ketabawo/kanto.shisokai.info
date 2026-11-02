export function trackEntryClick(buttonLocation: string): void {
	if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
	window.gtag('event', 'entry_click', { button_location: buttonLocation });
}
