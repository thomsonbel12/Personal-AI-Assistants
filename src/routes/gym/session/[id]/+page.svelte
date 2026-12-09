<script lang="ts">
	import { enhance } from '$app/forms';
	let { data, form } = $props();
	const setsOf = (id: number) => data.session.sets.filter((s) => s.exerciseId === id);
</script>

<div class="page">
	<header>
		<a href="/gym">← Gym</a>
		<h1>Buổi tập</h1>
		<p>{data.session.date}</p>
	</header>
	{#if form?.error}<p class="error">{form.error}</p>{/if}

	{#each data.exercises as e (e.id)}
		<div class="card">
			<div class="row">
				{#if e.imageUrls[0]}<img class="thumb" src={e.imageUrls[0]} alt={e.name} width="64" height="64" loading="lazy" />{/if}
				<div class="grow">
					<h2 style="margin: 0">{e.name}</h2>
					<small>{e.muscle}</small>
					{#if e.videoUrl}<br /><a href={e.videoUrl} target="_blank" rel="noreferrer">Xem video</a>{/if}
				</div>
			</div>
			{#if e.history.length}
				<p><small>Gần đây: {e.history.map((h) => `${h.date}: ${h.bestWeightKg}kg`).join(' · ')}</small></p>
			{/if}
			<ul class="plain">
				{#each setsOf(e.id) as s, i (s.id)}
					<li>
						<form method="POST" action="?/deleteSet" use:enhance class="row">
							<small style="width: 2rem">#{i + 1}</small>
							<b class="grow">{s.weightKg} kg × {s.reps}</b>
							<input type="hidden" name="setId" value={s.id} />
							<button class="btn-ghost btn-danger">Xóa</button>
						</form>
					</li>
				{/each}
			</ul>
			<form method="POST" action="?/addSet" use:enhance class="row">
				<input type="hidden" name="exerciseId" value={e.id} />
				<input name="weightKg" type="number" step="0.5" min="0" value={e.last?.weightKg ?? ''} aria-label="kg" />
				<span class="muted">kg ×</span>
				<input name="reps" type="number" step="1" min="1" value={e.last?.reps ?? ''} aria-label="rep" />
				<button class="btn-primary">Thêm set</button>
			</form>
			<form method="POST" action="?/setVideo" use:enhance class="row">
				<input type="hidden" name="exerciseId" value={e.id} />
				<input class="grow" name="url" placeholder="Link YouTube hướng dẫn (tùy chọn)" value={e.videoUrl ?? ''} />
				<button class="btn-ghost">Lưu link</button>
			</form>
		</div>
	{:else}
		<p class="muted">Chưa có bài nào. Tìm bài tập bên dưới, hoặc đặt lịch tập tuần ở trang Gym.</p>
	{/each}

	<h2>Thêm bài tập</h2>
	<div class="card">
		<form method="GET" class="row">
			<input class="grow" name="q" placeholder="Tìm bài tập (tiếng Anh)…" value={data.q} />
			<button>Tìm</button>
		</form>
		<ul class="plain">
			{#each data.results as r (r.id)}
				<li><a href={`?ex=${r.id}`}>{r.name}</a> <small>({r.muscle})</small></li>
			{/each}
		</ul>
	</div>
</div>
