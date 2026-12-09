<script lang="ts">
	import { formatVnd } from '#lib/dates';
	let { data } = $props();
	const s = $derived(data.summary);
	const catName = (id: number | null) => data.categories.find((c) => c.id === id)?.name ?? 'Chưa phân loại';
	const max = $derived(Math.max(1, ...s.spend.byCategory.map((c) => c.totalVnd)));
</script>

<div class="page">
	<header>
		<h1>Hôm nay</h1>
		<p>{s.date}</p>
	</header>

	<div class="card">
		<div class="week">
			{#each data.week as d}
				<div class="day" class:today={d.today}>
					{d.label}
					<b>{d.dayOfMonth}</b>
					<span class="dot" class:done={d.done} class:plan={!d.done && d.planned}></span>
				</div>
			{/each}
		</div>
	</div>

	<div class="card">
		{#if s.workout}
			<div class="today">
				<div class="badge">⚡</div>
				<div class="grow">
					<small>Hôm nay</small>
					<strong>{s.workout.label}</strong>
					<small>{s.workout.exerciseCount} bài tập</small>
				</div>
				<form method="POST" action="/gym?/startSession"><button class="btn-primary">Bắt đầu</button></form>
			</div>
		{:else}
			<div class="today">
				<div class="badge">☾</div>
				<div class="grow"><small>Hôm nay</small><strong>Ngày nghỉ</strong></div>
				<a class="btn" href="/gym">Đặt lịch</a>
			</div>
		{/if}
	</div>

	<div class="card">
		<h2>Chi tiêu</h2>
		<form method="POST" action="/expenses?/parse" class="row">
			<input class="grow" name="text" placeholder="ăn trưa 45k" />
			<button class="btn-primary">Thêm</button>
		</form>
		<div class="tiles">
			<div class="tile"><small>Hôm nay</small><b>{formatVnd(s.spend.today)}</b></div>
			<div class="tile"><small>Tuần này</small><b>{formatVnd(s.spend.week)}</b></div>
			<div class="tile"><small>Tháng này</small><b>{formatVnd(s.spend.month)}</b></div>
		</div>
		{#each s.spend.byCategory as c}
			<div class="cat">
				<div><span>{catName(c.categoryId)}</span><span class="muted">{formatVnd(c.totalVnd)}</span></div>
				<div class="bar"><i style="width: {(c.totalVnd / max) * 100}%"></i></div>
			</div>
		{:else}
			<p class="muted">Chưa có khoản chi nào trong tháng.</p>
		{/each}
	</div>

	{#if data.weight}
		<div class="card">
			<small>Cân nặng · {data.weight.date}</small>
			<div><b style="font-size: 1.6rem">{data.weight.kg}</b> kg</div>
		</div>
	{/if}
</div>
