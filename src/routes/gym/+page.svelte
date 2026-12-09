<script lang="ts">
	import { enhance } from '$app/forms';
	import { WEEKDAY_NAMES } from '#lib/dates';
	let { data, form } = $props();
</script>

<main>
	<h1>Gym</h1>
	<form method="POST" action="?/startSession"><button class="primary">Bắt đầu buổi tập hôm nay</button></form>

	<h2>Lịch tập tuần</h2>
	{#each data.plan as { weekday, plan }}
		<section>
			<form method="POST" action="?/saveLabel" use:enhance>
				<strong>{WEEKDAY_NAMES[weekday]}</strong>
				<input type="hidden" name="weekday" value={weekday} />
				<input name="label" placeholder="Nghỉ" value={plan?.label ?? ''} />
				<button>Lưu tên</button>
			</form>
			{#each plan?.exercises ?? [] as e (e.id)}
				<form method="POST" action="?/removeExercise" use:enhance class="row">
					<input type="hidden" name="weekday" value={weekday} />
					<input type="hidden" name="exerciseId" value={e.id} />
					{#if e.imageUrls[0]}<img src={e.imageUrls[0]} alt={e.name} width="48" loading="lazy" />{/if}
					<span>{e.name} <small>({e.muscle})</small></span>
					<button>Bỏ</button>
				</form>
			{/each}
			<form method="GET" class="row">
				<input type="hidden" name="day" value={weekday} />
				<input name="q" placeholder="Tìm bài tập (tiếng Anh)…" value={data.day === weekday ? data.q : ''} />
				<button>Tìm</button>
			</form>
			{#if data.day === weekday}
				{#each data.results as r (r.id)}
					<form method="POST" action="?/addExercise" use:enhance class="row">
						<input type="hidden" name="weekday" value={weekday} />
						<input type="hidden" name="exerciseId" value={r.id} />
						<span>{r.name} <small>({r.muscle})</small></span>
						<button>Thêm</button>
					</form>
				{:else}
					{#if data.q}<p><small>Không thấy bài nào. Đã chạy <code>npm run import:exercises</code> chưa?</small></p>{/if}
				{/each}
			{/if}
		</section>
	{/each}

	<h2>Cân nặng</h2>
	<form method="POST" action="?/logWeight" use:enhance class="row">
		<input name="kg" type="number" step="0.1" min="1" placeholder="kg hôm nay" />
		<button>Lưu</button>
	</form>
	{#if form?.error}<p class="error">{form.error}</p>{/if}
	<ul>{#each data.weights as w}<li>{w.date}: {w.kg} kg</li>{:else}<li>Chưa có dữ liệu.</li>{/each}</ul>

	<h2>Buổi tập gần đây</h2>
	<ul>
		{#each data.sessions as s}
			<li><a href={`/gym/session/${s.id}`}>{s.date}</a> — {s.setCount} set</li>
		{:else}<li>Chưa có buổi tập nào.</li>{/each}
	</ul>
</main>

<style>
	main { max-width: 40rem; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
	section { border-bottom: 1px solid #ddd; padding: 0.5rem 0; }
	.row, form { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; margin: 0.25rem 0; }
	.primary { font-size: 1.1rem; padding: 0.7rem 1rem; }
	.error { color: #b91c1c; }
</style>
