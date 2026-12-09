<script lang="ts">
	import { enhance } from '$app/forms';
	import { WEEKDAY_NAMES } from '#lib/dates';
	let { data, form } = $props();
	// Monday first
	const order = [1, 2, 3, 4, 5, 6, 0];
	const days = $derived(order.map((d) => data.plan.find((p) => p.weekday === d)!));
</script>

<div class="page">
	<header><h1>Gym</h1><p>Lịch tập và buổi tập</p></header>

	<form method="POST" action="?/startSession"><button class="btn-primary btn-block">Bắt đầu buổi tập hôm nay</button></form>

	<h2 style="margin-top: 1.25rem">Lịch tập tuần</h2>
	{#each days as { weekday, plan }}
		<div class="card">
			<form method="POST" action="?/saveLabel" use:enhance class="row">
				<strong style="width: 5.5rem">{WEEKDAY_NAMES[weekday]}</strong>
				<input type="hidden" name="weekday" value={weekday} />
				<input class="grow" name="label" placeholder="Nghỉ" value={plan?.label ?? ''} />
				<button>Lưu</button>
			</form>
			{#each plan?.exercises ?? [] as e (e.id)}
				<form method="POST" action="?/removeExercise" use:enhance class="row">
					<input type="hidden" name="weekday" value={weekday} />
					<input type="hidden" name="exerciseId" value={e.id} />
					{#if e.imageUrls[0]}<img class="thumb" src={e.imageUrls[0]} alt={e.name} width="44" height="44" loading="lazy" />{/if}
					<span class="grow">{e.name} <small>({e.muscle})</small></span>
					<button class="btn-ghost btn-danger">Bỏ</button>
				</form>
			{/each}
			<form method="GET" class="row">
				<input type="hidden" name="day" value={weekday} />
				<input class="grow" name="q" placeholder="Tìm bài tập (tiếng Anh)…" value={data.day === weekday ? data.q : ''} />
				<button>Tìm</button>
			</form>
			{#if data.day === weekday}
				{#each data.results as r (r.id)}
					<form method="POST" action="?/addExercise" use:enhance class="row">
						<input type="hidden" name="weekday" value={weekday} />
						<input type="hidden" name="exerciseId" value={r.id} />
						<span class="grow">{r.name} <small>({r.muscle})</small></span>
						<button class="btn-primary">Thêm</button>
					</form>
				{:else}
					{#if data.q}<p class="muted">Không thấy bài nào. Đã chạy <code>npm run import:exercises</code> chưa?</p>{/if}
				{/each}
			{/if}
		</div>
	{/each}

	<h2 style="margin-top: 1.25rem">Cân nặng</h2>
	<div class="card">
		<form method="POST" action="?/logWeight" use:enhance class="row">
			<input class="grow" name="kg" type="number" step="0.1" min="1" placeholder="kg hôm nay" style="width: auto" />
			<button class="btn-primary">Lưu</button>
		</form>
		{#if form?.error}<p class="error">{form.error}</p>{/if}
		<ul class="plain">
			{#each data.weights as w}<li><small>{w.date}</small> <b style="float: right">{w.kg} kg</b></li>{:else}<li class="muted">Chưa có dữ liệu.</li>{/each}
		</ul>
	</div>

	<h2>Buổi tập gần đây</h2>
	<div class="card">
		<ul class="plain">
			{#each data.sessions as s}
				<li><a href={`/gym/session/${s.id}`}>{s.date}</a> <span class="muted" style="float: right">{s.setCount} set</span></li>
			{:else}<li class="muted">Chưa có buổi tập nào.</li>{/each}
		</ul>
	</div>
</div>
