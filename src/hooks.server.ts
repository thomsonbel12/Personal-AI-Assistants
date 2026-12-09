import type { Handle } from '@sveltejs/kit/hooks';
import { OWNER_ID } from '#lib/server/schema';

// The ONLY place authentication will plug in later. Phase 1: always the single owner.
export const handle: Handle = async ({ event, resolve }) => {
	event.locals.ownerId = OWNER_ID;
	return resolve(event);
};
