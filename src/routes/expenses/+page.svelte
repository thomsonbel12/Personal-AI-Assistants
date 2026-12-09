<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatVnd } from '#lib/dates';
	let { data, form } = $props();
	const catName = (id: number | null) => data.categories.find((c) => c.id === id)?.name ?? 'Chưa phân loại';
</script>

<main>
	<h1>Chi tiêu</h1>

	{#if form?.preview}
		<form method="POST" action="?/save" use:enhance>
			<p>Kiểm tra trước khi lưu:</p>
			<input name="amountVnd" type="number" value={form.preview.amountVnd} min="1" step="1" />
			<input name="note" value={form.preview.note} />
			<input name="date" type="date" value={form.preview.date} />
			<select name="categoryId">
				<option value="">Chưa phân loại</option>
				{#each data.categories as c}
					<option value={c.id} selected={c.id === form.preview.categoryId}>{c.name}</option>
				{/each}
			</select>
			<button>Lưu</button>
		</form>
	{:else}
		<form method="POST" action="?/parse" use:enhance>
			<input name="text" placeholder="ăn trưa 45k" value={form?.text ?? ''} autofocus />
			<button>Thêm</button>
		</form>
	{/if}
	{#if form?.error}<p class="error">{form.error}</p>{/if}

	<h2>Tháng này</h2>
	{#if data.expenses.length === 0}
		<p>Chưa có khoản chi nào.</p>
	{:else}
		<ul>
			{#each data.expenses as e (e.id)}
				<li>
					<form method="POST" action="?/update" use:enhance>
						<input type="hidden" name="id" value={e.id} />
						<span>{e.date}</span>
						<input name="note" value={e.note} />
						<input name="amountVnd" type="number" value={e.amountVnd} min="1" step="1" />
						<select name="categoryId">
							<option value="">{catName(null)}</option>
							{#each data.categories as c}
								<option value={c.id} selected={c.id === e.categoryId}>{c.name}</option>
							{/each}
						</select>
						<strong>{formatVnd(e.amountVnd)}</strong>
						<button>Sửa</button>
						<button formaction="?/delete">Xóa</button>
					</form>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	main { max-width: 40rem; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
	form { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
	input[name='text'] { flex: 1; font-size: 1.1rem; padding: 0.6rem; }
	ul { list-style: none; padding: 0; }
	li { padding: 0.5rem 0; border-bottom: 1px solid #ddd; }
	.error { color: #b91c1c; }
</style>
