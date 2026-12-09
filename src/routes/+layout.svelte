<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	let { children } = $props();
	const tabs = [
		{ href: '/', label: 'Hôm nay', icon: 'M3 11l9-8 9 8M5 10v10h14V10' },
		{ href: '/gym', label: 'Gym', icon: 'M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12' },
		{ href: '/expenses', label: 'Chi tiêu', icon: 'M3 7h18v12H3zM3 11h18M16 15h2' }
	];
	const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));
</script>

{@render children()}

<nav class="tabs">
	{#each tabs as t}
		<a href={t.href} class:active={active(t.href)}>
			<svg viewBox="0 0 24 24"><path d={t.icon} /></svg>
			{t.label}
		</a>
	{/each}
</nav>
