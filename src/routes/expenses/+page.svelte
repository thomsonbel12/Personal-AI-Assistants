<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatVnd } from '#lib/dates';
	let { data, form } = $props();
</script>

<div class="page">
	<header><h1>Chi tiêu</h1><p>Tháng này</p></header>

	<div class="card">
		{#if form?.preview}
			<form method="POST" action="?/save" use:enhance>
				<p class="muted">Kiểm tra trước khi lưu</p>
				<div class="row">
					<input class="grow" name="note" value={form.preview.note} aria-label="Ghi chú" />
					<input name="amountVnd" type="number" value={form.preview.amountVnd} min="1" step="1" aria-label="Số tiền" style="width: 8rem" />
				</div>
				<div class="row">
					<input name="date" type="date" value={form.preview.date} />
					<select class="grow" name="categoryId">
						<option value="">Chưa phân loại</option>
						{#each data.categories as c}
							<option value={c.id} selected={c.id === form.preview.categoryId}>{c.name}</option>
						{/each}
					</select>
				</div>
				<button class="btn-primary btn-block">Lưu</button>
			</form>
		{:else}
			<form method="POST" action="?/parse" use:enhance class="row">
				<input class="grow" name="text" placeholder="ăn trưa 45k" value={form?.text ?? ''} />
				<button class="btn-primary">Thêm</button>
			</form>
		{/if}
		{#if form?.error}<p class="error">{form.error}</p>{/if}
	</div>

	{#if data.expenses.length === 0}
		<p class="muted">Chưa có khoản chi nào.</p>
	{:else}
		<div class="card">
			<ul class="plain">
				{#each data.expenses as e (e.id)}
					<li>
						<form method="POST" action="?/update" use:enhance>
							<input type="hidden" name="id" value={e.id} />
							<div class="row">
								<small>{e.date}</small>
								<strong style="margin-left: auto">{formatVnd(e.amountVnd)}</strong>
							</div>
							<div class="row">
								<input class="grow" name="note" value={e.note} aria-label="Ghi chú" />
								<input name="amountVnd" type="number" value={e.amountVnd} min="1" step="1" style="width: 7rem" aria-label="Số tiền" />
							</div>
							<div class="row">
								<select class="grow" name="categoryId">
									<option value="">Chưa phân loại</option>
									{#each data.categories as c}
										<option value={c.id} selected={c.id === e.categoryId}>{c.name}</option>
									{/each}
								</select>
								<button>Sửa</button>
								<button class="btn-ghost btn-danger" formaction="?/delete">Xóa</button>
							</div>
						</form>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>
