<script lang="ts">
	import { enhance } from '$app/forms';
	let { data, form } = $props();
	const setsOf = (id: number) => data.session.sets.filter((s) => s.exerciseId === id);
</script>

<main>
	<p><a href="/gym">← Gym</a></p>
	<h1>Buổi tập {data.session.date}</h1>
	{#if form?.error}<p class="error">{form.error}</p>{/if}

	{#each data.exercises as e (e.id)}
		<section>
			<h2>{e.name} <small>({e.muscle})</small></h2>
			{#if e.imageUrls[0]}<img src={e.imageUrls[0]} alt={e.name} width="120" loading="lazy" />{/if}
			{#if e.videoUrl}<p><a href={e.videoUrl} target="_blank" rel="noreferrer">Xem video</a></p>{/if}
			{#if e.history.length}
				<p><small>Gần đây: {e.history.map((h) => `${h.date}: ${h.bestWeightKg}kg`).join(' · ')}</small></p>
			{/if}
			<ol>
				{#each setsOf(e.id) as s (s.id)}
					<li>
						<form method="POST" action="?/deleteSet" use:enhance>
							{s.weightKg} kg × {s.reps}
							<input type="hidden" name="setId" value={s.id} />
							<button>Xóa</button>
						</form>
					</li>
				{/each}
			</ol>
			<form method="POST" action="?/addSet" use:enhance>
				<input type="hidden" name="exerciseId" value={e.id} />
				<input name="weightKg" type="number" step="0.5" min="0" value={e.last?.weightKg ?? ''} aria-label="kg" />
				<span>kg ×</span>
				<input name="reps" type="number" step="1" min="1" value={e.last?.reps ?? ''} aria-label="rep" />
				<button>Thêm set</button>
			</form>
			<form method="POST" action="?/setVideo" use:enhance>
				<input type="hidden" name="exerciseId" value={e.id} />
				<input name="url" placeholder="Link YouTube hướng dẫn (tùy chọn)" value={e.videoUrl ?? ''} />
				<button>Lưu link</button>
			</form>
		</section>
	{:else}
		<p>Chưa có bài nào. Tìm bài tập bên dưới, hoặc đặt lịch tập tuần ở trang Gym.</p>
	{/each}

	<h2>Thêm bài tập</h2>
	<form method="GET">
		<input name="q" placeholder="Tìm bài tập (tiếng Anh)…" value={data.q} />
		<button>Tìm</button>
	</form>
	<ul>
		{#each data.results as r (r.id)}
			<li><a href={`?ex=${r.id}`}>{r.name}</a> <small>({r.muscle})</small></li>
		{/each}
	</ul>
</main>

<style>
	main { max-width: 40rem; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
	section { border-bottom: 1px solid #ddd; padding: 0.5rem 0; }
	form { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin: 0.25rem 0; }
	input[type='number'] { width: 5rem; font-size: 1.1rem; padding: 0.4rem; }
	.error { color: #b91c1c; }
</style>
