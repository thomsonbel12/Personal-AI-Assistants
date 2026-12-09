<script lang="ts">
	import { formatVnd } from '#lib/dates';
	let { data } = $props();
	const s = $derived(data.summary);
	const catName = (id: number | null) => data.categories.find((c) => c.id === id)?.name ?? 'Chưa phân loại';
</script>

<main>
	<h1>Hôm nay</h1>
	<p>{data.weekdayName}, {s.date}</p>

	<section>
		<h2>Tập luyện</h2>
		{#if s.workout}
			<p><strong>{s.workout.label}</strong> — {s.workout.exerciseCount} bài</p>
		{:else}
			<p>Hôm nay nghỉ (chưa có lịch tập). <a href="/gym">Đặt lịch</a></p>
		{/if}
		<form method="POST" action="/gym?/startSession"><button>Bắt đầu buổi tập</button></form>
	</section>

	<section>
		<h2>Chi tiêu</h2>
		<form method="POST" action="/expenses?/parse">
			<input name="text" placeholder="ăn trưa 45k" />
			<button>Thêm</button>
		</form>
		<dl>
			<dt>Hôm nay</dt><dd>{formatVnd(s.spend.today)}</dd>
			<dt>Tuần này</dt><dd>{formatVnd(s.spend.week)}</dd>
			<dt>Tháng này</dt><dd>{formatVnd(s.spend.month)}</dd>
		</dl>
		{#if s.spend.byCategory.length}
			<ul>
				{#each s.spend.byCategory as c}
					<li>{catName(c.categoryId)}: {formatVnd(c.totalVnd)}</li>
				{/each}
			</ul>
		{:else}
			<p>Chưa có khoản chi nào trong tháng.</p>
		{/if}
		<p><a href="/expenses">Xem tất cả</a></p>
	</section>

	<nav><a href="/gym">Gym</a> · <a href="/expenses">Chi tiêu</a></nav>
</main>

<style>
	main { max-width: 40rem; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
	section { border: 1px solid #ddd; border-radius: 0.5rem; padding: 0.75rem 1rem; margin: 1rem 0; }
	form { display: flex; gap: 0.5rem; margin: 0.5rem 0; }
	input[name='text'] { flex: 1; font-size: 1.1rem; padding: 0.6rem; }
	dl { display: grid; grid-template-columns: auto 1fr; gap: 0.25rem 1rem; }
	dd { margin: 0; text-align: right; }
</style>
