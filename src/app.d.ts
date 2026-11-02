// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	interface Window {
		gtag?: (...args: unknown[]) => void;
	}

	const __BUILD_DATE__: string;
	const __ENTRY_STATS__: {
		total: number;
		rx: number;
		zx10: number;
		participants: Array<{
			displayName: string;
			bikeModel: string;
			prefecture: string;
			participationRate: string;
			isNew: boolean;
		}>;
	};

	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
		
		interface ActionData {
			success?: boolean;
			message?: string;
			error?: string;
		}
	}
}

export {};
